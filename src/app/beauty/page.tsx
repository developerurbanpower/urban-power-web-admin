'use client';

import React, { useEffect, useState } from 'react';
import { adminFetch } from '@/lib/api';

interface Category {
  id: string;
  name: string;
  isActive: boolean;
}

interface BeautyService {
  id: string;
  name: string;
  shortDesc: string;
  durationMinutes: number;
  priceInr: number;
  isActive: boolean;
  isPopular: boolean;
  category: { id: string; name: string };
}

export default function AdminBeautyCataloguePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [services, setServices] = useState<BeautyService[]>([]);
  const [categoryId, setCategoryId] = useState('');
  const [name, setName] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('45');
  const [priceInr, setPriceInr] = useState('999');
  const [error, setError] = useState<string | null>(null);

  const loadCatalogue = async () => {
    try {
      const [catRes, svcRes] = await Promise.all([
        adminFetch<{ categories: Category[] }>('/admin/beauty/categories'),
        adminFetch<{ services: BeautyService[] }>('/admin/beauty/services'),
      ]);
      setCategories(catRes.categories || []);
      setServices(svcRes.services || []);
      if (catRes.categories?.length && !categoryId) {
        setCategoryId(catRes.categories[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load catalogue');
    }
  };

  useEffect(() => {
    loadCatalogue();
  }, []);

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await adminFetch('/admin/beauty/services', {
        method: 'POST',
        body: JSON.stringify({
          categoryId,
          name,
          shortDesc,
          durationMinutes: Number(durationMinutes),
          priceInr: Number(priceInr),
        }),
      });
      setName('');
      setShortDesc('');
      loadCatalogue();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create service');
    }
  };

  const toggleServiceActive = async (svc: BeautyService) => {
    await adminFetch(`/admin/beauty/services/${svc.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: !svc.isActive }),
    });
    loadCatalogue();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Beauty Catalogue</h1>
        <p className="text-sm text-slate-500">
          Add new beauty services, manage pricing & durations, and toggle visibility.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      {/* Add Service Form */}
      <form
        onSubmit={handleAddService}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
      >
        <h2 className="text-base font-bold text-slate-900">Add New Beauty Service</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Service Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            type="number"
            required
            placeholder="Duration (mins)"
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            type="number"
            required
            placeholder="Price (INR)"
            value={priceInr}
            onChange={(e) => setPriceInr(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            required
            placeholder="Short description"
            value={shortDesc}
            onChange={(e) => setShortDesc(e.target.value)}
            className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Add Service
          </button>
        </div>
      </form>

      {/* Services Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">All Services ({services.length})</h2>
        <div className="mt-4 divide-y divide-slate-100">
          {services.map((svc) => (
            <div key={svc.id} className="flex flex-wrap items-center justify-between gap-4 py-3.5">
              <div>
                <p className="font-semibold text-slate-900">
                  {svc.name}{' '}
                  <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {svc.category?.name}
                  </span>
                </p>
                <p className="text-xs text-slate-500">
                  ₹{svc.priceInr} · {svc.durationMinutes} mins — {svc.shortDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleServiceActive(svc)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                  svc.isActive
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {svc.isActive ? 'Active' : 'Hidden'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
