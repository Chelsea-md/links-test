import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import { limits, getIp } from '@/lib/rate-limit'
import { validateLink } from '@/lib/validation'

const MAX_BODY_BYTES = 200 * 1024

async function parseBody(req: NextRequest) {
  const cl = req.headers.get('content-length')
  if (cl && parseInt(cl) > MAX_BODY_BYTES) return { error: 'Request too large', data: null }
  try {
    const text = await req.text()
    if (text.length > MAX_BODY_BYTES) return { error: 'Request too large', data: null }
    return { error: null, data: JSON.parse(text) }
  } catch { return { error: 'Invalid JSON', data: null } }
}

async function auth(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return null
  if (!limits.admin(getIp(req)).ok) return null
  return session
}

export async function POST(req: NextRequest) {
  if (!await auth(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { error, data: body } = await parseBody(req)
  if (error) return NextResponse.json({ error }, { status: 413 })

  const { valid, errors, data } = validateLink(body)
  if (!valid) return NextResponse.json({ error: errors.join(', ') }, { status: 400 })

  const { data: row, error: dbErr } = await supabaseAdmin
    .from('links')
    .insert({
      ...data,
      section_id: body.section_id,
      sort_order: body.sort_order ?? 0,
      is_visible: body.is_visible ?? true,
      open_in_new_tab: body.open_in_new_tab ?? true,
    })
    .select().single()
  if (dbErr) return NextResponse.json({ error: 'DB error: ' + dbErr.message }, { status: 500 })
  return NextResponse.json(row)
}

export async function PUT(req: NextRequest) {
  if (!await auth(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { error, data: body } = await parseBody(req)
  if (error) return NextResponse.json({ error }, { status: 413 })

  const items = Array.isArray(body) ? body : [body]
  if (items.length > 500) return NextResponse.json({ error: 'Max 500 links' }, { status: 400 })

  // Validate & split into new vs existing
  const newRows: any[] = []
  const existingRows: any[] = []
  const affectedSectionIds = new Set<string>()

  for (const item of items) {
    const { valid, errors, data } = validateLink(item)
    if (!valid) return NextResponse.json({ error: errors.join(', ') }, { status: 400 })

    const sectionId = item.section_id
    if (!sectionId || typeof sectionId !== 'string') {
      return NextResponse.json({ error: 'Invalid section_id' }, { status: 400 })
    }
    affectedSectionIds.add(sectionId)

    const base = {
      ...data,
      section_id: sectionId,
      sort_order: typeof item.sort_order === 'number' && Number.isFinite(item.sort_order) ? Math.floor(item.sort_order) : 0,
      is_visible: item.is_visible !== false,
      open_in_new_tab: item.open_in_new_tab !== false,
    }

    const hasRealId = item.id && typeof item.id === 'string' && !String(item.id).startsWith('new-')
    if (hasRealId) {
      existingRows.push({ id: item.id, ...base })
    } else {
      newRows.push(base) // no id — DB generates UUID
    }
  }

  // 1) DELETE links in affected sections that are no longer present
  const keepIds = new Set(existingRows.map(r => r.id as string))
  for (const secId of Array.from(affectedSectionIds)) {
    const { data: existingInSec, error: fetchErr } = await supabaseAdmin
      .from('links')
      .select('id')
      .eq('section_id', secId)
    if (fetchErr) return NextResponse.json({ error: 'Fetch existing failed: ' + fetchErr.message }, { status: 500 })

    const toDelete = (existingInSec || []).filter(l => !keepIds.has(l.id)).map(l => l.id)
    if (toDelete.length > 0) {
      const { error: delErr } = await supabaseAdmin.from('links').delete().in('id', toDelete)
      if (delErr) return NextResponse.json({ error: 'Delete stale links failed: ' + delErr.message }, { status: 500 })
    }
  }

  // 2) UPDATE existing rows
  for (const row of existingRows) {
    const { id, ...rest } = row
    const { error: updErr } = await supabaseAdmin.from('links').update(rest).eq('id', id)
    if (updErr) return NextResponse.json({ error: 'Update failed: ' + updErr.message }, { status: 500 })
  }

  // 3) INSERT new rows (DB generates UUID)
  if (newRows.length > 0) {
    const { error: insErr } = await supabaseAdmin.from('links').insert(newRows)
    if (insErr) return NextResponse.json({ error: 'Insert failed: ' + insErr.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true, inserted: newRows.length, updated: existingRows.length })
}

export async function DELETE(req: NextRequest) {
  if (!await auth(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { error, data: body } = await parseBody(req)
  if (error) return NextResponse.json({ error }, { status: 413 })

  const { id } = body ?? {}
  if (!id || typeof id !== 'string') return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  await supabaseAdmin.from('links').delete().eq('id', id)
  return NextResponse.json({ ok: true })
}
