'use client'
import { signIn } from 'next-auth/react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLocale } from '@/lib/locale-context'
import { LOCALES } from '@/lib/i18n'

export default function LoginPage() {
  const { t, locale, setLocale } = useLocale()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const [btnHover, setBtnHover] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await signIn('credentials', { email, password, redirect: false })
    if (res?.ok) {
      router.push('/admin/dashboard')
    } else {
      setError(t('login.error'))
      setLoading(false)
    }
  }

  const inp: React.CSSProperties = {
    width: '100%', background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.1)', color: '#f4f1ff',
    fontSize: 18, padding: '14px 18px', outline: 'none',
  }

  return (
    <div style={{ minHeight: '100vh', background: '#080612', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        {/* Language toggle */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
          <div style={{ display: 'flex', border: '1px solid rgba(123,57,252,0.3)' }}>
            {LOCALES.map(l => (
              <button key={l.value} onClick={() => setLocale(l.value)} style={{
                fontSize: 12, padding: '5px 10px', border: 'none', cursor: 'pointer',
                background: locale === l.value ? '#7b39fc' : '#251f41',
                color: locale === l.value ? '#fff' : '#e8e4ff',
              }}>{l.label}</button>
            ))}
          </div>
        </div>

        <div style={{ textAlign: 'center', marginBottom: 44 }}>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 48, color: '#fff', letterSpacing: '-0.03em', marginBottom: 10 }}>CONX</div>
          <div style={{ fontSize: 14, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'rgba(180,138,255,0.7)' }}>
            {t('login.title')}
          </div>
        </div>

        <form onSubmit={handleSubmit} autoComplete="off">
          <div style={{ background: '#181528', border: '1px solid rgba(255,255,255,0.08)', padding: 32 }}>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 13, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', marginBottom: 8 }}>
                {t('login.email')}
              </label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={inp} required />
            </div>
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: 13, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', marginBottom: 8 }}>
                {t('login.password')}
              </label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} style={inp} required />
            </div>
            {error && (
              <div style={{ fontSize: 15, color: 'rgba(255,100,100,0.8)', marginBottom: 18 }}>{error}</div>
            )}
            <button
              type="submit" disabled={loading}
              style={{
                fontSize: 16, letterSpacing: '0.1em', textTransform: 'uppercase',
                border: 'none', cursor: 'pointer', padding: '14px 0', width: '100%',
                background: btnHover ? '#7b39fc' : '#251f41', color: btnHover ? '#fff' : '#e8e4ff',
                transition: 'background 80ms, color 80ms',
              }}
              onMouseEnter={() => setBtnHover(true)}
              onMouseLeave={() => setBtnHover(false)}
            >
              {loading ? t('login.loading') : t('login.submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
