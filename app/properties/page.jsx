'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Search, Trash2, Edit, Upload, Home, Check, X } from 'lucide-react';

export default function PropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // This state tracks which property is currently asking for delete confirmation
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const loadProperties = () => {
    fetch('/api/properties')
      .then((res) => res.json())
      .then((data) => {
        setProperties(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadProperties();
  }, []);

  const executeDelete = async (id) => {
    try {
      const res = await fetch(`/api/properties?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      
      if (res.ok) {
        setProperties(properties.filter(p => p.id !== id));
        setDeleteConfirmId(null); // Reset the confirmation state
      } else {
        alert(`Failed to delete: ${data.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Network error. Check your terminal.");
    }
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <h1 className="text-2xl font-bold">Properties & Units</h1>
        
        <div className="flex flex-wrap gap-3">
          <Link href="/properties/bulk-upload" className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-50">
            <Upload size={18} /> Bulk Upload
          </Link>
          <Link href="/properties/add" className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700">
            <Plus size={18} /> Add New Property
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6">
        <div className="p-4 flex items-center gap-2 text-gray-400">
          <Search size={18} />
          <input type="text" placeholder="Search properties..." className="w-full outline-none text-sm text-gray-700" />
        </div>
      </div>

      {loading ? (
        <p className="p-6 text-center text-gray-500">Loading properties...</p>
      ) : properties.length === 0 ? (
        <div className="bg-white p-8 text-center text-gray-500 rounded-xl border border-gray-100">
          No properties found. Click "Add New Property" to get started.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {properties.map((prop) => (
            <div key={prop.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              
              <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    {prop.property_name} <span className="text-sm font-normal text-gray-500">({prop.property_no})</span>
                  </h2>
                  <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                    <Home size={14}/> {prop.location}
                  </p>
                </div>
                
                <div className="flex items-center gap-3">
                  {deleteConfirmId === prop.id ? (
                    // Show YES / NO buttons if this property is being confirmed
                    <div className="flex items-center gap-2 bg-red-50 px-3 py-1 rounded-lg border border-red-200">
                      <span className="text-xs text-red-700 font-semibold">Delete?</span>
                      <button onClick={() => executeDelete(prop.id)} className="text-green-600 hover:text-green-800 p-1 bg-white rounded shadow-sm">
                        <Check size={16} />
                      </button>
                      <button onClick={() => setDeleteConfirmId(null)} className="text-red-600 hover:text-red-800 p-1 bg-white rounded shadow-sm">
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    // Show Edit and Delete icons normally
                    <>
                      <Link href={`/properties/edit/${prop.id}`} className="text-gray-400 hover:text-blue-600 transition p-1">
                        <Edit size={20} />
                      </Link>
                      <button 
                        type="button" 
                        onClick={() => setDeleteConfirmId(prop.id)} 
                        className="text-gray-400 hover:text-red-600 transition p-1"
                      >
                        <Trash2 size={20} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              <table className="w-full text-sm text-left">
                <thead className="text-gray-600 border-b bg-white">
                  <tr>
                    <th className="p-4 font-medium">Unit No.</th>
                    <th className="p-4 font-medium">Type</th>
                    <th className="p-4 font-medium">Rent (KSh)</th>
                    <th className="p-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {prop.units && prop.units.length > 0 ? (
                    prop.units.map(unit => (
                      <tr key={unit.id} className="border-b last:border-0 hover:bg-gray-50">
                        <td className="p-4 font-medium text-blue-600">{unit.unit_number}</td>
                        <td className="p-4">{unit.unit_type}</td>
                        <td className="p-4 font-semibold">{Number(unit.rent_amount).toLocaleString()}</td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded text-xs ${unit.status === 'Available' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                            {unit.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="p-4 text-center text-gray-400">No units added.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
