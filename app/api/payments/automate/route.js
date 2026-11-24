import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function POST() {
  try {
    const db = await getConnection();
    
    // Get current month and year ....setting up cron job look alike for time basedd scheduled tasks
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const today = new Date();
    const currentMonth = months[today.getMonth()];
    const currentYear = today.getFullYear();
    const paymentDate = today.toISOString().split('T')[0];

    // 1. Get all active tenants through a loop 
    const [tenants] = await db.execute("SELECT * FROM tenants WHERE status = 'Active' AND property_id IS NOT NULL");
    
    let invoicesCreated = 0;

    // 2. Loop through each tenant
    for (let tenant of tenants) {
      // Check if a payment already exists for this tenant for this month...... assigned by the admin
      const [existing] = await db.execute(
        "SELECT id FROM payments WHERE tenant_id = ? AND month_paid = ? AND year_paid = ?",
        [tenant.id, currentMonth, currentYear]
      );

      // 3. If no payment exists, generate a Pending one
      if (existing.length === 0) {
        // Get property rent amount
        const [prop] = await db.execute("SELECT rent_amount FROM properties WHERE id = ?", [tenant.property_id]);
        
        if (prop.length > 0) {
          // Generate a receipt No
          const [count] = await db.execute('SELECT COUNT(*) as total FROM payments');
          const receiptNo = 'INV' + String(count[0].total + 1).padStart(3, '0');

          await db.execute(
            'INSERT INTO payments (tenant_id, property_id, amount, month_paid, year_paid, payment_date, status, receipt_no) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [tenant.id, tenant.property_id, prop[0].rent_amount, currentMonth, currentYear, paymentDate, 'Pending', receiptNo]
          );
          invoicesCreated++;
        }
      }
    }

    await db.end();
    return NextResponse.json({ success: true, message: `Generated ${invoicesCreated} invoices for ${currentMonth} ${currentYear}.` });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Automation failed' }, { status: 500 });
  }
}
