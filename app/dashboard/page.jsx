'use client';
import { useState, useEffect } from 'react';
import { Building, Users, DollarSign, Clock } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({ properties: 0, tenants: 0, revenue: 0, pending: 0, recentPayments: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard')
      .then(res => res.json())
      .then(data => { 
        setStats(data); 
        setLoading(false); 
      });
  }, []);

  const statCards = [
    { title: 'Total Properties', value: stats.properties, icon: <Building size={24} />, color: 'bg-blue-500' },
    { title: 'Total Tenants', value: stats.tenants, icon: <Users size={24} />, color: 'bg-green-500' },
    { title: 'Total Revenue', value: `KSh ${Number(stats.revenue).toLocaleString()}`, icon: <DollarSign size={24} />, color: 'bg-orange-500' },
    { title: 'Pending Payments', value: stats.pending, icon: <Clock size={24} />, color: 'bg-purple-500' },
  ];

  if (loading) return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">Hello Admin</h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm mb-1">{stat.title}</p>
              <h3 className="text-2xl font-bold">{stat.value}</h3>
            </div>
            <div className={`${stat.color} text-white p-3 rounded-full`}>
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Recent Payments Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="font-bold text-lg">Recent Payments</h3>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600 border-b">
            <tr>
              <th className="px-6 py-4 font-medium">Tenant</th>
              <th className="px-6 py-4 font-medium">Amount</th>
              <th className="px-6 py-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {stats.recentPayments && stats.recentPayments.length > 0 ? (
              stats.recentPayments.map((pay, i) => (
                <tr key={i} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{pay.first_name} {pay.last_name}</td>
                  <td className="px-6 py-4">KSh {Number(pay.amount).toLocaleString()}</td>
                  <td className="px-6 py-4">
                    {pay.status}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" className="px-6 py-8 text-center text-gray-500">
                  No recent payments found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}