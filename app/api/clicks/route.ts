import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { limits, getIp } from '@/lib/rate-limit'

export async function POST(req: NextRequest) {
  // Rate limit: IP당 1분에 60회
  const ip = getIp(req)
  const rl = limits.click(ip)
  if (!rl.ok) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  const body = await req.json().catch(() => null)
  const link_id = body?.link_id
  if (!link_id || typeof link_id !== 'string') {
    return NextResponse.json({ error: 'Invalid link_id' }, { status: 400 })
  }

  // UUID 형식 검증
  const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  if (!uuidRe.test(link_id)) {
    return NextResponse.json({ error: 'Invalid link_id format' }, { status: 400 })
  }

  await supabaseAdmin.from('clicks').insert({ link_id })
  await supabaseAdmin.rpc('increment_click_count', { p_link_id: link_id })

  return NextResponse.json({ ok: true })
}
