'use client'
import { useState, useEffect } from 'react'
import { ThemeSettings, ThemeElementKey, SpacingSettings, Profile, Social, Section, Link } from '@/types'
import { FONT_LIST, DEFAULT_THEME, DEFAULT_SPACING, SPACING_LABELS, buildGoogleFontsUrl } from '@/lib/fonts'
import { useLocale } from '@/lib/locale-context'
import type { TranslationKey } from '@/lib/i18n'

interface Props {
  initialSettings: ThemeSettings
  profile: Profile | null
  socials: Social[]
  sections: (Section & { links: Link[] })[]
  onSaved: () => void
}

const FONT_KEYS: ThemeElementKey[] = ['handle', 'bio', 'sectionTitle', 'linkTitle', 'linkSubtitle', 'socialBar']
const SPACING_KEYS: (keyof SpacingSettings)[] = ['headerBottom', 'socialBottom', 'sectionGap', 'linkHeight', 'contentPadding']

const ELEMENT_I18N: Record<ThemeElementKey, TranslationKey> = {
  handle: 'design.handle', bio: 'design.bio', sectionTitle: 'design.sectionTitle',
  linkTitle: 'design.linkTitle', linkSubtitle: 'design.linkSubtitle', socialBar: 'design.socialBar',
}

const SPACING_I18N: Record<keyof SpacingSettings, TranslationKey> = {
  headerBottom: 'design.headerBottom', socialBottom: 'design.socialBottom',
  sectionGap: 'design.sectionGap', linkHeight: 'design.linkHeight', contentPadding: 'design.contentPadding',
}

export default function DesignEditor({ initialSettings, profile, socials, sections, onSaved }: Props) {
  const { t } = useLocale()
  const [settings, setSettings] = useState<ThemeSettings>({
    ...DEFAULT_THEME,
    ...initialSettings,
    spacing: { ...DEFAULT_SPACING, ...(initialSettings.spacing ?? {}) },
  })
  const [saving, setSaving] = useState(false)
  const [activeSection, setActiveSection] = useState<'fonts' | 'spacing'>('fonts')

  // Dynamic font loading for preview
  useEffect(() => {
    const families = Array.from(new Set(Object.values(settings).filter(s => s && typeof s === 'object' && 'fontFamily' in s).map((s: any) => s.fontFamily)))
    const url = buildGoogleFontsUrl(families)
    const existing = document.querySelector('link[data-theme-fonts]')
    if (existing) existing.remove()
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = url
    link.setAttribute('data-theme-fonts', 'true')
    document.head.appendChild(link)
  }, [settings])

  const updateFont = (key: ThemeElementKey, field: 'fontFamily' | 'fontSize', value: string | number) => {
    setSettings(prev => ({
      ...prev,
      [key]: { ...prev[key], [field]: field === 'fontSize' ? Number(value) : value },
    }))
  }

  const updateSpacing = (key: keyof SpacingSettings, value: number) => {
    setSettings(prev => ({
      ...prev,
      spacing: { ...prev.spacing, [key]: value },
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/theme', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      if (res.ok) onSaved()
    } finally {
      setSaving(false)
    }
  }

  const sp = settings.spacing

  // --- Styles ---
  const lbl: React.CSSProperties = {
    display: 'block', fontSize: 9, letterSpacing: '0.12em',
    textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', marginBottom: 4,
  }
  const inp: React.CSSProperties = {
    width: '100%', background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.1)', color: '#f4f1ff',
    fontSize: 12, padding: '6px 10px', outline: 'none',
  }
  const tabBtn = (active: boolean): React.CSSProperties => ({
    fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase',
    border: 'none', cursor: 'pointer', padding: '8px 16px',
    background: active ? 'rgba(123,57,252,0.18)' : 'transparent',
    color: active ? '#fff' : 'rgba(255,255,255,0.4)',
    borderBottom: active ? '2px solid #7b39fc' : '2px solid transparent',
  })

  return (
    <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
      {/* Left: Controls */}
      <div style={{ width: 340, flexShrink: 0 }}>
        {/* Save button */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h2 style={{ fontSize: 13, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', margin: 0 }}>
            {t('design.title')}
          </h2>
          <button onClick={handleSave} disabled={saving} style={{
            fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase',
            border: 'none', cursor: 'pointer', padding: '7px 18px',
            background: '#7b39fc', color: '#fff', opacity: saving ? 0.6 : 1,
          }}>
            {saving ? t('common.saving') : t('common.save')}
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.08)', marginBottom: 16 }}>
          <button style={tabBtn(activeSection === 'fonts')} onClick={() => setActiveSection('fonts')}>{t('design.fonts')}</button>
          <button style={tabBtn(activeSection === 'spacing')} onClick={() => setActiveSection('spacing')}>{t('design.spacing')}</button>
        </div>

        {/* Font controls */}
        {activeSection === 'fonts' && (
          <div style={{ display: 'grid', gap: 10, maxHeight: 'calc(100vh - 200px)', overflowY: 'auto', paddingRight: 4 }}>
            {FONT_KEYS.map(key => (
              <div key={key} style={{ background: '#181528', border: '1px solid rgba(255,255,255,0.08)', padding: 14 }}>
                <div style={{ fontSize: 11, color: '#b48aff', marginBottom: 10, letterSpacing: '0.06em' }}>
                  {t(ELEMENT_I18N[key])}
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <div style={{ flex: 1 }}>
                    <label style={lbl}>{t('design.font')}</label>
                    <select
                      value={settings[key].fontFamily}
                      onChange={e => updateFont(key, 'fontFamily', e.target.value)}
                      style={{ ...inp, appearance: 'none' as const, cursor: 'pointer' }}
                    >
                      {FONT_LIST.map(f => (
                        <option key={f.name} value={f.name} style={{ background: '#181528' }}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div style={{ width: 64 }}>
                    <label style={lbl}>{t('design.size')}</label>
                    <input
                      type="number" min={8} max={72}
                      value={settings[key].fontSize}
                      onChange={e => updateFont(key, 'fontSize', e.target.value)}
                      style={inp}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Spacing controls */}
        {activeSection === 'spacing' && (
          <div style={{ display: 'grid', gap: 12, maxHeight: 'calc(100vh - 200px)', overflowY: 'auto', paddingRight: 4 }}>
            {SPACING_KEYS.map(key => {
              const config = SPACING_LABELS[key]
              return (
                <div key={key} style={{ background: '#181528', border: '1px solid rgba(255,255,255,0.08)', padding: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontSize: 11, color: '#b48aff', letterSpacing: '0.06em' }}>{t(SPACING_I18N[key])}</span>
                    <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>{sp[key]}px</span>
                  </div>
                  <input
                    type="range"
                    min={config.min} max={config.max}
                    value={sp[key]}
                    onChange={e => updateSpacing(key, Number(e.target.value))}
                    style={{ width: '100%', accentColor: '#7b39fc' }}
                  />
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Right: Live Preview */}
      <div style={{ flex: 1, position: 'sticky', top: 70 }}>
        <div style={{ fontSize: 9, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', marginBottom: 10 }}>
          {t('design.preview')}
        </div>
        <div style={{
          background: '#080612', border: '1px solid rgba(123,57,252,0.2)',
          borderRadius: 8, overflow: 'hidden', maxHeight: 'calc(100vh - 140px)', overflowY: 'auto',
        }}>
          <div style={{ padding: `48px ${sp.contentPadding}px 40px`, maxWidth: 500, margin: '0 auto' }}>
            {/* Profile Header Preview */}
            {profile && (
              <div style={{ textAlign: 'center', marginBottom: sp.headerBottom }}>
                {/* Logo */}
                <div style={{ display: 'inline-flex', width: 60, height: 60, border: '1.5px solid rgba(123,57,252,0.65)', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(145deg,#1a1030,#0e0b1e)', overflow: 'hidden', marginBottom: 12 }}>
                  {profile.logo_url
                    ? <img src={profile.logo_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <span style={{ fontFamily: 'var(--serif)', fontSize: 20, color: '#fff' }}>{profile.logo_text}</span>
                  }
                </div>
                {/* Handle */}
                <h1 style={{
                  fontFamily: `'${settings.handle.fontFamily}', sans-serif`,
                  fontSize: settings.handle.fontSize,
                  letterSpacing: '-0.03em', color: '#fff', marginBottom: 8, fontWeight: 400, margin: '0 0 8px',
                }}>
                  {profile.handle}
                </h1>
                {/* Bio */}
                <p style={{
                  fontFamily: `'${settings.bio.fontFamily}', sans-serif`,
                  fontSize: settings.bio.fontSize,
                  fontStyle: 'italic', color: 'rgba(244,241,255,0.55)', lineHeight: 1.7, margin: 0,
                }}>
                  {profile.bio}
                </p>
              </div>
            )}

            {/* Social Bar Preview */}
            {socials.length > 0 && (
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: sp.socialBottom }}>
                <div style={{ display: 'inline-flex', border: '1px solid rgba(255,255,255,0.12)' }}>
                  {socials.slice(0, 5).map((s, i) => (
                    <div key={s.id} style={{
                      width: 48, height: 42, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      background: '#251f41', color: '#e8e4ff',
                      fontFamily: `'${settings.socialBar.fontFamily}', sans-serif`,
                      fontSize: settings.socialBar.fontSize, fontWeight: 500,
                      borderRight: i < socials.length - 1 ? '1px solid rgba(255,255,255,0.12)' : 'none',
                    }}>
                      {s.icon_mode === 'img' && s.icon_url
                        ? <img src={s.icon_url} alt="" style={{ width: 20, height: 20, objectFit: 'cover' }} />
                        : (s.icon_text || s.label)
                      }
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Divider */}
            <div style={{ margin: '0 0 24px', height: 1, background: 'linear-gradient(90deg, transparent, rgba(123,57,252,0.55) 40%, rgba(123,57,252,0.55) 60%, transparent)' }} />

            {/* Sections Preview */}
            {sections.map(sec => {
              const visibleLinks = sec.links?.filter(l => l.visible) ?? []
              if (!visibleLinks.length) return null
              return (
                <div key={sec.id} style={{ marginBottom: sp.sectionGap }}>
                  {/* Section title */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <span style={{
                      fontFamily: `'${settings.sectionTitle.fontFamily}', sans-serif`,
                      fontSize: settings.sectionTitle.fontSize,
                      letterSpacing: '0.16em', textTransform: 'uppercase', color: 'rgba(210,185,255,0.9)', whiteSpace: 'nowrap',
                    }}>
                      {sec.title}
                    </span>
                    <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg,rgba(123,57,252,0.45),transparent)' }} />
                  </div>
                  {/* Links */}
                  {visibleLinks.slice(0, 3).map((link, i) => (
                    <div key={link.id} style={{
                      display: 'flex', alignItems: 'center', gap: 12, padding: '0 14px', height: sp.linkHeight,
                      background: '#161228',
                      border: '1px solid rgba(255,255,255,0.09)',
                      borderTop: i === 0 ? '1px solid rgba(255,255,255,0.09)' : 'none',
                    }}>
                      {(link.icon_mode === 'img' ? link.icon_url : link.icon_text) && (
                        <div style={{
                          width: 28, height: 28, border: '1px solid rgba(255,255,255,0.14)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 8, color: 'rgba(255,255,255,0.38)', flexShrink: 0,
                          background: 'rgba(255,255,255,0.04)', overflow: 'hidden',
                        }}>
                          {link.icon_mode === 'img' && link.icon_url
                            ? <img src={link.icon_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            : link.icon_text
                          }
                        </div>
                      )}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{
                          fontFamily: `'${settings.linkTitle.fontFamily}', sans-serif`,
                          fontSize: settings.linkTitle.fontSize,
                          fontWeight: 600, color: 'rgba(244,241,255,0.92)',
                          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                        }}>
                          {link.title}
                        </div>
                        {link.subtitle && (
                          <div style={{
                            fontFamily: `'${settings.linkSubtitle.fontFamily}', sans-serif`,
                            fontSize: settings.linkSubtitle.fontSize,
                            color: 'rgba(244,241,255,0.45)', marginTop: 2,
                          }}>
                            {link.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {visibleLinks.length > 3 && (
                    <div style={{ textAlign: 'center', padding: 8, fontSize: 9, color: 'rgba(255,255,255,0.3)' }}>
                      +{visibleLinks.length - 3} more
                    </div>
                  )}
                </div>
              )
            })}

            {/* Footer */}
            <div style={{ marginTop: 24, paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.07)', textAlign: 'center' }}>
              <p style={{ fontSize: 8, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.16)', margin: 0 }}>
                Powered by <span style={{ color: 'rgba(123,57,252,0.5)' }}>CONX</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
