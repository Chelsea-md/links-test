'use client'
import { useState, useEffect } from 'react'
import { DailyStat, EventType } from '@/types'
import { useLocale } from '@/lib/locale-context'

interface Stats {
  daily: DailyStat[]
  total: number
  byType: Record<EventType, number>
}

export default function ClickChart({ refreshKey = 0 }: { refreshKey?: number }) {
  const { t } = useLocale()
  const [days, setDays] = useState(7)
  const [stats, setStats] = useState<Stats>({ daily: [], total: 0, byType: { link_click: 0, social_click: 0, share_click: 0 } })
  const [loading, setLoading] = useState(true)

  const PERIODS = [
    { label: t('dash.chart.period7'), days: 7 },
    { label: t('dash.chart.period30'), days: 30 },
  ]

  useEffect(() => {
    setLoading(true)
    fetch(`/api/events?days=${days}`, { credentials: 'include' })
      .then(r => r.json())
      .then(d => setStats({ daily: d.daily ?? [], total: d.total ?? 0, byType: d.byType ?? { link_click: 0, social_click: 0, share_click: 0 } }))
      .finally(() => setLoading(false))
  }, [days, refreshKey])

  const data = stats.daily
  const max = Math.max(...data.map(d => d.count), 1)
  const H = 100
  const BAR_W = days <= 7 ? 36 : 14
  const GAP = days <= 7 ? 8 : 3
  const chartW = data.length * (BAR_W + GAP) - GAP

  const mono = { fontFamily: "'JetBrains Mono', monospace" } as const

  return (
    <div style={{ background: '#181528', border: '1px solid rgba(255,255,255,0.08)', padding: '24px 26px', marginBottom: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ ...mono, fontSize: 12, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#b48aff', marginBottom: 6 }}>
            {t('dash.chart.title')} · {t('dash.chart.lastDays').replace('{n}', String(days))}
          </div>
          <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 36, color: '#fff', letterSpacing: '-0.03em', lineHeight: 1 }}>
            {stats.total.toLocaleString()}
            <span style={{ ...mono, fontSize: 13, color: 'rgba(255,255,255,0.4)', marginLeft: 10, letterSpacing: '0.05em' }}>
              {t('dash.chart.totalEvents')}
            </span>
          </div>
          {/* Type breakdown */}
          <div style={{ display: 'flex', gap: 18, marginTop: 14 }}>
            <TypeBadge label={t('dash.chart.links')} count={stats.byType.link_click} color="#7b39fc" />
            <TypeBadge label={t('dash.chart.socials')} count={stats.byType.social_click} color="#b48aff" />
            <TypeBadge label={t('dash.chart.shares')} count={stats.byType.share_click} color="#5dcaa5" />
          </div>
        </div>

        {/* Period tabs */}
        <div style={{ display: 'flex' }}>
          {PERIODS.map((p, i) => {
            const on = p.days === days
            return (
              <button
                key={p.days}
                onClick={() => setDays(p.days)}
                style={{
                  ...mono, fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase',
                  padding: '8px 16px', cursor: 'pointer',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderLeft: i === 0 ? '1px solid rgba(255,255,255,0.1)' : 'none',
                  background: on ? '#7b39fc' : '#251f41',
                  color: on ? '#fff' : '#e8e4ff',
                  transition: 'all 80ms',
                }}
              >{p.label}</button>
            )
          })}
        </div>
      </div>

      {/* Chart */}
      <div style={{ overflowX: 'auto' }}>
        {loading ? (
          <div style={{ height: H + 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ ...mono, fontSize: 12, color: 'rgba(255,255,255,0.2)', letterSpacing: '0.1em' }}>{t('common.loading').toUpperCase()}</span>
          </div>
        ) : (
          <svg width={Math.max(chartW, 300)} height={H + 30} style={{ display: 'block', overflow: 'visible' }}>
            {data.map((d, i) => {
              const barH = max === 0 ? 2 : Math.max(Math.round((d.count / max) * H), d.count > 0 ? 4 : 1)
              const x = i * (BAR_W + GAP)
              const y = H - barH
              const showLabel = days <= 7 || i % 5 === 0

              return (
                <g key={d.date}>
                  <rect x={x} y={y} width={BAR_W} height={barH} fill={d.count > 0 ? '#7b39fc' : 'rgba(123,57,252,0.15)'} />
                  {days <= 7 && d.count > 0 && (
                    <text x={x + BAR_W / 2} y={y - 6} textAnchor="middle" style={{ ...mono, fontSize: 11, fill: '#b48aff' }}>
                      {d.count}
                    </text>
                  )}
                  {showLabel && (
                    <text x={x + BAR_W / 2} y={H + 18} textAnchor="middle" style={{ ...mono, fontSize: 10, fill: 'rgba(255,255,255,0.3)' }}>
                      {d.date.slice(5)}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>
        )}
      </div>

      <div style={{ ...mono, fontSize: 10, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.08em', marginTop: 16, textTransform: 'uppercase' }}>
        {t('dash.chart.footer')}
      </div>
    </div>
  )
}

function TypeBadge({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ width: 10, height: 10, background: color }} />
      <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{label}</span>
      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, color: '#fff', fontWeight: 600 }}>{count.toLocaleString()}</span>
    </div>
  )
}
