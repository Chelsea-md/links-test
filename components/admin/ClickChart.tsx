'use client'
import { useState, useEffect } from 'react'
import { DailyStat } from '@/types'

const PERIODS = [
  { label: '7일', days: 7 },
  { label: '30일', days: 30 },
  { label: '90일', days: 90 },
]

export default function ClickChart() {
  const [days, setDays] = useState(7)
  const [data, setData] = useState<DailyStat[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/stats?days=${days}`)
      .then(r => r.json())
      .then(d => { setData(d.daily ?? []); setTotal(d.total ?? 0) })
      .finally(() => setLoading(false))
  }, [days])

  const max = Math.max(...data.map(d => d.count), 1)
  const H = 80 // chart height px
  const BAR_W = days <= 7 ? 28 : days <= 30 ? 12 : 6
  const GAP = days <= 7 ? 6 : days <= 30 ? 3 : 2
  const chartW = data.length * (BAR_W + GAP) - GAP

  const mono = { fontFamily: "'JetBrains Mono', monospace" } as const

  return (
    <div style={{ background: '#181528', border: '1px solid rgba(255,255,255,0.08)', padding: '20px 22px', marginBottom: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <div style={{ ...mono, fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#b48aff', marginBottom: 4 }}>
            클릭 추이
          </div>
          <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 28, color: '#fff', letterSpacing: '-0.03em', lineHeight: 1 }}>
            {total.toLocaleString()}
            <span style={{ ...mono, fontSize: 10, color: 'rgba(255,255,255,0.35)', marginLeft: 8, letterSpacing: '0.05em' }}>
              최근 {days}일
            </span>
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
                  ...mono, fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase',
                  padding: '5px 12px', cursor: 'pointer',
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
          <div style={{ height: H + 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ ...mono, fontSize: 10, color: 'rgba(255,255,255,0.2)', letterSpacing: '0.1em' }}>LOADING...</span>
          </div>
        ) : (
          <svg width={Math.max(chartW, 300)} height={H + 24} style={{ display: 'block', overflow: 'visible' }}>
            {data.map((d, i) => {
              const barH = max === 0 ? 2 : Math.max(Math.round((d.count / max) * H), d.count > 0 ? 3 : 1)
              const x = i * (BAR_W + GAP)
              const y = H - barH
              const isWeekend = [0, 6].includes(new Date(d.date + 'T12:00:00').getDay())
              const showLabel = days <= 7 || (days <= 30 && i % 5 === 0) || (days > 30 && i % 15 === 0)

              return (
                <g key={d.date}>
                  {/* bar */}
                  <rect
                    x={x} y={y} width={BAR_W} height={barH}
                    fill={d.count > 0 ? '#7b39fc' : 'rgba(123,57,252,0.15)'}
                    opacity={isWeekend && d.count > 0 ? 0.7 : 1}
                  />
                  {/* count label on top (7일 뷰만) */}
                  {days <= 7 && d.count > 0 && (
                    <text
                      x={x + BAR_W / 2} y={y - 5}
                      textAnchor="middle"
                      style={{ ...mono, fontSize: 9, fill: '#b48aff' }}
                    >{d.count}</text>
                  )}
                  {/* date label */}
                  {showLabel && (
                    <text
                      x={x + BAR_W / 2} y={H + 16}
                      textAnchor="middle"
                      style={{ ...mono, fontSize: 8, fill: 'rgba(255,255,255,0.25)' }}
                    >
                      {d.date.slice(5)}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>
        )}
      </div>
    </div>
  )
}
