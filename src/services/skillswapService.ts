import {
  ActionResult,
  AppState,
  CreditPackage,
  LedgerEntry,
  Member,
  MemberWalletSummary,
  SessionBooking,
  SessionDuration,
  SessionRating,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  TimeSlot,
  ValidationResult,
} from '../types/skillswap';

export const DATA_VERSION = 2;
export const STORAGE_KEY = 'skillswap_app_state_v2';
export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const FULL_REFUND_WINDOW_MS = 2 * 60 * 60 * 1000;

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Programming',
  'Design',
  'Data Science',
  'Languages',
  'Music',
  'Academic Skills',
];

export const SKILL_LEVELS: SkillLevel[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

export const CREDIT_PACKAGES: CreditPackage[] = [
  {
    id: 'starter',
    name: 'Starter',
    credits: 10,
    priceInr: 49,
    tagline: 'Great for trying 2–3 quick campus sessions',
  },
  {
    id: 'popular',
    name: 'Popular',
    credits: 25,
    priceInr: 99,
    isPopular: true,
    tagline: 'Most picked by active weekly learners',
  },
  {
    id: 'value-pack',
    name: 'Value Pack',
    credits: 60,
    priceInr: 199,
    tagline: 'Ideal for a full semester of peer mentoring',
  },
  {
    id: 'pro-pack',
    name: 'Pro Pack',
    credits: 150,
    priceInr: 399,
    tagline: 'Maximum credits for multi-subject mastery',
  },
];

function generateUniqueId(prefix: string, existing: Set<string>): string {
  let candidate = '';
  let attempts = 0;
  do {
    const randomPart = Math.floor(100000 + Math.random() * 900000).toString();
    candidate = `${prefix}-${randomPart}`;
    attempts += 1;
  } while (existing.has(candidate) && attempts < 100);
  if (existing.has(candidate)) {
    candidate = `${prefix}-${Date.now().toString().slice(-6)}`;
  }
  return candidate;
}

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

function buildFutureSlotTime(
  baseNow: Date,
  dayOffset: number,
  hour: number,
  minute: number
): Date {
  const maxAllowedMs = baseNow.getTime() + 7 * 24 * 60 * 60 * 1000 - 60 * 60 * 1000;
  const d = new Date(baseNow.getTime());
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  if (d.getTime() <= baseNow.getTime() + 15 * 60 * 1000) {
    d.setDate(d.getDate() + 1);
  }
  if (d.getTime() > maxAllowedMs) {
    return new Date(maxAllowedMs);
  }
  return d;
}

function buildOfferSlots(
  offerId: string,
  duration: SessionDuration,
  baseNow: Date,
  slotSchedule: Array<{ offsetMinutes?: number; dayOffset?: number; hour?: number; minute?: number }>
): TimeSlot[] {
  return slotSchedule.map((item, idx) => {
    let start: Date;
    if (typeof item.offsetMinutes === 'number') {
      start = new Date(baseNow.getTime() + item.offsetMinutes * 60 * 1000);
      start.setSeconds(0, 0);
    } else {
      start = buildFutureSlotTime(
        baseNow,
        item.dayOffset ?? idx + 1,
        item.hour ?? 15,
        item.minute ?? 0
      );
    }
    const end = addMinutes(start, duration);
    return {
      id: `${offerId}-slot-${idx + 1}`,
      offerId,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      isBooked: false,
      bookingId: null,
    };
  });
}

export function hashDemoCredential(raw: string): string {
  const salted = `skillswap-demo-v1:${raw}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < salted.length; i += 1) {
    const code = salted.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= code + i;
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return `demo-${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

const DEFAULT_DEMO_PASS_HASH = hashDemoCredential('demo1234');

const DEFAULT_MEMBER_EMAILS: Record<string, string> = {
  'm-ayush': 'ayush@skillswap.edu',
  'm-riya': 'riya@skillswap.edu',
  'm-arjun': 'arjun@skillswap.edu',
  'm-sneha': 'sneha@skillswap.edu',
  'm-karan': 'karan@skillswap.edu',
};

export function createInitialState(nowMs: number = Date.now()): AppState {
  const now = new Date(nowMs);
  const HOUR_MS = 60 * 60 * 1000;

  const members: Member[] = [
    {
      id: 'm-ayush',
      name: 'Ayush Sharma',
      initials: 'AS',
      email: DEFAULT_MEMBER_EMAILS['m-ayush'],
      passwordHash: DEFAULT_DEMO_PASS_HASH,
      department: 'Computer Science',
      year: '3rd Year',
      bio: 'Systems & Python mentor who enjoys breaking down algorithms into everyday mental models.',
      learningInterests: ['Design', 'Data Science'],
      teachingSkills: ['Programming'],
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'm-riya',
      name: 'Riya Sharma',
      initials: 'RS',
      email: DEFAULT_MEMBER_EMAILS['m-riya'],
      passwordHash: DEFAULT_DEMO_PASS_HASH,
      department: 'Product Design',
      year: '3rd Year',
      bio: 'UI/UX designer focused on clean layout hierarchy, Figma workflows, and usability critiques.',
      learningInterests: ['Programming', 'Music'],
      teachingSkills: ['Design'],
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'm-arjun',
      name: 'Arjun Mehta',
      initials: 'AM',
      email: DEFAULT_MEMBER_EMAILS['m-arjun'],
      passwordHash: DEFAULT_DEMO_PASS_HASH,
      department: 'Communication & Analytics',
      year: '4th Year',
      bio: 'Debate coach and ML mentor helping peers sharpen presentations, English fluency, and modeling.',
      learningInterests: ['Programming', 'Academic Skills'],
      teachingSkills: ['Academic Skills', 'Languages', 'Data Science'],
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'm-sneha',
      name: 'Sneha Verma',
      initials: 'SV',
      email: DEFAULT_MEMBER_EMAILS['m-sneha'],
      passwordHash: DEFAULT_DEMO_PASS_HASH,
      department: 'Web & Performing Arts',
      year: '2nd Year',
      bio: 'Frontend builder and acoustic guitarist teaching modern HTML/CSS, JavaScript, and chord craft.',
      learningInterests: ['Design', 'Data Science'],
      teachingSkills: ['Programming', 'Music'],
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'm-karan',
      name: 'Karan Gupta',
      initials: 'KG',
      email: DEFAULT_MEMBER_EMAILS['m-karan'],
      passwordHash: DEFAULT_DEMO_PASS_HASH,
      department: 'Data & Operations',
      year: '2nd Year',
      bio: 'Analytics mentor specializing in Excel automation, SQL queries, and real-world pandas workflows.',
      learningInterests: ['Design', 'Music', 'Languages'],
      teachingSkills: ['Data Science'],
      startingCredits: STARTING_CREDITS,
    },
  ];

  const memberMap = new Map(members.map((m) => [m.id, m]));

  const rawOffers: Array<{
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
    schedule: Array<{ offsetMinutes?: number; dayOffset?: number; hour?: number; minute?: number }>;
  }> = [
    // Ayush Sharma (3 offers)
    {
      id: 'offer-java',
      title: 'Java Programming',
      description: 'Object-oriented Java fundamentals, collections, exception handling, and clean class design.',
      mentorId: 'm-ayush',
      category: 'Programming',
      level: 'Intermediate',
      duration: 30,
      creditCost: 2,
      baseRatingSum: 19.2,
      baseReviewCount: 4,
      schedule: [
        { offsetMinutes: 65 },
        { dayOffset: 1, hour: 16, minute: 0 },
        { dayOffset: 4, hour: 17, minute: 0 },
        { dayOffset: 5, hour: 11, minute: 0 },
      ],
    },
    {
      id: 'offer-python',
      title: 'Python Basics',
      description: 'Master variables, functions, lists, dictionaries, and clean problem-solving scripts from scratch.',
      mentorId: 'm-ayush',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      baseRatingSum: 24,
      baseReviewCount: 5,
      schedule: [
        { offsetMinutes: 75 },
        { dayOffset: 1, hour: 18, minute: 0 },
        { dayOffset: 4, hour: 11, minute: 0 },
        { dayOffset: 6, hour: 15, minute: 0 },
      ],
    },
    {
      id: 'offer-dsa',
      title: 'DSA Fundamentals',
      description: 'Arrays, stacks, queues, recursion, and time-complexity patterns for technical interviews.',
      mentorId: 'm-ayush',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      baseRatingSum: 14.7,
      baseReviewCount: 3,
      schedule: [
        { dayOffset: 1, hour: 19, minute: 30 },
        { dayOffset: 4, hour: 16, minute: 0 },
        { dayOffset: 5, hour: 14, minute: 0 },
        { dayOffset: 6, hour: 17, minute: 0 },
      ],
    },

    // Riya Sharma (3 offers)
    {
      id: 'offer-uiux',
      title: 'UI/UX Design',
      description: 'Hands-on wireframe critique, visual hierarchy, typography pairing, and Figma auto-layout systems.',
      mentorId: 'm-riya',
      category: 'Design',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      baseRatingSum: 24.5,
      baseReviewCount: 5,
      schedule: [
        { offsetMinutes: 80 },
        { dayOffset: 1, hour: 16, minute: 0 },
        { dayOffset: 4, hour: 17, minute: 30 },
        { dayOffset: 6, hour: 14, minute: 0 },
      ],
    },
    {
      id: 'offer-graphic',
      title: 'Graphic Design',
      description: 'Poster composition, colour contrast, grid alignment, and crafting standout campus event visuals.',
      mentorId: 'm-riya',
      category: 'Design',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      baseRatingSum: 14.1,
      baseReviewCount: 3,
      schedule: [
        { offsetMinutes: 70 },
        { dayOffset: 1, hour: 11, minute: 0 },
        { dayOffset: 5, hour: 16, minute: 0 },
        { dayOffset: 6, hour: 11, minute: 0 },
      ],
    },
    {
      id: 'offer-figma',
      title: 'Figma Prototyping',
      description: 'Interactive component variants, smart animate flows, and clickable mobile app prototypes.',
      mentorId: 'm-riya',
      category: 'Design',
      level: 'Intermediate',
      duration: 30,
      creditCost: 2,
      baseRatingSum: 14.7,
      baseReviewCount: 3,
      schedule: [
        { dayOffset: 1, hour: 15, minute: 0 },
        { dayOffset: 4, hour: 14, minute: 0 },
        { dayOffset: 5, hour: 18, minute: 0 },
      ],
    },

    // Arjun Mehta (3 offers)
    {
      id: 'offer-speaking',
      title: 'Public Speaking',
      description: 'Structure persuasive 5-minute talks, manage stage nerves, and deliver crisp project pitches.',
      mentorId: 'm-arjun',
      category: 'Academic Skills',
      level: 'Intermediate',
      duration: 30,
      creditCost: 2,
      baseRatingSum: 19.6,
      baseReviewCount: 4,
      schedule: [
        { offsetMinutes: 90 },
        { dayOffset: 1, hour: 17, minute: 0 },
        { dayOffset: 4, hour: 18, minute: 30 },
        { dayOffset: 5, hour: 11, minute: 30 },
      ],
    },
    {
      id: 'offer-english',
      title: 'English Communication',
      description: 'Conversational fluency, structured interview answers, and concise academic email writing.',
      mentorId: 'm-arjun',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      baseRatingSum: 14.4,
      baseReviewCount: 3,
      schedule: [
        { dayOffset: 1, hour: 14, minute: 30 },
        { dayOffset: 4, hour: 19, minute: 0 },
        { dayOffset: 6, hour: 12, minute: 0 },
      ],
    },
    {
      id: 'offer-ml',
      title: 'Machine Learning Basics',
      description: 'Understand train/test splits, linear & logistic regression, cross-validation, and overfitting.',
      mentorId: 'm-arjun',
      category: 'Data Science',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      baseRatingSum: 19.6,
      baseReviewCount: 4,
      schedule: [
        { dayOffset: 1, hour: 19, minute: 0 },
        { dayOffset: 4, hour: 15, minute: 0 },
        { dayOffset: 5, hour: 18, minute: 0 },
        { dayOffset: 6, hour: 19, minute: 0 },
      ],
    },

    // Sneha Verma (3 offers)
    {
      id: 'offer-webdev',
      title: 'Web Development',
      description: 'Build responsive layouts with semantic HTML, modern CSS Flexbox/Grid, and interactive JavaScript.',
      mentorId: 'm-sneha',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      baseRatingSum: 29,
      baseReviewCount: 6,
      schedule: [
        { offsetMinutes: 60 },
        { dayOffset: 1, hour: 16, minute: 0 },
        { dayOffset: 4, hour: 16, minute: 0 },
        { dayOffset: 5, hour: 19, minute: 0 },
      ],
    },
    {
      id: 'offer-htmlcss',
      title: 'HTML and CSS',
      description: 'Semantic markup, responsive Flexbox & Grid patterns, and clean accessible component styling.',
      mentorId: 'm-sneha',
      category: 'Programming',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      baseRatingSum: 19,
      baseReviewCount: 4,
      schedule: [
        { offsetMinutes: 85 },
        { dayOffset: 1, hour: 12, minute: 0 },
        { dayOffset: 4, hour: 14, minute: 0 },
        { dayOffset: 6, hour: 16, minute: 30 },
      ],
    },
    {
      id: 'offer-guitar',
      title: 'Guitar Basics',
      description: 'First open chords, strumming rhythm patterns, smooth transitions, and playing your first song.',
      mentorId: 'm-sneha',
      category: 'Music',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      baseRatingSum: 19.2,
      baseReviewCount: 4,
      schedule: [
        { offsetMinutes: 55 },
        { dayOffset: 1, hour: 18, minute: 0 },
        { dayOffset: 4, hour: 17, minute: 0 },
        { dayOffset: 6, hour: 16, minute: 0 },
      ],
    },

    // Karan Gupta (3 offers)
    {
      id: 'offer-excel',
      title: 'Excel Mastery',
      description: 'Practical XLOOKUP, pivot tables, conditional formatting, and fast keyboard workflows for labs.',
      mentorId: 'm-karan',
      category: 'Data Science',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      baseRatingSum: 23.5,
      baseReviewCount: 5,
      schedule: [
        { offsetMinutes: 50 },
        { dayOffset: 1, hour: 10, minute: 30 },
        { dayOffset: 4, hour: 15, minute: 0 },
        { dayOffset: 6, hour: 10, minute: 0 },
      ],
    },
    {
      id: 'offer-data',
      title: 'Data Analysis',
      description: 'Clean real-world CSV datasets, explore distributions with pandas, and summarize insights clearly.',
      mentorId: 'm-karan',
      category: 'Data Science',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      baseRatingSum: 18.5,
      baseReviewCount: 4,
      schedule: [
        { offsetMinutes: 70 },
        { dayOffset: 1, hour: 16, minute: 0 },
        { dayOffset: 4, hour: 18, minute: 0 },
        { dayOffset: 5, hour: 15, minute: 0 },
      ],
    },
    {
      id: 'offer-sql',
      title: 'SQL & Spreadsheets Lab',
      description: 'Joins, aggregations, and exporting clean query summaries for coursework and analytics labs.',
      mentorId: 'm-karan',
      category: 'Data Science',
      level: 'Intermediate',
      duration: 30,
      creditCost: 2,
      baseRatingSum: 14.4,
      baseReviewCount: 3,
      schedule: [
        { dayOffset: 1, hour: 13, minute: 30 },
        { dayOffset: 4, hour: 12, minute: 0 },
        { dayOffset: 5, hour: 17, minute: 30 },
      ],
    },
  ];

  const offers: SkillOffer[] = rawOffers.map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description,
    mentorId: item.mentorId,
    category: item.category,
    level: item.level,
    duration: item.duration,
    creditCost: item.creditCost,
    baseRatingSum: item.baseRatingSum,
    baseReviewCount: item.baseReviewCount,
    averageRating: Number((item.baseRatingSum / item.baseReviewCount).toFixed(1)),
    reviewCount: item.baseReviewCount,
    slots: buildOfferSlots(item.id, item.duration, now, item.schedule),
    createdAt: new Date(nowMs - 7 * 24 * HOUR_MS).toISOString(),
  }));

  const offerMap = new Map(offers.map((o) => [o.id, o]));

  interface SeedBookingSpec {
    id: string;
    bookingCode: string;
    offerId: string;
    learnerId: string;
    status: 'Booked' | 'Completed' | 'Cancelled';
    bookedAtMs: number;
    startMs: number;
    completedAtMs?: number;
    cancelledAtMs?: number;
    refundAmount?: number;
    rating?: number;
    ratingComment?: string;
    ratedAtMs?: number;
  }

  const futureSlotTime = (dayOffset: number, hour: number, minute: number) =>
    buildFutureSlotTime(now, dayOffset, hour, minute).getTime();

  const seedBookingSpecs: SeedBookingSpec[] = [
    // --- Completed & Historical Cancelled Sessions (Chronological Past) ---
    {
      id: 'bk-seed-04',
      bookingCode: 'SS-103410',
      offerId: 'offer-webdev',
      learnerId: 'm-ayush',
      status: 'Completed',
      bookedAtMs: nowMs - 84 * HOUR_MS,
      startMs: nowMs - 74 * HOUR_MS,
      completedAtMs: nowMs - 73 * HOUR_MS,
      rating: 5,
      ratingComment: 'Super clear walkthrough on responsive CSS Grid and semantic HTML.',
      ratedAtMs: nowMs - 71 * HOUR_MS,
    },
    {
      id: 'bk-seed-09',
      bookingCode: 'SS-103482',
      offerId: 'offer-english',
      learnerId: 'm-riya',
      status: 'Completed',
      bookedAtMs: nowMs - 82 * HOUR_MS,
      startMs: nowMs - 78 * HOUR_MS,
      completedAtMs: nowMs - 77.5 * HOUR_MS,
      rating: 5,
      ratingComment: 'Great mock interview prompts and practical email phrasing tips.',
      ratedAtMs: nowMs - 75 * HOUR_MS,
    },
    {
      id: 'bk-seed-25',
      bookingCode: 'SS-103519',
      offerId: 'offer-sql',
      learnerId: 'm-arjun',
      status: 'Completed',
      bookedAtMs: nowMs - 76 * HOUR_MS,
      startMs: nowMs - 68 * HOUR_MS,
      completedAtMs: nowMs - 67.5 * HOUR_MS,
    },
    {
      id: 'bk-seed-24',
      bookingCode: 'SS-103564',
      offerId: 'offer-figma',
      learnerId: 'm-karan',
      status: 'Cancelled',
      bookedAtMs: nowMs - 70 * HOUR_MS,
      startMs: nowMs - 64 * HOUR_MS,
      cancelledAtMs: nowMs - 67 * HOUR_MS,
      refundAmount: 2,
    },
    {
      id: 'bk-seed-22',
      bookingCode: 'SS-103611',
      offerId: 'offer-dsa',
      learnerId: 'm-karan',
      status: 'Cancelled',
      bookedAtMs: nowMs - 66 * HOUR_MS,
      startMs: nowMs - 58 * HOUR_MS,
      cancelledAtMs: nowMs - 62 * HOUR_MS,
      refundAmount: 3,
    },
    {
      id: 'bk-seed-14',
      bookingCode: 'SS-103688',
      offerId: 'offer-data',
      learnerId: 'm-arjun',
      status: 'Cancelled',
      bookedAtMs: nowMs - 62 * HOUR_MS,
      startMs: nowMs - 54 * HOUR_MS,
      cancelledAtMs: nowMs - 55 * HOUR_MS,
      refundAmount: 1, // < 2h notice -> 50% rounded down of 3 credits
    },
    {
      id: 'bk-seed-05',
      bookingCode: 'SS-103725',
      offerId: 'offer-excel',
      learnerId: 'm-ayush',
      status: 'Cancelled',
      bookedAtMs: nowMs - 58 * HOUR_MS,
      startMs: nowMs - 50 * HOUR_MS,
      cancelledAtMs: nowMs - 54 * HOUR_MS,
      refundAmount: 2,
    },
    {
      id: 'bk-seed-23',
      bookingCode: 'SS-103790',
      offerId: 'offer-uiux',
      learnerId: 'm-sneha',
      status: 'Completed',
      bookedAtMs: nowMs - 54 * HOUR_MS,
      startMs: nowMs - 46 * HOUR_MS,
      completedAtMs: nowMs - 45 * HOUR_MS,
    },
    {
      id: 'bk-seed-21',
      bookingCode: 'SS-103845',
      offerId: 'offer-guitar',
      learnerId: 'm-karan',
      status: 'Completed',
      bookedAtMs: nowMs - 50 * HOUR_MS,
      startMs: nowMs - 42 * HOUR_MS,
      completedAtMs: nowMs - 41.5 * HOUR_MS,
    },
    {
      id: 'bk-seed-17',
      bookingCode: 'SS-103902',
      offerId: 'offer-java',
      learnerId: 'm-sneha',
      status: 'Completed',
      bookedAtMs: nowMs - 46 * HOUR_MS,
      startMs: nowMs - 38 * HOUR_MS,
      completedAtMs: nowMs - 37.5 * HOUR_MS,
    },
    {
      id: 'bk-seed-13',
      bookingCode: 'SS-103960',
      offerId: 'offer-htmlcss',
      learnerId: 'm-arjun',
      status: 'Completed',
      bookedAtMs: nowMs - 42 * HOUR_MS,
      startMs: nowMs - 34 * HOUR_MS,
      completedAtMs: nowMs - 33.5 * HOUR_MS,
    },
    {
      id: 'bk-seed-08',
      bookingCode: 'SS-104012',
      offerId: 'offer-python',
      learnerId: 'm-riya',
      status: 'Completed',
      bookedAtMs: nowMs - 36 * HOUR_MS,
      startMs: nowMs - 30 * HOUR_MS,
      completedAtMs: nowMs - 29 * HOUR_MS,
    },
    {
      id: 'bk-seed-03',
      bookingCode: 'SS-104055',
      offerId: 'offer-speaking',
      learnerId: 'm-ayush',
      status: 'Completed',
      bookedAtMs: nowMs - 32 * HOUR_MS,
      startMs: nowMs - 28 * HOUR_MS,
      completedAtMs: nowMs - 27.5 * HOUR_MS,
    },

    // --- Upcoming Reopened Cancelled Slots ---
    {
      id: 'bk-seed-10',
      bookingCode: 'SS-104110',
      offerId: 'offer-sql',
      learnerId: 'm-riya',
      status: 'Cancelled',
      bookedAtMs: nowMs - 20 * HOUR_MS,
      startMs: futureSlotTime(2, 16, 0),
      cancelledAtMs: nowMs - 18 * HOUR_MS,
      refundAmount: 2,
    },
    {
      id: 'bk-seed-18',
      bookingCode: 'SS-104145',
      offerId: 'offer-speaking',
      learnerId: 'm-sneha',
      status: 'Cancelled',
      bookedAtMs: nowMs - 16 * HOUR_MS,
      startMs: futureSlotTime(3, 16, 0),
      cancelledAtMs: nowMs - 14 * HOUR_MS,
      refundAmount: 2,
    },

    // --- Upcoming Active Booked Sessions (2 per member, strictly future & non-overlapping) ---
    {
      id: 'bk-seed-01',
      bookingCode: 'SS-104201',
      offerId: 'offer-uiux',
      learnerId: 'm-ayush',
      status: 'Booked',
      bookedAtMs: nowMs - 12 * HOUR_MS,
      startMs: nowMs + 3 * HOUR_MS,
    },
    {
      id: 'bk-seed-06',
      bookingCode: 'SS-104218',
      offerId: 'offer-java',
      learnerId: 'm-riya',
      status: 'Booked',
      bookedAtMs: nowMs - 11 * HOUR_MS,
      startMs: nowMs + 5 * HOUR_MS,
    },
    {
      id: 'bk-seed-11',
      bookingCode: 'SS-104235',
      offerId: 'offer-dsa',
      learnerId: 'm-arjun',
      status: 'Booked',
      bookedAtMs: nowMs - 10 * HOUR_MS,
      startMs: nowMs + 7 * HOUR_MS,
    },
    {
      id: 'bk-seed-15',
      bookingCode: 'SS-104252',
      offerId: 'offer-uiux',
      learnerId: 'm-sneha',
      status: 'Booked',
      bookedAtMs: nowMs - 9 * HOUR_MS,
      startMs: nowMs + 9 * HOUR_MS,
    },
    {
      id: 'bk-seed-19',
      bookingCode: 'SS-104269',
      offerId: 'offer-english',
      learnerId: 'm-karan',
      status: 'Booked',
      bookedAtMs: nowMs - 8 * HOUR_MS,
      startMs: nowMs + 11 * HOUR_MS,
    },
    {
      id: 'bk-seed-02',
      bookingCode: 'SS-104284',
      offerId: 'offer-sql',
      learnerId: 'm-ayush',
      status: 'Booked',
      bookedAtMs: nowMs - 7 * HOUR_MS,
      startMs: futureSlotTime(2, 10, 0),
    },
    {
      id: 'bk-seed-07',
      bookingCode: 'SS-104298',
      offerId: 'offer-htmlcss',
      learnerId: 'm-riya',
      status: 'Booked',
      bookedAtMs: nowMs - 6 * HOUR_MS,
      startMs: futureSlotTime(2, 13, 0),
    },
    {
      id: 'bk-seed-12',
      bookingCode: 'SS-104315',
      offerId: 'offer-figma',
      learnerId: 'm-arjun',
      status: 'Booked',
      bookedAtMs: nowMs - 5 * HOUR_MS,
      startMs: futureSlotTime(3, 11, 0),
    },
    {
      id: 'bk-seed-16',
      bookingCode: 'SS-104332',
      offerId: 'offer-excel',
      learnerId: 'm-sneha',
      status: 'Booked',
      bookedAtMs: nowMs - 4 * HOUR_MS,
      startMs: futureSlotTime(3, 15, 30),
    },
    {
      id: 'bk-seed-20',
      bookingCode: 'SS-104349',
      offerId: 'offer-graphic',
      learnerId: 'm-karan',
      status: 'Booked',
      bookedAtMs: nowMs - 3 * HOUR_MS,
      startMs: futureSlotTime(4, 11, 30),
    },
  ];

  const bookings: SessionBooking[] = [];
  const ratings: SessionRating[] = [];

  interface RawLedgerEvent {
    memberId: string;
    createdAtMs: number;
    type: LedgerEntry['type'];
    amount: number;
    bookingId: string;
    description: string;
  }

  const ledgerEvents: RawLedgerEvent[] = [];
  const initialGrantAtMs = nowMs - 7 * 24 * HOUR_MS;

  for (const member of members) {
    ledgerEvents.push({
      memberId: member.id,
      createdAtMs: initialGrantAtMs,
      type: 'Initial',
      amount: STARTING_CREDITS,
      bookingId: 'WELCOME',
      description: 'Starting time credits upon joining SkillSwap',
    });
  }

  seedBookingSpecs.forEach((spec) => {
    const offer = offerMap.get(spec.offerId)!;
    const mentor = memberMap.get(offer.mentorId)!;
    const learner = memberMap.get(spec.learnerId)!;

    const startDate = new Date(spec.startMs);
    startDate.setSeconds(0, 0);
    const endDate = addMinutes(startDate, offer.duration);

    const slotId = `${offer.id}-slot-${spec.id}`;
    const slotIsBooked = spec.status !== 'Cancelled';
    const slot: TimeSlot = {
      id: slotId,
      offerId: offer.id,
      startTime: startDate.toISOString(),
      endTime: endDate.toISOString(),
      isBooked: slotIsBooked,
      bookingId: slotIsBooked ? spec.id : null,
    };

    if (spec.status === 'Cancelled' && startDate.getTime() > nowMs) {
      offer.slots.push(slot);
    } else {
      offer.slots.unshift(slot);
    }

    const booking: SessionBooking = {
      id: spec.id,
      bookingCode: spec.bookingCode,
      offerId: offer.id,
      slotId,
      skillTitle: offer.title,
      category: offer.category,
      mentorId: mentor.id,
      mentorName: mentor.name,
      learnerId: learner.id,
      learnerName: learner.name,
      startTime: startDate.toISOString(),
      endTime: endDate.toISOString(),
      duration: offer.duration,
      creditCost: offer.creditCost,
      status: spec.status,
      createdAt: new Date(spec.bookedAtMs).toISOString(),
      cancelledAt: spec.cancelledAtMs
        ? new Date(spec.cancelledAtMs).toISOString()
        : null,
      completedAt: spec.completedAtMs
        ? new Date(spec.completedAtMs).toISOString()
        : null,
      refundAmount:
        typeof spec.refundAmount === 'number' ? spec.refundAmount : null,
      rating: typeof spec.rating === 'number' ? spec.rating : null,
      ratingComment: spec.ratingComment ?? null,
      ratedAt: spec.ratedAtMs ? new Date(spec.ratedAtMs).toISOString() : null,
    };
    bookings.push(booking);

    ledgerEvents.push({
      memberId: learner.id,
      createdAtMs: spec.bookedAtMs,
      type: 'Booking',
      amount: -offer.creditCost,
      bookingId: spec.bookingCode,
      description: `Booked ${offer.title} with ${mentor.name}`,
    });

    if (spec.status === 'Cancelled' && spec.cancelledAtMs) {
      const refund = spec.refundAmount ?? offer.creditCost;
      const isFull = refund === offer.creditCost;
      ledgerEvents.push({
        memberId: learner.id,
        createdAtMs: spec.cancelledAtMs,
        type: 'Refund',
        amount: refund,
        bookingId: spec.bookingCode,
        description: isFull
          ? `100% refund for cancelling ${offer.title} (2+ hrs notice)`
          : `50% refund for cancelling ${offer.title} (< 2 hrs notice)`,
      });
    }

    if (spec.status === 'Completed' && spec.completedAtMs) {
      ledgerEvents.push({
        memberId: mentor.id,
        createdAtMs: spec.completedAtMs,
        type: 'Earning',
        amount: offer.creditCost,
        bookingId: spec.bookingCode,
        description: `Earned credits for teaching ${offer.title} to ${learner.name}`,
      });
    }

    if (typeof spec.rating === 'number' && spec.ratedAtMs) {
      ratings.push({
        id: `rat-seed-${spec.id}`,
        bookingId: spec.id,
        offerId: offer.id,
        learnerId: learner.id,
        stars: spec.rating,
        comment: spec.ratingComment ?? '',
        createdAt: new Date(spec.ratedAtMs).toISOString(),
      });
    }
  });

  // Recalculate offer average ratings cleanly with seeded SessionRatings included
  offers.forEach((offer) => {
    const offerRatings = ratings.filter((r) => r.offerId === offer.id);
    if (offerRatings.length > 0) {
      const totalSum =
        offer.baseRatingSum + offerRatings.reduce((acc, r) => acc + r.stars, 0);
      const totalCount = offer.baseReviewCount + offerRatings.length;
      offer.averageRating = Number((totalSum / totalCount).toFixed(1));
      offer.reviewCount = totalCount;
    }
  });

  // Sort chronologically to compute exact running balanceAfter per member
  ledgerEvents.sort((a, b) => a.createdAtMs - b.createdAtMs);
  const runningBalances = new Map<string, number>();
  const ledger: LedgerEntry[] = ledgerEvents.map((ev, idx) => {
    const prev = runningBalances.get(ev.memberId) ?? 0;
    const balanceAfter = prev + ev.amount;
    runningBalances.set(ev.memberId, balanceAfter);
    return {
      id: `TXN-90${String(idx + 1).padStart(4, '0')}`,
      memberId: ev.memberId,
      createdAt: new Date(ev.createdAtMs).toISOString(),
      type: ev.type,
      amount: ev.amount,
      bookingId: ev.bookingId,
      description: ev.description,
      balanceAfter,
    };
  });

  // Newest entries first
  ledger.reverse();
  bookings.reverse();

  return {
    version: DATA_VERSION,
    hasRichDemoSeed: true,
    activeMemberId: 'm-ayush',
    signedInMemberId: null,
    members,
    offers,
    bookings,
    ledger,
    ratings,
  };
}

export function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialState();
      saveState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (
      !parsed ||
      parsed.version !== DATA_VERSION ||
      !Array.isArray(parsed.members) ||
      !Array.isArray(parsed.offers) ||
      !Array.isArray(parsed.bookings) ||
      !Array.isArray(parsed.ledger)
    ) {
      const fresh = createInitialState();
      saveState(fresh);
      return fresh;
    }

    const hydratedMembers: Member[] = parsed.members.map((m) => ({
      ...m,
      email: m.email || DEFAULT_MEMBER_EMAILS[m.id],
      passwordHash: m.passwordHash || DEFAULT_DEMO_PASS_HASH,
    }));
    const validSignedIn =
      parsed.signedInMemberId &&
      hydratedMembers.some((m) => m.id === parsed.signedInMemberId)
        ? parsed.signedInMemberId
        : null;
    const validActive =
      parsed.activeMemberId &&
      hydratedMembers.some((m) => m.id === parsed.activeMemberId)
        ? parsed.activeMemberId
        : hydratedMembers[0]?.id || 'm-ayush';

    // One-time upgrade from legacy 3-booking seed snapshot if user hasn't created custom activity yet
    if (!parsed.hasRichDemoSeed) {
      const hasCustomBookings = parsed.bookings.some(
        (b) => !['bk-seed-1', 'bk-seed-2', 'bk-seed-3'].includes(b.id)
      );
      const hasCustomMembers = hydratedMembers.length > 5;
      const hasPurchases = parsed.ledger.some((l) => l.type === 'PURCHASE');
      const hasCustomOffers = parsed.offers.length > 13;

      if (
        !hasCustomBookings &&
        !hasCustomMembers &&
        !hasPurchases &&
        !hasCustomOffers
      ) {
        const fresh = createInitialState();
        const upgraded: AppState = {
          ...fresh,
          activeMemberId: fresh.members.some((m) => m.id === validActive)
            ? validActive
            : fresh.activeMemberId,
          signedInMemberId:
            validSignedIn && fresh.members.some((m) => m.id === validSignedIn)
              ? validSignedIn
              : null,
        };
        saveState(upgraded);
        return upgraded;
      }
    }

    const existingLedger = [...parsed.ledger];
    const existingTxnIds = new Set(existingLedger.map((l) => l.id));
    const fallbackInitialDate = new Date(
      Date.now() - 7 * 24 * 60 * 60 * 1000
    ).toISOString();

    for (const member of hydratedMembers) {
      const hasInitialEntry = existingLedger.some(
        (entry) => entry.memberId === member.id && entry.type === 'Initial'
      );
      if (!hasInitialEntry) {
        const txnId = generateUniqueId('TXN', existingTxnIds);
        existingTxnIds.add(txnId);
        existingLedger.push({
          id: txnId,
          memberId: member.id,
          createdAt: fallbackInitialDate,
          type: 'Initial',
          amount: member.startingCredits ?? STARTING_CREDITS,
          bookingId: 'WELCOME',
          description: 'Starting time credits upon joining SkillSwap',
          balanceAfter: member.startingCredits ?? STARTING_CREDITS,
        });
      }
    }

    const hydratedState: AppState = {
      version: DATA_VERSION,
      hasRichDemoSeed: true,
      activeMemberId: validActive,
      signedInMemberId: validSignedIn,
      members: hydratedMembers,
      offers: parsed.offers,
      bookings: parsed.bookings,
      ledger: existingLedger,
      ratings: Array.isArray(parsed.ratings) ? parsed.ratings : [],
    };
    if (!parsed.hasRichDemoSeed) {
      saveState(hydratedState);
    }
    return hydratedState;
  } catch {
    const fallback = createInitialState();
    saveState(fallback);
    return fallback;
  }
}

export function saveState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function resetDemoData(): AppState {
  const fresh = createInitialState();
  saveState(fresh);
  return fresh;
}

export function getMemberById(state: AppState, memberId: string): Member | undefined {
  return state.members.find((m) => m.id === memberId);
}

export function getMemberWallet(state: AppState, memberId: string): MemberWalletSummary {
  const member = getMemberById(state, memberId);
  const startingCredits = member?.startingCredits ?? STARTING_CREDITS;
  const entries = state.ledger
    .filter((entry) => entry.memberId === memberId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  let ledgerSum = 0;
  let hasInitialEntry = false;
  let totalEarned = 0;
  let totalPurchased = 0;
  let totalSpent = 0;
  let totalRefunds = 0;

  for (const entry of entries) {
    ledgerSum += entry.amount;
    if (entry.type === 'Initial') {
      hasInitialEntry = true;
    } else if (entry.type === 'Earning') {
      totalEarned += entry.amount;
    } else if (entry.type === 'PURCHASE') {
      totalPurchased += entry.amount;
    } else if (entry.type === 'Booking') {
      totalSpent += Math.abs(entry.amount);
    } else if (entry.type === 'Refund') {
      totalRefunds += entry.amount;
    }
  }

  return {
    memberId,
    startingCredits,
    balance: hasInitialEntry ? ledgerSum : startingCredits + ledgerSum,
    totalEarned,
    totalPurchased,
    totalSpent,
    totalRefunds,
    entries,
  };
}

export function getOfferAvailableSlotCount(offer: SkillOffer, nowMs: number = Date.now()): number {
  return offer.slots.filter(
    (slot) => !slot.isBooked && new Date(slot.startTime).getTime() > nowMs
  ).length;
}

export function getActiveBookingsCount(state: AppState, learnerId: string): number {
  return state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  ).length;
}

export function validateBooking(
  state: AppState,
  params: { learnerId: string; offerId: string; slotId: string },
  nowMs: number = Date.now()
): ValidationResult {
  const { learnerId, offerId, slotId } = params;
  const learner = getMemberById(state, learnerId);
  if (!learner) {
    return { valid: false, error: 'Learner profile could not be found.' };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { valid: false, error: 'Selected skill offer could not be found.' };
  }

  const mentor = getMemberById(state, offer.mentorId);
  if (!mentor) {
    return { valid: false, error: 'Mentor profile for this offer could not be found.' };
  }

  if (offer.mentorId === learnerId) {
    return { valid: false, error: 'You cannot book your own skill offer.' };
  }

  const availableFutureSlots = getOfferAvailableSlotCount(offer, nowMs);
  if (availableFutureSlots === 0) {
    return {
      valid: false,
      error: 'This skill offer is currently fully booked with no open upcoming slots.',
    };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { valid: false, error: 'Please select a valid time slot.' };
  }

  const slotAlreadyHasActiveBooking = state.bookings.some(
    (b) => b.slotId === slot.id && b.status === 'Booked'
  );
  if (slot.isBooked || slotAlreadyHasActiveBooking) {
    return {
      valid: false,
      error: 'This time slot is already occupied by another learner. Please choose another slot.',
    };
  }

  const slotStartMs = new Date(slot.startTime).getTime();
  const slotEndMs = new Date(slot.endTime).getTime();
  if (Number.isNaN(slotStartMs) || Number.isNaN(slotEndMs) || slotEndMs <= slotStartMs) {
    return { valid: false, error: 'Selected slot has an invalid start or end time.' };
  }

  if (slotStartMs <= nowMs) {
    return { valid: false, error: 'Past time slots cannot be booked. Please pick an upcoming slot.' };
  }

  const wallet = getMemberWallet(state, learnerId);
  if (wallet.balance < offer.creditCost || wallet.balance - offer.creditCost < 0) {
    return {
      valid: false,
      error: `Insufficient credits. You have ${wallet.balance} credit(s), but "${offer.title}" costs ${offer.creditCost} credit(s).`,
    };
  }

  const activeLearnerBookings = state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  );
  if (activeLearnerBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      valid: false,
      error: `Booking limit reached. You already have ${MAX_ACTIVE_BOOKINGS} active bookings.`,
    };
  }

  // Check exact timestamp overlap across active learner sessions (and any active session they mentor)
  const memberActiveSessions = state.bookings.filter(
    (b) =>
      b.status === 'Booked' &&
      (b.learnerId === learnerId || b.mentorId === learnerId)
  );
  const overlapping = memberActiveSessions.find((b) => {
    const bStart = new Date(b.startTime).getTime();
    const bEnd = new Date(b.endTime).getTime();
    return slotStartMs < bEnd && bStart < slotEndMs;
  });

  if (overlapping) {
    const roleHint =
      overlapping.mentorId === learnerId
        ? 'a session you are mentoring'
        : 'your existing booking';
    return {
      valid: false,
      error: `Time overlap detected with ${roleHint}: "${overlapping.skillTitle}" (${overlapping.bookingCode}).`,
    };
  }

  return { valid: true };
}

export function bookSession(
  state: AppState,
  params: { learnerId: string; offerId: string; slotId: string },
  nowMs: number = Date.now()
): ActionResult<SessionBooking> {
  const validation = validateBooking(state, params, nowMs);
  if (!validation.valid) {
    return { ok: false, error: validation.error, state };
  }

  const offer = state.offers.find((o) => o.id === params.offerId)!;
  const slot = offer.slots.find((s) => s.id === params.slotId)!;
  const learner = getMemberById(state, params.learnerId)!;
  const mentor = getMemberById(state, offer.mentorId)!;

  const wallet = getMemberWallet(state, params.learnerId);
  const newBalance = wallet.balance - offer.creditCost;
  if (newBalance < 0) {
    return {
      ok: false,
      error: 'Wallet balance cannot become negative.',
      state,
    };
  }

  const existingBookingCodes = new Set(state.bookings.map((b) => b.bookingCode));
  const bookingCode = generateUniqueId('SS', existingBookingCodes);

  // Guard against duplicate booking ledger entries
  if (
    state.ledger.some(
      (l) => l.bookingId === bookingCode && l.type === 'Booking'
    )
  ) {
    return {
      ok: false,
      error: 'Duplicate booking transaction prevented.',
      state,
    };
  }

  const existingTxnIds = new Set(state.ledger.map((l) => l.id));
  const txnId = generateUniqueId('TXN', existingTxnIds);
  const nowIso = new Date(nowMs).toISOString();

  const newBooking: SessionBooking = {
    id: `bk-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    bookingCode,
    offerId: offer.id,
    slotId: slot.id,
    skillTitle: offer.title,
    category: offer.category,
    mentorId: mentor.id,
    mentorName: mentor.name,
    learnerId: learner.id,
    learnerName: learner.name,
    startTime: slot.startTime,
    endTime: slot.endTime,
    duration: offer.duration,
    creditCost: offer.creditCost,
    status: 'Booked',
    createdAt: nowIso,
    cancelledAt: null,
    completedAt: null,
    refundAmount: null,
    rating: null,
    ratingComment: null,
    ratedAt: null,
  };

  const newLedgerEntry: LedgerEntry = {
    id: txnId,
    memberId: learner.id,
    createdAt: nowIso,
    type: 'Booking',
    amount: -offer.creditCost,
    bookingId: bookingCode,
    description: `Booked ${offer.title} with ${mentor.name}`,
    balanceAfter: newBalance,
  };

  const nextOffers = state.offers.map((o) => {
    if (o.id !== offer.id) return o;
    return {
      ...o,
      slots: o.slots.map((s) =>
        s.id === slot.id ? { ...s, isBooked: true, bookingId: newBooking.id } : s
      ),
    };
  });

  const nextState: AppState = {
    ...state,
    offers: nextOffers,
    bookings: [newBooking, ...state.bookings],
    ledger: [newLedgerEntry, ...state.ledger],
  };

  saveState(nextState);
  return { ok: true, state: nextState, data: newBooking };
}

export function calculateCancellationRefund(
  creditCost: number,
  startTimeIso: string,
  nowMs: number = Date.now()
): { refundAmount: number; isFullRefund: boolean; msRemaining: number } {
  const msRemaining = new Date(startTimeIso).getTime() - nowMs;
  const isFullRefund = msRemaining >= FULL_REFUND_WINDOW_MS;
  const refundAmount = isFullRefund
    ? creditCost
    : Math.floor(creditCost * 0.5);
  return { refundAmount, isFullRefund, msRemaining };
}

export function cancelSession(
  state: AppState,
  params: { memberId: string; bookingId: string },
  nowMs: number = Date.now()
): ActionResult<{ booking: SessionBooking; refundAmount: number; isFullRefund: boolean }> {
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.', state };
  }
  if (booking.learnerId !== params.memberId) {
    return { ok: false, error: 'Only the learner who made this booking can cancel it.', state };
  }
  if (booking.status === 'Completed') {
    return { ok: false, error: 'Completed sessions cannot be cancelled.', state };
  }
  if (booking.status === 'Cancelled') {
    return { ok: false, error: 'This session has already been cancelled.', state };
  }
  if (
    state.ledger.some(
      (l) => l.bookingId === booking.bookingCode && l.type === 'Refund'
    )
  ) {
    return {
      ok: false,
      error: 'A refund has already been processed for this booking.',
      state,
    };
  }

  const { refundAmount, isFullRefund } = calculateCancellationRefund(
    booking.creditCost,
    booking.startTime,
    nowMs
  );

  const wallet = getMemberWallet(state, params.memberId);
  const existingTxnIds = new Set(state.ledger.map((l) => l.id));
  const txnId = generateUniqueId('TXN', existingTxnIds);
  const nowIso = new Date(nowMs).toISOString();
  const newBalance = wallet.balance + refundAmount;

  const updatedBooking: SessionBooking = {
    ...booking,
    status: 'Cancelled',
    cancelledAt: nowIso,
    refundAmount,
  };

  const refundEntry: LedgerEntry = {
    id: txnId,
    memberId: params.memberId,
    createdAt: nowIso,
    type: 'Refund',
    amount: refundAmount,
    bookingId: booking.bookingCode,
    description: isFullRefund
      ? `100% refund for cancelling ${booking.skillTitle} (2+ hrs notice)`
      : `50% refund for cancelling ${booking.skillTitle} (< 2 hrs notice)`,
    balanceAfter: newBalance,
  };

  const nextOffers = state.offers.map((o) => {
    if (o.id !== booking.offerId) return o;
    return {
      ...o,
      slots: o.slots.map((s) =>
        s.id === booking.slotId || s.bookingId === booking.id
          ? { ...s, isBooked: false, bookingId: null }
          : s
      ),
    };
  });

  const nextState: AppState = {
    ...state,
    offers: nextOffers,
    bookings: state.bookings.map((b) => (b.id === booking.id ? updatedBooking : b)),
    ledger: [refundEntry, ...state.ledger],
  };

  saveState(nextState);
  return {
    ok: true,
    state: nextState,
    data: { booking: updatedBooking, refundAmount, isFullRefund },
  };
}

export function completeSession(
  state: AppState,
  params: { memberId: string; bookingId: string },
  nowMs: number = Date.now()
): ActionResult<SessionBooking> {
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.', state };
  }
  const offer = state.offers.find((o) => o.id === booking.offerId);
  if (!offer || offer.mentorId !== params.memberId || booking.mentorId !== params.memberId) {
    return { ok: false, error: 'Only the mentor who owns this offer can mark the session completed.', state };
  }
  if (booking.status === 'Cancelled') {
    return { ok: false, error: 'Cancelled sessions cannot be completed.', state };
  }
  if (booking.status === 'Completed') {
    return { ok: false, error: 'This session has already been completed.', state };
  }
  if (
    state.ledger.some(
      (l) => l.bookingId === booking.bookingCode && l.type === 'Earning'
    )
  ) {
    return {
      ok: false,
      error: 'Mentor earnings have already been credited for this session.',
      state,
    };
  }

  const startMs = new Date(booking.startTime).getTime();
  if (nowMs < startMs) {
    return {
      ok: false,
      error: 'A session can only be marked as completed at or after its scheduled start time.',
      state,
    };
  }

  const mentorWallet = getMemberWallet(state, params.memberId);
  const existingTxnIds = new Set(state.ledger.map((l) => l.id));
  const txnId = generateUniqueId('TXN', existingTxnIds);
  const nowIso = new Date(nowMs).toISOString();
  const newBalance = mentorWallet.balance + booking.creditCost;

  const updatedBooking: SessionBooking = {
    ...booking,
    status: 'Completed',
    completedAt: nowIso,
  };

  const earningEntry: LedgerEntry = {
    id: txnId,
    memberId: params.memberId,
    createdAt: nowIso,
    type: 'Earning',
    amount: booking.creditCost,
    bookingId: booking.bookingCode,
    description: `Earned credits for teaching ${booking.skillTitle} to ${booking.learnerName}`,
    balanceAfter: newBalance,
  };

  const nextState: AppState = {
    ...state,
    bookings: state.bookings.map((b) => (b.id === booking.id ? updatedBooking : b)),
    ledger: [earningEntry, ...state.ledger],
  };

  saveState(nextState);
  return { ok: true, state: nextState, data: updatedBooking };
}

export function rateSession(
  state: AppState,
  params: { memberId: string; bookingId: string; stars: number; comment: string },
  nowMs: number = Date.now()
): ActionResult<SessionBooking> {
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.', state };
  }
  if (booking.learnerId !== params.memberId) {
    return { ok: false, error: 'Only the learner can rate this session.', state };
  }
  if (booking.status !== 'Completed') {
    return { ok: false, error: 'Only completed sessions can be rated.', state };
  }
  if (booking.rating !== null || state.ratings.some((r) => r.bookingId === booking.id)) {
    return { ok: false, error: 'You have already submitted a rating for this session.', state };
  }

  const stars = Math.round(params.stars);
  if (!Number.isFinite(stars) || stars < 1 || stars > 5) {
    return { ok: false, error: 'Please select a star rating between 1 and 5.', state };
  }

  const nowIso = new Date(nowMs).toISOString();
  const cleanComment = params.comment.trim();

  const newRating: SessionRating = {
    id: `rat-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    bookingId: booking.id,
    offerId: booking.offerId,
    learnerId: params.memberId,
    stars,
    comment: cleanComment,
    createdAt: nowIso,
  };

  const updatedBooking: SessionBooking = {
    ...booking,
    rating: stars,
    ratingComment: cleanComment || null,
    ratedAt: nowIso,
  };

  const nextRatings = [newRating, ...state.ratings];

  const nextOffers = state.offers.map((offer) => {
    if (offer.id !== booking.offerId) return offer;
    const offerRatings = nextRatings.filter((r) => r.offerId === offer.id);
    const totalSum =
      offer.baseRatingSum + offerRatings.reduce((acc, r) => acc + r.stars, 0);
    const totalCount = offer.baseReviewCount + offerRatings.length;
    return {
      ...offer,
      averageRating: Number((totalSum / totalCount).toFixed(1)),
      reviewCount: totalCount,
    };
  });

  const nextState: AppState = {
    ...state,
    offers: nextOffers,
    bookings: state.bookings.map((b) => (b.id === booking.id ? updatedBooking : b)),
    ratings: nextRatings,
  };

  saveState(nextState);
  return { ok: true, state: nextState, data: updatedBooking };
}

export function createSkillOffer(
  state: AppState,
  params: {
    mentorId: string;
    title: string;
    description: string;
    category: SkillCategory | '';
    level: SkillLevel | '';
    duration: number;
    creditCost: number;
    slotStartIsos: string[];
  },
  nowMs: number = Date.now()
): ActionResult<SkillOffer> {
  const title = params.title.trim();
  const description = params.description.trim();

  if (!title || title.length < 3) {
    return { ok: false, error: 'Skill title is required (minimum 3 characters).', state };
  }
  if (!params.category || !SKILL_CATEGORIES.includes(params.category)) {
    return { ok: false, error: 'Please select a valid skill category.', state };
  }
  if (!params.level || !SKILL_LEVELS.includes(params.level)) {
    return { ok: false, error: 'Please select a valid skill level.', state };
  }
  if (params.duration !== 30 && params.duration !== 60) {
    return { ok: false, error: 'Duration must be either 30 or 60 minutes.', state };
  }
  if (
    !Number.isInteger(params.creditCost) ||
    params.creditCost < 1 ||
    params.creditCost > 5
  ) {
    return { ok: false, error: 'Credit cost must be a whole number between 1 and 5.', state };
  }

  const validSlotTimestamps: number[] = [];
  for (const iso of params.slotStartIsos) {
    const ms = new Date(iso).getTime();
    if (Number.isNaN(ms)) {
      return { ok: false, error: 'One or more time slots have an invalid date/time.', state };
    }
    if (ms <= nowMs) {
      return {
        ok: false,
        error: 'All time slots must be scheduled in the future.',
        state,
      };
    }
    if (!validSlotTimestamps.includes(ms)) {
      validSlotTimestamps.push(ms);
    }
  }

  if (validSlotTimestamps.length === 0) {
    return {
      ok: false,
      error: 'At least one valid future time slot is mandatory.',
      state,
    };
  }

  validSlotTimestamps.sort((a, b) => a - b);

  const offerId = `offer-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const duration = params.duration as SessionDuration;

  const slots: TimeSlot[] = validSlotTimestamps.map((startMs, idx) => {
    const start = new Date(startMs);
    const end = addMinutes(start, duration);
    return {
      id: `${offerId}-slot-${idx + 1}`,
      offerId,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      isBooked: false,
      bookingId: null,
    };
  });

  const newOffer: SkillOffer = {
    id: offerId,
    title,
    description:
      description ||
      `Peer-led ${params.level.toLowerCase()} session covering core concepts in ${title}.`,
    mentorId: params.mentorId,
    category: params.category,
    level: params.level,
    duration,
    creditCost: params.creditCost,
    baseRatingSum: 0,
    baseReviewCount: 0,
    averageRating: 0,
    reviewCount: 0,
    slots,
    createdAt: new Date(nowMs).toISOString(),
  };

  const nextState: AppState = {
    ...state,
    offers: [newOffer, ...state.offers],
  };

  saveState(nextState);
  return { ok: true, state: nextState, data: newOffer };
}

export function getRecommendedOffers(
  state: AppState,
  memberId: string,
  nowMs: number = Date.now()
): SkillOffer[] {
  const memberBookedCategories = new Set(
    state.bookings
      .filter((b) => b.learnerId === memberId)
      .map((b) => b.category)
  );
  const bookedOfferIds = new Set(
    state.bookings
      .filter((b) => b.learnerId === memberId && b.status === 'Booked')
      .map((b) => b.offerId)
  );

  const eligible = state.offers.filter(
    (o) =>
      o.mentorId !== memberId &&
      !bookedOfferIds.has(o.id) &&
      getOfferAvailableSlotCount(o, nowMs) > 0
  );

  if (memberBookedCategories.size === 0) {
    return [...eligible]
      .sort((a, b) => b.averageRating - a.averageRating)
      .slice(0, 3);
  }

  const matched = eligible.filter((o) => memberBookedCategories.has(o.category));
  if (matched.length >= 3) {
    return matched.sort((a, b) => b.averageRating - a.averageRating).slice(0, 3);
  }

  const remainder = eligible.filter((o) => !memberBookedCategories.has(o.category));
  return [...matched, ...remainder]
    .sort((a, b) => b.averageRating - a.averageRating)
    .slice(0, 3);
}

export interface MentorLeaderboardEntry {
  member: Member;
  completedSessions: number;
  creditsEarned: number;
  averageRating: number;
}

export function getTopMentorsLeaderboard(state: AppState): MentorLeaderboardEntry[] {
  return state.members
    .map((member) => {
      const completedSessions = state.bookings.filter(
        (b) => b.mentorId === member.id && b.status === 'Completed'
      ).length;
      const wallet = getMemberWallet(state, member.id);
      const memberOffers = state.offers.filter((o) => o.mentorId === member.id);
      const ratedOffers = memberOffers.filter((o) => o.reviewCount > 0);
      const averageRating =
        ratedOffers.length > 0
          ? Number(
              (
                ratedOffers.reduce((acc, o) => acc + o.averageRating, 0) /
                ratedOffers.length
              ).toFixed(1)
            )
          : 0;

      return {
        member,
        completedSessions,
        creditsEarned: wallet.totalEarned,
        averageRating,
      };
    })
    .sort(
      (a, b) =>
        b.completedSessions - a.completedSessions ||
        b.creditsEarned - a.creditsEarned ||
        b.averageRating - a.averageRating
    );
}

export function verifyStateIntegrity(state: AppState): {
  valid: boolean;
  issues: string[];
} {
  const issues: string[] = [];
  const memberIds = new Set(state.members.map((m) => m.id));
  const offerMap = new Map(state.offers.map((o) => [o.id, o]));
  const bookingByCode = new Map(state.bookings.map((b) => [b.bookingCode, b]));

  for (const member of state.members) {
    const wallet = getMemberWallet(state, member.id);
    const initialEntries = wallet.entries.filter((e) => e.type === 'Initial');
    if (initialEntries.length !== 1) {
      issues.push(`Member ${member.name} has ${initialEntries.length} initial ledger entries (expected 1).`);
    }
    const ledgerTotal = wallet.entries.reduce((acc, e) => acc + e.amount, 0);
    if (wallet.balance !== ledgerTotal) {
      issues.push(`Member ${member.name} balance (${wallet.balance}) does not reconcile with ledger (${ledgerTotal}).`);
    }
    if (wallet.balance < 0) {
      issues.push(`Member ${member.name} has negative balance (${wallet.balance}).`);
    }
  }

  for (const booking of state.bookings) {
    const offer = offerMap.get(booking.offerId);
    if (!offer) {
      issues.push(`Booking ${booking.bookingCode} references missing offer ${booking.offerId}.`);
    } else if (!offer.slots.some((s) => s.id === booking.slotId)) {
      issues.push(`Booking ${booking.bookingCode} references missing slot ${booking.slotId}.`);
    }
    if (!memberIds.has(booking.learnerId)) {
      issues.push(`Booking ${booking.bookingCode} references missing learner ${booking.learnerId}.`);
    }
    if (!memberIds.has(booking.mentorId)) {
      issues.push(`Booking ${booking.bookingCode} references missing mentor ${booking.mentorId}.`);
    }

    const earnings = state.ledger.filter(
      (l) => l.bookingId === booking.bookingCode && l.type === 'Earning'
    );
    if (booking.status === 'Cancelled' && earnings.length > 0) {
      issues.push(`Cancelled booking ${booking.bookingCode} generated mentor earnings.`);
    }
    if (earnings.length > 1) {
      issues.push(`Booking ${booking.bookingCode} generated duplicate mentor earnings.`);
    }

    const refunds = state.ledger.filter(
      (l) => l.bookingId === booking.bookingCode && l.type === 'Refund'
    );
    if (refunds.length > 1) {
      issues.push(`Booking ${booking.bookingCode} generated duplicate refunds.`);
    }
  }

  const seenPurchaseAttempts = new Set<string>();
  for (const entry of state.ledger) {
    if (!memberIds.has(entry.memberId)) {
      issues.push(`Ledger ${entry.id} references missing member ${entry.memberId}.`);
    }
    if (
      entry.type !== 'Initial' &&
      entry.type !== 'PURCHASE' &&
      !bookingByCode.has(entry.bookingId)
    ) {
      issues.push(`Ledger ${entry.id} references missing booking ${entry.bookingId}.`);
    }
    if (entry.type === 'PURCHASE' && entry.purchaseAttemptId) {
      if (seenPurchaseAttempts.has(entry.purchaseAttemptId)) {
        issues.push(`Duplicate purchaseAttemptId detected: ${entry.purchaseAttemptId}.`);
      }
      seenPurchaseAttempts.add(entry.purchaseAttemptId);
    }
  }

  return { valid: issues.length === 0, issues };
}

function deriveInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function authenticateDemoMember(
  state: AppState,
  params: { email: string; password: string }
): ActionResult<Member> {
  const email = params.email.trim().toLowerCase();
  const password = params.password;

  if (!email) {
    return { ok: false, error: 'Please enter your email address.', state };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.', state };
  }
  if (!password) {
    return { ok: false, error: 'Please enter your password.', state };
  }

  const member = state.members.find(
    (m) => (m.email ?? '').toLowerCase() === email
  );
  if (!member) {
    return {
      ok: false,
      error: 'No demo account found for that email address.',
      state,
    };
  }

  const candidateHash = hashDemoCredential(password);
  if (member.passwordHash && member.passwordHash !== candidateHash) {
    return {
      ok: false,
      error: 'Incorrect password. Demo accounts use "demo1234" unless you registered a custom password.',
      state,
    };
  }

  const nextState: AppState = {
    ...state,
    activeMemberId: member.id,
    signedInMemberId: member.id,
  };
  saveState(nextState);
  return { ok: true, state: nextState, data: member };
}

export function registerDemoMember(
  state: AppState,
  params: {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
    learningInterests: SkillCategory[];
    teachingSkills: SkillCategory[];
  }
): ActionResult<Member> {
  const fullName = params.fullName.trim();
  const email = params.email.trim().toLowerCase();
  const password = params.password;
  const confirmPassword = params.confirmPassword;

  if (!fullName || fullName.length < 2) {
    return {
      ok: false,
      error: 'Please enter your full name (at least 2 characters).',
      state,
    };
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      ok: false,
      error: 'Please enter a valid email address.',
      state,
    };
  }
  if (state.members.some((m) => (m.email ?? '').toLowerCase() === email)) {
    return {
      ok: false,
      error: 'An account with this email already exists. Try signing in instead.',
      state,
    };
  }
  if (!password || password.length < 6) {
    return {
      ok: false,
      error: 'Password must be at least 6 characters long.',
      state,
    };
  }
  if (password !== confirmPassword) {
    return {
      ok: false,
      error: 'Passwords do not match. Please re-enter your confirmation password.',
      state,
    };
  }
  if (params.learningInterests.length === 0) {
    return {
      ok: false,
      error: 'Please select at least one learning interest.',
      state,
    };
  }

  const newMemberId = `m-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const nowIso = new Date().toISOString();
  const existingTxnIds = new Set(state.ledger.map((l) => l.id));
  const initialTxnId = generateUniqueId('TXN', existingTxnIds);

  const newMember: Member = {
    id: newMemberId,
    name: fullName,
    initials: deriveInitials(fullName),
    email,
    passwordHash: hashDemoCredential(password),
    department: params.teachingSkills[0]
      ? `${params.teachingSkills[0]} Peer`
      : 'Student Member',
    year: 'Member',
    bio: `Interested in ${params.learningInterests.join(', ')}.`,
    learningInterests: params.learningInterests,
    teachingSkills: params.teachingSkills,
    startingCredits: STARTING_CREDITS,
  };

  const initialLedgerEntry: LedgerEntry = {
    id: initialTxnId,
    memberId: newMember.id,
    createdAt: nowIso,
    type: 'Initial',
    amount: STARTING_CREDITS,
    bookingId: 'WELCOME',
    description: `Welcome grant of ${STARTING_CREDITS} starting credits for ${fullName}`,
    balanceAfter: STARTING_CREDITS,
  };

  const nextState: AppState = {
    ...state,
    activeMemberId: newMember.id,
    signedInMemberId: newMember.id,
    members: [...state.members, newMember],
    ledger: [initialLedgerEntry, ...state.ledger],
  };

  saveState(nextState);
  return { ok: true, state: nextState, data: newMember };
}

export function enterAsDemoMember(
  state: AppState,
  memberId: string
): ActionResult<Member> {
  const member = state.members.find((m) => m.id === memberId);
  if (!member) {
    return { ok: false, error: 'Demo account not found.', state };
  }
  const nextState: AppState = {
    ...state,
    activeMemberId: member.id,
    signedInMemberId: member.id,
  };
  saveState(nextState);
  return { ok: true, state: nextState, data: member };
}

export function purchaseCreditsDemo(
  state: AppState,
  params: {
    memberId: string;
    packageId: string;
    purchaseAttemptId: string;
    outcome?: 'success' | 'failed' | 'cancelled';
  },
  nowMs: number = Date.now()
): ActionResult<LedgerEntry> {
  const member = getMemberById(state, params.memberId);
  if (!member) {
    return { ok: false, error: 'Member account not found.', state };
  }

  const pkg = CREDIT_PACKAGES.find((p) => p.id === params.packageId);
  if (!pkg) {
    return { ok: false, error: 'Selected credit package was not found.', state };
  }

  const attemptId = params.purchaseAttemptId.trim();
  if (!attemptId) {
    return { ok: false, error: 'Invalid purchase confirmation token.', state };
  }

  const outcome = params.outcome ?? 'success';
  if (outcome === 'failed') {
    return {
      ok: false,
      error: 'Simulated demo payment failed. No credits were added to your wallet.',
      state,
    };
  }
  if (outcome === 'cancelled') {
    return {
      ok: false,
      error: 'Demo purchase was cancelled. No credits were added to your wallet.',
      state,
    };
  }

  // Prevent duplicate credit additions if the same purchase action is repeated
  if (
    state.ledger.some(
      (entry) =>
        entry.type === 'PURCHASE' && entry.purchaseAttemptId === attemptId
    )
  ) {
    return {
      ok: false,
      error: 'This demo purchase has already been processed. Duplicate credit additions are blocked.',
      state,
    };
  }

  const wallet = getMemberWallet(state, member.id);
  const newBalance = wallet.balance + pkg.credits;
  const existingTxnIds = new Set(state.ledger.map((l) => l.id));
  const txnId = generateUniqueId('TXN', existingTxnIds);
  const nowIso = new Date(nowMs).toISOString();

  const purchaseEntry: LedgerEntry = {
    id: txnId,
    memberId: member.id,
    createdAt: nowIso,
    type: 'PURCHASE',
    amount: pkg.credits,
    bookingId: `PKG-${pkg.id.toUpperCase()}`,
    description: `Demo Purchase (No Real Payment): ${pkg.name} — ${pkg.credits} credits (₹${pkg.priceInr})`,
    balanceAfter: newBalance,
    packageName: pkg.name,
    creditsPurchased: pkg.credits,
    amountPaidInr: pkg.priceInr,
    transactionStatus: 'Completed',
    purchaseAttemptId: attemptId,
  };

  const nextState: AppState = {
    ...state,
    ledger: [purchaseEntry, ...state.ledger],
  };

  saveState(nextState);
  return { ok: true, state: nextState, data: purchaseEntry };
}

export function logoutDemoMember(state: AppState): AppState {
  const nextState: AppState = {
    ...state,
    signedInMemberId: null,
  };
  saveState(nextState);
  return nextState;
}


