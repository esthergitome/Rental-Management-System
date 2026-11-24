import Sidebar from '@/components/Sidebar';
import { Suspense } from 'react';

export default function PaymentsLayout({ children }) {
  return (
    <div className="flex h-screen overflow-hidden print:h-auto print:overflow-visible">
      <Suspense fallback={<div className="w-64 bg-slate-900"></div>}>
        <Sidebar />
      </Suspense>
      <main className="flex-1 overflow-y-auto bg-gray-100 p-8 print:bg-white print:p-0 print:overflow-visible">
        {children}
      </main>
    </div>
  );
}
