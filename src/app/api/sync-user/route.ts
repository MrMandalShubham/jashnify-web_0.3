import { auth, currentUser } from '@clerk/nextjs/server'
import { neon } from '@neondatabase/serverless'

export async function POST() {
    try {
        const { userId } = await auth()
        if (!userId) {
            return new Response('Unauthorized', { status: 401 })
        }

        const user = await currentUser()
        if (!user) {
            return new Response('User not found in Clerk', { status: 404 })
        }

        const sql = neon(process.env.DATABASE_URL!)

        const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ').trim()
        const email = user.emailAddresses?.[0]?.emailAddress || ''
        const uname = user.username || email.split('@')[0] + '_' + userId.slice(-4)
        const avatarUrl = user.imageUrl || ''

        await sql`
      INSERT INTO profiles (id, full_name, username, email, avatar_url)
      VALUES (${userId}, ${fullName}, ${uname}, ${email}, ${avatarUrl})
      ON CONFLICT (id) DO UPDATE SET
        full_name  = EXCLUDED.full_name,
        email      = EXCLUDED.email,
        avatar_url = EXCLUDED.avatar_url,
        updated_at = NOW()
    `

        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        })
    } catch (err) {
        console.error('❌ Sync error:', err)
        return new Response('Internal error', { status: 500 })
    }
}
