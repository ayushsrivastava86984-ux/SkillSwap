import {
  Calendar as CalendarIcon,
  Clock,
  List,
  Star,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { calculateCancellationRefund } from '../services/skillswapService';
import {
  ActivePage,
  AppState,
  Member,
  SessionBooking,
} from '../types/skillswap';
import {
  formatDate,
  formatRelativeTimeUntil,
  formatShortDate,
  formatTime,
} from '../utils/formatters';
import { CATEGORY_STYLE } from './CategoryArtwork';
import { ConfirmDialog } from './ConfirmDialog';

interface MySessionsPageProps {
  state: AppState;
  activeMember: Member;
  onCancelBooking: (bookingId: string) => void;
  onRateBooking: (bookingId: string, stars: number, comment: string) => void;
  onNavigate: (page: ActivePage) => void;
}

type SessionTab = 'Upcoming' | 'Completed' | 'Cancelled';

export function MySessionsPage({
  state,
  activeMember,
  onCancelBooking,
  onRateBooking,
  onNavigate,
}: MySessionsPageProps) {
  const [activeTab, setActiveTab] = useState<SessionTab>('Upcoming');
  const [upcomingView, setUpcomingView] = useState<'list' | 'calendar'>('list');
  const [pendingCancel, setPendingCancel] = useState<SessionBooking | null>(
    null
  );

  const [draftStars, setDraftStars] = useState<Record<string, number>>({});
  const [draftComments, setDraftComments] = useState<Record<string, string>>(
    {}
  );

  const memberBookings = useMemo(() => {
    return state.bookings.filter((b) => b.learnerId === activeMember.id);
  }, [state.bookings, activeMember.id]);

  const upcomingBookings = useMemo(() => {
    return memberBookings
      .filter((b) => b.status === 'Booked')
      .sort(
        (a, b) =>
          new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      );
  }, [memberBookings]);

  const completedBookings = useMemo(() => {
    return memberBookings
      .filter((b) => b.status === 'Completed')
      .sort(
        (a, b) =>
          new Date(b.completedAt ?? b.startTime).getTime() -
          new Date(a.completedAt ?? a.startTime).getTime()
      );
  }, [memberBookings]);

  const cancelledBookings = useMemo(() => {
    return memberBookings
      .filter((b) => b.status === 'Cancelled')
      .sort(
        (a, b) =>
          new Date(b.cancelledAt ?? b.createdAt).getTime() -
          new Date(a.cancelledAt ?? a.createdAt).getTime()
      );
  }, [memberBookings]);

  const visibleList =
    activeTab === 'Upcoming'
      ? upcomingBookings
      : activeTab === 'Completed'
      ? completedBookings
      : cancelledBookings;

  const calendarDays = useMemo(() => {
    const days: Array<{
      dateKey: string;
      label: string;
      bookings: SessionBooking[];
    }> = [];
    const now = new Date();
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(now);
      d.setDate(d.getDate() + i);
      const dateKey = d.toDateString();
      const dayBookings = upcomingBookings.filter(
        (b) => new Date(b.startTime).toDateString() === dateKey
      );
      days.push({
        dateKey,
        label: formatShortDate(d.toISOString()),
        bookings: dayBookings,
      });
    }
    return days;
  }, [upcomingBookings]);

  const cancelPreview = useMemo(() => {
    if (!pendingCancel) return null;
    return calculateCancellationRefund(
      pendingCancel.creditCost,
      pendingCancel.startTime
    );
  }, [pendingCancel]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5F6368] mb-1">
            My Sessions
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#202124] tracking-tight">
            Manage bookings, cancellations &amp; ratings
          </h1>
          <p className="mt-1.5 text-sm text-[#5F6368]">
            Cancel 2+ hours ahead for a 100% credit refund, or within 2 hours
            for a 50% refund rounded down.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('marketplace')}
          className="px-4 py-2.5 rounded-lg bg-[#202124] text-[#FFFFFF] text-xs font-bold hover:bg-[#33353a] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          Book Another Session
        </button>
      </div>

      {/* Tabs & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#202124]/12 pb-3">
        <div
          role="tablist"
          aria-label="Session status tabs"
          className="flex items-center gap-1.5 bg-[#FFFFFF] p-1 rounded-xl border border-[#202124]/15 self-start"
        >
          {(
            [
              { id: 'Upcoming', count: upcomingBookings.length },
              { id: 'Completed', count: completedBookings.length },
              { id: 'Cancelled', count: cancelledBookings.length },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap tabular-nums ${
                  active
                    ? 'bg-[#202124] text-[#FFFFFF]'
                    : 'text-[#5F6368] hover:text-[#202124]'
                }`}
              >
                {tab.id} ({tab.count})
              </button>
            );
          })}
        </div>

        {activeTab === 'Upcoming' && (
          <div className="flex items-center gap-1 bg-[#FFFFFF] p-1 rounded-xl border border-[#202124]/15 self-start">
            <button
              type="button"
              onClick={() => setUpcomingView('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                upcomingView === 'list'
                  ? 'bg-[#FFE18A] text-[#202124]'
                  : 'text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              <List size={14} aria-hidden="true" />
              List
            </button>
            <button
              type="button"
              onClick={() => setUpcomingView('calendar')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                upcomingView === 'calendar'
                  ? 'bg-[#FFE18A] text-[#202124]'
                  : 'text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              <CalendarIcon size={14} aria-hidden="true" />
              Calendar
            </button>
          </div>
        )}
      </div>

      {/* Calendar View on Upcoming Tab */}
      {activeTab === 'Upcoming' && upcomingView === 'calendar' ? (
        <section
          aria-label="Upcoming 7-day calendar"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3"
        >
          {calendarDays.map((day, idx) => (
            <div
              key={day.dateKey}
              className="bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl p-3.5 flex flex-col min-h-[175px]"
            >
              <div className="pb-2 mb-2.5 border-b border-[#202124]/12">
                <p className="text-xs font-bold text-[#202124]">
                  {idx === 0 ? 'Today' : idx === 1 ? 'Tomorrow' : `Day ${idx + 1}`}
                </p>
                <p className="text-xs font-medium text-[#5F6368]">
                  {day.label}
                </p>
              </div>
              {day.bookings.length === 0 ? (
                <p className="text-xs text-[#5F6368] my-auto text-center">
                  No sessions
                </p>
              ) : (
                <div className="space-y-2">
                  {day.bookings.map((bk) => (
                    <div
                      key={bk.id}
                      className="p-2.5 rounded-lg bg-[#FFF9E8] border border-[#202124]/15 space-y-1"
                    >
                      <p className="text-xs font-bold text-[#202124] leading-snug">
                        {bk.skillTitle}
                      </p>
                      <p className="text-[11px] text-[#202124] font-semibold tabular-nums">
                        {formatTime(bk.startTime)}
                      </p>
                      <p className="text-[11px] text-[#5F6368] truncate">
                        {bk.mentorName}
                      </p>
                      <button
                        type="button"
                        onClick={() => setPendingCancel(bk)}
                        className="mt-1 text-[11px] font-bold text-[#202124] underline hover:opacity-75"
                      >
                        Cancel
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </section>
      ) : visibleList.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl p-10 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#FFF9E8] text-[#202124] flex items-center justify-center mx-auto border border-[#202124]/15">
            <Clock size={22} aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#202124]">
            No {activeTab.toLowerCase()} sessions
          </h2>
          <p className="mt-1.5 text-sm text-[#5F6368] max-w-md mx-auto">
            {activeTab === 'Upcoming'
              ? 'Head over to the Skill Marketplace to book a session with a peer mentor.'
              : activeTab === 'Completed'
              ? 'Once a mentor marks one of your booked sessions as completed, it will appear here for rating.'
              : 'Any upcoming booking you cancel will be logged here along with your credit refund.'}
          </p>
          {activeTab === 'Upcoming' && (
            <button
              type="button"
              onClick={() => onNavigate('marketplace')}
              className="mt-5 px-5 py-2.5 rounded-lg bg-[#202124] text-[#FFFFFF] text-xs font-bold hover:bg-[#33353a] transition-colors"
            >
              Explore Marketplace
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {visibleList.map((booking) => {
            const selectedStars = draftStars[booking.id] ?? 5;
            const comment = draftComments[booking.id] ?? '';
            const refundPreview =
              booking.status === 'Booked'
                ? calculateCancellationRefund(
                    booking.creditCost,
                    booking.startTime
                  )
                : null;
            const catStyle = CATEGORY_STYLE[booking.category];
            const CatIcon = catStyle.icon;

            return (
              <article
                key={booking.id}
                className="bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl p-5 sm:p-6 shadow-xs"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border border-[#202124]/15 mt-0.5 text-[#202124]"
                      style={{ backgroundColor: catStyle.surface }}
                    >
                      <CatIcon size={20} aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-[#202124]">
                          {booking.bookingCode}
                        </span>
                        <span aria-hidden="true" className="text-[#5F6368]">
                          ·
                        </span>
                        <span className="text-[#5F6368]">{booking.category}</span>
                        <span aria-hidden="true" className="text-[#5F6368]">
                          ·
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-md border border-[#202124]/15 font-bold text-[#202124] ${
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

                      <h2 className="font-display text-lg font-bold text-[#202124]">
                        {booking.skillTitle}
                      </h2>

                      <p className="text-sm text-[#5F6368]">
                        Mentor:{' '}
                        <span className="font-semibold text-[#202124]">
                          {booking.mentorName}
                        </span>
                        <span aria-hidden="true" className="mx-1.5">
                          ·
                        </span>
                        Learner:{' '}
                        <span className="font-semibold text-[#202124]">
                          {booking.learnerName}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 lg:gap-6 text-sm bg-[#FFF9F3] rounded-xl p-3.5 border border-[#202124]/12">
                    <div>
                      <span className="text-xs text-[#5F6368] block">Date</span>
                      <span className="font-semibold text-[#202124] tabular-nums">
                        {formatDate(booking.startTime)}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs text-[#5F6368] block">
                        Time &amp; Duration
                      </span>
                      <span className="font-semibold text-[#202124] tabular-nums">
                        {formatTime(booking.startTime)} –{' '}
                        {formatTime(booking.endTime)} · {booking.duration} min
                      </span>
                    </div>
                    <div>
                      <span className="text-xs text-[#5F6368] block">
                        Credits Paid
                      </span>
                      <span className="font-bold text-[#202124] tabular-nums">
                        {booking.creditCost} cr
                      </span>
                    </div>
                    <div>
                      <span className="text-xs text-[#5F6368] block">
                        {booking.status === 'Cancelled'
                          ? 'Refunded'
                          : 'Schedule'}
                      </span>
                      <span className="font-semibold text-[#202124] tabular-nums">
                        {booking.status === 'Cancelled'
                          ? `+${booking.refundAmount ?? 0} cr`
                          : booking.status === 'Completed'
                          ? 'Finished'
                          : formatRelativeTimeUntil(booking.startTime)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Footer for Booked */}
                {booking.status === 'Booked' && refundPreview && (
                  <div className="mt-4 pt-4 border-t border-[#202124]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-[#5F6368]">
                      Cancelling now refunds{' '}
                      <strong className="text-[#202124] tabular-nums">
                        {refundPreview.refundAmount}{' '}
                        {refundPreview.refundAmount === 1
                          ? 'credit'
                          : 'credits'}
                      </strong>{' '}
                      (
                      {refundPreview.isFullRefund
                        ? '100% — at least 2 hours before start'
                        : '50% rounded down — less than 2 hours before start'}
                      ).
                    </p>
                    <button
                      type="button"
                      onClick={() => setPendingCancel(booking)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#202124]/15 bg-[#F5B9CC] text-[#202124] text-xs font-bold hover:bg-[#ef9fb8] transition-colors whitespace-nowrap self-start sm:self-auto"
                    >
                      <XCircle size={14} aria-hidden="true" />
                      Cancel Session
                    </button>
                  </div>
                )}

                {/* Rating Section for Completed */}
                {booking.status === 'Completed' && (
                  <div className="mt-4 pt-4 border-t border-[#202124]/12">
                    {booking.rating !== null ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#FFF9E8] border border-[#202124]/15 rounded-xl px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#202124]">
                            Your Rating:
                          </span>
                          <div
                            className="flex items-center gap-0.5"
                            aria-label={`Rated ${booking.rating} out of 5 stars`}
                          >
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                size={15}
                                className={
                                  star <= booking.rating!
                                    ? 'text-[#202124] fill-[#FFE18A]'
                                    : 'text-[#5F6368]/30'
                                }
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                          <span className="text-xs font-bold text-[#202124] tabular-nums">
                            {booking.rating}/5
                          </span>
                        </div>
                        {booking.ratingComment && (
                          <p className="text-xs text-[#5F6368]">
                            &ldquo;{booking.ratingComment}&rdquo;
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="bg-[#FFF9E8] border border-[#202124]/15 rounded-xl p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-bold text-[#202124]">
                            Rate this session (1 to 5 stars)
                          </p>
                          <div
                            className="flex items-center gap-1"
                            role="radiogroup"
                            aria-label={`Star rating for ${booking.skillTitle}`}
                          >
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() =>
                                  setDraftStars((prev) => ({
                                    ...prev,
                                    [booking.id]: star,
                                  }))
                                }
                                className="p-1 rounded hover:bg-[#FFFFFF] transition-colors"
                                aria-label={`${star} ${
                                  star === 1 ? 'star' : 'stars'
                                }`}
                              >
                                <Star
                                  size={20}
                                  className={
                                    star <= selectedStars
                                      ? 'text-[#202124] fill-[#FFE18A]'
                                      : 'text-[#5F6368]/40'
                                  }
                                />
                              </button>
                            ))}
                            <span className="ml-1.5 text-xs font-bold text-[#202124] tabular-nums">
                              {selectedStars}/5
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2.5">
                          <label
                            htmlFor={`comment-${booking.id}`}
                            className="sr-only"
                          >
                            Optional review note
                          </label>
                          <input
                            id={`comment-${booking.id}`}
                            type="text"
                            value={comment}
                            onChange={(e) =>
                              setDraftComments((prev) => ({
                                ...prev,
                                [booking.id]: e.target.value,
                              }))
                            }
                            placeholder="Optional: share what helped you most..."
                            className="flex-1 px-3.5 py-2 rounded-lg border border-[#202124]/15 bg-[#FFFFFF] text-xs text-[#202124] placeholder:text-[#5F6368] focus:outline-none focus:border-[#202124]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onRateBooking(booking.id, selectedStars, comment)
                            }
                            className="px-4 py-2 rounded-lg bg-[#202124] text-[#FFFFFF] text-xs font-bold hover:bg-[#33353a] transition-colors whitespace-nowrap shrink-0"
                          >
                            Submit Rating
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {/* Refund Details Footer for Cancelled */}
                {booking.status === 'Cancelled' && (
                  <div className="mt-4 pt-4 border-t border-[#202124]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#5F6368]">
                    <span>
                      {booking.cancelledAt
                        ? `Cancelled on ${formatDate(booking.cancelledAt)} at ${formatTime(booking.cancelledAt)}`
                        : 'Session cancelled'}{' '}
                      · Slot released back to Marketplace.
                    </span>
                    <span className="font-bold text-[#202124] tabular-nums">
                      Refunded +{booking.refundAmount ?? 0}{' '}
                      {(booking.refundAmount ?? 0) === 1 ? 'credit' : 'credits'}{' '}
                      ({(booking.refundAmount ?? 0) === booking.creditCost
                        ? '100% refund'
                        : '50% partial refund'})
                    </span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Dialog */}
      <ConfirmDialog
        open={pendingCancel !== null}
        title="Cancel this session?"
        description={
          pendingCancel && cancelPreview
            ? `Cancelling "${pendingCancel.skillTitle}" (${
                pendingCancel.bookingCode
              }) will release the slot and refund ${cancelPreview.refundAmount} ${
                cancelPreview.refundAmount === 1 ? 'credit' : 'credits'
              } (${
                cancelPreview.isFullRefund
                  ? '100% refund — 2+ hours before start'
                  : '50% rounded down — within 2 hours of start'
              }) to your wallet.`
            : ''
        }
        confirmLabel="Confirm Cancellation"
        cancelLabel="Keep Session"
        tone="warning"
        onCancel={() => setPendingCancel(null)}
        onConfirm={() => {
          if (pendingCancel) {
            onCancelBooking(pendingCancel.id);
          }
          setPendingCancel(null);
        }}
      />
    </div>
  );
}
