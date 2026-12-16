'use client';

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center' }}>
          <div>
            <h1 style={{ fontSize: 22, margin: '0 0 8px' }}>MODO could not load</h1>
            <p style={{ color: '#64748b', margin: '0 0 16px' }}>Check your connection and try again.</p>
            <button onClick={() => reset()} style={{ background: '#f97316', color: '#fff', border: 0, borderRadius: 999, padding: '12px 24px', fontSize: 16, fontWeight: 700 }}>Try again</button>
          </div>
        </div>
      </body>
    </html>
  );
}
