import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { useUser } from '@clerk/nextjs'
import { toggleSaveEvent } from '@/lib/joins'
import toast from 'react-hot-toast'
import { FiCalendar, FiMapPin, FiPlay } from 'react-icons/fi'

interface Event {
  id: string
  title: string
  description?: string
  cover_image?: string
  date: string
  time: string
  end_time?: string
  location_name?: string
  location_city?: string
  category_name?: string
  joined_count?: number
  capacity?: number
  is_free?: boolean
  price?: number
  is_trending?: boolean
  is_featured?: boolean
  is_private?: boolean
  tags?: string[]
  host_id?: string
  full_name?: string
  username?: string
  avatar_url?: string
  is_verified?: boolean
  distance?: number // Distance in km
}

interface EventCardProps {
  event: Event
  saved?: boolean
  onSaveToggle?: (eventId: string, newState: boolean) => void
  variant?: 'default' | 'compact' | 'featured'
}

export default function EventCard({
  event,
  saved = false,
  onSaveToggle,
  variant = 'default',
}: EventCardProps) {
  const router = useRouter()
  const { user } = useUser()

  const [isSaved, setIsSaved] = useState(saved)
  const [savingLoader, setSavingLoader] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  // ── Format date ──
  const displayDate = (() => {
    try {
      return new Date(event.date).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short'
      })
    } catch {
      return event.date
    }
  })()

  // ── Handle Save ──
  async function handleSave(e: React.MouseEvent) {
    e.stopPropagation()
    if (!user) { toast.error('Sign in to save events'); return }

    setSavingLoader(true)
    try {
      await toggleSaveEvent(event.id, user.id, isSaved)
      const newState = !isSaved
      setIsSaved(newState)
      onSaveToggle?.(event.id, newState)
      toast.success(newState ? 'Event saved! 🔖' : 'Removed from saved')
    } catch {
      toast.error('Failed to save event')
    } finally {
      setSavingLoader(false)
    }
  }

  // ── Navigate to event ──
  function handleClick() {
    router.push(`/events/${event.id}`)
  }

  // ════════════════════════════════════════
  // DEFAULT / ALBUM VARIANT
  // ════════════════════════════════════════
  return (
    <div
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        background: isHovered ? '#1a1a1a' : 'transparent',
        padding: '12px',
        borderRadius: '8px',
        cursor: 'pointer',
        transition: 'background 0.3s ease',
        fontFamily: 'Poppins, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        width: '100%',
        minWidth: '160px',
      }}
    >
      {/* ── Square Cover Image (Album Cover Style) ── */}
      <div style={{
        width: '100%',
        aspectRatio: '1 / 1',
        background: '#242424', // deep dark grey placeholder
        borderRadius: '8px',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: isHovered ? '0 8px 24px rgba(0,0,0,0.5)' : 'none',
        transition: 'box-shadow 0.3s ease',
      }}>
        {event.cover_image ? (
          <Image
            src={event.cover_image}
            alt={event.title}
            fill
            sizes="(max-width: 768px) 50vw, 250px"
            style={{ objectFit: 'cover' }}
          />
        ) : (
          <div style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '48px',
            background: 'linear-gradient(135deg, #2a1a00, #1a1200)',
          }}>
            🎉
          </div>
        )}

        {/* Top Badges (Trending / Price) */}
        <div style={{
          position: 'absolute', top: '8px', left: '8px', right: '8px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'
        }}>
          {event.is_trending ? (
            <span style={{
              background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(10px)',
              color: '#FF6B00',
              fontSize: '10px',
              fontWeight: '800',
              padding: '4px 8px',
              borderRadius: '4px',
            }}>
              TRENDING
            </span>
          ) : <div />}

          <span style={{
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(10px)',
            color: event.is_free ? '#1DB954' : '#FFD700',
            fontSize: '11px',
            fontWeight: '700',
            padding: '4px 8px',
            borderRadius: '4px',
          }}>
            {event.is_free ? 'FREE' : `₹${event.price}`}
          </span>
        </div>

        {/* Play / Join Hover Button (Spotify Style) */}
        <div style={{
          position: 'absolute',
          bottom: '12px',
          right: '12px',
          width: '44px',
          height: '44px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 16px rgba(0,0,0,0.4)',
          opacity: isHovered ? 1 : 0,
          transform: isHovered ? 'translateY(0)' : 'translateY(10px)',
          transition: 'all 0.3s ease',
          zIndex: 2,
        }}>
          <FiPlay fill="#000" color="#000" size={20} style={{ marginLeft: '4px' }} />
        </div>
      </div>

      {/* ── Metadata ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <h3 style={{
          fontSize: '15px',
          fontWeight: '700',
          color: '#FFFFFF',
          margin: 0,
          lineHeight: 1.2,
          display: '-webkit-box',
          WebkitLineClamp: 1,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {event.title}
        </h3>

        <p style={{
          fontSize: '13px',
          color: '#B3B3B3',
          margin: 0,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          lineHeight: 1.4,
        }}>
          {displayDate} • {event.location_city || event.location_name || 'Online'}
          {event.category_name && ` • ${event.category_name}`}
          {event.distance !== undefined && ` • ${event.distance.toFixed(1)} km away`}
        </p>
      </div>
    </div>
  )
}
