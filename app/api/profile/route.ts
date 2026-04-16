import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import { limits, getIp } from '@/lib/rate-limit'
import { sanitizeText, isSafeUrl } from '@/lib/validation'

const MAX_BODY_BYTES = 10 * 1024 // 10KB (프로필은 작음)

export async function GET() {
  const { data } = await supabaseAdmin.from('profiles').select('*').single()
  return NextResponse.json(data)
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!limits.admin(getIp(req)).ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  const cl = req.headers.get('content-length')
  if (cl && parseInt(cl) > MAX_BODY_BYTES) return NextResponse.json({ error: 'Request too large' }, { status: 413 })

  const body = await req.json().catch(() => ({}))

  const handle    = sanitizeText(body.handle, 100)
  const bio       = sanitizeText(body.bio, 300)   // [패치] 500 → 300자로 단축
  const logo_text = sanitizeText(body.logo_text, 10)
  const logo_url  = sanitizeText(body.logo_url ?? '', 2000)

  if (!handle) return NextResponse.json({ error: 'handle required' }, { status: 400 })
  if (logo_url && !isSafeUrl(logo_url)) return NextResponse.json({ error: 'Invalid logo_url' }, { status: 400 })

  // [패치] bio에 HTML 태그 포함 시 거부 (Stored XSS 이중 방지)
  if (/<[a-z]/i.test(bio)) {
    return NextResponse.json({ error: 'HTML tags not allowed in bio' }, { status: 400 })
  }

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .upsert({ id: 1, handle, bio, logo_text, logo_url: logo_url || null })
    .select().single()

  if (error) return NextResponse.json({ error: 'DB error' }, { status: 500 })
  return NextResponse.json(data)
}
