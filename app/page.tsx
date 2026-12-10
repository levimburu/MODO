import { redirect } from 'next/navigation';

// The marketing landing page is on hold (see components/Landing.tsx).
// For now the site address opens the app: /login sends signed-in users straight to their home screen.
export default function Home() {
  redirect('/login');
}
