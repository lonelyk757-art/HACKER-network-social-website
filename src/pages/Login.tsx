import React, { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useNavigate, Link } from 'react-router-dom'
import { Lock, Mail } from 'lucide-react'

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { signIn } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await signIn(email, password)
      navigate('/feed')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-hacker-darker via-hacker-dark to-hacker-darker flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-hacker-green neon-glow mb-2">
            HACKER NETWORK
          </h1>
          <p className="text-hacker-cyan">Enter the matrix</p>
        </div>

        {/* Login Card */}
        <div className="card border-hacker-cyan">
          <form onSubmit={handleSubmit}>
            {/* Email Input */}
            <div className="mb-4">
              <label className="block text-hacker-green font-bold mb-2">
                <Mail className="w-4 h-4 inline mr-2" />
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                disabled={loading}
                className="w-full"
              />
            </div>

            {/* Password Input */}
            <div className="mb-6">
              <label className="block text-hacker-green font-bold mb-2">
                <Lock className="w-4 h-4 inline mr-2" />
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                disabled={loading}
                className="w-full"
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-4 p-3 bg-hacker-red text-white rounded border-2 border-hacker-red">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary mb-4"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>

            {/* Sign Up Link */}
            <p className="text-center text-hacker-green">
              Don't have an account?{' '}
              <Link to="/register" className="text-hacker-cyan hover:text-hacker-green transition-colors">
                Sign up
              </Link>
            </p>
          </form>
        </div>

        {/* Admin Login */}
        <div className="mt-6 text-center">
          <Link
            to="/admin"
            className="text-hacker-purple hover:text-hacker-cyan transition-colors text-sm"
          >
            Admin Panel
          </Link>
        </div>
      </div>
    </div>
  )
}
