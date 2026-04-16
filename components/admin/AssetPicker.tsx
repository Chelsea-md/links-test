'use client'
import { useState, useEffect } from 'react'
import { OpsBtn } from './AdminDashboard'

interface Asset {
  name: string
  url: string
  size?: number
  created?: string
}

interface Props {
  onSelect: (url: string) => void
  onClose: () => void
}

export default function AssetPicker({ onSelect, onClose }: Props) {
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/assets')
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setAssets(data) })
      .finally(() => setLoading(false))
  }, [])

  const deleteAsset = async (name: string) => {
    if (!confirm('Delete this asset?')) return
    await fetch('/api/assets', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })
    setAssets(prev => prev.filter(a => a.name !== name))
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center',
    }} onClick={onClose}>
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#181528', border: '1px solid rgba(123,57,252,0.3)',
          width: '90%', maxWidth: 640, maxHeight: '80vh', overflow: 'auto',
          padding: 24,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ margin: 0, fontSize: 20, color: '#fff' }}>Asset Library</h3>
          <OpsBtn label="✕ Close" onClick={onClose} sm />
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', padding: 40 }}>Loading...</div>
        ) : assets.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', padding: 40 }}>No assets yet. Upload images first.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: 12 }}>
            {assets.map(a => (
              <div key={a.name} style={{ position: 'relative', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer', overflow: 'hidden' }}>
                <img
                  src={a.url}
                  alt={a.name}
                  onClick={() => { onSelect(a.url); onClose() }}
                  style={{ width: '100%', height: 100, objectFit: 'cover', display: 'block' }}
                />
                <button
                  onClick={e => { e.stopPropagation(); deleteAsset(a.name) }}
                  style={{
                    position: 'absolute', top: 4, right: 4,
                    width: 22, height: 22, border: 'none', cursor: 'pointer',
                    background: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: 12,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >✕</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
