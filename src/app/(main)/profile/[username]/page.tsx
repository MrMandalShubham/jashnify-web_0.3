'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter, notFound } from 'next/navigation'
import Image from 'next/image'
import {
  FiCalendar, FiMapPin, FiEdit2, FiUsers,
  FiGrid, FiHeart, FiArrowLeft, FiShare2, FiUserPlus, FiUserCheck,
} from 'react-icons/fi'
import { useUser } from '@clerk/nextjs'
import { getProfileByUsername, followUser, unfollowUser, checkFollowing } from '@/lib/profile'
import { getMyEvents } from '@/lib/events'
import { getUserJoinedEvents } from '@/lib/joins'
import EventCard from '@/components/EventCard'
import toast from 'react-hot-toast'

type Tab = 'hosting' | 'joined'

export default function ProfilePage() {
  const { username } = useParams()
  const router = useRouter()
  const { user: clerkUser } = useUser()

  const [profile, setProfile] = useState<any>(null)
  const [hostedEvents, setHostedEvents] = useState<any[]>([])
  const [joinedEvents, setJoinedEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<Tab>('hosting')
  const [isOwn, setIsOwn] = useState(false)
  const [isFollowing, setIsFollowing] = useState(false)
  const [followLoading, setFollowLoading] = useState(false)

  useEffect(() => {
    if (!username) return

    async function loadData() {
      try {
        const profileRes = await getProfileByUsername(username as string)
        if (!profileRes) {
          setLoading(false)
          return
        }

        setProfile(profileRes)
        const own = clerkUser?.id === profileRes.id
        setIsOwn(own)

        // Parallel data fetching
        const fetchPromises: Promise<any>[] = [
          getMyEvents(profileRes.id)
        ]

        if (own) {
          fetchPromises.push(getUserJoinedEvents(profileRes.id))
        }

        if (clerkUser && !own) {
          fetchPromises.push(checkFollowing(clerkUser.id, profileRes.id))
        }

        const results = await Promise.all(fetchPromises)
        setHostedEvents(results[0] || [])
        
        if (own) {
          setJoinedEvents((results[1] || []).map((j: any) => j.event).filter(Boolean))
        } else if (clerkUser) {
          setIsFollowing(results[results.length - 1] === true)
        }

        setLoading(false)
      } catch (err) {
        console.error(err)
        setLoading(false)
      }
    }

    loadData()
  }, [username, clerkUser])

  async function handleFollowToggle() {
    if (!clerkUser) {
      toast.error('Please login to follow')
      router.push('/signin')
      return
    }
    if (!profile) return

    setFollowLoading(true)
    try {
      if (isFollowing) {
        await unfollowUser(clerkUser.id, profile.id)
        setIsFollowing(false)
        setProfile((p: any) => ({ ...p, followers_count: (p.followers_count || 1) - 1 }))
        toast.success(`Unfollowed @${profile.username}`)
      } else {
        await followUser(clerkUser.id, profile.id)
        setIsFollowing(true)
        setProfile((p: any) => ({ ...p, followers_count: (p.followers_count || 0) + 1 }))
        toast.success(`Following @${profile.username} ✨`)
      }
    } catch (err) {
      toast.error('Action failed')
    } finally {
      setFollowLoading(false)
    }
  }

  async function handleShare() {
    const url = window.location.href
    if (navigator.share) {
      await navigator.share({ title: `${profile?.full_name} on Jashnify`, url })
    } else {
      await navigator.clipboard.writeText(url)
      toast.success('Profile link copied! 🔗')
    }
  }

  function formatJoinDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      month: 'long', year: 'numeric',
    })
  }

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
        <p style={{ color: '#727272', fontSize: '14px' }}>Loading profile...</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); }}`}</style>
    </div>
  )

  // ── NOT FOUND ──
  if (!profile) {
    notFound()
    return null
  }

  const displayEvents = activeTab === 'hosting' ? hostedEvents : joinedEvents

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', fontFamily: 'Poppins, sans-serif' }}>

      {/* ── TOP BAR ── */}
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

        <div style={{ display: 'flex', gap: '8px' }}>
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
          {isOwn ? (
            <button
              onClick={() => router.push('/profile/edit')}
              style={{
                background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                border: 'none', borderRadius: '10px',
                padding: '0 16px', height: '36px', color: '#000',
                cursor: 'pointer', display: 'flex',
                alignItems: 'center', gap: '6px',
                fontSize: '13px', fontWeight: '700',
                fontFamily: 'Poppins, sans-serif',
              }}
            >
              <FiEdit2 size={15} /> Edit
            </button>
          ) : (
            <button
              onClick={handleFollowToggle}
              disabled={followLoading}
              style={{
                background: isFollowing ? 'rgba(255,107,0,0.1)' : 'linear-gradient(135deg, #FFD700, #FF6B00)',
                border: isFollowing ? '1px solid #FF6B00' : 'none',
                borderRadius: '10px', padding: '0 16px', height: '36px',
                color: isFollowing ? '#FF6B00' : '#000',
                cursor: 'pointer', display: 'flex',
                alignItems: 'center', gap: '6px',
                fontSize: '13px', fontWeight: '700',
                fontFamily: 'Poppins, sans-serif',
                opacity: followLoading ? 0.7 : 1,
              }}
            >
              {isFollowing ? <FiUserCheck size={16} /> : <FiUserPlus size={16} />}
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          )}
        </div>
      </div>

      {/* ── COVER BANNER ── */}
      <div style={{
        height: '180px',
        background: 'linear-gradient(135deg, #1a0a00, #2a1200, #0a0a1a)',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Decorative orbs */}
        <div style={{
          position: 'absolute', top: '-40px', left: '10%',
          width: '200px', height: '200px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,107,0,0.2), transparent 70%)',
        }} />
        <div style={{
          position: 'absolute', top: '-20px', right: '15%',
          width: '160px', height: '160px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(233,30,140,0.15), transparent 70%)',
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, transparent 50%, rgba(10,10,10,1) 100%)',
        }} />
      </div>

      {/* ── PROFILE CONTENT ── */}
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '0 24px 100px' }}>

        {/* ── AVATAR + INFO CARD ── */}
        <div style={{
          background: '#1a1a1a', border: '1px solid #2a2a2a',
          borderRadius: '20px', padding: '24px',
          marginTop: '-60px', position: 'relative', zIndex: 1,
          marginBottom: '20px',
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '20px', flexWrap: 'wrap' }}>

            {/* Avatar */}
            <div style={{
              width: '80px', height: '80px', borderRadius: '50%',
              background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '32px', fontWeight: '800', color: '#000',
              border: '4px solid #0a0a0a', overflow: 'hidden', flexShrink: 0,
              boxShadow: '0 8px 24px rgba(255,107,0,0.3)', position: 'relative',
            }}>
              {profile.avatar_url ? (
                <Image
                  src={profile.avatar_url}
                  alt={profile.full_name}
                  fill
                  sizes="80px"
                  style={{ objectFit: 'cover' }}
                />
              ) : (
                profile.full_name?.[0]?.toUpperCase() || '?'
              )}
            </div>

            {/* Name + Meta */}
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '4px' }}>
                <h1 style={{ fontSize: '20px', fontWeight: '800', color: '#FFFFFF', margin: 0 }}>
                  {profile.full_name}
                </h1>
                {isOwn && (
                  <span style={{
                    fontSize: '10px', fontWeight: '700',
                    background: 'rgba(255,107,0,0.15)',
                    color: '#FF6B00', borderRadius: '100px',
                    padding: '2px 8px', border: '1px solid rgba(255,107,0,0.3)',
                  }}>
                    You
                  </span>
                )}
              </div>
              <p style={{ fontSize: '14px', color: '#FF6B00', fontWeight: '600', margin: '0 0 10px' }}>
                @{profile.username}
              </p>

              {/* Bio */}
              {profile.bio && (
                <p style={{
                  fontSize: '13px', color: '#B3B3B3',
                  lineHeight: 1.7, margin: '0 0 12px',
                  maxWidth: '500px',
                }}>
                  {profile.bio}
                </p>
              )}

              {/* Meta chips */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                {profile.location && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <FiMapPin size={12} color="#727272" />
                    <span style={{ fontSize: '12px', color: '#727272' }}>{profile.location}</span>
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <FiCalendar size={12} color="#727272" />
                  <span style={{ fontSize: '12px', color: '#727272' }}>
                    Joined {formatJoinDate(profile.created_at)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="profile-stats-grid" style={{
            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '1px', background: '#2a2a2a',
            borderRadius: '14px', overflow: 'hidden',
            marginTop: '24px',
          }}>
            {[
              {
                label: 'Hosted', value: profile.events_hosted || hostedEvents.length,
                icon: '🎪', color: '#FF6B00'
              },
              {
                label: 'Joined', value: profile.events_joined || joinedEvents.length,
                icon: '🎟️', color: '#E91E8C'
              },
              {
                label: 'Followers', value: profile.followers_count || 0,
                icon: '👥', color: '#1DB954'
              },
              {
                label: 'Following', value: profile.following_count || 0,
                icon: '✨', color: '#2196F3'
              },
            ].map(stat => (
              <div key={stat.label} style={{
                background: '#1a1a1a', padding: '12px 8px',
                textAlign: 'center',
              }}>
                <p style={{ fontSize: '16px', margin: '0 0 2px' }}>{stat.icon}</p>
                <p style={{
                  fontSize: '18px', fontWeight: '800', margin: '0 0 2px',
                  color: stat.color,
                }}>
                  {stat.value.toLocaleString()}
                </p>
                <p style={{ fontSize: '9px', color: '#727272', margin: 0, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ── TABS ── */}
        <div style={{
          display: 'flex', gap: '4px',
          background: '#1a1a1a', border: '1px solid #2a2a2a',
          borderRadius: '14px', padding: '4px',
          marginBottom: '24px',
        }}>
          {[
            { key: 'hosting', label: '🎪 Hosting', count: hostedEvents.length },
            ...(isOwn
              ? [{ key: 'joined', label: '🎟️ Joined', count: joinedEvents.length }]
              : []
            ),
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as Tab)}
              style={{
                flex: 1, padding: '10px 16px',
                borderRadius: '10px', border: 'none',
                background: activeTab === tab.key
                  ? 'linear-gradient(135deg, #FFD700, #FF6B00)'
                  : 'transparent',
                color: activeTab === tab.key ? '#000' : '#727272',
                fontSize: '13px', fontWeight: '600',
                cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
                transition: 'all 0.2s',
              }}
            >
              {tab.label}
              <span style={{
                marginLeft: '6px',
                background: activeTab === tab.key
                  ? 'rgba(0,0,0,0.2)'
                  : '#2a2a2a',
                borderRadius: '100px',
                padding: '1px 7px',
                fontSize: '11px',
              }}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* ── EVENTS GRID ── */}
        {displayEvents.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '60px 20px',
            background: '#1a1a1a', border: '1px dashed #2a2a2a',
            borderRadius: '20px',
          }}>
            <p style={{ fontSize: '48px', margin: '0 0 16px' }}>
              {activeTab === 'hosting' ? '🎪' : '🎟️'}
            </p>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#FFFFFF', margin: '0 0 8px' }}>
              {activeTab === 'hosting'
                ? isOwn ? 'You haven\'t hosted any events yet' : `${profile.full_name} hasn't hosted any events`
                : 'You haven\'t joined any events yet'}
            </h3>
            <p style={{ fontSize: '14px', color: '#727272', marginBottom: '24px' }}>
              {activeTab === 'hosting'
                ? 'Create your first event and bring people together!'
                : 'Explore events and start joining!'}
            </p>
            <button
              onClick={() => router.push(activeTab === 'hosting' ? '/events/create' : '/')}
              style={{
                padding: '12px 28px',
                background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                border: 'none', borderRadius: '100px',
                color: '#000', fontWeight: '700',
                cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
                fontSize: '14px',
              }}
            >
              {activeTab === 'hosting' ? '+ Create Event' : 'Explore Events'}
            </button>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '20px',
          }}>
            {displayEvents.map((event: any) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 600px) {
          .profile-stats-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
      `}</style>
    </div>
  )
}

