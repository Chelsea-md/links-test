/**
 * [패치] NextAuth 라우트에 로그인 Rate Limit 적용
 * limits.login이 정의만 되고 실제 호출 안 되던 문제 수정
 */
import { NextRequest, NextResponse } from 'next/server'
import NextAuth from 'next-auth'
import { authOptions } from '@/lib/auth'
import { limits, getIp } from '@/lib/rate-limit'

const handler = NextAuth(authOptions)

export async function GET(req: NextRequest, ctx: { params: { nextauth: string[] } }) {
  return handler(req, ctx)
}

export async function POST(req: NextRequest, ctx: { params: { nextauth: string[] } }) {
  // 로그인 시도에만 rate limit 적용 (callback/credentials)
  const url = new URL(req.url)
  const isLoginAttempt = url.pathname.includes('/callback/credentials')

  if (isLoginAttempt) {
    const ip = getIp(req)
    const rl = limits.login(ip)
    if (!rl.ok) {
      return NextResponse.json(
        { error: 'Too many login attempts. Try again in 10 minutes.' },
        { status: 429 }
      )
    }
  }

  return handler(req, ctx)
}
