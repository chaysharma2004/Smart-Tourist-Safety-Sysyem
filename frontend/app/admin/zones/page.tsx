"use client";
import { useEffect, useState } from 'react';

type Zone = { _id: string; name: string; type: 'safe'|'unsafe'; polygon: number[][][] };

export default function AdminZonesPage() {
  const [zones, setZones] = useState<Zone[]>([]);
  const [name, setName] = useState('');
  const [type, setType] = useState<'safe'|'unsafe'>('unsafe');
  const [polygonText, setPolygonText] = useState('[[[-122.42,37.77],[-122.41,37.77],[-122.41,37.78],[-122.42,37.78],[-122.42,37.77]]]');
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const token = localStorage.getItem('token');
    if (!token) return;
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/zones`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setZones(await res.json());
  }

  useEffect(() => { load(); }, []);

  async function createZone(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const polygon = JSON.parse(polygonText);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/zones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name, type, polygon }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create zone');
      setName('');
      setPolygonText('');
      load();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function removeZone(id: string) {
    setError(null);
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/zones/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete zone');
      load();
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <main className="mx-auto max-w-4xl p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Manage Zones</h1>
      <form onSubmit={createZone} className="bg-white border rounded p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input className="border rounded p-2" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <select className="border rounded p-2" value={type} onChange={(e) => setType(e.target.value as any)}>
            <option value="unsafe">unsafe</option>
            <option value="safe">safe</option>
          </select>
        </div>
        <textarea className="w-full border rounded p-2 h-32" placeholder="Polygon JSON [[[lng,lat],...]]" value={polygonText} onChange={(e) => setPolygonText(e.target.value)} />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">Create Zone</button>
      </form>
      <ul className="space-y-3">
        {zones.map(z => (
          <li key={z._id} className="bg-white border rounded p-4 flex items-center justify-between">
            <div>
              <p className="font-medium">{z.name} <span className="text-xs px-2 py-1 rounded bg-gray-100">{z.type}</span></p>
              <p className="text-xs text-gray-600">Vertices: {z.polygon[0].length}</p>
            </div>
            <button className="px-3 py-1 bg-red-600 text-white rounded" onClick={() => removeZone(z._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}


