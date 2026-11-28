import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET() {
  try {
    const db = await getConnection();
    const [properties] = await db.execute('SELECT * FROM properties ORDER BY id DESC');
    const [units] = await db.execute('SELECT * FROM property_units');
    await db.end();

    const combinedData = properties.map(prop => ({
      ...prop,
      units: units.filter(u => u.property_id === prop.id)
    }));
    return NextResponse.json(combinedData);
  } catch (error) { return NextResponse.json({ error: 'Failed' }, { status: 500 }); }
}

export async function POST(request) {
  const db = await getConnection();
  try {
    const data = await request.json();
    const [propResult] = await db.execute(
      'INSERT INTO properties (property_no, property_name, location) VALUES (?, ?, ?)',
      [data.property_no, data.property_name, data.location]
    );
    const propertyId = propResult.insertId;

    if (data.units && data.units.length > 0) {
      const unitValues = data.units.map(u => [
        propertyId, u.unit_number, u.unit_type, u.rent_amount, 'Available'
      ]);
      await db.query('INSERT INTO property_units (property_id, unit_number, unit_type, rent_amount, status) VALUES ?', [unitValues]);
    }
    await db.end();
    return NextResponse.json({ success: true });
  } catch (error) {
    await db.end();
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  const db = await getConnection();
  try {
    const data = await request.json();
    
    await db.execute(
      'UPDATE properties SET property_no=?, property_name=?, location=? WHERE id=?',
      [data.property_no, data.property_name, data.location, data.id]
    );

    const [existingUnits] = await db.execute('SELECT id FROM property_units WHERE property_id = ?', [data.id]);
    const existingIds = existingUnits.map(u => u.id);
    const newIds = data.units.filter(u => u.id).map(u => parseInt(u.id));
    
    const idsToDelete = existingIds.filter(id => !newIds.includes(id));
    if (idsToDelete.length > 0) {
      await db.query('DELETE FROM property_units WHERE id IN (?)', [idsToDelete]);
    }

    for (let unit of data.units) {
      if (unit.id) {
        await db.execute(
          'UPDATE property_units SET unit_number=?, unit_type=?, rent_amount=? WHERE id=?',
          [unit.unit_number, unit.unit_type, unit.rent_amount, unit.id]
        );
      } else {
        await db.execute(
          'INSERT INTO property_units (property_id, unit_number, unit_type, rent_amount, status) VALUES (?, ?, ?, ?, ?)',
          [data.id, unit.unit_number, unit.unit_type, unit.rent_amount, 'Available']
        );
      }
    }

    await db.end();
    return NextResponse.json({ success: true });
  } catch (error) {
    await db.end();
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// BULLETPROOF DELETE FUNCTION
export async function DELETE(request) {
  let db;
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    db = await getConnection();
    
    // MANUAL CASCADE DELETE (We do this to prevent any Database constraint errors)
    
    // 1. Delete all payments associated with this property
    await db.execute('DELETE FROM payments WHERE property_id = ?', [id]);
    
    // 2. Delete all tenants associated with this property
    await db.execute('DELETE FROM tenants WHERE property_id = ?', [id]);
    
    // 3. Delete all units associated with this property
    await db.execute('DELETE FROM property_units WHERE property_id = ?', [id]);
    
    // 4. Finally, delete the property itself
    await db.execute('DELETE FROM properties WHERE id = ?', [id]);
    
    await db.end();
    return NextResponse.json({ success: true });
  } catch (error) {
    if (db) await db.end();
    // This will send the exact database error to the frontend alert
    return NextResponse.json({ error: 'Failed to delete property: ' + error.message }, { status: 500 });
  }
}
