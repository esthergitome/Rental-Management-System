import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('start');
    const endDate = searchParams.get('end');

    const db = await getConnection();
    
    let dateFilter = "";
    let params = [];
    if (startDate && endDate) {
      dateFilter = "WHERE payment_date >= ? AND payment_date <= ?";
      params = [startDate, endDate];
    }

    // 1. Totals
    const [income] = await db.execute(
      `SELECT SUM(amount) as total FROM payments ${dateFilter ? dateFilter + " AND status='Completed'" : "WHERE status='Completed'"}`, 
      params
    );
    const [totalPayments] = await db.execute(`SELECT COUNT(*) as count FROM payments ${dateFilter}`, params);
    const [pending] = await db.execute(`SELECT COUNT(*) as count FROM payments ${dateFilter ? dateFilter + " AND status='Pending'" : "WHERE status='Pending'"}`, params);
    
    // 2. Occupancy Rate
    const [totalProps] = await db.execute("SELECT COUNT(*) as count FROM properties");
    const [occupiedProps] = await db.execute("SELECT COUNT(*) as count FROM properties WHERE status='Occupied'");
    const occupancyRate = totalProps[0].count > 0 ? Math.round((occupiedProps[0].count / totalProps[0].count) * 100) : 0;

    // 3. Chart Data
    const [statusData] = await db.execute(`SELECT status as name, COUNT(*) as value FROM payments ${dateFilter} GROUP BY status`, params);

    // 4. Detailed Report Data
    const [detailedPayments] = await db.execute(`
      SELECT payments.*, tenants.first_name, tenants.last_name, properties.property_no 
      FROM payments 
      LEFT JOIN tenants ON payments.tenant_id = tenants.id
      LEFT JOIN properties ON payments.property_id = properties.id
      ${dateFilter ? "WHERE payment_date >= ? AND payment_date <= ?" : ""}
      ORDER BY payment_date DESC
    `, params);

    await db.end();

    const colors = { 'Completed': '#10b981', 'Pending': '#f59e0b', 'Overdue': '#ef4444' };
    const pieData = statusData.map(d => ({ ...d, color: colors[d.name] || '#3b82f6' }));

    return NextResponse.json({
      totalIncome: income[0].total || 0,
      totalPayments: totalPayments[0].count,
      pendingPayments: pending[0].count,
      occupancyRate,
      pieData,
      detailedPayments 
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 });
  }
}
