import type { Metadata, Viewport } from 'next';
import { Pixelify_Sans, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const pixelifySans = Pixelify_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-pixelify',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#0E7490',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'LvaraERPProjectM — ERP Manajemen Proyek & Analitik Berbasis PWA',
  description:
    'Aplikasi web ERP Project Management CRUD berbasis PWA dengan papan Kanban interaktif, Analitik Proyek mendalam, Custom Kop & Logo Laporan, serta export Excel dan PDF.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'LvaraERP',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'LvaraERPProjectM — ERP Manajemen Proyek & Analitik Berbasis PWA',
    description:
      'Kelola proyek, papan Kanban, anggaran, analitik tim, serta cetak laporan PDF & Excel dengan Kop dan Logo perusahaan Anda.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LvaraERPProjectM',
    description:
      'ERP Project Management CRUD berbasis PWA dengan AI Prompt Bar, Kanban, Analitik, dan Custom Kop Laporan.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${pixelifySans.variable} ${plusJakartaSans.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen antialiased selection:bg-[#67E8F9] selection:text-[#083344]">
        {children}
      </body>
    </html>
  );
}
