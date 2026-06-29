export default function MissLog({ logs, habits }) {
  const missLogs = logs
    .filter(l => l.status === 'missed' && l.miss_reason)
    .sort((a, b) => new Date(b.log_date) - new Date(a.log_date))

  function getHabit(id) {
    return habits.find(h => h.id === id)
  }

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '22px', fontWeight: 700 }}>Miss Log</h1>
        <p style={{ color: 'var(--text-2)', fontSize: '14px', marginTop: '2px' }}>Why you skipped — so you can avoid it next time</p>
      </div>

      {missLogs.length === 0 ? (
        <div className="empty">
          <i className="ti ti-mood-happy" />
          No misses recorded yet. Keep it up!
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {missLogs.map(log => {
            const habit = getHabit(log.habit_id)
            return (
              <div key={log.id} className="card" style={{ padding: '14px 16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: habit?.color || '#888', flexShrink: 0 }} />
                  <span style={{ fontWeight: 500, fontSize: '14px' }}>{habit?.name || 'Deleted habit'}</span>
                  <span style={{ marginLeft: 'auto', fontSize: '12px', color: 'var(--text-3)' }}>{log.log_date}</span>
                </div>
                <p style={{ fontSize: '14px', color: 'var(--text-2)', lineHeight: 1.5, paddingLeft: '18px' }}>
                  {log.miss_reason}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
