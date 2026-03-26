'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

export default function Sidebar({ userName }: { userName?: string }) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  const initials = userName
    ? userName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">✦</div>
        <span className="sidebar-logo-text">TaskFlow</span>
      </div>

      <div className="sidebar-section">
        <span className="sidebar-section-label">Menu</span>
        {[
          { href: '/dashboard', label: 'Dashboard', icon: '⊞' },
          { href: '/board', label: 'My Tasks', icon: '☑' },
        ].map(item => (
          <Link key={item.href} href={item.href}
            className={`sidebar-link${pathname === item.href ? ' active' : ''}`}>
            <span style={{ fontSize: 15, width: 18, textAlign: 'center', lineHeight: 1 }}>{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </div>

      <div className="sidebar-section">
        <span className="sidebar-section-label">Status</span>
        {[
          { label: 'To Do', color: '#1d4ed8' },
          { label: 'In Progress', color: '#c2410c' },
          { label: 'Done', color: '#15803d' },
          { label: 'Archived', color: '#71717a' },
        ].map(s => (
          <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 12px', borderRadius: 8, marginBottom: 2 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: s.color, display: 'inline-block', flexShrink: 0 }} />
            <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>{s.label}</span>
          </div>
        ))}
      </div>

      <div className="sidebar-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 4px', marginBottom: 8 }}>
          <div className="avatar" style={{ width: 32, height: 32, fontSize: 12 }}>{initials}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{userName || 'User'}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Free plan</div>
          </div>
        </div>
        <button className="btn-ghost" onClick={handleLogout} data-testid="logout-btn"
          style={{ width: '100%', fontSize: 13, padding: '8px', textAlign: 'center' }}>
          Sign out
        </button>
      </div>
    </aside>
  )
}
