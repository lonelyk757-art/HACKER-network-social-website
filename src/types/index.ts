export interface User {
  id: string
  email: string
  username: string
  bio?: string
  avatar_url?: string
  is_verified: boolean
  credits: number
  followers_count: number
  following_count: number
  created_at: string
}

export interface Post {
  id: string
  user_id: string
  content: string
  image_url?: string
  likes_count: number
  created_at: string
  user?: User
  is_liked?: boolean
}

export interface Follow {
  id: string
  follower_id: string
  following_id: string
  created_at: string
}

export interface Like {
  id: string
  user_id: string
  post_id: string
  created_at: string
}

export interface AdminLog {
  id: string
  admin_id: string
  action: string
  target_user_id?: string
  target_post_id?: string
  details?: string
  created_at: string
}
