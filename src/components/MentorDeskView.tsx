import React, { useState } from 'react';
import { Plus, CheckCircle2, Calendar, Clock, Coins, Sparkles, AlertCircle, Users } from 'lucide-react';
import { CATEGORIES, DIFFICULTIES, DURATIONS } from '../config';
import { getOpenSlotCount } from '../engine/skillSwapEngine';
import { Booking, Category, Difficulty, Member, SessionDuration, SkillOffer } from '../types';
import { formatDate, formatTime } from '../utils/formatters';

interface MentorDeskViewProps {
  activeMember: Member;
  myOffers: SkillOffer[];
  mentorBookings: Booking[];
  onCreateOffer: (input: {
    title: string;
    category: Category;
    difficulty: Difficulty;
    duration: SessionDuration;
    creditCost: number;
    description: string;
    slotStartIsos: string[];
  }) => { ok: boolean; error?: string };
  onCompleteSession: (bookingId: string) => void;
}

export const MentorDeskView: React.FC<MentorDeskViewProps> = ({
  activeMember,
  myOffers,
  mentorBookings,
  onCreateOffer,
  onCompleteSession,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category>('Web Development');
  const [difficulty, setDifficulty] = useState<Difficulty>('Beginner');
  const [duration, setDuration] = useState<SessionDuration>(60);
  const [creditCost, setCreditCost] = useState<number>(2);
  const [description, setDescription] = useState('');
  const [slotInput, setSlotInput] = useState('');
  const [slots, setSlots] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  const handleAddSlot = () => {
    if (!slotInput) return;
    const ms = new Date(slotInput).getTime();
    if (Number.isNaN(ms) || ms <= Date.now()) {
      setErrorMsg('Please choose a future date and time for the slot.');
      return;
    }
    const iso = new Date(ms).toISOString();
    if (!slots.includes(iso)) {
      setSlots([...slots, iso]);
    }
    setSlotInput('');
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onCreateOffer({
      title,
      category,
      difficulty,
      duration,
      creditCost,
      description,
      slotStartIsos: slots,
    });
    if (!res.ok) {
      setErrorMsg(res.error || 'Could not publish offer.');
    } else {
      setTitle('');
      setDescription('');
      setSlots([]);
      setErrorMsg('');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Mentor Desk
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Publish skill offers as <strong className="text-slate-800 dark:text-slate-200">{activeMember.name}</strong> and mark completed sessions to earn time-credits.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Create Offer Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-6 shadow-sm space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 text-indigo-500 font-semibold text-sm">
            <Sparkles className="h-4 w-4" />
            Publish New Skill Offer
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Skill Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., React Hooks & State Patterns"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Duration
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value) as SessionDuration)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
              >
                {DURATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d} minutes
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Credit Cost (1–5)
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={creditCost}
                onChange={(e) => setCreditCost(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What will learners build or master in this session?"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Add Available Time Slots
            </label>
            <div className="flex gap-2">
              <input
                type="datetime-local"
                value={slotInput}
                onChange={(e) => setSlotInput(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={handleAddSlot}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-800 dark:bg-slate-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700 dark:hover:bg-slate-600"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
            {slots.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {slots.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-300"
                  >
                    {formatDate(s)} {formatTime(s)}
                    <button
                      type="button"
                      onClick={() => setSlots(slots.filter((x) => x !== s))}
                      className="text-indigo-400 hover:text-rose-500 font-bold"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-400">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-sm font-semibold text-white shadow-md hover:from-indigo-500 hover:to-violet-500 transition-all"
          >
            Publish Skill Offer
          </button>
        </form>

        {/* Right Column: Mentor Sessions & My Offers */}
        <div className="xl:col-span-7 space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <Users className="h-5 w-5 text-indigo-500" />
              Incoming Mentor Sessions ({mentorBookings.length})
            </h3>

            {mentorBookings.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
                No learners have booked your sessions yet.
              </p>
            ) : (
              <div className="space-y-3">
                {mentorBookings.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-slate-900 dark:text-white">
                          {b.skillTitle}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                            b.status === 'Booked'
                              ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                              : b.status === 'Completed'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                              : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Learner: <strong>{b.learnerName}</strong> • {formatDate(b.startIso)} at{' '}
                        {formatTime(b.startIso)} • +{b.creditCost} cr
                      </p>
                    </div>

                    {b.status === 'Booked' && (
                      <button
                        type="button"
                        onClick={() => onCompleteSession(b.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors shrink-0"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Mark Completed (+{b.creditCost} cr)
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
              Your Published Offers ({myOffers.length})
            </h3>
            <div className="space-y-3">
              {myOffers.map((o) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 p-4"
                >
                  <div>
                    <p className="font-semibold text-sm text-slate-900 dark:text-white">
                      {o.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-3">
                      <span>{o.category}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {o.duration}m
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> {getOpenSlotCount(o)} open slots
                      </span>
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-bold text-sm text-indigo-600 dark:text-indigo-400">
                    <Coins className="h-4 w-4" /> {o.creditCost} cr
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
