import { auth, currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { neon } from '@neondatabase/serverless'

export default async function SyncPage() {
    const { userId } = await auth()
    if (!userId) {
        redirect('/signin')
    }

    const user = await currentUser()
    if (!user) {
        redirect('/signin')
    }

    try {
        const sql = neon(process.env.DATABASE_URL!)

        // Construct base profile inputs
        const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ').trim()
        const email = user.emailAddresses?.[0]?.emailAddress || ''
        const uname = user.username || email.split('@')[0] + '_' + userId.slice(-4)
        const avatarUrl = user.imageUrl || ''

        console.log('Synchronizing New Profile Server-Side:', userId)

        // UPSERT: Create if it doesn't exist, ignore if it does.
        await sql`
      INSERT INTO profiles (id, full_name, username, email, avatar_url)
      VALUES (${userId}, ${fullName}, ${uname}, ${email}, ${avatarUrl})
      ON CONFLICT (id) DO UPDATE SET
        full_name  = EXCLUDED.full_name,
        email      = EXCLUDED.email,
        avatar_url = EXCLUDED.avatar_url,
        updated_at = NOW()
    `
    } catch (err) {
        console.error('Failed to sync new user to DB on sign-up:', err)
    }

    // Redirect cleanly to /home outside the try/catch block because 
    // Next.js redirect() works by throwing an internal error specifically!
    redirect('/home')
}
