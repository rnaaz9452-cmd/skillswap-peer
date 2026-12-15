import React, { useMemo, useState } from 'react';
import { Calendar, Clock, Coins, Star, XCircle, CheckCircle2, Ban } from 'lucide-react';
import { TWO_HOURS_MS } from '../config';
import { Booking } from '../types';
import { formatDate, formatTime } from '../utils/formatters';

type SessionTab = 'All' | 'Upcoming' | 'Completed' | 'Cancelled';

interface MySessionsViewProps {
  bookings: Booking[];
  onRequestCancel: (booking: Booking) => void;
  onRateSession: (bookingId: string, rating: number) => void;
}

export const MySessionsView: React.FC<MySessionsViewProps> = ({
  bookings,
  onRequestCancel,
  onRateSession,
}) => {
  const [tab, setTab] = useState<SessionTab>('All');

  const filtered = useMemo(() => {
    switch (tab) {
      case 'Upcoming':
        return bookings.filter((b) => b.status === 'Booked');
      case 'Completed':
        return bookings.filter((b) => b.status === 'Completed');
      case 'Cancelled':
        return bookings.filter((b) => b.status === 'Cancelled');
      case 'All':
      default:
        return bookings;
    }
  }, [bookings, tab]);

  const counts = useMemo(
    () => ({
      All: bookings.length,
      Upcoming: bookings.filter((b) => b.status === 'Booked').length,
      Completed: bookings.filter((b) => b.status === 'Completed').length,
      Cancelled: bookings.filter((b) => b.status === 'Cancelled').length,
    }),
    [bookings]
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          My Sessions
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Manage your booked learning sessions. Cancel ≥2 hours early for a 100% refund, or &lt;2 hours for 50% (rounded down).
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(['All', 'Upcoming', 'Completed', 'Cancelled'] as SessionTab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
              tab === t
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <span>{t === 'All' ? 'All Sessions' : t}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                tab === t
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              {counts[t]}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/50 dark:bg-slate-900/40 p-12 text-center">
          <Calendar className="h-10 w-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            No {tab === 'All' ? '' : tab.toLowerCase()} sessions yet
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Visit the Skill Marketplace to book your next peer session.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => {
            const msUntilStart = new Date(b.startIso).getTime() - Date.now();
            const isFullRefund = msUntilStart >= TWO_HOURS_MS;

            return (
              <div
                key={b.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
                      {b.id}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        b.status === 'Booked'
                          ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                          : b.status === 'Completed'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {b.status === 'Booked' && <Clock className="h-3.5 w-3.5" />}
                      {b.status === 'Completed' && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {b.status === 'Cancelled' && <Ban className="h-3.5 w-3.5" />}
                      {b.status}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Mentor: <strong className="text-slate-800 dark:text-slate-200">{b.mentorName}</strong>
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {b.skillTitle}
                  </h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                      {formatDate(b.startIso)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-indigo-500" />
                      {formatTime(b.startIso)} – {formatTime(b.endIso)} ({b.duration} mins)
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400">
                      <Coins className="h-3.5 w-3.5" />
                      {b.creditCost} cr
                    </span>
                  </div>

                  {b.status === 'Cancelled' && typeof b.refundAmount === 'number' && (
                    <p className="text-xs text-sky-600 dark:text-sky-400 font-medium">
                      Refunded {b.refundAmount} credit(s) upon cancellation.
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {b.status === 'Booked' && (
                    <button
                      type="button"
                      onClick={() => onRequestCancel(b)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition-colors"
                    >
                      <XCircle className="h-4 w-4" />
                      Cancel ({isFullRefund ? '100%' : '50%'} Refund)
                    </button>
                  )}

                  {b.status === 'Completed' && (
                    <div className="flex items-center gap-1.5">
                      {b.ratingGiven ? (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          Rated {b.ratingGiven}/5
                        </span>
                      ) : (
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-slate-500 mr-1">Rate:</span>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => onRateSession(b.id, star)}
                              className="p-1 text-slate-400 hover:text-amber-400 transition-colors"
                              aria-label={`Rate ${star} stars`}
                            >
                              <Star className="h-4 w-4" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
