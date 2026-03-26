'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from '@/components/Sidebar'

interface Task { id: number; title: string; description?: string; status: string; priority: string; createdAt: string }

const COLUMNS = [
  { id: 'todo', label: 'To Do', color: '#1d4ed8', dot: '#3b82f6', bg: '#eff6ff', border: '#bfdbfe' },
  { id: 'inprogress', label: 'In Progress', color: '#c2410c', dot: '#f97316', bg: '#fff7ed', border: '#fed7aa' },
  { id: 'done', label: 'Done', color: '#15803d', dot: '#22c55e', bg: '#f0fdf4', border: '#bbf7d0' },
  { id: 'archived', label: 'Archived', color: '#71717a', dot: '#a1a1aa', bg: '#fafafa', border: '#e4e4e7' },
]

const PRIORITY_COLORS: Record<string, string> = { high: '#ef4444', medium: '#f59e0b', low: '#22c55e' }

export default function BoardPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [user, setUser] = useState<{ name: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'medium', status: 'todo' })
  const [creating, setCreating] = useState(false)
  const [dragId, setDragId] = useState<number | null>(null)
  const router = useRouter()

  useEffect(() => { fetchTasks() }, [])

  async function fetchTasks() {
    try {
      const res = await fetch('/api/tasks')
      if (res.status === 401) { router.push('/login'); return }
      const data = await res.json()
      setTasks(data.tasks || [])
      setUser(data.user || null)
    } catch { router.push('/login') }
    finally { setLoading(false) }
  }

  async function createTask() {
    if (!newTask.title.trim()) return
    setCreating(true)
    try {
      const res = await fetch('/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newTask) })
      if (res.ok) { await fetchTasks(); setShowModal(false); setNewTask({ title: '', description: '', priority: 'medium', status: 'todo' }) }
    } finally { setCreating(false) }
  }

  async function moveTask(id: number, status: string) {
    await fetch(`/api/tasks/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t))
  }

  async function deleteTask(id: number) {
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
      <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading board…</div>
    </div>
  )

  return (
    <div className="app-shell" data-testid="board-page">
      <Sidebar userName={user?.name} />

      <div className="main-content">
        {/* Topbar */}
        <div className="topbar">
          <div className="search-bar">
            <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>🔍</span>
            <input placeholder="Search tasks…" />
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'center' }}>
            <button className="btn-primary" onClick={() => setShowModal(true)} data-testid="add-task-btn" style={{ fontSize: 13 }}>
              + New Task
            </button>
            <div className="avatar" style={{ width: 34, height: 34, fontSize: 13 }}>
              {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'}
            </div>
          </div>
        </div>

        {/* Board */}
        <div style={{ padding: '28px 32px', flex: 1, overflowX: 'auto' }}>
          <div style={{ marginBottom: 22 }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.03em' }}>My Tasks</h1>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 3 }}>Drag and drop tasks between columns</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(240px, 1fr))', gap: 14, minWidth: 960 }}>
            {COLUMNS.map(col => {
              const colTasks = tasks.filter(t => t.status === col.id)
              return (
                <div key={col.id}
                  data-testid={`column-${col.id}`}
                  onDragOver={e => e.preventDefault()}
                  onDrop={() => { if (dragId) { moveTask(dragId, col.id); setDragId(null) } }}
                  style={{ display: 'flex', flexDirection: 'column' }}
                >
                  {/* Column header */}
                  <div style={{
                    background: col.bg, border: `1px solid ${col.border}`,
                    borderRadius: '10px 10px 0 0',
                    padding: '12px 16px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: col.dot, display: 'inline-block' }} />
                      <span style={{ fontSize: 13, fontWeight: 700, color: col.color }}>{col.label}</span>
                    </div>
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: col.color, background: 'white', padding: '1px 8px', borderRadius: 10, border: `1px solid ${col.border}` }}>
                      {colTasks.length}
                    </span>
                  </div>

                  {/* Tasks */}
                  <div style={{
                    background: '#f8f8fb', border: `1px solid ${col.border}`, borderTop: 'none',
                    borderRadius: '0 0 10px 10px', padding: 10,
                    minHeight: 120, display: 'flex', flexDirection: 'column', gap: 8,
                    flex: 1,
                  }}>
                    {colTasks.map(task => (
                      <div key={task.id} className="task-card"
                        draggable onDragStart={() => setDragId(task.id)}
                        data-testid={`task-card-${task.id}`}
                        style={{ opacity: dragId === task.id ? 0.4 : 1 }}
                      >
                        {/* Task header */}
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                          <p style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.4, flex: 1, color: 'var(--text-primary)' }}>{task.title}</p>
                          <button onClick={() => deleteTask(task.id)} data-testid={`delete-task-${task.id}`}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 13, padding: '1px 3px', borderRadius: 4, lineHeight: 1, flexShrink: 0 }}
                            onMouseEnter={e => (e.currentTarget.style.color = '#ef4444')}
                            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}>✕</button>
                        </div>

                        {task.description && (
                          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10, lineHeight: 1.5 }}>{task.description}</p>
                        )}

                        {/* Footer */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                            <span className="priority-dot" style={{ background: PRIORITY_COLORS[task.priority] }} />
                            <span style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize', fontWeight: 500 }}>{task.priority}</span>
                          </div>
                          {/* Move buttons */}
                          <div style={{ display: 'flex', gap: 4 }}>
                            {COLUMNS.filter(c => c.id !== col.id).map(c => (
                              <button key={c.id} onClick={() => moveTask(task.id, c.id)}
                                data-testid={`move-to-${c.id}-${task.id}`}
                                title={`Move to ${c.label}`}
                                style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 5, padding: '2px 6px', fontSize: 10, color: 'var(--text-muted)', cursor: 'pointer', fontWeight: 600, transition: 'all 0.15s' }}
                                onMouseEnter={e => { e.currentTarget.style.borderColor = c.dot; e.currentTarget.style.color = c.color }}
                                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-muted)' }}
                              >→{c.label.split(' ')[0]}</button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}

                    {colTasks.length === 0 && (
                      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px 0' }}>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Drop tasks here</span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Create Task Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)} data-testid="task-modal">
          <div className="modal">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em' }}>New Task</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 18, lineHeight: 1 }}>✕</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 7, color: 'var(--text-primary)' }}>Task title *</label>
                <input className="input-field" placeholder="What needs to be done?" value={newTask.title}
                  onChange={e => setNewTask(p => ({ ...p, title: e.target.value }))}
                  data-testid="task-title-input" autoFocus />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 7 }}>Description</label>
                <textarea className="input-field" placeholder="Add details…" value={newTask.description}
                  onChange={e => setNewTask(p => ({ ...p, description: e.target.value }))}
                  rows={3} data-testid="task-desc-input" style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 7 }}>Priority</label>
                  <select className="input-field" value={newTask.priority}
                    onChange={e => setNewTask(p => ({ ...p, priority: e.target.value }))}
                    data-testid="task-priority-select">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 7 }}>Column</label>
                  <select className="input-field" value={newTask.status}
                    onChange={e => setNewTask(p => ({ ...p, status: e.target.value }))}
                    data-testid="task-status-select">
                    <option value="todo">To Do</option>
                    <option value="inprogress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button className="btn-ghost" style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => setShowModal(false)} data-testid="cancel-task-btn">Cancel</button>
                <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}
                  onClick={createTask} disabled={creating || !newTask.title.trim()}
                  data-testid="create-task-btn">
                  {creating ? 'Creating…' : 'Create Task'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
