import { ImageResponse } from 'next/og'
import { supabaseAdmin } from '@/lib/supabase'

export const runtime = 'edge'

export async function GET() {
  const { data: profile } = await supabaseAdmin.from('profiles').select('*').single()

  const handle = profile?.handle || '@CONX'
  const bio = profile?.bio || 'Connecting Culture, Capital, and Technology'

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
          background: 'linear-gradient(135deg, #080612 0%, #1a1030 50%, #080612 100%)',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Purple glow */}
        <div
          style={{
            position: 'absolute',
            top: '-100px',
            width: '600px',
            height: '400px',
            background: 'radial-gradient(ellipse, rgba(123,57,252,0.25) 0%, transparent 65%)',
          }}
        />

        {/* Logo box */}
        <div
          style={{
            width: '120px',
            height: '120px',
            border: '2px solid rgba(123,57,252,0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(145deg,#1a1030,#0e0b1e)',
            marginBottom: '24px',
            fontSize: '48px',
            color: '#fff',
          }}
        >
          {profile?.logo_text || 'CX'}
        </div>

        {/* Handle */}
        <div
          style={{
            fontSize: '48px',
            color: '#fff',
            letterSpacing: '-0.03em',
            marginBottom: '12px',
          }}
        >
          {handle}
        </div>

        {/* Bio */}
        <div
          style={{
            fontSize: '22px',
            color: 'rgba(244,241,255,0.55)',
            maxWidth: '800px',
            textAlign: 'center',
            lineHeight: 1.5,
          }}
        >
          {bio}
        </div>

        {/* Footer */}
        <div
          style={{
            position: 'absolute',
            bottom: '30px',
            fontSize: '16px',
            letterSpacing: '0.15em',
            color: 'rgba(123,57,252,0.5)',
            textTransform: 'uppercase',
          }}
        >
          CONX Links
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  )
}
