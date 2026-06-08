import React from 'react';

const Skeleton = ({ width, height, borderRadius, style }) => (
  <div
    style={{
      width: width || '100%',
      height: height || '20px',
      borderRadius: borderRadius || '8px',
      background: 'linear-gradient(90deg, rgba(255,255,255,0.06) 25%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.06) 75%)',
      backgroundSize: '200% 100%',
      animation: 'skeleton-pulse 1.5s ease-in-out infinite',
      ...style
    }}
  />
);

const SkeletonTable = ({ rows = 5, cols = 4 }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem' }}>
    {Array.from({ length: rows }).map((_, r) => (
      <div key={r} style={{ display: 'flex', gap: '1rem' }}>
        {Array.from({ length: cols }).map((_, c) => (
          <Skeleton key={c} height="24px" style={{ flex: c === 0 ? 2 : 1 }} />
        ))}
      </div>
    ))}
  </div>
);

const SkeletonCard = ({ count = 3 }) => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="glass-panel" style={{ padding: '1.5rem' }}>
        <Skeleton height="24px" width="60%" style={{ marginBottom: '1rem' }} />
        <Skeleton height="16px" width="40%" style={{ marginBottom: '0.5rem' }} />
        <Skeleton height="16px" width="50%" style={{ marginBottom: '1rem' }} />
        <Skeleton height="40px" borderRadius="8px" />
      </div>
    ))}
  </div>
);

const SkeletonStat = () => (
  <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
    <Skeleton height="36px" width="60px" style={{ margin: '0 auto 0.5rem' }} />
    <Skeleton height="16px" width="80px" style={{ margin: '0 auto' }} />
  </div>
);

export { Skeleton, SkeletonTable, SkeletonCard, SkeletonStat };
