'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';

export default function AddProperty() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    property_no: '', 
    property_name: '', 
    location: '', 
    units: [{ unit_number: '', unit_type: '1 Bedroom', rent_amount: '' }]
  });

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
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    if (res.ok) {
      alert('Property and Units added successfully!');
      router.push('/properties');
    } else {
      const err = await res.json();
      alert('Failed: ' + err.error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100">
      <h1 className="text-2xl font-bold mb-6">Add New Property</h1>
      
      <form onSubmit={handleSubmit}>
        {/* Property Details */}
        <div className="grid grid-cols-3 gap-4 mb-8 p-4 bg-gray-50 rounded-lg border">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Property No. (Numbers Only)</label>
            <input type="text" required className="w-full border p-2 rounded-lg" 
              value={formData.property_no}
              onChange={(e) => {
                // Strip any non-digit characters
                const val = e.target.value.replace(/\D/g, '');
                setFormData({...formData, property_no: val});
              }} />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Property Name (Letters Only)</label>
            <input type="text" required className="w-full border p-2 rounded-lg" 
              value={formData.property_name}
              onChange={(e) => {
                // Strip any numbers
                const val = e.target.value.replace(/[0-9]/g, '');
                setFormData({...formData, property_name: val});
              }} />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Location</label>
            <input type="text" required className="w-full border p-2 rounded-lg" 
              onChange={(e) => setFormData({...formData, location: e.target.value})} />
          </div>
        </div>

        {/* Units Section */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold">Property Units</h2>
            <button type="button" onClick={handleAddUnit} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-lg flex items-center gap-1 hover:bg-blue-200 text-sm font-semibold">
              <Plus size={16} /> Add Another Unit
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
                {/* max="10000000" prevents absurd amounts, but allows any step (e.g. 12345) */}
                <input type="number" required min="1" max="10000000" placeholder="15000" className="w-full border p-2 rounded-lg" 
                  value={unit.rent_amount} onChange={(e) => handleUnitChange(index, 'rent_amount', e.target.value)} />
              </div>
              {formData.units.length > 1 && (
                <button type="button" onClick={() => handleRemoveUnit(index)} className="text-red-500 hover:text-red-700 p-2">
                  <Trash2 size={20} />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-3 mt-8">
          <button type="button" onClick={() => router.push('/properties')} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button type="submit" className="bg-blue-600 text-white px-8 py-2 rounded-lg hover:bg-blue-700 font-semibold">Save Property & Units</button>
        </div>
      </form>
    </div>
  );
}
