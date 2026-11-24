'use client';
import { useState, useEffect } from 'react';
import { FileDown, XCircle } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const PIE_COLORS = {
  'Completed': '#2563eb', // Blue
  'Pending': '#10b981',   // Emerald Green
  'Overdue': '#f43f5e',   // Rose Red
  'Default': '#64748b'    
};

export default function ReportsPage() {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [dateLabel, setDateLabel] = useState('All Time');

  const fetchReport = async (start = '', end = '') => {
    setLoading(true);
    let url = '/api/reports';
    
    if (start && end) {
      url += `?start=${start}&end=${end}`;
      setDateLabel(`${start} to ${end}`);
    } else {
      setDateLabel('All Time');
    }

    try {
      const res = await fetch(url);
      const data = await res.json();
      
      if (data.error) {
        alert("API Error: " + data.error);
      } else {
        setReportData(data);
        
        if (start && end) {
          const count = data.detailedPayments?.length || 0;
          alert(`Report Generated!\nFound ${count} transactions for this period.`);
        }
      }
    } catch (error) {
      console.error("Fetch failed:", error);
      alert("Failed to connect to API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const handleGenerate = (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      return alert("Please select both a Start Date and an End Date.");
    }
    fetchReport(startDate, endDate);
  };

  const handleClearFilter = () => {
    setStartDate('');
    setEndDate('');
    fetchReport(); 
  };

  const handleDownloadPDF = () => {
    if (!reportData?.detailedPayments || reportData.detailedPayments.length === 0) {
      return alert("No transactions to export.");
    }

    // Initialize jsPDF
    const doc = new jsPDF();

    // Add Title and Summary
    doc.setFontSize(18);
    doc.text("Financial Transactions Report", 14, 22);
    
    doc.setFontSize(11);
    doc.text(`Period: ${dateLabel}`, 14, 30);
    doc.text(`Total Revenue: KSh ${Number(reportData.totalIncome).toLocaleString()}`, 14, 37);
    doc.text(`Total Transactions: ${reportData.totalPayments}`, 14, 44);

    // Prepare Table Data
    const tableColumn = ["Date", "Receipt", "Tenant", "Property", "Amount (KSh)", "Status"];
    const tableRows = reportData.detailedPayments.map(pay => [
      new Date(pay.payment_date).toLocaleDateString(),
      pay.receipt_no,
      `${pay.first_name} ${pay.last_name}`,
      pay.property_no,
      Number(pay.amount).toLocaleString(),
      pay.status
    ]);

    // Generate the Table
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 50,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [37, 99, 235] }, // Blue header to match your UI
    });

    // Save the PDF
    doc.save(`Financial_Report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Reports</h1>
        <button 
          onClick={handleDownloadPDF}
          disabled={loading || !reportData?.detailedPayments?.length}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 disabled:bg-gray-400 transition"
        >
          <FileDown size={18} /> Download PDF
        </button>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
        <form onSubmit={handleGenerate} className="flex items-end gap-4 flex-wrap">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input 
              type="date" 
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="border border-gray-300 p-2 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input 
              type="date" 
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="border border-gray-300 p-2 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className={`px-6 py-2 rounded-lg transition font-medium text-white ${loading ? 'bg-gray-400' : 'bg-slate-800 hover:bg-slate-900'}`}
          >
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
          
          {(startDate || endDate) && (
            <button 
              type="button" 
              onClick={handleClearFilter}
              className="px-4 py-2 rounded-lg text-red-600 bg-red-50 hover:bg-red-100 flex items-center gap-2 transition"
            >
              <XCircle size={18} /> Clear Filter
            </button>
          )}
        </form>
      </div>

      {loading ? (
        <div className="p-8 text-center text-gray-500 animate-pulse">Fetching data from database...</div>
      ) : (
        <div className="flex flex-col gap-6">

          {/* Summary Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center">
              <h2 className="font-bold text-lg text-gray-800">System Summary</h2>
              <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full font-medium">Showing: {dateLabel}</span>
            </div>
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 border-b">
                <tr>
                  <th className="p-4 font-medium w-1/2">Metric</th>
                  <th className="p-4 font-medium w-1/2">Value</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-900">Total Revenue</td>
                  <td className="p-4 font-bold text-gray-900">KSh {Number(reportData?.totalIncome || 0).toLocaleString()}</td>
                </tr>
                <tr className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-900">Total Transactions</td>
                  <td className="p-4 font-bold text-gray-900">{reportData?.totalPayments || 0}</td>
                </tr>
                <tr className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-900">Pending Invoices</td>
                  <td className="p-4 font-bold text-gray-900">{reportData?.pendingPayments || 0}</td>
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-900">Occupancy Rate</td>
                  <td className="p-4 font-bold text-gray-900">{reportData?.occupancyRate || 0}%</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Pie Chart */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center">
            <h2 className="font-bold text-lg text-gray-800 w-full mb-4">Payment Status Breakdown</h2>
            <div className="w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={reportData?.pieData || []} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={2}>
                    {(reportData?.pieData || []).map((entry, index) => (
                      <Cell key={index} fill={PIE_COLORS[entry.name] || PIE_COLORS['Default']} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Detailed Transaction List */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-gray-50">
              <h2 className="font-bold text-lg text-gray-800">Transactions ({reportData?.detailedPayments?.length || 0})</h2>
            </div>
            <table className="w-full text-sm text-left">
              <thead className="bg-white text-gray-600 border-b">
                <tr>
                  <th className="p-4 font-medium">Date</th>
                  <th className="p-4 font-medium">Receipt</th>
                  <th className="p-4 font-medium">Tenant</th>
                  <th className="p-4 font-medium">Property</th>
                  <th className="p-4 font-medium">Amount</th>
                  <th className="p-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {reportData?.detailedPayments?.length > 0 ? (
                  reportData.detailedPayments.map((pay, i) => (
                    <tr key={i} className="border-b hover:bg-gray-50">
                      <td className="p-4">{new Date(pay.payment_date).toLocaleDateString()}</td>
                      <td className="p-4 font-medium text-blue-600">{pay.receipt_no}</td>
                      <td className="p-4">{pay.first_name} {pay.last_name}</td>
                      <td className="p-4">{pay.property_no}</td>
                      <td className="p-4 font-bold">KSh {Number(pay.amount).toLocaleString()}</td>
                      <td className="p-4">{pay.status}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-gray-500">No transactions found for this period.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}
    </div>
  );
}