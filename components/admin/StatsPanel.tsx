'use client'
import { useEffect, useState } from 'react'
import { Section, Link } from '@/types'
import { useLocale } from '@/lib/locale-context'

interface EventStats {
  total: number
  days: number
  byType: { link_click: number; social_click: number; share_click: number }
  topLinks: { key: string; title: string; count: number }[]
  topSocials: { key: string; title: string; count: number }[]
  shareBreakdown: Record<string, number>
}

export default function StatsPanel({ sections, links, refreshKey = 0 }: {
  sections: Section[]; links: Link[]; monthClicks: number; refreshKey?: number
}) {
  const { t } = useLocale()
  const [stats, setStats] = useState<EventStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch('/api/events?days=30', { credentials: 'include' })
      .then(r => r.json())
      .then(d => setStats(d))
      .finally(() => setLoading(false))
  }, [refreshKey])

  const totalClicks = links.reduce((s, l) => s + (l.click_count ?? 0), 0)
  const visibleLinks = links.filter(l => (l as any).is_visible !== false)

  const mono = "'JetBrains Mono', monospace"
  const serif = "'Instrument Serif', serif"

  const statCard = (label: string, value: string | number, sub?: string, invert = false) => (
    <div style={{
      background: invert ? '#7b39fc' : '#181528',
      border: invert ? 'none' : '1px solid rgba(255,255,255,0.08)',
      padding: '20px 24px',
    }}>
      <div style={{ fontFamily: mono, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: invert ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.4)', marginBottom: 10 }}>{label}</div>
      <div style={{ fontFamily: serif, fontSize: 40, fontWeight: 400, letterSpacing: '-0.04em', color: '#fff', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontFamily: mono, fontSize: 11, color: invert ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.35)', marginTop: 8, letterSpacing: '0.04em' }}>{sub}</div>}
    </div>
  )

  const tableHead = (cols: string[]) => (
    <thead>
      <tr>
        {cols.map(h => (
          <th key={h} style={{ fontFamily: mono, fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', textAlign: 'left', padding: '10px 14px', borderBottom: '2px solid rgba(123,57,252,0.4)' }}>{h}</th>
        ))}
      </tr>
    </thead>
  )

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 4 }}>
        <div style={{ fontFamily: serif, fontSize: 30, color: '#fff', letterSpacing: '-0.02em' }}>{t('dash.chart.title')}</div>
        <span style={{ fontFamily: mono, fontSize: 11, color: 'rgba(180,138,255,0.7)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>{t('dash.stats.last30')}</span>
      </div>
      <div style={{ fontFamily: mono, fontSize: 11, color: 'rgba(244,241,255,0.4)', letterSpacing: '0.08em', marginBottom: 24 }}>
        {t('dash.stats.subtitle')}
      </div>

      {/* Stat cards — overall */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, marginBottom: 32, background: 'rgba(255,255,255,0.04)' }}>
        {statCard(t('dash.stats.linkClicks'), stats?.byType.link_click.toLocaleString() ?? '—', t('dash.stats.last30days'))}
        {statCard(t('dash.stats.socialClicks'), stats?.byType.social_click.toLocaleString() ?? '—', t('dash.stats.last30days'))}
        {statCard(t('dash.stats.shares'), stats?.byType.share_click.toLocaleString() ?? '—', t('dash.stats.last30days'))}
        {statCard(t('dash.stats.activeLinks'), `${visibleLinks.length}/${links.length}`, t('dash.stats.sectionsCount').replace('{n}', String(sections.length)), true)}
      </div>

      {/* Top Links */}
      <Panel title={t('dash.topLinks.title')} subtitle={t('dash.topLinks.subtitle')}>
        {loading ? <Empty>{t('common.loading')}</Empty> : (stats?.topLinks.length ?? 0) === 0 ? <Empty>{t('dash.topLinks.empty')}</Empty> : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            {tableHead([t('dash.col.link'), t('dash.col.url'), t('dash.col.clicks'), t('dash.col.share')])}
            <tbody>
              {stats!.topLinks.map(row => {
                const total = stats!.byType.link_click
                const pct = total > 0 ? Math.round((row.count / total) * 100) : 0
                return (
                  <tr key={row.key} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '12px 14px', fontSize: 14, fontWeight: 600, color: 'rgba(244,241,255,0.92)' }}>{row.title || '—'}</td>
                    <td style={{ padding: '12px 14px', fontFamily: mono, fontSize: 11, color: 'rgba(255,255,255,0.4)', maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.key}</td>
                    <td style={{ padding: '12px 14px', fontFamily: mono, fontSize: 14, color: '#fff' }}>{row.count}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ height: 4, background: '#7b39fc', width: `${Math.max(pct, 2)}%`, maxWidth: 100, minWidth: 2 }} />
                        <span style={{ fontFamily: mono, fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{pct}%</span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </Panel>

      {/* Top Socials */}
      <Panel title={t('dash.topSocials.title')} subtitle={t('dash.topSocials.subtitle')}>
        {loading ? <Empty>{t('common.loading')}</Empty> : (stats?.topSocials.length ?? 0) === 0 ? <Empty>{t('dash.topSocials.empty')}</Empty> : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            {tableHead([t('dash.col.social'), t('dash.col.url'), t('dash.col.clicks')])}
            <tbody>
              {stats!.topSocials.map(row => (
                <tr key={row.key} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '12px 14px', fontSize: 14, fontWeight: 600, color: 'rgba(244,241,255,0.92)' }}>{row.title || '—'}</td>
                  <td style={{ padding: '12px 14px', fontFamily: mono, fontSize: 11, color: 'rgba(255,255,255,0.4)', maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.key}</td>
                  <td style={{ padding: '12px 14px', fontFamily: mono, fontSize: 14, color: '#fff' }}>{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>

      {/* Share breakdown */}
      <Panel title={t('dash.share.title')} subtitle={t('dash.share.subtitle')}>
        {loading ? <Empty>{t('common.loading')}</Empty> : Object.keys(stats?.shareBreakdown ?? {}).length === 0 ? <Empty>{t('dash.share.empty')}</Empty> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 1, background: 'rgba(255,255,255,0.04)' }}>
            {['x', 'facebook', 'linkedin', 'copy'].map(src => {
              const count = stats!.shareBreakdown[src] ?? 0
              const label = src.charAt(0).toUpperCase() + src.slice(1)
              return (
                <div key={src} style={{ background: '#181528', padding: '18px 20px' }}>
                  <div style={{ fontFamily: mono, fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', marginBottom: 8 }}>{label}</div>
                  <div style={{ fontFamily: serif, fontSize: 32, color: '#fff', fontWeight: 400, lineHeight: 1 }}>{count.toLocaleString()}</div>
                </div>
              )
            })}
          </div>
        )}
      </Panel>

      {/* Legacy link table (click_count counter for all-time) */}
      <Panel title={t('dash.allTime.title')} subtitle={t('dash.allTime.subtitle')}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          {tableHead([t('dash.col.link'), t('dash.col.section'), t('dash.col.status'), t('dash.col.clicks'), t('dash.col.share')])}
          <tbody>
            {[...links].sort((a, b) => (b.click_count ?? 0) - (a.click_count ?? 0)).map(link => {
              const sec = sections.find(s => s.id === link.section_id)
              const pct = totalClicks > 0 ? Math.round((link.click_count / totalClicks) * 100) : 0
              return (
                <tr key={link.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', opacity: (link as any).is_visible === false ? 0.45 : 1 }}>
                  <td style={{ padding: '12px 14px', fontSize: 14, fontWeight: 600, color: 'rgba(244,241,255,0.9)' }}>{link.title}</td>
                  <td style={{ padding: '12px 14px' }}>
                    <span style={{ fontFamily: mono, fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', border: '1px solid rgba(255,255,255,0.12)', padding: '3px 8px', color: 'rgba(255,255,255,0.5)' }}>
                      {sec?.title ?? '—'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    <span style={{ fontFamily: mono, fontSize: 11, color: (link as any).is_visible === false ? 'rgba(255,100,100,0.6)' : 'rgba(93,202,165,0.8)' }}>
                      {(link as any).is_visible === false ? t('dash.status.hidden') : t('dash.status.visible')}
                    </span>
                  </td>
                  <td style={{ padding: '12px 14px', fontFamily: mono, fontSize: 14, color: '#fff' }}>{link.click_count ?? 0}</td>
                  <td style={{ padding: '12px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ height: 3, background: '#7b39fc', width: `${Math.max(pct, 2)}%`, maxWidth: 80, minWidth: 2 }} />
                      <span style={{ fontFamily: mono, fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{pct}%</span>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Panel>
    </div>
  )
}

function Panel({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 32 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 12 }}>
        <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 22, color: '#fff', letterSpacing: '-0.02em' }}>{title}</div>
        {subtitle && <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.08em' }}>· {subtitle}</div>}
      </div>
      {children}
    </div>
  )
}

function Empty({ children }: { children: React.ReactNode }) {
  return <div style={{ padding: '24px', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 13 }}>{children}</div>
}
