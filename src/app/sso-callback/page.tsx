'use client'

import { useEffect } from 'react'
import { useClerk } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

export default function SSOCallbackPage() {
  const { handleRedirectCallback } = useClerk()
  const router = useRouter()

  useEffect(() => {
    handleRedirectCallback({
      afterSignInUrl: '/home',
      afterSignUpUrl: '/sync',
    }).catch(() => {
      router.push('/signin')
    })
  }, [handleRedirectCallback, router])

  return (
    <div style={{
      minHeight: '100vh', background: '#0a0a0a',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      fontFamily: 'Poppins, sans-serif', gap: '16px',
    }}>
      <div style={{
        width: '44px', height: '44px',
        border: '3px solid #2a2a2a', borderTopColor: '#FF6B00',
        borderRadius: '50%', animation: 'spin 0.7s linear infinite',
      }} />
      <p style={{ color: '#727272', fontSize: '14px', margin: 0 }}>
        Signing you in...
      </p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
