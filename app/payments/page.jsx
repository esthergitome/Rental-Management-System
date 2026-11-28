'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Search, Printer, Edit, Trash2 } from 'lucide-react';

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const loadPayments = () => {
    fetch('/api/payments').then((res) => res.json()).then((data) => {
      setPayments(data);
      setLoading(false);
    });
  };

  useEffect(() => { loadPayments(); }, []);

  const handleAutomateInvoices = async () => {
    if (!confirm('This will generate Pending invoices for all Active tenants for this month. Continue?')) return;
    setActionLoading(true);
    const res = await fetch('/api/payments/automate', { method: 'POST' });
    const data = await res.json();
    alert(data.message);
    loadPayments(); 
    setActionLoading(false);
  };

  const handleSendReminders = async () => {
    setActionLoading(true);
    const res = await fetch('/api/payments/remind', { method: 'POST' });
    const data = await res.json();
    alert(data.message);
    setActionLoading(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this payment record?')) return;
    const res = await fetch(`/api/payments?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      setPayments(payments.filter(p => p.id !== id));
      alert('Payment deleted');
    } else {
      alert('Failed to delete payment');
    }
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <h1 className="text-2xl font-bold">Payments</h1>
        
        <div className="flex flex-wrap gap-3">
          <button onClick={handleAutomateInvoices} disabled={actionLoading} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400">
            Generate Invoices
          </button>
          
          <button onClick={handleSendReminders} disabled={actionLoading} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400">
            Send Reminders
          </button>

          <Link href="/payments/add" className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700">
            <Plus size={18} /> Record Payment
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2 text-gray-400">
          <Search size={18} />
          <input type="text" placeholder="Search by tenant name or receipt no..." className="w-full outline-none text-sm text-gray-700" />
        </div>

        {loading ? (
          <p className="p-6 text-center text-gray-500">Loading payments...</p>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 border-b">
              <tr>
                <th className="p-4 font-medium">Tenant</th>
                <th className="p-4 font-medium">Property / Unit</th>
                <th className="p-4 font-medium">Amount</th>
                <th className="p-4 font-medium">Month/Year</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Receipt No.</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((pay) => (
                <tr key={pay.id} className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium">{pay.first_name} {pay.last_name}</td>
                  
                  {/* UPDATED LINE HERE */}
                  <td className="p-4 text-blue-600">{pay.property_no} - {pay.unit_number}</td>
                  
                  <td className="p-4">KSh {Number(pay.amount).toLocaleString()}</td>
                  <td className="p-4">{pay.month_paid} {pay.year_paid}</td>
                  <td className="p-4">
                    {pay.status}
                  </td>
                  <td className="p-4 font-medium">{pay.receipt_no}</td>
                  <td className="p-4 text-right flex justify-end gap-3">
                    
                    <Link href={`/payments/edit/${pay.id}`} className="text-gray-400 hover:text-blue-600 cursor-pointer" title="Edit Payment">
                      <Edit size={18} />
                    </Link>

                    <Link href={`/payments/receipt/${pay.id}`} className="text-gray-400 hover:text-blue-600 cursor-pointer" title="Print Receipt">
                      <Printer size={18} />
                    </Link>
                    
                    <button onClick={() => handleDelete(pay.id)} className="text-gray-400 hover:text-red-600 cursor-pointer" title="Delete Payment">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
