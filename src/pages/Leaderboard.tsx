import React, { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { User } from '@/types'
import { useNavigate } from 'react-router-dom'
import { Trophy, ArrowLeft, Shield } from 'lucide-react'

export function Leaderboard() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetchLeaderboard()
  }, [])

  const fetchLeaderboard = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('credits', { ascending: false })
        .limit(50)

      if (error) throw error
      setUsers(data || [])
    } catch (error) {
      console.error('Error fetching leaderboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const getMedalEmoji = (position: number) => {
    if (position === 1) return '🥇'
    if (position === 2) return '🥈'
    if (position === 3) return '🥉'
    return `#${position}`
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-hacker-darker via-hacker-dark to-hacker-darker">
      {/* Header */}
      <header className="border-b-2 border-hacker-cyan bg-hacker-dark/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-hacker-cyan" />
            <h1 className="text-2xl font-bold text-hacker-cyan neon-glow-cyan">
              LEADERBOARD
            </h1>
          </div>

          <button
            onClick={() => navigate('/feed')}
            className="flex items-center gap-2 btn-secondary"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-hacker-green mb-2">Top Hackers by Credits</h2>
          <p className="text-hacker-cyan text-sm">
            Earn 200 credits for every 100 followers. Verified users get bonus credits!
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin">
              <div className="w-8 h-8 border-4 border-hacker-cyan border-t-hacker-green rounded-full"></div>
            </div>
            <p className="text-hacker-cyan mt-4">Loading leaderboard...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="card text-center py-12 border-hacker-cyan">
            <p className="text-hacker-cyan">No users yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {users.map((user, index) => (
              <div
                key={user.id}
                className="card border-hacker-cyan hover:border-hacker-green transition-all cursor-pointer"
                onClick={() => navigate(`/profile/${user.id}`)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    {/* Rank */}
                    <div className="text-2xl font-bold text-hacker-cyan w-12 text-center">
                      {getMedalEmoji(index + 1)}
                    </div>

                    {/* User Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-hacker-green">{user.username}</span>
                        {user.is_verified && (
                          <Shield className="w-4 h-4 text-hacker-cyan" fill="currentColor" />
                        )}
                      </div>
                      <p className="text-xs text-hacker-green opacity-50">
                        {user.followers_count} followers
                      </p>
                    </div>
                  </div>

                  {/* Credits */}
                  <div className="text-right">
                    <div className="text-2xl font-bold text-hacker-green neon-glow">
                      {user.credits}
                    </div>
                    <p className="text-xs text-hacker-cyan">credits</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Credit System Info */}
        <div className="mt-12 card border-hacker-purple">
          <h3 className="text-lg font-bold text-hacker-purple mb-4">Credit System</h3>
          <div className="space-y-2 text-hacker-green text-sm">
            <p>• Earn <span className="text-hacker-cyan font-bold">200 credits</span> for every 100 followers</p>
            <p>• Verified users get <span className="text-hacker-cyan font-bold">bonus credits</span></p>
            <p>• Credits are calculated automatically based on your follower count</p>
            <p>• Climb the leaderboard and become a top hacker!</p>
          </div>
        </div>
      </main>
    </div>
  )
}
