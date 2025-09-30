"use client";
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function DashboardPage() {
  const [me, setMe] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then(setMe)
      .catch(() => {});
  }, []);

  return (
    <main className="mx-auto max-w-3xl p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      {me && (
        <div className="border rounded p-4 bg-white">
          <p className="font-medium">Welcome, {me.name}</p>
          <p className="text-sm text-gray-600">Email: {me.email} · ID: {me.idNumber}</p>
          <button
            className="mt-3 px-3 py-1 bg-gray-200 rounded"
            onClick={() => { localStorage.removeItem('token'); location.href = '/'; }}
          >Logout</button>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <Link className="px-4 py-2 bg-blue-600 text-white rounded" href="/incidents">My Incidents</Link>
        <Link className="px-4 py-2 bg-emerald-600 text-white rounded" href="/map">Map & Zones</Link>
        {me?.role === 'admin' && (
          <Link className="px-4 py-2 bg-gray-800 text-white rounded" href="/admin">Admin Dashboard</Link>
        )}
      </div>
    </main>
  );
}


