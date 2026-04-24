import { RequestRecord } from '@/lib/api';

const CATEGORY_LABELS: Record<string, string> = {
  billing: 'Billing',
  support: 'Support',
  feedback: 'Feedback',
  general: 'General',
};

function CategoryBadge({ category }: { category: string | null }) {
  if (!category) {
    return <span className="badge badge-pending">Processing…</span>;
  }
  return (
    <span className={`badge badge-${category}`}>
      {CATEGORY_LABELS[category] ?? category}
    </span>
  );
}

function UrgencyIndicator({ urgency }: { urgency: string | null }) {
  if (!urgency) return null;
  return (
    <span className={`urgency urgency-${urgency}`}>
      <span className="urgency-dot" />
      {urgency}
    </span>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function RequestCard({ record }: { record: RequestRecord }) {
  return (
    <div className="request-row">
      <div>
        <div className="request-meta">
          <span className="request-name">{record.name}</span>
          <span className="request-email">{record.email}</span>
          <CategoryBadge category={record.category} />
          <UrgencyIndicator urgency={record.urgency} />
        </div>
        {record.summary ? (
          <p className="request-summary">{record.summary}</p>
        ) : (
          <p className="request-message-preview">
            {record.message.length > 120
              ? record.message.slice(0, 120) + '…'
              : record.message}
          </p>
        )}
      </div>
      <div className="request-side">
        <span className="request-date">{formatDate(record.createdAt)}</span>
      </div>
    </div>
  );
}
