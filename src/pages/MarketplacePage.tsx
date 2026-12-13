import { useMemo, useState } from 'react';
import { BookOpen, ShoppingBag, Star } from 'lucide-react';
import { ComicCover } from '../components/ComicCover';
import { useApp } from '../context/AppContext';
import { calculateCommissionSplit, formatCurrency } from '../services/paymentService';
import { ComicCategory } from '../types/database';

export function MarketplacePage() {
  const { state, navigate, canReadComic, openCheckout } = useApp();
  const [category, setCategory] = useState<ComicCategory | 'All'>('All');
  const [sort, setSort] = useState<'bestselling' | 'price-asc' | 'price-desc' | 'rating'>('bestselling');

  const paidComics = useMemo(() => {
    const base = state.comics.filter(
      (c) => c.status === 'PUBLISHED' && c.accessType === 'PAID' && (category === 'All' || c.category === category)
    );
    switch (sort) {
      case 'price-asc':
        return [...base].sort((a, b) => a.priceCents - b.priceCents);
      case 'price-desc':
        return [...base].sort((a, b) => b.priceCents - a.priceCents);
      case 'rating':
        return [...base].sort((a, b) => b.ratingAvg - a.ratingAvg);
      default:
        return [...base].sort((a, b) => b.salesCount - a.salesCount);
    }
  }, [state.comics, category, sort]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Commission Transparency */}
      <div className="flex flex-col gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold text-white">Digital Comic Marketplace</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            Purchase DRM-free digital issues directly from independent creators. Every purchase uses
            an automatic 50/50 split: 50% goes to the comic creator and 50% supports COMICVERSE.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#151521] px-4 py-3 text-xs text-slate-300">
          <span className="font-semibold text-[#F5C542]">50 / 50 Accounting Standard:</span>{' '}
          A $10.00 comic allocates <span className="font-mono-tabular text-white">$5.00</span> to the
          creator and <span className="font-mono-tabular text-white">$5.00</span> to COMICVERSE.
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCategory('All')}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              category === 'All'
                ? 'bg-[#8B5CF6] text-white'
                : 'bg-[#151521] text-slate-300 hover:text-white'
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
                  : 'bg-[#151521] text-slate-300 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          className="rounded-lg border border-white/10 bg-[#151521] px-3 py-2 text-xs text-white focus:border-[#8B5CF6] focus:outline-none"
        >
          <option value="bestselling">Best Selling</option>
          <option value="rating">Top Rated</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
      </div>

      {/* Store Grid */}
      {paidComics.length === 0 ? (
        <div className="mt-8 rounded-xl border border-white/10 bg-[#151521] p-12 text-center">
          <p className="text-base font-semibold text-white">No paid listings in this category yet</p>
          <p className="mt-1 text-sm text-slate-400">
            Creators can publish paid issues anytime from the Creator Studio.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {paidComics.map((comic) => {
            const owned = canReadComic(comic);
            const split = calculateCommissionSplit(comic.priceCents, false);
            return (
              <article
                key={comic.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#151521] transition-colors hover:border-[#8B5CF6]/50"
              >
                <div className="grid grid-cols-12">
                  <div
                    onClick={() => navigate(`/comic/${comic.id}`)}
                    className="col-span-5 cursor-pointer"
                  >
                    <ComicCover
                      coverUrl={comic.coverUrl}
                      svgCoverKey={comic.svgCoverKey}
                      title={comic.title}
                      category={comic.category}
                      creatorName={comic.creatorDisplayName}
                    />
                  </div>
                  <div className="col-span-7 flex flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>{comic.category}</span>
                        <span className="inline-flex items-center gap-1 font-mono-tabular text-slate-200">
                          <Star className="h-3.5 w-3.5 fill-[#F5C542] text-[#F5C542]" />
                          {comic.ratingAvg.toFixed(1)}
                        </span>
                      </div>
                      <h2
                        onClick={() => navigate(`/comic/${comic.id}`)}
                        className="mt-1.5 cursor-pointer font-display text-xl font-bold text-white hover:text-[#8B5CF6]"
                      >
                        {comic.title}
                      </h2>
                      <button
                        type="button"
                        onClick={() => navigate(`/creator/${comic.creatorUsername}`)}
                        className="mt-0.5 cursor-pointer text-xs text-slate-400 hover:text-white"
                      >
                        by {comic.creatorDisplayName}
                      </button>
                      <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-300">
                        {comic.description}
                      </p>
                    </div>

                    <div className="mt-4 border-t border-white/10 pt-3">
                      <div className="flex items-baseline justify-between">
                        <span className="font-mono-tabular text-lg font-bold text-[#F5C542]">
                          {formatCurrency(comic.priceCents)}
                        </span>
                        <span className="font-mono-tabular text-[11px] text-slate-400">
                          Creator earns {formatCurrency(split.creatorShareCents)}
                        </span>
                      </div>

                      {owned ? (
                        <button
                          type="button"
                          onClick={() => navigate(`/reader/${comic.id}`)}
                          className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#8B5CF6] px-3 py-2 text-xs font-semibold text-white hover:bg-[#7C3AED]"
                        >
                          <BookOpen className="h-3.5 w-3.5" /> Read Owned Issue
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            openCheckout({
                              itemType: 'COMIC',
                              itemId: comic.id,
                              title: comic.title,
                              subtitle: `Marketplace Listing by ${comic.creatorDisplayName}`,
                              priceCents: comic.priceCents,
                              creatorId: comic.creatorId,
                              creatorUsername: comic.creatorUsername,
                            })
                          }
                          className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#F5C542] px-3 py-2 text-xs font-bold text-[#09090F] hover:bg-[#e5b532]"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" /> Purchase Issue
                        </button>
                      )}
                    </div>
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
