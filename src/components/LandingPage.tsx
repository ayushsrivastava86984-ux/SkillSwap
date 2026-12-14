import {
  ArrowRight,
  Award,
  Coins,
  Layers,
  RefreshCw,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import {
  SKILL_CATEGORIES,
  getOfferAvailableSlotCount,
} from '../services/skillswapService';
import {
  ActivePage,
  Member,
  SkillCategory,
  SkillOffer,
} from '../types/skillswap';
import { CATEGORY_STYLE, CategoryIllustration } from './CategoryArtwork';
import { SkillSwapLogo } from './SkillSwapLogo';

export const STUDENT_NAME = 'Ayush Srivastava';
export const STUDENT_ROLL_NUMBER = '2601070053';

const HERO_ILLUSTRATION_PATH =
  '/src/assets/images/hero_playful_pastel_1797238820003.jpg';

interface LandingPageProps {
  offers: SkillOffer[];
  members: Member[];
  activeMember: Member;
  onNavigate: (page: ActivePage) => void;
  onSelectCategory: (category: SkillCategory) => void;
  onBookOffer: (offer: SkillOffer) => void;
  onRequestResetDemo: () => void;
}

export function LandingPage({
  offers,
  members,
  activeMember,
  onNavigate,
  onSelectCategory,
  onBookOffer,
  onRequestResetDemo,
}: LandingPageProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const featuredOffers = offers.slice(0, 4);

  const getMentorName = (mentorId: string) =>
    members.find((m) => m.id === mentorId)?.name ?? 'Peer Mentor';

  return (
    <div className="bg-[#FFF9F3] text-[#202124] page-enter">
      {/* Editorial Hero with Playful Pink, Yellow & Green Background Shapes */}
      <section className="relative overflow-hidden bg-[#FFFFFF] border-b border-[#202124]/12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#FFE18A]/55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 -left-20 w-56 h-56 rounded-full bg-[#F5B9CC]/40"
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-12 lg:pt-8 lg:pb-16">
          {/* Student Details (visible above the fold) */}
          <div className="mb-6 sm:mb-8 inline-flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl bg-[#FFF9E8] border border-[#202124]/20 px-4 py-2.5 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#5F6368]">Student Name:</span>
              <span className="font-bold text-[#202124] bg-[#FFFFFF] border border-[#202124]/15 px-2.5 py-0.5 rounded-md">
                {STUDENT_NAME}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#5F6368]">
                Student Roll Number:
              </span>
              <span className="font-mono font-extrabold text-[#202124] bg-[#FFFFFF] border border-[#202124]/15 px-2.5 py-0.5 rounded-md tabular-nums">
                {STUDENT_ROLL_NUMBER}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-bold uppercase tracking-widest text-[#5F6368] mb-3">
                Peer Skill Exchange · Time-Credit Campus Platform
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-extrabold text-[#202124] leading-[1.06] tracking-tight text-balance">
                Teach one hour.
                <br />
                Learn one hour.
              </h1>

              <p className="mt-3 inline-block self-start font-display text-xl sm:text-2xl font-bold text-[#202124] bg-[#FFE18A] px-3 py-1 rounded-lg border border-[#202124]/15">
                Keep every credit honest.
              </p>

              <p className="mt-5 text-base sm:text-lg text-[#5F6368] leading-relaxed max-w-xl">
                Share skills you already know, learn new craft directly from
                classmates, and track every hour transparently through an
                honest time-credit ledger.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('marketplace')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#202124] text-[#FFFFFF] text-sm font-bold hover:bg-[#33353a] transition-colors shadow-sm whitespace-nowrap shrink-0"
                >
                  Explore Marketplace
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center px-5 py-3.5 rounded-xl bg-[#FFE18A] border border-[#202124]/15 text-[#202124] text-sm font-bold hover:bg-[#ffd86b] transition-colors whitespace-nowrap shrink-0"
                >
                  How It Works
                </a>
              </div>
            </div>

            {/* Right Framed Student Illustration with Geometric Pastel Accents */}
            <div className="lg:col-span-6 relative">
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -top-4 -left-4 w-24 h-24 rounded-2xl bg-[#F5B9CC] border border-[#202124]/15"
              />
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -bottom-4 -right-4 w-28 h-24 rounded-2xl bg-[#C8E5C2] border border-[#202124]/15"
              />

              <div className="relative rounded-2xl bg-[#FFF9F3] border border-[#202124]/15 p-3 sm:p-4 shadow-sm">
                {!heroImgFailed ? (
                  <img
                    src={HERO_ILLUSTRATION_PATH}
                    alt="Two students collaborating with laptops, notebooks, and warm pastel geometric accents"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full min-h-[260px] lg:min-h-[370px] object-cover rounded-xl border border-[#202124]/10"
                  />
                ) : (
                  <div className="w-full h-full min-h-[280px] rounded-xl bg-[#FFF9F3] flex items-center justify-center p-6">
                    <svg
                      viewBox="0 0 480 340"
                      className="w-full max-w-md h-auto"
                      aria-label="Two students learning together with laptops"
                    >
                      <rect width="480" height="340" rx="14" fill="#FFF9F3" />
                      <circle cx="110" cy="95" r="52" fill="#F5B9CC" />
                      <circle cx="370" cy="90" r="46" fill="#FFE18A" />
                      <rect x="65" y="218" width="350" height="16" rx="8" fill="#202124" />
                      <circle cx="165" cy="122" r="24" fill="#202124" />
                      <path d="M125 218 C125 170 205 170 205 218" fill="#C8E5C2" stroke="#202124" strokeWidth="3" />
                      <circle cx="315" cy="122" r="24" fill="#202124" />
                      <path d="M275 218 C275 170 355 170 355 218" fill="#F5B9CC" stroke="#202124" strokeWidth="3" />
                      <polygon points="155,218 220,218 205,172 142,172" fill="#202124" />
                      <polygon points="260,218 325,218 338,172 275,172" fill="#FFE18A" stroke="#202124" strokeWidth="2.5" />
                    </svg>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Playful Pastel Statistics Strip */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#FDF1F5] border border-[#202124]/15 rounded-xl p-5 hover:-translate-y-0.5 transition-transform">
              <p className="font-display text-3xl font-extrabold text-[#202124] tabular-nums">
                {offers.length}+
              </p>
              <p className="mt-1 text-sm font-bold text-[#202124]">
                Skills to Explore
              </p>
              <p className="mt-0.5 text-xs text-[#5F6368]">
                Peer-led sessions across 6 disciplines
              </p>
            </div>

            <div className="bg-[#FFF9E8] border border-[#202124]/15 rounded-xl p-5 hover:-translate-y-0.5 transition-transform">
              <p className="font-display text-3xl font-extrabold text-[#202124] tabular-nums">
                10
              </p>
              <p className="mt-1 text-sm font-bold text-[#202124]">
                Starting Credits
              </p>
              <p className="mt-0.5 text-xs text-[#5F6368]">
                Granted to every demo student member
              </p>
            </div>

            <div className="bg-[#F2F9F0] border border-[#202124]/15 rounded-xl p-5 hover:-translate-y-0.5 transition-transform">
              <p className="font-display text-3xl font-extrabold text-[#202124] tabular-nums">
                Max 3
              </p>
              <p className="mt-1 text-sm font-bold text-[#202124]">
                Active Bookings
              </p>
              <p className="mt-0.5 text-xs text-[#5F6368]">
                Keeps mentor slots open for all peers
              </p>
            </div>

            <div className="bg-[#FFF9F3] border border-[#202124]/15 rounded-xl p-5 hover:-translate-y-0.5 transition-transform">
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#202124]">
                100% Honest
              </p>
              <p className="mt-1 text-sm font-bold text-[#202124]">
                Ledger-Backed Credits
              </p>
              <p className="mt-0.5 text-xs text-[#5F6368]">
                Every booking &amp; refund verified
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section A: Featured Skills (Asymmetric Horizontal Cards with Category Tint) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#5F6368] mb-1.5">
              Featured Skills
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#202124] tracking-tight text-balance">
              Popular peer sessions ready to book
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('marketplace')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FFFFFF] border border-[#202124]/15 text-xs font-bold text-[#202124] hover:bg-[#FFE18A] transition-colors whitespace-nowrap shrink-0"
          >
            Explore all {offers.length} offers
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {featuredOffers.map((offer) => {
            const mentorName = getMentorName(offer.mentorId);
            const openSlots = getOfferAvailableSlotCount(offer);
            const isOwn = offer.mentorId === activeMember.id;
            const catStyle = CATEGORY_STYLE[offer.category];

            return (
              <article
                key={offer.id}
                style={{ backgroundColor: catStyle.cardTint }}
                className="border border-[#202124]/15 rounded-2xl p-5 flex flex-col sm:flex-row gap-4 sm:items-center shadow-xs hover:border-[#202124]/45 hover:-translate-y-0.5 transition-all"
              >
                <CategoryIllustration category={offer.category} size="md" />

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[#5F6368]">
                    {offer.category} · {offer.level} · {offer.duration} min
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#202124] truncate">
                    {offer.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-bold text-[#202124]">
                    Mentor: {mentorName}
                  </p>
                  <p className="mt-1.5 text-xs text-[#5F6368] line-clamp-2 leading-relaxed">
                    {offer.description}
                  </p>

                  <div className="mt-3.5 pt-3 border-t border-[#202124]/12 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 text-xs tabular-nums">
                      <span className="font-extrabold text-[#202124]">
                        {offer.creditCost}{' '}
                        {offer.creditCost === 1 ? 'credit' : 'credits'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#202124]">
                        <Star
                          size={13}
                          className="text-[#202124] fill-[#FFE18A]"
                          aria-hidden="true"
                        />
                        {offer.averageRating > 0
                          ? offer.averageRating.toFixed(1)
                          : 'New'}{' '}
                        <span className="text-[#5F6368] font-normal">
                          ({offer.reviewCount})
                        </span>
                      </span>
                      <span className="text-[#5F6368]">
                        {openSlots === 0 ? 'Fully Booked' : `${openSlots} slots`}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onBookOffer(offer)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                        isOwn || openSlots === 0
                          ? 'bg-[#FFFFFF] border border-[#202124]/15 text-[#5F6368] hover:border-[#202124]/45'
                          : 'bg-[#202124] text-[#FFFFFF] hover:bg-[#33353a]'
                      }`}
                    >
                      {isOwn
                        ? 'Your Offer'
                        : openSlots === 0
                        ? 'Fully Booked'
                        : 'Book Now'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section B: How SkillSwap Works (Butter Yellow Band) */}
      <section
        id="how-it-works"
        className="bg-[#FFF9E8] border-y border-[#202124]/12 py-16"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-wider text-[#5F6368] mb-1.5">
              How SkillSwap Works
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#202124] tracking-tight text-balance">
              Four simple steps from learning to teaching
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                num: '01',
                bg: '#F5B9CC',
                title: 'Choose a skill',
                copy: 'Browse programming, design, data science, languages, music, and academic skills.',
              },
              {
                num: '02',
                bg: '#FFE18A',
                title: 'Book a session',
                copy: 'Pick an open slot over the next 7 days and reserve it instantly using time credits.',
              },
              {
                num: '03',
                bg: '#C8E5C2',
                title: 'Learn with a peer',
                copy: 'Join a focused 30- or 60-minute session built around real campus assignments.',
              },
              {
                num: '04',
                bg: '#FFF9F3',
                title: 'Teach and earn credits',
                copy: 'Publish your own offer in Mentor Desk and earn credits after completed sessions.',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl p-6 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <span
                    className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#202124]/15 text-[#202124] font-mono text-sm font-bold tabular-nums"
                    style={{ backgroundColor: step.bg }}
                  >
                    {step.num}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#202124]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#5F6368] leading-relaxed">
                    {step.copy}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section C: Why SkillSwap? (Asymmetric Pink Editorial Block + Clean Rows) */}
      <section className="bg-[#FFFFFF] border-b border-[#202124]/12 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 rounded-2xl bg-[#FDF1F5] border border-[#202124]/15 p-7 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5F6368] mb-2">
                Why SkillSwap?
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#202124] tracking-tight text-balance">
                Built on shared student time, never tuition fees.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#5F6368] leading-relaxed">
                Every credit in SkillSwap maps directly to verified peer
                teaching. Balances only change through atomic bookings,
                time-based refunds, and completed mentor sessions.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('wallet')}
                className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#202124] text-[#FFFFFF] text-xs font-bold hover:bg-[#33353a] transition-colors"
              >
                Inspect Credit Ledger
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#202124]/12 border-y border-[#202124]/12">
              {[
                {
                  icon: Coins,
                  tint: '#FFE18A',
                  title: 'No money required.',
                  desc: 'Book peer tutoring strictly with time credits you receive at start or earn by mentoring.',
                },
                {
                  icon: Users,
                  tint: '#F5B9CC',
                  title: 'Equal learning opportunities.',
                  desc: 'Every member begins with 10 credits and a 3-active-booking limit so slots remain fair.',
                },
                {
                  icon: Award,
                  tint: '#C8E5C2',
                  title: 'Community-driven education.',
                  desc: 'Learn directly from classmates who recently mastered the exact coursework or tools.',
                },
                {
                  icon: ShieldCheck,
                  tint: '#FFF9F3',
                  title: 'Transparent credit system.',
                  desc: 'Your balance always equals starting credits plus every booking, refund, and earning entry.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="py-5 flex items-start gap-4"
                  >
                    <div
                      className="w-10 h-10 rounded-xl border border-[#202124]/15 flex items-center justify-center shrink-0 text-[#202124]"
                      style={{ backgroundColor: item.tint }}
                    >
                      <Icon size={18} aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-[#202124]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#5F6368] leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section D: Popular Categories with Playful Pastel Illustrations */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#5F6368] mb-1.5">
              Skill Categories
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#202124] tracking-tight">
              Explore skills by discipline
            </h2>
          </div>
          <p className="text-sm text-[#5F6368]">
            Select any category to jump straight to filtered offers.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SKILL_CATEGORIES.map((category) => {
            const meta = CATEGORY_STYLE[category];
            const Icon = meta.icon;
            const count = offers.filter((o) => o.category === category).length;

            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(category)}
                className="text-left bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl p-5 hover:border-[#202124] hover:-translate-y-0.5 transition-all group flex items-center gap-4 shadow-xs"
              >
                <CategoryIllustration category={category} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F6368] tabular-nums">
                      <Icon size={13} aria-hidden="true" />
                      {count} {count === 1 ? 'offer' : 'offers'}
                    </span>
                    <ArrowRight
                      size={15}
                      className="text-[#202124] opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-[#202124]">
                    {category}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#5F6368] line-clamp-2">
                    {meta.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section E: Final CTA (Light Green Accent Band) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="rounded-2xl bg-[#F2F9F0] border border-[#202124]/15 p-8 sm:p-11 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#202124] tracking-tight text-balance">
              Your next skill starts with one session.
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#5F6368]">
              Explore any of the 5 demo student accounts from the Sign In page
              to book sessions as a learner or complete bookings as a mentor.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('marketplace')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#202124] text-[#FFFFFF] text-sm font-bold hover:bg-[#33353a] transition-colors whitespace-nowrap"
            >
              Explore Marketplace
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('mentor')}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#FFE18A] border border-[#202124]/15 text-[#202124] text-sm font-bold hover:bg-[#ffd86b] transition-colors whitespace-nowrap"
            >
              <Layers size={16} aria-hidden="true" />
              Open Mentor Desk
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#FFFFFF] border-t border-[#202124]/12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-[#202124]/12">
            <div className="flex items-center gap-3">
              <SkillSwapLogo size={34} />
              <div>
                <p className="font-display text-lg font-extrabold text-[#202124]">
                  SkillSwap
                </p>
                <p className="text-xs text-[#5F6368]">
                  Teach one hour. Learn one hour. Keep every credit honest.
                </p>
              </div>
            </div>

            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-[#202124]"
            >
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="hover:underline transition-colors"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => onNavigate('marketplace')}
                className="hover:underline transition-colors"
              >
                Marketplace
              </button>
              <button
                type="button"
                onClick={() => onNavigate('wallet')}
                className="hover:underline transition-colors"
              >
                Wallet
              </button>
              <button
                type="button"
                onClick={() => onNavigate('sessions')}
                className="hover:underline transition-colors"
              >
                My Sessions
              </button>
              <button
                type="button"
                onClick={() => onNavigate('mentor')}
                className="hover:underline transition-colors"
              >
                Mentor Desk
              </button>
            </nav>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[#5F6368]">Student Name:</span>
                <span className="font-bold text-[#202124] bg-[#FFF9E8] border border-[#202124]/15 px-3 py-1 rounded-md">
                  {STUDENT_NAME}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[#5F6368]">Student Roll Number:</span>
                <span className="font-mono font-bold text-[#202124] bg-[#FFF9E8] border border-[#202124]/15 px-3 py-1 rounded-md">
                  {STUDENT_ROLL_NUMBER}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onRequestResetDemo}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#202124]/15 bg-[#FFF9F3] text-xs font-bold text-[#202124] hover:bg-[#FFE18A] transition-colors self-start sm:self-auto whitespace-nowrap"
            >
              <RefreshCw size={13} aria-hidden="true" />
              Reset Demo Data
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
