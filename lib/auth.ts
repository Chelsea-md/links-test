import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { supabaseAdmin } from './supabase'

function requireEnv(key: string): string {
  const val = process.env[key]
  if (!val) throw new Error(`Missing required environment variable: ${key}`)
  return val
}

async function logAction(adminId: string | null, email: string, action: string, detail: string | null, ip: string) {
  await supabaseAdmin.from('admin_logs').insert({ admin_id: adminId, email, action, detail, ip })
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email:    { label: 'Email',    type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null

        const ip = (req?.headers?.['x-forwarded-for'] as string)?.split(',').pop()?.trim()
          || (req?.headers?.['x-real-ip'] as string) || 'unknown'

        // DB에서 admin_users 조회
        const { data: user } = await supabaseAdmin
          .from('admin_users')
          .select('*')
          .eq('email', credentials.email)
          .single()

        if (!user) {
          await logAction(null, credentials.email, 'login_fail', 'User not found', ip)
          return null
        }

        // 계정 활성화 여부
        if (!user.is_active) {
          await logAction(user.id, user.email, 'login_fail', 'Account deactivated', ip)
          return null
        }

        // 계정 잠금 확인 (OST-05: 5회 실패 시 10분 잠금)
        if (user.locked_until && new Date(user.locked_until) > new Date()) {
          await logAction(user.id, user.email, 'login_locked', 'Account locked', ip)
          return null
        }

        // 3개월 미접속 잠금 (OST-04)
        if (user.last_login_at) {
          const threeMonthsAgo = new Date()
          threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3)
          if (new Date(user.last_login_at) < threeMonthsAgo) {
            await supabaseAdmin.from('admin_users').update({ is_active: false }).eq('id', user.id)
            await logAction(user.id, user.email, 'login_fail', 'Account locked due to 3-month inactivity', ip)
            return null
          }
        }

        // 비밀번호 검증 (OST-07: bcrypt)
        const passwordMatch = await bcrypt.compare(credentials.password, user.password_hash)

        if (!passwordMatch) {
          const failCount = (user.login_fail_count || 0) + 1
          const update: Record<string, unknown> = { login_fail_count: failCount }
          // OST-05: 5회 실패 시 10분 잠금
          if (failCount >= 5) {
            update.locked_until = new Date(Date.now() + 10 * 60 * 1000).toISOString()
          }
          await supabaseAdmin.from('admin_users').update(update).eq('id', user.id)
          await logAction(user.id, user.email, 'login_fail', `Failed attempt ${failCount}`, ip)
          return null
        }

        // 성공: 카운터 리셋, 마지막 접속 업데이트, 세션 토큰 생성 (OST-10 동시접속 방지)
        const sessionToken = crypto.randomUUID()
        await supabaseAdmin.from('admin_users').update({
          login_fail_count: 0,
          locked_until: null,
          last_login_at: new Date().toISOString(),
          last_login_ip: ip,
          session_token: sessionToken,
        }).eq('id', user.id)

        await logAction(user.id, user.email, 'login_success', null, ip)

        return {
          id: user.id,
          email: user.email,
          name: user.nickname,
          role: user.role,
          sessionToken,
          passwordChangedAt: user.password_changed_at,
        } as any
      },
    }),
  ],
  pages: { signIn: '/admin/login' },
  session: {
    strategy: 'jwt',
    maxAge: 60 * 60, // OST-09: 60분 세션 타임아웃
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as any).id
        token.role = (user as any).role
        token.sessionToken = (user as any).sessionToken
        token.passwordChangedAt = (user as any).passwordChangedAt
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        const u = session.user as Record<string, unknown>
        u.id = token.id
        u.role = token.role
        u.sessionToken = token.sessionToken
        u.passwordChangedAt = token.passwordChangedAt
      }
      return session
    },
  },
  secret: requireEnv('NEXTAUTH_SECRET'),
}
