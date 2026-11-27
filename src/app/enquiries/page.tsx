'use client';

import React, { useEffect, useState } from 'react';
import { adminFetch } from '@/lib/api';

interface Enquiry {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  subject: string;
  message: string;
  status: 'OPEN' | 'RESOLVED';
  createdAt: string;
}

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadEnquiries = async () => {
    try {
      const res = await adminFetch<{ enquiries: Enquiry[] }>('/admin/enquiries');
      setEnquiries(res.enquiries || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load enquiries');
    }
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  const toggleResolved = async (enq: Enquiry) => {
    const next = enq.status === 'OPEN' ? 'RESOLVED' : 'OPEN';
    await adminFetch(`/admin/enquiries/${enq.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    loadEnquiries();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Customer Enquiries</h1>
        <p className="text-sm text-slate-500">Review and resolve incoming support messages.</p>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      <div className="space-y-4">
        {enquiries.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No customer enquiries yet.
          </div>
        ) : (
          enquiries.map((e) => (
            <div
              key={e.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div>
                <p className="font-bold text-slate-900">{e.subject}</p>
                <p className="text-xs text-slate-600">
                  {e.name} (+91 {e.mobile}) {e.email ? `· ${e.email}` : ''}
                </p>
                <p className="mt-2 text-sm text-slate-700">{e.message}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleResolved(e)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  e.status === 'RESOLVED'
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {e.status}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
