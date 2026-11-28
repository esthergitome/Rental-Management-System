'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AddTenant() {
  const router = useRouter();
  const [properties, setProperties] = useState([]);
  const [formData, setFormData] = useState({
    first_name: '', last_name: '', phone: '', email: '', unit_id: '', property_id: '', status: 'Active'
  });

  useEffect(() => {
    fetch('/api/properties').then(res => res.json()).then(data => setProperties(data));
  }, []);

  const handleUnitSelect = (e) => {
    const selectedUnitId = e.target.value;
    // Find which property this unit belongs to
    let selectedPropId = '';
    properties.forEach(prop => {
      if (prop.units.some(u => u.id.toString() === selectedUnitId)) {
        selectedPropId = prop.id;
      }
    });
    setFormData({ ...formData, unit_id: selectedUnitId, property_id: selectedPropId });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/tenants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    if (res.ok) {
      alert('Tenant added successfully!');
      router.push('/tenants');
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100">
      <h1 className="text-2xl font-bold mb-6">Add New Tenant</h1>
      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1">First Name</label>
          <input type="text" required className="w-full border p-2 rounded-lg" onChange={(e) => setFormData({...formData, first_name: e.target.value})} />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Last Name</label>
          <input type="text" required className="w-full border p-2 rounded-lg" onChange={(e) => setFormData({...formData, last_name: e.target.value})} />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Phone Number</label>
          <input type="text" required className="w-full border p-2 rounded-lg" onChange={(e) => setFormData({...formData, phone: e.target.value})} />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Email Address</label>
          <input type="email" className="w-full border p-2 rounded-lg" onChange={(e) => setFormData({...formData, email: e.target.value})} />
        </div>
        
        <div className="col-span-2">
          <label className="block text-sm text-gray-600 mb-1">Assign Unit</label>
          <select required className="w-full border p-2 rounded-lg" onChange={handleUnitSelect}>
            <option value="">Select an Available Unit</option>
            {properties.map(prop => (
              <optgroup key={prop.id} label={`${prop.property_name} (${prop.property_no})`}>
                {prop.units.filter(u => u.status === 'Available').map(unit => (
                  <option key={unit.id} value={unit.id}>
                    {unit.unit_number} - {unit.unit_type} (KSh {Number(unit.rent_amount).toLocaleString()})
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        
        <div className="col-span-2 flex justify-end gap-3 mt-4">
          <button type="button" onClick={() => router.push('/tenants')} className="px-4 py-2 text-gray-600">Cancel</button>
          <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg">Save Tenant</button>
        </div>
      </form>
    </div>
  );
}
