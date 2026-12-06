'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Authenticator } from '@aws-amplify/ui-react';
import { StorageManager } from '@aws-amplify/ui-react-storage';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';

const client = generateClient<Schema>();

export default function PostAdPage() {
  const router = useRouter();
  const [imageKeys, setImageKeys] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: '', make: '', model: '', year: new Date().getFullYear(), price: '',
    condition: 'ForeignUsed' as 'New' | 'ForeignUsed' | 'LocalUsed',
    mileage: '', transmission: 'Automatic' as 'Automatic' | 'Manual',
    fuelType: 'Petrol' as 'Petrol' | 'Diesel' | 'Hybrid' | 'Electric',
    location: '', sellerPhone: '', description: '',
  });

  const getUploadPath = ({ identityId }: { identityId?: string }) => `cars/${identityId}/`;
  const handleUploadSuccess = ({ key }: { key?: string }) => {
    if (key) setImageKeys((prev) => [...prev, key]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await client.models.CarListing.create({
        title: form.title, make: form.make, model: form.model,
        year: Number(form.year), price: Number(form.price),
        condition: form.condition,
        mileage: form.mileage ? Number(form.mileage) : undefined,
        transmission: form.transmission, fuelType: form.fuelType,
        location: form.location, sellerPhone: form.sellerPhone,
        description: form.description, imageKeys,
      }, { authMode: 'userPool' });
      router.push('/');
    } catch (err) {
      console.error(err);
      alert('Failed to post car. Please check all required fields.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Authenticator>
      {({ signOut, user }) => (
        <div className="max-w-2xl mx-auto bg-white p-6 rounded-xl border shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <div>
              <h1 className="text-2xl font-bold">Post a Car Ad</h1>
              <p className="text-sm text-gray-500">Signed in as {user?.signInDetails?.loginId}</p>
            </div>
            <button onClick={signOut} className="text-sm text-red-600 hover:underline">Sign Out</button>
          </div>
          <div>
            <label className="block font-medium mb-2">Upload Car Photos (up to 6)</label>
            <StorageManager
              acceptedFileTypes={['image/*']}
              path={getUploadPath}
              maxFileCount={6}
              onUploadSuccess={handleUploadSuccess}
            />
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input required placeholder="Ad Title (e.g., Clean 2018 Toyota Camry XSE)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input required placeholder="Make (e.g., Toyota)" value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} className="border rounded-lg px-3 py-2" />
              <input required placeholder="Model (e.g., Camry)" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="border rounded-lg px-3 py-2" />
              <input required type="number" placeholder="Year" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} className="border rounded-lg px-3 py-2" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input required type="number" placeholder="Price (NGN)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="border rounded-lg px-3 py-2" />
              <input type="number" placeholder="Mileage (km)" value={form.mileage} onChange={(e) => setForm({ ...form, mileage: e.target.value })} className="border rounded-lg px-3 py-2" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value as any })} className="border rounded-lg px-3 py-2 bg-white">
                <option value="ForeignUsed">Foreign Used</option>
                <option value="LocalUsed">Local Used</option>
                <option value="New">Brand New</option>
              </select>
              <select value={form.transmission} onChange={(e) => setForm({ ...form, transmission: e.target.value as any })} className="border rounded-lg px-3 py-2 bg-white">
                <option value="Automatic">Automatic</option>
                <option value="Manual">Manual</option>
              </select>
              <select value={form.fuelType} onChange={(e) => setForm({ ...form, fuelType: e.target.value as any })} className="border rounded-lg px-3 py-2 bg-white">
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Electric">Electric</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input required placeholder="Location (e.g., Ikeja, Lagos)" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="border rounded-lg px-3 py-2" />
              <input required placeholder="Seller Phone / WhatsApp (e.g., 2348012345678)" value={form.sellerPhone} onChange={(e) => setForm({ ...form, sellerPhone: e.target.value })} className="border rounded-lg px-3 py-2" />
            </div>
            <textarea rows={4} placeholder="Describe car features, service history, AC condition..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full border rounded-lg px-3 py-2" />
            <button type="submit" disabled={submitting} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50">
              {submitting ? 'Publishing Ad...' : 'Publish Car Ad'}
            </button>
          </form>
        </div>
      )}
    </Authenticator>
  );
}