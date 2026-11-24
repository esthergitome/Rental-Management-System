import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET() {
  try {
    const db = await getConnection();
    
    const [props] = await db.execute('SELECT COUNT(*) as total FROM properties');
    const [tenants] = await db.execute('SELECT COUNT(*) as total FROM tenants');
    const [revenue] = await db.execute("SELECT IFNULL(SUM(amount), 0) as total FROM payments WHERE status = 'Completed'");
    const [pending] = await db.execute("SELECT COUNT(*) as total FROM payments WHERE status = 'Pending'");
    
    // we get the 5 most recent payments
    const [recentPayments] = await db.execute(`
      SELECT payments.amount, payments.status, tenants.first_name, tenants.last_name 
      FROM payments 
      JOIN tenants ON payments.tenant_id = tenants.id 
      ORDER BY payments.id DESC LIMIT 5
    `);

    await db.end();

    return NextResponse.json({
      properties: props[0].total,
      tenants: tenants[0].total,
      revenue: revenue[0].total,
      pending: pending[0].total,
      recentPayments
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
