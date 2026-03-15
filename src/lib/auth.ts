import { auth, currentUser } from '@clerk/nextjs/server'
import { neon } from '@neondatabase/serverless'

const sql = neon(process.env.DATABASE_URL!)

// ── Get current user + DB profile (server-side) ──
export async function getCurrentUser() {
  try {
    const { userId } = await auth()
    if (!userId) return null

    const rows = await sql`
      SELECT * FROM profiles WHERE id = ${userId}
    `
    const profile = rows[0] || null
    return { userId, profile }
  } catch {
    return null
  }
}

// ── Get Clerk user object (server-side) ──
export async function getClerkUser() {
  try {
    return await currentUser()
  } catch {
    return null
  }
}

// ── Get userId only (server-side) ──
export async function getUserId(): Promise<string | null> {
  try {
    const { userId } = await auth()
    return userId
  } catch {
    return null
  }
}

// ── Ensure profile exists for user (call after OAuth) ──
export async function ensureProfile(clerkUserId: string) {
  try {
    const user = await currentUser()
    if (!user) return null

    const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ')
    const email    = user.emailAddresses?.[0]?.emailAddress || ''
    const username = user.username || email.split('@')[0] + '_' + clerkUserId.slice(-4)

    const rows = await sql`
      INSERT INTO profiles (id, full_name, username, email, avatar_url)
      VALUES (
        ${clerkUserId},
        ${fullName},
        ${username},
        ${email},
        ${user.imageUrl || ''}
      )
      ON CONFLICT (id) DO UPDATE SET
        full_name  = EXCLUDED.full_name,
        avatar_url = EXCLUDED.avatar_url,
        updated_at = NOW()
      RETURNING *
    `
    return rows[0] || null
  } catch (err) {
    console.error('ensureProfile error:', err)
    return null
  }
}
