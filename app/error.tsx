'use client';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center', fontFamily: 'system-ui, sans-serif' }}>
      <div>
        <h1 style={{ fontSize: 22, margin: '0 0 8px' }}>Something went wrong</h1>
        <p style={{ color: '#64748b', margin: '0 0 16px' }}>Check your connection and try again.</p>
        <button onClick={() => reset()} style={{ background: '#f97316', color: '#fff', border: 0, borderRadius: 999, padding: '12px 24px', fontSize: 16, fontWeight: 700 }}>Try again</button>
      </div>
    </div>
  );
}
