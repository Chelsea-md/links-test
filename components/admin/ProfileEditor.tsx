'use client'
import { useState, useRef } from 'react'
import { Profile } from '@/types'
import { useLocale } from '@/lib/locale-context'
import { OpsBtn } from './AdminDashboard'
import AssetPicker from './AssetPicker'

interface Props {
  initialProfile: Profile | null
  onSaved: () => void
  onProfileChange?: (p: Profile) => void
}

export default function ProfileEditor({ initialProfile, onSaved, onProfileChange }: Props) {
  const { t } = useLocale()
  const [handle, setHandle] = useState(initialProfile?.handle ?? '@Official_CONX')
  const [bio, setBio] = useState(initialProfile?.bio ?? '')
  const [logoText, setLogoText] = useState(initialProfile?.logo_text ?? 'CX')
  const [logoUrl, setLogoUrl] = useState(initialProfile?.logo_url ?? '')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showAssets, setShowAssets] = useState(false)
  const [saveError, setSaveError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  function emitChange(patch: Partial<Profile> = {}) {
    if (!onProfileChange) return
    onProfileChange({ id: '1', updated_at: '', handle, bio, logo_text: logoText, logo_url: logoUrl || null, ...patch })
  }

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return
    setUploading(true)
    try {
      const fd = new FormData(); fd.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', credentials: 'include', body: fd })
      if (!res.ok) { alert('Upload failed: ' + res.statusText); setUploading(false); return }
      const data = await res.json()
      if (data.url) { setLogoUrl(data.url); emitChange({ logo_url: data.url }) }
      else if (data.error) alert('Upload error: ' + data.error)
    } catch { alert('Network error') }
    setUploading(false)
  }

  const save = async () => {
    setSaving(true)
    setSaveError('')
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle, bio, logo_text: logoText, logo_url: logoUrl || null }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        setSaveError(d.error || `Save failed (${res.status})`)
        setSaving(false)
        return
      }
      setSaving(false)
      onSaved()
      emitChange()
    } catch {
      setSaveError('Network error')
      setSaving(false)
    }
  }

  const inp = { width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#f4f1ff', fontSize: 16, padding: '12px 16px', outline: 'none' }
  const lbl = { display: 'block' as const, fontSize: 13, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: 'rgba(255,255,255,0.4)', marginBottom: 8 }

  return (
    <div>
      <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 32, color: '#fff', marginBottom: 28 }}>{t('profile.title')}</div>
      <div style={{ background: '#181528', border: '1px solid rgba(255,255,255,0.08)', padding: '20px 22px', marginBottom: 16 }}>
        <div style={{ marginBottom: 20 }}>
          <label style={lbl}>{t('profile.logo')}</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 64, height: 64, border: '1.5px solid rgba(123,57,252,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(145deg,#1a1030,#0e0b1e)', flexShrink: 0, overflow: 'hidden' }}>
              {logoUrl
                ? <img src={logoUrl} alt="logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: 20, color: '#fff' }}>{logoText}</span>
              }
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ marginBottom: 8 }}>
                <label style={{ ...lbl, marginBottom: 4 }}>{t('profile.textLogo')}</label>
                <input type="text" value={logoText} onChange={e => { setLogoText(e.target.value); emitChange({ logo_text: e.target.value }) }}
                  maxLength={4} style={{ ...inp, width: 80, textAlign: 'center' }} />
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input type="file" accept="image/*" ref={fileRef} style={{ display: 'none' }} onChange={handleLogoUpload} />
                <OpsBtn label={uploading ? t('profile.uploading') : t('profile.uploadImage')} onClick={() => fileRef.current?.click()} sm />
                <OpsBtn label="Assets" onClick={() => setShowAssets(true)} sm />
                {logoUrl && <OpsBtn label={t('profile.remove')} onClick={() => { setLogoUrl(''); emitChange({ logo_url: null }) }} sm />}
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label style={lbl}>{t('profile.handle')}</label>
            <input type="text" value={handle} onChange={e => { setHandle(e.target.value); emitChange({ handle: e.target.value }) }} style={inp} />
          </div>
          <div>
            <label style={lbl}>{t('profile.bio')}</label>
            <input type="text" value={bio} onChange={e => { setBio(e.target.value); emitChange({ bio: e.target.value }) }} style={inp} />
          </div>
        </div>

        {saveError && <div style={{ color: 'rgba(255,100,100,0.8)', fontSize: 14, marginTop: 10 }}>{saveError}</div>}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
          <OpsBtn label={saving ? t('profile.saving') : t('profile.save')} onClick={save} />
        </div>
      </div>

      {showAssets && (
        <AssetPicker
          onSelect={url => { setLogoUrl(url); emitChange({ logo_url: url }) }}
          onClose={() => setShowAssets(false)}
        />
      )}
    </div>
  )
}
