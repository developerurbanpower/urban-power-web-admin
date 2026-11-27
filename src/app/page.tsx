'use client';

import React, { useEffect, useState } from 'react';
import { adminFetch } from '@/lib/api';

interface Summary {
  pendingAssignments: number;
  totalBookings: number;
  openScrapRequests: number;
  groceryWaitlist: number;
  openEnquiries: number;
}

interface PlatformService {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  status: 'ACTIVE' | 'COMING_SOON' | 'INACTIVE';
}

export default function AdminOverviewPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [services, setServices] = useState<PlatformService[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [sumRes, svcRes] = await Promise.all([
        adminFetch<Summary>('/admin/summary'),
        adminFetch<{ services: PlatformService[] }>('/admin/platform-services'),
      ]);
      setSummary(sumRes);
      setServices(svcRes.services || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateServiceStatus = async (
    id: string,
    status: 'ACTIVE' | 'COMING_SOON' | 'INACTIVE'
  ) => {
    try {
      await adminFetch(`/admin/platform-services/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Operations Overview</h1>
        <p className="text-sm text-slate-500">
          Live metrics and platform service visibility controls.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      {/* Metrics */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Pending Assignments</p>
          <p className="mt-2 text-2xl font-bold text-amber-600">
            {summary?.pendingAssignments ?? '—'}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total Beauty Bookings</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {summary?.totalBookings ?? '—'}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Open Scrap Requests</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {summary?.openScrapRequests ?? '—'}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Grocery Waitlist</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {summary?.groceryWaitlist ?? '—'}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Open Enquiries</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {summary?.openEnquiries ?? '—'}
          </p>
        </div>
      </div>

      {/* Platform Services Control */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Platform Service Visibility</h2>
        <p className="text-xs text-slate-500">
          Activate, set to Coming Soon, or hide services without changing website code.
        </p>

        <div className="mt-5 divide-y divide-slate-100">
          {services.map((svc) => (
            <div key={svc.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div>
                <p className="font-semibold text-slate-900">{svc.name}</p>
                <p className="text-xs text-slate-500">{svc.tagline}</p>
              </div>
              <select
                value={svc.status}
                onChange={(e) =>
                  updateServiceStatus(
                    svc.id,
                    e.target.value as 'ACTIVE' | 'COMING_SOON' | 'INACTIVE'
                  )
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="COMING_SOON">COMING_SOON</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
