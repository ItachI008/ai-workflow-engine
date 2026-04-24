'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';

const CATEGORIES = [
  { value: 'all', label: 'All' },
  { value: 'billing', label: 'Billing' },
  { value: 'support', label: 'Support' },
  { value: 'feedback', label: 'Feedback' },
  { value: 'general', label: 'General' },
];

export function CategoryFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams.get('category') ?? 'all';

  function setCategory(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === 'all') {
      params.delete('category');
    } else {
      params.set('category', value);
    }
    // Reset to page 1 when filter changes
    params.delete('page');
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="filter-bar">
      {CATEGORIES.map(({ value, label }) => (
        <button
          key={value}
          className={`filter-btn${current === value ? ' active' : ''}`}
          onClick={() => setCategory(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
