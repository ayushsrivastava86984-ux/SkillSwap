import { RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookingModal } from './components/BookingModal';
import { BuyCreditsModal } from './components/BuyCreditsModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { LandingPage, STUDENT_ROLL_NUMBER } from './components/LandingPage';
import { MarketplacePage } from './components/MarketplacePage';
import { MentorDeskPage } from './components/MentorDeskPage';
import { MySessionsPage } from './components/MySessionsPage';
import { Navbar } from './components/Navbar';
import { SignInPage } from './components/SignInPage';
import { SignUpPage } from './components/SignUpPage';
import { ToastContainer } from './components/ToastContainer';
import { WalletPage } from './components/WalletPage';
import {
  authenticateDemoMember,
  bookSession,
  cancelSession,
  completeSession,
  createSkillOffer,
  enterAsDemoMember,
  getActiveBookingsCount,
  getMemberWallet,
  loadState,
  logoutDemoMember,
  purchaseCreditsDemo,
  rateSession,
  registerDemoMember,
  resetDemoData,
  saveState,
} from './services/skillswapService';
import {
  ActivePage,
  AppState,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  ToastMessage,
} from './types/skillswap';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [marketplaceCategory, setMarketplaceCategory] = useState<
    SkillCategory | 'All'
  >('All');
  const [marketplaceKey, setMarketplaceKey] = useState(0);

  const [bookingOfferId, setBookingOfferId] = useState<string | null>(null);
  const [showBuyCreditsModal, setShowBuyCreditsModal] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (kind: ToastMessage['kind'], title: string, detail?: string) => {
      const id = `toast-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      setToasts((prev) => [...prev, { id, kind, title, detail }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const activeMember = useMemo(() => {
    return (
      state.members.find((m) => m.id === state.activeMemberId) ??
      state.members[0]
    );
  }, [state.members, state.activeMemberId]);

  const signedInMember = useMemo(() => {
    if (!state.signedInMemberId) return null;
    return state.members.find((m) => m.id === state.signedInMemberId) ?? null;
  }, [state.members, state.signedInMemberId]);

  const activeWallet = useMemo(
    () => getMemberWallet(state, activeMember.id),
    [state, activeMember.id]
  );

  const activeBookingsCount = useMemo(
    () => getActiveBookingsCount(state, activeMember.id),
    [state, activeMember.id]
  );

  const getMemberBalance = useCallback(
    (memberId: string) => getMemberWallet(state, memberId).balance,
    [state]
  );

  const bookingOffer = useMemo(
    () => state.offers.find((o) => o.id === bookingOfferId) ?? null,
    [state.offers, bookingOfferId]
  );

  const handleNavigate = (page: ActivePage) => {
    if (page === 'marketplace') {
      setMarketplaceCategory('All');
      setMarketplaceKey((k) => k + 1);
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategoryFromLanding = (category: SkillCategory) => {
    setMarketplaceCategory(category);
    setMarketplaceKey((k) => k + 1);
    setActivePage('marketplace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignIn = (payload: {
    email: string;
    password: string;
    rememberMe: boolean;
  }) => {
    const result = authenticateDemoMember(state, {
      email: payload.email,
      password: payload.password,
    });
    if (!result.ok) {
      pushToast('error', 'Sign In failed', result.error);
      return { ok: false, error: result.error };
    }
    setState(result.state);
    if (result.data) {
      const bal = getMemberWallet(result.state, result.data.id).balance;
      pushToast(
        'success',
        `Welcome back, ${result.data.name}!`,
        `Signed in (${bal} credits available).`
      );
    }
    handleNavigate('marketplace');
    return { ok: true };
  };

  const handleSignUp = (payload: {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
    learningInterests: SkillCategory[];
    teachingSkills: SkillCategory[];
  }) => {
    const result = registerDemoMember(state, payload);
    if (!result.ok) {
      pushToast('error', 'Registration failed', result.error);
      return { ok: false, error: result.error };
    }
    setState(result.state);
    if (result.data) {
      pushToast(
        'success',
        `Welcome to SkillSwap, ${result.data.name}!`,
        'Your demo profile has been created with 10 starting credits.'
      );
    }
    handleNavigate('marketplace');
    return { ok: true };
  };

  const handleLogout = () => {
    const next = logoutDemoMember(state);
    setState(next);
    pushToast(
      'info',
      'Signed out',
      'You are now browsing in Guest mode. All five modules remain available.'
    );
  };

  const handleContinueAsGuest = () => {
    pushToast(
      'info',
      'Continuing as Guest',
      `Browsing with ${activeMember.name} across all SkillSwap modules.`
    );
    handleNavigate('marketplace');
  };

  const handleEnterDemoAccount = (memberId: string) => {
    const result = enterAsDemoMember(state, memberId);
    if (!result.ok || !result.data) {
      pushToast('error', 'Demo switch failed', result.error);
      return;
    }
    setState(result.state);
    const bal = getMemberWallet(result.state, result.data.id).balance;
    pushToast(
      'success',
      `Opened SkillSwap as ${result.data.name}`,
      `Available balance: ${bal} ${bal === 1 ? 'credit' : 'credits'}.`
    );
    handleNavigate('marketplace');
  };

  const handleOpenBookingModal = (offer: SkillOffer) => {
    setBookingOfferId(offer.id);
  };

  const handleConfirmBooking = (offerId: string, slotId: string) => {
    const result = bookSession(state, {
      learnerId: activeMember.id,
      offerId,
      slotId,
    });
    if (!result.ok) {
      pushToast('error', 'Booking blocked', result.error);
      return { ok: false, error: result.error };
    }
    setState(result.state);
    if (result.data) {
      pushToast(
        'success',
        `Booked ${result.data.skillTitle}`,
        `Booking ID ${result.data.bookingCode} · ${result.data.creditCost} credit(s) deducted.`
      );
    }
    return { ok: true, booking: result.data };
  };

  const handleCancelBooking = (bookingId: string) => {
    const result = cancelSession(state, {
      memberId: activeMember.id,
      bookingId,
    });
    if (!result.ok) {
      pushToast('error', 'Cancellation blocked', result.error);
      return;
    }
    setState(result.state);
    if (result.data) {
      pushToast(
        'success',
        `Session ${result.data.booking.bookingCode} cancelled`,
        `Refunded ${result.data.refundAmount} ${
          result.data.refundAmount === 1 ? 'credit' : 'credits'
        } (${
          result.data.isFullRefund ? '100% refund' : '50% rounded down'
        }).`
      );
    }
  };

  const handleCompleteBooking = (bookingId: string) => {
    const result = completeSession(state, {
      memberId: activeMember.id,
      bookingId,
    });
    if (!result.ok) {
      pushToast('error', 'Cannot complete session yet', result.error);
      return;
    }
    setState(result.state);
    if (result.data) {
      pushToast(
        'success',
        `Session ${result.data.bookingCode} completed`,
        `+${result.data.creditCost} ${
          result.data.creditCost === 1 ? 'credit' : 'credits'
        } credited to your wallet.`
      );
    }
  };

  const handleRateBooking = (
    bookingId: string,
    stars: number,
    comment: string
  ) => {
    const result = rateSession(state, {
      memberId: activeMember.id,
      bookingId,
      stars,
      comment,
    });
    if (!result.ok) {
      pushToast('error', 'Rating blocked', result.error);
      return;
    }
    setState(result.state);
    pushToast(
      'success',
      'Rating submitted',
      `You rated ${result.data?.skillTitle ?? 'this session'} ${stars}/5 stars.`
    );
  };

  const handleCreateOffer = (payload: {
    title: string;
    description: string;
    category: SkillCategory | '';
    level: SkillLevel | '';
    duration: number;
    creditCost: number;
    slotStartIsos: string[];
  }) => {
    const result = createSkillOffer(state, {
      mentorId: activeMember.id,
      ...payload,
    });
    if (!result.ok) {
      pushToast('error', 'Invalid skill offer', result.error);
      return { ok: false, error: result.error };
    }
    setState(result.state);
    pushToast(
      'success',
      `Published "${result.data?.title}"`,
      `${result.data?.slots.length ?? 0} future slot(s) added to the Marketplace.`
    );
    return { ok: true };
  };

  const handleConfirmDemoPurchase = (payload: {
    packageId: string;
    purchaseAttemptId: string;
    outcome: 'success' | 'failed' | 'cancelled';
  }) => {
    const result = purchaseCreditsDemo(state, {
      memberId: activeMember.id,
      packageId: payload.packageId,
      purchaseAttemptId: payload.purchaseAttemptId,
      outcome: payload.outcome,
    });
    if (!result.ok) {
      pushToast('error', 'Demo purchase did not complete', result.error);
      return { ok: false, error: result.error };
    }
    setState(result.state);
    if (result.data) {
      pushToast(
        'success',
        `+${result.data.creditsPurchased} credits added (Demo)`,
        `${result.data.packageName} · Transaction ${result.data.id} recorded.`
      );
    }
    return { ok: true, entry: result.data };
  };

  const handleConfirmResetDemo = () => {
    const fresh = resetDemoData();
    setState(fresh);
    setShowResetConfirm(false);
    setShowBuyCreditsModal(false);
    setBookingOfferId(null);
    pushToast(
      'info',
      'Demo data restored',
      'All 5 members, initial skill offers, slots, and 10-credit starting ledgers have been reset.'
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9F3] text-[#202124]">
      <Navbar activePage={activePage} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activePage === 'home' && (
          <LandingPage
            offers={state.offers}
            members={state.members}
            activeMember={activeMember}
            onNavigate={handleNavigate}
            onSelectCategory={handleSelectCategoryFromLanding}
            onBookOffer={handleOpenBookingModal}
            onRequestResetDemo={() => setShowResetConfirm(true)}
          />
        )}

        {activePage === 'marketplace' && (
          <MarketplacePage
            key={marketplaceKey}
            state={state}
            activeMember={activeMember}
            initialCategory={marketplaceCategory}
            onBookOffer={handleOpenBookingModal}
          />
        )}

        {activePage === 'wallet' && (
          <WalletPage
            state={state}
            activeMember={activeMember}
            onNavigate={handleNavigate}
            onOpenBuyCredits={() => setShowBuyCreditsModal(true)}
          />
        )}

        {activePage === 'sessions' && (
          <MySessionsPage
            state={state}
            activeMember={activeMember}
            onCancelBooking={handleCancelBooking}
            onRateBooking={handleRateBooking}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'mentor' && (
          <MentorDeskPage
            state={state}
            activeMember={activeMember}
            onCompleteBooking={handleCompleteBooking}
            onCreateOffer={handleCreateOffer}
          />
        )}

        {activePage === 'signin' && (
          <SignInPage
            demoMembers={state.members}
            signedInMember={signedInMember}
            getMemberBalance={getMemberBalance}
            onSignIn={handleSignIn}
            onSelectDemoAccount={handleEnterDemoAccount}
            onGoToSignUp={() => handleNavigate('signup')}
            onContinueAsGuest={handleContinueAsGuest}
            onLogout={handleLogout}
          />
        )}

        {activePage === 'signup' && (
          <SignUpPage
            demoMembers={state.members}
            getMemberBalance={getMemberBalance}
            onSignUp={handleSignUp}
            onSelectDemoAccount={handleEnterDemoAccount}
            onGoToSignIn={() => handleNavigate('signin')}
            onContinueAsGuest={handleContinueAsGuest}
          />
        )}
      </main>

      {activePage !== 'home' &&
        activePage !== 'signin' &&
        activePage !== 'signup' && (
          <footer className="bg-[#FFFFFF] border-t border-[#202124]/12 mt-12">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#5F6368]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-display font-bold text-[#202124]">
                  SkillSwap
                </span>
                <span aria-hidden="true">·</span>
                <span>Roll No: {STUDENT_ROLL_NUMBER}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#202124]/15 bg-[#FFF9F3] font-bold text-[#202124] hover:bg-[#FFE18A] transition-colors self-start sm:self-auto"
              >
                <RefreshCw size={12} aria-hidden="true" />
                Reset Demo Data
              </button>
            </div>
          </footer>
        )}

      <BookingModal
        open={bookingOffer !== null}
        offer={bookingOffer}
        state={state}
        activeMember={activeMember}
        activeBalance={activeWallet.balance}
        activeBookingsCount={activeBookingsCount}
        onClose={() => setBookingOfferId(null)}
        onConfirmBooking={handleConfirmBooking}
        onViewMySessions={() => handleNavigate('sessions')}
        onOpenBuyCredits={() => setShowBuyCreditsModal(true)}
      />

      <BuyCreditsModal
        open={showBuyCreditsModal}
        activeMember={activeMember}
        activeBalance={activeWallet.balance}
        onClose={() => setShowBuyCreditsModal(false)}
        onConfirmDemoPurchase={handleConfirmDemoPurchase}
        onViewWallet={() => handleNavigate('wallet')}
      />

      <ConfirmDialog
        open={showResetConfirm}
        title="Reset all demo data?"
        description="This restores the 5 demo members with 10 starting credits each, the initial skill offers, original sample slots, and initial ledger entries."
        confirmLabel="Reset Demo Data"
        cancelLabel="Cancel"
        tone="warning"
        onCancel={() => setShowResetConfirm(false)}
        onConfirm={handleConfirmResetDemo}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
