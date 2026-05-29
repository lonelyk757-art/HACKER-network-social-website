import React, { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { User } from '@/types'
import { Shield, Lock, LogOut, Trash2, Award } from 'lucide-react'

export function AdminPanel() {
  const [adminPassword, setAdminPassword] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [passwordInput, setPasswordInput] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    // Check if already authenticated
    const stored = localStorage.getItem('admin_password')
    if (stored) {
      setIsAuthenticated(true)
      fetchUsers()
    }
  }, [])

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Simple password check - in production, use a more secure method
    const correctPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123'

    if (passwordInput === correctPassword) {
      localStorage.setItem('admin_password', 'true')
      setIsAuthenticated(true)
      setPasswordInput('')
      fetchUsers()
    } else {
      setError('Invalid admin password')
    }
  }

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setUsers(data || [])
    } catch (error) {
      console.error('Error fetching users:', error)
      setError('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyUser = async (userId: string, isVerified: boolean) => {
    try {
      const { error } = await supabase
        .from('users')
        .update({ is_verified: !isVerified })
        .eq('id', userId)

      if (error) throw error
      fetchUsers()
    } catch (error) {
      console.error('Error updating verification:', error)
      setError('Failed to update user')
    }
  }

  const handleAddCredits = async (userId: string) => {
    const amount = prompt('Enter credit amount to add:')
    if (!amount || isNaN(Number(amount))) return

    try {
      const user = users.find(u => u.id === userId)
      if (!user) return

      const { error } = await supabase
        .from('users')
        .update({ credits: user.credits + Number(amount) })
        .eq('id', userId)

      if (error) throw error
      fetchUsers()
    } catch (error) {
      console.error('Error adding credits:', error)
      setError('Failed to add credits')
    }
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return

    try {
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', userId)

      if (error) throw error
      fetchUsers()
    } catch (error) {
      console.error('Error deleting user:', error)
      setError('Failed to delete user')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('admin_password')
    setIsAuthenticated(false)
    setPasswordInput('')
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-hacker-darker via-hacker-dark to-hacker-darker flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <Shield className="w-16 h-16 text-hacker-red mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-hacker-red neon-glow">
              ADMIN PANEL
            </h1>
            <p className="text-hacker-cyan mt-2">Restricted Access</p>
          </div>

          <div className="card border-hacker-red">
            <form onSubmit={handleAdminLogin}>
              <div className="mb-4">
                <label className="block text-hacker-red font-bold mb-2">
                  <Lock className="w-4 h-4 inline mr-2" />
                  Admin Password
                </label>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full"
                  autoFocus
                />
              </div>

              {error && (
                <div className="mb-4 p-3 bg-hacker-red text-white rounded border-2 border-hacker-red text-sm">
                  {error}
                </div>
              )}

              <button type="submit" className="w-full btn-primary">
                Access Admin Panel
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-hacker-darker via-hacker-dark to-hacker-darker">
      {/* Header */}
      <header className="border-b-2 border-hacker-red bg-hacker-dark/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-hacker-red" />
            <h1 className="text-2xl font-bold text-hacker-red">ADMIN PANEL</h1>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 btn-danger"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {error && (
          <div className="mb-4 p-4 bg-hacker-red text-white rounded border-2 border-hacker-red">
            {error}
          </div>
        )}

        <div className="mb-6">
          <h2 className="text-2xl font-bold text-hacker-green mb-4">User Management</h2>
          <p className="text-hacker-cyan mb-4">Total Users: {users.length}</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-hacker-green">Loading users...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b-2 border-hacker-green">
                  <th className="text-left p-3 text-hacker-green font-bold">Username</th>
                  <th className="text-left p-3 text-hacker-green font-bold">Email</th>
                  <th className="text-left p-3 text-hacker-green font-bold">Credits</th>
                  <th className="text-left p-3 text-hacker-green font-bold">Followers</th>
                  <th className="text-left p-3 text-hacker-green font-bold">Verified</th>
                  <th className="text-left p-3 text-hacker-green font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-hacker-green hover:bg-hacker-dark/50 transition-colors">
                    <td className="p-3 text-hacker-green">{user.username}</td>
                    <td className="p-3 text-hacker-green text-sm">{user.email}</td>
                    <td className="p-3 text-hacker-cyan font-bold">{user.credits}</td>
                    <td className="p-3 text-hacker-green">{user.followers_count}</td>
                    <td className="p-3">
                      {user.is_verified ? (
                        <span className="verified-badge">✓ Verified</span>
                      ) : (
                        <span className="text-hacker-red text-sm">Not Verified</span>
                      )}
                    </td>
                    <td className="p-3 flex gap-2">
                      <button
                        onClick={() => handleVerifyUser(user.id, user.is_verified)}
                        className="flex items-center gap-1 btn-secondary text-xs p-2"
                        title={user.is_verified ? 'Revoke verification' : 'Verify user'}
                      >
                        <Award className="w-3 h-3" />
                        {user.is_verified ? 'Revoke' : 'Verify'}
                      </button>

                      <button
                        onClick={() => handleAddCredits(user.id)}
                        className="flex items-center gap-1 btn-secondary text-xs p-2"
                        title="Add credits"
                      >
                        +Credits
                      </button>

                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="btn-danger text-xs p-2"
                        title="Delete user"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
