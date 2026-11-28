import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET() {
  try {
    const db = await getConnection();
    const [rows] = await db.execute(`
      SELECT payments.*, tenants.first_name, tenants.last_name, properties.property_no, property_units.unit_number 
      FROM payments 
      LEFT JOIN tenants ON payments.tenant_id = tenants.id
      LEFT JOIN property_units ON tenants.unit_id = property_units.id
      LEFT JOIN properties ON property_units.property_id = properties.id
      ORDER BY payments.id DESC
    `);
    await db.end();
    return NextResponse.json(rows);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    const db = await getConnection();
    
    const [count] = await db.execute('SELECT COUNT(*) as total FROM payments');
    const receiptNo = 'RCP' + String(count[0].total + 1).padStart(3, '0');

    await db.execute(
      'INSERT INTO payments (tenant_id, property_id, amount, month_paid, year_paid, payment_date, status, receipt_no) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [data.tenant_id, data.property_id, data.amount, data.month_paid, data.year_paid, data.payment_date, data.status, receiptNo]
    );
    await db.end();
    return NextResponse.json({ success: true, receipt_no: receiptNo });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to record payment' }, { status: 500 });
  }
}
// (Keep your existing PUT and DELETE methods here)
export async function PUT(request) {
  try {
    const data = await request.json();
    const db = await getConnection();
    await db.execute(
      'UPDATE payments SET tenant_id=?, property_id=?, amount=?, month_paid=?, year_paid=?, payment_date=?, status=? WHERE id=?',
      [data.tenant_id, data.property_id, data.amount, data.month_paid, data.year_paid, data.payment_date, data.status, data.id]
    );
    await db.end();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update payment' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const db = await getConnection();
    await db.execute('DELETE FROM payments WHERE id = ?', [id]);
    await db.end();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete payment' }, { status: 500 });
  }
}
