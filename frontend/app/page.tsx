import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-2xl font-semibold mb-4">Tourist Safety System</h1>
      <p className="mb-6">Real-time safety monitoring, incident reporting, and geo-fencing.</p>
      <div className="flex gap-3">
        <Link className="px-4 py-2 bg-blue-600 text-white rounded" href="/login">Login</Link>
        <Link className="px-4 py-2 bg-gray-200 rounded" href="/register">Register</Link>
      </div>
    </main>
  );
}


