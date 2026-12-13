import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Crown,
  Lock,
  Maximize2,
  Minimize2,
  Share2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type * as pdfjsLib from 'pdfjs-dist';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../services/paymentService';
import {
  getBinaryBlob,
  getPdfDocumentFromBlob,
  renderPdfPageToCanvas,
} from '../services/pdfStorage';
import { ComicPage } from '../types/database';

function IllustratedComicPageView({
  page,
  coverUrl,
  comicTitle,
}: {
  page: ComicPage;
  coverUrl: string | null;
  comicTitle: string;
}) {
  const [bg, accent, secondary] = page.palette;

  return (
    <div
      className="relative mx-auto flex aspect-[3/4] w-full max-w-[740px] flex-col justify-between overflow-hidden rounded-lg border-2 border-white/15 p-5 shadow-2xl sm:p-7"
      style={{
        background: `linear-gradient(155deg, ${bg} 0%, #09090F 100%)`,
      }}
    >
      {/* Top Panel Strip */}
      <div className="flex items-center justify-between border-b border-white/15 pb-3">
        <span className="text-xs font-semibold uppercase tracking-widest text-slate-300">
          {comicTitle}
        </span>
        <span className="font-mono-tabular text-xs text-[#F5C542]">PAGE {page.pageNumber}</span>
      </div>

      {/* Graphic Novel Multi-Panel Grid */}
      <div className="my-4 grid flex-1 grid-cols-12 grid-rows-6 gap-3">
        {/* Panel 1: Main Visual Frame */}
        <div
          className="relative col-span-12 row-span-4 overflow-hidden rounded border border-white/20 p-4"
          style={{
            background: `radial-gradient(circle at 75% 25%, ${accent}44, transparent 60%), #0d0e18`,
          }}
        >
          {coverUrl && page.pageNumber === 1 && (
            <img
              src={coverUrl}
              alt={page.panelTitle}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
          )}
          <svg
            viewBox="0 0 600 300"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
            aria-hidden="true"
          >
            <path d="M0 240 L160 150 L310 210 L460 110 L600 190 L600 300 L0 300 Z" fill={accent} opacity="0.18" />
            <circle cx={80 + page.pageNumber * 65} cy="90" r="36" fill={secondary} opacity="0.3" />
            <line x1="0" y1="60" x2="600" y2="110" stroke={secondary} strokeWidth="1" opacity="0.25" />
          </svg>

          <div className="relative z-10 inline-block rounded border border-white/20 bg-[#09090F]/90 px-3 py-1.5 text-xs font-medium text-[#F5C542]">
            {page.panelTitle}
          </div>

          <div className="relative z-10 mt-4 max-w-md rounded-lg border border-white/15 bg-[#151521]/95 p-3.5 text-xs leading-relaxed text-slate-100 shadow-lg">
            {page.sceneCaption}
          </div>
        </div>

        {/* Panel 2 & 3: Dialogue Speech Balloons */}
        {page.dialogue.map((d, idx) => (
          <div
            key={idx}
            className="col-span-12 row-span-2 flex flex-col justify-center rounded border border-white/20 bg-[#151521]/90 p-4 sm:col-span-6"
          >
            <span className="text-[11px] font-bold tracking-wider text-[#8B5CF6]">
              {d.speaker}
            </span>
            <p className="mt-1.5 text-sm font-medium leading-snug text-white">{d.line}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] text-slate-400">
        <span>COMICVERSE Digital Reader</span>
        <span className="font-mono-tabular">Issue Page {page.pageNumber}</span>
      </div>
    </div>
  );
}

export function ComicReaderPage({ comicId }: { comicId: string }) {
  const {
    state,
    navigate,
    currentUser,
    canReadComic,
    openCheckout,
    toggleBookmarkPage,
    updateReadingProgress,
    pushToast,
  } = useApp();

  const comic = useMemo(() => state.comics.find((c) => c.id === comicId), [state.comics, comicId]);

  const savedProgress = useMemo(() => {
    if (!currentUser || !comic) return 1;
    const found = state.readingProgress.find(
      (rp) => rp.userId === currentUser.id && rp.comicId === comic.id
    );
    return found ? Math.min(Math.max(1, found.lastPage), comic.pageCount) : 1;
  }, [currentUser, comic, state.readingProgress]);

  const [currentPage, setCurrentPage] = useState<number>(savedProgress);
  const [zoom, setZoom] = useState<number>(state.readerSettings.defaultZoom || 1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const readerContainerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const unlocked = comic ? canReadComic(comic) : false;

  // Load real PDF from IndexedDB if this comic has an uploaded PDF
  useEffect(() => {
    let active = true;
    let loadedDoc: pdfjsLib.PDFDocumentProxy | null = null;

    async function loadPdf() {
      if (!comic || !unlocked || !comic.hasUploadedPdf) {
        setPdfDoc(null);
        return;
      }
      setLoadingPdf(true);
      setPdfError(null);
      try {
        const blob = await getBinaryBlob(comic.pdfStorageKey);
        if (!blob) {
          if (active) setPdfError('Uploaded PDF file was not found in local IndexedDB storage.');
          return;
        }
        const doc = await getPdfDocumentFromBlob(blob);
        loadedDoc = doc;
        if (active) {
          setPdfDoc(doc);
        } else {
          await doc.cleanup();
        }
      } catch (err) {
        if (active) {
          setPdfError(err instanceof Error ? err.message : 'Unable to decode PDF file.');
        }
      } finally {
        if (active) setLoadingPdf(false);
      }
    }

    loadPdf();
    return () => {
      active = false;
      if (loadedDoc) loadedDoc.cleanup().catch(() => {});
    };
  }, [comic, unlocked]);

  // Render current PDF page to canvas when pdfDoc / currentPage / zoom changes
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    renderPdfPageToCanvas(pdfDoc, currentPage, canvasRef.current, 1.25 * zoom).catch((err) => {
      setPdfError(err instanceof Error ? err.message : 'Failed to render PDF page.');
    });
  }, [pdfDoc, currentPage, zoom]);

  // Persist reading progress
  useEffect(() => {
    if (comic && unlocked) {
      updateReadingProgress(comic.id, currentPage, comic.pageCount);
    }
  }, [comic, unlocked, currentPage, updateReadingProgress]);

  const totalPages = pdfDoc ? pdfDoc.numPages : comic?.pageCount || 1;

  const goPrev = useCallback(() => {
    setCurrentPage((p) => Math.max(1, p - 1));
  }, []);

  const goNext = useCallback(() => {
    setCurrentPage((p) => Math.min(totalPages, p + 1));
  }, [totalPages]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev]);

  const toggleFullscreen = () => {
    if (!readerContainerRef.current) return;
    if (!document.fullscreenElement) {
      readerContainerRef.current.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  if (!comic) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-white">Comic Unavailable</h1>
        <button
          type="button"
          onClick={() => navigate('/explore')}
          className="mt-4 cursor-pointer rounded-lg bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Return to Explore
        </button>
      </div>
    );
  }

  // Strict Paid / VIP Access Gate
  if (!unlocked) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-2xl border border-white/10 bg-[#151521] p-8">
          <Lock className="mx-auto h-10 w-10 text-[#F5C542]" />
          <h1 className="mt-4 font-display text-3xl font-bold text-white">
            {comic.accessType === 'PAID'
              ? 'Purchase Required to Read'
              : `${comic.accessType} Membership Required`}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Access to <span className="font-semibold text-white">{comic.title}</span> is restricted.
            In production, private PDF pages are served exclusively via short-lived signed URLs
            after server verification.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {comic.accessType === 'PAID' ? (
              <button
                type="button"
                onClick={() =>
                  openCheckout({
                    itemType: 'COMIC',
                    itemId: comic.id,
                    title: comic.title,
                    subtitle: `Digital Comic by ${comic.creatorDisplayName}`,
                    priceCents: comic.priceCents,
                    creatorId: comic.creatorId,
                    creatorUsername: comic.creatorUsername,
                  })
                }
                className="cursor-pointer rounded-lg bg-[#F5C542] px-5 py-2.5 text-sm font-bold text-[#09090F]"
              >
                Unlock for {formatCurrency(comic.priceCents)}
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  navigate(comic.accessType === 'PRO' ? '/membership/pro' : '/membership/vip')
                }
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#F5C542] px-5 py-2.5 text-sm font-bold text-[#09090F]"
              >
                <Crown className="h-4 w-4" />
                Upgrade to {comic.accessType}
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate(`/comic/${comic.id}`)}
              className="cursor-pointer rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-white"
            >
              Back to Details
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isPageBookmarked =
    !!currentUser &&
    state.bookmarks.some(
      (b) => b.userId === currentUser.id && b.comicId === comic.id && b.pageNumber === currentPage
    );

  const seedPages = state.comicPages.filter((p) => p.comicId === comic.id);
  const currentSeedPage = seedPages.find((p) => p.pageNumber === currentPage) || seedPages[0];

  const handleSharePage = async () => {
    const link = `${window.location.origin}/#/reader/${comic.id}`;
    try {
      await navigator.clipboard.writeText(link);
      pushToast(`Copied link to ${comic.title} (Page ${currentPage}).`, 'success');
    } catch {
      pushToast(`Reader link: ${link}`, 'info');
    }
  };

  return (
    <div ref={readerContainerRef} className="min-h-screen bg-[#09090F] pb-12">
      {/* Reader Toolbar */}
      <div className="sticky top-0 z-30 border-b border-white/10 bg-[#151521]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(`/comic/${comic.id}`)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-[#09090F] px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" /> Exit Reader
            </button>
            <div>
              <h1 className="max-w-[200px] truncate text-sm font-semibold text-white sm:max-w-sm">
                {comic.title}
              </h1>
              <p className="text-[11px] text-slate-400">
                {comic.hasUploadedPdf ? 'PDF Document Renderer' : 'Illustrated Issue'}
              </p>
            </div>
          </div>

          {/* Page Navigation */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              disabled={currentPage <= 1}
              className="cursor-pointer rounded-lg border border-white/10 bg-[#09090F] p-2 text-slate-200 hover:border-[#8B5CF6] disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[96px] text-center font-mono-tabular text-xs font-medium text-white">
              Page {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={goNext}
              disabled={currentPage >= totalPages}
              className="cursor-pointer rounded-lg border border-white/10 bg-[#09090F] p-2 text-slate-200 hover:border-[#8B5CF6] disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Zoom, Bookmark, Share, Fullscreen */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
              className="cursor-pointer rounded-lg border border-white/10 bg-[#09090F] p-2 text-slate-300 hover:text-white"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="font-mono-tabular text-xs text-slate-300">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.0, Number((z + 0.15).toFixed(2))))}
              className="cursor-pointer rounded-lg border border-white/10 bg-[#09090F] p-2 text-slate-300 hover:text-white"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => toggleBookmarkPage(comic.id, currentPage)}
              className={`cursor-pointer rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
                isPageBookmarked
                  ? 'border-[#F5C542]/50 bg-[#F5C542]/15 text-[#F5C542]'
                  : 'border-white/10 bg-[#09090F] text-slate-300 hover:text-white'
              }`}
              aria-label="Bookmark page"
            >
              <Bookmark className={`h-4 w-4 ${isPageBookmarked ? 'fill-[#F5C542]' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handleSharePage}
              className="cursor-pointer rounded-lg border border-white/10 bg-[#09090F] p-2 text-slate-300 hover:text-white"
              aria-label="Share comic link"
            >
              <Share2 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="cursor-pointer rounded-lg border border-white/10 bg-[#09090F] p-2 text-slate-300 hover:text-white"
              aria-label="Toggle fullscreen"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Main Reader Canvas */}
      <div className="mx-auto mt-6 flex max-w-[1440px] flex-col items-center px-4">
        {loadingPdf && (
          <div className="rounded-xl border border-white/10 bg-[#151521] p-12 text-center text-sm text-slate-300">
            Loading PDF document pages...
          </div>
        )}

        {pdfError && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-center text-sm text-rose-200">
            {pdfError}
          </div>
        )}

        {!loadingPdf && !pdfError && comic.hasUploadedPdf && (
          <div className="overflow-auto rounded-xl border border-white/10 bg-[#151521] p-4 shadow-2xl">
            <canvas ref={canvasRef} className="mx-auto block rounded" />
          </div>
        )}

        {!comic.hasUploadedPdf && currentSeedPage && (
          <div
            className="w-full transition-transform duration-150"
            style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
          >
            <IllustratedComicPageView
              page={currentSeedPage}
              coverUrl={comic.coverUrl}
              comicTitle={comic.title}
            />
          </div>
        )}

        {/* Quick Page Strip */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => setCurrentPage(pageNum)}
              className={`cursor-pointer rounded-md px-3 py-1.5 font-mono-tabular text-xs font-medium transition-colors ${
                pageNum === currentPage
                  ? 'bg-[#8B5CF6] text-white'
                  : 'border border-white/10 bg-[#151521] text-slate-300 hover:text-white'
              }`}
            >
              {pageNum}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
