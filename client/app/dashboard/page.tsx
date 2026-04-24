import { Suspense } from 'react';
import Link from 'next/link';
import { fetchRequests } from '@/lib/api';
import { RequestCard } from '@/components/RequestCard';
import { CategoryFilter } from '@/components/CategoryFilter';
import { Pagination } from '@/components/Pagination';

interface PageProps {
  searchParams: {
    page?: string;
    category?: string;
  };
}

async function RequestsList({
  page,
  category,
}: {
  page: number;
  category?: string;
}) {
  const result = await fetchRequests(page, 10, category);

  if (result.data.length === 0) {
    return (
      <div className="state-box">
        <div className="state-icon">
          {category && category !== 'all' ? '🔍' : '📬'}
        </div>
        <div className="state-title">
          {category && category !== 'all'
            ? `No ${category} requests found`
            : 'No requests yet'}
        </div>
        <p className="state-sub">
          {category && category !== 'all'
            ? 'Try a different category filter.'
            : 'Be the first to submit a request.'}
        </p>
        <Link href="/submit" className="btn btn-primary" style={{ marginTop: 8 }}>
          Submit a Request →
        </Link>
      </div>
    );
  }

  return (
    <>
      {/* Stats bar */}
      <div className="stats-bar">
        <div className="stat-item">
          <span className="stat-value">{result.total}</span>
          <span className="stat-label">Total</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">{result.data.filter((r) => r.urgency === 'high').length}</span>
          <span className="stat-label">High urgency</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">{result.data.filter((r) => !r.category).length}</span>
          <span className="stat-label">Pending AI</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">{result.totalPages}</span>
          <span className="stat-label">Pages</span>
        </div>
      </div>

      {/* Requests */}
      <div className="requests-grid">
        {result.data.map((record) => (
          <RequestCard key={record._id} record={record} />
        ))}
      </div>

      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        total={result.total}
        limit={result.limit}
      />
    </>
  );
}

export default async function DashboardPage({ searchParams }: PageProps) {
  const page = Math.max(1, parseInt(searchParams.page ?? '1', 10) || 1);
  const category = searchParams.category;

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
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <div className="page-label">Request Intake</div>
            <h1 className="page-title">Dashboard</h1>
            <p className="page-subtitle">
              AI-enriched submissions — category, urgency, and summaries are generated automatically.
            </p>
          </div>
          <Link href="/submit" className="btn btn-primary" style={{ flexShrink: 0 }}>
            + New Request
          </Link>
        </div>

        {/* Category filter — client component for URL interaction */}
        <Suspense>
          <CategoryFilter />
        </Suspense>

        {/* Data — server component, re-fetches on search param change */}
        <Suspense
          fallback={
            <div className="state-box">
              <div className="state-icon">⏳</div>
              <div className="state-title">Loading requests…</div>
            </div>
          }
        >
          <RequestsList page={page} category={category} />
        </Suspense>
      </div>
    </main>
  );
}
