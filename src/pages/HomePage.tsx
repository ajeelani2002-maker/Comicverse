import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Crown, Search, Users } from 'lucide-react';
import { ComicCard } from '../components/ComicCard';
import { useApp } from '../context/AppContext';
import { HERO_BANNER_IMAGE } from '../data/seedData';
import { ComicCategory } from '../types/database';

type ShelfTab =
  | 'featured'
  | 'trending'
  | 'recent'
  | 'free'
  | 'vip'
  | 'bestselling';

export function HomePage() {
  const { state, navigate, isFollowingCreator, toggleFollowCreator } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ComicCategory | 'All'>('All');
  const [activeShelf, setActiveShelf] = useState<ShelfTab>('featured');

  const publishedComics = useMemo(
    () => state.comics.filter((c) => c.status === 'PUBLISHED'),
    [state.comics]
  );

  const heroComic = useMemo(
    () =>
      publishedComics.find((c) => c.id === 'comic_void_protocol') ||
      publishedComics.find((c) => c.isFeatured) ||
      publishedComics[0],
    [publishedComics]
  );

  const filteredBySearchAndCat = useMemo(() => {
    return publishedComics.filter((c) => {
      const matchCat = selectedCategory === 'All' || c.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.creatorDisplayName.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [publishedComics, searchQuery, selectedCategory]);

  const shelfComics = useMemo(() => {
    const base = filteredBySearchAndCat;
    switch (activeShelf) {
      case 'featured':
        return base.filter((c) => c.isFeatured);
      case 'trending':
        return [...base].sort((a, b) => b.viewsCount - a.viewsCount);
      case 'recent':
        return [...base].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      case 'free':
        return base.filter((c) => c.accessType === 'FREE');
      case 'vip':
        return base.filter((c) => c.accessType === 'VIP' || c.accessType === 'PRO');
      case 'bestselling':
        return [...base].filter((c) => c.accessType === 'PAID').sort((a, b) => b.salesCount - a.salesCount);
      default:
        return base;
    }
  }, [filteredBySearchAndCat, activeShelf]);

  const popularCreators = useMemo(
    () => [...state.creators].sort((a, b) => b.followerCount - a.followerCount).slice(0, 4),
    [state.creators]
  );

  const bestSellingComics = useMemo(
    () =>
      publishedComics
        .filter((c) => c.accessType === 'PAID')
        .sort((a, b) => b.salesCount - a.salesCount)
        .slice(0, 4),
    [publishedComics]
  );

  const vipComics = useMemo(
    () => publishedComics.filter((c) => c.accessType === 'VIP' || c.accessType === 'PRO').slice(0, 4),
    [publishedComics]
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      {heroComic && (
        <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#151521]">
          <div className="relative min-h-[420px] w-full lg:min-h-[480px]">
            <img
              src={HERO_BANNER_IMAGE}
              alt="Featured COMICVERSE series showcase"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#09090F] via-[#09090F]/85 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090F] via-transparent to-transparent" />

            <div className="relative z-10 flex min-h-[420px] max-w-2xl flex-col justify-end p-6 sm:p-10 lg:min-h-[480px] lg:p-12">
              <p className="text-xs font-medium tracking-wider text-[#F5C542]">
                Featured Series · {heroComic.category} · {heroComic.pageCount} Pages
              </p>
              <h1 className="mt-2 font-display text-4xl font-extrabold leading-[1.05] text-white sm:text-5xl lg:text-6xl [text-wrap:balance]">
                {heroComic.title}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {heroComic.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate(`/reader/${heroComic.id}`)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#8B5CF6] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7C3AED] whitespace-nowrap"
                >
                  <BookOpen className="h-4 w-4" />
                  Read Now
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/comic/${heroComic.id}`)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 bg-[#09090F]/70 px-5 py-3 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:border-white/40 whitespace-nowrap"
                >
                  Issue Details
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Search & 9-Category Filter Bar */}
      <section className="mt-8 rounded-xl border border-white/10 bg-[#151521] p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles, creators, or genres..."
              className="w-full rounded-lg border border-white/10 bg-[#09090F] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                selectedCategory === 'All'
                  ? 'bg-[#8B5CF6] text-white'
                  : 'bg-[#09090F] text-slate-300 hover:text-white'
              }`}
            >
              All Genres
            </button>
            {state.platformConfig.categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#8B5CF6] text-white'
                    : 'bg-[#09090F] text-slate-300 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Primary Catalog Shelf Switcher (Featured / Trending / Recently Uploaded / Free / VIP / Best-Selling) */}
      <section className="mt-10">
        <div className="flex flex-col gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Discover Comics
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Switch curated shelves or explore the complete digital library.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#151521] p-1">
            {(
              [
                ['featured', 'Featured'],
                ['trending', 'Trending'],
                ['recent', 'Recently Uploaded'],
                ['free', 'Free Comics'],
                ['vip', 'VIP Exclusive'],
                ['bestselling', 'Best-Selling'],
              ] as [ShelfTab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveShelf(key)}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  activeShelf === key
                    ? 'bg-[#8B5CF6] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {shelfComics.length === 0 ? (
          <div className="mt-8 rounded-xl border border-white/10 bg-[#151521] p-10 text-center">
            <p className="text-base font-medium text-white">No comics match that filter yet.</p>
            <p className="mt-1 text-sm text-slate-400">
              Try clearing your search or switching to All Genres.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setActiveShelf('trending');
              }}
              className="mt-4 cursor-pointer rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {shelfComics.map((comic) => (
              <ComicCard key={comic.id} comic={comic} />
            ))}
          </div>
        )}
      </section>

      {/* Best-Selling & VIP Exclusive Dual Showcase */}
      <section className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-2">
        <div>
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">Best-Selling Marketplace</h2>
              <p className="text-xs text-slate-400">50% of every comic sale goes directly to its creator</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/marketplace')}
              className="cursor-pointer text-xs font-medium text-[#8B5CF6] hover:underline whitespace-nowrap"
            >
              View Storefront
            </button>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4">
            {bestSellingComics.map((comic) => (
              <ComicCard key={comic.id} comic={comic} />
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">VIP & PRO Vault</h2>
              <p className="text-xs text-slate-400">Exclusive releases, early drops, and collector editions</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/membership/vip')}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#F5C542] hover:underline whitespace-nowrap"
            >
              <Crown className="h-3.5 w-3.5" /> Join VIP
            </button>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4">
            {vipComics.map((comic) => (
              <ComicCard key={comic.id} comic={comic} />
            ))}
          </div>
        </div>
      </section>

      {/* Popular Creators */}
      <section className="mt-14">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Popular Creators</h2>
            <p className="text-xs text-slate-400">Independent storytellers publishing directly on COMICVERSE</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/studio')}
            className="cursor-pointer text-xs font-medium text-[#8B5CF6] hover:underline whitespace-nowrap"
          >
            Open Creator Studio
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popularCreators.map((creator) => {
            const following = isFollowingCreator(creator.id);
            return (
              <div
                key={creator.id}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#151521] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => navigate(`/creator/${creator.username}`)}
                      className="flex cursor-pointer items-center gap-3 text-left"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#8B5CF6]/20 font-display text-lg font-bold text-[#8B5CF6]">
                        {creator.displayName.slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white hover:text-[#8B5CF6]">
                          {creator.displayName}
                        </p>
                        <p className="text-xs text-slate-400">@{creator.username}</p>
                      </div>
                    </button>
                  </div>
                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-400">
                    {creator.bio}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs text-slate-300">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    {creator.followerCount.toLocaleString()} followers
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleFollowCreator(creator.id)}
                    className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      following
                        ? 'border border-white/15 bg-[#09090F] text-slate-200'
                        : 'bg-[#8B5CF6] text-white hover:bg-[#7C3AED]'
                    }`}
                  >
                    {following ? 'Following' : 'Follow'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
