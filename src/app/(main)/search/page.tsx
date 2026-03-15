'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { FiSearch, FiMapPin, FiFilter, FiLoader } from 'react-icons/fi'
import EventCard from '@/components/EventCard'
import toast from 'react-hot-toast'

const CATEGORIES = ['All', 'Music', 'Nightlife', 'Outdoor', 'Sports', 'Arts', 'Shows', 'Networking', 'Food', 'Travel', 'Education']
const STATUS_OPTIONS = ['all', 'ongoing', 'upcoming', 'completed']
const PRICE_OPTIONS = ['all', 'free', 'paid']

interface SearchFilters {
    status: string
    category: string
    price: string
    lat: number | null
    lon: number | null
}

export default function SearchPage() {
    return (
        <Suspense fallback={
            <div style={{ minHeight: '100vh', background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FiLoader className="animate-spin" size={32} color="#FF6B00" />
            </div>
        }>
            <SearchContent />
        </Suspense>
    )
}

function SearchContent() {
    const router = useRouter()
    const searchParams = useSearchParams()

    const [filters, setFilters] = useState<SearchFilters>({
        status: searchParams.get('status') || 'all',
        category: searchParams.get('category') || 'All',
        price: searchParams.get('price') || 'all',
        lat: null,
        lon: null,
    })

    const [events, setEvents] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [locating, setLocating] = useState(false)
    const [locationError, setLocationError] = useState('')

    // Check for location on mount
    useEffect(() => {
        fetchEvents(filters)
        // Don't auto-fetch location on mount without user action, unless already granted
        // We will let the user trigger it, or just ask gracefully
    }, []) // Initial fetch without location

    const fetchEvents = async (currentFilters: SearchFilters) => {
        setLoading(true)
        try {
            const query = new URLSearchParams()
            if (currentFilters.lat !== null) query.set('lat', currentFilters.lat.toString())
            if (currentFilters.lon !== null) query.set('lon', currentFilters.lon.toString())
            if (currentFilters.status !== 'all') query.set('status', currentFilters.status)
            if (currentFilters.category !== 'All') query.set('category', currentFilters.category)
            if (currentFilters.price !== 'all') query.set('price', currentFilters.price)

            // Send current local time and date
            const now = new Date()
            const localDate = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString()
            query.set('currentDate', localDate.split('T')[0])
            query.set('currentTime', localDate.split('T')[1].substring(0, 5))

            const res = await fetch(`/api/events/search?${query.toString()}`)
            const data = await res.json()
            if (res.ok) {
                setEvents(data)
            } else {
                toast.error(data.error || 'Failed to fetch events')
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to search events')
        } finally {
            setLoading(false)
        }
    }

    const handleFilterChange = (key: keyof SearchFilters, value: string) => {
        const newFilters = { ...filters, [key]: value }
        setFilters(newFilters)
        fetchEvents(newFilters)

        // Update URL
        const params = new URLSearchParams(searchParams.toString())
        if (value === 'all' || value === 'All') {
            params.delete(key)
        } else {
            params.set(key, value)
        }
        router.push(`/search?${params.toString()}`, { scroll: false })
    }

    const handleGetLocation = () => {
        if (!navigator.geolocation) {
            setLocationError('Geolocation is not supported by your browser')
            return
        }
        setLocating(true)
        setLocationError('')

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const newFilters = {
                    ...filters,
                    lat: position.coords.latitude,
                    lon: position.coords.longitude
                }
                setFilters(newFilters)
                setLocating(false)
                fetchEvents(newFilters)
                toast.success('Location updated! Showing nearest events first.')
            },
            (error) => {
                setLocating(false)
                setLocationError('Failed to get location. Enable permissions.')
                toast.error('Could not get your location.')
            }
        )
    }

    return (
        <div style={{ minHeight: '100vh', background: '#0a0a0a', fontFamily: 'Poppins, sans-serif' }}>

            {/* ── HEADER ── */}
            <div style={{
                position: 'sticky', top: 0, zIndex: 100,
                background: 'rgba(10,10,10,0.95)',
                backdropFilter: 'blur(20px)',
                borderBottom: '1px solid #2a2a2a',
                paddingTop: 'env(safe-area-inset-top)',
                paddingLeft: 'max(24px, env(safe-area-inset-left))',
                paddingRight: 'max(24px, env(safe-area-inset-right))',
                paddingBottom: '16px',
            }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#FFFFFF', margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <FiSearch /> Discover Events
                        </h1>

                        <button
                            onClick={handleGetLocation}
                            disabled={locating}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '8px',
                                background: filters.lat ? 'rgba(29, 185, 84, 0.1)' : '#1a1a1a',
                                border: `1px solid ${filters.lat ? '#1db954' : '#2a2a2a'}`,
                                color: filters.lat ? '#1db954' : '#FFFFFF',
                                padding: '8px 16px', borderRadius: '24px',
                                fontSize: '13px', fontWeight: '600',
                                cursor: 'pointer', transition: 'all 0.2s'
                            }}
                        >
                            {locating ? <FiLoader className="animate-spin" /> : <FiMapPin />}
                            {filters.lat ? 'Location Active' : 'Use My Location'}
                        </button>
                    </div>

                    {/* ── FILTERS ── */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>

                        {/* Status Filter */}
                        <div style={{ display: 'flex', background: '#1a1a1a', borderRadius: '24px', padding: '4px', border: '1px solid #2a2a2a' }}>
                            {STATUS_OPTIONS.map(opt => (
                                <button
                                    key={opt}
                                    onClick={() => handleFilterChange('status', opt)}
                                    style={{
                                        padding: '6px 16px', borderRadius: '20px',
                                        background: filters.status === opt ? '#FF6B00' : 'transparent',
                                        color: filters.status === opt ? '#FFF' : '#B3B3B3',
                                        border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '500',
                                        textTransform: 'capitalize'
                                    }}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>

                        {/* Price Filter */}
                        <div style={{ display: 'flex', background: '#1a1a1a', borderRadius: '24px', padding: '4px', border: '1px solid #2a2a2a' }}>
                            {PRICE_OPTIONS.map(opt => (
                                <button
                                    key={opt}
                                    onClick={() => handleFilterChange('price', opt)}
                                    style={{
                                        padding: '6px 16px', borderRadius: '20px',
                                        background: filters.price === opt ? '#1DB954' : 'transparent',
                                        color: filters.price === opt ? '#FFF' : '#B3B3B3',
                                        border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '500',
                                        textTransform: 'capitalize'
                                    }}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>

                        {/* Category Filter (Horizontal Scrollable) */}
                        <div style={{
                            display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px',
                            scrollbarWidth: 'none', msOverflowStyle: 'none'
                        }}>
                            {CATEGORIES.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => handleFilterChange('category', cat)}
                                    style={{
                                        padding: '8px 16px', borderRadius: '24px', whiteSpace: 'nowrap',
                                        background: filters.category === cat ? '#FFF' : '#1a1a1a',
                                        color: filters.category === cat ? '#000' : '#FFF',
                                        border: '1px solid #2a2a2a', cursor: 'pointer', fontSize: '13px', fontWeight: '600',
                                    }}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>

                    </div>

                    {locationError && (
                        <p style={{ color: '#FF5722', fontSize: '12px', margin: 0 }}>{locationError}</p>
                    )}

                </div>
            </div>

            {/* ── RESULTS ── */}
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
                {loading ? (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                        gap: '24px'
                    }}>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                            <div key={i} style={{
                                background: '#1a1a1a', border: '1px solid #2a2a1a',
                                borderRadius: '16px', overflow: 'hidden',
                                height: '260px'
                            }}>
                                <div style={{ height: '160px', background: '#242424', animation: 'pulse 1.5s infinite' }} />
                                <div style={{ padding: '16px' }}>
                                    {[80, 50, 70].map((w, j) => (
                                        <div key={j} style={{
                                            height: '10px', background: '#242424', borderRadius: '5px',
                                            marginBottom: '10px', width: `${w}%`,
                                            animation: 'pulse 1.5s infinite'
                                        }} />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : events.length > 0 ? (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                        gap: '24px'
                    }}>
                        {events.map((event) => (
                            <EventCard key={event.id} event={event} />
                        ))}
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '80px 20px', background: '#111', borderRadius: '24px', border: '1px dashed #333' }}>
                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔭</div>
                        <h3 style={{ color: '#FFF', fontSize: '20px', marginBottom: '8px' }}>No events found</h3>
                        <p style={{ color: '#888', fontSize: '14px' }}>
                            Try adjusting your filters or searching in a different area.
                        </p>
                    </div>
                )}
            </div>

            <style>{`
                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.4; }
                }
            `}</style>
        </div >
    )
}
