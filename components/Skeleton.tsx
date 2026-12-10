// Grey placeholder shapes shown while a screen loads (instead of a "Loading…" line).
type Variant = 'generic' | 'home' | 'discover' | 'restaurant' | 'account';

function Sk({ w, h, r, style }: { w?: number | string; h: number; r?: number; style?: React.CSSProperties }) {
  return <div className="sk" style={{ width: w ?? '100%', height: h, borderRadius: r ?? 12, ...style }} />;
}

export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="sk-list" role="status" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div className="sk-row" key={i}>
          <Sk w={48} h={48} r={14} style={{ flex: 'none' }} />
          <div style={{ flex: 1, display: 'grid', gap: 8 }}>
            <Sk w="70%" h={14} r={7} />
            <Sk w="45%" h={11} r={6} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PageSkeleton({ variant = 'generic' }: { variant?: Variant }) {
  return (
    <main className="page sk-page" role="status" aria-busy="true" aria-label="Loading">
      {variant === 'home' && (
        <>
          <Sk h={170} r={0} style={{ margin: '-16px -16px 0', width: 'auto' }} />
          <Sk h={150} r={20} />
          <Sk w={160} h={16} r={8} />
          <ListSkeleton rows={2} />
        </>
      )}
      {variant === 'discover' && (
        <>
          <Sk h={150} r={0} style={{ margin: '-16px -16px 0', width: 'auto' }} />
          <Sk w={140} h={16} r={8} />
          <div className="sk-cards">
            <Sk h={150} r={16} /><Sk h={150} r={16} /><Sk h={150} r={16} />
          </div>
          <Sk w={120} h={16} r={8} />
          <Sk h={130} r={16} />
        </>
      )}
      {variant === 'restaurant' && (
        <>
          <Sk h={170} r={0} style={{ margin: '-16px -16px 0', width: 'auto' }} />
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Sk w={56} h={56} r={14} style={{ flex: 'none' }} />
            <div style={{ flex: 1, display: 'grid', gap: 8 }}><Sk w="60%" h={16} r={8} /><Sk w="40%" h={11} r={6} /></div>
          </div>
          <Sk h={38} r={19} />
          <div className="sk-cards"><Sk h={120} r={14} /><Sk h={120} r={14} /><Sk h={120} r={14} /></div>
          <ListSkeleton rows={3} />
        </>
      )}
      {variant === 'account' && (
        <>
          <Sk h={140} r={0} style={{ margin: '-16px -16px 0', width: 'auto' }} />
          <Sk h={56} r={14} /><Sk h={56} r={14} /><Sk h={56} r={14} /><Sk h={56} r={14} />
        </>
      )}
      {variant === 'generic' && (
        <>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Sk w={40} h={40} r={12} style={{ flex: 'none' }} />
            <div style={{ flex: 1, display: 'grid', gap: 8 }}><Sk w="55%" h={14} r={7} /><Sk w="35%" h={11} r={6} /></div>
          </div>
          <Sk w="60%" h={26} r={10} />
          <div className="sk-cards"><Sk h={70} r={14} /><Sk h={70} r={14} /><Sk h={70} r={14} /></div>
          <Sk h={140} r={18} />
          <Sk h={140} r={18} />
        </>
      )}
    </main>
  );
}
