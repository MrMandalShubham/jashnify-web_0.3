'use server'

import { neon } from '@neondatabase/serverless'

// ═══════════════════════════════════════
// EVENT JOINS
// ═══════════════════════════════════════

// ── Join an event ──
export async function joinEvent(eventId: string, userId: string) {
  const sql = neon(process.env.DATABASE_URL!)
  try {
    await sql`
      INSERT INTO event_joins (event_id, user_id, status)
      VALUES (${eventId}, ${userId}, 'going')
      ON CONFLICT (event_id, user_id) DO NOTHING
    `
    return { error: null }
  } catch (err) {
    console.error('joinEvent error:', err)
    return { error: 'Failed to join event' }
  }
}

// ── Leave an event ──
export async function leaveEvent(eventId: string, userId: string) {
  const sql = neon(process.env.DATABASE_URL!)
  try {
    await sql`
      DELETE FROM event_joins
      WHERE event_id = ${eventId} AND user_id = ${userId}
    `
    return { error: null }
  } catch (err) {
    console.error('leaveEvent error:', err)
    return { error: 'Failed to leave event' }
  }
}

// ── Check if user joined ──
export async function checkJoined(
  eventId: string,
  userId: string
): Promise<boolean> {
  const sql = neon(process.env.DATABASE_URL!)
  try {
    const rows = await sql`
      SELECT id FROM event_joins
      WHERE event_id = ${eventId} AND user_id = ${userId}
    `
    return rows.length > 0
  } catch {
    return false
  }
}

// ── Get all attendees for an event ──
export async function getEventAttendees(eventId: string) {
  const sql = neon(process.env.DATABASE_URL!)
  try {
    return await sql`
      SELECT
        ej.*,
        p.full_name,
        p.username,
        p.avatar_url,
        p.is_verified
      FROM event_joins ej
      LEFT JOIN profiles p ON p.id = ej.user_id
      WHERE ej.event_id = ${eventId}
      ORDER BY ej.joined_at ASC
    `
  } catch (err) {
    console.error('getEventAttendees error:', err)
    return []
  }
}

// ── Get all events a user joined ──
export async function getUserJoinedEvents(userId: string) {
  const sql = neon(process.env.DATABASE_URL!)
  try {
    return await sql`
      SELECT
        ej.*,
        e.*,
        p.full_name,
        p.username,
        p.avatar_url,
        p.is_verified
      FROM event_joins ej
      JOIN   events   e ON e.id = ej.event_id
      LEFT JOIN profiles p ON p.id = e.host_id
      WHERE ej.user_id = ${userId}
      ORDER BY ej.joined_at DESC
    `
  } catch (err) {
    console.error('getUserJoinedEvents error:', err)
    return []
  }
}

// ── Get join count for an event ──
export async function getJoinCount(eventId: string): Promise<number> {
  const sql = neon(process.env.DATABASE_URL!)
  try {
    const rows = await sql`
      SELECT COUNT(*) AS count
      FROM event_joins
      WHERE event_id = ${eventId}
    `
    return Number(rows[0]?.count) || 0
  } catch {
    return 0
  }
}

// ═══════════════════════════════════════
// SAVED EVENTS
// ═══════════════════════════════════════

// ── Save an event ──
export async function saveEvent(eventId: string, userId: string) {
  const sql = neon(process.env.DATABASE_URL!)
  try {
    await sql`
      INSERT INTO saved_events (event_id, user_id)
      VALUES (${eventId}, ${userId})
      ON CONFLICT (user_id, event_id) DO NOTHING
    `
    return { error: null }
  } catch (err) {
    console.error('saveEvent error:', err)
    return { error: 'Failed to save event' }
  }
}

// ── Unsave an event ──
export async function unsaveEvent(eventId: string, userId: string) {
  const sql = neon(process.env.DATABASE_URL!)
  try {
    await sql`
      DELETE FROM saved_events
      WHERE event_id = ${eventId} AND user_id = ${userId}
    `
    return { error: null }
  } catch (err) {
    console.error('unsaveEvent error:', err)
    return { error: 'Failed to unsave event' }
  }
}

// ── Check if event is saved ──
export async function checkSaved(
  eventId: string,
  userId: string
): Promise<boolean> {
  const sql = neon(process.env.DATABASE_URL!)
  try {
    const rows = await sql`
      SELECT id FROM saved_events
      WHERE event_id = ${eventId} AND user_id = ${userId}
    `
    return rows.length > 0
  } catch {
    return false
  }
}

// ── Get all saved events for a user ──
export async function getSavedEvents(userId: string) {
  const sql = neon(process.env.DATABASE_URL!)
  try {
    return await sql`
      SELECT
        se.*,
        e.*,
        p.full_name,
        p.username,
        p.avatar_url,
        p.is_verified
      FROM saved_events se
      JOIN   events   e ON e.id = se.event_id
      LEFT JOIN profiles p ON p.id = e.host_id
      WHERE se.user_id = ${userId}
      ORDER BY se.saved_at DESC
    `
  } catch (err) {
    console.error('getSavedEvents error:', err)
    return []
  }
}

// ── Toggle save / unsave ──
export async function toggleSaveEvent(
  eventId: string,
  userId: string,
  isSaved: boolean
) {
  if (isSaved) return await unsaveEvent(eventId, userId)
  return await saveEvent(eventId, userId)
}

// ═══════════════════════════════════════
// FOLLOWS
// ═══════════════════════════════════════

// ── Follow a user ──
export async function followUser(
  followerId: string,
  targetId: string
) {
  const sql = neon(process.env.DATABASE_URL!)
  try {
    await sql`
      INSERT INTO follows (follower_id, following_id)
      VALUES (${followerId}, ${targetId})
      ON CONFLICT DO NOTHING
    `
    return { error: null }
  } catch (err) {
    console.error('followUser error:', err)
    return { error: 'Failed to follow user' }
  }
}

// ── Unfollow a user ──
export async function unfollowUser(
  followerId: string,
  targetId: string
) {
  const sql = neon(process.env.DATABASE_URL!)
  try {
    await sql`
      DELETE FROM follows
      WHERE follower_id = ${followerId}
        AND following_id = ${targetId}
    `
    return { error: null }
  } catch (err) {
    console.error('unfollowUser error:', err)
    return { error: 'Failed to unfollow user' }
  }
}

// ── Check if following ──
export async function checkFollowing(
  followerId: string,
  targetId: string
): Promise<boolean> {
  const sql = neon(process.env.DATABASE_URL!)
  try {
    const rows = await sql`
      SELECT id FROM follows
      WHERE follower_id  = ${followerId}
        AND following_id = ${targetId}
    `
    return rows.length > 0
  } catch {
    return false
  }
}

// ── Get followers of a user ──
export async function getFollowers(userId: string) {
  const sql = neon(process.env.DATABASE_URL!)
  try {
    return await sql`
      SELECT f.*, p.full_name, p.username, p.avatar_url, p.is_verified
      FROM follows f
      LEFT JOIN profiles p ON p.id = f.follower_id
      WHERE f.following_id = ${userId}
      ORDER BY f.created_at DESC
    `
  } catch (err) {
    console.error('getFollowers error:', err)
    return []
  }
}

// ── Get following of a user ──
export async function getFollowing(userId: string) {
  const sql = neon(process.env.DATABASE_URL!)
  try {
    return await sql`
      SELECT f.*, p.full_name, p.username, p.avatar_url, p.is_verified
      FROM follows f
      LEFT JOIN profiles p ON p.id = f.following_id
      WHERE f.follower_id = ${userId}
      ORDER BY f.created_at DESC
    `
  } catch (err) {
    console.error('getFollowing error:', err)
    return []
  }
}
