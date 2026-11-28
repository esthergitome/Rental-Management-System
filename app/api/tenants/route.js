import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET() {
  try {
    const db = await getConnection();
    const [rows] = await db.execute(`
      SELECT tenants.*, 
             property_units.unit_number, property_units.unit_type, property_units.rent_amount,
             properties.property_name, properties.property_no 
      FROM tenants 
      LEFT JOIN property_units ON tenants.unit_id = property_units.id 
      LEFT JOIN properties ON property_units.property_id = properties.id
      ORDER BY tenants.id DESC
    `);
    await db.end();
    return NextResponse.json(rows);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch tenants' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    const db = await getConnection();
    await db.execute(
      'INSERT INTO tenants (first_name, last_name, phone, email, unit_id, property_id, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [data.first_name, data.last_name, data.phone, data.email, data.unit_id || null, data.property_id || null, data.status]
    );
    await db.end();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to add tenant' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const data = await request.json();
    const db = await getConnection();
    await db.execute(
      'UPDATE tenants SET first_name=?, last_name=?, phone=?, email=?, unit_id=?, property_id=?, status=? WHERE id=?',
      [data.first_name, data.last_name, data.phone, data.email, data.unit_id || null, data.property_id || null, data.status, data.id]
    );
    await db.end();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update tenant' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const db = await getConnection();
    await db.execute('DELETE FROM tenants WHERE id = ?', [id]);
    await db.end();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete tenant' }, { status: 500 });
  }
}
