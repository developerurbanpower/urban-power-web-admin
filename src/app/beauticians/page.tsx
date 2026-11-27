'use client';

import React, { useEffect, useState } from 'react';
import { adminFetch } from '@/lib/api';

interface Category {
  id: string;
  name: string;
}

interface Beautician {
  id: string;
  name: string;
  mobile: string;
  experienceYears: number;
  serviceAreas: string[];
  isActive: boolean;
  skills: { category: { id: string; name: string } }[];
}

export default function AdminBeauticiansPage() {
  const [beauticians, setBeauticians] = useState<Beautician[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [experienceYears, setExperienceYears] = useState('2');
  const [areasText, setAreasText] = useState('302001, Jaipur');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [bRes, cRes] = await Promise.all([
        adminFetch<{ beauticians: Beautician[] }>('/beauticians'),
        adminFetch<{ categories: Category[] }>('/admin/beauty/categories'),
      ]);
      setBeauticians(bRes.beauticians || []);
      setCategories(cRes.categories || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load beauticians');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleSkill = (id: string) => {
    setSelectedSkills((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await adminFetch('/beauticians', {
        method: 'POST',
        body: JSON.stringify({
          name,
          mobile,
          experienceYears: Number(experienceYears),
          serviceAreas: areasText.split(',').map((s) => s.trim()).filter(Boolean),
          categoryIds: selectedSkills.length ? selectedSkills : categories.map((c) => c.id),
        }),
      });
      setName('');
      setMobile('');
      setSelectedSkills([]);
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add beautician');
    }
  };

  const toggleActive = async (b: Beautician) => {
    await adminFetch(`/beauticians/${b.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: !b.isActive }),
    });
    loadData();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Beauticians</h1>
        <p className="text-sm text-slate-500">
          Manage beautician profiles, category skills, and service pincodes/cities.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
      >
        <h2 className="text-base font-bold text-slate-900">Add Beautician</h2>
        <div className="grid gap-4 sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            type="tel"
            required
            maxLength={10}
            placeholder="10-digit Mobile"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            type="number"
            required
            placeholder="Experience (yrs)"
            value={experienceYears}
            onChange={(e) => setExperienceYears(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Pincodes / Cities (comma separated)"
            value={areasText}
            onChange={(e) => setAreasText(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = selectedSkills.includes(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleSkill(cat.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 text-slate-600'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        <button
          type="submit"
          className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Add Beautician
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">
          Registered Beauticians ({beauticians.length})
        </h2>
        <div className="mt-4 divide-y divide-slate-100">
          {beauticians.map((b) => (
            <div key={b.id} className="flex flex-wrap items-center justify-between gap-4 py-3.5">
              <div>
                <p className="font-semibold text-slate-900">
                  {b.name} · +91 {b.mobile}
                </p>
                <p className="text-xs text-slate-500">
                  {b.experienceYears} yrs exp · Areas: {b.serviceAreas.join(', ')} · Skills:{' '}
                  {b.skills.map((s) => s.category.name).join(', ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleActive(b)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                  b.isActive
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {b.isActive ? 'Active' : 'Inactive'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
