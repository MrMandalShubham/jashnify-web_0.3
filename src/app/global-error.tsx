'use client'

import { useEffect } from 'react'
import { FiAlertTriangle } from 'react-icons/fi'

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        console.error('Global caught error:', error)
    }, [error])

    return (
        <html lang="en">
            <body style={{ margin: 0, padding: 0, background: '#0a0a0a', color: '#FFFFFF', fontFamily: 'Poppins, sans-serif' }}>
                <div style={{
                    minHeight: '100vh',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    padding: '24px'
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
                        We encountered an unexpected error. Please try again. If the issue persists, contact support.
                    </p>
                    <button
                        onClick={() => reset()}
                        style={{
                            background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                            color: '#000',
                            border: 'none',
                            borderRadius: '100px',
                            padding: '12px 32px',
                            fontSize: '16px',
                            fontWeight: '700',
                            cursor: 'pointer',
                        }}
                    >
                        Try again
                    </button>
                </div>
            </body>
        </html>
    )
}
