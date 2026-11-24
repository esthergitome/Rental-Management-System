'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useParams } from 'next/navigation';

function EditTenantContent() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  
  const [properties, setProperties] = useState([]);
  const [formData, setFormData] = useState({
    first_name: '', last_name: '', phone: '', email: '', property_id: '', status: 'Active'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/properties').then(res => res.json()).then(data => setProperties(data));
    fetch('/api/tenants').then(res => res.json()).then(data => {
      const tenantToEdit = data.find(t => t.id.toString() === id);
      if (tenantToEdit) setFormData({ ...tenantToEdit, property_id: tenantToEdit.property_id || '' });
      setLoading(false);
    });
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/tenants', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...formData, id: id })
    });

    if (res.ok) {
      alert('Tenant updated successfully!');
      router.push('/tenants');
    } else {
      alert('Failed to update tenant');
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100">
      <h1 className="text-2xl font-bold mb-6">Edit Tenant</h1>
      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1">First Name</label>
          <input type="text" required value={formData.first_name} className="w-full border p-2 rounded-lg" 
            onChange={(e) => setFormData({...formData, first_name: e.target.value})} />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Last Name</label>
          <input type="text" required value={formData.last_name} className="w-full border p-2 rounded-lg" 
            onChange={(e) => setFormData({...formData, last_name: e.target.value})} />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Phone</label>
          <input type="text" required value={formData.phone} className="w-full border p-2 rounded-lg" 
            onChange={(e) => setFormData({...formData, phone: e.target.value})} />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Email</label>
          <input type="email" value={formData.email || ''} className="w-full border p-2 rounded-lg" 
            onChange={(e) => setFormData({...formData, email: e.target.value})} />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Assign Property</label>
          <select required value={formData.property_id} className="w-full border p-2 rounded-lg" 
            onChange={(e) => setFormData({...formData, property_id: e.target.value})}>
            <option value="">Select a Property</option>
            {/* Show if it's Available OR if it's the property this tenant currently lives in */}
            {properties.map(prop => (
              (prop.status === 'Available' || prop.id.toString() === formData.property_id) && (
                <option key={prop.id} value={prop.id}>{prop.property_name} ({prop.property_no})</option>
              )
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Status</label>
          <select value={formData.status} className="w-full border p-2 rounded-lg" 
            onChange={(e) => setFormData({...formData, status: e.target.value})}>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
        
        <div className="col-span-2 flex justify-end gap-3 mt-4">
          <button type="button" onClick={() => router.push('/tenants')} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">Update Tenant</button>
        </div>
      </form>
    </div>
  );
}

export default function EditTenant() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading...</div>}>
      <EditTenantContent />
    </Suspense>
  );
}