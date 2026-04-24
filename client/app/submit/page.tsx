'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { submitRequest } from '@/lib/api';

const schema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  message: z
    .string()
    .min(10, 'Message must be at least 10 characters')
    .max(2000, 'Message is too long'),
});

type FormValues = z.infer<typeof schema>;

export default function SubmitPage() {
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormValues) => {
    setApiError(null);
    try {
      await submitRequest(data);
      setSubmitted(true);
      reset();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  };

  return (
    <main>
      <nav className="nav">
        <Link href="/" className="nav-brand">
          <span className="nav-brand-dot" />
          AI WORKFLOW ENGINE
        </Link>
        <div className="nav-links">
          <Link href="/submit" className="nav-link active">Submit</Link>
          <Link href="/dashboard" className="nav-link">Dashboard</Link>
        </div>
      </nav>

      <div className="page" style={{ maxWidth: 600 }}>
        <div className="page-header">
          <div className="page-label">New Submission</div>
          <h1 className="page-title">Submit a Request</h1>
          <p className="page-subtitle">
            Our AI will automatically categorise and prioritise your message.
          </p>
        </div>

        {submitted ? (
          <div className="success-box animate-in">
            <div className="success-icon">✓</div>
            <div className="success-title">Request Submitted!</div>
            <p className="success-sub">
              Your request is in the queue. AI enrichment will complete shortly —
              check the dashboard to see the results.
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button className="btn btn-primary" onClick={() => setSubmitted(false)}>
                Submit Another
              </button>
              <Link href="/dashboard" className="btn-ghost">
                View Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <div className="card animate-in">
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="name">Name</label>
                <input
                  id="name"
                  className={`form-input${errors.name ? ' error' : ''}`}
                  placeholder="Jane Smith"
                  autoComplete="name"
                  {...register('name')}
                />
                {errors.name && (
                  <span className="form-error">
                    <span>⚠</span> {errors.name.message}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  className={`form-input${errors.email ? ' error' : ''}`}
                  placeholder="jane@example.com"
                  autoComplete="email"
                  {...register('email')}
                />
                {errors.email && (
                  <span className="form-error">
                    <span>⚠</span> {errors.email.message}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="message">Message</label>
                <textarea
                  id="message"
                  className={`form-textarea${errors.message ? ' error' : ''}`}
                  placeholder="Describe your issue or request in detail…"
                  rows={5}
                  {...register('message')}
                />
                {errors.message && (
                  <span className="form-error">
                    <span>⚠</span> {errors.message.message}
                  </span>
                )}
              </div>

              {apiError && (
                <div
                  style={{
                    padding: '10px 14px',
                    marginBottom: '1rem',
                    background: 'var(--red-dim)',
                    border: '1px solid var(--red)',
                    borderRadius: 'var(--radius)',
                    color: 'var(--red)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12,
                  }}
                >
                  ⚠ {apiError}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
                style={{ width: '100%' }}
              >
                {isSubmitting ? (
                  <>
                    <span className="spinner" />
                    Submitting…
                  </>
                ) : (
                  'Submit Request →'
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
