import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import bcrypt from 'bcryptjs'

async function getSuperAdmin() {
  const session = await getServerSession(authOptions)
  if (!session?.user) return null
  const user = session.user as Record<string, unknown>
  if (user.role !== 'super_admin') return null
  return user
}

async function logAction(adminId: string, email: string, action: string, detail: string | null) {
  await supabaseAdmin.from('admin_logs').insert({ admin_id: adminId, email, action, detail, ip: 'server' })
}

// GET: 어드민 목록 (슈퍼 어드민만)
export async function GET() {
  const admin = await getSuperAdmin()
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { data } = await supabaseAdmin
    .from('admin_users')
    .select('id, email, nickname, role, is_active, last_login_at, last_login_ip, login_fail_count, locked_until, password_changed_at, created_at')
    .order('created_at')

  return NextResponse.json(data ?? [])
}

// POST: 어드민 생성 (슈퍼 어드민만)
export async function POST(req: NextRequest) {
  const admin = await getSuperAdmin()
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json().catch(() => ({}))
  const { email, nickname, password, role } = body

  if (!email || !password || !nickname) {
    return NextResponse.json({ error: 'email, nickname, password required' }, { status: 400 })
  }

  // 비밀번호 규칙 검증 (OST-06)
  if (!validatePassword(password)) {
    return NextResponse.json({ error: 'Password must be 8+ chars with letters, numbers, and special characters' }, { status: 400 })
  }

  const hash = await bcrypt.hash(password, 12)

  const { data, error } = await supabaseAdmin.from('admin_users').insert({
    email,
    nickname,
    password_hash: hash,
    role: role === 'super_admin' ? 'super_admin' : 'admin',
    password_changed_at: new Date().toISOString(),
  }).select('id, email, nickname, role').single()

  if (error) {
    if (error.code === '23505') return NextResponse.json({ error: 'Email already exists' }, { status: 409 })
    return NextResponse.json({ error: 'DB error' }, { status: 500 })
  }

  await logAction(admin.id as string, admin.email as string, 'admin_create', `Created admin: ${email} (${role || 'admin'})`)
  return NextResponse.json(data)
}

// PUT: 어드민 수정 (슈퍼 어드민만)
export async function PUT(req: NextRequest) {
  const admin = await getSuperAdmin()
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json().catch(() => ({}))
  const { id, is_active, role, nickname } = body

  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

  const update: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if (typeof is_active === 'boolean') update.is_active = is_active
  if (role === 'admin' || role === 'super_admin') update.role = role
  if (nickname) update.nickname = nickname

  const { error } = await supabaseAdmin.from('admin_users').update(update).eq('id', id)
  if (error) return NextResponse.json({ error: 'DB error' }, { status: 500 })

  const detail = Object.entries(update).filter(([k]) => k !== 'updated_at').map(([k, v]) => `${k}=${v}`).join(', ')
  await logAction(admin.id as string, admin.email as string, 'admin_update', `Updated ${id}: ${detail}`)

  return NextResponse.json({ ok: true })
}

// DELETE: 어드민 탈퇴 (슈퍼 어드민만)
export async function DELETE(req: NextRequest) {
  const admin = await getSuperAdmin()
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json().catch(() => ({}))
  const { id } = body

  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })
  if (id === admin.id) return NextResponse.json({ error: 'Cannot delete yourself' }, { status: 400 })

  // 탈퇴 (비활성화가 아닌 실제 삭제)
  const { data: targetUser } = await supabaseAdmin.from('admin_users').select('email').eq('id', id).single()
  const { error } = await supabaseAdmin.from('admin_users').delete().eq('id', id)
  if (error) return NextResponse.json({ error: 'DB error' }, { status: 500 })

  await logAction(admin.id as string, admin.email as string, 'admin_delete', `Deleted admin: ${targetUser?.email}`)
  return NextResponse.json({ ok: true })
}

function validatePassword(pw: string): boolean {
  if (pw.length < 8) return false
  const hasLetter = /[a-zA-Z]/.test(pw)
  const hasNumber = /[0-9]/.test(pw)
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pw)
  // 3종류 8자리 이상
  if (hasLetter && hasNumber && hasSpecial && pw.length >= 8) return true
  // 2종류 10자리 이상
  const types = [hasLetter, hasNumber, hasSpecial].filter(Boolean).length
  if (types >= 2 && pw.length >= 10) return true
  return false
}
