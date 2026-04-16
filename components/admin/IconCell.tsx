'use client'
import { useState, useRef } from 'react'
import { useLocale } from '@/lib/locale-context'
import { OpsBtn } from './AdminDashboard'

interface IconCellProps {
  iconText: string
  iconUrl: string | null
  iconMode: 'text' | 'img'
  onTextChange: (v: string) => void
  onImgChange: (url: string | null) => void
  onModeChange: (m: 'text' | 'img') => void
}

export default function IconCell({ iconText, iconUrl, iconMode, onTextChange, onImgChange, onModeChange }: IconCellProps) {
  const { t } = useLocale()
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/upload', { method: 'POST', body: fd })
    const data = await res.json()
    if (data.url) onImgChange(data.url)
    setUploading(false)
  }

  const tabStyle = (active: boolean) => ({
    fontFamily: 'var(--mono)', fontSize: 9, letterSpacing: '0.08em', textTransform: 'uppercase' as const,
    padding: '4px 10px', cursor: 'pointer',
    border: '1px solid rgba(123,57,252,0.3)',
    background: active ? '#7b39fc' : '#251f41',
    color: active ? '#fff' : '#e8e4ff',
    transition: 'background 80ms, color 80ms',
  })

  const inp = {
    width: '100%', background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)', color: '#f4f1ff',
    fontFamily: iconMode === 'text' ? 'var(--mono)' : 'var(--sans)',
    fontSize: 11, padding: '6px 8px', outline: 'none',
  }

  return (
    <div style={{ width: 108, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
      {/* Mode tabs */}
      <div style={{ display: 'flex' }}>
        <button style={{ ...tabStyle(iconMode === 'text'), borderRight: 'none' }} onClick={() => onModeChange('text')}>{t('icon.text')}</button>
        <button style={tabStyle(iconMode === 'img')} onClick={() => onModeChange('img')}>{t('icon.image')}</button>
      </div>

      {iconMode === 'text' ? (
        <input
          type="text" maxLength={4} value={iconText} placeholder="—"
          style={{ ...inp, textAlign: 'center' }}
          onChange={e => onTextChange(e.target.value)}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {/* Preview */}
          <div style={{ width: 34, height: 34, border: '1px solid rgba(255,255,255,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: 'rgba(255,255,255,0.04)' }}>
            {iconUrl
              ? <img src={iconUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'rgba(255,255,255,0.3)' }}>—</span>
            }
          </div>
          {/* URL input */}
          <input
            type="text" value={(iconUrl && !iconUrl.startsWith('data:')) ? iconUrl : ''} placeholder={t('icon.imageUrl')}
            style={{ ...inp, fontFamily: 'var(--sans)' as string }}
            onChange={e => onImgChange(e.target.value || null)}
          />
          {/* File upload */}
          <input type="file" accept="image/*" ref={fileRef} style={{ display: 'none' }} onChange={handleFile} />
          <OpsBtn label={uploading ? t('profile.uploading') : t('icon.device')} onClick={() => fileRef.current?.click()} sm />
        </div>
      )}
    </div>
  )
}
