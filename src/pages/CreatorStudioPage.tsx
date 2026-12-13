import React, { useMemo, useState } from 'react';
import { BarChart3, Edit3, FileText, Image as ImageIcon, PlusCircle, Trash2, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../services/paymentService';
import { extractPdfMetadata } from '../services/pdfStorage';
import { Comic, ComicAccessType, ComicCategory } from '../types/database';

export function CreatorStudioPage() {
  const {
    currentUser,
    currentCreator,
    state,
    navigate,
    publishComic,
    updateComicDetails,
    deleteOwnComic,
    submitCreatorApplication,
    pushToast,
  } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ComicCategory>('Sci-fi');
  const [accessType, setAccessType] = useState<ComicAccessType>('FREE');
  const [priceDollars, setPriceDollars] = useState('4.99');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfPages, setPdfPages] = useState<number>(0);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);

  const [editingComic, setEditingComic] = useState<Comic | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPrice, setEditPrice] = useState('0');

  const [appSummary, setAppSummary] = useState('');
  const [appSample, setAppSample] = useState('');

  const myComics = useMemo(() => {
    if (!currentUser) return [];
    return state.comics.filter(
      (c) =>
        (currentCreator && c.creatorId === currentCreator.id) ||
        c.creatorUsername === currentUser.username
    );
  }, [currentUser, currentCreator, state.comics]);

  const myTransactions = useMemo(() => {
    if (!currentUser) return [];
    return state.transactions.filter(
      (t) =>
        t.itemType === 'COMIC' &&
        (t.creatorUsername === currentUser.username ||
          (currentCreator && t.creatorId === currentCreator.id))
    );
  }, [currentUser, currentCreator, state.transactions]);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-white">Creator Studio</h1>
        <p className="mt-2 text-sm text-slate-400">
          Every registered COMICVERSE user can publish digital PDF comics and earn 50% of sales.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="cursor-pointer rounded-lg bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="cursor-pointer rounded-lg border border-white/15 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Register
          </button>
        </div>
      </div>
    );
  }

  const handlePdfSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      pushToast('Please select a valid PDF comic file.', 'error');
      return;
    }
    try {
      const meta = await extractPdfMetadata(file);
      setPdfFile(file);
      setPdfPages(meta.pageCount);
      pushToast(`PDF loaded: ${meta.pageCount} pages detected.`, 'success');
    } catch {
      pushToast('Could not parse PDF file. Ensure it is a valid PDF.', 'error');
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfFile) {
      pushToast('Please upload a PDF file for your comic.', 'error');
      return;
    }
    if (!title.trim() || !description.trim()) {
      pushToast('Title and description are required.', 'error');
      return;
    }
    const cents =
      accessType === 'PAID' ? Math.max(99, Math.round(parseFloat(priceDollars || '0') * 100)) : 0;

    setIsPublishing(true);
    const res = await publishComic({
      title,
      description,
      category,
      accessType,
      priceCents: cents,
      pdfFile,
      pageCount: Math.max(1, pdfPages),
      coverFile,
    });
    setIsPublishing(false);

    if (res.ok) {
      setTitle('');
      setDescription('');
      setPdfFile(null);
      setPdfPages(0);
      setCoverFile(null);
    } else if (res.error) {
      pushToast(res.error, 'error');
    }
  };

  const startEdit = (comic: Comic) => {
    setEditingComic(comic);
    setEditTitle(comic.title);
    setEditDesc(comic.description);
    setEditPrice((comic.priceCents / 100).toFixed(2));
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingComic) return;
    const cents =
      editingComic.accessType === 'PAID'
        ? Math.max(99, Math.round(parseFloat(editPrice || '0') * 100))
        : 0;
    updateComicDetails(editingComic.id, {
      title: editTitle,
      description: editDesc,
      priceCents: cents,
    });
    setEditingComic(null);
  };

  const totalSales = myComics.reduce((acc, c) => acc + c.salesCount, 0);
  const totalEarningsCents = myTransactions.reduce((acc, t) => acc + t.creatorShareCents, 0);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold text-white">Creator Studio</h1>
          <p className="mt-1 text-sm text-slate-400">
            Publish PDF comics, manage pricing, and track your 50% creator revenue share.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate(`/creator/${currentUser.username}`)}
          className="cursor-pointer rounded-lg border border-white/15 bg-[#151521] px-4 py-2 text-xs font-semibold text-white hover:border-[#8B5CF6]"
        >
          View Public Creator Page
        </button>
      </div>

      {/* Studio KPI Strip */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-[#151521] p-5">
          <p className="text-xs text-slate-400">Published Issues</p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-white">{myComics.length}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#151521] p-5">
          <p className="text-xs text-slate-400">Copies Sold</p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-white">{totalSales}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#151521] p-5">
          <p className="text-xs text-slate-400">Creator Earnings (50% Split)</p>
          <p className="mt-2 font-mono-tabular text-2xl font-bold text-[#F5C542]">
            {formatCurrency(totalEarningsCents)}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#151521] p-5">
          <p className="text-xs text-slate-400">Verification Status</p>
          <p className="mt-2 text-lg font-bold text-white">
            {currentCreator?.verifiedStatus || 'PENDING'}
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Publish Comic Form */}
        <form
          onSubmit={handlePublish}
          className="space-y-4 rounded-xl border border-white/10 bg-[#151521] p-6 lg:col-span-5"
        >
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
            <PlusCircle className="h-5 w-5 text-[#8B5CF6]" /> Publish New Comic
          </h2>

          <div>
            <label className="block text-xs font-medium text-slate-300">Comic Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Neon Horizon #1"
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#09090F] px-3.5 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">Description</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Synopsis and issue credits..."
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#09090F] p-3 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ComicCategory)}
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
              >
                {state.platformConfig.categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Release Model</label>
              <select
                value={accessType}
                onChange={(e) => setAccessType(e.target.value as ComicAccessType)}
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
              >
                <option value="FREE">Free to Read</option>
                <option value="PAID">Paid Marketplace</option>
                <option value="VIP">VIP Exclusive</option>
                <option value="PRO">PRO Edition</option>
              </select>
            </div>
          </div>

          {accessType === 'PAID' && (
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Price (USD) — 50% Creator / 50% COMICVERSE
              </label>
              <input
                type="number"
                min="0.99"
                step="0.01"
                value={priceDollars}
                onChange={(e) => setPriceDollars(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#09090F] px-3.5 py-2.5 font-mono-tabular text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>
          )}

          {/* Real PDF File Upload */}
          <div>
            <label className="block text-xs font-medium text-slate-300">Comic PDF File</label>
            <label className="mt-1.5 flex cursor-pointer items-center justify-between rounded-lg border border-dashed border-white/20 bg-[#09090F] px-4 py-3 text-xs text-slate-300 hover:border-[#8B5CF6]">
              <span className="flex items-center gap-2 truncate">
                <FileText className="h-4 w-4 text-[#8B5CF6]" />
                {pdfFile ? `${pdfFile.name} (${pdfPages} pages)` : 'Select PDF comic file...'}
              </span>
              <Upload className="h-4 w-4 shrink-0 text-slate-400" />
              <input type="file" accept=".pdf,application/pdf" onChange={handlePdfSelect} className="hidden" />
            </label>
          </div>

          {/* Cover Image Upload */}
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Cover Image (Optional — Editorial fallback used if omitted)
            </label>
            <label className="mt-1.5 flex cursor-pointer items-center justify-between rounded-lg border border-dashed border-white/20 bg-[#09090F] px-4 py-3 text-xs text-slate-300 hover:border-[#8B5CF6]">
              <span className="flex items-center gap-2 truncate">
                <ImageIcon className="h-4 w-4 text-[#F5C542]" />
                {coverFile ? coverFile.name : 'Upload PNG/JPG cover artwork...'}
              </span>
              <Upload className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={isPublishing}
            className="w-full cursor-pointer rounded-lg bg-[#8B5CF6] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7C3AED] disabled:opacity-50"
          >
            {isPublishing ? 'Publishing PDF...' : 'Publish Comic'}
          </button>
        </form>

        {/* Catalog Management + Sales Breakdown */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-white/10 bg-[#151521] p-6">
            <h2 className="font-display text-2xl font-bold text-white">Your Published Comics</h2>

            {editingComic && (
              <form
                onSubmit={saveEdit}
                className="mt-4 space-y-3 rounded-lg border border-[#8B5CF6]/40 bg-[#09090F] p-4"
              >
                <p className="text-xs font-semibold text-[#8B5CF6]">Editing: {editingComic.title}</p>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded border border-white/10 bg-[#151521] px-3 py-2 text-xs text-white"
                />
                <textarea
                  rows={2}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full rounded border border-white/10 bg-[#151521] p-2.5 text-xs text-white"
                />
                {editingComic.accessType === 'PAID' && (
                  <input
                    type="number"
                    step="0.01"
                    min="0.99"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-36 rounded border border-white/10 bg-[#151521] px-3 py-1.5 font-mono-tabular text-xs text-white"
                  />
                )}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="cursor-pointer rounded bg-[#8B5CF6] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingComic(null)}
                    className="cursor-pointer rounded px-3 py-1.5 text-xs text-slate-400"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {myComics.length === 0 ? (
              <p className="mt-4 text-sm text-slate-400">
                You have not published any comics yet. Upload your first PDF on the left.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-white/10">
                {myComics.map((c) => (
                  <div key={c.id} className="flex flex-wrap items-center justify-between gap-4 py-3.5">
                    <div>
                      <button
                        type="button"
                        onClick={() => navigate(`/comic/${c.id}`)}
                        className="cursor-pointer text-sm font-semibold text-white hover:text-[#8B5CF6]"
                      >
                        {c.title}
                      </button>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {c.category} · {c.accessType}
                        {c.accessType === 'PAID' ? ` (${formatCurrency(c.priceCents)})` : ''} ·{' '}
                        <span className="font-mono-tabular">{c.salesCount} sales</span> ·{' '}
                        <span className="font-mono-tabular">{c.pageCount} pp</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(c)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-white/10 bg-[#09090F] px-2.5 py-1.5 text-xs text-slate-200 hover:border-[#8B5CF6]"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteOwnComic(c.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-500/30 bg-[#09090F] px-2.5 py-1.5 text-xs text-rose-300 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Creator Sales & Earnings Ledger */}
          <div className="rounded-xl border border-white/10 bg-[#151521] p-6">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
              <BarChart3 className="h-5 w-5 text-[#F5C542]" /> Sales & 50% Earnings Ledger
            </h2>
            {myTransactions.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">No paid comic transactions recorded yet.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400">
                      <th className="py-2 pr-3 font-medium">Comic</th>
                      <th className="py-2 pr-3 font-medium">Buyer</th>
                      <th className="py-2 pr-3 font-medium text-right">Gross</th>
                      <th className="py-2 pr-3 font-medium text-right">Your 50%</th>
                      <th className="py-2 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {myTransactions.map((t) => (
                      <tr key={t.id}>
                        <td className="py-2.5 pr-3 font-medium text-white">{t.itemTitle}</td>
                        <td className="py-2.5 pr-3 text-slate-300">{t.username}</td>
                        <td className="py-2.5 pr-3 text-right font-mono-tabular text-slate-300">
                          {formatCurrency(t.grossAmountCents)}
                        </td>
                        <td className="py-2.5 pr-3 text-right font-mono-tabular font-semibold text-[#F5C542]">
                          {formatCurrency(t.creatorShareCents)}
                        </td>
                        <td className="py-2.5 text-right text-slate-400">{t.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Creator Verification Application */}
          {currentCreator?.verifiedStatus !== 'VERIFIED' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitCreatorApplication(appSummary, appSample);
                setAppSummary('');
                setAppSample('');
              }}
              className="space-y-3 rounded-xl border border-white/10 bg-[#151521] p-6"
            >
              <h3 className="font-display text-xl font-bold text-white">
                Apply for Verified Creator Badge
              </h3>
              <input
                type="text"
                required
                value={appSample}
                onChange={(e) => setAppSample(e.target.value)}
                placeholder="Flagship series title"
                className="w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2 text-xs text-white"
              />
              <textarea
                required
                rows={2}
                value={appSummary}
                onChange={(e) => setAppSummary(e.target.value)}
                placeholder="Brief portfolio summary for admin review..."
                className="w-full rounded-lg border border-white/10 bg-[#09090F] p-2.5 text-xs text-white"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white"
              >
                Submit Application
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
