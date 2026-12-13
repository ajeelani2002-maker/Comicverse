import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { ComicCard } from '../components/ComicCard';
import { useApp } from '../context/AppContext';
import { ComicAccessType, ComicCategory } from '../types/database';

type SortOption = 'trending' | 'newest' | 'bestselling' | 'rating';

export function ExplorePage() {
  const { state } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ComicCategory | 'All'>('All');
  const [accessFilter, setAccessFilter] = useState<ComicAccessType | 'All'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('trending');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = state.comics.filter((c) => {
      if (c.status !== 'PUBLISHED') return false;
      if (category !== 'All' && c.category !== category) return false;
      if (accessFilter !== 'All' && c.accessType !== accessFilter) return false;
      if (
        q &&
        !c.title.toLowerCase().includes(q) &&
        !c.creatorDisplayName.toLowerCase().includes(q) &&
        !c.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    switch (sortBy) {
      case 'newest':
        return [...list].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      case 'bestselling':
        return [...list].sort((a, b) => b.salesCount - a.salesCount);
      case 'rating':
        return [...list].sort((a, b) => b.ratingAvg - a.ratingAvg);
      default:
        return [...list].sort((a, b) => b.viewsCount - a.viewsCount);
    }
  }, [state.comics, query, category, accessFilter, sortBy]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-white/10 pb-6">
        <h1 className="font-display text-4xl font-bold text-white">Explore Comics</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Browse the full catalog across all genres, free issues, creator releases, and VIP vaults.
        </p>
      </div>

      <div className="mt-6 space-y-4 rounded-xl border border-white/10 bg-[#151521] p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, creator, or keyword..."
              className="w-full rounded-lg border border-white/10 bg-[#09090F] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-slate-400" />
            <select
              value={accessFilter}
              onChange={(e) => setAccessFilter(e.target.value as ComicAccessType | 'All')}
              className="w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
            >
              <option value="All">All Access Tiers</option>
              <option value="FREE">Free to Read</option>
              <option value="PAID">Marketplace Paid</option>
              <option value="VIP">VIP Exclusive</option>
              <option value="PRO">PRO Edition</option>
            </select>
          </div>

          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
            >
              <option value="trending">Sort by: Trending</option>
              <option value="newest">Sort by: Recently Uploaded</option>
              <option value="bestselling">Sort by: Best Selling</option>
              <option value="rating">Sort by: Highest Rated</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => setCategory('All')}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              category === 'All'
                ? 'bg-[#8B5CF6] text-white'
                : 'bg-[#09090F] text-slate-300 hover:text-white'
            }`}
          >
            All Categories
          </button>
          {state.platformConfig.categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-[#8B5CF6] text-white'
                  : 'bg-[#09090F] text-slate-300 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between text-xs text-slate-400">
        <span className="font-mono-tabular">{results.length} comics found</span>
      </div>

      {results.length === 0 ? (
        <div className="mt-6 rounded-xl border border-white/10 bg-[#151521] p-12 text-center">
          <p className="text-base font-semibold text-white">No matching comics found</p>
          <p className="mt-1 text-sm text-slate-400">
            Adjust your category or access tier filters to view more titles.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
              setAccessFilter('All');
            }}
            className="mt-4 cursor-pointer rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {results.map((comic) => (
            <ComicCard key={comic.id} comic={comic} showDescription />
          ))}
        </div>
      )}
    </div>
  );
}
