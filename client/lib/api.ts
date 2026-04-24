export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export interface RequestRecord {
  _id: string;
  name: string;
  email: string;
  message: string;
  category: 'billing' | 'support' | 'feedback' | 'general' | null;
  summary: string | null;
  urgency: 'low' | 'medium' | 'high' | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse {
  success: boolean;
  data: RequestRecord[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateRequestPayload {
  name: string;
  email: string;
  message: string;
}

export async function fetchRequests(
  page: number = 1,
  limit: number = 10,
  category?: string,
): Promise<PaginatedResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (category && category !== 'all') {
    params.set('category', category);
  }

  const res = await fetch(`${API_BASE}/requests?${params.toString()}`, {
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch requests: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

export async function submitRequest(payload: CreateRequestPayload): Promise<void> {
  const res = await fetch(`${API_BASE}/requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.message ?? `Submission failed: ${res.status}`);
  }
}
