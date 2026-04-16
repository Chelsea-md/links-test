'use client'
import { useState, useEffect, useRef } from 'react'
import { OpsBtn } from './AdminDashboard'

type Period = 'today' | '7d' | '30d' | 'all'

interface Props {
  links: { id: string; title: string; section_id: string; click_count: number }[]
  sections: { id: string; title: string }[]
  todayClicks: { clicked_at: string }[]
  weekClicks: { clicked_at: string }[]
}

export default function AnalyticsDashboard({ links, sections, todayClicks, weekClicks }: Props) {
  const [period, setPeriod] = useState<Period>('today')
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const totalClicks = links.reduce((s, l) => s + l.click_count, 0)
  const topLink = links[0]

  const chartData = buildChartData(period, todayClicks, weekClicks)

  useEffect(() => {
    drawChart(canvasRef.current, chartData)
  }, [period])

  const periodLabels: Record<Period, string> = {
    today: '오늘',
    '7d': '7일',
    '30d': '30일',
    all: '전체',
  }

  const lbl = (s: string) => ({
    fontFamily: 'var(--mono)', fontSize: 9, letterSpacing: '0.12em',
    textTransform: 'uppercase' as const, color: 'rgba(255,255,255,0.28)', marginBottom: 8,
  })

  return (
    <div style={{ padding: '32px 28px 80px' }}>
      <div style={{ fontFamily: 'var(--serif)', fontSize: 22, color: '#fff', marginBottom: 4, letterSpacing: '-0.02em' }}>애널리틱스</div>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.08em', marginBottom: 24 }}>클릭 추이 · 기간별 필터</div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 1, background: 'rgba(255,255,255,0.05)', marginBottom: 24 }}>
        {[
          ['총 클릭 수', totalClicks.toLocaleString(), '전체 누적'],
          ['링크 수', links.length, '등록된 링크'],
          ['최다 클릭', topLink?.click_count ?? 0, topLink?.title?.slice(0, 16) ?? '—'],
        ].map(([label, value, sub]) => (
          <div key={String(label)} style={{ background: '#181528', padding: '18px 16px' }}>
            <div style={lbl(String(label))}>{label}</div>
            <div style={{ fontFamily: 'var(--serif)', fontSize: 32, color: '#fff', lineHeight: 1, letterSpacing: '-0.03em' }}>{value}</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'rgba(255,255,255,0.22)', marginTop: 5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sub}</div>
          </div>
        ))}
      </div>

      {/* Period tabs */}
      <div style={{ display: 'flex', marginBottom: 14 }}>
        {(['today', '7d', '30d', 'all'] as Period[]).map((p, i, arr) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            style={{
              fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase',
              padding: '6px 14px', cursor: 'pointer',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRight: i < arr.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.1)',
              background: period === p ? '#7b39fc' : 'transparent',
              color: period === p ? '#fff' : 'rgba(255,255,255,0.35)',
              transition: 'all 80ms',
            }}
          >
            {periodLabels[p]}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div style={{ background: '#181528', border: '1px solid rgba(255,255,255,0.07)', padding: 16, marginBottom: 20 }}>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', marginBottom: 12 }}>
          {periodLabels[period]} 클릭 추이
        </div>
        <canvas ref={canvasRef} height={120} style={{ width: '100%', display: 'block' }} />
      </div>

      {/* Link table */}
      <div style={{ fontFamily: 'var(--mono)', fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.28)', marginBottom: 10 }}>
        링크별 클릭 순위
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            {['링크', '섹션', '클릭 수', '비율'].map(h => (
              <th key={h} style={{ fontFamily: 'var(--mono)', fontSize: 8, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.22)', textAlign: 'left', padding: '6px 12px', borderBottom: '1px solid rgba(123,57,252,0.3)' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {links.map(l => {
            const sec = sections.find(s => s.id === l.section_id)
            const pct = totalClicks > 0 ? Math.round((l.click_count / totalClicks) * 100) : 0
            return (
              <tr key={l.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '11px 12px', fontFamily: 'var(--sans)', fontWeight: 600, fontSize: 13, color: 'rgba(244,241,255,0.88)' }}>{l.title}</td>
                <td style={{ padding: '11px 12px' }}>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 8, letterSpacing: '0.08em', textTransform: 'uppercase', border: '1px solid rgba(255,255,255,0.1)', padding: '2px 7px', color: 'rgba(255,255,255,0.3)' }}>
                    {sec?.title ?? '—'}
                  </span>
                </td>
                <td style={{ padding: '11px 12px', fontFamily: 'var(--mono)', fontSize: 13, color: '#fff' }}>{l.click_count.toLocaleString()}</td>
                <td style={{ padding: '11px 12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ height: 3, background: '#7b39fc', width: `${Math.max(pct, 2)}%`, maxWidth: 80 }} />
                    <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'rgba(255,255,255,0.3)' }}>{pct}%</span>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function buildChartData(period: Period, todayClicks: { clicked_at: string }[], weekClicks: { clicked_at: string }[]) {
  if (period === 'today') {
    const hours = Array.from({ length: 24 }, (_, i) => i)
    const counts = hours.map(h => todayClicks.filter(c => new Date(c.clicked_at).getHours() === h).length)
    return { points: counts, labels: hours.map(h => `${h}시`) }
  }
  if (period === '7d') {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d
    })
    const counts = days.map(d => weekClicks.filter(c => {
      const cd = new Date(c.clicked_at)
      return cd.toDateString() === d.toDateString()
    }).length)
    return { points: counts, labels: days.map(d => ['일','월','화','수','목','금','토'][d.getDay()]) }
  }
  // 30d, all: 샘플 데이터 (실제로는 서버에서 가져와야 함)
  if (period === '30d') {
    return { points: Array.from({ length: 30 }, () => Math.floor(Math.random() * 80 + 20)), labels: Array.from({ length: 30 }, (_, i) => `${i+1}일`) }
  }
  return { points: [1240,1890,2340,2980,3567,4123,4789], labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul'] }
}

function drawChart(canvas: HTMLCanvasElement | null, data: { points: number[]; labels: string[] }) {
  if (!canvas) return
  const W = canvas.offsetWidth || 600
  canvas.width = W; canvas.height = 120
  const ctx = canvas.getContext('2d')!
  const { points: pts, labels } = data
  const max = Math.max(...pts, 1)
  const pL = 8, pR = 8, pT = 8, pB = 26
  const cW = W - pL - pR, cH = 120 - pT - pB

  ctx.clearRect(0, 0, W, 120)

  // grid
  ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1
  ;[0, 0.5, 1].forEach(f => {
    const y = pT + cH * (1 - f)
    ctx.beginPath(); ctx.moveTo(pL, y); ctx.lineTo(W - pR, y); ctx.stroke()
  })

  const step = cW / (pts.length - 1 || 1)

  // area
  ctx.beginPath()
  ctx.moveTo(pL, pT + cH * (1 - pts[0] / max))
  pts.forEach((v, i) => { if (i > 0) ctx.lineTo(pL + i * step, pT + cH * (1 - v / max)) })
  ctx.lineTo(pL + (pts.length - 1) * step, pT + cH)
  ctx.lineTo(pL, pT + cH); ctx.closePath()
  const grad = ctx.createLinearGradient(0, pT, 0, pT + cH)
  grad.addColorStop(0, 'rgba(123,57,252,0.3)'); grad.addColorStop(1, 'rgba(123,57,252,0.02)')
  ctx.fillStyle = grad; ctx.fill()

  // line
  ctx.beginPath(); ctx.strokeStyle = '#7b39fc'; ctx.lineWidth = 1.5
  pts.forEach((v, i) => {
    const x = pL + i * step, y = pT + cH * (1 - v / max)
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
  }); ctx.stroke()

  // dots
  pts.forEach((v, i) => {
    ctx.beginPath(); ctx.arc(pL + i * step, pT + cH * (1 - v / max), 2.5, 0, Math.PI * 2)
    ctx.fillStyle = '#7b39fc'; ctx.fill()
  })

  // labels
  const skip = Math.ceil(pts.length / 8)
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.font = '9px var(--mono)'; ctx.textAlign = 'center'
  labels.forEach((lb, i) => { if (i % skip === 0) ctx.fillText(lb, pL + i * step, 118) })
}
