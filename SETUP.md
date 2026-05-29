# Hacker Network - Setup Guide

Welcome to the Hacker Network! This is a Twitter-like social platform for hackers with verified badges, a credit system, and a secure admin panel.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm/pnpm
- A Supabase account (https://supabase.com)
- A Cloudinary account (https://cloudinary.com)
- A Vercel account for deployment (https://vercel.com)

### 1. Set Up Supabase Database

1. Go to your Supabase project dashboard
2. Navigate to the **SQL Editor**
3. Create a new query and paste the contents of `supabase-schema.sql`
4. Execute the query to create all tables and policies
5. Enable Supabase Storage:
   - Go to **Storage** section
   - Create a new bucket named `posts` (make it public)
   - Create another bucket named `avatars` (make it public)

### 2. Environment Variables

Create a `.env.local` file in the project root:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
VITE_CLOUDINARY_API_KEY=your-api-key
VITE_ADMIN_PASSWORD=your-secure-admin-password
```

### 3. Install Dependencies

```bash
pnpm install
```

### 4. Run Development Server

```bash
pnpm dev
```

The app will be available at `http://localhost:5173`

## 📋 Features

### User Authentication
- **Register**: Create a new account with username, email, and password
- **Login**: Sign in with your credentials
- **Profile**: View and edit your profile, see your followers and following

### Social Features
- **Posts**: Create posts with text and images
- **Image Upload**: Upload images to Supabase Storage
- **Like Posts**: Like and unlike posts from other users
- **Follow Users**: Follow other users to see their posts
- **Follower Count**: Track your followers and following

### Credit System
- **200 Credits per 100 Followers**: Automatically calculated
- **Leaderboard**: See top users by credits
- **Verified Badge**: Admin-assigned badge showing verified users

### Admin Panel
- **Secure Login**: Protected by admin password
- **User Management**: View all users and their stats
- **Verify Users**: Assign or revoke verified badges
- **Credit Management**: Manually adjust user credits
- **Delete Users**: Remove users from the platform

## 🔐 Admin Panel Access

1. Click "Admin Panel" on the login page
2. Enter the admin password (set in `VITE_ADMIN_PASSWORD`)
3. Manage users, verify badges, and adjust credits

**Important**: Change the admin password in production!

## 📱 Pages

- `/login` - User login
- `/register` - User registration
- `/feed` - Main social feed
- `/profile/:userId` - User profile
- `/leaderboard` - Top users by credits
- `/admin` - Admin panel (password protected)

## 🚀 Deployment to Vercel

### 1. Push to GitHub

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### 2. Deploy to Vercel

1. Go to https://vercel.com
2. Click "New Project"
3. Import your GitHub repository
4. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_CLOUDINARY_CLOUD_NAME`
   - `VITE_CLOUDINARY_API_KEY`
   - `VITE_ADMIN_PASSWORD`
5. Click "Deploy"

Your app will be live at `https://your-project.vercel.app`

## 🛠️ Technology Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage + Cloudinary
- **Routing**: React Router v6
- **Icons**: Lucide React
- **Build Tool**: Vite

## 📚 API Integration

### Supabase Tables

**users**
- id, email, username, bio, avatar_url
- is_verified, credits, followers_count, following_count
- created_at, updated_at

**posts**
- id, user_id, content, image_url
- likes_count, created_at, updated_at

**follows**
- id, follower_id, following_id, created_at

**likes**
- id, user_id, post_id, created_at

**admin_logs**
- id, admin_id, action, target_user_id, target_post_id, details, created_at

## 🔒 Security Features

- Row Level Security (RLS) on all tables
- Admin password protection
- Secure image upload with Supabase Storage
- Input validation and error handling
- Environment variable protection

## 📝 Notes

- The credit system automatically calculates credits based on followers
- Verified users get a special badge displayed on their profile and posts
- All data is stored securely in Supabase
- Images are stored in Supabase Storage with public access
- The admin panel is protected by a password stored in environment variables

## 🐛 Troubleshooting

### Images not uploading?
- Check Supabase Storage bucket permissions
- Ensure the `posts` bucket is public
- Verify Cloudinary credentials

### Login not working?
- Check Supabase credentials in `.env.local`
- Ensure Supabase Auth is enabled
- Check browser console for errors

### Admin panel not accessible?
- Verify the admin password in `.env.local`
- Check localStorage for admin session
- Clear browser cache and try again

## 📞 Support

For issues or questions, check the Supabase and Vercel documentation:
- Supabase: https://supabase.com/docs
- Vercel: https://vercel.com/docs
- React: https://react.dev

---

**Happy hacking! 🎉**
