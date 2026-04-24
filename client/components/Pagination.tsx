'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';

interface Props {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
}

export function Pagination({ page, totalPages, total, limit }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function goTo(p: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(p));
    router.push(`${pathname}?${params.toString()}`);
  }

  if (totalPages <= 1) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="pagination">
      <span className="pagination-info">
        Showing {from}–{to} of {total}
      </span>
      <div className="pagination-btns">
        <button
          className="page-btn"
          onClick={() => goTo(page - 1)}
          disabled={page <= 1}
        >
          ← Prev
        </button>
        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
          const p = i + 1;
          return (
            <button
              key={p}
              className={`page-btn${p === page ? ' current' : ''}`}
              onClick={() => goTo(p)}
            >
              {p}
            </button>
          );
        })}
        <button
          className="page-btn"
          onClick={() => goTo(page + 1)}
          disabled={page >= totalPages}
        >
          Next →
        </button>
      </div>
    </div>
  );
}
