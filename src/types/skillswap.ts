export type SkillCategory =
  | 'Programming'
  | 'Design'
  | 'Data Science'
  | 'Languages'
  | 'Music'
  | 'Academic Skills';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 30 | 60;

export type TransactionType =
  | 'Initial'
  | 'Booking'
  | 'Refund'
  | 'Earning'
  | 'PURCHASE';

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type ActivePage =
  | 'home'
  | 'marketplace'
  | 'wallet'
  | 'sessions'
  | 'mentor'
  | 'signin'
  | 'signup';

export interface Member {
  id: string;
  name: string;
  initials: string;
  email?: string;
  passwordHash?: string;
  department: string;
  year: string;
  bio: string;
  learningInterests?: SkillCategory[];
  teachingSkills?: SkillCategory[];
  startingCredits: number;
}

export interface TimeSlot {
  id: string;
  offerId: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
  bookingId: string | null;
}

export interface SkillOffer {
  id: string;
  title: string;
  description: string;
  mentorId: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  creditCost: number;
  baseRatingSum: number;
  baseReviewCount: number;
  averageRating: number;
  reviewCount: number;
  slots: TimeSlot[];
  createdAt: string;
}

export interface CreditPackage {
  id: string;
  name: string;
  credits: number;
  priceInr: number;
  isPopular?: boolean;
  tagline: string;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  createdAt: string;
  type: TransactionType;
  amount: number;
  bookingId: string;
  description: string;
  balanceAfter: number;
  packageName?: string;
  creditsPurchased?: number;
  amountPaidInr?: number;
  transactionStatus?: 'Completed' | 'Failed' | 'Cancelled';
  purchaseAttemptId?: string;
}

export interface SessionRating {
  id: string;
  bookingId: string;
  offerId: string;
  learnerId: string;
  stars: number;
  comment: string;
  createdAt: string;
}

export interface SessionBooking {
  id: string;
  bookingCode: string;
  offerId: string;
  slotId: string;
  skillTitle: string;
  category: SkillCategory;
  mentorId: string;
  mentorName: string;
  learnerId: string;
  learnerName: string;
  startTime: string;
  endTime: string;
  duration: SessionDuration;
  creditCost: number;
  status: BookingStatus;
  createdAt: string;
  cancelledAt: string | null;
  completedAt: string | null;
  refundAmount: number | null;
  rating: number | null;
  ratingComment: string | null;
  ratedAt: string | null;
}

export interface AppState {
  version: number;
  hasRichDemoSeed?: boolean;
  activeMemberId: string;
  signedInMemberId: string | null;
  members: Member[];
  offers: SkillOffer[];
  bookings: SessionBooking[];
  ledger: LedgerEntry[];
  ratings: SessionRating[];
}

export interface MemberWalletSummary {
  memberId: string;
  startingCredits: number;
  balance: number;
  totalEarned: number;
  totalPurchased: number;
  totalSpent: number;
  totalRefunds: number;
  entries: LedgerEntry[];
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  state: AppState;
  data?: T;
}

export interface ToastMessage {
  id: string;
  kind: 'success' | 'error' | 'info';
  title: string;
  detail?: string;
}
