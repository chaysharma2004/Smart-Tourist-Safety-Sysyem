"use client";
import { useEffect, useState } from 'react';

type Incident = {
  _id: string;
  type: string;
  description: string;
  location: { lat: number; lng: number };
  status: 'open' | 'reviewed' | 'closed';
  createdAt: string;
};

export default function AdminPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const token = localStorage.getItem('token');
    if (!token) return;
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/incidents/admin`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setIncidents(await res.json());
  }

  useEffect(() => { load(); }, []);

  async function setStatus(id: string, status: Incident['status']) {
    setError(null);
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/incidents/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      load();
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <main className="mx-auto max-w-5xl p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="grid gap-3">
        {incidents.map((i) => (
          <div key={i._id} className="bg-white border rounded p-4">
            <div className="flex justify-between">
              <span className="font-medium">{i.type}</span>
              <span className="text-sm text-gray-600">{new Date(i.createdAt).toLocaleString()} · {i.status}</span>
            </div>
            <p className="text-sm text-gray-700">{i.description}</p>
            <p className="text-xs text-gray-500">Lat: {i.location.lat}, Lng: {i.location.lng}</p>
            <div className="mt-2 flex gap-2">
              <button className="px-3 py-1 bg-gray-200 rounded" onClick={() => setStatus(i._id, 'open')}>Open</button>
              <button className="px-3 py-1 bg-amber-200 rounded" onClick={() => setStatus(i._id, 'reviewed')}>Reviewed</button>
              <button className="px-3 py-1 bg-emerald-200 rounded" onClick={() => setStatus(i._id, 'closed')}>Closed</button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}


