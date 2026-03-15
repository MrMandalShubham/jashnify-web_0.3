import type { Metadata, Viewport } from 'next'
import { Poppins } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'
import { Toaster } from 'react-hot-toast'
import MobileBottomNav from '@/components/MobileBottomNav'
import './globals.css'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
})

export const viewport: Viewport = {
  themeColor: '#FF6B00',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
}

export const metadata: Metadata = {
  title: 'Jashnify — Discover Events Near You',
  description: 'Find and join the best events in your city',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Jashnify',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Register Service Worker for PWA
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }

  return (
    <ClerkProvider>
      <html lang="en">
        <body
          className={poppins.className}
          style={{
            margin: 0, padding: 0,
            background: '#0a0a0a',
            color: '#FFFFFF',
            fontFamily: 'Poppins, sans-serif',
          }}
        >
          {children}
          <MobileBottomNav />
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                background: '#1a1a1a',
                color: '#FFFFFF',
                border: '1px solid #2a2a2a',
                fontFamily: 'Poppins, sans-serif',
                fontSize: '14px',
              },
            }}
          />
        </body>
      </html>
    </ClerkProvider>
  )
}
