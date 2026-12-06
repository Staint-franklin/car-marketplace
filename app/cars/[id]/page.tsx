'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { generateClient } from 'aws-amplify/data';
import { StorageImage } from '@aws-amplify/ui-react-storage';
import type { Schema } from '../../../amplify/data/resource';

const client = generateClient<Schema>();

export default function CarDetailPage() {
  const params = useParams<{ id: string }>();
  const [car, setCar] = useState<Schema['CarListing']['type'] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.id) return;
    client.models.CarListing.get({ id: params.id }).then(({ data }) => {
      setCar(data);
      setLoading(false);
    });
  }, [params?.id]);

  if (loading) return <p className="text-center py-12">Loading details...</p>;
  if (!car) return <p className="text-center py-12">Car not found.</p>;

  const cleanPhone = car.sellerPhone.replace(/\D/g, '');
  const whatsappUrl = `https://wa.me{cleanPhone}?text=${encodeURIComponent(
    `Hi, I am interested in your ${car.title} listed on AutoMarket.`
  )}`;

  return (
    <div className="space-y-6">
      <Link href="/" className="text-blue-600 hover:underline text-sm">Back to all cars</Link>
      <div className="bg-white rounded-xl border p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">{car.title}</h1>
            <p className="text-gray-500">{car.location}</p>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-blue-600">NGN {car.price.toLocaleString()}</p>
        </div>

        {car.imageKeys && car.imageKeys.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {car.imageKeys.map((key) =>
              key ? (
                <div key={key} className="h-56 bg-gray-100 rounded-lg overflow-hidden">
                  <StorageImage alt={car.title} path={key} className="w-full h-full object-cover" />
                </div>
              ) : null
            )}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-gray-50 p-4 rounded-lg text-sm">
          <div><span className="text-gray-500 block">Make / Model</span><span className="font-semibold">{car.make} {car.model}</span></div>
          <div><span className="text-gray-500 block">Year</span><span className="font-semibold">{car.year}</span></div>
          <div><span className="text-gray-500 block">Condition</span><span className="font-semibold">{car.condition}</span></div>
          <div><span className="text-gray-500 block">Transmission</span><span className="font-semibold">{car.transmission}</span></div>
          <div><span className="text-gray-500 block">Fuel Type</span><span className="font-semibold">{car.fuelType}</span></div>
          <div><span className="text-gray-500 block">Mileage</span><span className="font-semibold">{car.mileage ? `${car.mileage.toLocaleString()} km` : 'N/A'}</span></div>
        </div>

        {car.description && (
          <div>
            <h2 className="font-semibold text-lg mb-2">Description</h2>
            <p className="text-gray-700 whitespace-pre-line">{car.description}</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
          <a href={`tel:${car.sellerPhone}`} className="flex-1 text-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition">
            Call Seller ({car.sellerPhone})
          </a>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex-1 text-center bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition">
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}