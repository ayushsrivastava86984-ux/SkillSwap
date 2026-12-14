import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  User,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  MAX_ACTIVE_BOOKINGS,
  validateBooking,
} from '../services/skillswapService';
import {
  AppState,
  Member,
  SessionBooking,
  SkillOffer,
} from '../types/skillswap';
import {
  formatDate,
  formatShortDate,
  formatTime,
  formatTimeRange,
} from '../utils/formatters';

interface BookingModalProps {
  open: boolean;
  offer: SkillOffer | null;
  state: AppState;
  activeMember: Member;
  activeBalance: number;
  activeBookingsCount: number;
  onClose: () => void;
  onConfirmBooking: (
    offerId: string,
    slotId: string
  ) => { ok: boolean; error?: string; booking?: SessionBooking };
  onViewMySessions: () => void;
  onOpenBuyCredits: () => void;
}

export function BookingModal({
  open,
  offer,
  state,
  activeMember,
  activeBalance,
  activeBookingsCount,
  onClose,
  onConfirmBooking,
  onViewMySessions,
  onOpenBuyCredits,
}: BookingModalProps) {
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] =
    useState<SessionBooking | null>(null);

  const mentor = useMemo(
    () => state.members.find((m) => m.id === offer?.mentorId),
    [state.members, offer]
  );

  const sortedSlots = useMemo(() => {
    if (!offer) return [];
    const nowMs = Date.now();
    return [...offer.slots]
      .filter((s) => new Date(s.endTime).getTime() > nowMs)
      .sort(
        (a, b) =>
          new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      );
  }, [offer]);

  const groupedByDate = useMemo(() => {
    const groups = new Map<string, typeof sortedSlots>();
    for (const slot of sortedSlots) {
      const label = formatDate(slot.startTime);
      const list = groups.get(label) ?? [];
      list.push(slot);
      groups.set(label, list);
    }
    return Array.from(groups.entries());
  }, [sortedSlots]);

  useEffect(() => {
    if (open && offer) {
      const nowMs = Date.now();
      const firstOpenSlot = sortedSlots.find(
        (s) => !s.isBooked && new Date(s.startTime).getTime() > nowMs
      );
      setSelectedSlotId(firstOpenSlot?.id ?? sortedSlots[0]?.id ?? '');
      setErrorMessage(null);
      setConfirmedBooking(null);
    }
  }, [open, offer, sortedSlots]);

  if (!open || !offer) return null;

  const isOwnOffer = offer.mentorId === activeMember.id;
  const liveValidation = selectedSlotId
    ? validateBooking(state, {
        learnerId: activeMember.id,
        offerId: offer.id,
        slotId: selectedSlotId,
      })
    : { valid: false, error: 'Please select an available time slot.' };

  const handleConfirm = () => {
    setErrorMessage(null);
    if (!selectedSlotId) {
      setErrorMessage('Please select an available time slot to continue.');
      return;
    }
    const result = onConfirmBooking(offer.id, selectedSlotId);
    if (!result.ok) {
      setErrorMessage(result.error ?? 'Unable to complete this booking.');
      return;
    }
    if (result.booking) {
      setConfirmedBooking(result.booking);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#202124]/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="w-full max-w-xl bg-[#FFFFFF] rounded-2xl border border-[#202124]/15 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#202124]/12 flex items-center justify-between gap-4 bg-[#FFF9E8]">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#5F6368]">
              {confirmedBooking ? 'Booking Confirmed' : 'Reserve a Peer Session'}
            </p>
            <h2
              id="booking-modal-title"
              className="font-display text-lg font-extrabold text-[#202124]"
            >
              {confirmedBooking ? 'Booking Confirmed!' : offer.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#5F6368] hover:text-[#202124] hover:bg-[#FFFFFF] transition-colors"
            aria-label="Close booking modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {confirmedBooking ? (
            <div className="space-y-5">
              <div className="p-5 rounded-xl bg-[#C8E5C2] border border-[#202124]/15 flex items-start gap-3.5">
                <CheckCircle2
                  size={24}
                  className="text-[#202124] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-base font-bold text-[#202124]">
                    Your Booking ID:{' '}
                    <span className="font-mono text-[#202124] underline decoration-2">
                      {confirmedBooking.bookingCode}
                    </span>
                  </p>
                  <p className="text-sm text-[#202124]/85 mt-1">
                    {confirmedBooking.creditCost}{' '}
                    {confirmedBooking.creditCost === 1 ? 'credit' : 'credits'}{' '}
                    deducted from {activeMember.name}&apos;s wallet and logged
                    in your transaction ledger.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#202124]/12 divide-y divide-[#202124]/10 text-sm bg-[#FFF9F3]">
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <span className="text-[#5F6368]">Skill</span>
                  <span className="font-semibold text-[#202124]">
                    {confirmedBooking.skillTitle}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <span className="text-[#5F6368]">Mentor</span>
                  <span className="font-semibold text-[#202124]">
                    {confirmedBooking.mentorName}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <span className="text-[#5F6368]">Date</span>
                  <span className="font-semibold text-[#202124]">
                    {formatDate(confirmedBooking.startTime)}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <span className="text-[#5F6368]">Time</span>
                  <span className="font-semibold text-[#202124] tabular-nums">
                    {formatTimeRange(
                      confirmedBooking.startTime,
                      confirmedBooking.endTime
                    )}
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <span className="text-[#5F6368]">Credits Spent</span>
                  <span className="font-bold text-[#202124] tabular-nums">
                    {confirmedBooking.creditCost}{' '}
                    {confirmedBooking.creditCost === 1 ? 'credit' : 'credits'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Summary Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-[#FFF9F3] border border-[#202124]/12">
                <div>
                  <span className="text-xs text-[#5F6368] flex items-center gap-1">
                    <User size={13} aria-hidden="true" /> Mentor
                  </span>
                  <p className="text-sm font-bold text-[#202124] mt-0.5 truncate">
                    {mentor?.name ?? 'Peer Mentor'}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[#5F6368] flex items-center gap-1">
                    <Clock size={13} aria-hidden="true" /> Duration
                  </span>
                  <p className="text-sm font-bold text-[#202124] mt-0.5 tabular-nums">
                    {offer.duration} min
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[#5F6368] flex items-center gap-1">
                    <Coins size={13} aria-hidden="true" /> Cost
                  </span>
                  <p className="text-sm font-bold text-[#202124] mt-0.5 tabular-nums">
                    {offer.creditCost}{' '}
                    {offer.creditCost === 1 ? 'credit' : 'credits'}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[#5F6368] flex items-center gap-1">
                    <Calendar size={13} aria-hidden="true" /> Wallet
                  </span>
                  <p className="text-sm font-bold text-[#202124] mt-0.5 tabular-nums">
                    {activeBalance} cr · {activeBookingsCount}/
                    {MAX_ACTIVE_BOOKINGS}
                  </p>
                </div>
              </div>

              {/* Slot Picker */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-bold text-[#202124]">
                    Select an available date &amp; time slot
                  </label>
                  <span className="text-xs text-[#5F6368] tabular-nums">
                    Local system time
                  </span>
                </div>

                {groupedByDate.length === 0 ? (
                  <div className="p-5 rounded-xl border border-[#202124]/12 bg-[#FFF9F3] text-center text-sm text-[#5F6368]">
                    No upcoming time slots remain for this offer.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {groupedByDate.map(([dateLabel, slots]) => (
                      <div key={dateLabel}>
                        <p className="text-xs font-semibold text-[#5F6368] mb-2">
                          {dateLabel}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {slots.map((slot) => {
                            const isPast =
                              new Date(slot.startTime).getTime() <= Date.now();
                            const isOccupied = slot.isBooked;
                            const isSelected = selectedSlotId === slot.id;
                            const disabledLabel = isOccupied
                              ? 'Occupied'
                              : isPast
                              ? 'Past'
                              : null;

                            return (
                              <button
                                key={slot.id}
                                type="button"
                                onClick={() => {
                                  setSelectedSlotId(slot.id);
                                  setErrorMessage(null);
                                }}
                                className={`px-3.5 py-2.5 rounded-lg border text-left transition-colors flex items-center justify-between gap-2 ${
                                  isSelected
                                    ? 'border-[#202124] bg-[#FFE18A] text-[#202124]'
                                    : isOccupied || isPast
                                    ? 'border-[#202124]/10 bg-[#FDF1F5] text-[#5F6368] hover:border-[#202124]/30'
                                    : 'border-[#202124]/15 bg-[#FFFFFF] text-[#202124] hover:border-[#202124]/55 hover:bg-[#FFF9F3]'
                                }`}
                              >
                                <div>
                                  <span className="text-sm font-semibold tabular-nums block">
                                    {formatTime(slot.startTime)} –{' '}
                                    {formatTime(slot.endTime)}
                                  </span>
                                  <span className="text-xs text-[#5F6368]">
                                    {formatShortDate(slot.startTime)}
                                  </span>
                                </div>
                                {disabledLabel ? (
                                  <span className="text-xs font-bold text-[#202124]">
                                    {disabledLabel}
                                  </span>
                                ) : isSelected ? (
                                  <span className="text-xs font-bold text-[#202124]">
                                    Selected
                                  </span>
                                ) : null}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Validation / Error Alert */}
              {(errorMessage || isOwnOffer || !liveValidation.valid) && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-[#FDF1F5] border border-[#F5B9CC] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-[#202124]"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle
                      size={18}
                      className="shrink-0 mt-0.5 text-[#202124]"
                      aria-hidden="true"
                    />
                    <p className="font-semibold leading-snug">
                      {errorMessage || liveValidation.error}
                    </p>
                  </div>
                  {!isOwnOffer && activeBalance < offer.creditCost && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenBuyCredits();
                      }}
                      className="px-3.5 py-2 rounded-lg bg-[#FFE18A] border border-[#202124]/20 text-xs font-extrabold text-[#202124] hover:bg-[#ffd86b] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                    >
                      Buy Credits
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#202124]/12 bg-[#FFFFFF] flex items-center justify-end gap-3">
          {confirmedBooking ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-semibold text-[#202124] bg-[#FFF9F3] border border-[#202124]/15 rounded-lg hover:bg-[#FFE18A] transition-colors whitespace-nowrap"
              >
                Continue Exploring
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewMySessions();
                }}
                className="px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] bg-[#202124] rounded-lg hover:bg-[#33353a] transition-colors whitespace-nowrap"
              >
                View My Sessions
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-semibold text-[#202124] bg-[#FFF9F3] border border-[#202124]/15 rounded-lg hover:bg-[#FFE18A] transition-colors whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] bg-[#202124] rounded-lg hover:bg-[#33353a] transition-colors whitespace-nowrap"
              >
                Confirm Booking ({offer.creditCost}{' '}
                {offer.creditCost === 1 ? 'Credit' : 'Credits'})
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
