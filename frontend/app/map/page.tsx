"use client";
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState } from 'react';
import type { LatLngExpression } from 'leaflet';
import * as turf from '@turf/turf';

const MapContainer = dynamic(() => import('react-leaflet').then(m => m.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then(m => m.TileLayer), { ssr: false });
const Polygon = dynamic(() => import('react-leaflet').then(m => m.Polygon), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then(m => m.Marker), { ssr: false });

type Zone = { _id: string; name: string; type: 'safe'|'unsafe'; polygon: number[][][] };

export default function MapPage() {
  const [zones, setZones] = useState<Zone[]>([]);
  const [pos, setPos] = useState<[number, number]>([37.7749, -122.4194]);
  const [alert, setAlert] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/zones`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then(r => r.json()).then(setZones).catch(() => {});
  }, []);

  useEffect(() => {
    const id = navigator.geolocation.watchPosition(
      (p) => setPos([p.coords.latitude, p.coords.longitude]),
      () => {},
      { enableHighAccuracy: true }
    );
    return () => navigator.geolocation.clearWatch(id);
  }, []);

  useEffect(() => {
    if (!zones.length) return;
    const point = turf.point([pos[1], pos[0]]); // [lng,lat]
    const unsafe = zones.filter(z => z.type === 'unsafe');
    const inside = unsafe.some(z => turf.booleanPointInPolygon(point, turf.polygon(z.polygon)));
    setAlert(inside ? 'You are in an UNSAFE zone!' : null);
  }, [pos, zones]);

  const polys = useMemo(() => zones.map(z => ({
    id: z._id,
    color: z.type === 'unsafe' ? 'red' : 'green',
    coords: z.polygon[0].map(([lng, lat]) => [lat, lng]) as LatLngExpression[],
  })), [zones]);

  return (
    <main className="h-[calc(100vh-2rem)] p-4">
      {alert && <div className="mb-2 p-2 bg-red-600 text-white rounded">{alert}</div>}
      <div className="h-full rounded overflow-hidden border">
        <MapContainer center={pos as unknown as LatLngExpression} zoom={13} style={{ height: '100%', width: '100%' }}>
          <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {polys.map(p => (
            <Polygon key={p.id} positions={p.coords} pathOptions={{ color: p.color }} />
          ))}
          <Marker position={pos as unknown as LatLngExpression} />
        </MapContainer>
      </div>
    </main>
  );
}


