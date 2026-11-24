import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET() {
  try {
    const db = await getConnection();
    const [rows] = await db.execute('SELECT * FROM properties ORDER BY id DESC');
    await db.end();
    return NextResponse.json(rows);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch properties' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    const db = await getConnection();
    await db.execute(
      'INSERT INTO properties (property_no, property_name, location, rent_amount, status) VALUES (?, ?, ?, ?, ?)',
      [data.property_no, data.property_name, data.location, data.rent_amount, data.status]
    );
    await db.end();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to add property' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const data = await request.json();
    const db = await getConnection();
    await db.execute(
      'UPDATE properties SET property_no=?, property_name=?, location=?, rent_amount=?, status=? WHERE id=?',
      [data.property_no, data.property_name, data.location, data.rent_amount, data.status, data.id]
    );
    await db.end();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update property' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const db = await getConnection();
    await db.execute('DELETE FROM properties WHERE id = ?', [id]);
    await db.end();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete property. It may be assigned to a tenant.' }, { status: 500 });
  }
}