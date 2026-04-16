'use client'
import { useState } from 'react'
import { Social } from '@/types'
import { useLocale } from '@/lib/locale-context'
import { OpsBtn } from './AdminDashboard'
import IconCell from './IconCell'

export default function SocialEditor({ initialSocials, onSaved }: { initialSocials: Social[]; onSaved: () => void }) {
  const { t } = useLocale()
  const [socials, setSocials] = useState<Social[]>(initialSocials)
  const [saving, setSaving] = useState(false)

  const update = (i: number, patch: Partial<Social>) => {
    setSocials(prev => prev.map((s, idx) => idx === i ? { ...s, ...patch } : s))
  }

  const add = () => setSocials(prev => [...prev, {
    id: `new-${Date.now()}`, label: '', url: '#', icon_text: '', icon_url: null, icon_mode: 'text', sort_order: prev.length,
  }])

  const remove = (i: number) => setSocials(prev => prev.filter((_, idx) => idx !== i))

  const save = async () => {
    setSaving(true)
    const ordered = socials.map((s, i) => ({ ...s, sort_order: i }))
    // Delete all and re-insert (simplest approach for reordering)
    await fetch('/api/socials', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ordered),
    })
    setSaving(false)
    onSaved()
  }

  const inp = (val: string, ph: string, w: string, onChange: (v: string) => void) => (
    <input type="text" value={val} placeholder={ph}
      style={{ width: w, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#f4f1ff', fontSize: 15, padding: '10px 12px', outline: 'none' }}
      onChange={e => onChange(e.target.value)} />
  )

  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontFamily: 'var(--serif)', fontSize: 28, color: '#fff', letterSpacing: '-0.02em' }}>{t('social.title')}</span>
      </div>
      <div style={{ background: '#181528', border: '1px solid rgba(255,255,255,0.08)', padding: '16px 20px' }}>
        {socials.map((s, i) => (
          <div key={s.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <IconCell
              iconText={s.icon_text} iconUrl={s.icon_url} iconMode={s.icon_mode}
              onTextChange={v => update(i, { icon_text: v })}
              onImgChange={url => update(i, { icon_url: url })}
              onModeChange={m => update(i, { icon_mode: m })}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 72 }}>
              <span style={{ fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.25)' }}>{t('social.label')}</span>
              {inp(s.label, '레이블', '100%', v => update(i, { label: v }))}
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.25)' }}>URL</span>
              {inp(s.url, 'https://', '100%', v => update(i, { url: v }))}
            </div>
            <div style={{ alignSelf: 'flex-end' }}>
              <OpsBtn label="✕" onClick={() => remove(i)} sm />
            </div>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
          <OpsBtn label={t('social.add')} onClick={add} sm />
          <OpsBtn label={saving ? t('common.saving') : t('common.save')} onClick={save} />
        </div>
      </div>
    </div>
  )
}
