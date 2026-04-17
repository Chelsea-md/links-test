'use client'
import { Social, ElementStyle } from '@/types'
import { useState } from 'react'

function SocialBtn({ social, isLast, socialStyle }: { social: Social; isLast: boolean; socialStyle?: ElementStyle }) {
  const [hovered, setHovered] = useState(false)
  const track = () => {
    fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_type: 'social_click', url: social.url, title: social.label || social.icon_text }),
    }).catch(() => {})
  }
  return (
    <a
      href={social.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={track}
      onAuxClick={track}
      style={{
        width: 80, height: 68,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        background: hovered ? '#7b39fc' : '#251f41',
        color: hovered ? '#fff' : '#e8e4ff',
        fontFamily: socialStyle ? `'${socialStyle.fontFamily}', sans-serif` : 'var(--mono)',
        fontSize: socialStyle?.fontSize ?? 20, fontWeight: 500, letterSpacing: '0.06em',
        border: 'none',
        borderRight: isLast ? 'none' : '1px solid rgba(255,255,255,0.12)',
        cursor: 'pointer',
        textDecoration: 'none',
        transition: 'background 90ms, color 90ms',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {social.icon_mode === 'img' && social.icon_url
        ? <img src={social.icon_url} alt={social.label} style={{ width: 36, height: 36, objectFit: 'cover' }} />
        : (social.icon_text || social.label)
      }
    </a>
  )
}

export default function SocialBar({ socials, socialStyle, socialBottom }: { socials: Social[]; socialStyle?: ElementStyle; socialBottom?: number }) {
  if (!socials.length) return null
  return (
    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: socialBottom ?? 22 }}>
      <div style={{ display: 'inline-flex', border: '1px solid rgba(255,255,255,0.12)' }}>
        {socials.map((s, i) => (
          <SocialBtn key={s.id} social={s} isLast={i === socials.length - 1} socialStyle={socialStyle} />
        ))}
      </div>
    </div>
  )
}
