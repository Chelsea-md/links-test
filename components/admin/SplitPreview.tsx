'use client'
import { Profile, Social, Section, Link } from '@/types'

interface Props {
  profile: Profile | null
  socials: Social[]
  sections: (Section & { links: Link[] })[]
}

export default function SplitPreview({ profile, socials, sections }: Props) {
  const mono = { fontFamily: "'JetBrains Mono', monospace" } as const
  const serif = { fontFamily: "'Instrument Serif', serif" } as const

  return (
    <div style={{
      position: 'sticky', top: 58,
      width: 220, flexShrink: 0,
    }}>
      <div style={{ ...mono, fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(123,57,252,0.7)', marginBottom: 10 }}>
        미리보기
      </div>

      {/* phone frame */}
      <div style={{
        width: 220, background: '#0d0b18',
        border: '1.5px solid rgba(123,57,252,0.3)',
        overflow: 'hidden',
        maxHeight: 'calc(100vh - 120px)',
        overflowY: 'auto',
      }}>
        {/* status bar */}
        <div style={{ background: 'rgba(123,57,252,0.1)', height: 24, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 12px' }}>
          <span style={{ ...mono, fontSize: 7, color: 'rgba(255,255,255,0.3)' }}>LIVE PREVIEW</span>
        </div>

        <div style={{ padding: '16px 12px 24px', background: '#080612' }}>
          {/* Profile */}
          {profile && (
            <div style={{ textAlign: 'center', marginBottom: 14 }}>
              <div style={{
                width: 40, height: 40, margin: '0 auto 8px',
                border: '1px solid rgba(123,57,252,0.6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'linear-gradient(145deg,#1a1030,#0e0b1e)',
                overflow: 'hidden', position: 'relative',
              }}>
                {profile.logo_url
                  ? <img src={profile.logo_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ ...serif, fontSize: 13, color: '#fff' }}>{profile.logo_text}</span>
                }
                <div style={{ position: 'absolute', bottom: -1, right: -1, width: 6, height: 6, background: '#7b39fc' }} />
              </div>
              <div style={{ ...mono, fontSize: 7, color: '#b48aff', marginBottom: 4, letterSpacing: '0.1em' }}>● LIVE</div>
              <div style={{ ...serif, fontSize: 13, color: '#fff', letterSpacing: '-0.02em', marginBottom: 4 }}>{profile.handle}</div>
              <div style={{ ...serif, fontStyle: 'italic', fontSize: 8, color: 'rgba(244,241,255,0.5)', lineHeight: 1.5 }}>
                {profile.bio.replace(/<br>/g, ' ')}
              </div>
            </div>
          )}

          {/* Socials */}
          {socials.length > 0 && (
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
              <div style={{ display: 'inline-flex', border: '1px solid rgba(255,255,255,0.1)' }}>
                {socials.map((s, i) => (
                  <div key={s.id} style={{
                    width: 28, height: 24,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: '#251f41', color: '#e8e4ff',
                    ...mono, fontSize: 7,
                    borderRight: i < socials.length - 1 ? '1px solid rgba(255,255,255,0.08)' : 'none',
                  }}>
                    {s.icon_mode === 'img' && s.icon_url
                      ? <img src={s.icon_url} alt="" style={{ width: 12, height: 12, objectFit: 'cover' }} />
                      : (s.icon_text || s.label).slice(0, 3)
                    }
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Divider */}
          <div style={{ height: 1, background: 'linear-gradient(90deg,transparent,rgba(123,57,252,0.4),transparent)', marginBottom: 12 }} />

          {/* Sections */}
          {sections.map(sec => (
            <div key={sec.id} style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
                <span style={{ ...mono, fontSize: 7, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(210,185,255,0.8)' }}>{sec.title}</span>
                <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg,rgba(123,57,252,0.3),transparent)' }} />
              </div>
              {sec.links.filter(l => (l as any).is_visible !== false).map((l, i) => (
                <div key={l.id} style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '0 8px', height: 28,
                  background: '#161228',
                  border: '1px solid rgba(255,255,255,0.07)',
                  borderTop: i === 0 ? '1px solid rgba(255,255,255,0.07)' : 'none',
                  overflow: 'hidden',
                }}>
                  {(l.icon_text || (l.icon_mode === 'img' && l.icon_url)) && (
                    <div style={{
                      width: 16, height: 16, flexShrink: 0,
                      border: '1px solid rgba(255,255,255,0.1)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(255,255,255,0.03)', overflow: 'hidden',
                    }}>
                      {l.icon_mode === 'img' && l.icon_url
                        ? <img src={l.icon_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <span style={{ ...mono, fontSize: 5, color: 'rgba(255,255,255,0.35)' }}>{l.icon_text}</span>
                      }
                    </div>
                  )}
                  <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 8, fontWeight: 600, color: 'rgba(244,241,255,0.85)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {l.title}
                  </span>
                  <span style={{ fontSize: 8, color: 'rgba(180,138,255,0.5)' }}>→</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
