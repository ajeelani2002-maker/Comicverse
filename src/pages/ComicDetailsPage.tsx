import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookmarkPlus,
  BookOpen,
  Crown,
  Flag,
  Heart,
  Lock,
  MessageSquare,
  Share2,
  Star,
} from 'lucide-react';
import { ComicCover } from '../components/ComicCover';
import { useApp } from '../context/AppContext';
import { calculateCommissionSplit, formatCurrency } from '../services/paymentService';

export function ComicDetailsPage({ comicId }: { comicId: string }) {
  const {
    state,
    navigate,
    currentUser,
    canReadComic,
    openCheckout,
    isComicLiked,
    toggleLikeComic,
    isFollowingCreator,
    toggleFollowCreator,
    addReview,
    addComment,
    toggleComicInReadingList,
    submitReport,
    pushToast,
  } = useApp();

  const comic = useMemo(() => state.comics.find((c) => c.id === comicId), [state.comics, comicId]);
  const creator = useMemo(
    () => (comic ? state.creators.find((cr) => cr.id === comic.creatorId) : undefined),
    [comic, state.creators]
  );

  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revBody, setRevBody] = useState('');
  const [commentText, setCommentText] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [listPickerOpen, setListPickerOpen] = useState(false);

  if (!comic) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-white">Comic Not Found</h1>
        <p className="mt-2 text-sm text-slate-400">
          This issue may have been removed or the URL is invalid.
        </p>
        <button
          type="button"
          onClick={() => navigate('/explore')}
          className="mt-6 cursor-pointer rounded-lg bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Explore
        </button>
      </div>
    );
  }

  const unlocked = canReadComic(comic);
  const liked = isComicLiked(comic.id);
  const following = creator ? isFollowingCreator(creator.id) : false;
  const reviews = state.reviews.filter((r) => r.comicId === comic.id);
  const comments = state.comments.filter((c) => c.comicId === comic.id);
  const userLists = currentUser
    ? state.readingLists.filter((rl) => rl.userId === currentUser.id)
    : [];
  const split = calculateCommissionSplit(comic.priceCents, false);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/#/comic/${comic.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      pushToast('Comic link copied to clipboard.', 'success');
    } catch {
      pushToast(`Share link: ${shareUrl}`, 'info');
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addReview(comic.id, revRating, revTitle, revBody);
    if (res.ok) {
      setRevTitle('');
      setRevBody('');
    } else if (res.error) {
      pushToast(res.error, 'error');
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addComment(comic.id, commentText);
    if (res.ok) {
      setCommentText('');
    } else if (res.error) {
      pushToast(res.error, 'error');
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => navigate('/explore')}
        className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Explore
      </button>

      {/* Main Split: Cover Left + Contiguous Purchase/Read Module Right */}
      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="sticky top-24 overflow-hidden rounded-xl border border-white/10 bg-[#151521]">
            <ComicCover
              coverUrl={comic.coverUrl}
              svgCoverKey={comic.svgCoverKey}
              title={comic.title}
              category={comic.category}
              creatorName={comic.creatorDisplayName}
            />
          </div>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-slate-400">
              {comic.category} · {comic.pageCount} Pages ·{' '}
              <span className="font-mono-tabular">{comic.viewsCount.toLocaleString()} reads</span>
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold text-white sm:text-5xl [text-wrap:balance]">
              {comic.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-mono-tabular">
                <Star className="h-4 w-4 fill-[#F5C542] text-[#F5C542]" />
                {comic.ratingAvg.toFixed(1)} ({comic.ratingCount} reviews)
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{comic.likesCount.toLocaleString()} likes</span>
              {comic.accessType === 'PAID' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{comic.salesCount} copies unlocked</span>
                </>
              )}
            </div>
          </div>

          <p className="max-w-2xl text-base leading-relaxed text-slate-300">{comic.description}</p>

          {/* Creator Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#151521] p-4">
            <button
              type="button"
              onClick={() => navigate(`/creator/${comic.creatorUsername}`)}
              className="flex cursor-pointer items-center gap-3 text-left"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#8B5CF6]/20 font-display text-lg font-bold text-[#8B5CF6]">
                {comic.creatorDisplayName.slice(0, 2).toUpperCase()}
              </span>
              <div>
                <p className="text-sm font-semibold text-white hover:text-[#8B5CF6]">
                  {comic.creatorDisplayName}
                </p>
                <p className="text-xs text-slate-400">
                  @{comic.creatorUsername} · {creator?.followerCount.toLocaleString() || 0} followers
                </p>
              </div>
            </button>

            {creator && (
              <button
                type="button"
                onClick={() => toggleFollowCreator(creator.id)}
                className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  following
                    ? 'border border-white/15 bg-[#09090F] text-white'
                    : 'bg-[#8B5CF6] text-white hover:bg-[#7C3AED]'
                }`}
              >
                {following ? 'Following Creator' : 'Follow Creator'}
              </button>
            )}
          </div>

          {/* Access & Purchase Action Module */}
          <div className="rounded-xl border border-white/10 bg-[#151521] p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Access & Edition
                </p>
                {comic.accessType === 'FREE' && (
                  <p className="mt-1 font-display text-2xl font-bold text-emerald-400">
                    Free Full Issue
                  </p>
                )}
                {comic.accessType === 'PAID' && (
                  <div className="mt-1">
                    <p className="font-mono-tabular text-2xl font-bold text-[#F5C542]">
                      {formatCurrency(comic.priceCents)}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      50/50 split: {formatCurrency(split.creatorShareCents)} to creator ·{' '}
                      {formatCurrency(split.platformShareCents)} to COMICVERSE
                    </p>
                  </div>
                )}
                {(comic.accessType === 'VIP' || comic.accessType === 'PRO') && (
                  <p className="mt-1 font-display text-2xl font-bold text-[#F5C542]">
                    {comic.accessType} Exclusive Edition
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {unlocked ? (
                  <button
                    type="button"
                    onClick={() => navigate(`/reader/${comic.id}`)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#8B5CF6] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7C3AED]"
                  >
                    <BookOpen className="h-4 w-4" />
                    Read Comic Now
                  </button>
                ) : comic.accessType === 'PAID' ? (
                  <button
                    type="button"
                    onClick={() =>
                      openCheckout({
                        itemType: 'COMIC',
                        itemId: comic.id,
                        title: comic.title,
                        subtitle: `Digital Comic Issue by ${comic.creatorDisplayName}`,
                        priceCents: comic.priceCents,
                        creatorId: comic.creatorId,
                        creatorUsername: comic.creatorUsername,
                      })
                    }
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#F5C542] px-6 py-3 text-sm font-bold text-[#09090F] transition-colors hover:bg-[#e5b532]"
                  >
                    <Lock className="h-4 w-4" />
                    Purchase Comic · {formatCurrency(comic.priceCents)}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      navigate(comic.accessType === 'PRO' ? '/membership/pro' : '/membership/vip')
                    }
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#F5C542] px-6 py-3 text-sm font-bold text-[#09090F] transition-colors hover:bg-[#e5b532]"
                  >
                    <Crown className="h-4 w-4" />
                    Unlock with {comic.accessType} Membership
                  </button>
                )}
              </div>
            </div>

            {/* Social Action Bar */}
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => toggleLikeComic(comic.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                  liked
                    ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                    : 'border-white/10 bg-[#09090F] text-slate-300 hover:text-white'
                }`}
              >
                <Heart className={`h-4 w-4 ${liked ? 'fill-rose-400 text-rose-400' : ''}`} />
                {liked ? 'Liked' : 'Like'}
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    if (!currentUser) {
                      pushToast('Sign in to manage reading lists.', 'info');
                      navigate('/login');
                      return;
                    }
                    setListPickerOpen((p) => !p);
                  }}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-[#09090F] px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white"
                >
                  <BookmarkPlus className="h-4 w-4" />
                  Save to Reading List
                </button>
                {listPickerOpen && (
                  <div className="absolute left-0 z-20 mt-2 w-60 rounded-lg border border-white/15 bg-[#151521] p-2 shadow-2xl">
                    {userLists.length === 0 ? (
                      <button
                        type="button"
                        onClick={() => navigate('/library')}
                        className="w-full cursor-pointer rounded px-3 py-2 text-left text-xs text-[#8B5CF6] hover:bg-white/5"
                      >
                        Create a reading list in Library →
                      </button>
                    ) : (
                      userLists.map((rl) => {
                        const included = rl.comicIds.includes(comic.id);
                        return (
                          <button
                            key={rl.id}
                            type="button"
                            onClick={() => toggleComicInReadingList(rl.id, comic.id)}
                            className="flex w-full cursor-pointer items-center justify-between rounded px-3 py-2 text-left text-xs text-slate-200 hover:bg-white/5"
                          >
                            <span className="truncate">{rl.name}</span>
                            <span className="text-[#F5C542]">{included ? 'Saved' : '+ Add'}</span>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-[#09090F] px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white"
              >
                <Share2 className="h-4 w-4" />
                Share Link
              </button>

              <button
                type="button"
                onClick={() => setReportOpen((p) => !p)}
                className="ml-auto inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-400 hover:text-rose-400"
              >
                <Flag className="h-3.5 w-3.5" />
                Report
              </button>
            </div>

            {reportOpen && (
              <div className="mt-4 rounded-lg border border-rose-500/30 bg-[#09090F] p-4">
                <p className="text-xs font-semibold text-white">Report Issue to Moderation</p>
                <textarea
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  rows={2}
                  placeholder="Describe copyright concern, guideline violation, or broken file..."
                  className="mt-2 w-full rounded-lg border border-white/10 bg-[#151521] p-2.5 text-xs text-white focus:border-rose-400 focus:outline-none"
                />
                <div className="mt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReportOpen(false)}
                    className="cursor-pointer rounded px-3 py-1.5 text-xs text-slate-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      submitReport('COMIC', comic.id, comic.title, reportReason);
                      setReportReason('');
                      setReportOpen(false);
                    }}
                    className="cursor-pointer rounded bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Submit Report
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Reviews & Comments */}
          <div className="grid grid-cols-1 gap-8 pt-4 md:grid-cols-2">
            {/* Reviews */}
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-white">Reader Reviews</h2>

              <form
                onSubmit={handleReviewSubmit}
                className="space-y-3 rounded-xl border border-white/10 bg-[#151521] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300">Rate this issue</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setRevRating(n)}
                        className="cursor-pointer p-0.5"
                        aria-label={`Rate ${n} stars`}
                      >
                        <Star
                          className={`h-4 w-4 ${
                            n <= revRating ? 'fill-[#F5C542] text-[#F5C542]' : 'text-slate-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                  placeholder="Review headline"
                  className="w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2 text-xs text-white focus:border-[#8B5CF6] focus:outline-none"
                />
                <textarea
                  value={revBody}
                  onChange={(e) => setRevBody(e.target.value)}
                  rows={2}
                  placeholder="Share your critique of the story and artwork..."
                  className="w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2 text-xs text-white focus:border-[#8B5CF6] focus:outline-none"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7C3AED]"
                >
                  Post Review
                </button>
              </form>

              <div className="space-y-3">
                {reviews.length === 0 ? (
                  <p className="text-xs text-slate-500">No reviews yet. Be the first to review.</p>
                ) : (
                  reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-white/10 bg-[#151521] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-white">{rev.title}</span>
                        <span className="font-mono-tabular text-xs text-[#F5C542]">
                          {rev.rating}.0 / 5
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{rev.body}</p>
                      <p className="mt-2 text-[11px] text-slate-500">
                        {rev.username} · {new Date(rev.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Comments */}
            <section className="space-y-4">
              <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
                <MessageSquare className="h-5 w-5 text-[#8B5CF6]" /> Discussion
              </h2>

              <form
                onSubmit={handleCommentSubmit}
                className="space-y-3 rounded-xl border border-white/10 bg-[#151521] p-4"
              >
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={2}
                  placeholder="Leave a comment for the creator and readers..."
                  className="w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2 text-xs text-white focus:border-[#8B5CF6] focus:outline-none"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded-lg border border-white/15 bg-[#09090F] px-4 py-2 text-xs font-semibold text-white hover:border-[#8B5CF6]"
                >
                  Add Comment
                </button>
              </form>

              <div className="space-y-3">
                {comments.length === 0 ? (
                  <p className="text-xs text-slate-500">No comments yet.</p>
                ) : (
                  comments.map((cmt) => (
                    <div
                      key={cmt.id}
                      className="rounded-xl border border-white/10 bg-[#151521] p-4"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-white">
                          {cmt.username}
                          {cmt.userTier !== 'FREE' && (
                            <span className="ml-2 text-[#F5C542]">{cmt.userTier}</span>
                          )}
                        </span>
                        <span className="text-slate-500">
                          {new Date(cmt.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{cmt.body}</p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
