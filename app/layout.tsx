import Link from 'next/link';
import ConfigureAmplify from '../components/ConfigureAmplify';
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 min-h-screen">
        <ConfigureAmplify />
        <header className="bg-white border-b sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="text-2xl font-bold text-blue-600">AutoMarket</Link>
            <Link href="/post-ad" className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg">
              + Post a Car
            </Link>
          </div>
        </header>
        <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
