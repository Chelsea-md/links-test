'use client'
import { useState, useRef } from 'react'
import { useLocale } from '@/lib/locale-context'
import { OpsBtn } from './AdminDashboard'
import AssetPicker from './AssetPicker'

interface IconCellProps {
  iconText: string
  iconUrl: string | null
  iconMode: 'text' | 'img'
  onTextChange: (v: string) => void
  onImgChange: (url: string | null) => void
  onModeChange: (m: 'text' | 'img') => void
  /**
   * Optional atomic update when an image is picked/uploaded.
   * Prefer this over separate onImgChange+onModeChange calls to avoid
   * React state closure race conditions.
   */
  onImageSet?: (url: string) => void
}

export default function IconCell({ iconText, iconUrl, iconMode, onTextChange, onImgChange, onModeChange, onImageSet }: IconCellProps) {
  const { t } = useLocale()
  const [uploading, setUploading] = useState(false)
  const [showAssets, setShowAssets] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const applyImage = (url: string) => {
    if (onImageSet) onImageSet(url)
    else { onImgChange(url); onModeChange('img') }
  }

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', credentials: 'include', body: fd })
      if (!res.ok) { alert('Upload failed: ' + res.statusText); setUploading(false); return }
      const data = await res.json()
      if (data.url) applyImage(data.url)
      else if (data.error) alert('Upload error: ' + data.error)
    } catch { alert('Network error during upload') }
    setUploading(false)
  }

  const tabStyle = (active: boolean) => ({
    fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase' as const,
    padding: '4px 10px', cursor: 'pointer',
    border: '1px solid rgba(123,57,252,0.3)',
    background: active ? '#7b39fc' : '#251f41',
    color: active ? '#fff' : '#e8e4ff',
  })

  const inp = {
    width: '100%', background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)', color: '#f4f1ff',
    fontSize: 12, padding: '6px 8px', outline: 'none',
  }

  return (
    <div style={{ width: 120, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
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
          <div style={{ width: 38, height: 38, border: '1px solid rgba(255,255,255,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: 'rgba(255,255,255,0.04)' }}>
            {iconUrl
              ? <img src={iconUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)' }}>—</span>
            }
          </div>
          {/* Buttons */}
          <input type="file" accept="image/*" ref={fileRef} style={{ display: 'none' }} onChange={handleFile} />
          <OpsBtn label={uploading ? '...' : t('icon.device')} onClick={() => fileRef.current?.click()} sm />
          <OpsBtn label="Assets" onClick={() => setShowAssets(true)} sm />
        </div>
      )}

      {showAssets && (
        <AssetPicker
          onSelect={url => applyImage(url)}
          onClose={() => setShowAssets(false)}
        />
      )}
    </div>
  )
}
