import { useState } from 'react'
import { supabase } from './supabase'

export default function Auth() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const { error } = isLogin
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password })

    if (error) {
      setMessage(error.message)
    } else if (!isLogin) {
      setMessage('Check your email to confirm your account, then log in!')
    }
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: '20px'
    }}>
      <div style={{ width: '100%', maxWidth: '380px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            fontSize: '28px', fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 700, color: '#6366F1', marginBottom: '8px'
          }}>
            <i className="ti ti-flame" style={{ marginRight: '8px' }} />
            HabitFlow
          </div>
          <p style={{ color: 'var(--text-2)', fontSize: '14px' }}>
            Track your habits. Build your streak.
          </p>
        </div>

        <div className="card">
          <h2 style={{
            fontFamily: "'Space Grotesk', sans-serif", fontSize: '18px',
            fontWeight: 700, marginBottom: '20px'
          }}>
            {isLogin ? 'Welcome back' : 'Create your account'}
          </h2>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '13px', color: 'var(--text-2)', display: 'block', marginBottom: '6px' }}>
                Email
              </label>
              <input
                type="text"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={{ fontSize: '13px', color: 'var(--text-2)', display: 'block', marginBottom: '6px' }}>
                Password
              </label>
              <input
                type="text"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            {message && (
              <div style={{
                fontSize: '13px', padding: '10px 12px', borderRadius: 'var(--radius-sm)',
                background: message.includes('Check') ? '#ECFDF5' : '#FEF2F2',
                color: message.includes('Check') ? '#065F46' : '#991B1B'
              }}>
                {message}
              </div>
            )}

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ marginTop: '4px' }}
            >
              {loading ? 'Please wait...' : isLogin ? 'Log in' : 'Create account'}
            </button>
          </form>

          <div style={{ marginTop: '16px', textAlign: 'center' }}>
            <button
              onClick={() => { setIsLogin(!isLogin); setMessage('') }}
              style={{
                background: 'none', border: 'none', color: 'var(--indigo)',
                fontSize: '13px', cursor: 'pointer'
              }}
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
