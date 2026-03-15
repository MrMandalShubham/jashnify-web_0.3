'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter, notFound } from 'next/navigation'
import Image from 'next/image'
import {
  FiArrowLeft, FiCalendar, FiClock, FiMapPin, FiUsers,
  FiShare2, FiHeart, FiSend, FiTrash2, FiEdit2, FiActivity,
  FiMoreHorizontal, FiChevronDown, FiX, FiHome,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import { getEvent } from '@/lib/events'
import { joinEvent, leaveEvent, checkJoined, getEventAttendees } from '@/lib/joins'
import { getEventComments, addComment, deleteComment } from '@/lib/comments'
import { useUser } from '@clerk/nextjs'

// ── helpers ──
function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}
function formatTime(t: string) {
  if (!t) return ''
  const [h, m] = t.split(':')
  const hr = parseInt(h)
  return `${hr % 12 || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`
}
function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

const categoryConfig: Record<string, { color: string; emoji: string }> = {
  Music: { color: '#FF6B00', emoji: '🎵' },
  Nightlife: { color: '#E91E8C', emoji: '🎉' },
  Outdoor: { color: '#1DB954', emoji: '🏕️' },
  Sports: { color: '#2196F3', emoji: '🏃' },
  Arts: { color: '#9C27B0', emoji: '🎨' },
  Shows: { color: '#FF9800', emoji: '🎭' },
  Networking: { color: '#00BCD4', emoji: '🤝' },
  Food: { color: '#FF5722', emoji: '🍔' },
  Travel: { color: '#607D8B', emoji: '✈️' },
  Education: { color: '#795548', emoji: '📚' },
}

export default function EventDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const { user: clerkUser } = useUser()

  const [event, setEvent] = useState<any>(null)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [joined, setJoined] = useState(false)
  const [joinCount, setJoinCount] = useState(0)
  const [joinLoading, setJoinLoading] = useState(false)
  const [attendees, setAttendees] = useState<any[]>([])
  const [showAllAttendees, setShowAllAttendees] = useState(false)

  const [comments, setComments] = useState<any[]>([])
  const [commentText, setCommentText] = useState('')
  const [commentLoading, setCommentLoading] = useState(false)
  const [replyTo, setReplyTo] = useState<any>(null)
  const [liked, setLiked] = useState(false)
  const [activeTab, setActiveTab] = useState<'about' | 'attendees' | 'comments'>('about')
  const commentInputRef = useRef<HTMLTextAreaElement>(null)

  // ── Load everything ──
  useEffect(() => {
    if (!id || !clerkUser) return
    Promise.all([
      getEvent(id as string),
      checkJoined(id as string, clerkUser.id as string),
      getEventAttendees(id as string),
      getEventComments(id as string),
    ]).then(([evRes, isJoined, attendeesRes, commentsRes]) => {
      if (evRes) {
        setEvent(evRes)
        setJoinCount(evRes.joined_count || 0)
      }
      setCurrentUser({ user: { id: clerkUser.id, full_name: clerkUser.fullName, avatar_url: clerkUser.imageUrl } })
      setJoined(isJoined)
      setAttendees(attendeesRes || [])
      setComments(commentsRes || [])
      setLoading(false)
    })
  }, [id, clerkUser])

  // ── Join / Leave ──
  async function handleJoin() {
    if (!currentUser) { toast.error('Please login to join'); router.push('/signin'); return }
    setJoinLoading(true)
    if (joined) {
      const { error } = await leaveEvent(id as string, currentUser.user.id)
      if (error) { toast.error('Failed to leave') }
      else {
        setJoined(false)
        setJoinCount(p => Math.max(p - 1, 0))
        setAttendees(p => p.filter(a => a.user?.id !== currentUser.user.id))
        toast.success('You left the event')
      }
    } else {
      const { error } = await joinEvent(id as string, currentUser.user.id)
      if (error) { toast.error(error || 'Failed to join') }
      else {
        setJoined(true)
        setJoinCount(p => p + 1)
        setAttendees(p => [{
          joined_at: new Date().toISOString(),
          user: {
            id: currentUser.user.id,
            full_name: currentUser.profile?.full_name,
            username: currentUser.profile?.username,
            avatar_url: currentUser.profile?.avatar_url,
          },
        }, ...p])
        toast.success('You joined! 🎉')
      }
    }
    setJoinLoading(false)
  }

  // ── Share ──
  async function handleShare() {
    const url = window.location.href
    if (navigator.share) {
      await navigator.share({ title: event?.title, url })
    } else {
      await navigator.clipboard.writeText(url)
      toast.success('Link copied! 🔗')
    }
  }

  // ── Add Comment ──
  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault()
    if (!commentText.trim()) return
    if (!currentUser) { toast.error('Login to comment'); router.push('/signin'); return }

    setCommentLoading(true)
    const { data, error } = await addComment(
      id as string,
      commentText.trim(),
      replyTo?.id
    )
    if (error) {
      toast.error('Failed to post comment')
    } else {
      setComments(p => [data, ...p])
      setCommentText('')
      setReplyTo(null)
      toast.success('Comment posted!')
    }
    setCommentLoading(false)
  }

  // ── Delete Comment ──
  async function handleDeleteComment(commentId: string) {
    const { error } = await deleteComment(commentId, currentUser.user.id)
    if (error) { toast.error('Failed to delete') }
    else {
      setComments(p => p.filter(c => c.id !== commentId))
      toast.success('Comment deleted')
    }
  }

  const isHost = currentUser?.user?.id === event?.host_id
  const isFull = joinCount >= (event?.capacity || 0)
  const fillPct = event ? Math.min(Math.round((joinCount / event.capacity) * 100), 100) : 0
  const cat = categoryConfig[event?.category_name] || { color: '#FF6B00', emoji: '🎊' }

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
        <p style={{ color: '#727272', fontSize: '14px' }}>Loading event...</p>
      </div>
    </div>
  )

  // ── NOT FOUND ──
  if (!event) {
    notFound()
    return null
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', fontFamily: 'Poppins, sans-serif' }}>

      {/* ── STICKY HEADER ── */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(10,10,10,0.95)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid #1a1a1a',
        paddingTop: 'env(safe-area-inset-top)',
        paddingLeft: 'max(16px, env(safe-area-inset-left))',
        paddingRight: 'max(16px, env(safe-area-inset-right))',
        height: 'calc(60px + env(safe-area-inset-top))',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', gap: '8px' }}>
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
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            onClick={() => setLiked(p => !p)}
            style={{
              background: liked ? 'rgba(233,30,140,0.15)' : '#1a1a1a',
              border: `1px solid ${liked ? '#E91E8C' : '#2a2a2a'}`,
              borderRadius: '10px', width: '36px', height: '36px',
              color: liked ? '#E91E8C' : '#FFFFFF',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <FiHeart size={18} fill={liked ? '#E91E8C' : 'none'} />
          </button>
          <button
            onClick={handleShare}
            style={{
              background: '#1a1a1a', border: '1px solid #2a2a2a',
              borderRadius: '10px', width: '36px', height: '36px',
              color: '#FFFFFF', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <FiShare2 size={16} />
          </button>
          {isHost && (
            <button
              onClick={() => router.push(`/events/${id}/manage`)}
              style={{
                background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                border: 'none', borderRadius: '10px', height: '36px',
                padding: '0 12px', color: '#000', fontWeight: '700',
                fontSize: '12px', cursor: 'pointer',
              }}
            >
              Manage
            </button>
          )}
        </div>
      </div>

      {/* ── HERO IMAGE ── */}
      <div style={{ position: 'relative', height: '380px', overflow: 'hidden', background: '#111' }}>
        {event.cover_image ? (
          <Image
            src={event.cover_image}
            alt={event.title}
            fill
            sizes="100vw"
            style={{ objectFit: 'cover' }}
          />
        ) : (
          <div style={{
            width: '100%', height: '100%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, #1a1a1a, #242424)',
            fontSize: '80px',
          }}>
            {cat.emoji}
          </div>
        )}
        {/* Gradient overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to top, rgba(10,10,10,1) 0%, rgba(10,10,10,0.4) 50%, transparent 100%)',
        }} />

        {/* Badges */}
        <div style={{
          position: 'absolute', top: '20px', left: '20px',
          display: 'flex', gap: '8px',
        }}>
          <div style={{
            background: cat.color, borderRadius: '100px',
            padding: '5px 14px', fontSize: '12px', fontWeight: '700', color: '#fff',
          }}>
            {cat.emoji} {event.category_name}
          </div>
          {event.is_trending && (
            <div style={{
              background: 'rgba(255,215,0,0.15)',
              border: '1px solid rgba(255,215,0,0.5)',
              borderRadius: '100px', padding: '5px 12px',
              fontSize: '12px', fontWeight: '600', color: '#FFD700',
            }}>
              🔥 Trending
            </div>
          )}
        </div>

        {/* Price badge */}
        <div style={{
          position: 'absolute', top: '20px', right: '20px',
          background: event.is_free ? 'rgba(29,185,84,0.9)' : 'rgba(0,0,0,0.85)',
          border: !event.is_free ? '1px solid rgba(255,215,0,0.4)' : 'none',
          borderRadius: '10px', padding: '6px 14px',
          fontSize: '15px', fontWeight: '800',
          color: event.is_free ? '#fff' : '#FFD700',
        }}>
          {event.is_free ? '🆓 FREE' : `₹${event.price.toLocaleString()}`}
        </div>
      </div>

      {/* ── MAIN LAYOUT ── */}
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 24px 100px' }}>
        <div className="event-detail-grid" style={{ marginTop: '-40px', position: 'relative', zIndex: 1 }}>

          {/* ── LEFT COLUMN ── */}
          <div>
            {/* Title block */}
            <div style={{
              background: '#1a1a1a', border: '1px solid #2a2a2a',
              borderRadius: '20px', padding: '28px', marginBottom: '20px',
            }}>
              <h1 style={{
                fontSize: 'clamp(22px, 3vw, 32px)',
                fontWeight: '800', color: '#FFFFFF',
                margin: '0 0 16px', lineHeight: 1.3,
              }}>
                {event.title}
              </h1>

              {/* Meta row */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { icon: <FiCalendar size={15} color="#FF6B00" />, text: formatDate(event.date) },
                  { icon: <FiClock size={15} color="#FF6B00" />, text: `${formatTime(event.time)}${event.end_time ? ` – ${formatTime(event.end_time)}` : ''}` },
                  { icon: <FiMapPin size={15} color="#FF6B00" />, text: `${event.location_name}, ${event.location_city}${event.location_address ? ` · ${event.location_address}` : ''}` },
                  { icon: <FiUsers size={15} color="#FF6B00" />, text: `${joinCount.toLocaleString()} / ${event.capacity.toLocaleString()} people joined` },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                    <span style={{ marginTop: '1px', flexShrink: 0 }}>{item.icon}</span>
                    <span style={{ fontSize: '14px', color: '#B3B3B3', lineHeight: 1.5 }}>{item.text}</span>
                  </div>
                ))}
              </div>

              {/* Capacity bar */}
              <div style={{ marginTop: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12px', color: '#727272' }}>Capacity</span>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: fillPct > 80 ? '#E22134' : '#FF6B00' }}>
                    {fillPct}% filled
                  </span>
                </div>
                <div style={{ background: '#2a2a2a', borderRadius: '100px', height: '6px' }}>
                  <div style={{
                    height: '100%', borderRadius: '100px',
                    width: `${fillPct}%`,
                    background: fillPct > 80
                      ? 'linear-gradient(90deg, #FF6B00, #E22134)'
                      : 'linear-gradient(90deg, #FFD700, #FF6B00)',
                    transition: 'width 0.4s',
                  }} />
                </div>
              </div>

              {/* Tags */}
              {event.tags?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px' }}>
                  {event.tags.map((tag: string) => (
                    <span key={tag} style={{
                      background: '#242424', border: '1px solid #333',
                      borderRadius: '100px', padding: '4px 12px',
                      fontSize: '12px', color: '#B3B3B3',
                    }}>
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* ── TABS ── */}
            <div style={{
              display: 'flex', gap: '4px',
              background: '#1a1a1a', border: '1px solid #2a2a2a',
              borderRadius: '14px', padding: '4px', marginBottom: '20px',
            }}>
              {(['about', 'attendees', 'comments'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    flex: 1, padding: '10px',
                    borderRadius: '10px', border: 'none',
                    background: activeTab === tab
                      ? 'linear-gradient(135deg, #FFD700, #FF6B00)'
                      : 'transparent',
                    color: activeTab === tab ? '#000' : '#727272',
                    fontSize: '13px', fontWeight: '600',
                    cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
                    textTransform: 'capitalize', transition: 'all 0.2s',
                  }}
                >
                  {tab === 'about' ? '📋 About' :
                    tab === 'attendees' ? `👥 Attendees (${joinCount})` :
                      `💬 Comments (${comments.length})`}
                </button>
              ))}
            </div>

            {/* ── ABOUT TAB ── */}
            {activeTab === 'about' && (
              <div style={{
                background: '#1a1a1a', border: '1px solid #2a2a2a',
                borderRadius: '16px', padding: '24px',
              }}>
                <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#FFFFFF', margin: '0 0 16px' }}>
                  About This Event
                </h3>
                <p style={{
                  fontSize: '14px', color: '#B3B3B3',
                  lineHeight: 1.8, margin: 0,
                  whiteSpace: 'pre-wrap',
                }}>
                  {event.description}
                </p>
              </div>
            )}

            {/* ── ATTENDEES TAB ── */}
            {activeTab === 'attendees' && (
              <div style={{
                background: '#1a1a1a', border: '1px solid #2a2a2a',
                borderRadius: '16px', padding: '24px',
              }}>
                <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#FFFFFF', margin: '0 0 20px' }}>
                  👥 Who's Going ({joinCount})
                </h3>

                {attendees.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <p style={{ fontSize: '40px', margin: '0 0 12px' }}>🎟️</p>
                    <p style={{ color: '#727272', fontSize: '14px' }}>
                      Be the first to join this event!
                    </p>
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {(showAllAttendees ? attendees : attendees.slice(0, 8)).map((a: any, i: number) => (
                        <div key={i} style={{
                          display: 'flex', alignItems: 'center', gap: '12px',
                          padding: '10px 12px',
                          background: '#242424', borderRadius: '12px',
                        }}>
                          {/* Avatar */}
                          <div style={{
                            width: '40px', height: '40px', borderRadius: '50%',
                            background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '16px', fontWeight: '700', color: '#000',
                            flexShrink: 0, overflow: 'hidden', position: 'relative',
                          }}>
                            {a.user?.avatar_url ? (
                              <Image src={a.user.avatar_url} alt="" fill sizes="40px" style={{ objectFit: 'cover' }} />
                            ) : (
                              a.user?.full_name?.[0]?.toUpperCase() || '?'
                            )}
                          </div>
                          <div style={{ flex: 1 }}>
                            <p style={{ fontSize: '14px', fontWeight: '600', color: '#FFFFFF', margin: 0 }}>
                              {a.user?.full_name || 'Jashnify User'}
                            </p>
                            <p style={{ fontSize: '12px', color: '#727272', margin: 0 }}>
                              @{a.user?.username || 'user'} · Joined {timeAgo(a.joined_at)}
                            </p>
                          </div>
                          {currentUser?.user?.id === a.user?.id && (
                            <span style={{
                              fontSize: '11px', fontWeight: '600',
                              color: '#FF6B00', background: 'rgba(255,107,0,0.1)',
                              border: '1px solid rgba(255,107,0,0.3)',
                              borderRadius: '100px', padding: '2px 10px',
                            }}>
                              You
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    {attendees.length > 8 && (
                      <button
                        onClick={() => setShowAllAttendees(p => !p)}
                        style={{
                          width: '100%', marginTop: '16px',
                          padding: '10px', background: 'none',
                          border: '1px solid #2a2a2a', borderRadius: '10px',
                          color: '#FF6B00', fontSize: '13px', fontWeight: '600',
                          cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
                          display: 'flex', alignItems: 'center',
                          justifyContent: 'center', gap: '6px',
                        }}
                      >
                        {showAllAttendees
                          ? 'Show Less'
                          : `Show All ${attendees.length} Attendees`}
                        <FiChevronDown
                          size={14}
                          style={{ transform: showAllAttendees ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}
                        />
                      </button>
                    )}
                  </>
                )}
              </div>
            )}

            {/* ── COMMENTS TAB ── */}
            {activeTab === 'comments' && (
              <div style={{
                background: '#1a1a1a', border: '1px solid #2a2a2a',
                borderRadius: '16px', padding: '24px',
              }}>
                <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#FFFFFF', margin: '0 0 20px' }}>
                  💬 Comments ({comments.length})
                </h3>

                {/* Comment input */}
                <form onSubmit={handleAddComment} style={{ marginBottom: '24px' }}>
                  {replyTo && (
                    <div style={{
                      background: '#242424', borderRadius: '8px',
                      padding: '8px 12px', marginBottom: '8px',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    }}>
                      <span style={{ fontSize: '12px', color: '#727272' }}>
                        Replying to <b style={{ color: '#FF6B00' }}>@{replyTo.user?.username}</b>
                      </span>
                      <button
                        type="button"
                        onClick={() => setReplyTo(null)}
                        style={{ background: 'none', border: 'none', color: '#727272', cursor: 'pointer' }}
                      >
                        <FiX size={14} />
                      </button>
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
                    {/* User avatar */}
                    <div style={{
                      width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
                      background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '14px', fontWeight: '700', color: '#000', overflow: 'hidden', position: 'relative',
                    }}>
                      {currentUser?.profile?.avatar_url ? (
                        <Image src={currentUser.profile.avatar_url} alt="" fill sizes="36px" style={{ objectFit: 'cover' }} />
                      ) : (
                        currentUser?.profile?.full_name?.[0]?.toUpperCase() || '?'
                      )}
                    </div>
                    <div style={{ flex: 1, position: 'relative' }}>
                      <textarea
                        ref={commentInputRef}
                        value={commentText}
                        onChange={e => setCommentText(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault()
                            handleAddComment(e as any)
                          }
                        }}
                        placeholder={currentUser ? 'Write a comment... (Enter to post)' : 'Login to comment'}
                        disabled={!currentUser}
                        rows={2}
                        style={{
                          width: '100%',
                          background: '#242424',
                          border: '1px solid #333',
                          borderRadius: '12px',
                          padding: '10px 48px 10px 14px',
                          color: '#FFFFFF',
                          fontSize: '13px', resize: 'none',
                          outline: 'none',
                          fontFamily: 'Poppins, sans-serif',
                          transition: 'border-color 0.2s',
                        }}
                        onFocus={e => e.target.style.borderColor = '#FF6B00'}
                        onBlur={e => e.target.style.borderColor = '#333'}
                      />
                      <button
                        type="submit"
                        disabled={commentLoading || !commentText.trim() || !currentUser}
                        style={{
                          position: 'absolute', right: '10px', bottom: '10px',
                          background: commentText.trim()
                            ? 'linear-gradient(135deg, #FFD700, #FF6B00)'
                            : '#333',
                          border: 'none', borderRadius: '8px',
                          padding: '6px 8px', cursor: 'pointer',
                          display: 'flex', alignItems: 'center',
                          transition: 'background 0.2s',
                          opacity: commentLoading ? 0.5 : 1,
                        }}
                      >
                        <FiSend size={14} color={commentText.trim() ? '#000' : '#727272'} />
                      </button>
                    </div>
                  </div>
                </form>

                {/* Comments list */}
                {comments.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <p style={{ fontSize: '36px', margin: '0 0 8px' }}>💬</p>
                    <p style={{ color: '#727272', fontSize: '14px' }}>
                      No comments yet. Be the first!
                    </p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {comments.map((c: any) => (
                      <div key={c.id} style={{
                        display: 'flex', gap: '12px',
                        padding: '14px',
                        background: '#242424',
                        borderRadius: '12px',
                        border: '1px solid #2a2a2a',
                      }}>
                        {/* Avatar */}
                        <div style={{
                          width: '36px', height: '36px', borderRadius: '50%',
                          background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '14px', fontWeight: '700', color: '#000',
                          flexShrink: 0, overflow: 'hidden', position: 'relative',
                        }}>
                          {c.user?.avatar_url ? (
                            <Image src={c.user.avatar_url} alt="" fill sizes="36px" style={{ objectFit: 'cover' }} />
                          ) : (
                            c.user?.full_name?.[0]?.toUpperCase() || '?'
                          )}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ fontSize: '13px', fontWeight: '700', color: '#FFFFFF' }}>
                                {c.user?.full_name || 'User'}
                              </span>
                              <span style={{ fontSize: '11px', color: '#727272' }}>
                                @{c.user?.username}
                              </span>
                              {isHost && c.user_id === event.host_id && (
                                <span style={{
                                  fontSize: '10px', fontWeight: '700',
                                  background: 'rgba(255,107,0,0.15)',
                                  color: '#FF6B00', borderRadius: '100px',
                                  padding: '1px 8px', border: '1px solid rgba(255,107,0,0.3)',
                                }}>
                                  HOST
                                </span>
                              )}
                              <span style={{ fontSize: '11px', color: '#555' }}>
                                · {timeAgo(c.created_at)}
                              </span>
                            </div>
                            <div style={{ display: 'flex', gap: '4px' }}>
                              <button
                                onClick={() => {
                                  setReplyTo(c)
                                  setActiveTab('comments')
                                  commentInputRef.current?.focus()
                                }}
                                style={{
                                  background: 'none', border: 'none',
                                  color: '#727272', cursor: 'pointer',
                                  fontSize: '11px', fontFamily: 'Poppins, sans-serif',
                                  padding: '4px 8px', borderRadius: '6px',
                                }}
                              >
                                Reply
                              </button>
                              {(currentUser?.user?.id === c.user_id || isHost) && (
                                <button
                                  onClick={() => handleDeleteComment(c.id)}
                                  style={{
                                    background: 'none', border: 'none',
                                    color: '#E22134', cursor: 'pointer',
                                    padding: '4px', borderRadius: '6px',
                                    display: 'flex', alignItems: 'center',
                                  }}
                                >
                                  <FiTrash2 size={13} />
                                </button>
                              )}
                            </div>
                          </div>
                          <p style={{ fontSize: '13px', color: '#B3B3B3', margin: 0, lineHeight: 1.6 }}>
                            {c.content}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ── RIGHT COLUMN — STICKY CARD ── */}
          <div>
            <div style={{
              position: 'sticky', top: '80px',
              background: '#1a1a1a', border: '1px solid #2a2a2a',
              borderRadius: '20px', padding: '24px',
            }}>

              {/* Host info */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                marginBottom: '20px', paddingBottom: '20px',
                borderBottom: '1px solid #2a2a2a',
              }}>
                <div style={{
                  width: '48px', height: '48px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '18px', fontWeight: '700', color: '#000',
                  overflow: 'hidden', flexShrink: 0, position: 'relative',
                }}>
                  {event.host?.avatar_url ? (
                    <Image src={event.host.avatar_url} alt="" fill sizes="48px" style={{ objectFit: 'cover' }} />
                  ) : (
                    event.host?.full_name?.[0]?.toUpperCase() || '?'
                  )}
                </div>
                <div>
                  <p style={{ fontSize: '11px', color: '#727272', margin: '0 0 2px' }}>Hosted by</p>
                  <p style={{ fontSize: '15px', fontWeight: '700', color: '#FFFFFF', margin: 0 }}>
                    {event.host?.full_name || 'Jashnify Host'}
                  </p>
                  <p style={{ fontSize: '12px', color: '#FF6B00', margin: 0 }}>
                    @{event.host?.username || 'host'}
                  </p>
                </div>
              </div>

              {/* Price */}
              <div style={{ marginBottom: '16px', textAlign: 'center' }}>
                <p style={{
                  fontSize: '32px', fontWeight: '800', margin: 0,
                  background: event.is_free
                    ? 'linear-gradient(135deg, #1DB954, #1DB954)'
                    : 'linear-gradient(135deg, #FFD700, #FF6B00)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>
                  {event.is_free ? 'FREE' : `₹${event.price.toLocaleString()}`}
                </p>
                {!event.is_free && (
                  <p style={{ fontSize: '12px', color: '#727272', margin: '2px 0 0' }}>
                    per person · payment coming soon
                  </p>
                )}
              </div>

              {/* Spots left */}
              <div style={{
                background: '#242424', borderRadius: '12px',
                padding: '12px 16px', marginBottom: '20px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div>
                  <p style={{ fontSize: '12px', color: '#727272', margin: 0 }}>Spots left</p>
                  <p style={{
                    fontSize: '20px', fontWeight: '800', margin: 0,
                    color: isFull ? '#E22134' : (event.capacity - joinCount) < 10 ? '#FF6B00' : '#FFFFFF',
                  }}>
                    {isFull ? 'FULL' : (event.capacity - joinCount).toLocaleString()}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '12px', color: '#727272', margin: 0 }}>Total capacity</p>
                  <p style={{ fontSize: '16px', fontWeight: '700', color: '#FFFFFF', margin: 0 }}>
                    {event.capacity.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* JOIN BUTTON */}
              {!isHost ? (
                <button
                  onClick={handleJoin}
                  disabled={joinLoading || (isFull && !joined)}
                  style={{
                    width: '100%', padding: '16px',
                    borderRadius: '14px', border: joined ? '2px solid #FF6B00' : 'none',
                    background: (isFull && !joined)
                      ? '#2a2a2a'
                      : joined
                        ? 'transparent'
                        : 'linear-gradient(135deg, #FFD700, #FF6B00)',
                    color: (isFull && !joined) ? '#555' : joined ? '#FF6B00' : '#000',
                    fontSize: '16px', fontWeight: '800',
                    cursor: (joinLoading || (isFull && !joined)) ? 'not-allowed' : 'pointer',
                    fontFamily: 'Poppins, sans-serif',
                    opacity: joinLoading ? 0.7 : 1,
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'center', gap: '8px',
                    transition: 'all 0.2s',
                    boxShadow: (!joined && !isFull) ? '0 6px 24px rgba(255,107,0,0.4)' : 'none',
                  }}
                >
                  {joinLoading ? (
                    <>
                      <span style={{
                        width: '16px', height: '16px',
                        border: '2px solid rgba(0,0,0,0.3)',
                        borderTopColor: 'transparent',
                        borderRadius: '50%',
                        animation: 'spin 0.7s linear infinite',
                        display: 'inline-block',
                      }} />
                      Please wait...
                    </>
                  ) : isFull && !joined ? (
                    '😔 Event Full'
                  ) : joined ? (
                    '✓ You\'re Going · Leave?'
                  ) : (
                    '🎉 Join Event'
                  )}
                </button>
              ) : (
                <div style={{
                  background: 'rgba(255,107,0,0.1)',
                  border: '1px solid rgba(255,107,0,0.3)',
                  borderRadius: '14px', padding: '16px',
                  textAlign: 'center',
                }}>
                  <p style={{ fontSize: '14px', fontWeight: '700', color: '#FF6B00', margin: '0 0 4px' }}>
                    👑 You're the Host
                  </p>
                  <p style={{ fontSize: '12px', color: '#727272', margin: 0 }}>
                    {joinCount} people joined your event
                  </p>
                </div>
              )}

              {/* Quick stats */}
              <div style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr',
                gap: '10px', marginTop: '16px',
              }}>
                {[
                  { label: 'Date', value: new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) },
                  { label: 'Time', value: formatTime(event.time) },
                  { label: 'City', value: event.location_city },
                  { label: 'Category', value: event.category_name },
                ].map(item => (
                  <div key={item.label} style={{
                    background: '#242424', borderRadius: '10px',
                    padding: '10px 12px', textAlign: 'center',
                  }}>
                    <p style={{ fontSize: '11px', color: '#727272', margin: '0 0 2px' }}>{item.label}</p>
                    <p style={{ fontSize: '13px', fontWeight: '600', color: '#FFFFFF', margin: 0 }}>{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── STICKY MOBILE CTA ── */}
      <div className="mobile-sticky-cta" style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: 'rgba(10,10,10,0.8)',
        backdropFilter: 'blur(20px)',
        borderTop: '1px solid #1a1a1a',
        padding: '12px 24px calc(12px + env(safe-area-inset-bottom))',
        zIndex: 100,
        display: 'none',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
      }}>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '13px', fontWeight: '700', color: '#FFFFFF', margin: 0 }}>
            {event.is_free ? 'FREE' : `₹${event.price}`}
          </p>
          <p style={{ fontSize: '11px', color: '#727272', margin: 0 }}>
            {joinCount}/{event.capacity} joined
          </p>
        </div>
        <button
          onClick={handleJoin}
          disabled={joinLoading || (isFull && !joined)}
          style={{
            flex: 2,
            padding: '12px',
            borderRadius: '12px',
            background: (isFull && !joined) ? '#2a2a2a' : joined ? 'transparent' : 'linear-gradient(135deg, #FFD700, #FF6B00)',
            border: joined ? '2px solid #FF6B00' : 'none',
            color: (isFull && !joined) ? '#555' : joined ? '#FF6B00' : '#000',
            fontSize: '14px',
            fontWeight: '800',
            fontFamily: 'Poppins, sans-serif',
          }}
        >
          {joinLoading ? '...' : isFull && !joined ? 'Full' : joined ? 'Going' : 'Join Now'}
        </button>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        textarea::placeholder { color: #555 !important; }
        
        .event-detail-grid {
          display: grid;
          grid-template-columns: 1fr 340px;
          gap: 32px;
        }

        @media (max-width: 900px) {
          .event-detail-grid {
            grid-template-columns: 1fr;
          }
          .mobile-sticky-cta {
            display: flex !important;
          }
          /* Hide the desktop join card container on mobile or keep it for the details? 
             Actually, let's keep the host/stats card but maybe the main join button can be hidden there to avoid duplication. */
        }
      `}</style>
    </div>
  )
}

