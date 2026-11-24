'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2 } from 'lucide-react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    
    const data = await res.json();
    
    if (data.success) {
      router.push('/dashboard');
    } else {
      setError('Invalid credentials. Please try again.');
    }
  };

  return (
    <div className="flex h-screen">
      {/* our added image */}
      <div 
        className="hidden lg:flex w-1/2 relative bg-cover bg-center flex-col justify-start p-12"
        style={{ backgroundImage: "url('/login-bg.jpg')" }}
      >
        {/* addign of adark gardient */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/80 via-slate-900/40 to-transparent z-0"></div>

        {/* Title and the stsrem name */}
        <div className="z-10 relative mt-4 ml-4">
          <div className="flex items-center gap-3 mb-3">
            <Building2 size={32} className="text-white" />
            <h1 className="text-3xl font-bold text-white tracking-wide">Rental Management System</h1>
          </div>
          <p className="text-gray-200 text-lg max-w-sm leading-relaxed">
            All your properties, tenants and payments in one place.
          </p>
                  </div>
      </div>

      {/* the login section  */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-white">
        <div className="w-full max-w-md p-8">
          <h2 className="text-3xl font-bold mb-2 text-gray-900">Welcome Back</h2>
          <p className="text-gray-500 mb-8">Sign in to continue</p>
          
          {error && <p className="text-red-500 mb-4 text-sm bg-red-50 p-3 rounded-lg border border-red-200">{error}</p>}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input 
                type="text" 
                placeholder="Enter Your Username "
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input 
                type="password" 
                placeholder="Enter Your Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required 
              />
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 transition">
              Login
            </button>
          </form>
          
        </div>
      </div>
    </div>
  );
}