'use client'
import { useState, useRef } from 'react'
import { Social } from '@/types'
import { useLocale } from '@/lib/locale-context'
import { OpsBtn } from './AdminDashboard'
import IconCell from './IconCell'

export default function SocialEditor({ initialSocials, onSaved }: { initialSocials: Social[]; onSaved: () => void }) {
  const { t } = useLocale()
  const [socials, setSocials] = useState<Social[]>(initialSocials)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const dragItem = useRef<number | null>(null)
  const dragOver = useRef<number | null>(null)

  const update = (i: number, patch: Partial<Social>) => {
    setSocials(prev => prev.map((s, idx) => idx === i ? { ...s, ...patch } : s))
  }

  const add = () => setSocials(prev => [...prev, {
    id: `new-${Date.now()}`, label: '', url: '#', icon_text: '', icon_url: null, icon_mode: 'text', sort_order: prev.length,
  }])

  const remove = (i: number) => setSocials(prev => prev.filter((_, idx) => idx !== i))

  // Drag and drop
  const onDragStart = (i: number) => { dragItem.current = i }
  const onDragEnter = (i: number) => { dragOver.current = i }
  const onDragEnd = () => {
    if (dragItem.current === null || dragOver.current === null) return
    const next = [...socials]
    const [moved] = next.splice(dragItem.current, 1)
    next.splice(dragOver.current, 0, moved)
    setSocials(next)
    dragItem.current = null
    dragOver.current = null
  }

  const save = async () => {
    setSaving(true)
    setError('')
    const ordered = socials.map((s, i) => ({ ...s, sort_order: i }))
    try {
      const res = await fetch('/api/socials', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ordered),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error || `Save failed (${res.status})`)
        setSaving(false)
        return
      }
      setSaving(false)
      onSaved()
      window.location.reload()
    } catch (e) {
      setError('Network error')
      setSaving(false)
    }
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
          <div
            key={s.id}
            draggable
            onDragStart={() => onDragStart(i)}
            onDragEnter={() => onDragEnter(i)}
            onDragEnd={onDragEnd}
            onDragOver={e => e.preventDefault()}
            style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', cursor: 'grab' }}
          >
            {/* Drag handle */}
            <div style={{ paddingTop: 22, color: 'rgba(123,57,252,0.5)', fontSize: 16, flexShrink: 0, userSelect: 'none' }}>⠿</div>
            <IconCell
              iconText={s.icon_text} iconUrl={s.icon_url} iconMode={s.icon_mode}
              onTextChange={v => update(i, { icon_text: v })}
              onImgChange={url => update(i, { icon_url: url })}
              onModeChange={m => update(i, { icon_mode: m })}
              onImageSet={url => update(i, { icon_url: url, icon_mode: 'img' })}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 90 }}>
              <span style={{ fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.25)' }}>{t('social.label')}</span>
              {inp(s.label, t('social.label'), '100%', v => update(i, { label: v }))}
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.25)' }}>URL</span>
              {inp(s.url, 'https://', '100%', v => update(i, { url: v }))}
            </div>
            <div style={{ alignSelf: 'center', paddingTop: 16 }}>
              <OpsBtn label="✕" onClick={() => remove(i)} sm />
            </div>
          </div>
        ))}
        {error && <div style={{ color: 'rgba(255,100,100,0.8)', fontSize: 14, marginTop: 10 }}>{error}</div>}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
          <OpsBtn label={t('social.add')} onClick={add} sm />
          <OpsBtn label={saving ? t('common.saving') : t('common.save')} onClick={save} />
        </div>
      </div>
    </div>
  )
}
