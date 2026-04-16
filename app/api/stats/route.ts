import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import { limits, getIp } from '@/lib/rate-limit'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!limits.admin(getIp(req)).ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  const url = new URL(req.url)
  const days = Math.min(parseInt(url.searchParams.get('days') ?? '7'), 90)

  const since = new Date()
  since.setDate(since.getDate() - days + 1)
  since.setHours(0, 0, 0, 0)

  const { data, error } = await supabaseAdmin
    .from('clicks')
    .select('clicked_at, link_id')
    .gte('clicked_at', since.toISOString())
    .order('clicked_at')

  if (error) return NextResponse.json({ error: 'DB error' }, { status: 500 })

  // 날짜 버킷 초기화 (빈 날도 0으로)
  const byDate: Record<string, number> = {}
  for (let i = 0; i < days; i++) {
    const d = new Date(since)
    d.setDate(d.getDate() + i)
    byDate[d.toISOString().slice(0, 10)] = 0
  }

  const byLink: Record<string, number> = {}
  for (const row of data ?? []) {
    const date = row.clicked_at.slice(0, 10)
    byDate[date] = (byDate[date] ?? 0) + 1
    byLink[row.link_id] = (byLink[row.link_id] ?? 0) + 1
  }

  return NextResponse.json({
    daily: Object.entries(byDate).map(([date, count]) => ({ date, count })),
    byLink,
    total: (data ?? []).length,
  })
}
