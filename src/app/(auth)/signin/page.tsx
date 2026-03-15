'use client'

import { useState, useEffect } from 'react'
import { useSignIn, useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { FiUser, FiLock, FiEye, FiEyeOff } from 'react-icons/fi'
import { FcGoogle } from 'react-icons/fc'

export default function LoginPage() {
  const { isLoaded, signIn, setActive } = useSignIn()
  const { userId } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (userId) {
      router.push('/home')
    }
  }, [userId, router])

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [loading, setLoading] = useState(false)
  const [focusedField, setFocusedField] = useState('')

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    if (!isLoaded) return

    if (!identifier.trim()) { toast.error('Enter your username or email'); return }
    if (!password) { toast.error('Enter your password'); return }

    setLoading(true)

    try {
      const result = await signIn.create({
        identifier: identifier.toLowerCase().trim(),
        password: password,
      })

      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId })
        toast.success(`Welcome back! 🎉`)
        router.push('/home')
      } else {
        toast.error('Login incomplete. Please try again.')
      }
    } catch (err: unknown) {
      const error = err as { errors?: { message: string }[] }
      const msg = error?.errors?.[0]?.message || 'Invalid username or password'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  // ── Google Sign In ──
  async function handleGoogleSignIn() {
    if (!isLoaded) return
    try {
      await signIn.authenticateWithRedirect({
        strategy: 'oauth_google',
        redirectUrl: '/sso-callback',
        redirectUrlComplete: '/home',
      })
    } catch {
      toast.error('Google sign in failed')
    }
  }

  // ── STYLES ──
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
    pointerEvents: 'none',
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

        {/* ── HEADER ── */}
        <h2 style={{ fontSize: '26px', fontWeight: '700', color: '#FFFFFF', margin: 0 }}>
          Welcome Back! 👋
        </h2>
        <p style={{ fontSize: '14px', color: '#B3B3B3', marginTop: '8px', marginBottom: '28px' }}>
          Don&apos;t have an account?{' '}
          <Link href="/signup" style={{ color: '#FF6B00', fontWeight: '600', textDecoration: 'none' }}>
            Sign Up
          </Link>
        </p>

        {/* ── GOOGLE BUTTON ── */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            background: '#242424',
            border: '1px solid #333',
            borderRadius: '12px',
            padding: '12px 16px',
            color: '#FFFFFF',
            fontSize: '14px',
            fontWeight: '500',
            cursor: 'pointer',
            marginBottom: '20px',
            fontFamily: 'Poppins, sans-serif',
            transition: 'border-color 0.2s',
          }}
          onMouseEnter={e => (e.currentTarget.style.borderColor = '#FF6B00')}
          onMouseLeave={e => (e.currentTarget.style.borderColor = '#333')}
        >
          <FcGoogle size={20} />
          Continue with Google
        </button>

        {/* ── DIVIDER ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <div style={{ flex: 1, height: '1px', background: '#2a2a2a' }} />
          <span style={{ fontSize: '12px', color: '#727272', fontWeight: '500' }}>OR</span>
          <div style={{ flex: 1, height: '1px', background: '#2a2a2a' }} />
        </div>

        {/* ── FORM ── */}
        <form onSubmit={handleLogin} autoComplete="on">

          {/* Username or Email */}
          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Username or Email</label>
            <div style={{ position: 'relative' }}>
              <FiUser style={iconStyle} size={17} />
              <input
                type="text"
                value={identifier}
                onChange={e => setIdentifier(e.target.value)}
                placeholder="shubham_m or you@example.com"
                autoComplete="username"
                style={{
                  ...inputBase,
                  borderColor: focusedField === 'identifier' ? '#FF6B00' : '#333',
                }}
                onFocus={() => setFocusedField('identifier')}
                onBlur={() => setFocusedField('')}
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px',
            }}>
              <label style={{ ...labelStyle, marginBottom: 0 }}>Password</label>
            </div>
            <div style={{ position: 'relative' }}>
              <FiLock style={iconStyle} size={17} />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                style={{
                  ...inputBase,
                  paddingRight: '48px',
                  borderColor: focusedField === 'password' ? '#FF6B00' : '#333',
                }}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField('')}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#727272',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {showPassword ? <FiEyeOff size={17} /> : <FiEye size={17} />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
            <input
              type="checkbox"
              id="remember"
              checked={remember}
              onChange={e => setRemember(e.target.checked)}
              style={{
                width: '16px', height: '16px',
                cursor: 'pointer', accentColor: '#FF6B00',
              }}
            />
            <label
              htmlFor="remember"
              style={{ fontSize: '13px', color: '#B3B3B3', cursor: 'pointer', userSelect: 'none' }}
            >
              Keep me logged in
            </label>
          </div>

          {/* Clerk CAPTCHA Element */}
          <div id="clerk-captcha" />

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              fontWeight: '700',
              borderRadius: '12px',
              padding: '14px',
              fontSize: '15px',
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              background: 'linear-gradient(135deg, #FFD700 0%, #FF6B00 55%, #E91E8C 100%)',
              color: '#000000',
              boxShadow: '0 6px 24px rgba(255,107,0,0.4)',
              fontFamily: 'Poppins, sans-serif',
              opacity: loading ? 0.6 : 1,
              transition: 'transform 0.15s, opacity 0.15s',
            }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = 'scale(1.015)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)' }}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <span style={{
                  width: '16px', height: '16px',
                  border: '2px solid rgba(0,0,0,0.3)',
                  borderTopColor: 'transparent',
                  borderRadius: '50%',
                  animation: 'spin 0.7s linear infinite',
                  display: 'inline-block',
                }} />
                Signing in...
              </span>
            ) : 'Login'}
          </button>
        </form>

        {/* Bottom link */}
        <p style={{ textAlign: 'center', fontSize: '13px', color: '#727272', marginTop: '20px' }}>
          New to Jashnify?{' '}
          <Link href="/signup" style={{ color: '#FF6B00', fontWeight: '600', textDecoration: 'none' }}>
            Create a free account
          </Link>
        </p>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input::placeholder { color: #555 !important; }
        input:-webkit-autofill,
        input:-webkit-autofill:focus {
          -webkit-text-fill-color: #fff !important;
          -webkit-box-shadow: 0 0 0 1000px #242424 inset !important;
          caret-color: #fff;
        }
      `}</style>
    </div>
  )
}
