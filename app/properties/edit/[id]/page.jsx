'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';

function EditPropertyContent() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  
  const [formData, setFormData] = useState({
    property_no: '', property_name: '', location: '', units: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/properties').then(res => res.json()).then(data => {
      const propertyToEdit = data.find(p => p.id.toString() === id);
      if (propertyToEdit) setFormData(propertyToEdit);
      setLoading(false);
    });
  }, [id]);

  const handleAddUnit = () => {
    setFormData({
      ...formData,
      units: [...formData.units, { unit_number: '', unit_type: '1 Bedroom', rent_amount: '' }]
    });
  };

  const handleRemoveUnit = (index) => {
    const updatedUnits = formData.units.filter((_, i) => i !== index);
    setFormData({ ...formData, units: updatedUnits });
  };

  const handleUnitChange = (index, field, value) => {
    const updatedUnits = [...formData.units];
    updatedUnits[index][field] = value;
    setFormData({ ...formData, units: updatedUnits });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/properties', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...formData, id: id })
    });

    if (res.ok) {
      alert('Property updated successfully!');
      router.push('/properties');
    } else {
      alert('Failed to update property');
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100">
      <h1 className="text-2xl font-bold mb-6">Edit Property</h1>
      
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-3 gap-4 mb-8 p-4 bg-gray-50 rounded-lg border">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Property No. (Numbers Only)</label>
            <input type="text" required value={formData.property_no} className="w-full border p-2 rounded-lg" 
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '');
                setFormData({...formData, property_no: val});
              }} />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Property Name (Letters Only)</label>
            <input type="text" required value={formData.property_name} className="w-full border p-2 rounded-lg" 
              onChange={(e) => {
                const val = e.target.value.replace(/[0-9]/g, '');
                setFormData({...formData, property_name: val});
              }} />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Location</label>
            <input type="text" required value={formData.location} className="w-full border p-2 rounded-lg" 
              onChange={(e) => setFormData({...formData, location: e.target.value})} />
          </div>
        </div>

        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold">Property Units</h2>
            <button type="button" onClick={handleAddUnit} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-lg flex items-center gap-1 hover:bg-blue-200 text-sm font-semibold">
              <Plus size={16} /> Add Unit
            </button>
          </div>

          {formData.units.map((unit, index) => (
            <div key={index} className="flex gap-4 items-end mb-3 bg-white p-3 border rounded-lg shadow-sm">
              <div className="flex-1">
                <label className="block text-xs text-gray-500 mb-1">Unit Number (e.g., A1)</label>
                <input type="text" required placeholder="A1" className="w-full border p-2 rounded-lg" 
                  value={unit.unit_number} onChange={(e) => handleUnitChange(index, 'unit_number', e.target.value)} />
              </div>
              <div className="flex-1">
                <label className="block text-xs text-gray-500 mb-1">Unit Type</label>
                <select className="w-full border p-2 rounded-lg" value={unit.unit_type} onChange={(e) => handleUnitChange(index, 'unit_type', e.target.value)}>
                  <option value="Bedsitter">Bedsitter</option>
                  <option value="1 Bedroom">1 Bedroom</option>
                  <option value="2 Bedroom">2 Bedroom</option>
                  <option value="3 Bedroom">3 Bedroom</option>
                  <option value="Shop">Shop</option>
                  <option value="Office">Office</option>
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-xs text-gray-500 mb-1">Rent (KSh)</label>
                <input type="number" required min="1" max="10000000" placeholder="15000" className="w-full border p-2 rounded-lg" 
                  value={unit.rent_amount} onChange={(e) => handleUnitChange(index, 'rent_amount', e.target.value)} />
              </div>
              <button type="button" onClick={() => handleRemoveUnit(index)} className="text-red-500 hover:text-red-700 p-2">
                <Trash2 size={20} />
              </button>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-3 mt-8">
          <button type="button" onClick={() => router.push('/properties')} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button type="submit" className="bg-blue-600 text-white px-8 py-2 rounded-lg hover:bg-blue-700 font-semibold">Update Property</button>
        </div>
      </form>
    </div>
  );
}

export default function EditProperty() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <EditPropertyContent />
    </Suspense>
  );
}
