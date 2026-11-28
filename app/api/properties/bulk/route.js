import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function POST(request) {
  const db = await getConnection();
  try {
    const rows = await request.json();
    if (!rows || rows.length === 0) return NextResponse.json({ error: 'No data' }, { status: 400 });

    // 1. Group rows by property_no
    const groupedProperties = {};
    rows.forEach(row => {
      if (!groupedProperties[row.property_no]) {
        groupedProperties[row.property_no] = {
          property_no: row.property_no,
          property_name: row.property_name,
          location: row.location,
          units: []
        };
      }
      if (row.unit_number && row.rent_amount) {
        groupedProperties[row.property_no].units.push({
          unit_number: row.unit_number,
          unit_type: row.unit_type || 'Standard',
          rent_amount: parseFloat(row.rent_amount),
          status: 'Available'
        });
      }
    });

    // 2. Insert each property and its units
    let propertiesCount = 0;
    for (const propData of Object.values(groupedProperties)) {
      // Check if property already exists
      const [existing] = await db.execute('SELECT id FROM properties WHERE property_no = ?', [propData.property_no]);
      let propId;

      if (existing.length > 0) {
        propId = existing[0].id; // Use existing ID
      } else {
        const [result] = await db.execute(
          'INSERT INTO properties (property_no, property_name, location) VALUES (?, ?, ?)',
          [propData.property_no, propData.property_name, propData.location]
        );
        propId = result.insertId;
        propertiesCount++;
      }

      if (propData.units.length > 0) {
        const unitValues = propData.units.map(u => [propId, u.unit_number, u.unit_type, u.rent_amount, u.status]);
        await db.query('INSERT INTO property_units (property_id, unit_number, unit_type, rent_amount, status) VALUES ?', [unitValues]);
      }
    }

    await db.end();
    return NextResponse.json({ success: true, count: propertiesCount });
  } catch (error) {
    await db.end();
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
