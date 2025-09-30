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

export default function IncidentsPage() {
  const [list, setList] = useState<Incident[]>([]);
  const [type, setType] = useState('theft');
  const [description, setDescription] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const token = localStorage.getItem('token');
    if (!token) return;
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/incidents`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setList(await res.json());
  }

  useEffect(() => { load(); }, []);

  async function getToken(): Promise<string | null> {
    const token = localStorage.getItem('token');
    if (!token) return null;
    // try a ping with token; on 401, refresh
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      credentials: 'include',
    });
    if (res.status !== 401) return token;
    const ref = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    if (!ref.ok) return null;
    const j = await ref.json();
    localStorage.setItem('token', j.token);
    return j.token as string;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const token = await getToken();
    if (!token) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/incidents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        credentials: 'include',
        body: JSON.stringify({ type, description, location: { lat: Number(lat), lng: Number(lng) } }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create incident');
      setType(''); setDescription(''); setLat(''); setLng('');
      load();
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <main className="mx-auto max-w-3xl p-6 space-y-6">
      <h1 className="text-xl font-semibold">My Incidents</h1>
      <form onSubmit={submit} className="bg-white border rounded p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <select className="border rounded p-2" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="theft">Theft</option>
            <option value="harassment">Harassment</option>
            <option value="lost">Lost</option>
            <option value="accident">Accident</option>
            <option value="other">Other</option>
          </select>
          <input className="border rounded p-2" placeholder="Latitude" value={lat} onChange={(e) => setLat(e.target.value)} />
          <input className="border rounded p-2" placeholder="Longitude" value={lng} onChange={(e) => setLng(e.target.value)} />
          <button type="button" className="px-2 py-1 border rounded" onClick={() => {
            navigator.geolocation.getCurrentPosition((p) => {
              setLat(String(p.coords.latitude));
              setLng(String(p.coords.longitude));
            });
          }}>Use GPS</button>
        </div>
        <textarea className="w-full border rounded p-2" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">Report Incident</button>
      </form>
      <ul className="space-y-3">
        {list.map((i) => (
          <li key={i._id} className="bg-white border rounded p-4">
            <div className="flex justify-between">
              <span className="font-medium">{i.type}</span>
              <span className="text-sm text-gray-600">{new Date(i.createdAt).toLocaleString()} · {i.status}</span>
            </div>
            <p className="text-sm text-gray-700">{i.description}</p>
            <p className="text-xs text-gray-500">Lat: {i.location.lat}, Lng: {i.location.lng}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}


