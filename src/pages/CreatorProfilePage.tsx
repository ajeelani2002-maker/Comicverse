import { useMemo } from 'react';
import { Award, BookOpen, Users } from 'lucide-react';
import { ComicCard } from '../components/ComicCard';
import { useApp } from '../context/AppContext';

export function CreatorProfilePage({ username }: { username: string }) {
  const { state, isFollowingCreator, toggleFollowCreator, navigate } = useApp();

  const creator = useMemo(
    () =>
      state.creators.find((c) => c.username.toLowerCase() === username.toLowerCase()) || null,
    [state.creators, username]
  );

  const creatorComics = useMemo(
    () =>
      creator
        ? state.comics.filter((c) => c.creatorId === creator.id && c.status === 'PUBLISHED')
        : [],
    [creator, state.comics]
  );

  if (!creator) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-white">Creator Not Found</h1>
        <button
          type="button"
          onClick={() => navigate('/explore')}
          className="mt-4 cursor-pointer rounded-lg bg-[#8B5CF6] px-5 py-2 text-sm font-semibold text-white"
        >
          Explore Comics
        </button>
      </div>
    );
  }

  const following = isFollowingCreator(creator.id);
  const totalReads = creatorComics.reduce((acc, c) => acc + c.viewsCount, 0);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-white/10 bg-[#151521] p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#09090F] font-display text-3xl font-bold text-[#8B5CF6]">
              {creator.displayName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
                  {creator.displayName}
                </h1>
                {creator.verifiedStatus === 'VERIFIED' && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#F5C542]">
                    <Award className="h-4 w-4" /> Verified
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-slate-400">@{creator.username}</p>
              <p className="mt-2 max-w-xl text-sm text-slate-300">{creator.bio}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleFollowCreator(creator.id)}
            className={`cursor-pointer rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
              following
                ? 'border border-white/15 bg-[#09090F] text-white'
                : 'bg-[#8B5CF6] text-white hover:bg-[#7C3AED]'
            }`}
          >
            {following ? 'Following' : 'Follow Creator'}
          </button>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4 border-t border-white/10 pt-5 text-sm">
          <div>
            <p className="text-xs text-slate-400">Followers</p>
            <p className="mt-1 flex items-center gap-1.5 font-mono-tabular text-lg font-bold text-white">
              <Users className="h-4 w-4 text-[#8B5CF6]" />
              {creator.followerCount.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Published Issues</p>
            <p className="mt-1 flex items-center gap-1.5 font-mono-tabular text-lg font-bold text-white">
              <BookOpen className="h-4 w-4 text-[#8B5CF6]" />
              {creatorComics.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Total Issue Views</p>
            <p className="mt-1 font-mono-tabular text-lg font-bold text-white">
              {totalReads.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-white">Published Catalog</h2>
        {creatorComics.length === 0 ? (
          <div className="mt-4 rounded-xl border border-white/10 bg-[#151521] p-10 text-center text-sm text-slate-400">
            This creator has not published any issues yet.
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {creatorComics.map((c) => (
              <ComicCard key={c.id} comic={c} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
