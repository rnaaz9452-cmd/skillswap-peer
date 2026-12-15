import React, { useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Star,
  Clock,
  Coins,
  CalendarCheck,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { CATEGORIES, DIFFICULTIES } from '../config';
import { getOpenSlotCount } from '../engine/skillSwapEngine';
import { Category, Difficulty, Member, SkillOffer } from '../types';

type SortOption = 'rating-desc' | 'rating-asc' | 'cost-asc' | 'cost-desc';

interface MarketplaceViewProps {
  offers: SkillOffer[];
  activeMember: Member;
  onSelectOffer: (offer: SkillOffer) => void;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  offers,
  activeMember,
  onSelectOffer,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'All'>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'All'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('rating-desc');

  const filteredOffers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return offers
      .filter((offer) => {
        const matchesQuery =
          !q ||
          offer.title.toLowerCase().includes(q) ||
          offer.mentorName.toLowerCase().includes(q);
        const matchesCategory =
          categoryFilter === 'All' || offer.category === categoryFilter;
        const matchesDifficulty =
          difficultyFilter === 'All' || offer.difficulty === difficultyFilter;
        return matchesQuery && matchesCategory && matchesDifficulty;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'cost-asc':
            return a.creditCost - b.creditCost;
          case 'cost-desc':
            return b.creditCost - a.creditCost;
          case 'rating-asc':
            return a.rating - b.rating;
          case 'rating-desc':
          default:
            return b.rating - a.rating;
        }
      });
  }, [offers, search, categoryFilter, difficultyFilter, sortBy]);

  const clearFilters = () => {
    setSearch('');
    setCategoryFilter('All');
    setDifficultyFilter('All');
    setSortBy('rating-desc');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-600/15 via-violet-600/10 to-sky-500/10 p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300 mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              Peer-to-Peer Skill Exchange
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Skill Marketplace
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Browse {offers.length} peer-led sessions. Book with time-credits and learn 1-on-1.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
            <div className="rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 px-4 py-2.5">
              <span className="block text-slate-400">Showing</span>
              <strong className="text-base text-slate-900 dark:text-white">
                {filteredOffers.length} / {offers.length}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Search, Filters & Sort */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-4 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by skill title or mentor name..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as Category | 'All')}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by difficulty"
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as Difficulty | 'All')}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            >
              <option value="All">All Levels</option>
              {DIFFICULTIES.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-slate-400 shrink-0 hidden sm:block" />
            <select
              aria-label="Sort offers"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            >
              <option value="rating-desc">Highest Rating</option>
              <option value="rating-asc">Lowest Rating</option>
              <option value="cost-asc">Lowest Credit Cost</option>
              <option value="cost-desc">Highest Credit Cost</option>
            </select>
          </div>
        </div>
      </div>

      {/* Offers Grid */}
      {filteredOffers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/50 dark:bg-slate-900/40 p-12 text-center">
          <BookOpen className="h-10 w-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            No matching skill offers
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Try adjusting your search query or filters.
          </p>
          <button
            onClick={clearFilters}
            className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredOffers.map((offer) => {
            const openSlots = getOpenSlotCount(offer);
            const isOwnOffer = offer.mentorId === activeMember.id;
            const isFullyBooked = openSlots === 0;

            return (
              <div
                key={offer.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 shadow-sm hover:shadow-lg hover:border-indigo-500/40 transition-all duration-200"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center rounded-lg bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {offer.category}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-medium ${
                        offer.difficulty === 'Beginner'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : offer.difficulty === 'Intermediate'
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {offer.difficulty}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white group-hover:text-indigo-500 transition-colors">
                    {offer.title}
                  </h3>

                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                    {offer.description}
                  </p>

                  <div className="mt-4 flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br ${offer.mentorAvatarColor} text-xs font-bold text-white shadow-sm`}
                    >
                      {offer.mentorInitials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {offer.mentorName}
                        {isOwnOffer && (
                          <span className="ml-2 text-xs font-medium text-indigo-500">
                            (You)
                          </span>
                        )}
                      </p>
                      <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {offer.rating.toFixed(1)}
                        </span>
                        <span>({offer.reviewCount} reviews)</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {offer.duration} mins
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CalendarCheck className="h-3.5 w-3.5 text-slate-400" />
                      {isFullyBooked ? (
                        <span className="font-semibold text-rose-500">Fully Booked</span>
                      ) : (
                        <span>
                          <strong className="text-slate-800 dark:text-slate-200">
                            {openSlots}
                          </strong>{' '}
                          open slot{openSlots > 1 ? 's' : ''}
                        </span>
                      )}
                    </span>
                    <span className="flex items-center gap-1 font-bold text-indigo-600 dark:text-indigo-400 text-sm">
                      <Coins className="h-4 w-4" />
                      {offer.creditCost} cr
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={isOwnOffer || isFullyBooked}
                    onClick={() => onSelectOffer(offer)}
                    className={`w-full rounded-xl py-2.5 text-sm font-semibold transition-all ${
                      isOwnOffer
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                        : isFullyBooked
                        ? 'bg-rose-500/10 text-rose-500 cursor-not-allowed'
                        : 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm hover:from-indigo-500 hover:to-violet-500'
                    }`}
                  >
                    {isOwnOffer
                      ? 'Your Skill Offer'
                      : isFullyBooked
                      ? 'Fully Booked'
                      : 'Book Session'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
