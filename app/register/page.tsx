'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Registration failed'); return }
      router.push('/dashboard')
    } catch { setError('Something went wrong') }
    finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* Left */}
      <div style={{ width: 480, background: '#fff', display: 'flex', flexDirection: 'column', padding: '48px 56px', borderRight: '1px solid var(--border)' }}>
        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 56 }}>
          <div style={{ width: 34, height: 34, background: '#7c3aed', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 16, boxShadow: '0 2px 8px rgba(124,58,237,0.3)' }}>✦</div>
          <span style={{ fontWeight: 800, fontSize: 17, letterSpacing: '-0.02em', color: '#18181b' }}>TaskFlow</span>
        </Link>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: 360 }}>
          <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 6 }}>Create your account</h1>
          <p style={{ color: '#71717a', fontSize: 14, marginBottom: 36 }}>Start managing tasks in seconds</p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }} data-testid="register-form">
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 7 }}>Full name</label>
              <input className="input-field" type="text" placeholder="Jane Smith"
                value={name} onChange={e => setName(e.target.value)}
                required data-testid="name-input" autoComplete="name" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 7 }}>Email address</label>
              <input className="input-field" type="email" placeholder="you@example.com"
                value={email} onChange={e => setEmail(e.target.value)}
                required data-testid="email-input" autoComplete="email" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 7 }}>Password</label>
              <input className="input-field" type="password" placeholder="Min. 8 characters"
                value={password} onChange={e => setPassword(e.target.value)}
                required minLength={8} data-testid="password-input" autoComplete="new-password" />
            </div>

            {error && (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', color: '#dc2626', fontSize: 13 }} data-testid="error-msg">
                {error}
              </div>
            )}

            <button className="btn-primary" type="submit" disabled={loading} data-testid="register-btn"
              style={{ width: '100%', padding: '12px', fontSize: 14, justifyContent: 'center', borderRadius: 9, marginTop: 4 }}>
              {loading ? 'Creating account…' : 'Create Account →'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 28, fontSize: 13.5, color: '#71717a' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ color: '#7c3aed', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
          </p>
        </div>
      </div>

      {/* Right */}
      <div style={{ flex: 1, background: 'linear-gradient(135deg, #ede9fe 0%, #ddd6fe 50%, #c4b5fd 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -80, right: -80, width: 400, height: 400, borderRadius: '50%', background: 'rgba(255,255,255,0.15)' }} />
        <div style={{ position: 'absolute', bottom: -60, left: -60, width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
        <div style={{ textAlign: 'center', zIndex: 1, padding: 48 }}>
          <div style={{ fontSize: 72, marginBottom: 24 }}>☑</div>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: '#4c1d95', marginBottom: 12, letterSpacing: '-0.03em' }}>Join TaskFlow<br />today.</h2>
          <p style={{ fontSize: 15, color: '#6d28d9', maxWidth: 280, lineHeight: 1.6, margin: '0 auto' }}>Free to use. No credit card needed. Start tracking your work right away.</p>
          <div style={{ marginTop: 32, display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            {['Kanban board', 'Task tracking', 'Priority levels', 'k6 test-ready'].map(f => (
              <span key={f} style={{ background: 'rgba(255,255,255,0.7)', color: '#5b21b6', fontSize: 12, fontWeight: 600, padding: '5px 12px', borderRadius: 20, backdropFilter: 'blur(4px)' }}>{f}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
