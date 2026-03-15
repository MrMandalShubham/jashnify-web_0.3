'use server'

import { neon } from '@neondatabase/serverless'

const sql = neon(process.env.DATABASE_URL!)

export async function getProfile(userId: string) {
  const rows = await sql`SELECT * FROM profiles WHERE id = ${userId}`
  return rows[0] || null
}

export async function getProfileByUsername(username: string) {
  const rows = await sql`SELECT * FROM profiles WHERE username = ${username}`
  return rows[0] || null
}

export async function updateProfile(userId: string, data: {
  full_name?: string
  username?: string
  bio?: string
  city?: string
  phone?: string
  avatar_url?: string
  interests?: string[]
}) {
  const rows = await sql`
    UPDATE profiles SET
      full_name  = COALESCE(${data.full_name ?? null}, full_name),
      username   = COALESCE(${data.username ?? null}, username),
      bio        = COALESCE(${data.bio ?? null}, bio),
      city       = COALESCE(${data.city ?? null}, city),
      phone      = COALESCE(${data.phone ?? null}, phone),
      avatar_url = COALESCE(${data.avatar_url ?? null}, avatar_url),
      updated_at = NOW()
    WHERE id = ${userId}
    RETURNING *
  `
  return rows[0] || null
}

export async function getNotifications(userId: string) {
  return await sql`
    SELECT * FROM notifications
    WHERE user_id = ${userId}
    ORDER BY created_at DESC LIMIT 50
  `
}

export async function markNotificationsRead(userId: string) {
  await sql`
    UPDATE notifications SET is_read = true
    WHERE user_id = ${userId} AND is_read = false
  `
}

export async function getUnreadCount(userId: string): Promise<number> {
  const rows = await sql`
    SELECT COUNT(*) as count FROM notifications
    WHERE user_id = ${userId} AND is_read = false
  `
  return Number(rows[0]?.count) || 0
}

export async function followUser(followerId: string, targetUserId: string) {
  // 1. Create the follow relationship
  await sql`
    INSERT INTO public.follows (follower_id, following_id)
    VALUES (${followerId}, ${targetUserId})
    ON CONFLICT DO NOTHING
  `

  // 2. Fetch follower profile for the notification
  const follower = await getProfile(followerId)
  
  // 3. Create notification for the target user
  await sql`
    INSERT INTO public.notifications (user_id, type, title, message, data)
    VALUES (
      ${targetUserId},
      'new_follower',
      '👤 New Follower!',
      ${(follower?.full_name || follower?.username || 'Someone') + ' started following you'},
      ${JSON.stringify({
        follower_id: followerId,
        username: follower?.username,
        avatar_url: follower?.avatar_url
      })}
    )
  `
}

export async function unfollowUser(followerId: string, targetUserId: string) {
  await sql`
    DELETE FROM follows
    WHERE follower_id = ${followerId} AND following_id = ${targetUserId}
  `
}

export async function checkFollowing(
  followerId: string,
  targetUserId: string
): Promise<boolean> {
  const rows = await sql`
    SELECT id FROM follows
    WHERE follower_id = ${followerId} AND following_id = ${targetUserId}
  `
  return rows.length > 0
}
