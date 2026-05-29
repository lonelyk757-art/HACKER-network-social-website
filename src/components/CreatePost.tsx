import React, { useState, useRef } from 'react'
import { useAuth } from '@/context/AuthContext'
import { supabase, uploadImage } from '@/lib/supabase'
import { Image as ImageIcon, Send, X } from 'lucide-react'

interface CreatePostProps {
  onPostCreated?: () => void
}

export function CreatePost({ onPostCreated }: CreatePostProps) {
  const { user } = useAuth()
  const [content, setContent] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size must be less than 5MB')
        return
      }

      setImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = () => {
    setImage(null)
    setImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!user) {
      alert('You must be logged in to post')
      return
    }

    if (!content.trim()) {
      alert('Post content cannot be empty')
      return
    }

    setLoading(true)
    try {
      let imageUrl: string | null = null

      // Upload image if selected
      if (image) {
        imageUrl = await uploadImage(image)
      }

      // Create post
      const { error } = await supabase
        .from('posts')
        .insert({
          user_id: user.id,
          content: content.trim(),
          image_url: imageUrl,
          likes_count: 0,
        })

      if (error) throw error

      // Reset form
      setContent('')
      removeImage()
      onPostCreated?.()
    } catch (error) {
      console.error('Post creation error:', error)
      alert('Failed to create post')
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="card mb-4 text-center">
        <p className="text-hacker-cyan">Sign in to create posts</p>
      </div>
    )
  }

  return (
    <div className="card mb-6 border-hacker-cyan">
      <form onSubmit={handleSubmit}>
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-hacker-green rounded-full flex items-center justify-center text-hacker-darker font-bold">
            {user.username?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-hacker-green">{user.username}</p>
            <p className="text-xs text-hacker-green opacity-50">{user.credits} credits</p>
          </div>
        </div>

        {/* Content Input */}
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What's on your mind, hacker?"
          className="w-full h-24 mb-4 resize-none"
          disabled={loading}
        />

        {/* Image Preview */}
        {imagePreview && (
          <div className="relative mb-4">
            <img
              src={imagePreview}
              alt="Preview"
              className="w-full rounded border-2 border-hacker-cyan max-h-64 object-cover"
            />
            <button
              type="button"
              onClick={removeImage}
              className="absolute top-2 right-2 bg-hacker-red p-2 rounded hover:bg-hacker-purple transition-all"
              disabled={loading}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="flex items-center gap-2 btn-secondary"
          >
            <ImageIcon className="w-4 h-4" />
            Add Image
          </button>

          <button
            type="submit"
            disabled={loading || !content.trim()}
            className="flex items-center gap-2 btn-primary"
          >
            <Send className="w-4 h-4" />
            {loading ? 'Posting...' : 'Post'}
          </button>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageSelect}
          className="hidden"
          disabled={loading}
        />
      </form>
    </div>
  )
}
