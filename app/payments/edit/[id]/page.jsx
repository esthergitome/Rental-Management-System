'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useParams } from 'next/navigation';

function EditPaymentContent() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  
  const [tenants, setTenants] = useState([]);
  const [properties, setProperties] = useState([]);
  const [formData, setFormData] = useState({
    tenant_id: '', property_id: '', amount: '', month_paid: '', year_paid: '', payment_date: '', status: 'Completed'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/tenants').then(res => res.json()).then(data => setTenants(data));
    fetch('/api/properties').then(res => res.json()).then(data => setProperties(data));
    
    fetch('/api/payments').then(res => res.json()).then(data => {
      const paymentToEdit = data.find(p => p.id.toString() === id);
      if (paymentToEdit) {
        // Format date to YYYY-MM-DD for the input type="date"
        const formattedDate = new Date(paymentToEdit.payment_date).toISOString().split('T')[0];
        setFormData({ 
          ...paymentToEdit, 
          payment_date: formattedDate,
          tenant_id: paymentToEdit.tenant_id || '',
          property_id: paymentToEdit.property_id || ''
        });
      }
      setLoading(false);
    });
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/payments', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...formData, id: id })
    });

    if (res.ok) {
      alert('Payment updated successfully!');
      router.push('/payments');
    } else {
      alert('Failed to update payment');
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100">
      <h1 className="text-2xl font-bold mb-6">Edit Payment</h1>
      
      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Select Tenant</label>
          <select required value={formData.tenant_id} className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
            onChange={(e) => setFormData({...formData, tenant_id: e.target.value})}>
            <option value="">Select Tenant</option>
            {tenants.map(t => (
              <option key={t.id} value={t.id}>{t.first_name} {t.last_name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Select Property</label>
          <select required value={formData.property_id} className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
            onChange={(e) => setFormData({...formData, property_id: e.target.value})}>
            <option value="">Select Property</option>
            {properties.map(p => (
              <option key={p.id} value={p.id}>{p.property_no} - {p.property_name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Amount (KSh)</label>
          <input type="number" required value={formData.amount} className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
            onChange={(e) => setFormData({...formData, amount: e.target.value})} />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Month Paid</label>
          <select required value={formData.month_paid} className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
            onChange={(e) => setFormData({...formData, month_paid: e.target.value})}>
            <option value="">Select Month</option>
            <option value="January">January</option>
            <option value="February">February</option>
            <option value="March">March</option>
            <option value="April">April</option>
            <option value="May">May</option>
            <option value="June">June</option>
            <option value="July">July</option>
            <option value="August">August</option>
            <option value="September">September</option>
            <option value="October">October</option>
            <option value="November">November</option>
            <option value="December">December</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Year</label>
          <input type="number" required value={formData.year_paid} className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
            onChange={(e) => setFormData({...formData, year_paid: e.target.value})} />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Payment Date</label>
          <input type="date" required value={formData.payment_date} className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
            onChange={(e) => setFormData({...formData, payment_date: e.target.value})} />
        </div>
        <div className="col-span-2">
          <label className="block text-sm text-gray-600 mb-1">Status</label>
          <select value={formData.status} className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
            onChange={(e) => setFormData({...formData, status: e.target.value})}>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>
        
        <div className="col-span-2 flex justify-end gap-3 mt-4">
          <button type="button" onClick={() => router.push('/payments')} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">Update Payment</button>
        </div>
      </form>
    </div>
  );
}

export default function EditPayment() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading...</div>}>
      <EditPaymentContent />
    </Suspense>
  );
}
