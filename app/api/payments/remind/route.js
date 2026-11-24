import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function POST() {
  try {
    const db = await getConnection();
    
    const [pendingPayments] = await db.execute(`
      SELECT tenants.first_name, tenants.phone, payments.amount, payments.month_paid 
      FROM payments 
      JOIN tenants ON payments.tenant_id = tenants.id 
      WHERE payments.status = 'Pending'
    `);

    if (pendingPayments.length === 0) {
      await db.end();
      return NextResponse.json({ success: true, message: 'No pending payments to send reminders for.' });
    }

    let successCount = 0;
    let failureCount = 0;
    let errorMessages = [];

    // api keys from TalkNtalk(this is our sms gateway ) that allows me to send reminders to tenanats with pending status
    const apiKey = "tk_live_W-qLAwhe_FlYXYULNfkyyVY0rLD7-biJ7WJO5YcgDS8".trim();
    const orgId = "64b1936f-ec9f-473d-86e9-ea007fbf7d48".trim();

    for (const payment of pendingPayments) {
      let phone = payment.phone.replace(/\D/g, ''); 
      if (phone.startsWith('0')) {
        phone = '254' + phone.substring(1); 
      } else if (phone.startsWith('7') || phone.startsWith('1')) {
        phone = '254' + phone; 
      }

      const message = `Hi ${payment.first_name}, your rent of KSh ${payment.amount} for ${payment.month_paid} is due. Please pay via M-Pesa.`;

      // Log exactly what we are sending for debugging
      console.log("Attempting to send to:", phone);
      console.log("Using Auth Header:", `Bearer ${apiKey}`);

      try {
        const response = await fetch('https://api.v1.talkntalk.africa/v1/sms/send/', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'X-Organisation-Id': orgId,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            mobile: phone,
            message: message
          })
        });

        const result = await response.json();

        if (response.ok) {
          successCount++;
        } else {
          const errorMsg = result.detail || result.message || JSON.stringify(result);
          console.error(`API Error for ${phone}:`, errorMsg);
          errorMessages.push(errorMsg);
          failureCount++;
        }
      } catch (err) {
        console.error(`Network error for ${phone}:`, err.message);
        errorMessages.push(err.message);
        failureCount++;
      }
    }

    await db.end();

    return NextResponse.json({ 
      success: true, 
      message: `SMS Sent. Success: ${successCount}, Failed: ${failureCount}.\n\nErrors: ${errorMessages.length > 0 ? errorMessages[0] : 'None'}`
    });

  } catch (error) {
    return NextResponse.json({ 
      error: 'Failed to send SMS reminders.' 
    }, { status: 500 });
  }
}
