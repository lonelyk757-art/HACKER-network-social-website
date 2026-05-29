import React, { useState } from 'react'
import { Post as PostType } from '@/types'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { Heart, Trash2, Shield } from 'lucide-react'

interface PostProps {
  post: PostType
  onDelete?: (postId: string) => void
  onLike?: (postId: string) => void
}

export function Post({ post, onDelete, onLike }: PostProps) {
  const { user } = useAuth()
  const [isLiked, setIsLiked] = useState(post.is_liked || false)
  const [likesCount, setLikesCount] = useState(post.likes_count || 0)
  const [loading, setLoading] = useState(false)

  const handleLike = async () => {
    if (!user) return

    setLoading(true)
    try {
      if (isLiked) {
        // Unlike
        const { error } = await supabase
          .from('likes')
          .delete()
          .eq('user_id', user.id)
          .eq('post_id', post.id)

        if (error) throw error
        setIsLiked(false)
        setLikesCount(likesCount - 1)
      } else {
        // Like
        const { error } = await supabase
          .from('likes')
          .insert({
            user_id: user.id,
            post_id: post.id,
          })

        if (error) throw error
        setIsLiked(true)
        setLikesCount(likesCount + 1)
      }
      onLike?.(post.id)
    } catch (error) {
      console.error('Like error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!user || (user.id !== post.user_id && !user.is_verified)) return

    if (!confirm('Are you sure you want to delete this post?')) return

    setLoading(true)
    try {
      // Delete image if exists
      if (post.image_url) {
        const fileName = post.image_url.split('/').pop()
        if (fileName) {
          await supabase.storage.from('posts').remove([fileName])
        }
      }

      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', post.id)

      if (error) throw error
      onDelete?.(post.id)
    } catch (error) {
      console.error('Delete error:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="card mb-4 border-hacker-green hover:border-hacker-cyan">
      {/* Post Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-hacker-green rounded-full flex items-center justify-center text-hacker-darker font-bold">
            {post.user?.username?.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-hacker-green">{post.user?.username}</span>
              {post.user?.is_verified && (
                <Shield className="w-4 h-4 text-hacker-cyan" fill="currentColor" />
              )}
            </div>
            <span className="text-xs text-hacker-green opacity-50">{formatDate(post.created_at)}</span>
          </div>
        </div>

        {(user?.id === post.user_id || user?.is_verified) && (
          <button
            onClick={handleDelete}
            disabled={loading}
            className="btn-danger text-sm p-2"
            title="Delete post"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Post Content */}
      <p className="text-hacker-green mb-3">{post.content}</p>

      {/* Post Image */}
      {post.image_url && (
        <img
          src={post.image_url}
          alt="Post"
          className="w-full rounded border-2 border-hacker-cyan mb-3 max-h-96 object-cover"
        />
      )}

      {/* Post Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-hacker-green">
        <button
          onClick={handleLike}
          disabled={loading}
          className={`flex items-center gap-2 transition-all ${
            isLiked ? 'text-hacker-red' : 'text-hacker-green hover:text-hacker-cyan'
          }`}
        >
          <Heart
            className="w-5 h-5"
            fill={isLiked ? 'currentColor' : 'none'}
          />
          <span>{likesCount}</span>
        </button>

        <span className="text-xs text-hacker-green opacity-50">
          {post.user?.followers_count || 0} followers
        </span>
      </div>
    </div>
  )
}
