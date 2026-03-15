'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter, useParams, notFound } from 'next/navigation'
import Image from 'next/image'
import {
  FiArrowLeft, FiUpload, FiX, FiCalendar, FiClock,
  FiMapPin, FiUsers, FiDollarSign, FiTag, FiAlignLeft,
  FiType, FiHome, FiTrash2, FiSave, FiAlertCircle
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import { getEvent, updateEvent, deleteEvent } from '@/lib/events'
import { useUser } from '@clerk/nextjs'
import ImageUpload from '@/components/ImageUpload'

const categories = [
  { label: 'Music', emoji: '🎵', color: '#FF6B00' },
  { label: 'Nightlife', emoji: '🎉', color: '#E91E8C' },
  { label: 'Outdoor', emoji: '🏕️', color: '#1DB954' },
  { label: 'Sports', emoji: '🏃', color: '#2196F3' },
  { label: 'Arts', emoji: '🎨', color: '#9C27B0' },
  { label: 'Shows', emoji: '🎭', color: '#FF9800' },
  { label: 'Networking', emoji: '🤝', color: '#00BCD4' },
  { label: 'Food', emoji: '🍔', color: '#FF5722' },
  { label: 'Travel', emoji: '✈️', color: '#607D8B' },
  { label: 'Education', emoji: '📚', color: '#795548' },
]

const cities = [
  'Bhopal', 'Mumbai', 'Delhi', 'Bangalore', 'Pune',
  'Hyderabad', 'Jaipur', 'Indore', 'Goa', 'Raipur',
  'Jabalpur', 'Kolkata', 'Chennai', 'Ahmedabad', 'Surat',
  'Nagpur', 'Lucknow', 'Chandigarh', 'Kochi', 'Other',
]

interface FormData {
  title: string
  description: string
  category_name: string
  cover_image: string
  date: string
  time: string
  end_time: string
  location_name: string
  location_city: string
  location_address: string
  price: string
  is_free: boolean
  capacity: string
  tags: string
}

export default function EditEventPage() {
  const router = useRouter()
  const { id } = useParams()
  const { user: clerkUser, isLoaded } = useUser()

  const [form, setForm] = useState<FormData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [focusedField, setFocusedField] = useState('')

  useEffect(() => {
    if (!id || !isLoaded) return

    getEvent(id as string).then(ev => {
      if (!ev) {
        notFound()
        return
      }

      // Pre-fill form
      setForm({
        title: ev.title || '',
        description: ev.description || '',
        category_name: ev.category_name || '',
        cover_image: ev.cover_image || '',
        date: ev.date || '',
        time: ev.time || '',
        end_time: ev.end_time || '',
        location_name: ev.location_name || '',
        location_city: ev.location_city || '',
        location_address: ev.location_address || '',
        price: ev.price?.toString() || '0',
        is_free: ev.is_free ?? true,
        capacity: ev.capacity?.toString() || '100',
        tags: ev.tags?.join(', ') || '',
      })
      setLoading(false)
    })
  }, [id, isLoaded])

  async function handleUpdate() {
    if (!form || !clerkUser) return
    if (!form.title.trim()) { toast.error('Title is required'); return }
    
    setSaving(true)
    try {
      const updated = await updateEvent(id as string, clerkUser.id, {
        title: form.title.trim(),
        description: form.description.trim(),
        category_name: form.category_name,
        cover_image: form.cover_image,
        date: form.date,
        time: form.time,
        end_time: form.end_time || undefined,
        location_name: form.location_name.trim(),
        location_city: form.location_city,
        location_address: form.location_address.trim() || undefined,
        price: form.is_free ? 0 : parseFloat(form.price),
        is_free: form.is_free,
        capacity: parseInt(form.capacity),
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      })

      if (updated) {
        toast.success('Event updated successfully! ✨')
        router.push(`/events/${id}`)
      } else {
        toast.error('Failed to update event or unauthorized')
      }
    } catch (err) {
      toast.error('Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!clerkUser) return
    setDeleting(true)
    try {
      await deleteEvent(id as string, clerkUser.id)
      toast.success('Event deleted forever 🗑️')
      router.push('/events')
    } catch (err) {
      toast.error('Failed to delete event')
    } finally {
      setDeleting(false)
    }
  }

  function handleChange(field: keyof FormData, value: string | boolean) {
    if (form) setForm(prev => prev ? ({ ...prev, [field]: value }) : null)
  }

  if (loading || !form) return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '40px', height: '40px', border: '3px solid #2a2a2a', borderTopColor: '#FF6B00', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); }}`}</style>
    </div>
  )

  const sectionCard: React.CSSProperties = {
    background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '16px', padding: '24px', marginBottom: '20px',
  }

  const labelStyle: React.CSSProperties = { display: 'block', fontSize: '13px', fontWeight: '500', color: '#B3B3B3', marginBottom: '8px' }

  const inputStyle = (field: string): React.CSSProperties => ({
    width: '100%', background: '#242424', border: `1px solid ${focusedField === field ? '#FF6B00' : '#333'}`,
    borderRadius: '12px', padding: '12px 16px 12px 44px', color: '#FFFFFF', fontSize: '14px', outline: 'none', fontFamily: 'Poppins, sans-serif', transition: 'border-color 0.2s',
  })

  const iconStyle: React.CSSProperties = { position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#727272', pointerEvents: 'none' }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', fontFamily: 'Poppins, sans-serif', paddingBottom: '100px' }}>
      
      {/* ── TOP BAR ── */}
      <div style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(10,10,10,0.95)', backdropFilter: 'blur(20px)', borderBottom: '1px solid #2a2a2a', padding: '0 24px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button onClick={() => router.back()} style={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '10px', padding: '8px 12px', color: '#FFFFFF', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
            <FiArrowLeft size={16} /> Cancel
          </button>
          <h1 style={{ fontSize: '18px', fontWeight: '700', color: '#FFFFFF', margin: 0 }}>Edit Event</h1>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            style={{ background: 'rgba(226,33,52,0.1)', border: '1px solid rgba(226,33,52,0.3)', borderRadius: '10px', padding: '8px 16px', color: '#E22134', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '600' }}
          >
            <FiTrash2 size={16} /> Delete
          </button>
          <button
            onClick={handleUpdate}
            disabled={saving}
            style={{ background: 'linear-gradient(135deg, #FFD700, #FF6B00)', border: 'none', borderRadius: '100px', padding: '8px 24px', color: '#000', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '700' }}
          >
            {saving ? <div style={{ width: '16px', height: '16px', border: '2px solid rgba(0,0,0,0.2)', borderTopColor: '#000', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} /> : <FiSave size={16} />}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div style={{ maxWidth: '720px', margin: '32px auto', padding: '0 24px' }}>
        
        {/* ── BASICS ── */}
        <div style={sectionCard}>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#FFFFFF', marginBottom: '20px' }}>Basics</h3>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={labelStyle}>Title *</label>
            <div style={{ position: 'relative' }}>
              <FiType style={iconStyle} />
              <input type="text" value={form.title} onChange={e => handleChange('title', e.target.value)} style={inputStyle('title')} onFocus={() => setFocusedField('title')} onBlur={() => setFocusedField('')} />
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={labelStyle}>Description *</label>
            <textarea value={form.description} onChange={e => handleChange('description', e.target.value)} rows={5} style={{ width: '100%', background: '#242424', border: '1px solid #333', borderRadius: '12px', padding: '12px', color: '#fff', fontSize: '14px', outline: 'none', resize: 'vertical' }} />
          </div>

          <div>
            <label style={labelStyle}>Category</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '8px' }}>
              {categories.map(cat => (
                <button
                  key={cat.label}
                  onClick={() => handleChange('category_name', cat.label)}
                  style={{ padding: '8px', borderRadius: '8px', border: form.category_name === cat.label ? `2px solid ${cat.color}` : '1px solid #333', background: form.category_name === cat.label ? `${cat.color}22` : 'transparent', color: form.category_name === cat.label ? cat.color : '#727272', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
                >
                  {cat.emoji} {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── COVER IMAGE ── */}
        <div style={sectionCard}>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#FFFFFF', marginBottom: '20px' }}>Cover Image</h3>
          {form.cover_image ? (
            <div style={{ position: 'relative', height: '200px', borderRadius: '12px', overflow: 'hidden' }}>
              <Image src={form.cover_image} alt="" fill style={{ objectFit: 'cover' }} />
              <button onClick={() => handleChange('cover_image', '')} style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(0,0,0,0.7)', border: 'none', borderRadius: '50%', padding: '8px', color: '#fff', cursor: 'pointer' }}>
                <FiX />
              </button>
            </div>
          ) : (
            <ImageUpload onUpload={(url) => handleChange('cover_image', url)} buttonText="Upload New Image" />
          )}
        </div>

        {/* ── DATE & TIME ── */}
        <div style={sectionCard}>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#FFFFFF', marginBottom: '20px' }}>Date & Time</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={labelStyle}>Date</label>
              <input type="date" value={form.date} onChange={e => handleChange('date', e.target.value)} style={{ width: '100%', background: '#242424', border: '1px solid #333', borderRadius: '12px', padding: '12px', color: '#fff', colorScheme: 'dark' }} />
            </div>
            <div>
              <label style={labelStyle}>Time</label>
              <input type="time" value={form.time} onChange={e => handleChange('time', e.target.value)} style={{ width: '100%', background: '#242424', border: '1px solid #333', borderRadius: '12px', padding: '12px', color: '#fff', colorScheme: 'dark' }} />
            </div>
          </div>
        </div>

        {/* ── LOCATION ── */}
        <div style={sectionCard}>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#FFFFFF', marginBottom: '20px' }}>Location</h3>
          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Venue Name</label>
            <input type="text" value={form.location_name} onChange={e => handleChange('location_name', e.target.value)} style={{ width: '100%', background: '#242424', border: '1px solid #333', borderRadius: '12px', padding: '12px', color: '#fff' }} />
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>City</label>
            <select value={form.location_city} onChange={e => handleChange('location_city', e.target.value)} style={{ width: '100%', background: '#242424', border: '1px solid #333', borderRadius: '12px', padding: '12px', color: '#fff' }}>
              {cities.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Address</label>
            <input type="text" value={form.location_address} onChange={e => handleChange('location_address', e.target.value)} style={{ width: '100%', background: '#242424', border: '1px solid #333', borderRadius: '12px', padding: '12px', color: '#fff' }} />
          </div>
        </div>

        {/* ── CAPACITY & PRICE ── */}
        <div style={sectionCard}>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#FFFFFF', marginBottom: '20px' }}>Tickets</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={labelStyle}>Capacity</label>
              <input type="number" value={form.capacity} onChange={e => handleChange('capacity', e.target.value)} style={{ width: '100%', background: '#242424', border: '1px solid #333', borderRadius: '12px', padding: '12px', color: '#fff' }} />
            </div>
            <div>
              <label style={labelStyle}>Price (₹)</label>
              <input type="number" value={form.price} onChange={e => handleChange('price', e.target.value)} style={{ width: '100%', background: '#242424', border: '1px solid #333', borderRadius: '12px', padding: '12px', color: '#fff' }} disabled={form.is_free} />
            </div>
          </div>
          <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input type="checkbox" checked={form.is_free} onChange={e => handleChange('is_free', e.target.checked)} id="isFree" />
            <label htmlFor="isFree" style={{ color: '#fff', fontSize: '14px' }}>This is a free event</label>
          </div>
        </div>

      </div>

      {/* ── DELETE MODAL ── */}
      {showDeleteConfirm && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div style={{ background: '#1a1a1a', border: '1px solid #E22134', borderRadius: '24px', padding: '32px', maxWidth: '400px', width: '100%', textAlign: 'center' }}>
            <div style={{ width: '64px', height: '64px', background: 'rgba(226,33,52,0.1)', color: '#E22134', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <FiAlertCircle size={32} />
            </div>
            <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#fff', marginBottom: '12px' }}>Delete Event?</h2>
            <p style={{ color: '#727272', fontSize: '14px', marginBottom: '32px', lineHeight: 1.6 }}>
              This action cannot be undone. All attendee records and comments will be permanently removed.
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => setShowDeleteConfirm(false)} style={{ flex: 1, padding: '14px', borderRadius: '14px', border: '1px solid #2a2a2a', background: 'transparent', color: '#fff', fontWeight: '600', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleDelete} disabled={deleting} style={{ flex: 1, padding: '14px', borderRadius: '14px', border: 'none', background: '#E22134', color: '#fff', fontWeight: '700', cursor: 'pointer' }}>
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); }}`}</style>

    </div>
  )
}
