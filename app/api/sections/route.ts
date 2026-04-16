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

  const idMap: Record<string, string> = {} // oldFakeId -> newRealId

  // 기존 섹션 업데이트
  if (existing.length) {
    const cleaned = existing.map((s: Record<string, unknown>, i: number) => ({
      id: s.id,
      title: sanitizeText(s.title as string, 100) || 'Section',
      sort_order: typeof s.sort_order === 'number' ? s.sort_order : i,
    }))
    const { error: dbErr } = await supabaseAdmin.from('sections').upsert(cleaned)
    if (dbErr) return NextResponse.json({ error: 'DB error' }, { status: 500 })
  }

  // 새 섹션 생성 (ID 매핑 반환)
  for (const s of newOnes) {
    const title = sanitizeText((s as any).title as string, 100) || 'Section'
    const { data: row, error: dbErr } = await supabaseAdmin
      .from('sections')
      .insert({ title, sort_order: (s as any).sort_order ?? 0 })
      .select('id')
      .single()
    if (dbErr) return NextResponse.json({ error: 'DB error' }, { status: 500 })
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
