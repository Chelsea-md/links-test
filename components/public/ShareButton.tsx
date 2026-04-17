'use client'
import { useState, useEffect } from 'react'

interface Props {
  siteUrl: string
  handle: string
  bio: string
  /** If true, render as inline button (no fixed positioning). Default: false (floating top-right). */
  inline?: boolean
}

export default function ShareButton({ siteUrl, handle, bio, inline = false }: Props) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [hover, setHover] = useState(false)

  // ESC to close
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const shareUrl = (source: string) => `${siteUrl}/?utm_source=${source}&utm_medium=share`
  const welcomeText = `Get to know your ${handle} — ${bio}`

  const trackShare = (source: 'x' | 'facebook' | 'linkedin' | 'copy') => {
    fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_type: 'share_click', share_source: source }),
    }).catch(() => {})
  }

  const copyLink = async () => {
    trackShare('copy')
    try {
      await navigator.clipboard.writeText(shareUrl('copy'))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback for old browsers
      const input = document.createElement('input')
      input.value = shareUrl('copy')
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      document.body.removeChild(input)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const openShare = (platform: 'x' | 'facebook' | 'linkedin') => {
    trackShare(platform)
    const url = shareUrl(platform)
    const encUrl = encodeURIComponent(url)
    const encText = encodeURIComponent(welcomeText)
    let target = ''
    if (platform === 'x') target = `https://twitter.com/intent/tweet?text=${encText}&url=${encUrl}`
    else if (platform === 'facebook') target = `https://www.facebook.com/sharer/sharer.php?u=${encUrl}`
    else if (platform === 'linkedin') target = `https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`
    window.open(target, '_blank', 'noopener,noreferrer,width=600,height=500')
  }

  const shareBtnStyle: React.CSSProperties = {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    padding: '14px 12px', background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)', color: '#f4f1ff',
    cursor: 'pointer', fontSize: 14, fontWeight: 500,
    transition: 'background 80ms, border-color 80ms',
  }

  const buttonPositionStyle: React.CSSProperties = inline
    ? { position: 'relative' as const }
    : { position: 'fixed' as const, top: 24, right: 24, zIndex: 50 }

  return (
    <>
      {/* Share Button */}
      <button
        onClick={() => setOpen(true)}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        aria-label="Share"
        style={{
          ...buttonPositionStyle,
          width: 52, height: 52, borderRadius: '50%',
          background: hover ? 'rgba(123,57,252,0.95)' : 'rgba(8,6,18,0.75)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(123,57,252,0.4)',
          color: hover ? '#fff' : '#b48aff',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 120ms',
          boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
          <polyline points="16 6 12 2 8 6" />
          <line x1="12" y1="2" x2="12" y2="15" />
        </svg>
      </button>

      {/* Modal */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: '#181528', border: '1px solid rgba(123,57,252,0.3)',
              width: '100%', maxWidth: 480, maxHeight: '90vh', overflow: 'auto',
              padding: 24, borderRadius: 12,
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ margin: 0, fontFamily: 'var(--serif)', fontSize: 22, color: '#fff', fontWeight: 400 }}>
                Share this link
              </h3>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close"
                style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: 22, padding: 0, width: 28, height: 28 }}
              >✕</button>
            </div>

            {/* Thumbnail preview (OG image) */}
            <div style={{
              background: '#0e0b1e', border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: 8, overflow: 'hidden', marginBottom: 16,
              aspectRatio: '1.91 / 1',
            }}>
              <img
                src={`/api/og?v=${Date.now()}`}
                alt={`${handle} preview`}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>

            {/* Welcome text */}
            <div style={{ fontSize: 13, color: 'rgba(244,241,255,0.6)', marginBottom: 18, textAlign: 'center', lineHeight: 1.5 }}>
              CONX Links | Connecting Culture, Capital, and Technology
            </div>

            {/* Share buttons grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 10 }}>
              <button
                onClick={copyLink}
                style={{
                  ...shareBtnStyle,
                  background: copied ? 'rgba(100,255,160,0.15)' : 'rgba(255,255,255,0.05)',
                  borderColor: copied ? 'rgba(100,255,160,0.4)' : 'rgba(255,255,255,0.1)',
                  color: copied ? 'rgba(100,255,160,0.9)' : '#f4f1ff',
                }}
                onMouseEnter={e => !copied && ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(123,57,252,0.2)')}
                onMouseLeave={e => !copied && ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                </svg>
                {copied ? 'Copied!' : 'Copy Link'}
              </button>

              <button
                onClick={() => openShare('x')}
                style={shareBtnStyle}
                onMouseEnter={e => ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(123,57,252,0.2)')}
                onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                X
              </button>

              <button
                onClick={() => openShare('facebook')}
                style={shareBtnStyle}
                onMouseEnter={e => ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(123,57,252,0.2)')}
                onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                Facebook
              </button>

              <button
                onClick={() => openShare('linkedin')}
                style={shareBtnStyle}
                onMouseEnter={e => ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(123,57,252,0.2)')}
                onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.063 2.063 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                LinkedIn
              </button>
            </div>

            {/* URL display */}
            <div style={{
              marginTop: 12, padding: '10px 12px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              fontSize: 12, color: 'rgba(244,241,255,0.5)',
              wordBreak: 'break-all',
              borderRadius: 4,
            }}>
              {shareUrl('direct')}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
