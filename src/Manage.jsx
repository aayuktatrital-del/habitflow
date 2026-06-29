import { useState } from 'react'

const COLORS = ['#6366F1','#F59E0B','#10B981','#EF4444','#3B82F6','#EC4899','#8B5CF6','#F97316']

export default function Manage({ habits, onAdd, onDelete }) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [loading, setLoading] = useState(false)

  async function handleAdd(e) {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    await onAdd(name.trim(), color)
    setName('')
    setLoading(false)
  }

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '22px', fontWeight: 700 }}>Manage Habits</h1>
        <p style={{ color: 'var(--text-2)', fontSize: '14px', marginTop: '2px' }}>Add or remove your daily habits</p>
      </div>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="section-label">Add a new habit</div>
        <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input
            type="text"
            placeholder="e.g. Morning run, Read 20 pages..."
            value={name}
            onChange={e => setName(e.target.value)}
            maxLength={40}
          />
          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-2)', marginBottom: '8px' }}>Pick a colour</div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {COLORS.map(c => (
                <button
                  key={c} type="button"
                  onClick={() => setColor(c)}
                  style={{
                    width: 28, height: 28, borderRadius: '50%', background: c, border: 'none',
                    outline: color === c ? `3px solid ${c}` : '3px solid transparent',
                    outlineOffset: '2px', transition: 'outline 0.15s', cursor: 'pointer'
                  }}
                />
              ))}
            </div>
          </div>
          <button type="submit" className="btn-primary" disabled={loading || !name.trim()} style={{ alignSelf: 'flex-start' }}>
            {loading ? 'Adding...' : <><i className="ti ti-plus" /> Add habit</>}
          </button>
        </form>
      </div>

      <div className="section-label">Your habits ({habits.length})</div>

      {habits.length === 0 ? (
        <div className="empty" style={{ padding: '32px 20px' }}>
          <i className="ti ti-list-check" />
          No habits yet. Add your first one above!
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {habits.map(h => (
            <div key={h.id} style={{
              background: 'var(--card)', border: '0.5px solid var(--border)',
              borderRadius: 'var(--radius-sm)', padding: '12px 16px',
              display: 'flex', alignItems: 'center', gap: '12px'
            }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: h.color, flexShrink: 0 }} />
              <span style={{ flex: 1, fontWeight: 500, fontSize: '14px' }}>{h.name}</span>
              <button
                onClick={() => onDelete(h.id)}
                style={{
                  background: 'none', border: 'none', color: 'var(--text-3)',
                  fontSize: '16px', display: 'flex', alignItems: 'center',
                  cursor: 'pointer', padding: '4px', transition: 'color 0.15s'
                }}
                onMouseEnter={e => e.currentTarget.style.color = '#EF4444'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
                aria-label={`Delete ${h.name}`}
              >
                <i className="ti ti-trash" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
