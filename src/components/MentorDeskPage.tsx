import {
  AlertCircle,
  Award,
  CheckCircle2,
  Clock,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  getOfferAvailableSlotCount,
  getTopMentorsLeaderboard,
} from '../services/skillswapService';
import {
  AppState,
  Member,
  SkillCategory,
  SkillLevel,
} from '../types/skillswap';
import {
  formatDate,
  formatDateTime,
  formatRelativeTimeUntil,
  formatTimeRange,
  toLocalDateInputValue,
} from '../utils/formatters';
import { CATEGORY_STYLE } from './CategoryArtwork';

interface MentorDeskPageProps {
  state: AppState;
  activeMember: Member;
  onCompleteBooking: (bookingId: string) => void;
  onCreateOffer: (payload: {
    title: string;
    description: string;
    category: SkillCategory | '';
    level: SkillLevel | '';
    duration: number;
    creditCost: number;
    slotStartIsos: string[];
  }) => { ok: boolean; error?: string };
}

export function MentorDeskPage({
  state,
  activeMember,
  onCompleteBooking,
  onCreateOffer,
}: MentorDeskPageProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory | ''>('');
  const [level, setLevel] = useState<SkillLevel | ''>('Beginner');
  const [duration, setDuration] = useState<number>(60);
  const [creditCost, setCreditCost] = useState<number>(3);

  const defaultDate = useMemo(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return toLocalDateInputValue(tomorrow);
  }, []);

  const [slotDateInput, setSlotDateInput] = useState(defaultDate);
  const [slotTimeInput, setSlotTimeInput] = useState('16:00');
  const [slotStartIsos, setSlotStartIsos] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const myOffers = useMemo(
    () => state.offers.filter((o) => o.mentorId === activeMember.id),
    [state.offers, activeMember.id]
  );

  const mentorBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.mentorId === activeMember.id)
      .sort(
        (a, b) =>
          new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      );
  }, [state.bookings, activeMember.id]);

  const leaderboard = useMemo(
    () => getTopMentorsLeaderboard(state),
    [state]
  );

  const handleOpenCreateModal = () => {
    setTitle('');
    setDescription('');
    setCategory('');
    setLevel('Beginner');
    setDuration(60);
    setCreditCost(3);
    setSlotDateInput(defaultDate);
    setSlotTimeInput('16:00');
    setSlotStartIsos([]);
    setFormError(null);
    setShowCreateModal(true);
  };

  const handleAddSlot = () => {
    setFormError(null);
    if (!slotDateInput || !slotTimeInput) {
      setFormError('Please pick both a date and a start time for the slot.');
      return;
    }
    const candidate = new Date(`${slotDateInput}T${slotTimeInput}:00`);
    if (Number.isNaN(candidate.getTime())) {
      setFormError('Invalid date or time value.');
      return;
    }
    if (candidate.getTime() <= Date.now()) {
      setFormError('Time slots must be scheduled in the future.');
      return;
    }
    const iso = candidate.toISOString();
    if (slotStartIsos.includes(iso)) {
      setFormError('This exact time slot has already been added.');
      return;
    }
    setSlotStartIsos((prev) =>
      [...prev, iso].sort(
        (a, b) => new Date(a).getTime() - new Date(b).getTime()
      )
    );
  };

  const handleRemoveSlot = (iso: string) => {
    setSlotStartIsos((prev) => prev.filter((item) => item !== iso));
  };

  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const result = onCreateOffer({
      title,
      description,
      category,
      level,
      duration,
      creditCost,
      slotStartIsos,
    });
    if (!result.ok) {
      setFormError(result.error ?? 'Could not create skill offer.');
      return;
    }
    setShowCreateModal(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10 page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5F6368] mb-1">
            Mentor Desk
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#202124] tracking-tight">
            Teach peers &amp; earn time credits
          </h1>
          <p className="mt-1.5 text-sm text-[#5F6368]">
            Manage your skill offers, track upcoming learner bookings, and
            complete sessions once they start.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFE18A] border border-[#202124]/20 text-[#202124] text-sm font-extrabold hover:bg-[#ffd86b] transition-colors shadow-xs whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus size={16} aria-hidden="true" />
          Create Offer
        </button>
      </div>

      {/* Section A: My Skill Offers */}
      <section aria-label="My Skill Offers" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#202124]">
            A. My Skill Offers ({myOffers.length})
          </h2>
        </div>

        {myOffers.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl p-8 text-center">
            <p className="font-display text-base font-bold text-[#202124]">
              You haven&apos;t published any skill offers yet
            </p>
            <p className="mt-1 text-sm text-[#5F6368]">
              Create your first offer with at least one future time slot to
              start earning credits.
            </p>
            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#202124] text-[#FFFFFF] text-xs font-bold hover:bg-[#33353a] transition-colors"
            >
              <Plus size={14} aria-hidden="true" />
              Create Offer
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {myOffers.map((offer) => {
              const openSlots = getOfferAvailableSlotCount(offer);
              const catStyle = CATEGORY_STYLE[offer.category];
              const CatIcon = catStyle.icon;

              return (
                <article
                  key={offer.id}
                  style={{ backgroundColor: catStyle.cardTint }}
                  className="border border-[#202124]/15 rounded-2xl p-5 flex flex-col justify-between shadow-xs hover:border-[#202124]/45 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border border-[#202124]/15 text-[#202124]"
                        style={{ backgroundColor: catStyle.surface }}
                      >
                        <CatIcon size={17} aria-hidden="true" />
                      </div>
                      <p className="text-xs text-[#5F6368] font-medium">
                        {offer.category} · {offer.level} · {offer.duration} min
                      </p>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold text-[#202124]">
                      {offer.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#5F6368] line-clamp-2">
                      {offer.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#202124]/12 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-[#5F6368] block">Cost</span>
                      <span className="font-bold text-[#202124] tabular-nums">
                        {offer.creditCost} cr
                      </span>
                    </div>
                    <div>
                      <span className="text-[#5F6368] block">Rating</span>
                      <span className="inline-flex items-center gap-1 font-bold text-[#202124] tabular-nums">
                        <Star
                          size={12}
                          className="text-[#202124] fill-[#FFE18A]"
                          aria-hidden="true"
                        />
                        {offer.reviewCount > 0
                          ? offer.averageRating.toFixed(1)
                          : 'New'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#5F6368] block">Open Slots</span>
                      <span className="font-bold text-[#202124] tabular-nums">
                        {openSlots}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section B: Upcoming Bookings on Mentor Offers */}
      <section aria-label="Upcoming Bookings" className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#202124]">
            B. Learner Bookings ({mentorBookings.length})
          </h2>
          <p className="text-xs text-[#5F6368] mt-0.5">
            Sorted by scheduled start time. Mentor credits are transferred only
            after you mark a session Completed (available at or after start
            time).
          </p>
        </div>

        {mentorBookings.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl p-8 text-center">
            <p className="font-display text-base font-bold text-[#202124]">
              No learners have booked your offers yet
            </p>
            <p className="mt-1 text-sm text-[#5F6368]">
              Open another demo account from the Sign In page and book one of{' '}
              {activeMember.name}&apos;s offers to see it appear here instantly.
            </p>
          </div>
        ) : (
          <div className="bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl overflow-hidden shadow-xs">
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#202124]/12 bg-[#FFF9F3] text-xs font-bold text-[#5F6368]">
                    <th className="py-3 px-5">Booking ID</th>
                    <th className="py-3 px-4">Learner</th>
                    <th className="py-3 px-4">Skill Title</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Time</th>
                    <th className="py-3 px-4 text-right">Credits</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#202124]/10 text-sm">
                  {mentorBookings.map((booking) => {
                    const hasStarted =
                      Date.now() >= new Date(booking.startTime).getTime();

                    return (
                      <tr
                        key={booking.id}
                        className="hover:bg-[#FFF9F3]/60 transition-colors"
                      >
                        <td className="py-3.5 px-5 font-mono text-xs font-bold text-[#202124] whitespace-nowrap">
                          {booking.bookingCode}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-[#202124] whitespace-nowrap">
                          {booking.learnerName}
                        </td>
                        <td className="py-3.5 px-4 text-[#202124]">
                          {booking.skillTitle}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#5F6368] tabular-nums whitespace-nowrap">
                          {formatDate(booking.startTime)}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#202124] tabular-nums whitespace-nowrap">
                          <div>
                            {formatTimeRange(
                              booking.startTime,
                              booking.endTime
                            )}{' '}
                            <span className="text-[#5F6368]">
                              ({booking.duration} min)
                            </span>
                          </div>
                          {booking.status === 'Booked' && (
                            <div
                              className={`text-[11px] font-semibold ${
                                hasStarted ? 'text-[#202124]' : 'text-[#5F6368]'
                              }`}
                            >
                              {formatRelativeTimeUntil(booking.startTime)} ·{' '}
                              {hasStarted
                                ? 'Ready to complete'
                                : 'Locked until start'}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-[#202124] tabular-nums whitespace-nowrap">
                          <div>{booking.creditCost} cr</div>
                          {booking.status === 'Booked' && (
                            <div className="text-[11px] font-sans font-medium text-[#5F6368]">
                              pending
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-1 rounded-md border border-[#202124]/15 text-xs font-bold text-[#202124] ${
                              booking.status === 'Booked'
                                ? 'bg-[#FFE18A]'
                                : booking.status === 'Completed'
                                ? 'bg-[#C8E5C2]'
                                : 'bg-[#F5B9CC]'
                            }`}
                          >
                            {booking.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          {booking.status === 'Booked' ? (
                            <button
                              type="button"
                              onClick={() => onCompleteBooking(booking.id)}
                              title={
                                hasStarted
                                  ? 'Mark session completed and receive credits'
                                  : 'Available only at or after scheduled start time'
                              }
                              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                                hasStarted
                                  ? 'bg-[#202124] text-[#FFFFFF] hover:bg-[#33353a]'
                                  : 'bg-[#FFF9F3] border border-[#202124]/15 text-[#5F6368] hover:border-[#202124]/40'
                              }`}
                            >
                              <CheckCircle2 size={14} aria-hidden="true" />
                              Mark Completed
                            </button>
                          ) : booking.status === 'Completed' ? (
                            <span className="text-xs font-bold text-[#202124]">
                              +{booking.creditCost} cr credited
                            </span>
                          ) : (
                            <span className="text-xs text-[#5F6368]">
                              Cancelled by learner
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile/Tablet Cards */}
            <div className="lg:hidden divide-y divide-[#202124]/10">
              {mentorBookings.map((booking) => {
                const hasStarted =
                  Date.now() >= new Date(booking.startTime).getTime();

                return (
                  <div key={booking.id} className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#202124]">
                        {booking.bookingCode}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded border border-[#202124]/15 text-xs font-bold text-[#202124] ${
                          booking.status === 'Booked'
                            ? 'bg-[#FFE18A]'
                            : booking.status === 'Completed'
                            ? 'bg-[#C8E5C2]'
                            : 'bg-[#F5B9CC]'
                        }`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    <div>
                      <p className="font-display text-base font-bold text-[#202124]">
                        {booking.skillTitle}
                      </p>
                      <p className="text-xs text-[#5F6368] mt-0.5">
                        Learner:{' '}
                        <strong className="text-[#202124]">
                          {booking.learnerName}
                        </strong>{' '}
                        · {booking.creditCost} cr
                        {booking.status === 'Booked' ? ' pending' : ''}
                      </p>
                    </div>

                    <div className="text-xs text-[#5F6368] tabular-nums flex items-center gap-1.5">
                      <Clock size={13} aria-hidden="true" />
                      <span>
                        {formatDate(booking.startTime)} ·{' '}
                        {formatTimeRange(booking.startTime, booking.endTime)} (
                        {booking.duration} min)
                      </span>
                    </div>

                    {booking.status === 'Booked' && (
                      <button
                        type="button"
                        onClick={() => onCompleteBooking(booking.id)}
                        className={`w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-colors ${
                          hasStarted
                            ? 'bg-[#202124] text-[#FFFFFF] hover:bg-[#33353a]'
                            : 'bg-[#FFF9F3] border border-[#202124]/15 text-[#5F6368]'
                        }`}
                      >
                        <CheckCircle2 size={14} aria-hidden="true" />
                        Mark Completed
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Community Mentor Leaderboard */}
      <section aria-label="Top Mentors Leaderboard" className="space-y-4">
        <div className="flex items-center gap-2">
          <Award size={18} className="text-[#202124]" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-[#202124]">
            Community Mentor Leaderboard
          </h2>
        </div>

        <div className="bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl overflow-hidden shadow-xs">
          <div className="divide-y divide-[#202124]/10">
            {leaderboard.map((row, idx) => {
              const isCurrent = row.member.id === activeMember.id;
              return (
                <div
                  key={row.member.id}
                  className={`px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 ${
                    isCurrent ? 'bg-[#FFF9E8]' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-md border border-[#202124]/15 text-xs font-mono font-bold flex items-center justify-center tabular-nums ${
                        idx === 0
                          ? 'bg-[#FFE18A] text-[#202124]'
                          : idx === 1
                          ? 'bg-[#F5B9CC] text-[#202124]'
                          : idx === 2
                          ? 'bg-[#C8E5C2] text-[#202124]'
                          : 'bg-[#FFF9F3] text-[#202124]'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#202124]">
                        {row.member.name}{' '}
                        {isCurrent && (
                          <span className="text-xs font-semibold text-[#5F6368]">
                            (You)
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[#5F6368]">
                        {row.member.department} · {row.member.year}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-5 text-xs tabular-nums">
                    <div>
                      <span className="text-[#5F6368] block">Completed</span>
                      <span className="font-bold text-[#202124]">
                        {row.completedSessions}{' '}
                        {row.completedSessions === 1 ? 'session' : 'sessions'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#5F6368] block">Earned</span>
                      <span className="font-bold text-[#202124]">
                        +{row.creditsEarned} cr
                      </span>
                    </div>
                    <div>
                      <span className="text-[#5F6368] block">Avg Rating</span>
                      <span className="font-bold text-[#202124]">
                        {row.averageRating > 0
                          ? row.averageRating.toFixed(1)
                          : '—'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Create Offer Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#202124]/45"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-offer-title"
        >
          <div className="w-full max-w-xl bg-[#FFFFFF] rounded-2xl border border-[#202124]/15 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#202124]/12 bg-[#FFF9E8] flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5F6368]">
                  Mentor Desk · {activeMember.name}
                </p>
                <h2
                  id="create-offer-title"
                  className="font-display text-lg font-bold text-[#202124]"
                >
                  Create a New Skill Offer
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-2 rounded-lg text-[#5F6368] hover:text-[#202124] hover:bg-[#FFFFFF]"
                aria-label="Close create offer modal"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSubmitOffer}
              className="p-6 overflow-y-auto space-y-4"
            >
              <div>
                <label
                  htmlFor="offer-title"
                  className="block text-xs font-bold text-[#202124] mb-1.5"
                >
                  Skill Title *
                </label>
                <input
                  id="offer-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., SQL Query Optimization"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#202124]/15 text-sm text-[#202124] focus:outline-none focus:border-[#202124]"
                />
              </div>

              <div>
                <label
                  htmlFor="offer-desc"
                  className="block text-xs font-bold text-[#202124] mb-1.5"
                >
                  Short Description
                </label>
                <textarea
                  id="offer-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What will the learner walk away knowing?"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#202124]/15 text-sm text-[#202124] focus:outline-none focus:border-[#202124]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="offer-category"
                    className="block text-xs font-bold text-[#202124] mb-1.5"
                  >
                    Category *
                  </label>
                  <select
                    id="offer-category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as SkillCategory | '')
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202124]/15 bg-[#FFFFFF] text-sm text-[#202124] focus:outline-none focus:border-[#202124]"
                  >
                    <option value="">Select a category...</option>
                    {SKILL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="offer-level"
                    className="block text-xs font-bold text-[#202124] mb-1.5"
                  >
                    Skill Level *
                  </label>
                  <select
                    id="offer-level"
                    value={level}
                    onChange={(e) => setLevel(e.target.value as SkillLevel)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202124]/15 bg-[#FFFFFF] text-sm text-[#202124] focus:outline-none focus:border-[#202124]"
                  >
                    {SKILL_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="offer-duration"
                    className="block text-xs font-bold text-[#202124] mb-1.5"
                  >
                    Duration *
                  </label>
                  <select
                    id="offer-duration"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202124]/15 bg-[#FFFFFF] text-sm text-[#202124] focus:outline-none focus:border-[#202124]"
                  >
                    <option value={30}>30 minutes</option>
                    <option value={60}>60 minutes</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="offer-cost"
                    className="block text-xs font-bold text-[#202124] mb-1.5"
                  >
                    Credit Cost (1–5) *
                  </label>
                  <input
                    id="offer-cost"
                    type="number"
                    min={1}
                    max={5}
                    value={creditCost}
                    onChange={(e) => setCreditCost(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202124]/15 text-sm text-[#202124] tabular-nums focus:outline-none focus:border-[#202124]"
                  />
                </div>
              </div>

              {/* Time Slots Builder */}
              <div className="p-4 rounded-xl bg-[#FFF9F3] border border-[#202124]/12 space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#202124]">
                    Available Future Time Slots *
                  </label>
                  <p className="text-xs text-[#5F6368] mt-0.5">
                    Add at least one future date and start time.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <div className="sm:col-span-5">
                    <label htmlFor="slot-date" className="sr-only">
                      Slot Date
                    </label>
                    <input
                      id="slot-date"
                      type="date"
                      value={slotDateInput}
                      onChange={(e) => setSlotDateInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#202124]/15 bg-[#FFFFFF] text-xs font-medium text-[#202124]"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label htmlFor="slot-time" className="sr-only">
                      Slot Start Time
                    </label>
                    <input
                      id="slot-time"
                      type="time"
                      value={slotTimeInput}
                      onChange={(e) => setSlotTimeInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#202124]/15 bg-[#FFFFFF] text-xs font-medium text-[#202124]"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <button
                      type="button"
                      onClick={handleAddSlot}
                      className="w-full px-3 py-2 rounded-lg bg-[#202124] text-[#FFFFFF] text-xs font-bold hover:bg-[#33353a] transition-colors whitespace-nowrap"
                    >
                      Add Slot
                    </button>
                  </div>
                </div>

                {slotStartIsos.length > 0 && (
                  <ul className="space-y-1.5 pt-1">
                    {slotStartIsos.map((iso) => (
                      <li
                        key={iso}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#202124]/12 text-xs"
                      >
                        <span className="font-semibold text-[#202124] tabular-nums">
                          {formatDateTime(iso)} ({duration} min)
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSlot(iso)}
                          className="p-1 text-[#5F6368] hover:text-[#202124]"
                          aria-label="Remove slot"
                        >
                          <Trash2 size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-[#FDF1F5] border border-[#F5B9CC] flex items-start gap-2 text-xs font-semibold text-[#202124]"
                >
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 rounded-lg bg-[#FFF9F3] border border-[#202124]/15 text-xs font-bold text-[#202124] hover:bg-[#FFE18A] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#202124] text-[#FFFFFF] text-xs font-bold hover:bg-[#33353a] transition-colors"
                >
                  Publish Skill Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
