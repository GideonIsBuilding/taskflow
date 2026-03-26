'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Login failed'); return }
      router.push('/dashboard')
    } catch { setError('Something went wrong') }
    finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* Left - form */}
      <div style={{ width: 480, background: '#fff', display: 'flex', flexDirection: 'column', padding: '48px 56px', borderRight: '1px solid var(--border)' }}>
        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 56 }}>
          <div style={{ width: 34, height: 34, background: '#7c3aed', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 16, boxShadow: '0 2px 8px rgba(124,58,237,0.3)' }}>✦</div>
          <span style={{ fontWeight: 800, fontSize: 17, letterSpacing: '-0.02em', color: '#18181b' }}>TaskFlow</span>
        </Link>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: 360 }}>
          <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 6, color: '#18181b' }}>Welcome back</h1>
          <p style={{ color: '#71717a', fontSize: 14, marginBottom: 36 }}>Sign in to your workspace</p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }} data-testid="login-form">
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#18181b', marginBottom: 7 }}>Email address</label>
              <input className="input-field" type="email" placeholder="you@example.com"
                value={email} onChange={e => setEmail(e.target.value)}
                required data-testid="email-input" autoComplete="email" />
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#18181b' }}>Password</label>
              </div>
              <input className="input-field" type="password" placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)}
                required data-testid="password-input" autoComplete="current-password" />
            </div>

            {error && (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', color: '#dc2626', fontSize: 13 }} data-testid="error-msg">
                {error}
              </div>
            )}

            <button className="btn-primary" type="submit" disabled={loading} data-testid="login-btn"
              style={{ width: '100%', padding: '12px', fontSize: 14, justifyContent: 'center', borderRadius: 9, marginTop: 4 }}>
              {loading ? 'Signing in…' : 'Sign In →'}
            </button>
          </form>

          {/* Demo credentials */}
          <div style={{ marginTop: 24, padding: '14px 16px', background: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: 10 }}>
            <p style={{ fontSize: 11, color: '#7c3aed', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 5 }}>Demo credentials</p>
            <p style={{ fontSize: 12.5, color: '#6d28d9', fontFamily: 'monospace' }}>demo@taskflow.dev / demo1234</p>
          </div>

          <p style={{ textAlign: 'center', marginTop: 28, fontSize: 13.5, color: '#71717a' }}>
            No account?{' '}
            <Link href="/register" style={{ color: '#7c3aed', fontWeight: 600, textDecoration: 'none' }}>Create one</Link>
          </p>
        </div>
      </div>

      {/* Right - illustration */}
      <div style={{
        flex: 1,
        background: 'linear-gradient(135deg, #ede9fe 0%, #ddd6fe 50%, #c4b5fd 100%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Decorative circles */}
        <div style={{ position: 'absolute', top: -80, right: -80, width: 400, height: 400, borderRadius: '50%', background: 'rgba(255,255,255,0.15)' }} />
        <div style={{ position: 'absolute', bottom: -60, left: -60, width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />

        <div style={{ textAlign: 'center', zIndex: 1, padding: 48 }}>
          <div style={{ fontSize: 72, marginBottom: 24 }}>✦</div>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: '#4c1d95', marginBottom: 12, letterSpacing: '-0.03em' }}>
            Your tasks,<br />organized.
          </h2>
          <p style={{ fontSize: 15, color: '#6d28d9', maxWidth: 300, lineHeight: 1.6 }}>
            Move tasks through your workflow. Track everything in one place.
          </p>

          {/* Mini task preview */}
          <div style={{ marginTop: 36, display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 280, textAlign: 'left' }}>
            {[
              { label: 'Design system update', status: 'In Progress', color: '#c2410c', bg: '#fff7ed' },
              { label: 'Write k6 test scripts', status: 'To Do', color: '#1d4ed8', bg: '#eff6ff' },
              { label: 'API documentation', status: 'Done', color: '#15803d', bg: '#f0fdf4' },
            ].map(t => (
              <div key={t.label} style={{ background: 'rgba(255,255,255,0.8)', borderRadius: 10, padding: '12px 14px', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: '#18181b' }}>{t.label}</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: t.color, background: t.bg, padding: '2px 8px', borderRadius: 10, whiteSpace: 'nowrap' }}>{t.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
