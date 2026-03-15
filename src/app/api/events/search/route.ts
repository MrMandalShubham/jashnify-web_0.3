import { NextRequest, NextResponse } from 'next/server';
import { Pool } from '@neondatabase/serverless';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const lat = searchParams.get('lat') ? parseFloat(searchParams.get('lat')!) : null;
        const lon = searchParams.get('lon') ? parseFloat(searchParams.get('lon')!) : null;
        const status = searchParams.get('status') || 'all'; // ongoing, upcoming, completed, all
        const category = searchParams.get('category') || 'All';
        const priceMode = searchParams.get('price'); // free, paid, all
        const limit = parseInt(searchParams.get('limit') || '20');
        const offset = parseInt(searchParams.get('offset') || '0');

        // Get client's current date and time to handle timezone properly
        const clientDateStr = searchParams.get('currentDate') || new Date().toISOString().split('T')[0];
        const clientTimeStr = searchParams.get('currentTime') || new Date().toISOString().split('T')[1].substring(0, 5);

        const pool = new Pool({ connectionString: process.env.DATABASE_URL! });

        // Build the query fragments
        let selectClause = `SELECT e.*, p.full_name, p.username, p.avatar_url, p.is_verified, p.bio`;
        let fromClause = `FROM events e LEFT JOIN profiles p ON p.id = e.host_id`;
        let whereClauses: string[] = [`e.is_active = true`];
        let orderClause = `ORDER BY e.created_at DESC`;
        const params: any[] = [];
        let paramIndex = 1;

        // Distance calculation
        if (lat !== null && lon !== null && !isNaN(lat) && !isNaN(lon)) {
            selectClause += `, (6371 * acos(cos(radians($${paramIndex})) * cos(radians(e.latitude)) * cos(radians(e.longitude) - radians($${paramIndex + 1})) + sin(radians($${paramIndex})) * sin(radians(e.latitude)))) AS distance`;
            params.push(lat, lon);
            paramIndex += 2;
            // Filter out events without coordinates just in case
            whereClauses.push(`e.latitude IS NOT NULL AND e.longitude IS NOT NULL`);
            // If price is paid, user wants price ascending. Else sort by distance.
            if (priceMode === 'paid') {
                orderClause = `ORDER BY e.price ASC, distance ASC`;
            } else {
                orderClause = `ORDER BY distance ASC, e.date ASC`;
            }
        } else {
            if (priceMode === 'paid') {
                orderClause = `ORDER BY e.price ASC, e.date ASC`;
            } else {
                orderClause = `ORDER BY e.date ASC, e.time ASC`;
            }
        }

        // Status filtering
        if (status === 'ongoing') {
            whereClauses.push(`e.date = $${paramIndex} AND e.time <= $${paramIndex + 1} AND COALESCE(e.end_time, '23:59') >= $${paramIndex + 1}`);
            params.push(clientDateStr, clientTimeStr);
            paramIndex += 2;
        } else if (status === 'upcoming') {
            whereClauses.push(`(e.date > $${paramIndex} OR (e.date = $${paramIndex} AND e.time > $${paramIndex + 1}))`);
            params.push(clientDateStr, clientTimeStr);
            paramIndex += 2;
        } else if (status === 'completed') {
            whereClauses.push(`(e.date < $${paramIndex} OR (e.date = $${paramIndex} AND COALESCE(e.end_time, e.time) < $${paramIndex + 1}))`);
            params.push(clientDateStr, clientTimeStr);
            paramIndex += 2;
        }

        // Category filtering
        if (category && category !== 'All') {
            whereClauses.push(`e.category_name = $${paramIndex}`);
            params.push(category);
            paramIndex++;
        }

        // Price filtering
        if (priceMode === 'free') {
            whereClauses.push(`e.is_free = true`);
        } else if (priceMode === 'paid') {
            whereClauses.push(`e.is_free = false`);
        }

        // Pagination
        params.push(limit, offset);
        const limitOffsetClause = `LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;

        const finalQuery = `
      ${selectClause}
      ${fromClause}
      WHERE ${whereClauses.join(' AND ')}
      ${orderClause}
      ${limitOffsetClause}
    `;

        // Execute raw query using Pool
        const { rows } = await pool.query(finalQuery, params);

        // Clean up
        await pool.end();

        return NextResponse.json(rows);
    } catch (error: any) {
        console.error('Search API Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
