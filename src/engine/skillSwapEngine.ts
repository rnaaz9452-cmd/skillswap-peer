import {
  MAX_ACTIVE_BOOKINGS,
  STARTING_CREDITS,
  TWO_HOURS_MS,
} from '../config';
import {
  AppNotification,
  Booking,
  Category,
  Difficulty,
  LedgerTransaction,
  SessionDuration,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
} from '../types';

export interface EngineResult {
  ok: boolean;
  error?: string;
  state: SkillSwapState;
  booking?: Booking;
  refundAmount?: number;
}

export interface WalletSummary {
  balance: number;
  totalEarned: number;
  totalSpent: number;
  transactionCount: number;
  transactions: LedgerTransaction[];
}

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  const time = Date.now().toString(36).toUpperCase();
  return `${prefix}-${time}-${rand}`;
}

function addNotification(
  notifications: AppNotification[],
  title: string,
  message: string,
  type: AppNotification['type'],
  nowMs: number
): AppNotification[] {
  const next: AppNotification = {
    id: generateId('NOTIF'),
    title,
    message,
    type,
    timestamp: new Date(nowMs).toISOString(),
    read: false,
  };
  return [next, ...notifications].slice(0, 30);
}

/**
 * Centralized wallet accounting:
 * Balance ALWAYS equals STARTING_CREDITS + sum of all signed ledger transactions.
 */
export function getMemberWalletSummary(
  state: SkillSwapState,
  memberId: string
): WalletSummary {
  const memberTxs = state.transactions
    .filter((tx) => tx.memberId === memberId)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  let netDelta = 0;
  let totalEarned = 0;
  let totalSpent = 0;

  for (const tx of memberTxs) {
    netDelta += tx.amount;
    if (tx.amount > 0) {
      totalEarned += tx.amount;
    } else if (tx.amount < 0) {
      totalSpent += Math.abs(tx.amount);
    }
  }

  return {
    balance: STARTING_CREDITS + netDelta,
    totalEarned,
    totalSpent,
    transactionCount: memberTxs.length,
    transactions: memberTxs,
  };
}

export function getOpenSlotCount(offer: SkillOffer, nowMs = Date.now()): number {
  return offer.slots.filter(
    (s) => !s.isBooked && new Date(s.startIso).getTime() > nowMs
  ).length;
}

export function bookSession(
  state: SkillSwapState,
  params: { offerId: string; slotId: string; learnerId: string },
  nowMs = Date.now()
): EngineResult {
  const { offerId, slotId, learnerId } = params;
  const learner = state.members.find((m) => m.id === learnerId);
  if (!learner) {
    return { ok: false, error: 'Selected member account not found.', state };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer not found.', state };
  }

  // Condition E: Learner attempts to book their own offer
  if (offer.mentorId === learnerId) {
    return {
      ok: false,
      error: 'You cannot book your own skill offer.',
      state,
    };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, error: 'Selected time slot does not exist.', state };
  }

  // Condition B: Slot already taken or in the past
  const slotStartMs = new Date(slot.startIso).getTime();
  const slotEndMs = new Date(slot.endIso).getTime();
  if (slot.isBooked || slot.bookedByMemberId !== null) {
    return {
      ok: false,
      error: 'This time slot has already been booked by another learner.',
      state,
    };
  }
  if (slotStartMs <= nowMs) {
    return {
      ok: false,
      error: 'This time slot is in the past and cannot be booked.',
      state,
    };
  }

  // Condition A: Insufficient credits
  const wallet = getMemberWalletSummary(state, learnerId);
  if (wallet.balance < offer.creditCost) {
    return {
      ok: false,
      error: `Insufficient credits. You have ${wallet.balance} credit(s), but this session costs ${offer.creditCost}.`,
      state,
    };
  }

  // Condition C: Learner already has 3 active bookings
  const activeLearnerBookings = state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  );
  if (activeLearnerBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      error: `Booking limit reached. You already have ${MAX_ACTIVE_BOOKINGS} active booked sessions.`,
      state,
    };
  }

  // Condition D: Learner has another booked session overlapping the same time
  const overlapping = activeLearnerBookings.find((b) => {
    const bStart = new Date(b.startIso).getTime();
    const bEnd = new Date(b.endIso).getTime();
    return slotStartMs < bEnd && bStart < slotEndMs;
  });
  if (overlapping) {
    return {
      ok: false,
      error: `Time conflict: you already have "${overlapping.skillTitle}" booked during this time.`,
      state,
    };
  }

  const bookingId = generateId('BK');
  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    skillTitle: offer.title,
    category: offer.category,
    learnerId: learner.id,
    learnerName: learner.name,
    mentorId: offer.mentorId,
    mentorName: offer.mentorName,
    slotId: slot.id,
    startIso: slot.startIso,
    endIso: slot.endIso,
    duration: offer.duration,
    creditCost: offer.creditCost,
    status: 'Booked',
    createdAt: new Date(nowMs).toISOString(),
  };

  const newTx: LedgerTransaction = {
    id: generateId('TX'),
    memberId: learner.id,
    type: 'Booking',
    amount: -offer.creditCost,
    timestamp: new Date(nowMs).toISOString(),
    sessionId: bookingId,
    description: `Booked "${offer.title}" with ${offer.mentorName}`,
  };

  const updatedOffers = state.offers.map((o) =>
    o.id === offer.id
      ? {
          ...o,
          slots: o.slots.map((s) =>
            s.id === slot.id
              ? { ...s, isBooked: true, bookedByMemberId: learner.id }
              : s
          ),
        }
      : o
  );

  const nextState: SkillSwapState = {
    ...state,
    offers: updatedOffers,
    bookings: [newBooking, ...state.bookings],
    transactions: [newTx, ...state.transactions],
    notifications: addNotification(
      state.notifications,
      'Session Booked',
      `Confirmed "${offer.title}" with ${offer.mentorName} for ${offer.creditCost} credit(s).`,
      'success',
      nowMs
    ),
  };

  return { ok: true, state: nextState, booking: newBooking };
}

export function cancelSession(
  state: SkillSwapState,
  params: { bookingId: string; actorId: string },
  nowMs = Date.now()
): EngineResult {
  const { bookingId, actorId } = params;
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.', state };
  }
  if (booking.learnerId !== actorId) {
    return { ok: false, error: 'Only the learner who booked this session can cancel it.', state };
  }
  if (booking.status !== 'Booked') {
    return {
      ok: false,
      error: `Only sessions with "Booked" status can be cancelled (current: ${booking.status}).`,
      state,
    };
  }

  const startMs = new Date(booking.startIso).getTime();
  const timeUntilStartMs = startMs - nowMs;

  // Exact two-hour refund rule:
  // >= 2 hours before start -> 100% refund
  // < 2 hours before start -> 50% refund, rounded down with Math.floor()
  const refundAmount =
    timeUntilStartMs >= TWO_HOURS_MS
      ? booking.creditCost
      : Math.floor(booking.creditCost * 0.5);

  const updatedBookings = state.bookings.map((b) =>
    b.id === bookingId
      ? {
          ...b,
          status: 'Cancelled' as const,
          cancelledAt: new Date(nowMs).toISOString(),
          refundAmount,
        }
      : b
  );

  // Restore slot availability
  const updatedOffers = state.offers.map((o) =>
    o.id === booking.offerId
      ? {
          ...o,
          slots: o.slots.map((s) =>
            s.id === booking.slotId
              ? { ...s, isBooked: false, bookedByMemberId: null }
              : s
          ),
        }
      : o
  );

  const nextTransactions = [...state.transactions];
  if (refundAmount > 0) {
    nextTransactions.unshift({
      id: generateId('TX'),
      memberId: booking.learnerId,
      type: 'Refund',
      amount: refundAmount,
      timestamp: new Date(nowMs).toISOString(),
      sessionId: booking.id,
      description: `Refund (${timeUntilStartMs >= TWO_HOURS_MS ? '100%' : '50%'}) for cancelled "${booking.skillTitle}"`,
    });
  }

  const nextState: SkillSwapState = {
    ...state,
    offers: updatedOffers,
    bookings: updatedBookings,
    transactions: nextTransactions,
    notifications: addNotification(
      state.notifications,
      'Session Cancelled',
      `Cancelled "${booking.skillTitle}". Refunded ${refundAmount} credit(s).`,
      'warning',
      nowMs
    ),
  };

  return { ok: true, state: nextState, refundAmount };
}

export function completeSession(
  state: SkillSwapState,
  params: { bookingId: string; mentorId: string },
  nowMs = Date.now()
): EngineResult {
  const { bookingId, mentorId } = params;
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.', state };
  }
  if (booking.mentorId !== mentorId) {
    return { ok: false, error: 'Only the assigned mentor can mark this session as completed.', state };
  }
  if (booking.status !== 'Booked') {
    return {
      ok: false,
      error: `Cannot complete a session with status "${booking.status}".`,
      state,
    };
  }

  const updatedBookings = state.bookings.map((b) =>
    b.id === bookingId
      ? {
          ...b,
          status: 'Completed' as const,
          completedAt: new Date(nowMs).toISOString(),
        }
      : b
  );

  // Mentor earns credits ONLY after session completion
  const earningTx: LedgerTransaction = {
    id: generateId('TX'),
    memberId: booking.mentorId,
    type: 'Earning',
    amount: booking.creditCost,
    timestamp: new Date(nowMs).toISOString(),
    sessionId: booking.id,
    description: `Earned from mentoring "${booking.skillTitle}" (${booking.learnerName})`,
  };

  const nextState: SkillSwapState = {
    ...state,
    bookings: updatedBookings,
    transactions: [earningTx, ...state.transactions],
    notifications: addNotification(
      state.notifications,
      'Session Completed',
      `Marked "${booking.skillTitle}" complete. ${booking.mentorName} earned +${booking.creditCost} credit(s)!`,
      'success',
      nowMs
    ),
  };

  return { ok: true, state: nextState };
}

export function rateSession(
  state: SkillSwapState,
  params: { bookingId: string; learnerId: string; rating: number }
): EngineResult {
  const { bookingId, learnerId, rating } = params;
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.', state };
  }
  if (booking.learnerId !== learnerId) {
    return { ok: false, error: 'Only the learner can rate this session.', state };
  }
  if (booking.status !== 'Completed') {
    return { ok: false, error: 'You can only rate completed sessions.', state };
  }
  if (booking.ratingGiven) {
    return { ok: false, error: 'You have already rated this session.', state };
  }
  if (rating < 1 || rating > 5) {
    return { ok: false, error: 'Rating must be between 1 and 5.', state };
  }

  const updatedBookings = state.bookings.map((b) =>
    b.id === bookingId ? { ...b, ratingGiven: rating } : b
  );

  const updatedOffers = state.offers.map((o) => {
    if (o.id !== booking.offerId) return o;
    const totalScore = o.rating * o.reviewCount + rating;
    const nextCount = o.reviewCount + 1;
    return {
      ...o,
      rating: Number((totalScore / nextCount).toFixed(2)),
      reviewCount: nextCount,
    };
  });

  return {
    ok: true,
    state: {
      ...state,
      bookings: updatedBookings,
      offers: updatedOffers,
    },
  };
}

export function createSkillOffer(
  state: SkillSwapState,
  input: {
    mentorId: string;
    title: string;
    category: Category;
    difficulty: Difficulty;
    duration: SessionDuration;
    creditCost: number;
    description: string;
    slotStartIsos: string[];
  },
  nowMs = Date.now()
): EngineResult {
  const mentor = state.members.find((m) => m.id === input.mentorId);
  if (!mentor) {
    return { ok: false, error: 'Mentor not found.', state };
  }
  if (!input.title.trim() || input.title.trim().length < 4) {
    return { ok: false, error: 'Skill title must be at least 4 characters.', state };
  }
  if (!input.description.trim() || input.description.trim().length < 10) {
    return { ok: false, error: 'Description must be at least 10 characters.', state };
  }
  if (input.creditCost < 1 || input.creditCost > 5) {
    return { ok: false, error: 'Credit cost must be between 1 and 5.', state };
  }
  if (input.slotStartIsos.length === 0) {
    return { ok: false, error: 'Please add at least one future time slot.', state };
  }

  const offerId = generateId('OFF');
  const slots: TimeSlot[] = [];
  for (let i = 0; i < input.slotStartIsos.length; i++) {
    const startMs = new Date(input.slotStartIsos[i]).getTime();
    if (Number.isNaN(startMs) || startMs <= nowMs) {
      return { ok: false, error: 'All time slots must be valid future dates/times.', state };
    }
    const endMs = startMs + input.duration * 60 * 1000;
    slots.push({
      id: `${offerId}-slot-${i + 1}`,
      startIso: new Date(startMs).toISOString(),
      endIso: new Date(endMs).toISOString(),
      isBooked: false,
      bookedByMemberId: null,
    });
  }

  const newOffer: SkillOffer = {
    id: offerId,
    title: input.title.trim(),
    mentorId: mentor.id,
    mentorName: mentor.name,
    mentorInitials: mentor.initials,
    mentorAvatarColor: mentor.avatarColor,
    category: input.category,
    difficulty: input.difficulty,
    duration: input.duration,
    creditCost: input.creditCost,
    rating: 5.0,
    reviewCount: 0,
    description: input.description.trim(),
    slots,
  };

  return {
    ok: true,
    state: {
      ...state,
      offers: [newOffer, ...state.offers],
      notifications: addNotification(
        state.notifications,
        'Offer Published',
        `"${newOffer.title}" is now live on the Skill Marketplace.`,
        'success',
        nowMs
      ),
    },
  };
}
