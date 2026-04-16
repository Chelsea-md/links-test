'use client'
import { Section, Link } from '@/types'

export default function StatsPanel({ sections, links, monthClicks }: {
  sections: Section[]; links: Link[]; monthClicks: number
}) {
  const totalClicks = links.reduce((s, l) => s + (l.click_count ?? 0), 0)
  const topLink = [...links].sort((a, b) => (b.click_count ?? 0) - (a.click_count ?? 0))[0]
  const visibleLinks = links.filter(l => (l as any).is_visible !== false)

  const statCard = (label: string, value: string | number, sub?: string, invert = false) => (
    <div style={{
      background: invert ? '#7b39fc' : '#181528',
      border: invert ? 'none' : '1px solid rgba(255,255,255,0.08)',
      padding: '20px 24px',
    }}>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, letterSpacing: '0.12em', textTransform: 'uppercase', color: invert ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.35)', marginBottom: 10 }}>{label}</div>
      <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 36, fontWeight: 400, letterSpacing: '-0.04em', color: '#fff', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: invert ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.3)', marginTop: 8, letterSpacing: '0.04em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 180 }}>{sub}</div>}
    </div>
  )

  return (
    <div>
      <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 22, color: '#fff', letterSpacing: '-0.02em', marginBottom: 4 }}>대시보드</div>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: 'rgba(244,241,255,0.4)', letterSpacing: '0.08em', marginBottom: 24 }}>@Official_CONX · 실시간 통계</div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, marginBottom: 32, background: 'rgba(255,255,255,0.04)' }}>
        {statCard('총 클릭 수', totalClicks.toLocaleString(), '전체 누적')}
        {statCard('이번 달', monthClicks.toLocaleString(), '클릭 수')}
        {statCard('최다 클릭', topLink?.click_count ?? 0, topLink?.title ?? '—')}
        {statCard('활성 링크', `${visibleLinks.length}/${links.length}`, `${sections.length}개 섹션`, true)}
      </div>

      {/* Link table */}
      <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 18, color: '#fff', letterSpacing: '-0.02em', marginBottom: 16 }}>링크별 클릭 현황</div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            {['링크', '섹션', '상태', '클릭 수', '비율'].map(h => (
              <th key={h} style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', textAlign: 'left', padding: '8px 14px', borderBottom: '2px solid rgba(123,57,252,0.4)' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...links].sort((a, b) => (b.click_count ?? 0) - (a.click_count ?? 0)).map(link => {
            const sec = sections.find(s => s.id === link.section_id)
            const pct = totalClicks > 0 ? Math.round((link.click_count / totalClicks) * 100) : 0
            return (
              <tr key={link.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', opacity: (link as any).is_visible === false ? 0.45 : 1 }}>
                <td style={{ padding: '12px 14px', fontFamily: "'Manrope', sans-serif", fontWeight: 600, fontSize: 13, color: 'rgba(244,241,255,0.9)' }}>{link.title}</td>
                <td style={{ padding: '12px 14px' }}>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', border: '1px solid rgba(255,255,255,0.12)', padding: '3px 8px', color: 'rgba(255,255,255,0.45)' }}>
                    {sec?.title ?? '—'}
                  </span>
                </td>
                <td style={{ padding: '12px 14px' }}>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, letterSpacing: '0.08em', color: (link as any).is_visible === false ? 'rgba(255,100,100,0.6)' : 'rgba(93,202,165,0.8)' }}>
                    {(link as any).is_visible === false ? '숨김' : '표시'}
                  </span>
                </td>
                <td style={{ padding: '12px 14px', fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: '#fff' }}>{link.click_count ?? 0}</td>
                <td style={{ padding: '12px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ height: 3, background: '#7b39fc', width: `${Math.max(pct, 2)}%`, maxWidth: 80, minWidth: 2 }} />
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>{pct}%</span>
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
