import { useState, useRef, useEffect } from 'react'
import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from 'chart.js'
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)

export default function Progress({ habits, logs }) {
  const [selectedId, setSelectedId] = useState(habits[0]?.id || '')
  const habit = habits.find(h => h.id === selectedId)

  useEffect(() => {
    if (!selectedId && habits.length) setSelectedId(habits[0].id)
  }, [habits])

  function getDays(n) {
    return Array.from({ length: n }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (n - 1 - i))
      return d.toISOString().split('T')[0]
    })
  }

  const days28 = getDays(28)

  function getStatus(date) {
    return logs.find(l => l.habit_id === selectedId && l.log_date === date)?.status || null
  }

  function weeklyPcts() {
    return Array.from({ length: 4 }, (_, w) => {
      const weekDays = getDays(28).slice(w * 7, w * 7 + 7)
      const relevant = weekDays.map(d => logs.find(l => l.habit_id === selectedId && l.log_date === d)).filter(Boolean)
      if (!relevant.length) return 0
      return Math.round((relevant.filter(l => l.status === 'done').length / relevant.length) * 100)
    })
  }

  const weekLabels = ['Week 1', 'Week 2', 'Week 3', 'This week']
  const pcts = weeklyPcts()
  const color = habit?.color || '#6366F1'

  const firstDay = new Date(days28[0])
  const startDow = firstDay.getDay()

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '22px', fontWeight: 700 }}>Progress</h1>
        <p style={{ color: 'var(--text-2)', fontSize: '14px', marginTop: '2px' }}>Last 28 days</p>
      </div>

      {habits.length === 0 ? (
        <div className="empty">
          <i className="ti ti-chart-bar" />
          Add habits first to see your progress here.
        </div>
      ) : (
        <>
          <div className="card" style={{ marginBottom: '16px' }}>
            <select
              value={selectedId}
              onChange={e => setSelectedId(e.target.value)}
              style={{ marginBottom: '16px' }}
            >
              {habits.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
            </select>

            <div className="section-label">28-day heatmap</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '4px', marginBottom: '8px' }}>
              {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
                <div key={d} style={{ textAlign: 'center', fontSize: '10px', color: 'var(--text-3)' }}>{d}</div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '4px' }}>
              {Array.from({ length: startDow }).map((_, i) => <div key={'pad'+i} />)}
              {days28.map(date => {
                const s = getStatus(date)
                return (
                  <div key={date} title={date} style={{
                    aspectRatio: '1', borderRadius: '3px',
                    background: s === 'done' ? color : s === 'missed' ? '#EF4444' : 'var(--border)',
                    opacity: s ? 1 : 0.4
                  }} />
                )
              })}
            </div>
            <div style={{ display: 'flex', gap: '16px', marginTop: '10px', fontSize: '12px', color: 'var(--text-2)' }}>
              <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: color, marginRight: 4 }} />Done</span>
              <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#EF4444', marginRight: 4 }} />Missed</span>
              <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: 'var(--border)', marginRight: 4 }} />No data</span>
            </div>
          </div>

          <div className="card">
            <div className="section-label" style={{ marginBottom: '16px' }}>Weekly completion rate</div>
            <div style={{ height: '200px' }}>
              <Bar
                data={{
                  labels: weekLabels,
                  datasets: [{
                    data: pcts,
                    backgroundColor: color + 'BB',
                    borderColor: color,
                    borderWidth: 1.5,
                    borderRadius: 6
                  }]
                }}
                options={{
                  responsive: true, maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { min: 0, max: 100, ticks: { callback: v => v + '%', font: { size: 11 } }, grid: { color: 'rgba(128,128,128,0.1)' } },
                    x: { ticks: { font: { size: 11 } }, grid: { display: false } }
                  }
                }}
              />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
