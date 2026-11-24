import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function POST(request) {
  try {
    const tenants = await request.json();
    
    if (!tenants || tenants.length === 0) {
      return NextResponse.json({ error: 'No data received' }, { status: 400 });
    }

    const db = await getConnection();

    // 1. Get all valid property IDs from the database
    const [validProps] = await db.execute('SELECT id FROM properties');
    const validPropertyIds = validProps.map(p => p.id);

    // 2. Map the data and validate property_ids
    const values = tenants.map(t => {
      let safePropertyId = null;
      
      // If the CSV has a property_id, check if it actually exists in the DB
      if (t.property_id) {
        const parsedId = parseInt(t.property_id, 10);
        if (validPropertyIds.includes(parsedId)) {
          safePropertyId = parsedId;
        }
      }

      return [
        t.first_name || 'Unknown', 
        t.last_name || 'Unknown', 
        t.phone || '0000000000', 
        t.email || null, 
        safePropertyId, // Use the validated ID or NULL
        'Active'
      ];
    });

    const query = 'INSERT INTO tenants (first_name, last_name, phone, email, property_id, status) VALUES ?';
    await db.query(query, [values]); 
    
    await db.end();
    return NextResponse.json({ success: true, count: values.length });
  } catch (error) {
    console.error("Bulk Insert Error:", error); 
    return NextResponse.json({ error: 'Database error: ' + error.message }, { status: 500 });
  }
}