'use client'

import { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { useUser, useClerk } from '@clerk/nextjs'
import {
  FiHome, FiSearch, FiPlusCircle,
  FiBell, FiUser, FiLogOut,
  FiMenu, FiX, FiCalendar,
} from 'react-icons/fi'
import { getProfileByUsername } from '@/lib/profile'

interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
}

const navItems: NavItem[] = [
  { label: 'Home', href: '/home', icon: <FiHome size={20} /> },
  { label: 'Search', href: '/search', icon: <FiSearch size={20} /> },
  { label: 'Events', href: '/events', icon: <FiCalendar size={20} /> },
  { label: 'Create', href: '/events/create', icon: <FiPlusCircle size={20} /> },
]

export default function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const { user, isLoaded } = useUser()
  const { signOut } = useClerk()

  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [profileOpen, setProfileOpen] = useState(false)

  // Scroll shadow
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Fetch unread notification count
  useEffect(() => {
    if (!user?.id) return
    fetch('/api/notifications/unread-count')
      .then(r => r.json())
      .then(d => setUnreadCount(d.count || 0))
      .catch(() => { })
  }, [user?.id])

  // Fetch true DB Avatar
  const [dbAvatar, setDbAvatar] = useState<string | null>(null)
  useEffect(() => {
    if (!user?.username) return
    getProfileByUsername(user.username)
      .then(p => {
        if (p?.avatar_url) setDbAvatar(p.avatar_url)
      })
      .catch(() => { })
  }, [user?.username])

  // Close menu on route change
  useEffect(() => { setMenuOpen(false); setProfileOpen(false) }, [pathname])

  async function handleSignOut() {
    await signOut()
    router.push('/signin')
  }

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + '/')

  return (
    <>
      {/* ── TOP NAVBAR ── */}
      <nav style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        height: 'calc(64px + env(safe-area-inset-top))',
        paddingTop: 'env(safe-area-inset-top)',
        background: scrolled
          ? 'rgba(10,10,10,0.97)'
          : 'rgba(10,10,10,0.90)',
        backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${scrolled ? '#2a2a2a' : 'transparent'}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingLeft: 'max(24px, env(safe-area-inset-left))',
        paddingRight: 'max(24px, env(safe-area-inset-right))',
        transition: 'all 0.3s',
        fontFamily: 'Poppins, sans-serif',
      }}>

        {/* Logo */}
        <Link href="/home" style={{ textDecoration: 'none' }}>
          <span style={{
            fontSize: '22px',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            Jashnify
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
        }} className="desktop-nav">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                borderRadius: '10px',
                color: isActive(item.href) ? '#FF6B00' : '#B3B3B3',
                background: isActive(item.href)
                  ? 'rgba(255,107,0,0.1)'
                  : 'transparent',
                fontSize: '13px',
                fontWeight: isActive(item.href) ? '600' : '400',
                textDecoration: 'none',
                transition: 'all 0.2s',
                border: isActive(item.href)
                  ? '1px solid rgba(255,107,0,0.2)'
                  : '1px solid transparent',
              }}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </div>

        {/* Right Side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>

          {/* Notifications Bell */}
          <Link href="/notifications" style={{ position: 'relative', textDecoration: 'none' }}>
            <button style={{
              background: isActive('/notifications')
                ? 'rgba(255,107,0,0.1)'
                : '#1a1a1a',
              border: `1px solid ${isActive('/notifications')
                ? 'rgba(255,107,0,0.3)'
                : '#2a2a2a'}`,
              borderRadius: '10px',
              padding: '8px',
              color: isActive('/notifications') ? '#FF6B00' : '#B3B3B3',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s',
            }}>
              <FiBell size={18} />
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-4px',
                  background: '#FF6B00',
                  color: '#000',
                  fontSize: '10px',
                  fontWeight: '700',
                  borderRadius: '50%',
                  width: '18px',
                  height: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid #0a0a0a',
                }}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          </Link>

          {/* Profile Avatar / Dropdown */}
          {isLoaded && user ? (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                style={{
                  background: '#1a1a1a',
                  border: '1px solid #2a2a2a',
                  borderRadius: '10px',
                  padding: '4px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  transition: 'border-color 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#FF6B00'}
                onMouseLeave={e => e.currentTarget.style.borderColor = '#2a2a2a'}
              >
                {/* Avatar Only */}
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  position: 'relative',
                  background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '13px',
                  fontWeight: '700',
                  color: '#000',
                  flexShrink: 0,
                }}>
                  {dbAvatar || user.imageUrl ? (
                    <Image
                      src={dbAvatar || user.imageUrl}
                      alt={user.fullName || 'User'}
                      fill
                      sizes="32px"
                      style={{ objectFit: 'cover' }}
                    />
                  ) : (
                    (user.fullName?.[0] || user.username?.[0] || 'U').toUpperCase()
                  )}
                </div>
              </button>

              {/* Dropdown Menu */}
              {profileOpen && (
                <div style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  right: 0,
                  background: '#1a1a1a',
                  border: '1px solid #2a2a2a',
                  borderRadius: '14px',
                  padding: '8px',
                  minWidth: '180px',
                  zIndex: 200,
                  boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
                }}>
                  {[
                    { label: 'My Profile', href: '/profile', icon: <FiUser size={14} /> },
                    { label: 'My Events', href: '/events/my', icon: <FiCalendar size={14} /> },
                    { label: 'Notifications', href: '/notifications', icon: <FiBell size={14} /> },
                  ].map(item => (
                    <Link
                      key={item.href}
                      href={item.href}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        color: '#B3B3B3',
                        fontSize: '13px',
                        fontWeight: '500',
                        textDecoration: 'none',
                        transition: 'all 0.15s',
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.background = 'rgba(255,107,0,0.1)'
                        e.currentTarget.style.color = '#FF6B00'
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.background = 'transparent'
                        e.currentTarget.style.color = '#B3B3B3'
                      }}
                    >
                      {item.icon}
                      {item.label}
                    </Link>
                  ))}

                  <div style={{ height: '1px', background: '#2a2a2a', margin: '6px 0' }} />

                  <button
                    onClick={handleSignOut}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      color: '#E22134',
                      fontSize: '13px',
                      fontWeight: '500',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      width: '100%',
                      textAlign: 'left',
                      fontFamily: 'Poppins, sans-serif',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(226,33,52,0.1)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <FiLogOut size={14} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/signin" style={{
              padding: '8px 16px',
              background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
              borderRadius: '10px',
              color: '#000',
              fontSize: '13px',
              fontWeight: '700',
              textDecoration: 'none',
            }}>
              Sign In
            </Link>
          )}

          {/* (Mobile Menu Toggle removed as per request) */}
        </div>
      </nav>

      {/* ── MOBILE DRAWER ── */}
      {menuOpen && (
        <div style={{
          position: 'fixed',
          top: '64px',
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(10,10,10,0.98)',
          zIndex: 99,
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          fontFamily: 'Poppins, sans-serif',
        }}>
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '14px 16px',
                borderRadius: '12px',
                color: isActive(item.href) ? '#FF6B00' : '#B3B3B3',
                background: isActive(item.href)
                  ? 'rgba(255,107,0,0.1)'
                  : '#1a1a1a',
                border: `1px solid ${isActive(item.href)
                  ? 'rgba(255,107,0,0.2)'
                  : '#2a2a2a'}`,
                fontSize: '15px',
                fontWeight: '600',
                textDecoration: 'none',
              }}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}

          <div style={{ height: '1px', background: '#2a2a2a', margin: '8px 0' }} />

          <button
            onClick={handleSignOut}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '14px 16px',
              borderRadius: '12px',
              color: '#E22134',
              background: 'rgba(226,33,52,0.1)',
              border: '1px solid rgba(226,33,52,0.2)',
              fontSize: '15px',
              fontWeight: '600',
              cursor: 'pointer',
              width: '100%',
              textAlign: 'left',
              fontFamily: 'Poppins, sans-serif',
            }}
          >
            <FiLogOut size={20} />
            Sign Out
          </button>
        </div>
      )}

      {/* ── RESPONSIVE CSS ── */}
      <style>{`
        @media (max-width: 768px) {
          .desktop-nav       { display: none !important; }
          .mobile-menu-btn   { display: flex !important; }
        }
        @media (min-width: 769px) {
          .mobile-menu-btn   { display: none !important; }
        }
      `}</style>
    </>
  )
}
