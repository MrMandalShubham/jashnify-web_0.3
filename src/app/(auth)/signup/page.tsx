'use client'

import { useState, useEffect } from 'react'
import { useSignUp, useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { FiUser, FiMail, FiLock, FiAtSign, FiEye, FiEyeOff, FiMapPin, FiArrowRight } from 'react-icons/fi'
import { FcGoogle } from 'react-icons/fc'

// Server action to sync extra location to our profiles table after sign-up
import { syncLocation } from './actions'

type Step = 1 | 2 | 3

export default function SignupPage() {
  const { isLoaded, signUp, setActive } = useSignUp()
  const { userId } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (userId) {
      router.push('/home')
    }
  }, [userId, router])

  const [step, setStep] = useState<Step>(1)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [focusedField, setFocusedField] = useState('')
  const [otpCode, setOtpCode] = useState('')

  const [formData, setFormData] = useState({
    full_name: '', username: '', location: '', email: '', password: '',
  })

  function handleChange(field: keyof typeof formData, value: string) {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  function validateStep1() {
    if (!formData.full_name.trim()) { toast.error('Enter your full name'); return false }
    if (!formData.username.trim() || formData.username.length < 3) {
      toast.error('Username must be 3+ characters'); return false
    }
    if (!/^[a-z0-9_]+$/.test(formData.username)) {
      toast.error('Username: only lowercase letters, numbers, _'); return false
    }
    return true
  }

  // ── Clerk Sign-Up (Init + Send OTP) ──
  async function handleSignupInit(e: React.FormEvent) {
    e.preventDefault()
    if (!isLoaded) return

    if (!formData.email) { toast.error('Enter your email'); return }
    if (!formData.password || formData.password.length < 8) {
      toast.error('Password must be 8+ characters'); return
    }

    setLoading(true)
    try {
      await signUp.create({
        firstName: formData.full_name.split(' ')[0] || formData.full_name,
        lastName: formData.full_name.split(' ').slice(1).join(' ') || '',
        username: formData.username.toLowerCase().trim(),
        emailAddress: formData.email.toLowerCase().trim(),
        password: formData.password,
      })

      // Send OTP to email
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' })
      toast.success('OTP sent to your email! ✉️')
      setStep(3)
    } catch (err: unknown) {
      console.error(err)
      const error = err as { errors?: { message: string, longMessage?: string }[] }
      const msg = error?.errors?.[0]?.longMessage || error?.errors?.[0]?.message || 'Signup failed'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  // ── Clerk OTP Verification ──
  async function handleVerifyOTP(e: React.FormEvent) {
    e.preventDefault()
    if (!isLoaded) return
    if (!otpCode || otpCode.length < 6) { toast.error('Enter the 6-digit OTP'); return }

    setLoading(true)
    try {
      const result = await signUp.attemptEmailAddressVerification({ code: otpCode })

      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId })
        toast.success('Account created! Welcome to Jashnify 🎉')

        // Sync custom location
        if (formData.location) {
          syncLocation(result.createdUserId || '', formData.location).catch(console.error)
        }

        router.push('/sync')
      } else {
        toast.error('Verification incomplete.')
        console.error('Clerk status:', result.status)
      }
    } catch (err: unknown) {
      const error = err as { errors?: { message: string }[] }
      const msg = error?.errors?.[0]?.message || 'Invalid OTP code'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  async function handleResendOTP() {
    if (!isLoaded) return
    try {
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' })
      toast.success('New OTP sent! ✉️')
    } catch {
      toast.error('Failed to resend OTP')
    }
  }

  // ── Google Sign Up ──
  async function handleGoogle() {
    if (!isLoaded) return
    try {
      await signUp.authenticateWithRedirect({
        strategy: 'oauth_google',
        redirectUrl: '/sso-callback',
        redirectUrlComplete: '/sync',
      })
    } catch {
      toast.error('Google sign up failed')
    }
  }

  // Password strength
  const pwStrength = formData.password.length === 0 ? 0
    : formData.password.length < 6 ? 1
      : formData.password.length < 10 ? 2
        : formData.password.length < 14 ? 3 : 4
  const pwColors = ['#2a2a2a', '#E22134', '#FFA500', '#FFD700', '#1DB954']
  const pwLabels = ['', 'Weak', 'Fair', 'Good', 'Strong']

  const inputBase: React.CSSProperties = {
    width: '100%',
    background: '#242424',
    border: '1px solid #333',
    borderRadius: '12px',
    padding: '12px 16px 12px 44px',
    color: '#FFFFFF',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.2s',
    fontFamily: 'Poppins, sans-serif',
  }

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
  }

  return (
    <div style={{ width: '100%', maxWidth: '420px' }}>
      <div style={{
        background: '#1a1a1a',
        border: '1px solid #2a2a2a',
        borderRadius: '20px',
        padding: '36px',
        boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
      }}>

        {/* Progress Bar (Only show for Step 1 & 2) */}
        {step !== 3 && (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
            {[1, 2].map(s => (
              <div key={s} style={{
                flex: 1, height: '4px', borderRadius: '4px',
                background: s <= step
                  ? 'linear-gradient(90deg, #FFD700, #FF6B00)'
                  : '#2a2a2a',
                transition: 'background 0.3s',
              }} />
            ))}
          </div>
        )}

        {/* Header */}
        <div style={{ textAlign: step === 3 ? 'center' : 'left', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#FFFFFF', margin: 0 }}>
            {step === 1 ? 'Create Account ✨' : step === 2 ? 'Almost There! 🚀' : 'Verify Email 📧'}
          </h2>
          {step !== 3 ? (
            <p style={{ fontSize: '14px', color: '#B3B3B3', marginTop: '8px' }}>
              Already have an account?{' '}
              <Link href="/signin" style={{ color: '#FF6B00', fontWeight: '600', textDecoration: 'none' }}>
                Sign In
              </Link>
            </p>
          ) : (
            <p style={{ fontSize: '14px', color: '#B3B3B3', marginTop: '8px' }}>
              We sent a 6-digit code to{' '}
              <span style={{ color: '#FF6B00', fontWeight: '600' }}>{formData.email}</span>
            </p>
          )}
        </div>

        {/* ───── STEP 1: Details ───── */}
        {step === 1 && (
          <>
            {/* Google Button */}
            <button
              onClick={handleGoogle}
              style={{
                width: '100%', display: 'flex', alignItems: 'center',
                justifyContent: 'center', gap: '10px',
                background: '#242424', border: '1px solid #333',
                borderRadius: '12px', padding: '12px 16px',
                color: '#FFFFFF', fontSize: '14px', fontWeight: '500',
                cursor: 'pointer', marginBottom: '16px',
                fontFamily: 'Poppins, sans-serif', transition: 'border-color 0.2s',
              }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = '#FF6B00')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = '#333')}
            >
              <FcGoogle size={20} />
              Continue with Google
            </button>

            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div style={{ flex: 1, height: '1px', background: '#2a2a2a' }} />
              <span style={{ fontSize: '12px', color: '#727272' }}>OR</span>
              <div style={{ flex: 1, height: '1px', background: '#2a2a2a' }} />
            </div>

            {/* Full Name */}
            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>Full Name *</label>
              <div style={{ position: 'relative' }}>
                <FiUser style={iconStyle} size={17} />
                <input
                  type="text" value={formData.full_name}
                  onChange={e => handleChange('full_name', e.target.value)}
                  placeholder="Shubham Mandal"
                  style={{ ...inputBase, borderColor: focusedField === 'full_name' ? '#FF6B00' : '#333' }}
                  onFocus={() => setFocusedField('full_name')}
                  onBlur={() => setFocusedField('')}
                />
              </div>
            </div>

            {/* Username */}
            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>Username *</label>
              <div style={{ position: 'relative' }}>
                <FiAtSign style={iconStyle} size={17} />
                <input
                  type="text" value={formData.username}
                  onChange={e => handleChange('username', e.target.value.toLowerCase())}
                  placeholder="shubham_m"
                  style={{ ...inputBase, borderColor: focusedField === 'username' ? '#FF6B00' : '#333' }}
                  onFocus={() => setFocusedField('username')}
                  onBlur={() => setFocusedField('')}
                />
              </div>
              <p style={{ fontSize: '12px', color: '#727272', marginTop: '6px', marginLeft: '4px' }}>
                jashnify.io/@{formData.username || 'you'}
              </p>
            </div>

            {/* Location */}
            <div style={{ marginBottom: '24px' }}>
              <label style={labelStyle}>
                Location{' '}
                <span style={{ color: '#727272', fontWeight: '400' }}>(optional)</span>
              </label>
              <div style={{ position: 'relative' }}>
                <FiMapPin style={iconStyle} size={17} />
                <input
                  type="text" value={formData.location}
                  onChange={e => handleChange('location', e.target.value)}
                  placeholder="Raipur, Chhattisgarh"
                  style={{ ...inputBase, borderColor: focusedField === 'location' ? '#FF6B00' : '#333' }}
                  onFocus={() => setFocusedField('location')}
                  onBlur={() => setFocusedField('')}
                />
              </div>
            </div>

            {/* Continue Button */}
            <button
              type="button"
              onClick={() => validateStep1() && setStep(2)}
              style={{
                width: '100%', fontWeight: '700',
                borderRadius: '12px', padding: '14px',
                fontSize: '15px', border: 'none', cursor: 'pointer',
                background: 'linear-gradient(135deg, #FFD700 0%, #FF6B00 55%, #E91E8C 100%)',
                color: '#000000', boxShadow: '0 6px 24px rgba(255,107,0,0.4)',
                fontFamily: 'Poppins, sans-serif', transition: 'transform 0.15s',
              }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.01)')}
              onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
            >
              Continue →
            </button>
          </>
        )}

        {/* ───── STEP 2: Email & Password ───── */}
        {step === 2 && (
          <form onSubmit={handleSignupInit}>
            {/* Email */}
            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>Email Address *</label>
              <div style={{ position: 'relative' }}>
                <FiMail style={iconStyle} size={17} />
                <input
                  type="email" value={formData.email}
                  onChange={e => handleChange('email', e.target.value)}
                  placeholder="you@example.com"
                  style={{ ...inputBase, borderColor: focusedField === 'email' ? '#FF6B00' : '#333' }}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField('')}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: '8px' }}>
              <label style={labelStyle}>Password *</label>
              <div style={{ position: 'relative' }}>
                <FiLock style={iconStyle} size={17} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={e => handleChange('password', e.target.value)}
                  placeholder="Min. 8 characters"
                  style={{ ...inputBase, paddingRight: '48px', borderColor: focusedField === 'password' ? '#FF6B00' : '#333' }}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField('')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: '14px', top: '50%',
                    transform: 'translateY(-50%)', background: 'none',
                    border: 'none', cursor: 'pointer', color: '#727272',
                  }}
                >
                  {showPassword ? <FiEyeOff size={17} /> : <FiEye size={17} />}
                </button>
              </div>

              {/* Strength bar */}
              {formData.password.length > 0 && (
                <div style={{ marginTop: '8px' }}>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} style={{
                        flex: 1, height: '4px', borderRadius: '4px',
                        background: i <= pwStrength ? pwColors[pwStrength] : '#2a2a2a',
                        transition: 'background 0.3s',
                      }} />
                    ))}
                  </div>
                  <p style={{ fontSize: '11px', color: pwColors[pwStrength], marginTop: '4px' }}>
                    {pwLabels[pwStrength]}
                  </p>
                </div>
              )}
            </div>

            {/* Terms */}
            <p style={{ fontSize: '12px', color: '#727272', margin: '16px 0 20px' }}>
              By signing up you agree to our{' '}
              <span style={{ color: '#FF6B00', cursor: 'pointer' }}>Terms</span>
              {' & '}
              <span style={{ color: '#FF6B00', cursor: 'pointer' }}>Privacy Policy</span>
            </p>

            {/* Clerk CAPTCHA Element */}
            <div id="clerk-captcha" />

            {/* Back + Submit */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setStep(1)}
                style={{
                  flex: 1, fontWeight: '600', borderRadius: '12px',
                  padding: '14px', fontSize: '14px', cursor: 'pointer',
                  background: '#242424', border: '1px solid #333', color: '#FFFFFF',
                  fontFamily: 'Poppins, sans-serif', transition: 'border-color 0.2s',
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = '#FF6B00')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = '#333')}
              >
                ← Back
              </button>
              <button
                type="submit"
                disabled={loading}
                style={{
                  flex: 2, fontWeight: '700', borderRadius: '12px',
                  padding: '14px', fontSize: '15px', border: 'none',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  background: 'linear-gradient(135deg, #FFD700 0%, #FF6B00 55%, #E91E8C 100%)',
                  color: '#000000', boxShadow: '0 6px 24px rgba(255,107,0,0.4)',
                  fontFamily: 'Poppins, sans-serif', opacity: loading ? 0.6 : 1,
                  transition: 'transform 0.15s, opacity 0.15s',
                }}
                onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = 'scale(1.01)' }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)' }}
              >
                {loading ? 'Sending OTP...' : (
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    Continue <FiArrowRight size={16} />
                  </span>
                )}
              </button>
            </div>
          </form>
        )}

        {/* ───── STEP 3: OTP Verification ───── */}
        {step === 3 && (
          <form onSubmit={handleVerifyOTP}>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ ...labelStyle, textAlign: 'center', marginBottom: '12px' }}>Enter 6-digit OTP</label>
              <input
                type="text"
                value={otpCode}
                onChange={e => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="• • • • • •"
                maxLength={6}
                style={{
                  width: '100%', padding: '16px', background: '#0a0a0a', border: '1px solid #2a2a2a',
                  borderRadius: '12px', color: '#FFFFFF', fontSize: '24px', textAlign: 'center',
                  letterSpacing: '12px', fontWeight: '700', outline: 'none', fontFamily: 'Poppins, sans-serif',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', fontWeight: '700', borderRadius: '12px',
                padding: '14px', fontSize: '15px', border: 'none',
                cursor: loading ? 'not-allowed' : 'pointer',
                background: 'linear-gradient(135deg, #FFD700 0%, #FF6B00 55%, #E91E8C 100%)',
                color: '#000000', boxShadow: '0 6px 24px rgba(255,107,0,0.4)',
                fontFamily: 'Poppins, sans-serif', opacity: loading ? 0.6 : 1,
                transition: 'transform 0.15s, opacity 0.15s',
              }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = 'scale(1.01)' }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)' }}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <span style={{
                    width: '16px', height: '16px', border: '2px solid rgba(0,0,0,0.3)',
                    borderTopColor: 'transparent', borderRadius: '50%',
                    animation: 'spin 0.7s linear infinite', display: 'inline-block',
                  }} />
                  Verifying...
                </span>
              ) : '✅ Verify & Create Account'}
            </button>

            {/* Resend + Back */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
              <button
                type="button"
                onClick={() => setStep(2)}
                style={{
                  background: 'none', border: 'none', color: '#727272', fontSize: '13px',
                  cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
                }}
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={handleResendOTP}
                style={{
                  background: 'none', border: 'none', color: '#FF6B00', fontSize: '13px',
                  cursor: 'pointer', fontWeight: '600', fontFamily: 'Poppins, sans-serif',
                }}
              >
                Resend OTP
              </button>
            </div>
          </form>
        )}

      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input::placeholder { color: #555; }
      `}</style>
    </div>
  )
}
