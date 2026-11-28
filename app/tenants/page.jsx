'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Search, Edit, Trash2, Upload } from 'lucide-react';

export default function TenantsPage() {
  const [tenants, setTenants] = useState([]);

  const loadTenants = () => {
    fetch('/api/tenants').then((res) => res.json()).then((data) => setTenants(data));
  };

  useEffect(() => { loadTenants(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Are you sure?')) return;
    await fetch(`/api/tenants?id=${id}`, { method: 'DELETE' });
    loadTenants();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Tenants</h1>
        <div className="flex gap-3">
          <Link href="/tenants/bulk-upload" className="bg-white border text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2"><Upload size={18} /> Bulk Upload</Link>
          <Link href="/tenants/add" className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"><Plus size={18} /> Add New Tenant</Link>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600 border-b">
            <tr>
              <th className="p-4 font-medium">Name</th>
              <th className="p-4 font-medium">Phone</th>
              <th className="p-4 font-medium">Property & Unit</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {tenants.map((tenant) => (
              <tr key={tenant.id} className="border-b hover:bg-gray-50">
                <td className="p-4 font-medium">{tenant.first_name} {tenant.last_name}</td>
                <td className="p-4">{tenant.phone}</td>
                <td className="p-4">
                  {tenant.property_name ? `${tenant.property_name} - ${tenant.unit_number} (${tenant.unit_type})` : 'Unassigned'}
                </td>
                <td className="p-4">{tenant.status}</td>
                <td className="p-4 text-right flex justify-end gap-3">
                  <Link href={`/tenants/edit/${tenant.id}`} className="text-gray-400 hover:text-blue-600"><Edit size={18} /></Link>
                  <button onClick={() => handleDelete(tenant.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
