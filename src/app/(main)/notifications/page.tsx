'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  FiArrowLeft, FiBell, FiCheck, FiTrash2,
  FiCalendar, FiUsers, FiRefreshCw,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import { useUser } from '@clerk/nextjs'
import { getNotifications, markNotificationsRead } from '@/lib/profile'

// ── Notification type config ──
const typeConfig: Record<string, { icon: string; color: string; bg: string }> = {
  event_join: { icon: '🎉', color: '#FF6B00', bg: 'rgba(255,107,0,0.1)' },
  event_update: { icon: '📝', color: '#2196F3', bg: 'rgba(33,150,243,0.1)' },
  event_cancel: { icon: '❌', color: '#E22134', bg: 'rgba(226,33,52,0.1)' },
  reminder: { icon: '⏰', color: '#FFD700', bg: 'rgba(255,215,0,0.1)' },
  default: { icon: '🔔', color: '#B3B3B3', bg: 'rgba(255,255,255,0.05)' },
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins} minute${mins > 1 ? 's' : ''} ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  })
}

function groupByDate(notifications: any[]) {
  const groups: Record<string, any[]> = {}
  notifications.forEach(n => {
    const date = new Date(n.created_at)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(today.getDate() - 1)

    let key: string
    if (date.toDateString() === today.toDateString()) {
      key = 'Today'
    } else if (date.toDateString() === yesterday.toDateString()) {
      key = 'Yesterday'
    } else {
      key = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    }

    if (!groups[key]) groups[key] = []
    groups[key].push(n)
  })
  return groups
}

export default function NotificationsPage() {
  const router = useRouter()
  const { user: clerkUser } = useUser()

  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const [userId, setUserId] = useState('')

  // ── Load notifications ──
  useEffect(() => {
    if (clerkUser === null) { router.push('/signin'); return }
    if (!clerkUser) return

    const uid = clerkUser.id
    setUserId(uid)

    getNotifications(uid).then(async data => {
      setNotifications(data || [])
      setLoading(false)
      // Mark all as read
      await markNotificationsRead(uid)
    })
  }, [clerkUser, router])

  // ── Real-time subscription ──
  // Supabase real-time deprecated with Neon migration
  // Placeholder left for future WebSocket substitution
  useEffect(() => {
    if (!userId) return
  }, [userId])

  // ── Refresh ──
  async function handleRefresh() {
    setRefreshing(true)
    const data = await getNotifications(userId)
    setNotifications(data || [])
    setRefreshing(false)
    toast.success('Refreshed!')
  }

  // ── Delete single notification ──
  async function handleDelete(id: string) {
    // Database deletion logic skipped temporarily
    setNotifications(prev => prev.filter(n => n.id !== id))
    toast.success('Notification removed')
  }

  // ── Clear all ──
  async function handleClearAll() {
    // Database clear logic skipped temporarily
    setNotifications([])
    toast.success('All notifications cleared')
  }

  // ── Navigate on click ──
  function handleNotifClick(n: any) {
    if (n.data?.event_id) {
      router.push(`/events/${n.data.event_id}`)
    }
  }

  const filtered = filter === 'unread'
    ? notifications.filter(n => !n.is_read)
    : notifications

  const unreadCount = notifications.filter(n => !n.is_read).length
  const grouped = groupByDate(filtered)

  // ── LOADING ──
  if (loading) return (
    <div style={{
      minHeight: '100vh', background: '#0a0a0a',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'Poppins, sans-serif',
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: '40px', height: '40px', margin: '0 auto 16px',
          border: '3px solid #2a2a2a', borderTopColor: '#FF6B00',
          borderRadius: '50%', animation: 'spin 0.7s linear infinite',
        }} />
        <p style={{ color: '#727272', fontSize: '14px' }}>Loading notifications...</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); }}`}</style>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', fontFamily: 'Poppins, sans-serif' }}>

      {/* ── TOP BAR ── */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(10,10,10,0.97)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid #1a1a1a',
        paddingTop: 'env(safe-area-inset-top)',
        paddingLeft: 'max(16px, env(safe-area-inset-left))',
        paddingRight: 'max(16px, env(safe-area-inset-right))',
        height: 'calc(64px + env(safe-area-inset-top))',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => router.back()}
            style={{
              background: '#1a1a1a', border: '1px solid #2a2a2a',
              borderRadius: '10px', width: '36px', height: '36px',
              color: '#FFFFFF', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <FiArrowLeft size={18} />
          </button>
          <div>
            <h1 style={{ fontSize: '18px', fontWeight: '700', color: '#FFFFFF', margin: 0 }}>
              Notifications
            </h1>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            style={{
              background: '#1a1a1a', border: '1px solid #2a2a2a',
              borderRadius: '10px', width: '36px', height: '36px',
              color: '#B3B3B3', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              opacity: refreshing ? 0.6 : 1,
            }}
          >
            <FiRefreshCw
              size={14}
              style={{ animation: refreshing ? 'spin 0.7s linear infinite' : 'none' }}
            />
          </button>

          {notifications.length > 0 && (
            <button
              onClick={handleClearAll}
              style={{
                background: 'rgba(226,33,52,0.1)',
                border: '1px solid rgba(226,33,52,0.3)',
                borderRadius: '10px', width: '36px', height: '36px',
                color: '#E22134', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <FiTrash2 size={14} />
            </button>
          )}
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div style={{ maxWidth: '680px', margin: '0 auto', padding: '32px 24px' }}>

        {/* ── FILTER TABS ── */}
        <div style={{
          display: 'flex', gap: '4px',
          background: '#1a1a1a', border: '1px solid #2a2a2a',
          borderRadius: '14px', padding: '4px',
          marginBottom: '24px',
        }}>
          {[
            { key: 'all', label: `All (${notifications.length})` },
            { key: 'unread', label: `Unread (${unreadCount})` },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key as 'all' | 'unread')}
              style={{
                flex: 1, padding: '10px',
                borderRadius: '10px', border: 'none',
                background: filter === tab.key
                  ? 'linear-gradient(135deg, #FFD700, #FF6B00)'
                  : 'transparent',
                color: filter === tab.key ? '#000' : '#727272',
                fontSize: '13px', fontWeight: '600',
                cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
                transition: 'all 0.2s',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── EMPTY STATE ── */}
        {filtered.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '80px 20px',
            background: '#1a1a1a', border: '1px dashed #2a2a2a',
            borderRadius: '20px',
          }}>
            <p style={{ fontSize: '56px', margin: '0 0 16px' }}>
              {filter === 'unread' ? '✅' : '🔔'}
            </p>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#FFFFFF', margin: '0 0 8px' }}>
              {filter === 'unread' ? 'All caught up!' : 'No notifications yet'}
            </h3>
            <p style={{ fontSize: '14px', color: '#727272', margin: 0 }}>
              {filter === 'unread'
                ? 'You have no unread notifications'
                : 'When people join your events, you\'ll be notified here'}
            </p>
          </div>
        ) : (
          /* ── GROUPED NOTIFICATIONS ── */
          Object.entries(grouped).map(([dateLabel, items]) => (
            <div key={dateLabel} style={{ marginBottom: '28px' }}>

              {/* Date group label */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                marginBottom: '12px',
              }}>
                <span style={{
                  fontSize: '12px', fontWeight: '700',
                  color: '#727272', textTransform: 'uppercase',
                  letterSpacing: '1px',
                }}>
                  {dateLabel}
                </span>
                <div style={{ flex: 1, height: '1px', background: '#2a2a2a' }} />
              </div>

              {/* Notifications in group */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {items.map((n: any) => {
                  const cfg = typeConfig[n.type] || typeConfig.default
                  return (
                    <div
                      key={n.id}
                      style={{
                        background: n.is_read ? '#1a1a1a' : '#1e1812',
                        border: `1px solid ${n.is_read ? '#2a2a2a' : 'rgba(255,107,0,0.2)'}`,
                        borderRadius: '14px', padding: '14px 16px',
                        display: 'flex', alignItems: 'flex-start', gap: '14px',
                        cursor: n.data?.event_id ? 'pointer' : 'default',
                        transition: 'all 0.2s',
                        position: 'relative',
                      }}
                      onClick={() => handleNotifClick(n)}
                      onMouseEnter={e => {
                        e.currentTarget.style.borderColor = '#FF6B00'
                        e.currentTarget.style.background = '#242420'
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.borderColor = n.is_read ? '#2a2a2a' : 'rgba(255,107,0,0.2)'
                        e.currentTarget.style.background = n.is_read ? '#1a1a1a' : '#1e1812'
                      }}
                    >
                      {/* Icon */}
                      <div style={{
                        width: '44px', height: '44px', borderRadius: '12px',
                        background: cfg.bg,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '20px', flexShrink: 0,
                        border: `1px solid ${cfg.color}30`,
                      }}>
                        {cfg.icon}
                      </div>

                      {/* Content */}
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                          <p style={{
                            fontSize: '14px', fontWeight: n.is_read ? '500' : '700',
                            color: '#FFFFFF', margin: '0 0 4px',
                            lineHeight: 1.4,
                          }}>
                            {n.title}
                          </p>
                          <span style={{ fontSize: '11px', color: '#555', whiteSpace: 'nowrap', flexShrink: 0 }}>
                            {timeAgo(n.created_at)}
                          </span>
                        </div>
                        {n.message && (
                          <p style={{
                            fontSize: '13px', color: '#B3B3B3',
                            margin: '0 0 8px', lineHeight: 1.5,
                          }}>
                            {n.message}
                          </p>
                        )}

                        {/* Action pill */}
                        {n.data?.event_id && (
                          <div style={{
                            display: 'inline-flex', alignItems: 'center', gap: '5px',
                            background: 'rgba(255,107,0,0.08)',
                            border: '1px solid rgba(255,107,0,0.2)',
                            borderRadius: '100px', padding: '3px 10px',
                          }}>
                            <FiCalendar size={11} color="#FF6B00" />
                            <span style={{ fontSize: '11px', color: '#FF6B00', fontWeight: '600' }}>
                              View Event →
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Unread dot + delete */}
                      <div style={{
                        display: 'flex', flexDirection: 'column',
                        alignItems: 'center', gap: '8px', flexShrink: 0,
                      }}>
                        {!n.is_read && (
                          <div style={{
                            width: '8px', height: '8px', borderRadius: '50%',
                            background: '#FF6B00',
                          }} />
                        )}
                        <button
                          onClick={e => { e.stopPropagation(); handleDelete(n.id) }}
                          style={{
                            background: 'none', border: 'none',
                            color: '#555', cursor: 'pointer',
                            padding: '2px', borderRadius: '6px',
                            display: 'flex', alignItems: 'center',
                            transition: 'color 0.15s',
                          }}
                          onMouseEnter={e => e.currentTarget.style.color = '#E22134'}
                          onMouseLeave={e => e.currentTarget.style.color = '#555'}
                          title="Delete notification"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
