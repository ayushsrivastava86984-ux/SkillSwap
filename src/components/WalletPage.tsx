import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Coins,
  Download,
  Plus,
  RotateCcw,
  ShoppingBag,
  Wallet as WalletIcon,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  MAX_ACTIVE_BOOKINGS,
  getActiveBookingsCount,
  getMemberWallet,
} from '../services/skillswapService';
import {
  ActivePage,
  AppState,
  Member,
  TransactionType,
} from '../types/skillswap';
import { exportLedgerToCsv, formatDateTime } from '../utils/formatters';

interface WalletPageProps {
  state: AppState;
  activeMember: Member;
  onNavigate: (page: ActivePage) => void;
  onOpenBuyCredits: () => void;
}

export function WalletPage({
  state,
  activeMember,
  onNavigate,
  onOpenBuyCredits,
}: WalletPageProps) {
  const [typeFilter, setTypeFilter] = useState<TransactionType | 'All'>('All');

  const wallet = useMemo(
    () => getMemberWallet(state, activeMember.id),
    [state, activeMember.id]
  );

  const activeBookingsCount = useMemo(
    () => getActiveBookingsCount(state, activeMember.id),
    [state, activeMember.id]
  );

  const memberStats = useMemo(() => {
    const sessionsCompletedAsMentor = state.bookings.filter(
      (b) => b.mentorId === activeMember.id && b.status === 'Completed'
    ).length;
    const skillsLearned = state.bookings.filter(
      (b) => b.learnerId === activeMember.id && b.status === 'Completed'
    ).length;
    return { sessionsCompletedAsMentor, skillsLearned };
  }, [state.bookings, activeMember.id]);

  const filteredEntries = useMemo(() => {
    if (typeFilter === 'All') return wallet.entries;
    return wallet.entries.filter((entry) => entry.type === typeFilter);
  }, [wallet.entries, typeFilter]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5F6368] mb-1">
            Credit Wallet
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#202124] tracking-tight">
            {activeMember.name}&apos;s Time-Credit Ledger
          </h1>
          <p className="mt-1.5 text-sm font-semibold text-[#202124]">
            Teach skills to earn credits. Use credits to learn new skills.
          </p>
          <p className="mt-1 text-xs text-[#5F6368]">
            Every balance reconciles directly with your ledger, starting from{' '}
            {wallet.startingCredits} initial credits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenBuyCredits}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFE18A] border border-[#202124]/20 text-[#202124] text-xs font-extrabold hover:bg-[#ffd86b] transition-colors whitespace-nowrap"
          >
            <Plus size={14} aria-hidden="true" />
            Buy Credits
          </button>

          <button
            type="button"
            onClick={() => exportLedgerToCsv(activeMember.name, wallet.entries)}
            disabled={wallet.entries.length === 0}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
              wallet.entries.length === 0
                ? 'bg-[#FFFFFF] border-[#202124]/10 text-[#5F6368] cursor-not-allowed'
                : 'bg-[#FFFFFF] border-[#202124]/15 text-[#202124] hover:bg-[#FFF9F3]'
            }`}
          >
            <Download size={14} aria-hidden="true" />
            Download CSV
          </button>
        </div>
      </div>

      {/* Low-Balance Wallet State */}
      {wallet.balance <= 3 && (
        <div
          role="region"
          aria-label="Low wallet balance notice"
          className="rounded-2xl bg-[#FDF1F5] border border-[#F5B9CC] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-[#F5B9CC] border border-[#202124]/15 flex items-center justify-center text-[#202124] shrink-0">
              <AlertCircle size={18} aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-sm font-extrabold text-[#202124]">
                Low wallet balance ({wallet.balance}{' '}
                {wallet.balance === 1 ? 'credit' : 'credits'} remaining)
              </p>
              <p className="text-xs text-[#5F6368] mt-0.5">
                Teach a session in Mentor Desk or use Demo Buy Credits to top up
                before booking your next peer session.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenBuyCredits}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#202124] text-[#FFFFFF] text-xs font-bold hover:bg-[#33353a] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <ShoppingBag size={14} aria-hidden="true" />
            Buy Credits
          </button>
        </div>
      )}

      {/* Prominent Credit Balance Card + 4 Separate Pastel Stat Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl p-6 flex flex-col justify-between shadow-xs">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#5F6368]">
                Available Credits
              </p>
              <p className="mt-2 font-display text-4xl font-extrabold text-[#202124] tabular-nums">
                {wallet.balance}{' '}
                <span className="text-lg font-bold text-[#5F6368]">
                  {wallet.balance === 1 ? 'credit' : 'credits'}
                </span>
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-[#FFE18A] border border-[#202124]/15 flex items-center justify-center text-[#202124] shrink-0">
              <Coins size={22} aria-hidden="true" />
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#202124]/12 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#202124] tabular-nums">
              <span>Starting grant: {wallet.startingCredits} cr</span>
              <span>
                Active bookings: {activeBookingsCount}/{MAX_ACTIVE_BOOKINGS}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenBuyCredits}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#202124] text-[#FFFFFF] text-xs font-bold hover:bg-[#33353a] transition-colors"
            >
              <ShoppingBag size={14} aria-hidden="true" />
              Buy Credits (Demo)
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Yellow for Teaching Earnings */}
          <div className="bg-[#FFF9E8] border border-[#202124]/15 rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#202124]">
                Earned from Teaching
              </p>
              <span className="w-8 h-8 rounded-lg bg-[#FFE18A] border border-[#202124]/15 flex items-center justify-center text-[#202124]">
                <ArrowDownLeft size={15} aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-display text-3xl font-extrabold text-[#202124] tabular-nums">
              +{wallet.totalEarned}
            </p>
            <p className="mt-2 text-xs text-[#5F6368] tabular-nums">
              {memberStats.sessionsCompletedAsMentor} mentor{' '}
              {memberStats.sessionsCompletedAsMentor === 1
                ? 'session'
                : 'sessions'}{' '}
              completed
            </p>
          </div>

          {/* Warm White for Purchased Credits (kept separate from Earned from Teaching) */}
          <div className="bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#202124]">
                Purchased Credits (Demo)
              </p>
              <span className="w-8 h-8 rounded-lg bg-[#FFF9F3] border border-[#202124]/15 flex items-center justify-center text-[#202124]">
                <ShoppingBag size={15} aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-display text-3xl font-extrabold text-[#202124] tabular-nums">
              +{wallet.totalPurchased}
            </p>
            <p className="mt-2 text-xs text-[#5F6368]">
              Tracked separately from teaching earnings
            </p>
          </div>

          {/* Pink for Spending */}
          <div className="bg-[#FDF1F5] border border-[#202124]/15 rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#202124]">
                Spent on Learning
              </p>
              <span className="w-8 h-8 rounded-lg bg-[#F5B9CC] border border-[#202124]/15 flex items-center justify-center text-[#202124]">
                <ArrowUpRight size={15} aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-display text-3xl font-extrabold text-[#202124] tabular-nums">
              {wallet.totalSpent}
            </p>
            <p className="mt-2 text-xs text-[#5F6368] tabular-nums">
              {memberStats.skillsLearned}{' '}
              {memberStats.skillsLearned === 1 ? 'skill' : 'skills'} completed
            </p>
          </div>

          {/* Green for Refunds */}
          <div className="bg-[#F2F9F0] border border-[#202124]/15 rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#202124]">
                Total Refunds
              </p>
              <span className="w-8 h-8 rounded-lg bg-[#C8E5C2] border border-[#202124]/15 flex items-center justify-center text-[#202124]">
                <RotateCcw size={15} aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-display text-3xl font-extrabold text-[#202124] tabular-nums">
              +{wallet.totalRefunds}
            </p>
            <p className="mt-2 text-xs text-[#5F6368]">
              100% (2h+) · 50% (&lt;2h)
            </p>
          </div>
        </div>
      </div>

      {/* Ledger Section */}
      <section
        aria-label="Transaction history"
        className="bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl overflow-hidden shadow-xs"
      >
        <div className="px-5 py-4 border-b border-[#202124]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#202124]">
              Recent Transactions
            </h2>
            <p className="text-xs text-[#5F6368] mt-0.5 tabular-nums">
              {wallet.entries.length}{' '}
              {wallet.entries.length === 1 ? 'entry' : 'entries'} recorded
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Initial', 'PURCHASE', 'Booking', 'Refund', 'Earning'] as const).map((type) => {
              const active = typeFilter === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setTypeFilter(type)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#202124] text-[#FFFFFF]'
                      : 'bg-[#FFF9F3] border border-[#202124]/10 text-[#202124] hover:bg-[#FFE18A]'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="p-10 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#FFF9E8] text-[#202124] flex items-center justify-center mx-auto border border-[#202124]/15">
              <WalletIcon size={22} aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-base font-bold text-[#202124]">
              {wallet.entries.length === 0
                ? 'No transactions recorded yet'
                : `No ${typeFilter.toLowerCase()} transactions yet`}
            </h3>
            <p className="mt-1 text-sm text-[#5F6368] max-w-md mx-auto">
              {wallet.entries.length === 0
                ? `You currently have ${wallet.startingCredits} starting credits ready to book a peer session or earn more by mentoring.`
                : 'Try switching back to All transactions to inspect your full credit ledger.'}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              {wallet.entries.length === 0 ? (
                <button
                  type="button"
                  onClick={() => onNavigate('marketplace')}
                  className="px-4 py-2.5 rounded-lg bg-[#202124] text-[#FFFFFF] text-xs font-bold hover:bg-[#33353a] transition-colors"
                >
                  Explore Marketplace
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setTypeFilter('All')}
                  className="px-4 py-2.5 rounded-lg bg-[#FFE18A] border border-[#202124]/15 text-[#202124] text-xs font-bold hover:bg-[#ffd86b] transition-colors"
                >
                  Show All Transactions
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#202124]/12 bg-[#FFF9F3] text-xs font-bold text-[#5F6368]">
                    <th className="py-3 px-5">Transaction ID</th>
                    <th className="py-3 px-4">Date &amp; Time</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Booking ID</th>
                    <th className="py-3 px-4">Description</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-5 text-right">Updated Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#202124]/10 text-sm">
                  {filteredEntries.map((entry) => {
                    const isInitial = entry.type === 'Initial';
                    const isPurchase = entry.type === 'PURCHASE';
                    const isBooking = entry.type === 'Booking';
                    const isRefund = entry.type === 'Refund';
                    const isEarning = entry.type === 'Earning';

                    return (
                      <tr
                        key={entry.id}
                        className="hover:bg-[#FFF9F3]/70 transition-colors"
                      >
                        <td className="py-3.5 px-5 font-mono text-xs font-semibold text-[#202124] tabular-nums whitespace-nowrap">
                          {entry.id}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#5F6368] tabular-nums whitespace-nowrap">
                          {formatDateTime(entry.createdAt)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#202124]/15 text-xs font-bold text-[#202124] ${
                              isInitial
                                ? 'bg-[#FFF9F3]'
                                : isPurchase
                                ? 'bg-[#FFFFFF]'
                                : isBooking
                                ? 'bg-[#F5B9CC]'
                                : isRefund
                                ? 'bg-[#C8E5C2]'
                                : 'bg-[#FFE18A]'
                            }`}
                          >
                            {isInitial && (
                              <Coins size={12} aria-hidden="true" />
                            )}
                            {isPurchase && (
                              <ShoppingBag size={12} aria-hidden="true" />
                            )}
                            {isBooking && (
                              <ArrowUpRight size={12} aria-hidden="true" />
                            )}
                            {isRefund && (
                              <RotateCcw size={12} aria-hidden="true" />
                            )}
                            {isEarning && (
                              <ArrowDownLeft size={12} aria-hidden="true" />
                            )}
                            {entry.type}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#202124] font-semibold whitespace-nowrap">
                          {entry.bookingId}
                        </td>
                        <td className="py-3.5 px-4 text-sm text-[#202124] max-w-xs">
                          <p>{entry.description}</p>
                          {isPurchase && entry.packageName && (
                            <p className="text-[11px] text-[#5F6368] mt-0.5 tabular-nums">
                              Package: {entry.packageName} · Simulated: ₹
                              {entry.amountPaidInr} · Status:{' '}
                              {entry.transactionStatus ?? 'Completed'}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums whitespace-nowrap text-[#202124]">
                          {entry.amount > 0 ? `+${entry.amount}` : entry.amount}
                        </td>
                        <td className="py-3.5 px-5 text-right font-mono font-bold text-[#202124] tabular-nums whitespace-nowrap">
                          {entry.balanceAfter} cr
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-[#202124]/10">
              {filteredEntries.map((entry) => {
                const isInitial = entry.type === 'Initial';
                const isPurchase = entry.type === 'PURCHASE';
                const isBooking = entry.type === 'Booking';
                const isRefund = entry.type === 'Refund';

                return (
                  <div key={entry.id} className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#202124]/15 text-xs font-bold text-[#202124] ${
                          isInitial
                            ? 'bg-[#FFF9F3]'
                            : isPurchase
                            ? 'bg-[#FFFFFF]'
                            : isBooking
                            ? 'bg-[#F5B9CC]'
                            : isRefund
                            ? 'bg-[#C8E5C2]'
                            : 'bg-[#FFE18A]'
                        }`}
                      >
                        {entry.type}
                      </span>
                      <span className="font-mono text-sm font-bold tabular-nums text-[#202124]">
                        {entry.amount > 0 ? `+${entry.amount}` : entry.amount} cr
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#202124]">
                      {entry.description}
                    </p>
                    {isPurchase && entry.packageName && (
                      <p className="text-xs text-[#5F6368] tabular-nums">
                        {entry.packageName} · ₹{entry.amountPaidInr} (Demo) ·{' '}
                        {entry.transactionStatus ?? 'Completed'}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5F6368] tabular-nums">
                      <span>
                        {entry.id} · {entry.bookingId}
                      </span>
                      <span>Balance: {entry.balanceAfter} cr</span>
                    </div>
                    <p className="text-xs text-[#5F6368] tabular-nums">
                      {formatDateTime(entry.createdAt)}
                    </p>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
