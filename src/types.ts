export type Category =
  | 'Programming'
  | 'Web Development'
  | 'Design'
  | 'Communication'
  | 'Academics'
  | 'Video Editing'
  | 'Productivity';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type TransactionType = 'Booking' | 'Refund' | 'Earning';

export type NavTab =
  | 'marketplace'
  | 'wallet'
  | 'sessions'
  | 'mentor'
  | 'profile';

export interface Member {
  id: string;
  name: string;
  rollNumber: string;
  specialty: string;
  bio: string;
  avatarColor: string;
  initials: string;
  joinedAt: string;
}

export interface TimeSlot {
  id: string;
  startIso: string;
  endIso: string;
  isBooked: boolean;
  bookedByMemberId: string | null;
}

export interface SkillOffer {
  id: string;
  title: string;
  mentorId: string;
  mentorName: string;
  mentorInitials: string;
  mentorAvatarColor: string;
  category: Category;
  difficulty: Difficulty;
  duration: SessionDuration;
  creditCost: number;
  rating: number;
  reviewCount: number;
  description: string;
  slots: TimeSlot[];
}

export interface Booking {
  id: string;
  offerId: string;
  skillTitle: string;
  category: Category;
  learnerId: string;
  learnerName: string;
  mentorId: string;
  mentorName: string;
  slotId: string;
  startIso: string;
  endIso: string;
  duration: SessionDuration;
  creditCost: number;
  status: BookingStatus;
  createdAt: string;
  cancelledAt?: string;
  refundAmount?: number;
  completedAt?: string;
  ratingGiven?: number;
}

export interface LedgerTransaction {
  id: string;
  memberId: string;
  type: TransactionType;
  amount: number; // signed: negative for Booking, positive for Refund/Earning
  timestamp: string;
  sessionId: string;
  description: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  timestamp: string;
  read: boolean;
}

export interface SkillSwapState {
  members: Member[];
  activeMemberId: string;
  offers: SkillOffer[];
  bookings: Booking[];
  transactions: LedgerTransaction[];
  notifications: AppNotification[];
}
