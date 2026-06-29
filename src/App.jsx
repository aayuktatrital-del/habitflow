import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import Auth from './Auth'
import Today from './Today'
import Progress from './Progress'
import MissLog from './MissLog'
import Manage from './Manage'

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('today')
  const [habits, setHabits] = useState([])
  const [logs, setLogs] = useState([])
  const [missModal, setMissModal] = useState(null)
  const [missReason, setMissReason] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setSession(session)
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session) { fetchHabits(); fetchLogs() }
  }, [session])

  async function fetchHabits() {
    const { data } = await supabase.from('habits').select('*').order('sort_order')
    if (data) setHabits(data)
  }

  async function fetchLogs() {
    const d = new Date(); d.setDate(d.getDate() - 60)
    const since = d.toISOString().split('T')[0]
    const { data } = await supabase.from('habit_logs').select('*').gte('log_date', since)
    if (data) setLogs(data)
  }

  async function addHabit(name, color) {
    const { data } = await supabase.from('habits').insert({
      name, color, user_id: session.user.id, sort_order: habits.length
    }).select().single()
    if (data) setHabits(prev => [...prev, data])
  }

  async function deleteHabit(id) {
    await supabase.from('habits').delete().eq('id', id)
    setHabits(prev => prev.filter(h => h.id !== id))
    setLogs(prev => prev.filter(l => l.habit_id !== id))
  }

  async function toggleDone(habitId, currentStatus) {
    const today = new Date().toISOString().split('T')[0]
    const existingLog = logs.find(l => l.habit_id === habitId && l.log_date === today)

    if (currentStatus === 'done') {
      if (existingLog) {
        await supabase.from('habit_logs').delete().eq('id', existingLog.id)
        setLogs(prev => prev.filter(l => l.id !== existingLog.id))
      }
    } else {
      if (existingLog) {
        const { data } = await supabase.from('habit_logs').update({ status: 'done', miss_reason: null }).eq('id', existingLog.id).select().single()
        if (data) setLogs(prev => prev.map(l => l.id === data.id ? data : l))
      } else {
        const { data } = await supabase.from('habit_logs').insert({
          habit_id: habitId, log_date: today, status: 'done', user_id: session.user.id
        }).select().single()
        if (data) setLogs(prev => [...prev, data])
      }
    }
  }

  async function saveMiss() {
    if (!missReason.trim() || !missModal) return
    const today = new Date().toISOString().split('T')[0]
    const existingLog = logs.find(l => l.habit_id === missModal.id && l.log_date === today)

    if (existingLog) {
      const { data } = await supabase.from('habit_logs').update({ status: 'missed', miss_reason: missReason.trim() }).eq('id', existingLog.id).select().single()
      if (data) setLogs(prev => prev.map(l => l.id === data.id ? data : l))
    } else {
      const { data } = await supabase.from('habit_logs').insert({
        habit_id: missModal.id, log_date: today, status: 'missed',
        miss_reason: missReason.trim(), user_id: session.user.id
      }).select().single()
      if (data) setLogs(prev => [...prev, data])
    }
    setMissModal(null)
    setMissReason('')
  }

  if (loading) return <div className="spinner" style={{ marginTop: '40vh' }} />
  if (!session) return <Auth />

  const tabs = [
    { id: 'today', icon: 'ti-home', label: 'Today' },
    { id: 'progress', icon: 'ti-chart-bar', label: 'Progress' },
    { id: 'log', icon: 'ti-notebook', label: 'Miss Log' },
    { id: 'manage', icon: 'ti-settings', label: 'Manage' },
  ]

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{
        background: 'var(--card)', borderBottom: '0.5px solid var(--border)',
        padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        position: 'sticky', top: 0, zIndex: 10
      }}>
        <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '18px', fontWeight: 700 }}>
          <i className="ti ti-flame" style={{ color: '#6366F1', marginRight: 6 }} />
          HabitFlow
        </span>
        <button
          onClick={() => supabase.auth.signOut()}
          style={{ background: 'none', border: 'none', color: 'var(--text-3)', fontSize: '13px', cursor: 'pointer' }}
        >
          Sign out
        </button>
      </div>

      <div style={{ padding: '20px 16px', flex: 1 }}>
        {tab === 'today' && <Today habits={habits} logs={logs} onToggle={toggleDone} onMiss={(id, name) => setMissModal({ id, name })} userId={session.user.id} />}
        {tab === 'progress' && <Progress habits={habits} logs={logs} />}
        {tab === 'log' && <MissLog logs={logs} habits={habits} />}
        {tab === 'manage' && <Manage habits={habits} onAdd={addHabit} onDelete={deleteHabit} />}
      </div>

      <div style={{
        background: 'var(--card)', borderTop: '0.5px solid var(--border)',
        display: 'flex', position: 'sticky', bottom: 0
      }}>
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              flex: 1, padding: '10px 0', background: 'none', border: 'none',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px',
              color: tab === t.id ? '#6366F1' : 'var(--text-3)',
              borderTop: tab === t.id ? '2px solid #6366F1' : '2px solid transparent',
              cursor: 'pointer', transition: 'color 0.15s'
            }}
          >
            <i className={`ti ${t.icon}`} style={{ fontSize: '20px' }} />
            <span style={{ fontSize: '10px', fontWeight: tab === t.id ? 500 : 400 }}>{t.label}</span>
          </button>
        ))}
      </div>

      {missModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '20px', zIndex: 100
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '360px' }}>
            <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: '16px', marginBottom: '6px' }}>
              <i className="ti ti-message-circle" style={{ color: '#EF4444', marginRight: 6 }} />
              Why did you miss it?
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-2)', marginBottom: '14px' }}>{missModal.name}</p>
            <textarea
              placeholder="e.g. Had an unexpected meeting, felt too tired..."
              value={missReason}
              onChange={e => setMissReason(e.target.value)}
              autoFocus
            />
            <div style={{ display: 'flex', gap: '8px', marginTop: '12px', justifyContent: 'flex-end' }}>
              <button className="btn-ghost" onClick={() => { setMissModal(null); setMissReason('') }}>Cancel</button>
              <button className="btn-primary" onClick={saveMiss} disabled={!missReason.trim()}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
