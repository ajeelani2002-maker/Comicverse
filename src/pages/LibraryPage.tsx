import React, { useMemo, useState } from 'react';
import { Bookmark, BookOpen, Clock, ListPlus } from 'lucide-react';
import { ComicCard } from '../components/ComicCard';
import { useApp } from '../context/AppContext';

export function LibraryPage() {
  const { currentUser, state, navigate, createReadingList } = useApp();
  const [newListName, setNewListName] = useState('');

  const purchasedComics = useMemo(() => {
    if (!currentUser) return [];
    const ids = new Set(
      state.purchases
        .filter((p) => p.userId === currentUser.id && p.status !== 'REFUNDED')
        .map((p) => p.comicId)
    );
    return state.comics.filter((c) => ids.has(c.id));
  }, [currentUser, state.purchases, state.comics]);

  const readingHistory = useMemo(() => {
    if (!currentUser) return [];
    return state.readingProgress
      .filter((rp) => rp.userId === currentUser.id)
      .map((rp) => ({
        ...rp,
        comic: state.comics.find((c) => c.id === rp.comicId),
      }))
      .filter((item) => item.comic);
  }, [currentUser, state.readingProgress, state.comics]);

  const bookmarks = useMemo(() => {
    if (!currentUser) return [];
    return state.bookmarks
      .filter((b) => b.userId === currentUser.id)
      .map((b) => ({
        ...b,
        comic: state.comics.find((c) => c.id === b.comicId),
      }))
      .filter((item) => item.comic);
  }, [currentUser, state.bookmarks, state.comics]);

  const lists = useMemo(() => {
    if (!currentUser) return [];
    return state.readingLists.filter((rl) => rl.userId === currentUser.id);
  }, [currentUser, state.readingLists]);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-white">My Library</h1>
        <p className="mt-2 text-sm text-slate-400">
          Sign in to access your purchased comics, bookmarks, reading lists, and reading history.
        </p>
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="mt-5 cursor-pointer rounded-lg bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Sign In
        </button>
      </div>
    );
  }

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    createReadingList(newListName);
    setNewListName('');
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <div className="border-b border-white/10 pb-6">
        <h1 className="font-display text-4xl font-bold text-white">My Library</h1>
        <p className="mt-1 text-sm text-slate-400">
          Continue reading, jump to bookmarked pages, and organize your personal reading lists.
        </p>
      </div>

      {/* Continue Reading & History */}
      <section>
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
          <Clock className="h-5 w-5 text-[#8B5CF6]" /> Continue Reading & History
        </h2>
        {readingHistory.length === 0 ? (
          <div className="mt-4 rounded-xl border border-white/10 bg-[#151521] p-8 text-sm text-slate-400">
            No reading history yet. Open any comic in the reader to track your progress.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {readingHistory.map((item) => (
              <div
                key={item.comicId}
                className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#151521] p-4"
              >
                <div>
                  <h3 className="text-sm font-semibold text-white">{item.comic!.title}</h3>
                  <p className="mt-0.5 font-mono-tabular text-xs text-slate-400">
                    Page {item.lastPage} of {item.totalPages} ·{' '}
                    {new Date(item.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/reader/${item.comicId}`)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#7C3AED] whitespace-nowrap"
                >
                  <BookOpen className="h-3.5 w-3.5" /> Resume
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bookmarked Pages */}
      <section>
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
          <Bookmark className="h-5 w-5 text-[#F5C542]" /> Bookmarked Pages
        </h2>
        {bookmarks.length === 0 ? (
          <div className="mt-4 rounded-xl border border-white/10 bg-[#151521] p-8 text-sm text-slate-400">
            No bookmarked pages yet. Click the bookmark button inside the Comic Reader.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {bookmarks.map((bm) => (
              <button
                key={bm.id}
                type="button"
                onClick={() => navigate(`/reader/${bm.comicId}`)}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#151521] p-4 text-left hover:border-[#F5C542]/50"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{bm.comic!.title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Page {bm.pageNumber} · {bm.note}
                  </p>
                </div>
                <span className="font-mono-tabular text-xs font-semibold text-[#F5C542]">
                  p.{bm.pageNumber}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Reading Lists */}
      <section>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
            <ListPlus className="h-5 w-5 text-[#8B5CF6]" /> Custom Reading Lists
          </h2>
          <form onSubmit={handleCreateList} className="flex gap-2">
            <input
              type="text"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              placeholder="New list name..."
              className="rounded-lg border border-white/10 bg-[#151521] px-3 py-2 text-xs text-white focus:border-[#8B5CF6] focus:outline-none"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap"
            >
              Create List
            </button>
          </form>
        </div>

        {lists.length === 0 ? (
          <div className="mt-4 rounded-xl border border-white/10 bg-[#151521] p-8 text-sm text-slate-400">
            Create a reading list to group your favorite series.
          </div>
        ) : (
          <div className="mt-5 space-y-6">
            {lists.map((rl) => {
              const listComics = state.comics.filter((c) => rl.comicIds.includes(c.id));
              return (
                <div
                  key={rl.id}
                  className="rounded-xl border border-white/10 bg-[#151521] p-5"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <h3 className="font-display text-xl font-bold text-white">{rl.name}</h3>
                    <span className="font-mono-tabular text-xs text-slate-400">
                      {listComics.length} titles
                    </span>
                  </div>
                  {listComics.length === 0 ? (
                    <p className="mt-3 text-xs text-slate-400">
                      Empty list. Save comics from any Comic Details page.
                    </p>
                  ) : (
                    <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                      {listComics.map((c) => (
                        <ComicCard key={c.id} comic={c} />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Purchased Comics */}
      <section>
        <h2 className="font-display text-2xl font-bold text-white">Owned Marketplace Comics</h2>
        {purchasedComics.length === 0 ? (
          <div className="mt-4 rounded-xl border border-white/10 bg-[#151521] p-8 text-sm text-slate-400">
            No purchased comics yet.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {purchasedComics.map((c) => (
              <ComicCard key={c.id} comic={c} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
