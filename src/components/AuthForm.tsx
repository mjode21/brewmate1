import { useState } from 'react'
import { useAuth } from '../lib/auth'
import { Button, ButtonPrimary, Card } from './UI'

export function AuthForm() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setLoading(true)

    try {
      if (mode === 'signin') {
        const { error } = await signIn(email, password)
        if (error) {
          setError(error.message)
        }
      } else {
        const { error } = await signUp(email, password)
        if (error) {
          setError(error.message)
        } else {
          setSuccess('Account created! Please check your email to confirm.')
        }
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      background: 'var(--bg)'
    }}>
      <Card style={{ maxWidth: '400px', width: '100%' }}>
        <div className="h1" style={{ marginBottom: 8 }}>
          {mode === 'signin' ? 'Sign In' : 'Create Account'}
        </div>
        <div className="sub" style={{ marginBottom: 20 }}>
          Welcome to BrewMate
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
          <div>
            <label className="sub" style={{ display: 'block', marginBottom: 4 }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="inp"
              style={{ width: '100%' }}
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="sub" style={{ display: 'block', marginBottom: 4 }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="inp"
              style={{ width: '100%' }}
              placeholder="••••••••"
              minLength={6}
            />
          </div>

          {error && (
            <div style={{
              padding: '8px 12px',
              background: '#fee',
              border: '1px solid #fcc',
              borderRadius: '8px',
              color: '#c00',
              fontSize: '14px'
            }}>
              {error}
            </div>
          )}

          {success && (
            <div style={{
              padding: '8px 12px',
              background: '#efe',
              border: '1px solid #cfc',
              borderRadius: '8px',
              color: '#060',
              fontSize: '14px'
            }}>
              {success}
            </div>
          )}

          <ButtonPrimary type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Loading...' : mode === 'signin' ? 'Sign In' : 'Sign Up'}
          </ButtonPrimary>

          <Button
            type="button"
            onClick={() => {
              setMode(mode === 'signin' ? 'signup' : 'signin')
              setError(null)
              setSuccess(null)
            }}
            style={{ width: '100%' }}
          >
            {mode === 'signin' ? 'Need an account? Sign up' : 'Have an account? Sign in'}
          </Button>
        </form>
      </Card>
    </div>
  )
}
