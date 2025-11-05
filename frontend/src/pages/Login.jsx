import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { createClient } from '../api/client.js'

export default function Login() {
  const [email, setEmail] = useState('alice@example.com')
  const [password, setPassword] = useState('password123')
  const [error, setError] = useState('')
  const { login, token } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const client = createClient(() => token)

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const res = await client.post('/auth/login', { email, password })
      login(res.data.token, res.data.user)
      const dest = location.state?.from?.pathname || '/'
      navigate(dest, { replace: true })
    } catch (e) {
      setError(e.response?.data?.error || 'Login failed')
    }
  }

  return (
    <div style={{ maxWidth: 420 }}>
      <h2>Login</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: 8 }}>
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit">Login</button>
      </form>
      <p>New here? <Link to="/signup">Create an account</Link></p>
    </div>
  )
}


