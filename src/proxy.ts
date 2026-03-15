import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

const isProtectedRoute = createRouteMatcher([
  '/profile(.*)',
  '/events/create(.*)',
  '/events/(.*)/edit(.*)',
  '/events/(.*)/manage(.*)',
  '/sync(.*)',
  '/home(.*)',
])

export default clerkMiddleware(async (auth, req) => {
  const { userId } = await auth()

  // Redirect logged-in users from landing page to home
  if (userId && req.nextUrl.pathname === '/') {
    return NextResponse.redirect(new URL('/home', req.url))
  }

  // Protect private routes
  if (isProtectedRoute(req)) {
    await auth.protect()
  }
})

export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}
