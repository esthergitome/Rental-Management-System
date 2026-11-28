import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function POST() {
  try {
    const db = await getConnection();
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const today = new Date();
    const currentMonth = months[today.getMonth()];
    const currentYear = today.getFullYear();
    const paymentDate = today.toISOString().split('T')[0];

    const [tenants] = await db.execute(`
      SELECT tenants.*, property_units.rent_amount, property_units.property_id 
      FROM tenants 
      JOIN property_units ON tenants.unit_id = property_units.id
      WHERE tenants.status = 'Active'
    `);
    
    let invoicesCreated = 0;

    for (let tenant of tenants) {
      const [existing] = await db.execute(
        "SELECT id FROM payments WHERE tenant_id = ? AND month_paid = ? AND year_paid = ?",
        [tenant.id, currentMonth, currentYear]
      );

      if (existing.length === 0) {
          const [count] = await db.execute('SELECT COUNT(*) as total FROM payments');
          const receiptNo = 'INV' + String(count[0].total + 1).padStart(3, '0');

          await db.execute(
            'INSERT INTO payments (tenant_id, property_id, amount, month_paid, year_paid, payment_date, status, receipt_no) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [tenant.id, tenant.property_id, tenant.rent_amount, currentMonth, currentYear, paymentDate, 'Pending', receiptNo]
          );
          invoicesCreated++;
      }
    }

    await db.end();
    return NextResponse.json({ success: true, message: `Generated ${invoicesCreated} invoices for ${currentMonth} ${currentYear}.` });
  } catch (error) {
    return NextResponse.json({ error: 'Automation failed' }, { status: 500 });
  }
}
