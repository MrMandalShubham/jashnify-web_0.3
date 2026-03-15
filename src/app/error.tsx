'use client'

import { useEffect } from 'react'
import { FiAlertTriangle } from 'react-icons/fi'
import Link from 'next/link'

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        console.error('App caught error:', error)
    }, [error])

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '24px',
            background: '#0a0a0a',
            fontFamily: 'Poppins, sans-serif'
        }}>
            <div style={{
                background: 'rgba(226,33,52,0.1)',
                padding: '24px',
                borderRadius: '50%',
                marginBottom: '24px'
            }}>
                <FiAlertTriangle size={64} color="#E22134" />
            </div>
            <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '16px' }}>Something went wrong!</h2>
            <p style={{ color: '#B3B3B3', marginBottom: '32px', maxWidth: '400px' }}>
                We encountered an unexpected issue while loading this page.
            </p>

            <div style={{ display: 'flex', gap: '16px' }}>
                <button
                    onClick={() => reset()}
                    style={{
                        background: 'none',
                        color: '#FF6B00',
                        border: '1px solid #FF6B00',
                        borderRadius: '100px',
                        padding: '12px 32px',
                        fontSize: '16px',
                        fontWeight: '600',
                        cursor: 'pointer',
                    }}
                >
                    Try again
                </button>
                <Link href="/home" style={{ textDecoration: 'none' }}>
                    <button style={{
                        background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                        color: '#000',
                        border: 'none',
                        borderRadius: '100px',
                        padding: '12px 32px',
                        fontSize: '16px',
                        fontWeight: '700',
                        cursor: 'pointer',
                    }}>
                        Return Home
                    </button>
                </Link>
            </div>
        </div>
    )
}
