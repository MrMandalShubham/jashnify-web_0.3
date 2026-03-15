'use client'

import { useState, useEffect, useCallback } from 'react'
import { FiSearch, FiMapPin, FiSliders, FiCalendar, FiRefreshCw, FiStar, FiZap } from 'react-icons/fi'
import Navbar from '@/components/Navbar'
import EventCard from '@/components/EventCard'
import { getEvents, getTrendingEvents, getFollowingEvents } from '@/lib/events'
import { useUser } from '@clerk/nextjs'

const categories = [
  { label: 'All', emoji: '✨' },
  { label: 'Music', emoji: '🎵' },
  { label: 'Nightlife', emoji: '🎉' },
  { label: 'Outdoor', emoji: '🏕️' },
  { label: 'Sports', emoji: '🏃' },
  { label: 'Arts', emoji: '🎨' },
  { label: 'Shows', emoji: '🎭' },
  { label: 'Networking', emoji: '🤝' },
  { label: 'Food', emoji: '🍔' },
  { label: 'Travel', emoji: '✈️' },
  { label: 'Education', emoji: '📚' },
]

const cities = [
  'All Cities', 'Bhopal', 'Mumbai', 'Delhi',
  'Bangalore', 'Pune', 'Hyderabad', 'Jaipur',
  'Indore', 'Goa', 'Raipur', 'Jabalpur',
]

const LIMIT = 6

export default function HomePage() {
  const { user: clerkUser } = useUser()
  const [activeCategory, setActiveCategory] = useState('All')
  const [activeCity, setActiveCity] = useState('All Cities')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchInput, setSearchInput] = useState('')

  const [events, setEvents] = useState<any[]>([])
  const [trending, setTrending] = useState<any[]>([])
  const [followingEvents, setFollowingEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [trendLoading, setTrendLoading] = useState(true)
  const [followingLoading, setFollowingLoading] = useState(false)
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(true)

  // ── Load trending & following ──
  useEffect(() => {
    setTrendLoading(true)
    getTrendingEvents(6).then((data) => {
      setTrending(data || [])
      setTrendLoading(false)
    })

    if (clerkUser) {
      setFollowingLoading(true)
      getFollowingEvents(clerkUser.id, 6).then(data => {
        setFollowingEvents(data || [])
        setFollowingLoading(false)
      })
    }
  }, [clerkUser])

  // ── Load events on filter change ──
  const loadEvents = useCallback(async (reset = true) => {
    if (reset) {
      setLoading(true)
      setOffset(0)
    } else {
      setLoadingMore(true)
    }

    const currentOffset = reset ? 0 : offset

    const data = await getEvents({
      category: activeCategory,
      city: activeCity,
      search: searchQuery,
      limit: LIMIT,
      offset: currentOffset,
    })

    const results = data || []

    if (reset) {
      setEvents(results)
    } else {
      setEvents(prev => [...prev, ...results])
    }

    setHasMore(results.length === LIMIT)
    setOffset(currentOffset + LIMIT)
    setLoading(false)
    setLoadingMore(false)
  }, [activeCategory, activeCity, searchQuery, offset])

  useEffect(() => {
    loadEvents(true)
  }, [activeCategory, activeCity, searchQuery])

  function handleSearch() {
    setSearchQuery(searchInput)
  }

  function handleClearFilters() {
    setActiveCategory('All')
    setActiveCity('All Cities')
    setSearchQuery('')
    setSearchInput('')
  }

  function SkeletonCard() {
    return (
      <div style={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '16px', overflow: 'hidden' }}>
        <div style={{ height: '180px', background: '#242424', animation: 'pulse 1.5s infinite' }} />
        <div style={{ padding: '16px' }}>
          {[100, 70, 85].map((w, i) => (
            <div key={i} style={{ height: '12px', background: '#242424', borderRadius: '6px', marginBottom: '10px', width: `${w}%`, animation: 'pulse 1.5s infinite' }} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', fontFamily: 'Poppins, sans-serif' }}>
      <Navbar />
      <div style={{ paddingTop: 'calc(64px + env(safe-area-inset-top))' }}>

        <div style={{ padding: '32px 24px 24px', background: 'linear-gradient(180deg, rgba(255,107,0,0.1) 0%, #0a0a0a 100%)', borderBottom: '1px solid #1a1a1a' }}>
          <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
            <h1 style={{ fontSize: 'clamp(24px, 4vw, 32px)', fontWeight: '800', color: '#FFFFFF', margin: '0 0 20px', letterSpacing: '-0.5px' }}>
              {(() => {
                const hour = new Date().getHours()
                const name = clerkUser?.firstName || 'there'
                let greeting = 'Good evening'
                if (hour < 12) greeting = 'Good morning'
                else if (hour < 18) greeting = 'Good afternoon'
                return `${greeting}, ${name}`
              })()}
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', maxWidth: '640px', background: '#242424', borderRadius: '8px', padding: '8px 16px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}>
              <FiSearch color="#B3B3B3" size={20} style={{ flexShrink: 0 }} />
              <input type="text" value={searchInput} onChange={e => setSearchInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} placeholder="Search events, artists, venues..." style={{ flex: 1, background: 'none', border: 'none', color: '#FFFFFF', fontSize: '14px', outline: 'none' }} />
              <div style={{ width: '1px', height: '24px', background: '#333', flexShrink: 0 }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                <FiMapPin size={16} color="#B3B3B3" />
                <select value={activeCity} onChange={e => setActiveCity(e.target.value)} style={{ background: 'none', border: 'none', color: '#B3B3B3', fontSize: '14px', fontWeight: '500', outline: 'none' }}>
                  {cities.map(c => <option key={c} value={c} style={{ background: '#242424', color: '#fff' }}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '40px 24px' }}>

          {/* ── FOLLOWING FEED ── */}
          {clerkUser && followingEvents.length > 0 && (
            <div style={{ marginBottom: '48px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                <FiZap color="#FFD700" size={24} />
                <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#FFFFFF', margin: 0 }}>From People You Follow</h2>
              </div>
              <div style={{ 
                display: 'flex', gap: '20px', overflowX: 'auto', paddingBottom: '16px',
                scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch'
              }}>
                {followingEvents.map(event => (
                  <div key={event.id} style={{ minWidth: '280px', maxWidth: '280px', scrollSnapAlign: 'start' }}>
                    <EventCard event={event} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── TRENDING ── */}
          <div style={{ marginBottom: '48px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <FiStar color="#FF6B00" size={24} />
              <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#FFFFFF', margin: 0 }}>Trending Now</h2>
            </div>
            {trendLoading ? (
              <div style={{ display: 'flex', gap: '20px', overflowX: 'auto' }}>
                {[1, 2, 3, 4].map(i => <div key={i} style={{ minWidth: '280px' }}><SkeletonCard /></div>)}
              </div>
            ) : (
              <div style={{ 
                display: 'flex', gap: '20px', overflowX: 'auto', paddingBottom: '16px',
                scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch'
              }}>
                {trending.map(event => (
                  <div key={event.id} style={{ minWidth: '280px', maxWidth: '280px', scrollSnapAlign: 'start' }}>
                    <EventCard event={event} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── CATEGORY PILLS ── */}
          <div style={{ marginBottom: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflowX: 'auto', paddingBottom: '12px' }}>
              {categories.map(cat => (
                <button
                  key={cat.label}
                  onClick={() => setActiveCategory(cat.label)}
                  style={{ padding: '8px 16px', borderRadius: '100px', border: 'none', background: activeCategory === cat.label ? '#FFFFFF' : '#242424', color: activeCategory === cat.label ? '#000' : '#fff', fontSize: '13px', fontWeight: '600', cursor: 'pointer', whiteSpace: 'nowrap' }}
                >
                  {cat.emoji} {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* ── MAIN FEED ── */}
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#FFFFFF', marginBottom: '20px' }}>
              {activeCategory === 'All' ? 'Everything Happening' : `Best of ${activeCategory}`}
            </h2>
            {loading ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
                {[1, 2, 3, 4, 5, 6].map(i => <SkeletonCard key={i} />)}
              </div>
            ) : events.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px', background: '#111', borderRadius: '24px', border: '1px dashed #333' }}>
                <p style={{ fontSize: '48px', marginBottom: '16px' }}>🌵</p>
                <h3 style={{ color: '#fff' }}>No events found</h3>
                <button onClick={handleClearFilters} style={{ marginTop: '16px', color: '#FF6B00', background: 'none', border: 'none', fontWeight: '600', cursor: 'pointer' }}>Clear all filters</button>
              </div>
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
                  {events.map(event => <EventCard key={event.id} event={event} />)}
                </div>
                {hasMore && (
                  <div style={{ textAlign: 'center', marginTop: '40px' }}>
                    <button onClick={() => loadEvents(false)} disabled={loadingMore} style={{ padding: '12px 32px', background: 'none', border: '1px solid #FF6B00', borderRadius: '100px', color: '#FF6B00', fontWeight: '700', cursor: 'pointer' }}>
                      {loadingMore ? 'Loading...' : 'Load More'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <footer style={{ borderTop: '1px solid #1a1a1a', padding: '40px 24px', textAlign: 'center', color: '#727272', fontSize: '12px' }}>
          <p style={{ fontSize: '24px', fontWeight: '800', background: 'linear-gradient(135deg, #FFD700, #FF6B00)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '8px' }}>Jashnify</p>
          <p>© 2026 Jashnify · Experience the Night ✨</p>
        </footer>
      </div>

      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
        ::-webkit-scrollbar { height: 0px; }
      `}</style>
    </div>
  )
}
