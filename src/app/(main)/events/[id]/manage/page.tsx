'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams, notFound } from 'next/navigation'
import Image from 'next/image'
import {
  FiArrowLeft, FiUsers, FiDollarSign, FiCalendar,
  FiMapPin, FiMail, FiCheckCircle, FiDownload, FiUser,
  FiTrendingUp, FiSettings, FiActivity
} from 'react-icons/fi'
import { getEvent } from '@/lib/events'
import { getEventAttendees } from '@/lib/joins'
import { useUser } from '@clerk/nextjs'
import toast from 'react-hot-toast'

export default function ManageEventPage() {
  const router = useRouter()
  const { id } = useParams()
  const { user: clerkUser, isLoaded } = useUser()

  const [event, setEvent] = useState<any>(null)
  const [attendees, setAttendees] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id || !isLoaded) return

    Promise.all([
      getEvent(id as string),
      getEventAttendees(id as string)
    ]).then(([ev, atts]) => {
      if (!ev) {
        notFound()
        return
      }
      // Check if user is host
      if (ev.host_id !== clerkUser?.id) {
        toast.error("Unauthorized access")
        router.push(`/events/${id}`)
        return
      }
      setEvent(ev)
      setAttendees(atts)
      setLoading(false)
    }).catch(err => {
      console.error(err)
      toast.error("Failed to load data")
    })
  }, [id, isLoaded, clerkUser])

  if (loading || !event) {
    return (
      <div style={{ minHeight: '100vh', background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid #2a2a2a', borderTopColor: '#FF6B00', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); }}`}</style>
      </div>
    )
  }

  const revenue = attendees.length * (event.price || 0)
  const attendanceRate = Math.round((attendees.length / (event.capacity || 100)) * 100)

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#fff', fontFamily: 'Poppins, sans-serif' }}>
      
      {/* ── HEADER ── */}
      <div style={{ 
        background: '#111', 
        borderBottom: '1px solid #222', 
        paddingTop: 'calc(24px + env(safe-area-inset-top))',
        paddingBottom: '24px'
      }}>
        <div style={{ 
          maxWidth: '1100px', 
          margin: '0 auto', 
          paddingLeft: 'max(24px, env(safe-area-inset-left))',
          paddingRight: 'max(24px, env(safe-area-inset-right))' 
        }}>
          <button onClick={() => router.back()} style={{ background: 'transparent', border: 'none', color: '#727272', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontSize: '14px' }}>
            <FiArrowLeft /> Back
          </button>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '20px' }}>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: '800', margin: '0 0 8px' }}>Manage Event</h1>
              <p style={{ color: '#727272', fontSize: '14px', margin: 0 }}>{event.title}</p>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                onClick={() => router.push(`/events/${id}/edit`)}
                style={{ background: '#1a1a1a', border: '1px solid #333', color: '#fff', padding: '8px 16px', borderRadius: '10px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <FiSettings /> Settings
              </button>
              <button 
                onClick={() => toast.success("Exporting attendee list...")}
                style={{ background: '#fff', color: '#000', border: 'none', padding: '8px 16px', borderRadius: '10px', fontSize: '13px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <FiDownload /> Export
              </button>
            </div>
          </div>
        </div>
      </div>

      <div style={{ 
        maxWidth: '1100px', 
        margin: '32px auto 100px', 
        paddingLeft: 'max(24px, env(safe-area-inset-left))',
        paddingRight: 'max(24px, env(safe-area-inset-right))' 
      }}>
        
        {/* ── STATS CARDS ── */}
        <div className="manage-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          <StatCard icon={<FiUsers color="#FF6B00" />} label="Total Registered" value={attendees.length.toString()} sub={`${attendanceRate}% of capacity`} />
          <StatCard icon={<FiDollarSign color="#1DB954" />} label="Estimated Revenue" value={`₹${revenue.toLocaleString()}`} sub={`${event.is_free ? 'Free Event' : `₹${event.price}/ticket`}`} />
          <StatCard icon={<FiActivity color="#2196F3" />} label="Event Status" value={event.is_active ? 'Online' : 'Draft'} sub="Publicly Visible" />
          <StatCard icon={<FiTrendingUp color="#E91E8C" />} label="Total Views" value="1.2k" sub="+12% since yesterday" />
        </div>

        {/* ── ATTENDEE LIST ── */}
        <div style={{ background: '#111', borderRadius: '24px', border: '1px solid #222', overflow: 'hidden' }}>
          <div style={{ padding: '24px', borderBottom: '1px solid #222', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>Attendee List</h2>
            <div style={{ fontSize: '14px', color: '#727272' }}>{attendees.length} people attending</div>
          </div>
          
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ color: '#727272', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  <th style={{ padding: '16px 24px' }}>Member</th>
                  <th style={{ padding: '16px 24px' }}>Registered On</th>
                  <th style={{ padding: '16px 24px' }}>Status</th>
                  <th style={{ padding: '16px 24px' }}>Reference</th>
                  <th style={{ padding: '16px 24px' }}></th>
                </tr>
              </thead>
              <tbody>
                {attendees.map((att, i) => (
                  <tr key={att.id} style={{ borderBottom: '1px solid #1a1a1a', transition: 'background 0.2s' }}>
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ position: 'relative', width: '40px', height: '40px', borderRadius: '50%', overflow: 'hidden', background: '#222' }}>
                          <Image src={att.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + att.username} alt="" fill />
                        </div>
                        <div>
                          <div style={{ fontWeight: '600', fontSize: '14px' }}>{att.full_name || 'Anonymous User'}</div>
                          <div style={{ fontSize: '12px', color: '#727272' }}>@{att.username}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px', fontSize: '14px', color: '#ccc' }}>
                      {new Date(att.joined_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <span style={{ background: 'rgba(29,185,84,0.1)', color: '#1DB954', padding: '4px 10px', borderRadius: '100px', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase' }}>Confirmed</span>
                    </td>
                    <td style={{ padding: '16px 24px', fontSize: '12px', color: '#727272', fontFamily: 'monospace' }}>
                      #{att.id.slice(-8).toUpperCase()}
                    </td>
                    <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                      <button style={{ background: 'transparent', border: 'none', color: '#727272', cursor: 'pointer' }} onClick={() => router.push(`/profile/${att.username}`)}>
                        <FiUser size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
                {attendees.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ padding: '60px 24px', textAlign: 'center', color: '#727272' }}>
                      <FiUsers size={40} style={{ marginBottom: '16px', opacity: 0.3 }} />
                      <p>No attendees yet. Share your event to get started!</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        tr:hover { background: rgba(255,255,255,0.02); }
        
        @media (max-width: 768px) {
          .manage-stats-grid {
             grid-template-columns: repeat(2, 1fr) !important;
          }
          thead { display: none; }
          tr { 
            display: flex; 
            flex-direction: column; 
            padding: 16px;
            gap: 12px;
          }
          td { 
            padding: 0 !important; 
            border: none !important;
          }
          td:nth-child(2), td:nth-child(4) {
            display: none;
          }
          td:last-child {
            position: absolute;
            right: 16px;
          }
        }
      `}</style>

    </div>
  )
}

function StatCard({ icon, label, value, sub }: { icon: any, label: string, value: string, subText?: string, sub?: string }) {
  return (
    <div style={{ background: '#111', border: '1px solid #222', borderRadius: '20px', padding: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
        <div style={{ width: '40px', height: '40px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
          {icon}
        </div>
        <div style={{ fontSize: '13px', color: '#727272', fontWeight: '500' }}>{label}</div>
      </div>
      <div style={{ fontSize: '28px', fontWeight: '800', marginBottom: '4px' }}>{value}</div>
      <div style={{ fontSize: '12px', color: '#727272' }}>{sub}</div>
    </div>
  )
}
