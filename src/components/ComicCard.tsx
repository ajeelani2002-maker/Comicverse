import { Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../services/paymentService';
import { Comic } from '../types/database';
import { ComicCover } from './ComicCover';

interface ComicCardProps {
  comic: Comic;
  showDescription?: boolean;
}

export function ComicCard({ comic, showDescription = false }: ComicCardProps) {
  const { navigate, canReadComic } = useApp();
  const unlocked = canReadComic(comic);

  const accessLabel =
    comic.accessType === 'FREE'
      ? 'Free'
      : comic.accessType === 'VIP'
        ? 'VIP Exclusive'
        : comic.accessType === 'PRO'
          ? 'PRO Edition'
          : unlocked
            ? 'Owned'
            : formatCurrency(comic.priceCents);

  const accessColor =
    comic.accessType === 'VIP' || comic.accessType === 'PRO'
      ? 'text-[#F5C542]'
      : comic.accessType === 'FREE' || unlocked
        ? 'text-emerald-400'
        : 'text-white';

  return (
    <article
      onClick={() => navigate(`/comic/${comic.id}`)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-white/10 bg-[#151521] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#8B5CF6]/50"
    >
      <ComicCover
        coverUrl={comic.coverUrl}
        svgCoverKey={comic.svgCoverKey}
        title={comic.title}
        category={comic.category}
        creatorName={comic.creatorDisplayName}
      />

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span className="truncate">{comic.category}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{comic.pageCount} pp</span>
          </div>

          <h3 className="mt-1.5 line-clamp-1 text-base font-semibold text-white group-hover:text-[#8B5CF6] transition-colors">
            {comic.title}
          </h3>

          <p className="mt-0.5 truncate text-xs text-slate-400">{comic.creatorDisplayName}</p>

          {showDescription && (
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-400">
              {comic.description}
            </p>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
          <span className={`font-mono-tabular text-sm font-semibold ${accessColor}`}>
            {accessLabel}
          </span>
          <span className="inline-flex items-center gap-1 font-mono-tabular text-xs text-slate-300">
            <Star className="h-3.5 w-3.5 fill-[#F5C542] text-[#F5C542]" />
            {comic.ratingAvg.toFixed(1)}
          </span>
        </div>
      </div>
    </article>
  );
}
