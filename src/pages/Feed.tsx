import React, { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'
import { Post as PostType } from '@/types'
import { CreatePost } from '@/components/CreatePost'
import { Post } from '@/components/Post'
import { useNavigate } from 'react-router-dom'
import { LogOut, User, BarChart3 } from 'lucide-react'

export function Feed() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [posts, setPosts] = useState<PostType[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }

    fetchPosts()
    const subscription = supabase
      .channel('posts')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => {
        fetchPosts()
      })
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [user, navigate])

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*, user:users(*), likes(user_id)')
        .order('created_at', { ascending: false })

      if (error) throw error

      const postsWithLikes = data.map((post: any) => ({
        ...post,
        is_liked: post.likes?.some((like: any) => like.user_id === user?.id) || false,
        likes_count: post.likes?.length || 0,
      }))

      setPosts(postsWithLikes)
    } catch (error) {
      console.error('Error fetching posts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await signOut()
      navigate('/login')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const handlePostDeleted = (postId: string) => {
    setPosts(posts.filter(p => p.id !== postId))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-hacker-darker via-hacker-dark to-hacker-darker">
      {/* Header */}
      <header className="border-b-2 border-hacker-green bg-hacker-dark/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-hacker-green neon-glow">
            HACKER NETWORK
          </h1>

          <nav className="flex items-center gap-4">
            <button
              onClick={() => navigate('/leaderboard')}
              className="flex items-center gap-2 btn-secondary text-sm"
            >
              <BarChart3 className="w-4 h-4" />
              Leaderboard
            </button>

            <button
              onClick={() => navigate(`/profile/${user?.id}`)}
              className="flex items-center gap-2 btn-secondary text-sm"
            >
              <User className="w-4 h-4" />
              Profile
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 btn-danger text-sm"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Create Post */}
        <CreatePost onPostCreated={fetchPosts} />

        {/* Posts Feed */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin">
              <div className="w-8 h-8 border-4 border-hacker-green border-t-hacker-cyan rounded-full"></div>
            </div>
            <p className="text-hacker-green mt-4">Loading posts...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="card text-center py-12 border-hacker-cyan">
            <p className="text-hacker-cyan mb-4">No posts yet. Be the first to post!</p>
          </div>
        ) : (
          <div>
            {posts.map((post) => (
              <Post
                key={post.id}
                post={post}
                onDelete={handlePostDeleted}
                onLike={fetchPosts}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
