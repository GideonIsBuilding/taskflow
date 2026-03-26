'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function LandingPage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <div style={{ minHeight: '100vh', background: '#fff', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* Nav */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '18px 64px', borderBottom: '1px solid var(--border)',
        position: 'sticky', top: 0, background: 'rgba(255,255,255,0.9)',
        backdropFilter: 'blur(10px)', zIndex: 50,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, background: '#7c3aed', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 16, boxShadow: '0 2px 8px rgba(124,58,237,0.35)' }}>✦</div>
          <span style={{ fontWeight: 800, fontSize: 17, letterSpacing: '-0.02em' }}>TaskFlow</span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link href="/login"><button className="btn-ghost" style={{ padding: '8px 20px' }}>Sign in</button></Link>
          <Link href="/register"><button className="btn-primary" style={{ padding: '8px 20px' }}>Get started free</button></Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ maxWidth: 900, margin: '0 auto', padding: '100px 48px 80px', textAlign: 'center' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '6px 16px', borderRadius: 20,
          background: '#ede9fe', color: '#7c3aed',
          fontSize: 12.5, fontWeight: 600, marginBottom: 28,
          opacity: mounted ? 1 : 0, transition: 'opacity 0.5s',
        }}>
          <span style={{ width: 6, height: 6, background: '#7c3aed', borderRadius: '50%', display: 'inline-block' }} />
          Built as a k6 browser testing demo
        </div>

        <h1 style={{
          fontSize: 'clamp(40px, 5.5vw, 68px)', fontWeight: 800,
          letterSpacing: '-0.04em', lineHeight: 1.05,
          color: '#18181b', marginBottom: 24,
          opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(16px)',
          transition: 'all 0.6s ease 0.1s',
        }}>
          Manage tasks with<br />
          <span style={{ color: '#7c3aed' }}>clarity and speed.</span>
        </h1>

        <p style={{
          fontSize: 17, color: '#71717a', maxWidth: 520, margin: '0 auto 40px',
          fontWeight: 400, lineHeight: 1.7,
          opacity: mounted ? 1 : 0, transition: 'opacity 0.6s ease 0.2s',
        }}>
          A clean, focused Kanban app. Move tasks from To&nbsp;Do to Done. Built for real-world k6 browser performance testing.
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', opacity: mounted ? 1 : 0, transition: 'opacity 0.6s ease 0.3s' }}>
          <Link href="/register">
            <button className="btn-primary" style={{ padding: '13px 32px', fontSize: 15, borderRadius: 10 }}>Start for free →</button>
          </Link>
          <Link href="/login">
            <button className="btn-ghost" style={{ padding: '13px 32px', fontSize: 15, borderRadius: 10 }}>Sign in</button>
          </Link>
        </div>
      </section>

      {/* App preview mockup */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '0 48px 80px' }}>
        <div style={{
          background: '#f5f5f7', border: '1px solid #e8e8ee',
          borderRadius: 16, overflow: 'hidden',
          boxShadow: '0 20px 60px rgba(0,0,0,0.08)',
          opacity: mounted ? 1 : 0, transition: 'opacity 0.7s ease 0.4s',
        }}>
          {/* Mock browser bar */}
          <div style={{ background: '#fff', borderBottom: '1px solid #e8e8ee', padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444' }} />
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#f59e0b' }} />
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#22c55e' }} />
            <div style={{ flex: 1, background: '#f5f5f7', borderRadius: 6, padding: '4px 12px', marginLeft: 8, fontSize: 12, color: '#a1a1aa' }}>localhost:3000/board</div>
          </div>
          {/* Mock board */}
          <div style={{ display: 'flex', padding: 20, gap: 12, minHeight: 280 }}>
            {[
              { title: 'To Do', color: '#1d4ed8', bg: '#eff6ff', tasks: ['Set up CI/CD pipeline', 'Write API documentation', 'Design onboarding flow'] },
              { title: 'In Progress', color: '#c2410c', bg: '#fff7ed', tasks: ['Build Kanban board UI', 'Integrate k6 tests'] },
              { title: 'Done', color: '#15803d', bg: '#f0fdf4', tasks: ['JWT authentication', 'Database schema', 'Landing page'] },
              { title: 'Archived', color: '#71717a', bg: '#fafafa', tasks: ['Initial setup', 'Repo init'] },
            ].map(col => (
              <div key={col.title} style={{ flex: 1, background: col.bg, borderRadius: 10, padding: 12, border: `1px solid ${col.color}22` }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: col.color, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {col.title} · {col.tasks.length}
                </div>
                {col.tasks.map(t => (
                  <div key={t} style={{ background: '#fff', borderRadius: 7, padding: '9px 11px', marginBottom: 6, fontSize: 11.5, fontWeight: 500, color: '#18181b', border: '1px solid #e8e8ee', boxShadow: '0 1px 2px rgba(0,0,0,0.04)' }}>
                    {t}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ background: '#fafafa', borderTop: '1px solid var(--border)', padding: '72px 48px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 48 }}>Everything you need</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            {[
              { icon: '⊞', title: 'Kanban Board', desc: 'Four-column workflow. Drag tasks across stages with one click.' },
              { icon: '📊', title: 'Live Dashboard', desc: 'Real-time stats. See your progress at a glance every time.' },
              { icon: '🔒', title: 'JWT Auth', desc: 'Secure login with bcrypt password hashing and HTTP-only cookies.' },
              { icon: '📱', title: 'Responsive', desc: 'Works on desktop, tablet, and mobile. Tested across all devices.' },
              { icon: '⚡', title: 'SQLite + Prisma', desc: 'Fast local database. Zero setup. Seed demo data in seconds.' },
              { icon: '🧪', title: 'k6 Ready', desc: 'Every element has data-testid. Drop in the k6 scripts and go.' },
            ].map(f => (
              <div key={f.title} style={{ background: '#fff', borderRadius: 12, padding: '24px', border: '1px solid var(--border)', transition: 'box-shadow 0.2s' }}>
                <div style={{ fontSize: 28, marginBottom: 12 }}>{f.icon}</div>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{f.title}</h3>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '24px 64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontWeight: 800, fontSize: 14 }}>✦ TaskFlow</span>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Demo app for k6 browser module testing</span>
      </footer>
    </div>
  )
}
