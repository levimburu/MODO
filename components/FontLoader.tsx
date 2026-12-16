'use client';

import { useEffect } from 'react';

const FONT_URL =
  'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@700&display=swap';

// Loads the web fonts without blocking the page (a slow or blocked font server
// used to leave the screen blank). Also hides the first-load splash screen.
export default function FontLoader() {
  useEffect(() => {
    if (!document.querySelector('link[data-modo-font]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = FONT_URL;
      link.setAttribute('data-modo-font', '1');
      document.head.appendChild(link);
    }
    const boot = document.getElementById('boot');
    if (boot) boot.setAttribute('hidden', ''); // hide, never delete: React owns this node
  }, []);
  return null;
}
