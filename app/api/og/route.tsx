import { ImageResponse } from 'next/og'
import { supabaseAdmin } from '@/lib/supabase'

export const dynamic = 'force-dynamic'
export const revalidate = 0
// Use Node runtime (default) — better compatibility with <img> fetching than Edge

export async function GET() {
  const { data: profile } = await supabaseAdmin.from('profiles').select('*').single()

  const handle = profile?.handle || '@CONX'
  const bio = profile?.bio || 'Connecting Culture, Capital, and Technology'
  const logoUrl = profile?.logo_url || null
  const logoText = profile?.logo_text || 'CX'

  // Pre-fetch logo as data URL for reliable Satori rendering
  let logoDataUrl: string | null = null
  if (logoUrl) {
    try {
      const res = await fetch(logoUrl)
      if (res.ok) {
        const contentType = res.headers.get('content-type') || 'image/png'
        const buffer = await res.arrayBuffer()
        const base64 = Buffer.from(buffer).toString('base64')
        logoDataUrl = `data:${contentType};base64,${base64}`
      }
    } catch {
      // fall back to text logo
    }
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          background: '#080612',
          fontFamily: 'sans-serif',
          overflow: 'hidden',
        }}
      >
        {/* Video-like ambient gradient layers */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #120a2e 0%, #080612 50%, #1a0a3e 100%)' }} />

        {/* Top-left purple glow */}
        <div style={{
          position: 'absolute', top: -200, left: -100, width: 700, height: 700,
          background: 'radial-gradient(circle, rgba(123,57,252,0.45) 0%, rgba(123,57,252,0.15) 35%, transparent 65%)',
          display: 'flex',
        }} />

        {/* Bottom-right purple glow */}
        <div style={{
          position: 'absolute', bottom: -150, right: -100, width: 600, height: 600,
          background: 'radial-gradient(circle, rgba(180,138,255,0.35) 0%, rgba(123,57,252,0.1) 40%, transparent 70%)',
          display: 'flex',
        }} />

        {/* Center ambient light */}
        <div style={{
          position: 'absolute', top: '30%', left: '50%', width: 800, height: 500,
          transform: 'translate(-50%, -50%)',
          background: 'radial-gradient(ellipse, rgba(123,57,252,0.2) 0%, transparent 70%)',
          display: 'flex',
        }} />

        {/* Content */}
        <div style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          {/* Logo box */}
          <div
            style={{
              width: 180,
              height: 180,
              border: '2.5px solid rgba(123,57,252,0.75)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(145deg, #1a1030, #0e0b1e)',
              marginBottom: 40,
              overflow: 'hidden',
              boxShadow: '0 0 60px rgba(123,57,252,0.4)',
            }}
          >
            {logoDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
              <img
                src={logoDataUrl}
                width={180}
                height={180}
                style={{ width: 180, height: 180, objectFit: 'cover', display: 'flex' }}
              />
            ) : (
              <div style={{ fontSize: 80, color: '#fff', fontWeight: 700, letterSpacing: '-0.03em', display: 'flex' }}>
                {logoText}
              </div>
            )}
          </div>

          {/* Handle */}
          <div
            style={{
              fontSize: 80,
              color: '#fff',
              letterSpacing: '-0.03em',
              marginBottom: 24,
              fontWeight: 700,
              display: 'flex',
            }}
          >
            {handle}
          </div>

          {/* Bio */}
          <div
            style={{
              fontSize: 34,
              color: 'rgba(244,241,255,0.8)',
              maxWidth: 940,
              textAlign: 'center',
              lineHeight: 1.4,
              display: 'flex',
              padding: '0 60px',
            }}
          >
            {bio}
          </div>
        </div>

        {/* Footer badge */}
        <div
          style={{
            position: 'absolute',
            bottom: 44,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontSize: 24,
            letterSpacing: '0.2em',
            color: 'rgba(180,138,255,0.8)',
            textTransform: 'uppercase',
            fontWeight: 600,
          }}
        >
          <div style={{ width: 10, height: 10, background: '#7b39fc', display: 'flex' }} />
          CONX Links
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  )
}
