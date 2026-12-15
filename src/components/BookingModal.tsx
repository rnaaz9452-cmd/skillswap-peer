import React, { useState } from 'react';
import { Calendar, Clock, Coins, ShieldCheck, X, AlertCircle } from 'lucide-react';
import { Member, SkillOffer } from '../types';
import { formatDate, formatTime } from '../utils/formatters';

interface BookingModalProps {
  offer: SkillOffer | null;
  activeMember: Member;
  balance: number;
  onClose: () => void;
  onConfirmBooking: (offerId: string, slotId: string) => { ok: boolean; error?: string };
}

export const BookingModal: React.FC<BookingModalProps> = ({
  offer,
  activeMember,
  balance,
  onClose,
  onConfirmBooking,
}) => {
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  if (!offer) return null;

  const nowMs = Date.now();
  const availableSlots = offer.slots.filter(
    (s) => !s.isBooked && new Date(s.startIso).getTime() > nowMs
  );

  const handleConfirm = () => {
    if (submitting) return;
    if (!selectedSlotId) {
      setErrorMsg('Please select an available time slot first.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    const result = onConfirmBooking(offer.id, selectedSlotId);
    setSubmitting(false);
    if (!result.ok) {
      setErrorMsg(result.error || 'Booking failed.');
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4 bg-slate-50/70 dark:bg-slate-900/80">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
              Confirm Session Booking
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              {offer.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 p-4 border border-slate-200/70 dark:border-slate-700/60">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${offer.mentorAvatarColor} text-sm font-bold text-white`}
              >
                {offer.mentorInitials}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Mentor: {offer.mentorName}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {offer.category} • {offer.difficulty} • {offer.duration} mins
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 rounded-lg bg-indigo-500/10 px-3 py-1.5 text-indigo-600 dark:text-indigo-400 font-semibold text-sm">
              <Coins className="h-4 w-4" />
              {offer.creditCost} Credit{offer.creditCost > 1 ? 's' : ''}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Select an Available Time Slot (Next 7 Days)
              </label>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Your Balance: <strong className="text-indigo-500">{balance} cr</strong>
              </span>
            </div>

            {availableSlots.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                No open slots available for this skill right now.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                {availableSlots.map((slot) => {
                  const selected = selectedSlotId === slot.id;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => {
                        setSelectedSlotId(slot.id);
                        setErrorMsg('');
                      }}
                      className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                        selected
                          ? 'border-indigo-500 bg-indigo-500/10 ring-2 ring-indigo-500/30'
                          : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500/60 bg-white dark:bg-slate-800/40'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                        <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                        {formatDate(slot.startIso)}
                      </span>
                      <span className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <Clock className="h-3.5 w-3.5" />
                        {formatTime(slot.startIso)} – {formatTime(slot.endIso)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-600 dark:text-rose-400">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
            <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Booking as <strong className="text-slate-700 dark:text-slate-200">{activeMember.name}</strong>
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting || availableSlots.length === 0}
                onClick={handleConfirm}
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-md hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {submitting ? 'Booking...' : `Pay ${offer.creditCost} Credit${offer.creditCost > 1 ? 's' : ''}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
