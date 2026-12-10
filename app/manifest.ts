import type { MetadataRoute } from 'next';

// Makes MODO installable from Chrome ("Install app" / "Add to Home screen").
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'MODO Deliveries',
    short_name: 'MODO',
    description: 'Fast, tracked deliveries across Kitale.',
    start_url: '/orders',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#ffffff',
    theme_color: '#F97316',
    categories: ['food', 'shopping', 'lifestyle'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Send a parcel', short_name: 'Send', url: '/request', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Order food', short_name: 'Food', url: '/discover', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'My orders', short_name: 'Orders', url: '/my-orders', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
    ],
  };
}
