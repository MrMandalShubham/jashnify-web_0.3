'use client'

import Link from 'next/link'

export default function WelcomePage() {
    return (
        <div style={{
            minHeight: '100vh',
            background: 'radial-gradient(ellipse at top, #1a1200 0%, #0a0a0a 70%)',
            fontFamily: 'Poppins, sans-serif',
            color: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
        }}>
            {/* ── NAVBAR ── */}
            <nav className="nav-container" style={{
                position: 'fixed',
                top: 0, width: '100%',
                padding: '24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'transparent',
                zIndex: 50,
            }}>
                <div className="nav-logo" style={{
                    fontSize: '24px',
                    fontWeight: '800',
                    background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                }}>
                    Jashnify
                </div>
                <div className="nav-actions" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <Link href="/signin" className="nav-signin" style={{
                        color: '#FFFFFF', textDecoration: 'none', fontSize: '15px', fontWeight: '500'
                    }}>
                        Sign In
                    </Link>
                    <Link href="/signup" className="nav-signup" style={{
                        background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                        color: '#000', textDecoration: 'none', fontSize: '15px', fontWeight: '600',
                        padding: '8px 20px', borderRadius: '100px',
                    }}>
                        Sign Up
                    </Link>
                </div>
            </nav>

            {/* ── HERO SECTION ── */}
            <main className="hero-main" style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                paddingTop: '160px',
                paddingBottom: '80px',
                maxWidth: '1200px',
                margin: '0 auto',
                paddingLeft: '24px',
                paddingRight: '24px',
            }}>
                <div style={{
                    background: 'rgba(255,107,0,0.15)',
                    border: '1px solid rgba(255,107,0,0.3)',
                    color: '#FF6B00',
                    padding: '6px 16px',
                    borderRadius: '100px',
                    fontSize: '14px',
                    fontWeight: '600',
                    marginBottom: '24px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                }}>
                    <span>🔥</span> India's #1 Event Discovery App
                </div>

                <h1 className="hero-heading" style={{
                    fontSize: 'clamp(40px, 8vw, 64px)',
                    fontWeight: '800',
                    color: '#FFFFFF',
                    textAlign: 'center',
                    margin: '0 0 24px',
                    lineHeight: 1.1,
                    maxWidth: '800px',
                }}>
                    Don't just scroll.<br />Show up.
                </h1>

                <p className="hero-sub" style={{
                    fontSize: 'clamp(16px, 4vw, 18px)',
                    color: '#B3B3B3',
                    textAlign: 'center',
                    maxWidth: '600px',
                    margin: '0 0 40px',
                    lineHeight: 1.6,
                }}>
                    Jashnify connects you to the best parties, concerts, meetups & events in your city.
                </p>

                {/* CTA Buttons */}
                <div className="btn-group" style={{
                    display: 'flex', gap: '16px', marginBottom: '64px',
                }}>
                    <Link href="/signup" style={{
                        background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                        color: '#000',
                        textDecoration: 'none',
                        padding: '16px 32px',
                        borderRadius: '100px',
                        fontSize: '16px',
                        fontWeight: '700',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                    }}>
                        🎉 Find Events Near Me
                    </Link>
                    <button style={{
                        background: 'transparent',
                        color: '#FFFFFF',
                        border: '2px solid #FF6B00',
                        padding: '14px 32px',
                        borderRadius: '100px',
                        fontSize: '16px',
                        fontWeight: '600',
                        cursor: 'pointer',
                    }}>
                        Watch How It Works
                    </button>
                </div>

                {/* ── STATS BAR ── */}
                <div className="stats-bar" style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: '32px',
                    marginBottom: '80px',
                }}>
                    {[
                        { n: '2,400+', l: 'Events' },
                        { n: '18K+', l: 'People' },
                        { n: '50+', l: 'Cities' },
                    ].map((stat, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
                            <div style={{ textAlign: 'center' }}>
                                <p style={{
                                    fontSize: '28px', fontWeight: '800', margin: 0, color: '#FF6B00'
                                }}>
                                    {stat.n}
                                </p>
                                <p style={{
                                    fontSize: '14px', color: '#B3B3B3', margin: '4px 0 0'
                                }}>
                                    {stat.l}
                                </p>
                            </div>
                            {i < 2 && <div className="divider" style={{ width: '1px', height: '40px', background: '#333' }} />}
                        </div>
                    ))}
                </div>

                {/* ── CATEGORY CHIPS ── */}
                <div className="scroll-container" style={{
                    display: 'flex',
                    gap: '12px',
                    overflowX: 'auto',
                    maxWidth: '100vw',
                    paddingBottom: '20px',
                    marginBottom: '80px',
                }}>
                    {[
                        { l: 'Music', e: '🎵' },
                        { l: 'Parties', e: '🎉' },
                        { l: 'Outdoor', e: '🏕️' },
                        { l: 'Networking', e: '🤝' },
                        { l: 'Food', e: '🍔' },
                        { l: 'Arts', e: '🎨' },
                    ].map((cat) => (
                        <div key={cat.l} className="chip" style={{
                            background: '#1a1a1a',
                            border: '1px solid #2a2a2a',
                            padding: '12px 24px',
                            borderRadius: '100px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '15px',
                            fontWeight: '500',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            transition: 'border-color 0.2s',
                        }}>
                            <span>{cat.e}</span> {cat.l}
                        </div>
                    ))}
                </div>

                {/* ── FEATURES GRID ── */}
                <div className="features-grid" style={{
                    display: 'grid',
                    gap: '24px',
                    marginBottom: '80px',
                    width: '100%',
                }}>
                    {[
                        { t: 'Discover Events 🗺️', d: 'Find the hottest happenings near you based on your interests.' },
                        { t: 'Join Instantly ⚡', d: 'Secure your spot to free and paid events with just one click.' },
                        { t: 'Never Miss Out 🔔', d: 'Save events, share invites with friends, and add them to your calendar.' },
                    ].map((feat) => (
                        <div key={feat.t} style={{
                            background: '#1a1a1a',
                            border: '1px solid #2a2a2a',
                            padding: '32px',
                            borderRadius: '24px',
                            textAlign: 'center',
                        }}>
                            <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#FFFFFF', margin: '0 0 12px' }}>
                                {feat.t}
                            </h3>
                            <p style={{ fontSize: '15px', color: '#727272', margin: 0, lineHeight: 1.5 }}>
                                {feat.d}
                            </p>
                        </div>
                    ))}
                </div>

            </main>

            {/* ── BOTTOM CTA STRIP ── */}
            <div style={{
                background: '#0a0a0a',
                borderTop: '1px solid #1a1a1a',
                padding: '60px 24px',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '24px',
            }}>
                <h2 className="bottom-cta-heading" style={{ fontSize: '32px', fontWeight: '800', color: '#FFFFFF', margin: 0 }}>
                    Life's too short for boring weekends.
                </h2>
                <Link href="/signup" style={{
                    background: 'linear-gradient(135deg, #FFD700, #FF6B00)',
                    color: '#000',
                    textDecoration: 'none',
                    padding: '16px 40px',
                    borderRadius: '100px',
                    fontSize: '18px',
                    fontWeight: '700',
                    display: 'inline-block',
                }}>
                    Get Started Free →
                </Link>
            </div>

            <style>{`
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { display: none; }
        .chip:hover { border-color: #FF6B00 !important; }
        span.chip-hover:hover { border-color: #FF6B00 !important; }
        .features-grid { grid-template-columns: repeat(3, 1fr); }
        
        /* Mobile Navbar overrides */
        @media (max-width: 480px) {
          .nav-container { padding: 16px !important; }
          .nav-logo { font-size: 20px !important; }
          .nav-actions { gap: 12px !important; }
          .nav-signin { font-size: 14px !important; }
          .nav-signup { font-size: 14px !important; padding: 6px 16px !important; }
        }

        /* Mobile specific adjustments */
        @media (max-width: 768px) {
          main.hero-main { 
            padding-top: 100px !important; 
            padding-bottom: 40px !important;
            padding-left: 16px !important;
            padding-right: 16px !important;
            width: 100% !important;
            overflow: hidden !important;
          }
          .btn-group { 
            flex-direction: column; 
            width: 100% !important; 
            margin-bottom: 40px !important; 
            padding: 0 !important;
            gap: 12px !important;
          }
          .btn-group > a, .btn-group > button { 
             width: 100% !important; 
             text-align: center; 
             justify-content: center; 
             padding-left: 16px !important; 
             padding-right: 16px !important; 
             white-space: normal !important;
             box-sizing: border-box !important;
          }
          .stats-bar { flex-direction: column; gap: 20px !important; margin-bottom: 50px !important; }
          .divider { display: none; }
          .features-grid { grid-template-columns: 1fr; margin-bottom: 50px !important; }
          .hero-heading { font-size: 36px !important; margin-bottom: 16px !important; }
          .hero-sub { font-size: 15px !important; margin-bottom: 32px !important; }
          .bottom-cta-heading { font-size: 24px !important; }
        }
      `}</style>
        </div>
    )
}
