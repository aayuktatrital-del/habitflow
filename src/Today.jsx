import { useState } from 'react'
import { supabase } from './supabase'

const COLORS = ['#6366F1','#F59E0B','#10B981','#EF4444','#3B82F6','#EC4899','#8B5CF6','#F97316']

function Ring({ pct, color, size = 70 }) {
  const r = (size / 2) - 7
  const circ = 2 * Math.PI * r
  const dash = (Math.min(pct, 100) / 100) * circ
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--border)" strokeWidth={6} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={6}
          strokeLinecap="round" strokeDasharray={`${dash} ${circ}`} style={{ transition: 'stroke-dasharray 0.6s ease' }} />
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontFamily: "'Space Grotesk',sans-serif",
        fontWeight: 700, fontSize: size < 60 ? 12 : 15, color: 'var(--text)'
      }}>
        {Math.round(pct)}%
      </div>
    </div>
  )
}

export default function Today({ habits, logs, onToggle, onMiss, userId }) {
  const today = new Date().toISOString().split('T')[0]

  function getPct(habitId) {
    const days = Array.from({ length: 28 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - i)
      return d.toISOString().split('T')[0]
    })
    const relevant = logs.filter(l => l.habit_id === habitId && days.includes(l.log_date))
    if (!relevant.length) return 0
    return Math.round((relevant.filter(l => l.status === 'done').length / relevant.length) * 100)
  }

  function getStreak(habitId) {
    let streak = 0
    for (let i = 0; i < 365; i++) {
      const d = new Date(); d.setDate(d.getDate() - i)
      const key = d.toISOString().split('T')[0]
      const log = logs.find(l => l.habit_id === habitId && l.log_date === key)
      if (log?.status === 'done') streak++
      else break
    }
    return streak
  }

  function getTodayStatus(habitId) {
    return logs.find(l => l.habit_id === habitId && l.log_date === today)?.status || null
  }

  const doneCount = habits.filter(h => getTodayStatus(h.id) === 'done').length
  const bestStreak = habits.reduce((max, h) => Math.max(max, getStreak(h.id)), 0)
  const todayPct = habits.length ? Math.round((doneCount / habits.length) * 100) : 0

  const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <p style={{ color: 'var(--text-2)', fontSize: '14px' }}>{dateStr}</p>
        <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '22px', fontWeight: 700, marginTop: '2px' }}>
          Today's Habits
        </h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '10px', marginBottom: '20px' }}>
        {[
          { val: doneCount + '/' + habits.length, lbl: 'Done today' },
          { val: bestStreak + 'd', lbl: 'Best streak' },
          { val: todayPct + '%', lbl: 'Completion' }
        ].map(({ val, lbl }) => (
          <div key={lbl} style={{ background: 'var(--card)', border: '0.5px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '12px', textAlign: 'center' }}>
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '22px', fontWeight: 700 }}>{val}</div>
            <div style={{ fontSize: '11px', color: 'var(--text-2)', marginTop: '2px' }}>{lbl}</div>
          </div>
        ))}
      </div>

      {habits.length === 0 ? (
        <div className="empty">
          <i className="ti ti-plant-2" />
          No habits yet — add one in the Manage tab!
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))', gap: '12px' }}>
          {habits.map(h => {
            const status = getTodayStatus(h.id)
            const pct = getPct(h.id)
            const streak = getStreak(h.id)
            return (
              <div key={h.id} className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', padding: '16px', textAlign: 'center' }}>
                <Ring pct={pct} color={h.color} />
                <div style={{ fontWeight: 500, fontSize: '14px' }}>{h.name}</div>
                {streak > 0 && (
                  <div style={{ fontSize: '12px', color: '#F59E0B', fontWeight: 500 }}>
                    <i className="ti ti-flame" /> {streak}d streak
                  </div>
                )}
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
                  <button
                    onClick={() => onToggle(h.id, status)}
                    style={{
                      fontSize: '12px', padding: '5px 14px', borderRadius: '20px',
                      border: `1px solid ${status === 'done' ? h.color : 'var(--border-strong)'}`,
                      background: status === 'done' ? h.color : 'transparent',
                      color: status === 'done' ? '#fff' : 'var(--text)',
                      fontWeight: 500, transition: 'all 0.15s'
                    }}
                  >
                    {status === 'done' ? <><i className="ti ti-check" /> Done</> : 'Mark done'}
                  </button>
                  {status !== 'done' && (
                    <button
                      onClick={() => onMiss(h.id, h.name)}
                      style={{
                        fontSize: '12px', padding: '5px 10px', borderRadius: '20px',
                        border: '0.5px solid var(--border-strong)', background: 'transparent',
                        color: 'var(--text-2)', transition: 'all 0.15s'
                      }}
                    >
                      <i className="ti ti-x" />
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
