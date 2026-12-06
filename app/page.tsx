'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { generateClient } from 'aws-amplify/data';
import { StorageImage } from '@aws-amplify/ui-react-storage';
import type { Schema } from '../amplify/data/resource';

const client = generateClient<Schema>();

export default function HomePage() {
  const [cars, setCars] = useState<Schema['CarListing']['type'][]>([]);
  const [search, setSearch] = useState('');
  const [condition, setCondition] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.models.CarListing.list().then(({ data }) => {
      setCars(data);
      setLoading(false);
    });
  }, []);

  const filtered = cars.filter((c) => {
    const matchText = `${c.title} ${c.make} ${c.model} ${c.location}`.toLowerCase().includes(search.toLowerCase());
    const matchCond = condition === 'ALL' || c.condition === condition;
    return matchText && matchCond;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-xl shadow-sm border flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search make, model, or location (e.g., Toyota Camry, Lekki)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 border rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select value={condition} onChange={(e) => setCondition(e.target.value)} className="border rounded-lg px-4 py-2.5 bg-white">
          <option value="ALL">All Conditions</option>
          <option value="New">Brand New</option>
          <option value="ForeignUsed">Foreign Used</option>
          <option value="LocalUsed">Local Used</option>
        </select>
      </div>

      {loading ? (
        <p className="text-center text-gray-500 py-12">Loading cars...</p>
      ) : filtered.length === 0 ? (
        <div className="text-center bg-white p-12 rounded-xl border">
          <p className="text-gray-600 mb-4">No cars listed yet.</p>
          <Link href="/post-ad" className="inline-block bg-blue-600 text-white px-5 py-2.5 rounded-lg font-medium">
            Post the First Car
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((car) => (
            <Link key={car.id} href={`/cars/${car.id}`} className="bg-white rounded-xl border overflow-hidden shadow-sm hover:shadow-md transition flex flex-col">
              <div className="h-48 bg-gray-200 relative overflow-hidden">
                {car.imageKeys?.[0] ? (
                  <StorageImage alt={car.title} path={car.imageKeys[0]} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">No Photo</div>
                )}
                {car.condition && (
                  <span className="absolute top-2 left-2 bg-black/75 text-white text-xs px-2.5 py-1 rounded-full">{car.condition}</span>
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                <div>
                  <h2 className="font-semibold text-lg line-clamp-1">{car.title}</h2>
                  <p className="text-blue-600 font-bold text-xl">NGN {car.price.toLocaleString()}</p>
                </div>
                <div className="text-sm text-gray-500 flex justify-between pt-2 border-t">
                  <span>{car.location}</span>
                  <span>{car.year} - {car.transmission || 'Auto'}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}