'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function RecordPayment() {
  const router = useRouter();
  const [tenants, setTenants] = useState([]);
  const [formData, setFormData] = useState({
    tenant_id: '', property_id: '', amount: '', month_paid: '', year_paid: '', payment_date: '', status: 'Completed'
  });

  useEffect(() => {
    fetch('/api/tenants').then(res => res.json()).then(data => setTenants(data));
    const today = new Date();
    setFormData(prev => ({
      ...prev, year_paid: today.getFullYear(), payment_date: today.toISOString().split('T')[0]
    }));
  }, []);

  const handleTenantChange = (e) => {
    const tenantId = e.target.value;
    const tenant = tenants.find(t => t.id.toString() === tenantId);
    
    setFormData({
      ...formData, 
      tenant_id: tenantId,
      property_id: tenant?.property_id || '',
      amount: tenant?.rent_amount || '' // Auto-fill amount from the Unit's rent!
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    if (res.ok) {
      const data = await res.json();
      alert(`Payment recorded! Receipt No: ${data.receipt_no}`);
      router.push('/payments');
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100">
      <h1 className="text-2xl font-bold mb-6">Record Payment</h1>
      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm text-gray-600 mb-1">Select Tenant</label>
          <select required className="w-full border p-2 rounded-lg" onChange={handleTenantChange}>
            <option value="">Select Tenant</option>
            {tenants.map(t => (
              <option key={t.id} value={t.id}>{t.first_name} {t.last_name} ({t.property_name} - {t.unit_number})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Amount (KSh)</label>
          <input type="number" required value={formData.amount} className="w-full border p-2 rounded-lg" onChange={(e) => setFormData({...formData, amount: e.target.value})} />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Month Paid</label>
          <select required className="w-full border p-2 rounded-lg" onChange={(e) => setFormData({...formData, month_paid: e.target.value})}>
            <option value="">Select Month</option>
            {["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Year</label>
          <input type="number" required value={formData.year_paid} className="w-full border p-2 rounded-lg" onChange={(e) => setFormData({...formData, year_paid: e.target.value})} />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Payment Date</label>
          <input type="date" required value={formData.payment_date} className="w-full border p-2 rounded-lg" onChange={(e) => setFormData({...formData, payment_date: e.target.value})} />
        </div>
        <div className="col-span-2 flex justify-end gap-3 mt-4">
          <button type="button" onClick={() => router.push('/payments')} className="px-4 py-2 text-gray-600">Cancel</button>
          <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg">Save Payment</button>
        </div>
      </form>
    </div>
  );
}
