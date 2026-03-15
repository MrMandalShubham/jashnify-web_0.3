'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FiHome, FiSearch, FiCalendar, FiPlusCircle, FiUser } from 'react-icons/fi'

export default function MobileBottomNav() {
    const pathname = usePathname()

    const navItems = [
        { label: 'Home', href: '/home', icon: <FiHome size={20} /> },
        { label: 'Search', href: '/search', icon: <FiSearch size={20} /> },
        { label: 'Events', href: '/events', icon: <FiCalendar size={20} /> },
        { label: 'Create', href: '/events/create', icon: <FiPlusCircle size={20} /> },
        { label: 'Profile', href: '/profile', icon: <FiUser size={20} /> },
    ]

    const isActive = (href: string) =>
        pathname === href || (pathname.startsWith(href + '/') && href !== '/home')

    return (
        <>
            <div className="mobile-bottom-nav" style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                zIndex: 100,
                background: 'rgba(10, 10, 10, 0.85)',
                backdropFilter: 'blur(20px)',
                borderTop: '1px solid #2a2a2a',
                display: 'none',
                alignItems: 'center',
                justifyContent: 'space-around',
                padding: '8px 0 calc(8px + env(safe-area-inset-bottom))',
                fontFamily: 'Poppins, sans-serif',
            }}>
                {navItems.map(item => (
                    <Link
                        key={item.href}
                        href={item.href}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            flex: 1,
                            gap: '4px',
                            color: isActive(item.href) ? '#FF6B00' : '#888',
                            textDecoration: 'none',
                            fontSize: '11px',
                            fontWeight: '600',
                            padding: '8px 0',
                            transition: 'all 0.2s',
                        }}
                    >
                        <span style={{ 
                            transform: isActive(item.href) ? 'translateY(-2px)' : 'none',
                            transition: 'transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
                        }}>
                            {item.icon}
                        </span>
                        {item.label}
                    </Link>
                ))}
            </div>
            <style>{`
        @media (max-width: 768px) {
          .mobile-bottom-nav { display: flex !important; }
        }
        @media (min-width: 769px) {
          .mobile-bottom-nav { display: none !important; }
        }
      `}</style>
        </>
    )
}
