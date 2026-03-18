// app/layout.tsx - Root layout with cinematic theme
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Interrogation Room | Detective Game',
  description: 'Solve "The Ashcroft Gallery Theft" through intelligent interrogation',
  keywords: ['detective game', 'interrogation', 'mystery', 'investigation', 'groq', 'nextjs'],
  authors: [{ name: 'Interrogation Room Team' }],
  creator: 'Interrogation Room',
  publisher: 'Interrogation Room',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://interrogation-room.vercel.app'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://interrogation-room.vercel.app',
    title: 'Interrogation Room',
    description: 'Solve "The Ashcroft Gallery Theft" through intelligent interrogation',
    siteName: 'Interrogation Room',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Interrogation Room - Detective Game',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Interrogation Room',
    description: 'Solve "The Ashcroft Gallery Theft" through intelligent interrogation',
    creator: '@interrogationroom',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.className} bg-gray-950 text-gray-100`}>
        <div className="min-h-screen flex flex-col">
          {/* Ambient lighting effects */}
          <div className="fixed inset-0 pointer-events-none overflow-hidden">
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-amber-900/10 rounded-full blur-3xl" />
            <div className="absolute top-1/4 -left-24 w-64 h-64 bg-blue-900/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-purple-900/5 rounded-full blur-3xl" />
          </div>

          {/* Main content */}
          <div className="relative z-10 flex-1">
            {children}
          </div>

          {/* Footer */}
          <footer className="relative z-10 border-t border-gray-800 bg-gray-950/80 backdrop-blur-sm py-6">
            <div className="container mx-auto px-4">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="text-sm text-gray-500">
                  © {new Date().getFullYear()} Interrogation Room. All rights reserved.
                </div>
                <div className="flex items-center gap-6 text-sm text-gray-500">
                  <a href="#" className="hover:text-gray-300 transition-colors">Privacy</a>
                  <a href="#" className="hover:text-gray-300 transition-colors">Terms</a>
                  <a href="#" className="hover:text-gray-300 transition-colors">About</a>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
