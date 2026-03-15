'use server'

import { updateProfile } from '@/lib/profile'

export async function syncLocation(userId: string, city: string) {
    try {
        await updateProfile(userId, { city })
    } catch (error) {
        console.error('Failed to sync location to profile:', error)
    }
}
