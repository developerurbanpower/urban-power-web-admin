'use client';

import React, { useEffect, useState } from 'react';
import { adminFetch } from '@/lib/api';

interface Booking {
  id: string;
  bookingCode: string;
  scheduledDate: string;
  timeSlot: string;
  totalAmountInr: number;
  status: string;
  assignmentStatus: string;
  user: { name: string | null; mobile: string };
  address: { line1: string; city: string; pincode: string };
  items: { id: string; serviceName: string; quantity: number }[];
  beautician?: { id: string; name: string; mobile: string } | null;
}

interface SuggestedBeautician {
  id: string;
  name: string;
  experienceYears: number;
  matchedSkills: number;
  totalRequiredSkills: number;
  areaMatch: boolean;
  score: number;
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [suggestions, setSuggestions] = useState<SuggestedBeautician[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBookings = async () => {
    try {
      const res = await adminFetch<{ bookings: Booking[] }>('/admin/bookings');
      setBookings(res.bookings || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bookings');
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const openAssignment = async (booking: Booking) => {
    setSelectedBooking(booking);
    setLoadingSuggestions(true);
    try {
      const res = await adminFetch<{ suggestions: SuggestedBeautician[] }>(
        `/beauticians/suggest/${booking.id}`
      );
      setSuggestions(res.suggestions || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load eligible beauticians');
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const confirmAssign = async (beauticianId: string) => {
    if (!selectedBooking) return;
    try {
      await adminFetch('/beauticians/assign', {
        method: 'POST',
        body: JSON.stringify({ bookingId: selectedBooking.id, beauticianId }),
      });
      setSelectedBooking(null);
      loadBookings();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Assignment failed');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Beauty Bookings & Assignment</h1>
        <p className="text-sm text-slate-500">
          Review booking requests, inspect eligible beautician suggestions, and manually confirm assignment.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      <div className="space-y-4">
        {bookings.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No beauty bookings yet.
          </div>
        ) : (
          bookings.map((b) => (
            <div
              key={b.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="font-bold text-slate-900">{b.bookingCode}</span>
                  <span className="ml-3 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                    {b.status}
                  </span>
                  <p className="mt-1 text-xs text-slate-600">
                    Customer: {b.user.name || 'Customer'} (+91 {b.user.mobile}) · ₹{b.totalAmountInr}
                  </p>
                  <p className="text-xs text-slate-500">
                    {new Date(b.scheduledDate).toLocaleDateString()} · {b.timeSlot} · {b.address.line1}, {b.address.city} ({b.address.pincode})
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {b.beautician ? (
                    <span className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                      Assigned: {b.beautician.name}
                    </span>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => openAssignment(b)}
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    {b.beautician ? 'Reassign Beautician' : 'Assign Beautician'}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Assignment Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">
              Assign Beautician — {selectedBooking.bookingCode}
            </h2>
            <p className="text-xs text-slate-500">
              Ranked by matching skills, schedule availability, and pincode ({selectedBooking.address.pincode}).
            </p>

            <div className="mt-5 space-y-3">
              {loadingSuggestions ? (
                <p className="text-sm text-slate-500">Finding eligible beauticians...</p>
              ) : suggestions.length === 0 ? (
                <p className="rounded-xl bg-amber-50 p-4 text-xs text-amber-900">
                  No matching active beauticians found for this category/day. Add a beautician in the Beauticians tab first.
                </p>
              ) : (
                suggestions.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-4"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{s.name}</p>
                      <p className="text-xs text-slate-500">
                        {s.experienceYears} yrs exp · Skills {s.matchedSkills}/{s.totalRequiredSkills} ·{' '}
                        {s.areaMatch ? 'Area Match' : 'Outside Pincode'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => confirmAssign(s.id)}
                      className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      Confirm Assign
                    </button>
                  </div>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() => setSelectedBooking(null)}
              className="mt-5 w-full rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
