'use client'
import { Profile, ElementStyle } from '@/types'

interface Props {
  profile: Profile
  handleStyle?: ElementStyle
  bioStyle?: ElementStyle
  headerBottom?: number
}

/**
 * [패치] dangerouslySetInnerHTML 제거 → Stored XSS 방지
 * bio의 <br> 태그만 줄바꿈으로 처리, 나머지 HTML은 텍스트로 렌더링
 */
export default function ProfileHeader({ profile, handleStyle, bioStyle, headerBottom }: Props) {
  // bio를 줄바꿈 기준으로 분리해서 <br> 없이 안전하게 렌더링
  const bioLines = profile.bio
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .split(/<br\s*\/?>/i)
    .map(line => line.trim())
    .filter(Boolean)

  return (
    <div style={{ textAlign: 'center', marginBottom: headerBottom ?? 36, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/* Logo */}
      <div style={{ position: 'relative', display: 'inline-block', marginBottom: 14 }}>
        <div style={{
          width: 100, height: 100,
          border: '1.5px solid rgba(123,57,252,0.65)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'linear-gradient(145deg,#1a1030,#0e0b1e)',
          overflow: 'hidden',
        }}>
          {profile.logo_url
            ? <img src={profile.logo_url} alt="logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <span style={{ fontFamily: 'var(--serif)', fontSize: 36, color: '#fff', letterSpacing: '-0.03em' }}>{profile.logo_text}</span>
          }
        </div>
        <div style={{ position: 'absolute', bottom: -2, right: -2, width: 11, height: 11, background: '#7b39fc' }} />
      </div>

      {/* Live pip */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 14,
        fontFamily: 'var(--mono)', fontSize: 14, letterSpacing: '0.14em', color: '#b48aff', textTransform: 'uppercase' }}>
        <div style={{ width: 8, height: 8, background: '#7b39fc', animation: 'pip-blink 1.8s ease-in-out infinite', flexShrink: 0 }} />
        <span>Live</span>
      </div>

      {/* Handle — React 텍스트 렌더링 (자동 이스케이프) */}
      <h1 style={{
        fontFamily: handleStyle ? `'${handleStyle.fontFamily}', sans-serif` : 'var(--serif)',
        fontSize: handleStyle?.fontSize ?? 48,
        letterSpacing: '-0.03em', color: '#fff', marginBottom: 12, fontWeight: 400,
      }}>
        {profile.handle}
      </h1>

      {/* [패치] Bio — dangerouslySetInnerHTML 제거, 줄바꿈만 처리 */}
      <p style={{
        fontFamily: bioStyle ? `'${bioStyle.fontFamily}', sans-serif` : 'var(--serif)',
        fontStyle: 'italic',
        fontSize: bioStyle?.fontSize ?? 22,
        color: 'var(--tx2)', lineHeight: 1.7, marginBottom: 0,
      }}>
        {bioLines.map((line, i) => (
          <span key={i}>
            {line}
            {i < bioLines.length - 1 && <br />}
          </span>
        ))}
      </p>
    </div>
  )
}
