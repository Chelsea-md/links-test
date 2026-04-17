import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import { limits, getIp } from '@/lib/rate-limit'
import { normalizeUrl } from '@/lib/url'
import { EventType } from '@/types'

export const dynamic = 'force-dynamic'

const ROLLING_DAYS = 30
const ROLLING_MS = ROLLING_DAYS * 24 * 60 * 60 * 1000
const VALID_TYPES: EventType[] = ['link_click', 'social_click', 'share_click']
const VALID_SHARE_SOURCES = ['x', 'facebook', 'linkedin', 'copy']

// POST: record an event (public, rate-limited)
export async function POST(req: NextRequest) {
  const ip = getIp(req)
  if (!limits.click(ip).ok) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  const body = await req.json().catch(() => ({}))
  const { event_type, url, title, share_source } = body

  if (!VALID_TYPES.includes(event_type)) {
    return NextResponse.json({ error: 'Invalid event_type' }, { status: 400 })
  }

  let item_key = ''
  let item_title: string | null = null

  if (event_type === 'share_click') {
    if (!VALID_SHARE_SOURCES.includes(share_source)) {
      return NextResponse.json({ error: 'Invalid share_source' }, { status: 400 })
    }
    item_key = `share:${share_source}`
    item_title = share_source
  } else {
    const normalized = normalizeUrl(url || '')
    if (!normalized) {
      return NextResponse.json({ error: 'url required' }, { status: 400 })
    }
    item_key = normalized
    item_title = typeof title === 'string' ? title.slice(0, 200) : null
  }

  const { error } = await supabaseAdmin.from('events').insert({ event_type, item_key, item_title })
  if (error) return NextResponse.json({ error: 'DB error: ' + error.message }, { status: 500 })

  return NextResponse.json({ ok: true })
}

// GET: aggregated stats (auth required)
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!limits.admin(getIp(req)).ok) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  const url = new URL(req.url)
  const days = Math.min(Math.max(parseInt(url.searchParams.get('days') ?? '30'), 1), ROLLING_DAYS)

  // Lazy cleanup — delete events older than 30 days (fire-and-forget)
  const cutoff = new Date(Date.now() - ROLLING_MS).toISOString()
  supabaseAdmin.from('events').delete().lt('occurred_at', cutoff).then(() => {}, () => {})

  // Fetch events within window
  const since = new Date()
  since.setDate(since.getDate() - days + 1)
  since.setHours(0, 0, 0, 0)

  const { data, error } = await supabaseAdmin
    .from('events')
    .select('event_type, item_key, item_title, occurred_at')
    .gte('occurred_at', since.toISOString())
    .order('occurred_at')

  if (error) return NextResponse.json({ error: 'DB error: ' + error.message }, { status: 500 })

  // Build daily buckets
  const byDate: Record<string, number> = {}
  for (let i = 0; i < days; i++) {
    const d = new Date(since)
    d.setDate(d.getDate() + i)
    byDate[d.toISOString().slice(0, 10)] = 0
  }

  const byType: Record<EventType, number> = { link_click: 0, social_click: 0, share_click: 0 }
  const grouped: Record<string, { event_type: EventType; key: string; title: string; count: number }> = {}

  for (const row of data ?? []) {
    const date = row.occurred_at.slice(0, 10)
    if (date in byDate) byDate[date]++
    byType[row.event_type as EventType]++

    const groupKey = `${row.event_type}|${row.item_key}`
    if (!grouped[groupKey]) {
      grouped[groupKey] = {
        event_type: row.event_type as EventType,
        key: row.item_key,
        title: row.item_title || row.item_key,
        count: 0,
      }
    }
    grouped[groupKey].count++
    // Use most recent title (last write wins)
    if (row.item_title) grouped[groupKey].title = row.item_title
  }

  const groupedArr = Object.values(grouped)
  const topLinks = groupedArr
    .filter(g => g.event_type === 'link_click')
    .sort((a, b) => b.count - a.count)
    .slice(0, 20)
  const topSocials = groupedArr
    .filter(g => g.event_type === 'social_click')
    .sort((a, b) => b.count - a.count)
    .slice(0, 20)

  const shareBreakdown: Record<string, number> = {}
  for (const g of groupedArr.filter(g => g.event_type === 'share_click')) {
    const source = g.key.replace(/^share:/, '')
    shareBreakdown[source] = g.count
  }

  return NextResponse.json({
    total: (data ?? []).length,
    days,
    daily: Object.entries(byDate).map(([date, count]) => ({ date, count })),
    byType,
    topLinks,
    topSocials,
    shareBreakdown,
  })
}
