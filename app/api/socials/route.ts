import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import { limits, getIp } from '@/lib/rate-limit'
import { validateSocial } from '@/lib/validation'

const MAX_BODY_BYTES = 50 * 1024 // 50KB

export async function GET(req: NextRequest) {
  if (!limits.read(getIp(req)).ok) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }
  const { data } = await supabaseAdmin.from('socials').select('*').order('sort_order')
  return NextResponse.json(data ?? [])
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!limits.admin(getIp(req)).ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  const cl = req.headers.get('content-length')
  if (cl && parseInt(cl) > MAX_BODY_BYTES) return NextResponse.json({ error: 'Request too large' }, { status: 413 })

  const body = await req.json().catch(() => [])
  if (!Array.isArray(body)) return NextResponse.json({ error: 'Array expected' }, { status: 400 })
  if (body.length > 20) return NextResponse.json({ error: 'Max 20 socials' }, { status: 400 })

  const cleaned = []
  for (const item of body) {
    const { valid, errors, data } = validateSocial(item)
    if (!valid) return NextResponse.json({ error: errors.join(', ') }, { status: 400 })
    cleaned.push({
      ...(item.id && !String(item.id).startsWith('new-') ? { id: item.id } : {}),
      ...data,
    })
  }

  await supabaseAdmin.from('socials').delete().neq('id', '00000000-0000-0000-0000-000000000000')
  if (cleaned.length > 0) {
    const withOrder = cleaned.map((s, i) => ({ ...s, sort_order: i }))
    await supabaseAdmin.from('socials').insert(withOrder)
  }
  return NextResponse.json({ ok: true })
}
