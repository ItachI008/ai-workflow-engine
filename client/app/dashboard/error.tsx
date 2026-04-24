'use client';

import Link from 'next/link';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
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
        <div className="state-box" style={{ marginTop: '4rem' }}>
          <div className="state-icon">⚡</div>
          <div className="state-title">Unable to Load Dashboard</div>
          <p className="state-sub">
            {error.message || 'The API is unreachable. Make sure the backend server is running.'}
          </p>
          <button className="btn btn-primary" onClick={reset} style={{ marginTop: 8 }}>
            Retry
          </button>
        </div>
      </div>
    </main>
  );
}
