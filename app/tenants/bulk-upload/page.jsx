'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Papa from 'papaparse';
import { Upload, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function BulkUploadTenants() {
  const router = useRouter();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = () => {
    if (!file) return alert('Please select a CSV file first.');
    setLoading(true);

    Papa.parse(file, {
      header: true, 
      skipEmptyLines: true,
      complete: async (results) => {
        const firstRow = results.data[0];
        if (!firstRow || !firstRow.first_name || !firstRow.phone) {
          alert('Invalid CSV format. Please ensure your CSV has "first_name" and "phone" columns.');
          setLoading(false);
          return;
        }

        const tenantsData = results.data;
        
        const res = await fetch('/api/tenants/bulk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(tenantsData)
        });

        const data = await res.json();

        if (res.ok) {
          alert(`Successfully uploaded ${data.count} tenants!`);
          router.push('/tenants');
        } else {
          alert(`Failed to upload: ${data.error}`);
        }
        setLoading(false);
      },
      error: (error) => {
        alert('Error reading CSV file: ' + error.message);
        setLoading(false);
      }
    });
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/tenants" className="text-gray-500 hover:text-gray-900"><ArrowLeft size={24} /></Link>
          <h1 className="text-2xl font-bold">Bulk Upload Tenants</h1>
        </div>
      </div>

      <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:bg-gray-50 transition">
        <Upload size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Upload a CSV file</h3>
        <p className="text-sm text-gray-500 mb-4">Select the file from your computer</p>
        
        <input 
          type="file" 
          accept=".csv" 
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
      </div>

      <div className="mt-8 flex justify-end">
        <button 
          onClick={handleUpload} 
          disabled={loading}
          className={`px-6 py-2 rounded-lg text-white font-semibold ${loading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'}`}
        >
          {loading ? 'Uploading...' : 'Upload Tenants'}
        </button>
      </div>
    </div>
  );
}