import Link from 'next/link'
import { FiSearch } from 'react-icons/fi'

export default function NotFound() {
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
                background: 'rgba(255,215,0,0.1)',
                padding: '24px',
                borderRadius: '50%',
                marginBottom: '24px'
            }}>
                <FiSearch size={64} color="#FFD700" />
            </div>
            <h2 style={{ fontSize: '48px', fontWeight: '800', marginBottom: '16px' }}>404</h2>
            <h3 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '16px', color: '#FFFFFF' }}>Page Not Found</h3>
            <p style={{ color: '#B3B3B3', marginBottom: '32px', maxWidth: '400px' }}>
                We couldn't find the page you were looking for. The event or profile might have been unlisted, deleted, or the URL is incorrect.
            </p>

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
    )
}
