'use server'

// src/lib/events.ts
import { neon } from '@neondatabase/serverless'



export async function getEvents(filters?: {
  category?: string; city?: string; search?: string; limit?: number; offset?: number
}) {
  const sql = neon(process.env.DATABASE_URL!)
  const limit = filters?.limit || 20
  const offsetValue = filters?.offset || 0

  if (filters?.search) {
    return await sql`
      SELECT e.*, p.full_name, p.username, p.avatar_url, p.is_verified
      FROM events e LEFT JOIN profiles p ON p.id = e.host_id
      WHERE e.is_active = true AND e.title ILIKE ${'%' + filters.search + '%'}
      ORDER BY e.created_at DESC LIMIT ${limit} OFFSET ${offsetValue}
    `
  }
  if (filters?.category && filters?.category !== 'All') {
    return await sql`
      SELECT e.*, p.full_name, p.username, p.avatar_url, p.is_verified
      FROM events e LEFT JOIN profiles p ON p.id = e.host_id
      WHERE e.is_active = true AND e.category_name = ${filters.category}
      ORDER BY e.created_at DESC LIMIT ${limit} OFFSET ${offsetValue}
    `
  }
  return await sql`
    SELECT e.*, p.full_name, p.username, p.avatar_url, p.is_verified
    FROM events e LEFT JOIN profiles p ON p.id = e.host_id
    WHERE e.is_active = true
    ORDER BY e.created_at DESC LIMIT ${limit} OFFSET ${offsetValue}
  `
}

export async function getTrendingEvents(limit = 6) {
  const sql = neon(process.env.DATABASE_URL!)
  return await sql`
    SELECT e.*, p.full_name, p.username, p.avatar_url, p.is_verified
    FROM events e LEFT JOIN profiles p ON p.id = e.host_id
    WHERE e.is_active = true AND e.is_trending = true
    ORDER BY e.joined_count DESC LIMIT ${limit}
  `
}

export async function getFeaturedEvents(limit = 3) {
  const sql = neon(process.env.DATABASE_URL!)
  return await sql`
    SELECT e.*, p.full_name, p.username, p.avatar_url, p.is_verified
    FROM events e LEFT JOIN profiles p ON p.id = e.host_id
    WHERE e.is_active = true AND e.is_featured = true
    ORDER BY e.created_at DESC LIMIT ${limit}
  `
}

export async function getEvent(eventId: string) {
  const sql = neon(process.env.DATABASE_URL!)
  const rows = await sql`
    SELECT e.*, p.full_name, p.username, p.avatar_url, p.is_verified, p.bio
    FROM events e LEFT JOIN profiles p ON p.id = e.host_id
    WHERE e.id = ${eventId}
  `
  return rows[0] || null
}

// Helper for geocoding
async function getCoordinates(city: string, locationName: string): Promise<{ lat: number; lon: number } | null> {
  try {
    const query = encodeURIComponent(`${locationName}, ${city}`);
    const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1`, {
      headers: { 'User-Agent': 'Jashnify-App' }
    });
    const data = await res.json();
    if (data && data.length > 0) {
      return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
    }

    // Fallback to city only
    if (city) {
      const fallbackRes = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1`, {
        headers: { 'User-Agent': 'Jashnify-App' }
      });
      const fallbackData = await fallbackRes.json();
      if (fallbackData && fallbackData.length > 0) {
        return { lat: parseFloat(fallbackData[0].lat), lon: parseFloat(fallbackData[0].lon) };
      }
    }
  } catch (err) {
    console.error("Geocoding failed", err);
  }
  return null;
}

export async function createEvent(hostId: string, eventData: {
  title: string; description?: string
  category_name?: string; category_id?: string
  cover_image?: string; date: string; time: string; end_time?: string
  location_name: string; location_city?: string; location_address?: string
  price?: number; is_free?: boolean; capacity?: number
  tags?: string[]; is_private?: boolean
}) {
  const sql = neon(process.env.DATABASE_URL!)

  // Fetch coordinates
  const coords = await getCoordinates(eventData.location_city || '', eventData.location_name);
  const lat = coords?.lat || null;
  const lon = coords?.lon || null;

  const rows = await sql`
    INSERT INTO events (
      host_id, title, description, category_name, category_id,
      cover_image, date, time, end_time, location_name,
      location_city, location_address, price, is_free,
      capacity, tags, is_private, latitude, longitude
    ) VALUES (
      ${hostId},
      ${eventData.title},
      ${eventData.description || ''},
      ${eventData.category_name || ''},
      ${eventData.category_id || null},
      ${eventData.cover_image || ''},
      ${eventData.date},
      ${eventData.time},
      ${eventData.end_time || null},
      ${eventData.location_name},
      ${eventData.location_city || ''},
      ${eventData.location_address || ''},
      ${eventData.price ?? 0},
      ${eventData.is_free ?? true},
      ${eventData.capacity ?? 100},
      ${eventData.tags || []},
      ${eventData.is_private ?? false},
      ${lat},
      ${lon}
    )
    RETURNING *
  `
  return rows[0] || null
}

export async function joinEvent(eventId: string, userId: string) {
  const sql = neon(process.env.DATABASE_URL!)
  await sql`
    INSERT INTO event_joins (event_id, user_id)
    VALUES (${eventId}, ${userId})
    ON CONFLICT DO NOTHING
  `
}

export async function leaveEvent(eventId: string, userId: string) {
  const sql = neon(process.env.DATABASE_URL!)
  await sql`
    DELETE FROM event_joins
    WHERE event_id = ${eventId} AND user_id = ${userId}
  `
}

export async function checkJoined(eventId: string, userId: string): Promise<boolean> {
  const sql = neon(process.env.DATABASE_URL!)
  const rows = await sql`
    SELECT id FROM event_joins
    WHERE event_id = ${eventId} AND user_id = ${userId}
  `
  return rows.length > 0
}

export async function toggleSaveEvent(
  eventId: string,
  userId: string,
  isSaved: boolean
) {
  if (isSaved) {
    const sql = neon(process.env.DATABASE_URL!)
    await sql`
      DELETE FROM saved_events
      WHERE event_id = ${eventId} AND user_id = ${userId}
    `
  } else {
    const sql = neon(process.env.DATABASE_URL!)
    await sql`
      INSERT INTO saved_events (event_id, user_id)
      VALUES (${eventId}, ${userId})
      ON CONFLICT DO NOTHING
    `
  }
}

export async function checkSaved(eventId: string, userId: string): Promise<boolean> {
  const sql = neon(process.env.DATABASE_URL!)
  const rows = await sql`
    SELECT id FROM saved_events
    WHERE event_id = ${eventId} AND user_id = ${userId}
  `
  return rows.length > 0
}

export async function getMyEvents(userId: string) {
  const sql = neon(process.env.DATABASE_URL!)
  return await sql`
    SELECT * FROM events WHERE host_id = ${userId}
    ORDER BY created_at DESC
  `
}

export async function getSavedEvents(userId: string) {
  const sql = neon(process.env.DATABASE_URL!)
  return await sql`
    SELECT se.*, e.*, p.full_name, p.username, p.avatar_url
    FROM saved_events se
    JOIN events e ON e.id = se.event_id
    LEFT JOIN profiles p ON p.id = e.host_id
    WHERE se.user_id = ${userId}
    ORDER BY se.saved_at DESC
  `
}

export async function getCategories() {
  const sql = neon(process.env.DATABASE_URL!)
  return await sql`SELECT * FROM categories ORDER BY name`
}

export async function getEventComments(eventId: string) {
  const sql = neon(process.env.DATABASE_URL!)
  return await sql`
    SELECT c.*, p.full_name, p.username, p.avatar_url
    FROM comments c LEFT JOIN profiles p ON p.id = c.user_id
    WHERE c.event_id = ${eventId} AND c.parent_id IS NULL
    ORDER BY c.created_at DESC
  `
}

export async function addComment(
  eventId: string,
  userId: string,
  content: string,
  parentId?: string
) {
  const sql = neon(process.env.DATABASE_URL!)
  const rows = await sql`
    INSERT INTO comments (event_id, user_id, content, parent_id)
    VALUES (${eventId}, ${userId}, ${content}, ${parentId || null})
    RETURNING *
  `
  return rows[0] || null
}

export async function updateEvent(eventId: string, hostId: string, eventData: {
  title?: string; description?: string
  category_name?: string; category_id?: string
  cover_image?: string; date?: string; time?: string; end_time?: string
  location_name?: string; location_city?: string; location_address?: string
  price?: number; is_free?: boolean; capacity?: number
  tags?: string[]; is_private?: boolean
}) {
  const sql = neon(process.env.DATABASE_URL!)
  
  // Updating coordinates if location info is provided
  let lat = null;
  let lon = null;
  if (eventData.location_name || eventData.location_city) {
    const coords = await getCoordinates(eventData.location_city || '', eventData.location_name || '');
    if (coords) {
      lat = coords.lat;
      lon = coords.lon;
    }
  }

  const rows = await sql`
    UPDATE events SET
      title = COALESCE(${eventData.title ?? null}, title),
      description = COALESCE(${eventData.description ?? null}, description),
      category_name = COALESCE(${eventData.category_name ?? null}, category_name),
      cover_image = COALESCE(${eventData.cover_image ?? null}, cover_image),
      date = COALESCE(${eventData.date ?? null}, date),
      time = COALESCE(${eventData.time ?? null}, time),
      end_time = COALESCE(${eventData.end_time ?? null}, end_time),
      location_name = COALESCE(${eventData.location_name ?? null}, location_name),
      location_city = COALESCE(${eventData.location_city ?? null}, location_city),
      location_address = COALESCE(${eventData.location_address ?? null}, location_address),
      price = COALESCE(${eventData.price ?? null}, price),
      is_free = COALESCE(${eventData.is_free ?? null}, is_free),
      capacity = COALESCE(${eventData.capacity ?? null}, capacity),
      tags = COALESCE(${eventData.tags ?? null}, tags),
      is_private = COALESCE(${eventData.is_private ?? null}, is_private),
      latitude = COALESCE(${lat ?? null}, latitude),
      longitude = COALESCE(${lon ?? null}, longitude),
      updated_at = NOW()
    WHERE id = ${eventId} AND host_id = ${hostId}
    RETURNING *
  `
  return rows[0] || null
}

export async function deleteEvent(eventId: string, hostId: string) {
  const sql = neon(process.env.DATABASE_URL!)
  await sql`
    DELETE FROM events
    WHERE id = ${eventId} AND host_id = ${hostId}
  `
}

export async function getFollowingEvents(userId: string, limit = 10) {
  const sql = neon(process.env.DATABASE_URL!)
  return await sql`
    SELECT e.*, p.full_name, p.username, p.avatar_url, p.is_verified
    FROM events e
    JOIN follows f ON f.following_id = e.host_id
    LEFT JOIN profiles p ON p.id = e.host_id
    WHERE f.follower_id = ${userId} AND e.is_active = true
    ORDER BY e.created_at DESC LIMIT ${limit}
  `
}
