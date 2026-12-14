import {
  ArrowUpDown,
  RotateCcw,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  getOfferAvailableSlotCount,
  getRecommendedOffers,
} from '../services/skillswapService';
import {
  AppState,
  Member,
  SkillCategory,
  SkillLevel,
  SkillOffer,
} from '../types/skillswap';
import { CATEGORY_STYLE } from './CategoryArtwork';

interface MarketplacePageProps {
  state: AppState;
  activeMember: Member;
  initialCategory?: SkillCategory | 'All';
  onBookOffer: (offer: SkillOffer) => void;
}

type SortOption =
  | 'featured'
  | 'cost-asc'
  | 'cost-desc'
  | 'rating-desc'
  | 'rating-asc';

export function MarketplacePage({
  state,
  activeMember,
  initialCategory = 'All',
  onBookOffer,
}: MarketplacePageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    SkillCategory | 'All'
  >(initialCategory);
  const [selectedLevel, setSelectedLevel] = useState<SkillLevel | 'All'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const memberMap = useMemo(() => {
    const map = new Map<string, Member>();
    for (const m of state.members) {
      map.set(m.id, m);
    }
    return map;
  }, [state.members]);

  const recommendedOffers = useMemo(
    () => getRecommendedOffers(state, activeMember.id),
    [state, activeMember.id]
  );

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = state.offers.filter((offer) => {
      const mentor = memberMap.get(offer.mentorId);
      const mentorName = mentor?.name.toLowerCase() ?? '';

      const matchesSearch =
        !q ||
        offer.title.toLowerCase().includes(q) ||
        mentorName.includes(q) ||
        offer.description.toLowerCase().includes(q);

      const matchesCategory =
        selectedCategory === 'All' || offer.category === selectedCategory;

      const matchesLevel =
        selectedLevel === 'All' || offer.level === selectedLevel;

      return matchesSearch && matchesCategory && matchesLevel;
    });

    const sorted = [...list];
    if (sortBy === 'cost-asc') {
      sorted.sort((a, b) => a.creditCost - b.creditCost);
    } else if (sortBy === 'cost-desc') {
      sorted.sort((a, b) => b.creditCost - a.creditCost);
    } else if (sortBy === 'rating-desc') {
      sorted.sort((a, b) => b.averageRating - a.averageRating);
    } else if (sortBy === 'rating-asc') {
      sorted.sort((a, b) => a.averageRating - b.averageRating);
    }
    return sorted;
  }, [
    state.offers,
    memberMap,
    searchQuery,
    selectedCategory,
    selectedLevel,
    sortBy,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedLevel !== 'All' ||
    sortBy !== 'featured';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
    setSortBy('featured');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 page-enter">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5F6368] mb-1">
            Skill Marketplace
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#202124] tracking-tight">
            Find your next 1-on-1 peer session
          </h1>
          <p className="mt-1.5 text-sm text-[#5F6368]">
            Search by skill or mentor, filter by category and level, and reserve
            upcoming slots with time credits.
          </p>
        </div>
        <div className="text-sm text-[#5F6368] tabular-nums shrink-0 bg-[#FFFFFF] px-3.5 py-2 rounded-lg border border-[#202124]/15">
          Showing <strong className="text-[#202124]">{filteredOffers.length}</strong>{' '}
          of {state.offers.length} offers
        </div>
      </div>

      {/* Search, Filters & Sorting Bar */}
      <section
        aria-label="Search and filter marketplace"
        className="bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <label htmlFor="marketplace-search" className="sr-only">
              Search by skill title or mentor name
            </label>
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5F6368]"
              aria-hidden="true"
            />
            <input
              id="marketplace-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skill title or mentor name..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#202124]/15 bg-[#FFF9F3] text-sm text-[#202124] placeholder:text-[#5F6368] focus:outline-none focus:border-[#202124] focus:bg-[#FFFFFF]"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="marketplace-category" className="sr-only">
              Filter by category
            </label>
            <select
              id="marketplace-category"
              value={selectedCategory}
              onChange={(e) =>
                setSelectedCategory(e.target.value as SkillCategory | 'All')
              }
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#202124]/15 bg-[#FFFFFF] text-sm font-medium text-[#202124] focus:outline-none focus:border-[#202124]"
            >
              <option value="All">All Categories</option>
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="marketplace-level" className="sr-only">
              Filter by skill level
            </label>
            <select
              id="marketplace-level"
              value={selectedLevel}
              onChange={(e) =>
                setSelectedLevel(e.target.value as SkillLevel | 'All')
              }
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#202124]/15 bg-[#FFFFFF] text-sm font-medium text-[#202124] focus:outline-none focus:border-[#202124]"
            >
              <option value="All">All Levels</option>
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 relative">
            <label htmlFor="marketplace-sort" className="sr-only">
              Sort offers
            </label>
            <div className="relative">
              <ArrowUpDown
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5F6368] pointer-events-none"
                aria-hidden="true"
              />
              <select
                id="marketplace-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full pl-8 pr-3 py-2.5 rounded-lg border border-[#202124]/15 bg-[#FFFFFF] text-sm font-medium text-[#202124] focus:outline-none focus:border-[#202124]"
              >
                <option value="featured">Sort: Default</option>
                <option value="cost-asc">Cost: Low to High</option>
                <option value="cost-desc">Cost: High to Low</option>
                <option value="rating-desc">Rating: High to Low</option>
                <option value="rating-asc">Rating: Low to High</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', ...SKILL_CATEGORIES] as const).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#202124] text-[#FFFFFF]'
                      : 'bg-[#FFF9F3] border border-[#202124]/10 text-[#202124] hover:bg-[#FFE18A]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-[#202124] bg-[#FFE18A] border border-[#202124]/15 hover:bg-[#ffd86b] transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw size={13} aria-hidden="true" />
              Reset Filters
            </button>
          )}
        </div>
      </section>

      {/* Recommended Strip */}
      {recommendedOffers.length > 0 && !hasActiveFilters && (
        <section
          aria-label="Recommended skills"
          className="bg-[#FFF9E8] border border-[#202124]/15 rounded-2xl p-5"
        >
          <div className="flex items-center justify-between gap-3 mb-3.5">
            <div className="flex items-center gap-2">
              <Sparkles
                size={16}
                className="text-[#202124]"
                aria-hidden="true"
              />
              <h2 className="font-display text-sm font-bold text-[#202124]">
                Recommended for {activeMember.name}
              </h2>
            </div>
            <span className="text-xs text-[#5F6368] hidden sm:inline">
              Matched to your past categories and top community ratings
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {recommendedOffers.map((offer) => {
              const mentor = memberMap.get(offer.mentorId);
              const openSlots = getOfferAvailableSlotCount(offer);
              const catStyle = CATEGORY_STYLE[offer.category];
              const CatIcon = catStyle.icon;

              return (
                <div
                  key={offer.id}
                  className="bg-[#FFFFFF] border border-[#202124]/15 rounded-xl p-4 flex items-center justify-between gap-3 hover:border-[#202124]/45 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border border-[#202124]/15 text-[#202124]"
                      style={{ backgroundColor: catStyle.surface }}
                    >
                      <CatIcon size={17} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#202124] truncate">
                        {offer.title}
                      </p>
                      <p className="text-xs text-[#5F6368] truncate mt-0.5 tabular-nums">
                        {mentor?.name} ·{' '}
                        <span className="font-bold text-[#202124]">
                          {offer.creditCost} cr
                        </span>{' '}
                        · {openSlots} slots
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onBookOffer(offer)}
                    className="px-3 py-2 rounded-lg bg-[#202124] text-[#FFFFFF] text-xs font-bold hover:bg-[#33353a] transition-colors whitespace-nowrap shrink-0"
                  >
                    Book
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Offers Grid with Subtle Pastel Category Backgrounds */}
      {filteredOffers.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#202124]/15 rounded-2xl p-10 text-center">
          <p className="font-display text-lg font-bold text-[#202124]">
            No skill offers match those filters
          </p>
          <p className="mt-1.5 text-sm text-[#5F6368]">
            Try clearing your search query or resetting the category and level
            filters.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#202124] text-[#FFFFFF] text-sm font-bold hover:bg-[#33353a] transition-colors"
          >
            <RotateCcw size={15} aria-hidden="true" />
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredOffers.map((offer) => {
            const mentor = memberMap.get(offer.mentorId);
            const openSlots = getOfferAvailableSlotCount(offer);
            const isOwnOffer = offer.mentorId === activeMember.id;
            const isFullyBooked = openSlots === 0;
            const catStyle = CATEGORY_STYLE[offer.category];
            const CatIcon = catStyle.icon;

            return (
              <article
                key={offer.id}
                style={{ backgroundColor: catStyle.cardTint }}
                className="border border-[#202124]/15 rounded-2xl p-6 flex flex-col justify-between shadow-xs hover:border-[#202124]/50 hover:-translate-y-0.5 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border border-[#202124]/15 text-[#202124]"
                        style={{ backgroundColor: catStyle.surface }}
                      >
                        <CatIcon size={18} aria-hidden="true" />
                      </div>
                      <span className="text-xs font-semibold text-[#5F6368]">
                        {offer.category} · {offer.level} · {offer.duration}m
                      </span>
                    </div>

                    {isFullyBooked && (
                      <span className="px-2.5 py-0.5 rounded-md bg-[#F5B9CC] border border-[#202124]/15 text-[#202124] text-xs font-bold whitespace-nowrap shrink-0">
                        Fully Booked
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3.5 font-display text-xl font-bold text-[#202124]">
                    {offer.title}
                  </h2>

                  <div className="mt-2.5 flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="w-6 h-6 rounded-md bg-[#FFFFFF] border border-[#202124]/15 text-[#202124] text-[11px] font-bold flex items-center justify-center shrink-0"
                    >
                      {mentor?.initials ?? 'PM'}
                    </span>
                    <p className="text-xs font-semibold text-[#202124]">
                      {mentor?.name ?? 'Peer Mentor'}
                      {isOwnOffer && (
                        <span className="text-[#5F6368] ml-1">(You)</span>
                      )}
                    </p>
                  </div>

                  <p className="mt-3 text-sm text-[#5F6368] leading-relaxed">
                    {offer.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#202124]/12 space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <div>
                      <span className="font-display text-lg font-extrabold text-[#202124] tabular-nums">
                        {offer.creditCost}
                      </span>{' '}
                      <span className="text-xs font-semibold text-[#5F6368]">
                        {offer.creditCost === 1 ? 'credit' : 'credits'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#202124] tabular-nums">
                      <Star
                        size={14}
                        className="text-[#202124] fill-[#FFE18A]"
                        aria-hidden="true"
                      />
                      <span>
                        {offer.reviewCount > 0
                          ? offer.averageRating.toFixed(1)
                          : 'New'}
                      </span>
                      <span className="text-[#5F6368] font-normal">
                        ({offer.reviewCount}{' '}
                        {offer.reviewCount === 1 ? 'review' : 'reviews'})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-[#5F6368] tabular-nums">
                      {isFullyBooked
                        ? '0 slots remaining'
                        : `${openSlots} ${
                            openSlots === 1 ? 'slot' : 'slots'
                          } available`}
                    </span>

                    <button
                      type="button"
                      onClick={() => onBookOffer(offer)}
                      className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                        isOwnOffer || isFullyBooked
                          ? 'bg-[#FFFFFF] border border-[#202124]/20 text-[#202124] hover:bg-[#FFF9F3]'
                          : 'bg-[#202124] text-[#FFFFFF] hover:bg-[#33353a]'
                      }`}
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
