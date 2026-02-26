import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginUser } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { FiEye, FiEyeOff } from 'react-icons/fi'
import './Login.css'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ userId: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.userId || !form.password) {
      setError('Please fill all fields')
      return
    }

    setLoading(true)
    try {
      const res = await loginUser(form)
      const { data } = res.data
      login({ name: data.name, userId: data.userId, city: data.city }, data.token)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* Left Side */}
        <div className="auth-left">
          <div className="auth-left-content">
            <h2>Welcome back to</h2>
            <h1>Atmosync</h1>
            <p>Monitor air quality in real-time and stay informed about the environment around you.</p>
            <div className="auth-left-features">
              <span>✓ Real-time AQI</span>
              <span>✓ Weather Data</span>
              <span>✓ ML Predictions</span>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="auth-right">
          <form className="auth-form" onSubmit={handleSubmit}>
            <h2>Sign In</h2>
            <p className="auth-subtitle">Enter your credentials to continue</p>

            {error && <div className="toast-error">{error}</div>}

            <div className="form-group">
              <label>User ID</label>
              <input
                type="text"
                placeholder="Enter your User ID"
                value={form.userId}
                onChange={(e) => setForm({ ...form, userId: e.target.value })}
                autoComplete="username"
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-password">
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  autoComplete="current-password"
                />
                <button type="button" className="toggle-pass" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? <span className="spinner-sm"></span> : 'Sign In'}
            </button>

            <p className="auth-switch">
              Don't have an account? <Link to="/register">Create one</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}