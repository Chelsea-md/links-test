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
  if (dbErr) return NextResponse.json({ error: 'DB error' }, { status: 500 })
  return NextResponse.json(row)
}

export async function PUT(req: NextRequest) {
  if (!await auth(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { error, data: body } = await parseBody(req)
  if (error) return NextResponse.json({ error }, { status: 413 })

  const items = Array.isArray(body) ? body : [body]
  if (items.length > 500) return NextResponse.json({ error: 'Max 500 links' }, { status: 400 })

  const validated = []
  for (const item of items) {
    const { valid, errors, data } = validateLink(item)
    if (!valid) return NextResponse.json({ error: errors.join(', ') }, { status: 400 })
    validated.push({
      ...(item.id && typeof item.id === 'string' && !String(item.id).startsWith('new-') ? { id: item.id } : {}),
      ...data,
      section_id: item.section_id,
      sort_order: typeof item.sort_order === 'number' && Number.isFinite(item.sort_order) ? Math.floor(item.sort_order) : 0,
      is_visible: item.is_visible !== false,
      open_in_new_tab: item.open_in_new_tab !== false,
    })
  }

  const { error: dbErr } = await supabaseAdmin.from('links').upsert(validated)
  if (dbErr) return NextResponse.json({ error: 'DB error: ' + dbErr.message }, { status: 500 })
  return NextResponse.json({ ok: true })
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

// Phase 1: visible, new_tab 필드 allowed in PUT
// (validateLink 함수에 추가 필요)
