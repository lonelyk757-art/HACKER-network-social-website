import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { User, Post as PostType } from '@/types'
import { Post } from '@/components/Post'
import { useAuth } from '@/context/AuthContext'
import { ArrowLeft, UserPlus, UserCheck, Shield, Trophy } from 'lucide-react'

export function Profile() {
  const { userId } = useParams<{ userId: string }>()
  const { user: currentUser } = useAuth()
  const navigate = useNavigate()
  const [user, setUser] = useState<User | null>(null)
  const [posts, setPosts] = useState<PostType[]>([])
  const [loading, setLoading] = useState(true)
  const [isFollowing, setIsFollowing] = useState(false)

  useEffect(() => {
    if (userId) {
      fetchProfile()
      fetchUserPosts()
    }
  }, [userId])

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) throw error
      setUser(data)

      // Check if current user is following this user
      if (currentUser && currentUser.id !== userId) {
        const { data: followData } = await supabase
          .from('follows')
          .select('*')
          .eq('follower_id', currentUser.id)
          .eq('following_id', userId)
          .single()

        setIsFollowing(!!followData)
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUserPosts = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*, user:users(*), likes(user_id)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) throw error

      const postsWithLikes = data.map((post: any) => ({
        ...post,
        is_liked: post.likes?.some((like: any) => like.user_id === currentUser?.id) || false,
        likes_count: post.likes?.length || 0,
      }))

      setPosts(postsWithLikes)
    } catch (error) {
      console.error('Error fetching posts:', error)
    }
  }

  const handleFollow = async () => {
    if (!currentUser || !user) return

    try {
      if (isFollowing) {
        // Unfollow
        const { error } = await supabase
          .from('follows')
          .delete()
          .eq('follower_id', currentUser.id)
          .eq('following_id', userId)

        if (error) throw error
        setIsFollowing(false)

        // Update follower count
        const { error: updateError } = await supabase
          .from('users')
          .update({ followers_count: Math.max(0, user.followers_count - 1) })
          .eq('id', userId)

        if (updateError) throw updateError
      } else {
        // Follow
        const { error } = await supabase
          .from('follows')
          .insert({
            follower_id: currentUser.id,
            following_id: userId,
          })

        if (error) throw error
        setIsFollowing(true)

        // Update follower count
        const { error: updateError } = await supabase
          .from('users')
          .update({ followers_count: user.followers_count + 1 })
          .eq('id', userId)

        if (updateError) throw updateError
      }

      fetchProfile()
    } catch (error) {
      console.error('Follow error:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-hacker-darker via-hacker-dark to-hacker-darker flex items-center justify-center">
        <p className="text-hacker-green">Loading profile...</p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-hacker-darker via-hacker-dark to-hacker-darker flex items-center justify-center">
        <div className="text-center">
          <p className="text-hacker-red mb-4">User not found</p>
          <button onClick={() => navigate('/feed')} className="btn-primary">
            Back to Feed
          </button>
        </div>
      </div>
    )
  }

  const creditCalculation = Math.floor(user.followers_count / 100) * 200

  return (
    <div className="min-h-screen bg-gradient-to-br from-hacker-darker via-hacker-dark to-hacker-darker">
      {/* Header */}
      <header className="border-b-2 border-hacker-green bg-hacker-dark/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/feed')}
            className="btn-secondary p-2"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-2xl font-bold text-hacker-green">Profile</h1>
        </div>
      </header>

      {/* Profile Header */}
      <main className="max-w-2xl mx-auto px-4 py-6">
        <div className="card border-hacker-cyan mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-hacker-green rounded-full flex items-center justify-center text-hacker-darker font-bold text-2xl">
                {user.username?.charAt(0).toUpperCase()}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-bold text-hacker-green">{user.username}</h2>
                  {user.is_verified && (
                    <Shield className="w-6 h-6 text-hacker-cyan" fill="currentColor" />
                  )}
                </div>
                <p className="text-hacker-cyan text-sm">{user.email}</p>
              </div>
            </div>

            {currentUser && currentUser.id !== user.id && (
              <button
                onClick={handleFollow}
                className={isFollowing ? 'btn-secondary' : 'btn-primary'}
              >
                {isFollowing ? (
                  <>
                    <UserCheck className="w-4 h-4 inline mr-2" />
                    Following
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 inline mr-2" />
                    Follow
                  </>
                )}
              </button>
            )}
          </div>

          {user.bio && (
            <p className="text-hacker-green mb-4">{user.bio}</p>
          )}

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-hacker-green">
            <div className="text-center">
              <p className="text-2xl font-bold text-hacker-cyan">{user.followers_count}</p>
              <p className="text-xs text-hacker-green">Followers</p>
            </div>

            <div className="text-center">
              <p className="text-2xl font-bold text-hacker-cyan">{user.following_count}</p>
              <p className="text-xs text-hacker-green">Following</p>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center gap-1">
                <Trophy className="w-5 h-5 text-hacker-green" />
                <p className="text-2xl font-bold text-hacker-green">{creditCalculation}</p>
              </div>
              <p className="text-xs text-hacker-green">Credits</p>
            </div>
          </div>
        </div>

        {/* Posts */}
        <div>
          <h3 className="text-xl font-bold text-hacker-green mb-4">Posts ({posts.length})</h3>

          {posts.length === 0 ? (
            <div className="card text-center py-8 border-hacker-cyan">
              <p className="text-hacker-cyan">No posts yet</p>
            </div>
          ) : (
            posts.map((post) => (
              <Post
                key={post.id}
                post={post}
                onLike={fetchUserPosts}
              />
            ))
          )}
        </div>
      </main>
    </div>
  )
}
