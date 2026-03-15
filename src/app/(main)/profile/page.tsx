import { auth, currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/profile'

export default async function ProfileRedirectPage() {
    const { userId } = await auth()
    if (!userId) {
        redirect('/signin')
    }

    const user = await currentUser()
    if (!user || (!user.username && !user.id)) {
        redirect('/signin')
    }

    const profile = await getProfile(userId)
    if (profile && profile.username) {
        redirect(`/profile/${profile.username}`)
    }

    // Redirect to their unique profile URL based on their Clerk username. 
    // If no username exists in DB yet, fallback to clerk username or id
    const routeParam = user.username || user.id
    redirect(`/profile/${routeParam}`)
}
