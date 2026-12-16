import type { Metadata, Viewport } from 'next';
import './globals.css';
import PwaRegister from '@/components/PwaRegister';
import FontLoader from '@/components/FontLoader';

export const metadata: Metadata = {
  title: 'MODO Deliveries',
  description: 'Fast, tracked deliveries across Kitale.',
  applicationName: 'MODO',
  icons: { icon: [{ url: '/icons/favicon-48.png', sizes: '48x48', type: 'image/png' }, { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }], apple: '/icons/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'MODO', statusBarStyle: 'default' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F97316',
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div id="boot" aria-live="polite">
          <div className="boot-logo">MODO<span>.</span></div>
          <div className="boot-bar" />
          <noscript>MODO needs JavaScript. Please turn it on or open the link in Chrome.</noscript>
        </div>
        {children}
        <FontLoader />
        <PwaRegister />
      </body>
    </html>
  );
}
