import { Webhook } from 'svix'
import { headers } from 'next/headers'
import { neon } from '@neondatabase/serverless'

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET
  if (!WEBHOOK_SECRET) {
    return new Response('Missing webhook secret', { status: 400 })
  }

  const headerPayload  = await headers()
  const svix_id        = headerPayload.get('svix-id')
  const svix_timestamp = headerPayload.get('svix-timestamp')
  const svix_signature = headerPayload.get('svix-signature')

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Missing svix headers', { status: 400 })
  }

  const payload = await req.json()
  const body    = JSON.stringify(payload)
  const wh      = new Webhook(WEBHOOK_SECRET)

  let evt: { type: string; data: Record<string, unknown> }
  try {
    evt = wh.verify(body, {
      'svix-id':        svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    }) as typeof evt
  } catch {
    return new Response('Invalid signature', { status: 400 })
  }

  // ── Handle user.created ──
  if (evt.type === 'user.created') {
    const sql = neon(process.env.DATABASE_URL!)
    const {
      id,
      email_addresses,
      first_name,
      last_name,
      image_url,
      username,
    } = evt.data as {
      id:               string
      email_addresses:  { email_address: string }[]
      first_name?:      string
      last_name?:       string
      image_url?:       string
      username?:        string
    }

    const fullName  = [first_name, last_name].filter(Boolean).join(' ').trim()
    const email     = email_addresses?.[0]?.email_address || ''
    const uname     = username || email.split('@')[0] + '_' + id.slice(-4)
    const avatarUrl = image_url || ''

    try {
      await sql`
        INSERT INTO profiles (id, full_name, username, email, avatar_url)
        VALUES (${id}, ${fullName}, ${uname}, ${email}, ${avatarUrl})
        ON CONFLICT (id) DO UPDATE SET
          full_name  = EXCLUDED.full_name,
          email      = EXCLUDED.email,
          avatar_url = EXCLUDED.avatar_url,
          updated_at = NOW()
      `
      console.log('✅ Profile created for:', id)
    } catch (err) {
      console.error('❌ DB error:', err)
      return new Response('DB error', { status: 500 })
    }
  }

  // ── Handle user.updated ──
  if (evt.type === 'user.updated') {
    const sql = neon(process.env.DATABASE_URL!)
    const { id, image_url, first_name, last_name } = evt.data as {
      id:          string
      image_url?:  string
      first_name?: string
      last_name?:  string
    }

    const fullName = [first_name, last_name].filter(Boolean).join(' ').trim()

    try {
      await sql`
        UPDATE profiles SET
          full_name  = ${fullName},
          avatar_url = ${image_url || ''},
          updated_at = NOW()
        WHERE id = ${id}
      `
    } catch (err) {
      console.error('❌ DB update error:', err)
    }
  }

  return new Response('OK', { status: 200 })
}
