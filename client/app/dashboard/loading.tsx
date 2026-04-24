import Link from 'next/link';

function SkeletonRow() {
  return (
    <div
      style={{
        background: 'var(--bg-card)',
        padding: '1.25rem 1.5rem',
        display: 'grid',
        gridTemplateColumns: '1fr auto',
        gap: '0.75rem',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div className="skeleton" style={{ height: 14, width: 120, borderRadius: 2 }} />
          <div className="skeleton" style={{ height: 14, width: 80, borderRadius: 2 }} />
          <div className="skeleton" style={{ height: 20, width: 60, borderRadius: 2 }} />
        </div>
        <div className="skeleton" style={{ height: 13, width: '85%', borderRadius: 2 }} />
        <div className="skeleton" style={{ height: 13, width: '60%', borderRadius: 2 }} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
        <div className="skeleton" style={{ height: 20, width: 55, borderRadius: 2 }} />
        <div className="skeleton" style={{ height: 11, width: 80, borderRadius: 2 }} />
      </div>
    </div>
  );
}

export default function DashboardLoading() {
  return (
    <main>
      <nav className="nav">
        <Link href="/" className="nav-brand">
          <span className="nav-brand-dot" />
          AI WORKFLOW ENGINE
        </Link>
        <div className="nav-links">
          <Link href="/submit" className="nav-link">Submit</Link>
          <Link href="/dashboard" className="nav-link active">Dashboard</Link>
        </div>
      </nav>

      <div className="page">
        <div className="page-header">
          <div className="page-label">Request Intake</div>
          <h1 className="page-title">Dashboard</h1>
        </div>

        {/* Stats bar skeleton */}
        <div className="stats-bar" style={{ marginBottom: '1.5rem' }}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="stat-item">
              <div className="skeleton" style={{ height: 24, width: 40, borderRadius: 2 }} />
              <div className="skeleton" style={{ height: 12, width: 60, borderRadius: 2, marginTop: 4 }} />
            </div>
          ))}
        </div>

        {/* Filter bar skeleton */}
        <div className="filter-bar">
          {[80, 50, 70, 65, 75].map((w, i) => (
            <div
              key={i}
              className="skeleton"
              style={{ height: 32, width: w, borderRadius: 'var(--radius)' }}
            />
          ))}
        </div>

        {/* Rows */}
        <div
          style={{
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            overflow: 'hidden',
          }}
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
      </div>
    </main>
  );
}
