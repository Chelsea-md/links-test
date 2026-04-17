'use client'
import { useState } from 'react'
import { signOut } from 'next-auth/react'
import { Profile, Social, Section, Link, ThemeSettings } from '@/types'
import { useLocale } from '@/lib/locale-context'
import { LOCALES } from '@/lib/i18n'
import ProfileEditor from './ProfileEditor'
import SocialEditor from './SocialEditor'
import SectionsEditor from './SectionsEditor'
import StatsPanel from './StatsPanel'
import ClickChart from './ClickChart'
import SplitPreview from './SplitPreview'
import DesignEditor from './DesignEditor'
import AdminManager from './AdminManager'

type Tab = 'dashboard' | 'links' | 'profile' | 'design' | 'admins'

interface Props {
  initialProfile: Profile | null
  initialSocials: Social[]
  initialSections: Section[]
  initialLinks: Link[]
  monthClicks: number
  initialTheme: ThemeSettings
  userRole?: string
}

type SectionWithLinks = Section & { links: Link[] }

export default function AdminDashboard({ initialProfile, initialSocials, initialSections, initialLinks, monthClicks, initialTheme, userRole }: Props) {
  const { t, locale, setLocale } = useLocale()
  const [tab, setTab] = useState<Tab>('dashboard')
  const [saved, setSaved] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [refreshing, setRefreshing] = useState(false)

  const handleRefresh = () => {
    setRefreshing(true)
    setRefreshKey(k => k + 1)
    setTimeout(() => setRefreshing(false), 600)
  }

  const [previewProfile, setPreviewProfile] = useState<Profile | null>(initialProfile)
  const [previewSocials] = useState<Social[]>(initialSocials)
  const [previewSections, setPreviewSections] = useState<SectionWithLinks[]>(
    initialSections.map(sec => ({ ...sec, links: initialLinks.filter(l => l.section_id === sec.id) }))
  )

  const showSaved = () => { setSaved(true); setTimeout(() => setSaved(false), 2500) }

  const navItems: { key: Tab; label: string }[] = [
    { key: 'dashboard', label: t('nav.dashboard') },
    { key: 'links', label: t('nav.links') },
    { key: 'profile', label: t('nav.profile') },
    { key: 'design', label: t('nav.design') },
    ...(userRole === 'super_admin' ? [{ key: 'admins' as Tab, label: 'Admins' }] : []),
  ]

  return (
    <div className="admin-panel" style={{ minHeight: '100vh', background: '#080612', display: 'flex', flexDirection: 'column' }}>
      {/* Navbar */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(8,6,18,0.95)', backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(123,57,252,0.2)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 28px', height: 60, flexWrap: 'wrap',
      }}>
        <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: 24, color: '#fff' }}>CONX Ops</span>
        <div style={{ display: 'flex' }}>
          {navItems.map(item => (
            <NavTab key={item.key} label={item.label} active={tab === item.key} onClick={() => setTab(item.key)} />
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {saved && <span style={{ fontSize: 14, color: 'rgba(100,255,160,0.8)', letterSpacing: '0.1em' }}>{t('nav.saved')}</span>}
          {/* Language toggle */}
          <div style={{ display: 'flex', border: '1px solid rgba(123,57,252,0.3)' }}>
            {LOCALES.map(l => (
              <button key={l.value} onClick={() => setLocale(l.value)} style={{
                fontSize: 12, padding: '5px 10px', border: 'none', cursor: 'pointer',
                background: locale === l.value ? '#7b39fc' : '#251f41',
                color: locale === l.value ? '#fff' : '#e8e4ff',
                transition: 'all 80ms',
              }}>{l.label}</button>
            ))}
          </div>
          <OpsBtn label={t('nav.publicPage')} onClick={() => window.open('/', '_blank')} sm />
          <OpsBtn label={t('nav.logout')} onClick={() => signOut({ callbackUrl: '/admin/login' })} sm />
        </div>
      </nav>

      {/* Body */}
      {tab === 'dashboard' && (
        <div style={{ maxWidth: 1100, margin: '0 auto', width: '100%', padding: '32px 24px 80px' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase',
                padding: '9px 18px', cursor: refreshing ? 'wait' : 'pointer',
                border: '1px solid rgba(123,57,252,0.4)',
                background: refreshing ? '#1a1530' : '#251f41',
                color: '#e8e4ff',
                display: 'inline-flex', alignItems: 'center', gap: 8,
                transition: 'all 80ms',
              }}
            >
              <span style={{ display: 'inline-block', transform: refreshing ? 'rotate(360deg)' : 'rotate(0deg)', transition: 'transform 600ms ease' }}>↻</span>
              {refreshing ? t('common.refreshing') : t('common.refresh')}
            </button>
          </div>
          <ClickChart refreshKey={refreshKey} />
          <StatsPanel sections={initialSections} links={initialLinks} monthClicks={monthClicks} refreshKey={refreshKey} />
        </div>
      )}

      {tab === 'links' && (
        <div style={{ display: 'flex', gap: 24, maxWidth: 1400, margin: '0 auto', width: '100%', padding: '32px 24px 80px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <SocialEditor initialSocials={initialSocials} onSaved={showSaved} />
            <SectionsEditor
              initialSections={initialSections}
              initialLinks={initialLinks}
              onSaved={showSaved}
              onStateChange={secs => setPreviewSections(secs as SectionWithLinks[])}
            />
          </div>
          <SplitPreview profile={previewProfile} socials={previewSocials} sections={previewSections} />
        </div>
      )}

      {tab === 'profile' && (
        <div style={{ maxWidth: 900, margin: '0 auto', width: '100%', padding: '32px 24px 80px' }}>
          <ProfileEditor initialProfile={initialProfile} onSaved={showSaved} onProfileChange={setPreviewProfile} />
        </div>
      )}

      {tab === 'design' && (
        <div style={{ maxWidth: 1140, margin: '0 auto', width: '100%', padding: '32px 24px 80px' }}>
          <DesignEditor
            initialSettings={initialTheme}
            profile={previewProfile}
            socials={previewSocials}
            sections={previewSections}
            onSaved={showSaved}
          />
        </div>
      )}

      {tab === 'admins' && userRole === 'super_admin' && (
        <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%', padding: '32px 24px 80px' }}>
          <AdminManager />
        </div>
      )}
    </div>
  )
}

function NavTab({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      fontSize: 15, letterSpacing: '0.08em', textTransform: 'uppercase',
      padding: '0 22px', height: 60, display: 'flex', alignItems: 'center',
      cursor: 'pointer', border: 'none',
      background: active ? 'rgba(123,57,252,0.18)' : 'transparent',
      color: active ? '#fff' : 'rgba(255,255,255,0.4)',
      borderLeft: '1px solid rgba(255,255,255,0.07)',
      transition: 'all 80ms',
    }}>{label}</button>
  )
}

export function OpsBtn({ label, onClick, sm }: { label: string; onClick: () => void; sm?: boolean }) {
  const [h, setH] = useState(false)
  return (
    <button onClick={onClick} style={{
      fontSize: 14, letterSpacing: '0.08em', textTransform: 'uppercase',
      border: 'none', cursor: 'pointer',
      padding: sm ? '8px 16px' : '12px 24px',
      background: h ? '#7b39fc' : '#251f41',
      color: h ? '#fff' : '#e8e4ff',
      transition: 'background 80ms, color 80ms',
    }}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
    >{label}</button>
  )
}
