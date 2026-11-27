'use client';

import React, { useEffect, useState } from 'react';
import { adminFetch } from '@/lib/api';

interface ScrapRequest {
  id: string;
  requestCode: string;
  customerName: string;
  mobile: string;
  pickupAddress: string;
  approxQuantity: string;
  preferredDate: string;
  status: 'SUBMITTED' | 'SCHEDULED' | 'PICKED_UP' | 'CANCELLED';
  scrapCategory: { name: string };
}

export default function AdminScrapRequestsPage() {
  const [requests, setRequests] = useState<ScrapRequest[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadRequests = async () => {
    try {
      const res = await adminFetch<{ requests: ScrapRequest[] }>('/admin/scrap-requests');
      setRequests(res.requests || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load scrap requests');
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const updateStatus = async (
    id: string,
    status: 'SUBMITTED' | 'SCHEDULED' | 'PICKED_UP' | 'CANCELLED'
  ) => {
    await adminFetch(`/admin/scrap-requests/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    loadRequests();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Scrap Pickup Requests</h1>
        <p className="text-sm text-slate-500">
          Track and update customer scrap collection requests.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      <div className="space-y-4">
        {requests.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No scrap pickup requests yet.
          </div>
        ) : (
          requests.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div>
                <p className="font-bold text-slate-900">
                  {r.requestCode} · {r.scrapCategory?.name} ({r.approxQuantity})
                </p>
                <p className="text-xs text-slate-600">
                  {r.customerName} (+91 {r.mobile}) · Preferred:{' '}
                  {new Date(r.preferredDate).toLocaleDateString()}
                </p>
                <p className="text-xs text-slate-500">{r.pickupAddress}</p>
              </div>
              <select
                value={r.status}
                onChange={(e) =>
                  updateStatus(
                    r.id,
                    e.target.value as 'SUBMITTED' | 'SCHEDULED' | 'PICKED_UP' | 'CANCELLED'
                  )
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800"
              >
                <option value="SUBMITTED">SUBMITTED</option>
                <option value="SCHEDULED">SCHEDULED</option>
                <option value="PICKED_UP">PICKED_UP</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
