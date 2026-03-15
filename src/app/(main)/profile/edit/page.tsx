'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  FiArrowLeft, FiUser, FiMapPin,
  FiUpload, FiSave, FiAlignLeft,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import { useUser } from '@clerk/nextjs'
import { updateProfile, getProfile } from '@/lib/profile'

// Using 'bottts' (robots) or 'avataaars' for a more fun, colorful Jashnify vibe
const AVATARS = Array.from({ length: 30 }, (_, i) =>
  `https://api.dicebear.com/9.x/avataaars/svg?seed=JashnifyParty_${i + 1}&backgroundColor=ffba08,ff6b00,1a1a1a&backgroundType=gradientLinear`
)

export default function EditProfilePage() {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState('')
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [focused, setFocused] = useState('')
  const [userId, setUserId] = useState('')

  const [form, setForm] = useState({
    full_name: '',
    bio: '',
    location: '',
    avatar_url: '',
  })

  const { user } = useUser()

  // Load current user data
  useEffect(() => {
    if (!user) {
      if (user === null) router.push('/signin')
      return
    }
    setUserId(user.id)
    getProfile(user.id).then(profile => {
      setForm({
        full_name: profile?.full_name || '',
        bio: profile?.bio || '',
        location: profile?.location || '',
        avatar_url: profile?.avatar_url || '',
      })
      setAvatarPreview(profile?.avatar_url || '')
      setLoading(false)
    })
  }, [user, router])

  function handleChange(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function handleAvatarSelect(url: string) {
    setAvatarPreview(url)
    setForm(prev => ({ ...prev, avatar_url: url }))
  }

  async function handleSave() {
    if (!form.full_name.trim()) { toast.error('Name is required'); return }
    setSaving(true)

    const profileRes = await updateProfile(userId, {
      full_name: form.full_name.trim(),
      bio: form.bio.trim(),
      city: form.location.trim(),
      avatar_url: form.avatar_url,
    })

    if (!profileRes) {
      toast.error('Failed to update profile')
    } else {
      toast.success('Profile updated! ✅')
      router.back()
    }
    setSaving(false)
  }

  const inputStyle = (field: string): React.CSSProperties => ({
    width: '100%',
    background: '#242424',
    border: `1px solid ${focused === field ? '#FF6B00' : '#333'}`,
    borderRadius: '12px',
    padding: '12px 16px 12px 44px',
    color: '#FFFFFF',
    fontSize: '14px',
    outline: 'none',
    fontFamily: 'Poppins, sans-serif',
    transition: 'border-color 0.2s',
  })

  const iconStyle: React.CSSProperties = {
    position: 'absolute', left: '14px',
    top: '50%', transform: 'translateY(-50%)',
    color: '#727272', pointerEvents: 'none',
  }

  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: '13px',
    fontWeight: '500', color: '#B3B3B3', marginBottom: '8px',
  }

  const card: React.CSSProperties = {
    background: '#1a1a1a', border: '1px solid #2a2a2a',
    borderRadius: '16px', padding: '24px', marginBottom: '16px',
  }

  if (loading) return (
    <div style={{
      minHeight: '100vh', background: '#0a0a0a',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        width: '40px', height: '40px',
        border: '3px solid #2a2a2a', borderTopColor: '#FF6B00',
        borderRadius: '50%', animation: 'spin 0.7s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); }}`}</style>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', fontFamily: 'Poppins, sans-serif' }}>

      {/* ── TOP BAR ── */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(10,10,10,0.95)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid #2a2a2a',
        padding: '0 24px', height: '64px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <button
            onClick={() => router.back()}
            style={{
              background: '#1a1a1a', border: '1px solid #2a2a2a',
              borderRadius: '10px', padding: '7px 14px',
              color: '#FFFFFF', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '6px',
              fontSize: '13px', fontFamily: 'Poppins, sans-serif',
            }}
          >
            <FiArrowLeft size={15} /> Back
          </button>
          <h1 style={{ fontSize: '18px', fontWeight: '700', color: '#FFFFFF', margin: 0 }}>
            Edit Profile
          </h1>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '9px 20px',
            background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
            border: 'none', borderRadius: '10px',
            color: '#000', fontSize: '14px', fontWeight: '700',
            cursor: saving ? 'not-allowed' : 'pointer',
            fontFamily: 'Poppins, sans-serif',
            opacity: saving ? 0.7 : 1,
          }}
        >
          {saving ? (
            <>
              <span style={{
                width: '14px', height: '14px',
                border: '2px solid rgba(0,0,0,0.3)',
                borderTopColor: 'transparent', borderRadius: '50%',
                animation: 'spin 0.7s linear infinite', display: 'inline-block',
              }} />
              {uploading ? 'Uploading...' : 'Saving...'}
            </>
          ) : (
            <><FiSave size={14} /> Save Changes</>
          )}
        </button>
      </div>

      {/* ── FORM ── */}
      <div style={{ maxWidth: '560px', margin: '0 auto', padding: '32px 24px' }}>

        <div style={{ marginBottom: '28px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#FFFFFF', margin: '0 0 4px' }}>
            Your Profile
          </h2>
          <p style={{ fontSize: '14px', color: '#727272', margin: 0 }}>
            Update your public profile information
          </p>
        </div>

        {/* ── AVATAR ── */}
        <div style={card}>
          <label style={labelStyle}>Profile Photo</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>

            {/* Avatar preview */}
            <div style={{
              width: '80px', height: '80px', borderRadius: '50%',
              background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '28px', fontWeight: '800', color: '#000',
              overflow: 'hidden', flexShrink: 0,
              border: '3px solid #2a2a2a', position: 'relative',
            }}>
              {avatarPreview ? (
                <Image
                  src={avatarPreview}
                  alt="Avatar"
                  fill
                  sizes="80px"
                  style={{ objectFit: 'cover' }}
                />
              ) : (
                form.full_name?.[0]?.toUpperCase() || '?'
              )}
            </div>

            <div style={{ flex: 1 }}>
              <p style={{ fontSize: '13px', color: '#B3B3B3', marginBottom: '12px' }}>
                Choose your graphic avatar:
              </p>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(48px, 1fr))',
                gap: '8px',
                maxHeight: '160px',
                overflowY: 'auto',
                paddingRight: '6px',
              }}>
                {AVATARS.map((url, i) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => handleAvatarSelect(url)}
                    style={{
                      width: '48px', height: '48px',
                      borderRadius: '50%',
                      background: '#1a1a1a',
                      border: form.avatar_url === url || avatarPreview === url
                        ? '2px solid #FF6B00'
                        : '2px solid transparent',
                      cursor: 'pointer',
                      position: 'relative',
                      overflow: 'hidden',
                      transition: 'transform 0.2s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    <Image src={url} alt={`Avatar ${i}`} fill sizes="48px" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        {/* ── BASIC INFO ── */}
        <div style={card}>
          <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#727272', margin: '0 0 20px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Basic Info
          </h3>

          {/* Full Name */}
          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Full Name *</label>
            <div style={{ position: 'relative' }}>
              <FiUser style={iconStyle} size={16} />
              <input
                type="text"
                value={form.full_name}
                onChange={e => handleChange('full_name', e.target.value)}
                placeholder="Your full name"
                maxLength={80}
                style={inputStyle('full_name')}
                onFocus={() => setFocused('full_name')}
                onBlur={() => setFocused('')}
              />
            </div>
          </div>

          {/* Location */}
          <div>
            <label style={labelStyle}>Location</label>
            <div style={{ position: 'relative' }}>
              <FiMapPin style={iconStyle} size={16} />
              <input
                type="text"
                value={form.location}
                onChange={e => handleChange('location', e.target.value)}
                placeholder="e.g. Jabalpur, Madhya Pradesh"
                style={inputStyle('location')}
                onFocus={() => setFocused('location')}
                onBlur={() => setFocused('')}
              />
            </div>
          </div>
        </div>

        {/* ── BIO ── */}
        <div style={card}>
          <label style={labelStyle}>Bio</label>
          <div style={{ position: 'relative' }}>
            <FiAlignLeft
              style={{ ...iconStyle, top: '14px', transform: 'none' }}
              size={16}
            />
            <textarea
              value={form.bio}
              onChange={e => handleChange('bio', e.target.value)}
              placeholder="Tell people a little about yourself..."
              rows={4}
              maxLength={300}
              style={{
                ...inputStyle('bio'),
                padding: '12px 16px 12px 44px',
                resize: 'vertical', lineHeight: 1.6,
              }}
              onFocus={() => setFocused('bio')}
              onBlur={() => setFocused('')}
            />
          </div>
          <p style={{ fontSize: '11px', color: '#727272', marginTop: '4px', textAlign: 'right' }}>
            {form.bio.length}/300
          </p>
        </div>

        {/* ── SAVE BUTTON ── */}
        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            width: '100%', padding: '14px',
            background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
            border: 'none', borderRadius: '12px',
            color: '#000', fontSize: '15px', fontWeight: '700',
            cursor: saving ? 'not-allowed' : 'pointer',
            fontFamily: 'Poppins, sans-serif',
            opacity: saving ? 0.7 : 1,
            display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: '8px',
          }}
        >
          {saving ? (
            <>
              <span style={{
                width: '16px', height: '16px',
                border: '2px solid rgba(0,0,0,0.3)',
                borderTopColor: 'transparent',
                borderRadius: '50%',
                animation: 'spin 0.7s linear infinite',
                display: 'inline-block',
              }} />
              {uploading ? 'Uploading photo...' : 'Saving...'}
            </>
          ) : (
            <><FiSave size={16} /> Save Changes</>
          )}
        </button>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input::placeholder, textarea::placeholder { color: #555 !important; }
      `}</style>
    </div>
  )
}
