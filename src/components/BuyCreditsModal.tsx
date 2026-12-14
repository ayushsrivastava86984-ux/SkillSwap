import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Coins,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CREDIT_PACKAGES } from '../services/skillswapService';
import { CreditPackage, LedgerEntry, Member } from '../types/skillswap';
import { formatDateTime } from '../utils/formatters';

interface BuyCreditsModalProps {
  open: boolean;
  activeMember: Member;
  activeBalance: number;
  onClose: () => void;
  onConfirmDemoPurchase: (payload: {
    packageId: string;
    purchaseAttemptId: string;
    outcome: 'success' | 'failed' | 'cancelled';
  }) => { ok: boolean; error?: string; entry?: LedgerEntry };
  onViewWallet: () => void;
}

type ModalStep = 'select' | 'confirm' | 'success';

const PACKAGE_BG: Record<string, string> = {
  starter: '#FFF9F3',
  popular: '#FFF9E8',
  'value-pack': '#FDF1F5',
  'pro-pack': '#F2F9F0',
};

function createPurchaseAttemptId(): string {
  return `ATT-${Date.now()}-${Math.floor(10000 + Math.random() * 90000)}`;
}

export function BuyCreditsModal({
  open,
  activeMember,
  activeBalance,
  onClose,
  onConfirmDemoPurchase,
  onViewWallet,
}: BuyCreditsModalProps) {
  const [step, setStep] = useState<ModalStep>('select');
  const [selectedPackage, setSelectedPackage] = useState<CreditPackage>(
    CREDIT_PACKAGES[1]
  );
  const [purchaseAttemptId, setPurchaseAttemptId] = useState<string>(() =>
    createPurchaseAttemptId()
  );
  const [attemptConsumed, setAttemptConsumed] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [completedEntry, setCompletedEntry] = useState<LedgerEntry | null>(null);

  useEffect(() => {
    if (open) {
      setStep('select');
      setSelectedPackage(CREDIT_PACKAGES[1]);
      setPurchaseAttemptId(createPurchaseAttemptId());
      setAttemptConsumed(false);
      setStatusMessage(null);
      setCompletedEntry(null);
    }
  }, [open]);

  if (!open) return null;

  const handleContinueToConfirm = () => {
    setPurchaseAttemptId(createPurchaseAttemptId());
    setAttemptConsumed(false);
    setStatusMessage(null);
    setStep('confirm');
  };

  const handleExecuteDemoOutcome = (
    outcome: 'success' | 'failed' | 'cancelled'
  ) => {
    setStatusMessage(null);

    if (outcome === 'cancelled') {
      const res = onConfirmDemoPurchase({
        packageId: selectedPackage.id,
        purchaseAttemptId,
        outcome: 'cancelled',
      });
      setStatusMessage(
        res.error ?? 'Demo purchase was cancelled. No credits were added.'
      );
      return;
    }

    if (outcome === 'failed') {
      const res = onConfirmDemoPurchase({
        packageId: selectedPackage.id,
        purchaseAttemptId,
        outcome: 'failed',
      });
      setStatusMessage(
        res.error ?? 'Simulated demo payment failed. No credits were added.'
      );
      return;
    }

    if (attemptConsumed) {
      setStatusMessage(
        'This demo purchase has already been processed. Duplicate credit additions are blocked.'
      );
      return;
    }

    setAttemptConsumed(true);
    const result = onConfirmDemoPurchase({
      packageId: selectedPackage.id,
      purchaseAttemptId,
      outcome: 'success',
    });

    if (!result.ok || !result.entry) {
      setAttemptConsumed(false);
      setStatusMessage(result.error ?? 'Could not complete demo purchase.');
      return;
    }

    setCompletedEntry(result.entry);
    setStep('success');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#202124]/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="buy-credits-modal-title"
    >
      <div className="w-full max-w-2xl bg-[#FFFFFF] rounded-2xl border border-[#202124]/15 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header with Mandatory Demo Purchase Safety Notice */}
        <div className="px-6 py-4 border-b border-[#202124]/12 bg-[#FFE18A] flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#202124]">
              Demo Purchase – No Real Payment
            </p>
            <h2
              id="buy-credits-modal-title"
              className="font-display text-lg sm:text-xl font-extrabold text-[#202124]"
            >
              {step === 'select'
                ? 'Buy Time Credits'
                : step === 'confirm'
                ? 'Order Confirmation (Demo)'
                : 'Demo Purchase Successful'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#202124] hover:bg-[#FFFFFF]/70 transition-colors"
            aria-label="Close Buy Credits modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 bg-[#FFF9F3]">
          {/* Persistent Safety Notice */}
          <div className="p-3.5 rounded-xl bg-[#FFFFFF] border border-[#202124]/15 flex items-start gap-2.5 text-xs text-[#202124]">
            <ShieldCheck
              size={16}
              className="shrink-0 mt-0.5 text-[#202124]"
              aria-hidden="true"
            />
            <p className="leading-relaxed">
              <strong className="font-bold">
                Demo Purchase – No Real Payment:
              </strong>{' '}
              This prototype simulates credit top-ups for{' '}
              <strong>{activeMember.name}</strong> (current balance:{' '}
              <span className="font-bold tabular-nums">{activeBalance} cr</span>
              ). No real card numbers, UPI PINs, or banking credentials are
              collected or charged.
            </p>
          </div>

          {/* STEP 1: SELECT PACKAGE */}
          {step === 'select' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {CREDIT_PACKAGES.map((pkg) => {
                  const isSelected = selectedPackage.id === pkg.id;
                  const cardBg = PACKAGE_BG[pkg.id] ?? '#FFFFFF';

                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedPackage(pkg)}
                      style={{ backgroundColor: cardBg }}
                      className={`relative text-left rounded-2xl p-5 border transition-all flex flex-col justify-between gap-3 ${
                        isSelected
                          ? 'border-2 border-[#202124] shadow-sm -translate-y-0.5'
                          : 'border-[#202124]/15 hover:border-[#202124]/55'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-display text-lg font-extrabold text-[#202124]">
                              {pkg.name}
                            </h3>
                            {pkg.isPopular && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFE18A] border border-[#202124]/20 text-[11px] font-extrabold text-[#202124]">
                                <Sparkles size={11} aria-hidden="true" />
                                Popular
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-[#5F6368]">
                            {pkg.tagline}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#202124]/12 flex items-baseline justify-between gap-2">
                        <span className="font-display text-2xl font-extrabold text-[#202124] tabular-nums">
                          {pkg.credits}{' '}
                          <span className="text-xs font-bold text-[#5F6368]">
                            credits
                          </span>
                        </span>
                        <span className="font-mono text-base font-extrabold text-[#202124] tabular-nums">
                          ₹{pkg.priceInr}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: ORDER CONFIRMATION */}
          {step === 'confirm' && (
            <div className="space-y-4">
              <div className="bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-[#202124]/12 bg-[#FFF9E8] flex items-center justify-between gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#202124]">
                    Order Summary
                  </span>
                  {selectedPackage.isPopular && (
                    <span className="px-2 py-0.5 rounded-md bg-[#202124] text-[#FFFFFF] text-[11px] font-bold">
                      Popular Package
                    </span>
                  )}
                </div>

                <div className="divide-y divide-[#202124]/10 text-sm">
                  <div className="px-5 py-3 flex items-center justify-between gap-4">
                    <span className="text-[#5F6368]">Member Account</span>
                    <span className="font-bold text-[#202124]">
                      {activeMember.name} ({activeMember.initials})
                    </span>
                  </div>
                  <div className="px-5 py-3 flex items-center justify-between gap-4">
                    <span className="text-[#5F6368]">Selected Package</span>
                    <span className="font-bold text-[#202124]">
                      {selectedPackage.name}
                    </span>
                  </div>
                  <div className="px-5 py-3 flex items-center justify-between gap-4">
                    <span className="text-[#5F6368]">Credits Purchased</span>
                    <span className="font-extrabold text-[#202124] tabular-nums">
                      +{selectedPackage.credits} credits
                    </span>
                  </div>
                  <div className="px-5 py-3 flex items-center justify-between gap-4">
                    <span className="text-[#5F6368]">
                      Simulated Amount (Demo)
                    </span>
                    <span className="font-mono font-extrabold text-[#202124] tabular-nums">
                      ₹{selectedPackage.priceInr}
                    </span>
                  </div>
                  <div className="px-5 py-3 flex items-center justify-between gap-4 bg-[#F2F9F0]">
                    <span className="font-semibold text-[#202124]">
                      Wallet Balance After Confirmation
                    </span>
                    <span className="font-mono font-extrabold text-[#202124] tabular-nums">
                      {activeBalance} cr →{' '}
                      {activeBalance + selectedPackage.credits} cr
                    </span>
                  </div>
                </div>
              </div>

              {statusMessage && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-[#FDF1F5] border border-[#F5B9CC] flex items-start gap-2.5 text-xs font-semibold text-[#202124]"
                >
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{statusMessage}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleExecuteDemoOutcome('failed')}
                  className="px-3.5 py-2 rounded-lg bg-[#FDF1F5] border border-[#F5B9CC] text-xs font-bold text-[#202124] hover:bg-[#F5B9CC] transition-colors"
                >
                  Simulate Failed Payment
                </button>
                <button
                  type="button"
                  onClick={() => handleExecuteDemoOutcome('cancelled')}
                  className="px-3.5 py-2 rounded-lg bg-[#FFFFFF] border border-[#202124]/15 text-xs font-bold text-[#5F6368] hover:text-[#202124] transition-colors"
                >
                  Simulate Cancelled Order
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PURCHASE SUCCESS */}
          {step === 'success' && completedEntry && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-[#C8E5C2] border border-[#202124]/15 flex items-start gap-3.5">
                <CheckCircle2
                  size={24}
                  className="text-[#202124] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-display text-base font-extrabold text-[#202124]">
                    +{completedEntry.creditsPurchased} credits added to{' '}
                    {activeMember.name}&apos;s wallet!
                  </p>
                  <p className="text-xs sm:text-sm text-[#202124]/85 mt-1">
                    Demo purchase recorded in your wallet ledger under
                    transaction{' '}
                    <span className="font-mono font-bold">
                      {completedEntry.id}
                    </span>
                    .
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#202124]/15 divide-y divide-[#202124]/10 text-sm bg-[#FFFFFF]">
                <div className="px-5 py-3 flex items-center justify-between gap-4">
                  <span className="text-[#5F6368]">Transaction ID</span>
                  <span className="font-mono font-bold text-[#202124]">
                    {completedEntry.id}
                  </span>
                </div>
                <div className="px-5 py-3 flex items-center justify-between gap-4">
                  <span className="text-[#5F6368]">Package</span>
                  <span className="font-bold text-[#202124]">
                    {completedEntry.packageName}
                  </span>
                </div>
                <div className="px-5 py-3 flex items-center justify-between gap-4">
                  <span className="text-[#5F6368]">Credits Purchased</span>
                  <span className="font-extrabold text-[#202124] tabular-nums">
                    +{completedEntry.creditsPurchased} credits
                  </span>
                </div>
                <div className="px-5 py-3 flex items-center justify-between gap-4">
                  <span className="text-[#5F6368]">Simulated Amount Paid</span>
                  <span className="font-mono font-bold text-[#202124] tabular-nums">
                    ₹{completedEntry.amountPaidInr} (Demo)
                  </span>
                </div>
                <div className="px-5 py-3 flex items-center justify-between gap-4">
                  <span className="text-[#5F6368]">Purchase Date</span>
                  <span className="text-xs font-semibold text-[#202124] tabular-nums">
                    {formatDateTime(completedEntry.createdAt)}
                  </span>
                </div>
                <div className="px-5 py-3 flex items-center justify-between gap-4">
                  <span className="text-[#5F6368]">Transaction Status</span>
                  <span className="px-2 py-0.5 rounded bg-[#C8E5C2] border border-[#202124]/15 text-xs font-bold text-[#202124]">
                    {completedEntry.transactionStatus}
                  </span>
                </div>
                <div className="px-5 py-3 flex items-center justify-between gap-4 bg-[#FFF9E8]">
                  <span className="font-bold text-[#202124]">
                    Updated Wallet Balance
                  </span>
                  <span className="font-mono font-extrabold text-[#202124] tabular-nums">
                    {completedEntry.balanceAfter} cr
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#202124]/12 bg-[#FFFFFF] flex items-center justify-between gap-3">
          {step === 'select' && (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-lg bg-[#FFF9F3] border border-[#202124]/15 text-xs font-bold text-[#202124] hover:bg-[#FFE18A] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleContinueToConfirm}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#202124] text-[#FFFFFF] text-xs font-bold hover:bg-[#33353a] transition-colors"
              >
                <Coins size={15} aria-hidden="true" />
                Review {selectedPackage.name} ({selectedPackage.credits} cr · ₹
                {selectedPackage.priceInr})
              </button>
            </>
          )}

          {step === 'confirm' && (
            <>
              <button
                type="button"
                onClick={() => {
                  setStatusMessage(null);
                  setStep('select');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#FFF9F3] border border-[#202124]/15 text-xs font-bold text-[#202124] hover:bg-[#FFE18A] transition-colors"
              >
                <ArrowLeft size={14} aria-hidden="true" />
                Change Package
              </button>
              <button
                type="button"
                disabled={attemptConsumed}
                onClick={() => handleExecuteDemoOutcome('success')}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                  attemptConsumed
                    ? 'bg-[#5F6368] text-[#FFFFFF] cursor-not-allowed'
                    : 'bg-[#202124] text-[#FFFFFF] hover:bg-[#33353a]'
                }`}
              >
                Confirm Demo Purchase (+{selectedPackage.credits} Credits)
              </button>
            </>
          )}

          {step === 'success' && (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-lg bg-[#FFF9F3] border border-[#202124]/15 text-xs font-bold text-[#202124] hover:bg-[#FFE18A] transition-colors"
              >
                Done
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewWallet();
                }}
                className="px-5 py-2.5 rounded-xl bg-[#202124] text-[#FFFFFF] text-xs font-bold hover:bg-[#33353a] transition-colors"
              >
                View Wallet Ledger
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
