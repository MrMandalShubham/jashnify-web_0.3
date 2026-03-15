'use client'

import { useEffect, useRef } from 'react'
import { useUser } from '@clerk/nextjs'

export function ClientSync() {
    const { isLoaded, user } = useUser()
    const syncAttempted = useRef(false)

    useEffect(() => {
        if (isLoaded && user && !syncAttempted.current) {
            syncAttempted.current = true
            // Silently sync user to neon database 
            fetch('/api/sync-user', { method: 'POST' })
                .catch(err => console.error('Sync failed:', err))
        }
    }, [isLoaded, user])

    return null
}
