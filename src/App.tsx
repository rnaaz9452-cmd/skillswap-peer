import React, { useMemo, useState } from 'react';
import {
  Store,
  Wallet,
  Calendar,
  Briefcase,
  User,
  Sun,
  Moon,
  RotateCcw,
  Bell,
  Menu,
  X,
  Coins,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import {
  DEVELOPER_ROLL_NUMBER,
  PROJECT_NAME,
  PROJECT_TAGLINE,
  TWO_HOURS_MS,
} from './config';
import {
  bookSession,
  cancelSession,
  completeSession,
  createSkillOffer,
  getMemberWalletSummary,
  rateSession,
} from './engine/skillSwapEngine';
import { useSkillSwapStore } from './hooks/useSkillSwapStore';
import { Booking, NavTab, SkillOffer } from './types';
import { MarketplaceView } from './components/MarketplaceView';
import { WalletView } from './components/WalletView';
import { MySessionsView } from './components/MySessionsView';
import { MentorDeskView } from './components/MentorDeskView';
import { ProfileView } from './components/ProfileView';
import { BookingModal } from './components/BookingModal';
import { ConfirmDialog } from './components/ConfirmDialog';

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'marketplace', label: 'Skill Marketplace', icon: Store },
  { id: 'wallet', label: 'Credit Wallet', icon: Wallet },
  { id: 'sessions', label: 'My Sessions', icon: Calendar },
  { id: 'mentor', label: 'Mentor Desk', icon: Briefcase },
  { id: 'profile', label: 'Profile & Stats', icon: User },
];

export function App() {
  const { state, setState, theme, toggleTheme, resetDemoData } = useSkillSwapStore();
  const [activeTab, setActiveTab] = useState<NavTab>('marketplace');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<SkillOffer | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  };

  const activeMember = useMemo(
    () => state.members.find((m) => m.id === state.activeMemberId) || state.members[0],
    [state.members, state.activeMemberId]
  );

  const wallet = useMemo(
    () => getMemberWalletSummary(state, activeMember.id),
    [state, activeMember.id]
  );

  const learnerBookings = useMemo(
    () => state.bookings.filter((b) => b.learnerId === activeMember.id),
    [state.bookings, activeMember.id]
  );

  const mentorBookings = useMemo(
    () => state.bookings.filter((b) => b.mentorId === activeMember.id),
    [state.bookings, activeMember.id]
  );

  const myOffers = useMemo(
    () => state.offers.filter((o) => o.mentorId === activeMember.id),
    [state.offers, activeMember.id]
  );

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const handleSwitchMember = (memberId: string) => {
    setState((prev) => ({ ...prev, activeMemberId: memberId }));
    const nextMember = state.members.find((m) => m.id === memberId);
    if (nextMember) {
      showToast('success', `Switched active member to ${nextMember.name}`);
    }
  };

  const handleConfirmBooking = (offerId: string, slotId: string) => {
    const res = bookSession(state, {
      offerId,
      slotId,
      learnerId: activeMember.id,
    });
    if (res.ok) {
      setState(res.state);
      showToast('success', `Session booked! ID: ${res.booking?.id}`);
    }
    return { ok: res.ok, error: res.error };
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    const res = cancelSession(state, {
      bookingId: cancelTarget.id,
      actorId: activeMember.id,
    });
    setCancelTarget(null);
    if (res.ok) {
      setState(res.state);
      showToast('success', `Session cancelled. Refunded ${res.refundAmount} credit(s).`);
    } else {
      showToast('error', res.error || 'Could not cancel session.');
    }
  };

  const handleCompleteSession = (bookingId: string) => {
    const res = completeSession(state, {
      bookingId,
      mentorId: activeMember.id,
    });
    if (res.ok) {
      setState(res.state);
      showToast('success', 'Session marked completed and credits earned!');
    } else {
      showToast('error', res.error || 'Could not complete session.');
    }
  };

  const handleRateSession = (bookingId: string, rating: number) => {
    const res = rateSession(state, {
      bookingId,
      learnerId: activeMember.id,
      rating,
    });
    if (res.ok) {
      setState(res.state);
      showToast('success', `Thank you for rating ${rating}/5!`);
    } else {
      showToast('error', res.error || 'Could not submit rating.');
    }
  };

  const handleCreateOffer = (input: Parameters<typeof createSkillOffer>[1] extends infer T ? Omit<T, 'mentorId'> : never) => {
    const res = createSkillOffer(state, {
      ...input,
      mentorId: activeMember.id,
    });
    if (res.ok) {
      setState(res.state);
      showToast('success', 'New skill offer published to the marketplace!');
    }
    return { ok: res.ok, error: res.error };
  };

  const markAllRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col border-r border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/95 sticky top-0 h-screen">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                {PROJECT_NAME}
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                Time-Credit Exchange
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 italic">
            "{PROJECT_TAGLINE}"
          </p>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                  active
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="rounded-xl bg-slate-100 dark:bg-slate-800/70 p-3.5 text-xs space-y-1">
            <p className="font-bold text-slate-800 dark:text-slate-200">
              Project: {PROJECT_NAME}
            </p>
            <p className="text-slate-600 dark:text-slate-400">
              Developer Roll Number:{' '}
              <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                {DEVELOPER_ROLL_NUMBER}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden rounded-xl p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              <div className="lg:hidden flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-500" />
                <span className="font-extrabold text-base">{PROJECT_NAME}</span>
              </div>
              <div className="hidden sm:flex items-center gap-2 rounded-xl bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <Coins className="h-4 w-4" />
                <span>{wallet.balance} Credits</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <span className="text-slate-400">Roll No:</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{DEVELOPER_ROLL_NUMBER}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Member Switcher */}
              <select
                aria-label="Switch active member"
                value={activeMember.id}
                onChange={(e) => handleSwitchMember(e.target.value)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              >
                {state.members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.specialty.split('&')[0].trim()})
                  </option>
                ))}
              </select>

              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(!notifOpen);
                    if (!notifOpen) markAllRead();
                  }}
                  className="relative rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl p-4 z-50">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-bold">Notifications</span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs text-slate-400 hover:text-slate-600"
                      >
                        Close
                      </button>
                    </div>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {state.notifications.length === 0 ? (
                        <p className="text-xs text-slate-500 py-4 text-center">
                          No notifications yet.
                        </p>
                      ) : (
                        state.notifications.slice(0, 8).map((n) => (
                          <div
                            key={n.id}
                            className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2.5 text-xs"
                          >
                            <p className="font-semibold text-slate-800 dark:text-slate-200">
                              {n.title}
                            </p>
                            <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                              {n.message}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Mobile Nav Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setResetConfirmOpen(true);
                }}
                className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-rose-500 hover:bg-rose-500/10"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Demo Data
              </button>
            </div>
          )}
        </header>

        {/* Main View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'marketplace' && (
            <MarketplaceView
              offers={state.offers}
              activeMember={activeMember}
              onSelectOffer={(offer) => setSelectedOffer(offer)}
            />
          )}
          {activeTab === 'wallet' && (
            <WalletView activeMember={activeMember} wallet={wallet} />
          )}
          {activeTab === 'sessions' && (
            <MySessionsView
              bookings={learnerBookings}
              onRequestCancel={(b) => setCancelTarget(b)}
              onRateSession={handleRateSession}
            />
          )}
          {activeTab === 'mentor' && (
            <MentorDeskView
              activeMember={activeMember}
              myOffers={myOffers}
              mentorBookings={mentorBookings}
              onCreateOffer={handleCreateOffer}
              onCompleteSession={handleCompleteSession}
            />
          )}
          {activeTab === 'profile' && (
            <ProfileView
              activeMember={activeMember}
              wallet={wallet}
              learnerBookings={learnerBookings}
              mentorBookings={mentorBookings}
              myOffers={myOffers}
            />
          )}
        </main>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${
            toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Booking Modal */}
      <BookingModal
        offer={selectedOffer}
        activeMember={activeMember}
        balance={wallet.balance}
        onClose={() => setSelectedOffer(null)}
        onConfirmBooking={handleConfirmBooking}
      />

      {/* Cancel Session Confirmation */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Booked Session?"
        message={
          cancelTarget
            ? new Date(cancelTarget.startIso).getTime() - Date.now() >= TWO_HOURS_MS
              ? `You are cancelling "${cancelTarget.skillTitle}" at least 2 hours in advance. You will receive a 100% refund (${cancelTarget.creditCost} credits).`
              : `You are cancelling "${cancelTarget.skillTitle}" less than 2 hours before start. You will receive a 50% refund (${Math.floor(
                  cancelTarget.creditCost * 0.5
                )} credit(s)).`
            : ''
        }
        confirmLabel="Confirm Cancellation"
        danger
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />

      {/* Reset Demo Data Confirmation */}
      <ConfirmDialog
        open={resetConfirmOpen}
        title="Reset Demo Data?"
        message="This will clear all bookings, custom offers, and ledger transactions, restoring all 5 demo members to 10 starting credits."
        confirmLabel="Reset Everything"
        danger
        onConfirm={() => {
          resetDemoData();
          setResetConfirmOpen(false);
          showToast('success', 'Demo data restored to initial state.');
        }}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </div>
  );
}

export default App;
