'use client'
import { useState, useEffect } from 'react'
import { useLocale } from '@/lib/locale-context'
import { OpsBtn } from './AdminDashboard'

interface AdminUser {
  id: string
  email: string
  nickname: string
  role: string
  is_active: boolean
  last_login_at: string | null
  last_login_ip: string | null
  login_fail_count: number
  locked_until: string | null
  password_changed_at: string | null
  created_at: string
}

interface LogEntry {
  id: string
  admin_id: string | null
  email: string
  action: string
  detail: string | null
  ip: string | null
  created_at: string
}

export default function AdminManager() {
  const { t } = useLocale()
  const [users, setUsers] = useState<AdminUser[]>([])
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [tab, setTab] = useState<'users' | 'logs'>('users')
  const [showCreate, setShowCreate] = useState(false)
  const [newEmail, setNewEmail] = useState('')
  const [newNickname, setNewNickname] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { fetchUsers(); fetchLogs() }, [])

  const fetchUsers = async () => {
    const res = await fetch('/api/admin-users')
    if (res.ok) setUsers(await res.json())
  }
  const fetchLogs = async () => {
    const res = await fetch('/api/admin-logs')
    if (res.ok) setLogs(await res.json())
  }

  const createAdmin = async () => {
    setCreating(true); setError('')
    const res = await fetch('/api/admin-users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: newEmail, nickname: newNickname, password: newPassword, role: 'admin' }),
    })
    if (res.ok) {
      setShowCreate(false); setNewEmail(''); setNewNickname(''); setNewPassword('')
      fetchUsers()
    } else {
      const data = await res.json()
      setError(data.error || 'Failed')
    }
    setCreating(false)
  }

  const toggleActive = async (user: AdminUser) => {
    await fetch('/api/admin-users', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: user.id, is_active: !user.is_active }),
    })
    fetchUsers()
  }

  const toggleRole = async (user: AdminUser) => {
    const newRole = user.role === 'super_admin' ? 'admin' : 'super_admin'
    const label = newRole === 'super_admin' ? 'Super Admin으로 승격' : 'Admin으로 강등'
    if (!confirm(`${user.nickname} (${user.email})을(를) ${label}하시겠습니까?`)) return
    await fetch('/api/admin-users', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: user.id, role: newRole }),
    })
    fetchUsers()
  }

  const deleteUser = async (user: AdminUser) => {
    if (!confirm(`${user.email} 계정을 삭제하시겠습니까?`)) return
    await fetch('/api/admin-users', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: user.id }),
    })
    fetchUsers()
  }

  const fmt = (d: string | null) => d ? new Date(d).toLocaleString('ko-KR') : '-'

  const card: React.CSSProperties = { background: '#181528', border: '1px solid rgba(255,255,255,0.08)', padding: 20, marginBottom: 16 }
  const inp: React.CSSProperties = { width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#f4f1ff', fontSize: 15, padding: '10px 14px', outline: 'none', marginBottom: 12 }
  const lbl: React.CSSProperties = { display: 'block', fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', marginBottom: 6 }

  const actionColor = (a: string) => {
    if (a.includes('success')) return 'rgba(100,255,160,0.8)'
    if (a.includes('fail') || a.includes('locked')) return 'rgba(255,100,100,0.8)'
    if (a.includes('delete')) return 'rgba(255,150,50,0.8)'
    return 'rgba(180,138,255,0.7)'
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h2 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 32, color: '#fff', margin: 0 }}>Admin Management</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <OpsBtn label={tab === 'users' ? '● Admins' : 'Admins'} onClick={() => setTab('users')} sm />
          <OpsBtn label={tab === 'logs' ? '● Logs' : 'Logs'} onClick={() => setTab('logs')} sm />
        </div>
      </div>

      {tab === 'users' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <OpsBtn label="+ Add Admin" onClick={() => setShowCreate(!showCreate)} sm />
          </div>

          {showCreate && (
            <div style={card}>
              <label style={lbl}>Email</label>
              <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} style={inp} placeholder="admin@com2us.com" />
              <label style={lbl}>Nickname</label>
              <input type="text" value={newNickname} onChange={e => setNewNickname(e.target.value)} style={inp} placeholder="Admin Name" />
              <label style={lbl}>Password (8+ chars, letters + numbers + special)</label>
              <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} style={inp} autoComplete="new-password" />
              {error && <div style={{ color: 'rgba(255,100,100,0.8)', fontSize: 14, marginBottom: 12 }}>{error}</div>}
              <OpsBtn label={creating ? 'Creating...' : 'Create Admin'} onClick={createAdmin} />
            </div>
          )}

          {/* User list */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                  {['Nickname', 'Email', 'Role', 'Status', 'Last Login', 'Last IP', 'PW Changed', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '10px 8px', fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', opacity: u.is_active ? 1 : 0.5 }}>
                    <td style={{ padding: '12px 8px', fontWeight: 600 }}>{u.nickname}</td>
                    <td style={{ padding: '12px 8px' }}>{u.email}</td>
                    <td style={{ padding: '12px 8px' }}>
                      <span style={{ padding: '3px 8px', fontSize: 11, background: u.role === 'super_admin' ? 'rgba(123,57,252,0.3)' : 'rgba(255,255,255,0.08)', color: u.role === 'super_admin' ? '#b48aff' : '#f4f1ff' }}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding: '12px 8px' }}>
                      <span style={{ color: u.is_active ? 'rgba(100,255,160,0.8)' : 'rgba(255,100,100,0.8)' }}>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                      {u.login_fail_count >= 5 && <span style={{ color: 'rgba(255,150,50,0.8)', marginLeft: 8 }}>Locked</span>}
                    </td>
                    <td style={{ padding: '12px 8px', fontSize: 13 }}>{fmt(u.last_login_at)}</td>
                    <td style={{ padding: '12px 8px', fontSize: 13 }}>{u.last_login_ip || '-'}</td>
                    <td style={{ padding: '12px 8px', fontSize: 13 }}>{fmt(u.password_changed_at)}</td>
                    <td style={{ padding: '12px 8px' }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <OpsBtn label={u.role === 'super_admin' ? '→ Admin' : '→ Super'} onClick={() => toggleRole(u)} sm />
                        <OpsBtn label={u.is_active ? 'Deactivate' : 'Activate'} onClick={() => toggleActive(u)} sm />
                        <OpsBtn label="Delete" onClick={() => deleteUser(u)} sm />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'logs' && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                {['Time', 'Email', 'Action', 'Detail', 'IP'].map(h => (
                  <th key={h} style={{ padding: '10px 8px', fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '8px', whiteSpace: 'nowrap' }}>{fmt(log.created_at)}</td>
                  <td style={{ padding: '8px' }}>{log.email}</td>
                  <td style={{ padding: '8px' }}>
                    <span style={{ color: actionColor(log.action), fontWeight: 500 }}>{log.action}</span>
                  </td>
                  <td style={{ padding: '8px', color: 'rgba(255,255,255,0.5)' }}>{log.detail || '-'}</td>
                  <td style={{ padding: '8px' }}>{log.ip || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
