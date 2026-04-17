import { Metadata } from 'next'
import { supabase } from '@/lib/supabase'
import { Profile, Social, Section, ThemeSettings } from '@/types'
import { DEFAULT_THEME, DEFAULT_SPACING, buildGoogleFontsUrl } from '@/lib/fonts'
import ProfileHeader from '@/components/public/ProfileHeader'
import SocialBar from '@/components/public/SocialBar'
import LinkSection from '@/components/public/LinkSection'
import ShareButton from '@/components/public/ShareButton'

export const revalidate = 30

const SITE_URL = process.env.NEXTAUTH_URL || 'https://stagelink-seven.vercel.app'

export async function generateMetadata(): Promise<Metadata> {
  const { data: profile } = await supabase.from('profiles').select('handle, bio, logo_url, updated_at').single()
  const title = 'CONX Links | Connecting Culture, Capital, and Technology'
  const description = profile?.bio || 'Trust-based mainnet for culture & finance.'
  // Cache-busting query param tied to profile update time
  const ogVersion = profile?.updated_at ? new Date(profile.updated_at).getTime() : Date.now()
  const ogUrl = `${SITE_URL}/api/og?v=${ogVersion}`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: SITE_URL,
      siteName: 'CONX Links',
      images: [{ url: ogUrl, width: 1200, height: 630, alt: 'CONX Links' }],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogUrl],
    },
  }
}

async function getData() {
  const [profileRes, socialsRes, sectionsRes, linksRes, themeRes] = await Promise.all([
    supabase.from('profiles').select('*').single(),
    supabase.from('socials').select('*').order('sort_order'),
    supabase.from('sections').select('*').order('sort_order'),
    supabase.from('links').select('*').order('sort_order'),
    supabase.from('theme_settings').select('settings').eq('id', 1).single(),
  ])
  const stored = themeRes.data?.settings ?? {}
  const theme: ThemeSettings = {
    handle:       { ...DEFAULT_THEME.handle, ...stored.handle },
    bio:          { ...DEFAULT_THEME.bio, ...stored.bio },
    sectionTitle: { ...DEFAULT_THEME.sectionTitle, ...stored.sectionTitle },
    linkTitle:    { ...DEFAULT_THEME.linkTitle, ...stored.linkTitle },
    linkSubtitle: { ...DEFAULT_THEME.linkSubtitle, ...stored.linkSubtitle },
    socialBar:    { ...DEFAULT_THEME.socialBar, ...stored.socialBar },
    spacing:      { ...DEFAULT_SPACING, ...stored.spacing },
  }
  return {
    profile: profileRes.data as Profile | null,
    socials: (socialsRes.data ?? []) as Social[],
    sections: (sectionsRes.data ?? []) as Section[],
    links: linksRes.data ?? [],
    theme,
  }
}

export default async function PublicPage() {
  const { profile, socials, sections, links, theme } = await getData()
  const sp = theme.spacing

  // Dynamic Google Fonts loading
  const fontFamilies = Array.from(new Set([
    theme.handle.fontFamily, theme.bio.fontFamily, theme.sectionTitle.fontFamily,
    theme.linkTitle.fontFamily, theme.linkSubtitle.fontFamily, theme.socialBar.fontFamily,
  ]))
  const fontsUrl = buildGoogleFontsUrl(fontFamilies)

  if (!profile) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ fontFamily: 'var(--mono)', color: 'rgba(255,255,255,0.3)', fontSize: '12px', letterSpacing: '0.1em' }}>
          SETTING UP...
        </p>
      </div>
    )
  }

  const sectionsWithLinks = sections.map(sec => ({
    ...sec,
    links: links.filter(l => l.section_id === sec.id),
  }))

  return (
    <>
    <link rel="stylesheet" href={fontsUrl} />
    <div className="bg-glow" style={{ position: 'relative', minHeight: '100vh' }}>
      {/* Background video */}
      <video
        autoPlay muted loop playsInline
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260210_031346_d87182fb-b0af-4273-84d1-c6fd17d6bf0f.mp4"
        style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }}
      />
      {/* Dark overlay for readability */}
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(8,6,18,0.6)', zIndex: 0 }} />
      <div className="bg-grid" />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 600, margin: '0 auto', padding: `56px ${sp.contentPadding}px 80px` }}>
        <ProfileHeader profile={profile} handleStyle={theme.handle} bioStyle={theme.bio} headerBottom={sp.headerBottom} />
        <SocialBar socials={socials} socialStyle={theme.socialBar} socialBottom={sp.socialBottom} />
        {/* Divider */}
        <div style={{
          margin: '0 0 34px',
          height: 1,
          background: 'linear-gradient(90deg, transparent, rgba(123,57,252,0.55) 40%, rgba(123,57,252,0.55) 60%, transparent)'
        }} />
        {sectionsWithLinks.map(sec => (
          <LinkSection
            key={sec.id}
            section={sec}
            sectionTitleStyle={theme.sectionTitle}
            linkTitleStyle={theme.linkTitle}
            linkSubtitleStyle={theme.linkSubtitle}
            sectionGap={sp.sectionGap}
            linkHeight={sp.linkHeight}
          />
        ))}
        <div style={{ marginTop: 44, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.07)', textAlign: 'center' }}>
          <p style={{ fontFamily: 'var(--mono)', fontSize: 14, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.16)', margin: 0 }}>
            Powered by <span style={{ color: 'rgba(123,57,252,0.5)' }}>CONX</span> · Trust-based mainnet
          </p>
        </div>
        {/* Share button — right-aligned, below footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
          <ShareButton siteUrl={SITE_URL} handle={profile.handle} bio={profile.bio} inline />
        </div>
      </div>
    </div>
    </>
  )
}
