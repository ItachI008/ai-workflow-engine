import Link from 'next/link';

export default function HomePage() {
  return (
    <main>
      <nav className="nav">
        <div className="nav-brand">
          <span className="nav-brand-dot" />
          AI WORKFLOW ENGINE
        </div>
        <div className="nav-links">
          <Link href="/submit" className="nav-link">Submit</Link>
          <Link href="/dashboard" className="nav-link">Dashboard</Link>
        </div>
      </nav>

      <div className="home-hero">
        <div className="hero-grid" />
        <div className="hero-label">v1.0 — Request Intake System</div>
        <h1 className="hero-title">
          Intelligent<br />
          <span>Request Triage</span>
        </h1>
        <p className="hero-sub">
          Submit a request and watch AI automatically categorise, summarise,
          and prioritise it in real time.
        </p>
        <div className="hero-actions">
          <Link href="/submit" className="btn btn-primary">
            Submit a Request →
          </Link>
          <Link href="/dashboard" className="btn-ghost">
            View Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
