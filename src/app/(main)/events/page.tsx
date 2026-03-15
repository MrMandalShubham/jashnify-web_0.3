'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { getProfileByUsername } from '@/lib/profile'
import { getMyEvents } from '@/lib/events'
import { getUserJoinedEvents } from '@/lib/joins'
import EventCard from '@/components/EventCard'
import { FiCalendar, FiPlusCircle, FiCompass } from 'react-icons/fi'

type Tab = 'joined' | 'hosting'

export default function EventsPage() {
    const router = useRouter()
    const { user: clerkUser, isLoaded } = useUser()

    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState<Tab>('joined')
    const [hostedEvents, setHostedEvents] = useState<any[]>([])
    const [joinedEvents, setJoinedEvents] = useState<any[]>([])

    useEffect(() => {
        if (!isLoaded) return

        if (!clerkUser) {
            setLoading(false)
            return
        }

        // Fetch user profile from Clerk username to get our DB user ID
        // (Assuming clerkUser.id matches profiles.id but we'll fetch via username to be safe, like profile page does)
        const fetchEvents = async () => {
            try {
                const username = clerkUser.username
                if (!username) return

                const profileRes = await getProfileByUsername(username)
                if (!profileRes) return

                const profileId = profileRes.id
                const [hosted, joined] = await Promise.all([
                    getMyEvents(profileId),
                    getUserJoinedEvents(profileId),
                ])

                setHostedEvents(hosted || [])
                setJoinedEvents((joined || []).map((j: any) => j.event).filter(Boolean))
            } catch (err) {
                console.error('Failed to load events', err)
            } finally {
                setLoading(false)
            }
        }

        fetchEvents()
    }, [isLoaded, clerkUser])

    // ── LOADING ──
    if (loading || !isLoaded) return (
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
                <p style={{ color: '#727272', fontSize: '14px' }}>Loading your events...</p>
            </div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); }}`}</style>
        </div>
    )

    if (!clerkUser) {
        return (
            <div style={{
                minHeight: '100vh', background: '#0a0a0a', fontFamily: 'Poppins, sans-serif',
                display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px'
            }}>
                <div style={{ textAlign: 'center' }}>
                    <h2 style={{ fontSize: '24px', color: '#fff', marginBottom: '16px' }}>Please sign in to view your events</h2>
                    <button
                        onClick={() => router.push('/signin')}
                        style={{
                            background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                            color: '#000', border: 'none', borderRadius: '100px',
                            padding: '12px 32px', fontSize: '16px', fontWeight: '700',
                            cursor: 'pointer'
                        }}
                    >
                        Sign In
                    </button>
                </div>
            </div>
        )
    }

    const displayEvents = activeTab === 'hosting' ? hostedEvents : joinedEvents

    return (
        <div style={{ minHeight: '100vh', background: '#0a0a0a', fontFamily: 'Poppins, sans-serif', paddingBottom: '100px' }}>
            {/* ── HEADER BANNER ── */}
            <div style={{
                padding: '60px 24px 40px',
                background: 'linear-gradient(135deg, rgba(255,107,0,0.1) 0%, rgba(10,10,10,1) 100%)',
                borderBottom: '1px solid #1a1a1a',
                position: 'relative', overflow: 'hidden'
            }}>
                {/* Decorative elements */}
                <div style={{
                    position: 'absolute', top: '-50px', right: '-50px',
                    width: '300px', height: '300px', borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(233,30,140,0.1), transparent 70%)',
                    pointerEvents: 'none'
                }} />
                <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
                    <h1 style={{ fontSize: '36px', fontWeight: '800', color: '#FFFFFF', margin: '0 0 12px' }}>
                        My Events
                    </h1>
                    <p style={{ fontSize: '16px', color: '#B3B3B3', margin: 0, maxWidth: '600px', lineHeight: 1.6 }}>
                        Manage the events you've joined and the ones you're hosting. Bring people together and create unforgettable experiences.
                    </p>
                </div>
            </div>

            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>

                {/* ── TABS ── */}
                <div style={{
                    display: 'flex', gap: '8px',
                    background: '#1a1a1a', border: '1px solid #2a2a2a',
                    borderRadius: '16px', padding: '6px',
                    marginBottom: '32px',
                    maxWidth: 'fit-content'
                }}>
                    {[
                        { key: 'joined', label: '🎟️ Joined', count: joinedEvents.length },
                        { key: 'hosting', label: '🎪 Hosting', count: hostedEvents.length },
                    ].map(tab => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key as Tab)}
                            style={{
                                padding: '12px 24px',
                                borderRadius: '12px', border: 'none',
                                background: activeTab === tab.key
                                    ? 'linear-gradient(135deg, #2a2a2a, #333333)'
                                    : 'transparent',
                                color: activeTab === tab.key ? '#FFFFFF' : '#727272',
                                fontSize: '15px', fontWeight: '600',
                                cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
                                transition: 'all 0.3s ease',
                                display: 'flex', alignItems: 'center', gap: '8px'
                            }}
                        >
                            {tab.label}
                            <span style={{
                                background: activeTab === tab.key
                                    ? 'linear-gradient(135deg, #FFD700, #FF6B00)'
                                    : '#2a2a2a',
                                color: activeTab === tab.key ? '#000' : '#727272',
                                borderRadius: '100px',
                                padding: '2px 8px',
                                fontSize: '12px',
                                fontWeight: '700'
                            }}>
                                {tab.count}
                            </span>
                        </button>
                    ))}
                </div>

                {/* ── EVENTS LIST ── */}
                {displayEvents.length === 0 ? (
                    <div style={{
                        textAlign: 'center', padding: '80px 20px',
                        background: 'linear-gradient(180deg, #121212 0%, #0a0a0a 100%)',
                        border: '1px solid #2a2a2a',
                        borderRadius: '24px',
                    }}>
                        <div style={{
                            width: '80px', height: '80px', margin: '0 auto 24px',
                            background: 'rgba(255,107,0,0.1)', borderRadius: '50%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#FF6B00'
                        }}>
                            {activeTab === 'hosting' ? <FiPlusCircle size={32} /> : <FiCompass size={32} />}
                        </div>

                        <h3 style={{ fontSize: '24px', fontWeight: '700', color: '#FFFFFF', margin: '0 0 12px' }}>
                            {activeTab === 'hosting'
                                ? "You aren't hosting any events"
                                : "You haven't joined any events"}
                        </h3>
                        <p style={{ fontSize: '16px', color: '#727272', margin: '0 0 32px', maxWidth: '400px', marginLeft: 'auto', marginRight: 'auto' }}>
                            {activeTab === 'hosting'
                                ? 'Ready to bring people together? Create your first event and start managing it here.'
                                : 'Looking for something to do? Explore upcoming events and join the fun.'}
                        </p>
                        <button
                            onClick={() => router.push(activeTab === 'hosting' ? '/events/create' : '/')}
                            style={{
                                padding: '14px 32px',
                                background: activeTab === 'hosting'
                                    ? 'linear-gradient(135deg, #FFD700, #FF6B00)'
                                    : '#FFFFFF',
                                border: 'none', borderRadius: '100px',
                                color: '#000', fontWeight: '700',
                                cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
                                fontSize: '16px',
                                transition: 'transform 0.2s',
                                boxShadow: '0 8px 20px rgba(0,0,0,0.2)'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            {activeTab === 'hosting' ? 'Create Event' : 'Explore Events'}
                        </button>
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                        gap: '24px',
                    }}>
                        {displayEvents.map((event: any) => (
                            <div key={event.id} style={{ position: 'relative' }}>
                                <EventCard event={event} />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
