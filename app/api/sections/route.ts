import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import { limits, getIp } from '@/lib/rate-limit'
import { sanitizeText } from '@/lib/validation'

// [패치] 요청 바디 최대 크기 (100KB)
const MAX_BODY_BYTES = 100 * 1024

async function parseBody(req: NextRequest) {
  const contentLength = req.headers.get('content-length')
  if (contentLength && parseInt(contentLength) > MAX_BODY_BYTES) {
    return { error: 'Request body too large', data: null }
  }
  try {
    const text = await req.text()
    if (text.length > MAX_BODY_BYTES) return { error: 'Request body too large', data: null }
    return { error: null, data: JSON.parse(text) }
  } catch {
    return { error: 'Invalid JSON', data: null }
  }
}

async function requireAuth(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return false
  return limits.admin(getIp(req)).ok
}

// [패치] GET에 read rate limit 추가
export async function GET(req: NextRequest) {
  const ip = getIp(req)
  if (!limits.read(ip).ok) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }
  const { data } = await supabaseAdmin
    .from('sections').select('*, links(*)')
    .order('sort_order').order('sort_order', { foreignTable: 'links' })
  return NextResponse.json(data ?? [])
}

export async function POST(req: NextRequest) {
  if (!await requireAuth(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { error, data: body } = await parseBody(req)
  if (error) return NextResponse.json({ error }, { status: 413 })

  const title = sanitizeText(body.title, 100)
  if (!title) return NextResponse.json({ error: 'title required' }, { status: 400 })

  const { data, error: dbErr } = await supabaseAdmin
    .from('sections').insert({ title, sort_order: body.sort_order ?? 0 }).select().single()
  if (dbErr) return NextResponse.json({ error: 'DB error' }, { status: 500 })
  return NextResponse.json(data)
}

export async function PUT(req: NextRequest) {
  if (!await requireAuth(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { error, data: body } = await parseBody(req)
  if (error) return NextResponse.json({ error }, { status: 413 })

  if (!Array.isArray(body)) return NextResponse.json({ error: 'Array expected' }, { status: 400 })

  // [패치] 섹션 최대 100개 제한
  if (body.length > 100) return NextResponse.json({ error: 'Max 100 sections' }, { status: 400 })

  // 기존 섹션과 새 섹션 분리
  const existing = body.filter((s: any) => s.id && !String(s.id).startsWith('new-'))
  const newOnes = body.filter((s: any) => !s.id || String(s.id).startsWith('new-'))

  const idMap: Record<string, string> = {}

  // 1) UI에서 삭제된 섹션 DB에서도 삭제
  const keepIds = new Set(existing.map((s: any) => s.id as string))
  const { data: allSecs, error: fetchErr } = await supabaseAdmin.from('sections').select('id')
  if (fetchErr) return NextResponse.json({ error: 'Fetch failed: ' + fetchErr.message }, { status: 500 })
  const toDelete = (allSecs || []).filter(s => !keepIds.has(s.id)).map(s => s.id)
  if (toDelete.length > 0) {
    const { error: delErr } = await supabaseAdmin.from('sections').delete().in('id', toDelete)
    if (delErr) return NextResponse.json({ error: 'Delete stale sections failed: ' + delErr.message }, { status: 500 })
  }

  // 2) 기존 섹션 UPDATE (not upsert — id is known)
  for (const s of existing) {
    const { error: updErr } = await supabaseAdmin.from('sections').update({
      title: sanitizeText(s.title as string, 100) || 'Section',
      sort_order: typeof s.sort_order === 'number' ? s.sort_order : 0,
    }).eq('id', s.id)
    if (updErr) return NextResponse.json({ error: 'Update failed: ' + updErr.message }, { status: 500 })
  }

  // 3) 새 섹션 INSERT (DB generates UUID)
  for (const s of newOnes) {
    const title = sanitizeText((s as any).title as string, 100) || 'Section'
    const { data: row, error: dbErr } = await supabaseAdmin
      .from('sections')
      .insert({ title, sort_order: (s as any).sort_order ?? 0 })
      .select('id')
      .single()
    if (dbErr) return NextResponse.json({ error: 'Insert failed: ' + dbErr.message }, { status: 500 })
    if ((s as any).id) idMap[(s as any).id] = row.id
  }

  return NextResponse.json({ ok: true, idMap })
}

export async function DELETE(req: NextRequest) {
  if (!await requireAuth(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { error, data: body } = await parseBody(req)
  if (error) return NextResponse.json({ error }, { status: 413 })

  const { id } = body ?? {}
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

  await supabaseAdmin.from('sections').delete().eq('id', id)
  return NextResponse.json({ ok: true })
}
