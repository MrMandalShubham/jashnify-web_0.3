'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  FiArrowLeft, FiUpload, FiX, FiCalendar, FiClock,
  FiMapPin, FiUsers, FiDollarSign, FiTag, FiAlignLeft,
  FiType, FiHome,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import { createEvent } from '@/lib/events'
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

export default function CreateEventPage() {
  const router = useRouter()
  const { user: clerkUser } = useUser()

  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [focusedField, setFocusedField] = useState('')

  const [form, setForm] = useState<FormData>({
    title: '',
    description: '',
    category_name: '',
    cover_image: '',
    date: '',
    time: '',
    end_time: '',
    location_name: '',
    location_city: '',
    location_address: '',
    price: '0',
    is_free: true,
    capacity: '100',
    tags: '',
  })

  function handleChange(field: keyof FormData, value: string | boolean) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  // ── Image Handling ──
  function handleCloudinaryUpload(url: string) {
    setForm(prev => ({ ...prev, cover_image: url }))
  }

  function removeImage() {
    setForm(prev => ({ ...prev, cover_image: '' }))
  }

  // ── Step Validation ──
  function validateStep1() {
    if (!form.title.trim()) { toast.error('Event title is required'); return false }
    if (!form.category_name) { toast.error('Select a category'); return false }
    if (!form.description.trim()) { toast.error('Description is required'); return false }
    return true
  }

  function validateStep2() {
    if (!form.date) { toast.error('Select event date'); return false }
    if (!form.time) { toast.error('Select event time'); return false }
    if (!form.location_name.trim()) { toast.error('Location name is required'); return false }
    if (!form.location_city) { toast.error('Select a city'); return false }
    return true
  }

  function validateStep3() {
    const cap = parseInt(form.capacity)
    if (!cap || cap < 1) { toast.error('Capacity must be at least 1'); return false }
    if (!form.is_free && (!form.price || parseFloat(form.price) <= 0)) {
      toast.error('Enter a valid price'); return false
    }
    return true
  }

  // ── Submit ──
  async function handleSubmit() {
    if (!validateStep3()) return

    setLoading(true)
    try {
      if (!clerkUser) { toast.error('Please login first'); router.push('/signin'); return }
      const userId = clerkUser.id
      if (!userId) { toast.error('User ID missing'); return }

      const data = await createEvent(userId, {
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

      if (!data) {
        toast.error('Failed to create event. Try again.')
      } else {
        toast.success('Event created! 🎉')
        router.push(`/events/${data.id}`)
      }
    } catch (err) {
      toast.error('Something went wrong')
    }
    setLoading(false)
  }

  // ── Styles ──
  const inputStyle = (field: string): React.CSSProperties => ({
    width: '100%',
    background: '#242424',
    border: `1px solid ${focusedField === field ? '#FF6B00' : '#333'}`,
    borderRadius: '12px',
    padding: '12px 16px 12px 44px',
    color: '#FFFFFF',
    fontSize: '14px',
    outline: 'none',
    fontFamily: 'Poppins, sans-serif',
    transition: 'border-color 0.2s',
  })

  const inputStyleNoIcon = (field: string): React.CSSProperties => ({
    ...inputStyle(field),
    padding: '12px 16px',
  })

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '13px',
    fontWeight: '500',
    color: '#B3B3B3',
    marginBottom: '8px',
  }

  const iconStyle: React.CSSProperties = {
    position: 'absolute',
    left: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#727272',
    pointerEvents: 'none',
  }

  const sectionCard: React.CSSProperties = {
    background: '#1a1a1a',
    border: '1px solid #2a2a2a',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '20px',
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', fontFamily: 'Poppins, sans-serif' }}>

      {/* ── TOP BAR ── */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(10,10,10,0.95)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid #2a2a2a',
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
            <h1 style={{ fontSize: '15px', fontWeight: '700', color: '#FFFFFF', margin: 0, lineHeight: 1 }}>
              {step === 1 ? 'Basics' : step === 2 ? 'Location' : 'Tickets'}
            </h1>
            <p style={{ fontSize: '11px', color: '#727272', margin: 0 }}>
              Step {step} of 3
            </p>
          </div>
        </div>

        {/* Step indicator */}
        <div style={{ display: 'flex', gap: '6px' }}>
          {[1, 2, 3].map(s => (
            <div
              key={s}
              style={{
                width: s === step ? '24px' : '8px',
                height: '4px', borderRadius: '4px',
                background: s <= step
                  ? 'linear-gradient(90deg, #FFD700, #FF6B00)'
                  : '#2a2a2a',
                transition: 'all 0.3s',
              }}
            />
          ))}
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div style={{ maxWidth: '720px', margin: '0 auto', padding: '32px 24px' }}>

        {/* ════════════════ STEP 1 — BASICS ════════════════ */}
        {step === 1 && (
          <div>
            <div style={{ marginBottom: '28px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#FFFFFF', margin: '0 0 4px' }}>
                🎊 Event Basics
              </h2>
              <p style={{ fontSize: '14px', color: '#727272', margin: 0 }}>
                Tell people what your event is about
              </p>
            </div>

            {/* Event Cover Image */}
            <div style={sectionCard}>
              <label style={labelStyle}>Event Cover Image</label>

              {!form.cover_image ? (
                <div style={{
                  border: '2px dashed #333',
                  borderRadius: '12px',
                  padding: '40px 20px',
                  textAlign: 'center',
                  background: '#242424',
                }}>
                  <ImageUpload onUpload={handleCloudinaryUpload} buttonText="Upload Cover Photo" />
                  <p style={{ color: '#727272', fontSize: '12px', marginTop: '12px', marginBottom: 0 }}>
                    High Res JPG, PNG, WebP · Recommended 1200×600px
                  </p>
                </div>
              ) : (
                <div style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', height: '220px', width: '100%' }}>
                  <Image
                    src={form.cover_image}
                    alt="Preview"
                    fill
                    sizes="(max-width: 768px) 100vw, 600px"
                    style={{ objectFit: 'cover' }}
                  />
                  <button
                    onClick={removeImage}
                    style={{
                      position: 'absolute', top: '12px', right: '12px',
                      background: 'rgba(0,0,0,0.7)', border: 'none',
                      borderRadius: '50%', width: '32px', height: '32px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', color: '#FFFFFF',
                    }}
                  >
                    <FiX size={16} />
                  </button>
                  <div style={{
                    position: 'absolute', bottom: '12px', left: '12px',
                    background: 'rgba(0,0,0,0.7)', borderRadius: '8px',
                    padding: '4px 10px', fontSize: '12px', color: '#1DB954',
                  }}>
                    ✓ Image ready
                  </div>
                </div>
              )}
            </div>

            {/* Title */}
            <div style={sectionCard}>
              <div style={{ marginBottom: '16px' }}>
                <label style={labelStyle}>Event Title *</label>
                <div style={{ position: 'relative' }}>
                  <FiType style={iconStyle} size={17} />
                  <input
                    type="text"
                    value={form.title}
                    onChange={e => handleChange('title', e.target.value)}
                    placeholder="e.g. Rooftop Party — Holi Special"
                    maxLength={150}
                    style={inputStyle('title')}
                    onFocus={() => setFocusedField('title')}
                    onBlur={() => setFocusedField('')}
                  />
                </div>
                <p style={{ fontSize: '11px', color: '#727272', marginTop: '4px', textAlign: 'right' }}>
                  {form.title.length}/150
                </p>
              </div>

              {/* Description */}
              <div>
                <label style={labelStyle}>Description *</label>
                <div style={{ position: 'relative' }}>
                  <FiAlignLeft style={{ ...iconStyle, top: '16px', transform: 'none' }} size={17} />
                  <textarea
                    value={form.description}
                    onChange={e => handleChange('description', e.target.value)}
                    placeholder="Tell people what to expect, who should come, what to bring..."
                    rows={5}
                    maxLength={2000}
                    style={{
                      ...inputStyleNoIcon('description'),
                      padding: '12px 16px 12px 44px',
                      resize: 'vertical',
                      lineHeight: 1.6,
                    }}
                    onFocus={() => setFocusedField('description')}
                    onBlur={() => setFocusedField('')}
                  />
                </div>
                <p style={{ fontSize: '11px', color: '#727272', marginTop: '4px', textAlign: 'right' }}>
                  {form.description.length}/2000
                </p>
              </div>
            </div>

            {/* Category */}
            <div style={sectionCard}>
              <label style={labelStyle}>Category *</label>
              <div className="category-grid" style={{ gap: '10px' }}>
                {categories.map(cat => (
                  <button
                    key={cat.label}
                    type="button"
                    onClick={() => handleChange('category_name', cat.label)}
                    style={{
                      padding: '12px 8px',
                      borderRadius: '12px',
                      border: form.category_name === cat.label
                        ? `2px solid ${cat.color}`
                        : '1px solid #2a2a2a',
                      background: form.category_name === cat.label
                        ? `${cat.color}22`
                        : '#242424',
                      cursor: 'pointer',
                      textAlign: 'center',
                      transition: 'all 0.2s',
                      fontFamily: 'Poppins, sans-serif',
                    }}
                  >
                    <div style={{ fontSize: '20px', marginBottom: '4px' }}>{cat.emoji}</div>
                    <div style={{
                      fontSize: '11px', fontWeight: '600',
                      color: form.category_name === cat.label ? cat.color : '#B3B3B3',
                    }}>
                      {cat.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div style={sectionCard}>
              <label style={labelStyle}>
                Tags{' '}
                <span style={{ color: '#727272', fontWeight: '400' }}>(optional)</span>
              </label>
              <div style={{ position: 'relative' }}>
                <FiTag style={iconStyle} size={17} />
                <input
                  type="text"
                  value={form.tags}
                  onChange={e => handleChange('tags', e.target.value)}
                  placeholder="music, dance, rooftop (comma separated)"
                  style={inputStyle('tags')}
                  onFocus={() => setFocusedField('tags')}
                  onBlur={() => setFocusedField('')}
                />
              </div>
              <p style={{ fontSize: '11px', color: '#727272', marginTop: '4px' }}>
                Separate tags with commas
              </p>
            </div>

            <button
              type="button"
              onClick={() => validateStep1() && setStep(2)}
              style={{
                width: '100%', padding: '14px',
                background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                border: 'none', borderRadius: '12px',
                color: '#000', fontSize: '15px', fontWeight: '700',
                cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
              }}
            >
              Next: Date & Location →
            </button>
          </div>
        )}

        {/* ════════════════ STEP 2 — DATE & LOCATION ════════════════ */}
        {step === 2 && (
          <div>
            <div style={{ marginBottom: '28px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#FFFFFF', margin: '0 0 4px' }}>
                📍 Date & Location
              </h2>
              <p style={{ fontSize: '14px', color: '#727272', margin: 0 }}>
                When and where is your event?
              </p>
            </div>

            {/* Date & Time */}
            <div style={sectionCard}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={labelStyle}>Date *</label>
                  <div style={{ position: 'relative' }}>
                    <FiCalendar style={iconStyle} size={17} />
                    <input
                      type="date"
                      value={form.date}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={e => handleChange('date', e.target.value)}
                      style={{
                        ...inputStyle('date'),
                        colorScheme: 'dark',
                      }}
                      onFocus={() => setFocusedField('date')}
                      onBlur={() => setFocusedField('')}
                    />
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Start Time *</label>
                  <div style={{ position: 'relative' }}>
                    <FiClock style={iconStyle} size={17} />
                    <input
                      type="time"
                      value={form.time}
                      onChange={e => handleChange('time', e.target.value)}
                      style={{
                        ...inputStyle('time'),
                        colorScheme: 'dark',
                      }}
                      onFocus={() => setFocusedField('time')}
                      onBlur={() => setFocusedField('')}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label style={labelStyle}>
                  End Time{' '}
                  <span style={{ color: '#727272', fontWeight: '400' }}>(optional)</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <FiClock style={iconStyle} size={17} />
                  <input
                    type="time"
                    value={form.end_time}
                    onChange={e => handleChange('end_time', e.target.value)}
                    style={{
                      ...inputStyle('end_time'),
                      colorScheme: 'dark',
                    }}
                    onFocus={() => setFocusedField('end_time')}
                    onBlur={() => setFocusedField('')}
                  />
                </div>
              </div>
            </div>

            {/* Location */}
            <div style={sectionCard}>
              <div style={{ marginBottom: '16px' }}>
                <label style={labelStyle}>Venue / Location Name *</label>
                <div style={{ position: 'relative' }}>
                  <FiMapPin style={iconStyle} size={17} />
                  <input
                    type="text"
                    value={form.location_name}
                    onChange={e => handleChange('location_name', e.target.value)}
                    placeholder="e.g. Skybar Lounge, Central Park"
                    style={inputStyle('location_name')}
                    onFocus={() => setFocusedField('location_name')}
                    onBlur={() => setFocusedField('')}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={labelStyle}>City *</label>
                <div style={{ position: 'relative' }}>
                  <FiMapPin style={iconStyle} size={17} />
                  <select
                    value={form.location_city}
                    onChange={e => handleChange('location_city', e.target.value)}
                    style={{
                      ...inputStyle('location_city'),
                      appearance: 'none',
                    }}
                    onFocus={() => setFocusedField('location_city')}
                    onBlur={() => setFocusedField('')}
                  >
                    <option value="" style={{ background: '#242424' }}>Select city</option>
                    {cities.map(c => (
                      <option key={c} value={c} style={{ background: '#242424' }}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={labelStyle}>
                  Full Address{' '}
                  <span style={{ color: '#727272', fontWeight: '400' }}>(optional)</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <FiMapPin style={{ ...iconStyle, top: '16px', transform: 'none' }} size={17} />
                  <textarea
                    value={form.location_address}
                    onChange={e => handleChange('location_address', e.target.value)}
                    placeholder="Full address with landmark..."
                    rows={2}
                    style={{
                      ...inputStyleNoIcon('location_address'),
                      padding: '12px 16px 12px 44px',
                      resize: 'none',
                    }}
                    onFocus={() => setFocusedField('location_address')}
                    onBlur={() => setFocusedField('')}
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setStep(1)}
                style={{
                  padding: '14px', background: '#1a1a1a',
                  border: '1px solid #2a2a2a', borderRadius: '12px',
                  color: '#FFFFFF', fontSize: '14px', fontWeight: '600',
                  cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
                }}
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => validateStep2() && setStep(3)}
                style={{
                  padding: '14px',
                  background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                  border: 'none', borderRadius: '12px',
                  color: '#000', fontSize: '14px', fontWeight: '700',
                  cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
                }}
              >
                Next: Tickets & Capacity →
              </button>
            </div>
          </div>
        )}

        {/* ════════════════ STEP 3 — TICKETS & CAPACITY ════════════════ */}
        {step === 3 && (
          <div>
            <div style={{ marginBottom: '28px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#FFFFFF', margin: '0 0 4px' }}>
                🎟️ Tickets & Capacity
              </h2>
              <p style={{ fontSize: '14px', color: '#727272', margin: 0 }}>
                Set pricing and attendance limits
              </p>
            </div>

            {/* Pricing */}
            <div style={sectionCard}>
              <label style={{ ...labelStyle, marginBottom: '16px' }}>Event Type</label>

              {/* Free / Paid toggle */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                {[
                  { label: '🆓 Free Event', value: true, desc: 'Anyone can join for free' },
                  { label: '🎟️ Paid Event', value: false, desc: 'Charge an entry fee' },
                ].map(opt => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleChange('is_free', opt.value)}
                    style={{
                      padding: '16px',
                      borderRadius: '12px',
                      border: form.is_free === opt.value
                        ? '2px solid #FF6B00'
                        : '1px solid #2a2a2a',
                      background: form.is_free === opt.value
                        ? 'rgba(255,107,0,0.1)'
                        : '#242424',
                      cursor: 'pointer',
                      textAlign: 'left',
                      fontFamily: 'Poppins, sans-serif',
                      transition: 'all 0.2s',
                    }}
                  >
                    <p style={{
                      fontSize: '14px', fontWeight: '700',
                      color: form.is_free === opt.value ? '#FF6B00' : '#FFFFFF',
                      margin: '0 0 4px',
                    }}>
                      {opt.label}
                    </p>
                    <p style={{ fontSize: '12px', color: '#727272', margin: 0 }}>
                      {opt.desc}
                    </p>
                  </button>
                ))}
              </div>

              {/* Price input — only show if paid */}
              {!form.is_free && (
                <div>
                  <label style={labelStyle}>Ticket Price (₹) *</label>
                  <div style={{ position: 'relative' }}>
                    <FiDollarSign style={iconStyle} size={17} />
                    <input
                      type="number"
                      value={form.price}
                      onChange={e => handleChange('price', e.target.value)}
                      placeholder="500"
                      min="1"
                      style={inputStyle('price')}
                      onFocus={() => setFocusedField('price')}
                      onBlur={() => setFocusedField('')}
                    />
                  </div>
                  <p style={{ fontSize: '11px', color: '#727272', marginTop: '4px' }}>
                    Payment integration coming soon — price shown as info only
                  </p>
                </div>
              )}
            </div>

            {/* Capacity */}
            <div style={sectionCard}>
              <label style={labelStyle}>Max Attendees *</label>
              <div style={{ position: 'relative' }}>
                <FiUsers style={iconStyle} size={17} />
                <input
                  type="number"
                  value={form.capacity}
                  onChange={e => handleChange('capacity', e.target.value)}
                  placeholder="100"
                  min="1"
                  max="100000"
                  style={inputStyle('capacity')}
                  onFocus={() => setFocusedField('capacity')}
                  onBlur={() => setFocusedField('')}
                />
              </div>
              <p style={{ fontSize: '11px', color: '#727272', marginTop: '4px' }}>
                Event will show "Full" when this limit is reached
              </p>
            </div>

            {/* Preview Summary */}
            <div style={{
              background: '#1a1a1a',
              border: '1px solid #2a2a2a',
              borderRadius: '16px',
              padding: '20px',
              marginBottom: '20px',
            }}>
              <p style={{ fontSize: '13px', fontWeight: '600', color: '#727272', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Event Summary
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[
                  { label: 'Title', value: form.title || '—' },
                  { label: 'Category', value: form.category_name || '—' },
                  { label: 'Date', value: form.date ? new Date(form.date).toDateString() : '—' },
                  { label: 'Time', value: form.time || '—' },
                  { label: 'Location', value: form.location_city ? `${form.location_name}, ${form.location_city}` : form.location_name || '—' },
                  { label: 'Price', value: form.is_free ? 'FREE' : `₹${form.price}` },
                  { label: 'Capacity', value: form.capacity ? `${form.capacity} people` : '—' },
                ].map(item => (
                  <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', color: '#727272' }}>{item.label}</span>
                    <span style={{ fontSize: '13px', color: '#FFFFFF', fontWeight: '500', maxWidth: '250px', textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setStep(2)}
                style={{
                  padding: '14px', background: '#1a1a1a',
                  border: '1px solid #2a2a2a', borderRadius: '12px',
                  color: '#FFFFFF', fontSize: '14px', fontWeight: '600',
                  cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
                }}
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                style={{
                  padding: '14px',
                  background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                  border: 'none', borderRadius: '12px',
                  color: '#000', fontSize: '14px', fontWeight: '700',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontFamily: 'Poppins, sans-serif',
                  opacity: loading ? 0.7 : 1,
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'center', gap: '8px',
                }}
              >
                {loading ? (
                  <>
                    <span style={{
                      width: '16px', height: '16px',
                      border: '2px solid rgba(0,0,0,0.3)',
                      borderTopColor: 'transparent',
                      borderRadius: '50%',
                      animation: 'spin 0.7s linear infinite',
                      display: 'inline-block',
                    }} />
                    {loading ? 'Creating Event...' : 'Creating Event...'}
                  </>
                ) : '🎉 Create Event'}
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        
        .category-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 10px;
        }

        @media (max-width: 600px) {
          .category-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
          input, select, textarea {
            font-size: 16px !important; /* Prevent iOS zoom */
          }
        }
        input::placeholder, textarea::placeholder { color: #555 !important; }
        input[type="date"]::-webkit-calendar-picker-indicator,
        input[type="time"]::-webkit-calendar-picker-indicator {
          filter: invert(1); cursor: pointer;
        }
        select option { background: #242424 !important; color: white; }
      `}</style>
    </div>
  )
}
