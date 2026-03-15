'use server'

import { neon } from '@neondatabase/serverless'

const sql = neon(process.env.DATABASE_URL!)

// ── Get top-level comments for event ──
export async function getEventComments(eventId: string) {
  return await sql`
    SELECT
      c.*,
      p.full_name,
      p.username,
      p.avatar_url,
      p.is_verified,
      (
        SELECT COUNT(*) FROM comments r
        WHERE r.parent_id = c.id
      ) AS reply_count
    FROM comments c
    LEFT JOIN profiles p ON p.id = c.user_id
    WHERE c.event_id = ${eventId}
      AND c.parent_id IS NULL
    ORDER BY c.created_at DESC
  `
}

// ── Get replies to a comment ──
export async function getCommentReplies(parentId: string) {
  return await sql`
    SELECT c.*, p.full_name, p.username, p.avatar_url, p.is_verified
    FROM comments c
    LEFT JOIN profiles p ON p.id = c.user_id
    WHERE c.parent_id = ${parentId}
    ORDER BY c.created_at ASC
  `
}

// ── Add a comment ──
export async function addComment(
  eventId: string,
  userId: string,
  content: string,
  parentId?: string
) {
  try {
    const rows = await sql`
      INSERT INTO comments (event_id, user_id, content, parent_id)
      VALUES (
        ${eventId},
        ${userId},
        ${content.trim()},
        ${parentId || null}
      )
      RETURNING *
    `
    return { data: rows[0] || null, error: null }
  } catch (err) {
    console.error('addComment error:', err)
    return { data: null, error: 'Failed to add comment' }
  }
}

// ── Edit a comment ──
export async function editComment(
  commentId: string,
  userId: string,
  content: string
) {
  try {
    const rows = await sql`
      UPDATE comments
      SET content = ${content.trim()}, updated_at = NOW()
      WHERE id = ${commentId} AND user_id = ${userId}
      RETURNING *
    `
    return { data: rows[0] || null, error: null }
  } catch (err) {
    console.error('editComment error:', err)
    return { data: null, error: 'Failed to edit comment' }
  }
}

// ── Delete a comment ──
export async function deleteComment(commentId: string, userId: string) {
  try {
    await sql`
      DELETE FROM comments
      WHERE id = ${commentId} AND user_id = ${userId}
    `
    return { error: null }
  } catch (err) {
    console.error('deleteComment error:', err)
    return { error: 'Failed to delete comment' }
  }
}

// ── Like a comment ──
export async function likeComment(commentId: string) {
  try {
    await sql`
      UPDATE comments
      SET likes = likes + 1
      WHERE id = ${commentId}
    `
    return { error: null }
  } catch (err) {
    console.error('likeComment error:', err)
    return { error: 'Failed to like comment' }
  }
}

// ── Get comment count for event ──
export async function getCommentCount(eventId: string): Promise<number> {
  const rows = await sql`
    SELECT COUNT(*) as count FROM comments
    WHERE event_id = ${eventId}
  `
  return Number(rows[0]?.count) || 0
}
