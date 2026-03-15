export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#0a0a0a' }}>

      {/* LEFT PANEL — Real Photo */}
      <div
        className="auth-left-panel"
        style={{
          width: '50%',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background photo */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'url(/party-bg.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center top',
          filter: 'brightness(0.55)',
        }} />

        {/* Dark gradient overlay — bottom fade to match right panel */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to right, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.7) 100%)',
        }} />

        {/* Orange glow overlay — brand feel */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to top, rgba(255,107,0,0.25) 0%, transparent 60%)',
        }} />

        {/* Content on top of photo */}
        <div style={{
          position: 'relative', zIndex: 10,
          height: '100%',
          display: 'flex', flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '48px 44px',
        }}>

          {/* Logo top-left */}
          <div>
            <h1 style={{
              fontSize: '42px', fontWeight: '800', margin: 0, lineHeight: 1,
              background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              textShadow: 'none',
            }}>Jashnify</h1>
            <p style={{
              fontSize: '11px', letterSpacing: '4px',
              textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)',
              marginTop: '6px', fontWeight: '500',
            }}>Open to Join</p>
          </div>

          {/* Bottom text */}
          <div>
            {/* Tag badge */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              background: 'rgba(255,107,0,0.2)',
              border: '1px solid rgba(255,107,0,0.5)',
              borderRadius: '100px', padding: '6px 16px',
              marginBottom: '16px',
            }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#FF6B00', display: 'inline-block' }} />
              <span style={{ color: '#FFD700', fontSize: '12px', fontWeight: '600', letterSpacing: '1px' }}>
                OPEN EVENTS NEAR YOU
              </span>
            </div>

            <h2 style={{
              fontSize: '34px', fontWeight: '800',
              color: '#FFFFFF', lineHeight: 1.25,
              margin: '0 0 12px 0',
              textShadow: '0 2px 20px rgba(0,0,0,0.5)',
            }}>
              Where Real<br />
              <span style={{
                background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>Celebrations</span><br />
              Begin
            </h2>

            <p style={{
              fontSize: '14px', color: 'rgba(255,255,255,0.65)',
              lineHeight: 1.6, maxWidth: '340px',
            }}>
              Discover open events, meet new people, and turn your free time into unforgettable experiences.
            </p>

            {/* Stats row */}
            <div style={{ display: 'flex', gap: '32px', marginTop: '28px' }}>
              {[
                { number: '10K+', label: 'Events' },
                { number: '50K+', label: 'People' },
                { number: '100+', label: 'Cities' },
              ].map(stat => (
                <div key={stat.label}>
                  <p style={{
                    fontSize: '26px', fontWeight: '800', margin: 0,
                    background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  }}>{stat.number}</p>
                  <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.55)', marginTop: '2px' }}>
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL — Form */}
      <div
        className="auth-right-panel"
        style={{
          width: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: '#111111', padding: '48px 32px',
          overflowY: 'auto',
        }}
      >
        {children}
      </div>

      <style>{`
        @media (max-width: 1024px) {
          .auth-left-panel { display: none !important; }
          .auth-right-panel { width: 100% !important; }
        }
      `}</style>
    </div>
  )
}
