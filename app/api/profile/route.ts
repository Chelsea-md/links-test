// Profile settings API — single row (id=1) with handle, bio, logo
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import { limits, getIp } from '@/lib/rate-limit'
import { sanitizeText, isSafeUrl } from '@/lib/validation'

export const dynamic = 'force-dynamic'

const MAX_BODY_BYTES = 10 * 1024 // 10KB

export async function GET() {
  const { data, error } = await supabaseAdmin.from('profiles').select('*').single()
  if (error) return NextResponse.json(null)
  return NextResponse.json(data)
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!limits.admin(getIp(req)).ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  const cl = req.headers.get('content-length')
  if (cl && parseInt(cl) > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'Request too large' }, { status: 413 })
  }

  const body = await req.json().catch(() => ({}))

  const handle    = sanitizeText(body.handle, 100)
  const bio       = sanitizeText(body.bio, 300)
  const logo_text = sanitizeText(body.logo_text, 10)
  const logo_url  = sanitizeText(body.logo_url ?? '', 2000)

  if (!handle) {
    return NextResponse.json({ error: 'handle required' }, { status: 400 })
  }
  if (logo_url && !isSafeUrl(logo_url)) {
    return NextResponse.json({ error: 'Invalid logo_url' }, { status: 400 })
  }
  if (/<[a-z]/i.test(bio)) {
    return NextResponse.json({ error: 'HTML tags not allowed in bio' }, { status: 400 })
  }

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .upsert({ id: 1, handle, bio, logo_text, logo_url: logo_url || null })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: 'DB error: ' + error.message }, { status: 500 })
  }
  return NextResponse.json(data)
}

// Explicitly reject other methods (for clarity in logs)
export async function POST() {
  return NextResponse.json({ error: 'Method not allowed — use PUT' }, { status: 405 })
}
