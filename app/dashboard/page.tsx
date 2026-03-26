'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Sidebar from '@/components/Sidebar'

interface Task { id: number; title: string; status: string; priority: string; createdAt: string }
interface Stats { total: number; todo: number; inprogress: number; done: number; archived: number }

const priorityColor: Record<string, string> = { high: '#ef4444', medium: '#f59e0b', low: '#22c55e' }

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [stats, setStats] = useState<Stats>({ total: 0, todo: 0, inprogress: 0, done: 0, archived: 0 })
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => { fetchData() }, [])

  async function fetchData() {
    try {
      const res = await fetch('/api/tasks')
      if (res.status === 401) { router.push('/login'); return }
      const data = await res.json()
      setTasks(data.tasks || [])
      setStats(data.stats || { total: 0, todo: 0, inprogress: 0, done: 0, archived: 0 })
      setUser(data.user || null)
    } catch { router.push('/login') }
    finally { setLoading(false) }
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading…</div>
    </div>
  )

  const statCards = [
    { label: 'Total Tasks', value: stats.total, color: '#7c3aed', bg: '#ede9fe', border: '#ddd6fe' },
    { label: 'To Do', value: stats.todo, color: '#1d4ed8', bg: '#eff6ff', border: '#bfdbfe' },
    { label: 'In Progress', value: stats.inprogress, color: '#c2410c', bg: '#fff7ed', border: '#fed7aa' },
    { label: 'Done', value: stats.done, color: '#15803d', bg: '#f0fdf4', border: '#bbf7d0' },
  ]

  const progress = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0

  return (
    <div className="app-shell" data-testid="dashboard">
      <Sidebar userName={user?.name} />

      <div className="main-content">
        {/* Topbar */}
        <div className="topbar">
          <div className="search-bar">
            <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>🔍</span>
            <input placeholder="Search tasks…" />
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="avatar" style={{ width: 34, height: 34, fontSize: 13 }}>
              {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'}
            </div>
          </div>
        </div>

        {/* Page body */}
        <div style={{ padding: '32px', flex: 1 }}>
          {/* Header */}
          <div style={{ marginBottom: 28 }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 4 }} data-testid="dashboard-title">
              {getGreeting()}, {user?.name?.split(' ')[0] || 'there'} 👋
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 13.5 }}>Here's what's happening with your tasks today.</p>
          </div>

          {/* Stat cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 28 }} className="stagger" data-testid="stats-grid">
            {statCards.map((s, i) => (
              <div key={s.label} className="card animate-fadeUp" style={{ padding: '22px 24px', borderColor: s.border }}>
                <div style={{ fontSize: 30, fontWeight: 800, color: s.color, fontFamily: 'inherit', letterSpacing: '-0.02em' }}>{s.value}</div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 5, fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Two column layout */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>
            {/* Recent tasks */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h2 style={{ fontSize: 15, fontWeight: 700 }}>Recent Tasks</h2>
                <Link href="/board">
                  <button className="btn-ghost" data-testid="view-board-btn" style={{ padding: '6px 14px', fontSize: 12.5 }}>View Board →</button>
                </Link>
              </div>

              {tasks.length === 0 ? (
                <div style={{ padding: '48px', textAlign: 'center' }}>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>📋</div>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: 16, fontSize: 13.5 }}>No tasks yet.</p>
                  <Link href="/board"><button className="btn-primary" style={{ fontSize: 13 }}>Go to Board</button></Link>
                </div>
              ) : (
                <div data-testid="task-list">
                  {tasks.slice(0, 8).map((task, i) => (
                    <div key={task.id} style={{
                      padding: '14px 24px',
                      borderBottom: i < Math.min(tasks.length, 8) - 1 ? '1px solid var(--border-light)' : 'none',
                      display: 'flex', alignItems: 'center', gap: 14,
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <span className="priority-dot" style={{ background: priorityColor[task.priority] || 'var(--text-muted)' }} />
                      <span style={{ flex: 1, fontSize: 13.5, fontWeight: 500 }}>{task.title}</span>
                      <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {new Date(task.createdAt).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                      </span>
                      <span className={`badge badge-${task.status === 'inprogress' ? 'inprogress' : task.status}`}>
                        {task.status === 'inprogress' ? 'In Progress' : task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Progress */}
              <div className="card" style={{ padding: '20px 22px' }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Overall Progress</h3>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, marginBottom: 12 }}>
                  <span style={{ fontSize: 32, fontWeight: 800, color: '#7c3aed', letterSpacing: '-0.02em' }}>{progress}%</span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>complete</span>
                </div>
                <div style={{ height: 6, background: 'var(--bg)', borderRadius: 10, overflow: 'hidden', marginBottom: 16 }}>
                  <div style={{ height: '100%', width: `${progress}%`, background: 'linear-gradient(90deg, #7c3aed, #22c55e)', borderRadius: 10, transition: 'width 0.8s ease' }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {[
                    { label: 'To Do', val: stats.todo, color: '#1d4ed8' },
                    { label: 'In Progress', val: stats.inprogress, color: '#c2410c' },
                    { label: 'Done', val: stats.done, color: '#15803d' },
                    { label: 'Archived', val: stats.archived, color: '#a1a1aa' },
                  ].map(s => (
                    <div key={s.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 8, height: 8, borderRadius: 2, background: s.color }} />
                        <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{s.label}</span>
                      </div>
                      <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)' }}>{s.val}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick actions */}
              <div className="card" style={{ padding: '20px 22px' }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>Quick Actions</h3>
                <Link href="/board" style={{ textDecoration: 'none', display: 'block' }}>
                  <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginBottom: 8, fontSize: 13 }}>
                    + New Task
                  </button>
                </Link>
                <Link href="/board" style={{ textDecoration: 'none', display: 'block' }}>
                  <button className="btn-ghost" style={{ width: '100%', fontSize: 13 }}>
                    Open Board →
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
