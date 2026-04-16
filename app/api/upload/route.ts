/**
 * [패치] SVG XSS 방지
 * - SVG 파일 업로드 차단 (스크립트 삽입 가능)
 * - SVG 필요 시 URL 입력 방식만 허용
 */
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import { limits, getIp } from '@/lib/rate-limit'

const MAX_SIZE = 2 * 1024 * 1024 // 2MB

// [패치] SVG 제거 — XSS 가능하므로 업로드 차단
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const ip = getIp(req)
  const rl = limits.upload(ip)
  if (!rl.ok) return NextResponse.json({ error: 'Too many uploads' }, { status: 429 })

  const formData = await req.formData()
  const file = formData.get('file') as File | null
  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })

  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: 'File must be under 2MB' }, { status: 400 })
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: 'Only jpg, png, gif, webp allowed. SVG must be entered as URL.' },
      { status: 400 }
    )
  }

  const buffer = Buffer.from(await file.arrayBuffer())

  // Magic bytes 검증 (확장자 위조 방지)
  if (!isImageMagicBytes(buffer, file.type)) {
    return NextResponse.json({ error: 'File content does not match declared type' }, { status: 400 })
  }

  const ext = safeExt(file.type)
  const filename = `${Date.now()}-${crypto.randomUUID()}.${ext}`

  const { data, error } = await supabaseAdmin.storage
    .from('icons')
    .upload(filename, buffer, { contentType: file.type, upsert: false })

  if (error) return NextResponse.json({ error: 'Upload failed' }, { status: 500 })

  const { data: urlData } = supabaseAdmin.storage.from('icons').getPublicUrl(data.path)
  return NextResponse.json({ url: urlData.publicUrl })
}

function safeExt(mime: string): string {
  const map: Record<string, string> = {
    'image/jpeg': 'jpg', 'image/png': 'png',
    'image/gif': 'gif', 'image/webp': 'webp',
  }
  return map[mime] ?? 'bin'
}

function isImageMagicBytes(buf: Buffer, mime: string): boolean {
  switch (mime) {
    case 'image/jpeg':
      return buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF
    case 'image/png':
      return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47
    case 'image/gif':
      return buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38
    case 'image/webp':
      // RIFF....WEBP
      return buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46
        && buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50
    default:
      return false
  }
}
