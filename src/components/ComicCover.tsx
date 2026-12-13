import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface ComicCoverProps {
  coverUrl: string | null;
  svgCoverKey?: string;
  title: string;
  category: string;
  creatorName: string;
  className?: string;
}

function SvgEditorialCover({
  svgKey,
  title,
  category,
  creatorName,
}: {
  svgKey?: string;
  title: string;
  category: string;
  creatorName: string;
}) {
  const palettes: Record<string, { bg: string; accent: string; secondary: string }> = {
    action_courier: { bg: '#11111D', accent: '#8B5CF6', secondary: '#38BDF8' },
    adventure_atlas: { bg: '#141118', accent: '#F5C542', secondary: '#8B5CF6' },
    comedy_orbit: { bg: '#101522', accent: '#34D399', secondary: '#F5C542' },
    romance_solstice: { bg: '#1A111B', accent: '#FB7185', secondary: '#F5C542' },
    custom_uploaded: { bg: '#151521', accent: '#8B5CF6', secondary: '#F5C542' },
  };
  const pal = palettes[svgKey || 'custom_uploaded'] || palettes.custom_uploaded;

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-5"
      style={{
        background: `radial-gradient(circle at 80% 20%, ${pal.accent}33, transparent 55%), linear-gradient(165deg, ${pal.bg} 0%, #09090F 100%)`,
      }}
    >
      <svg
        viewBox="0 0 300 400"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
        aria-hidden="true"
      >
        <defs>
          <pattern id={`grid_${svgKey || 'def'}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="300" height="400" fill={`url(#grid_${svgKey || 'def'})`} />
        <circle cx="215" cy="125" r="78" fill="none" stroke={pal.accent} strokeWidth="2" opacity="0.7" />
        <circle cx="215" cy="125" r="52" fill={pal.secondary} opacity="0.16" />
        <path
          d="M20 310 L115 215 L175 265 L280 155"
          fill="none"
          stroke={pal.secondary}
          strokeWidth="2.5"
          opacity="0.7"
        />
        <polygon points="45,360 150,240 255,360" fill={pal.accent} opacity="0.15" />
      </svg>

      <div className="relative z-10 flex items-center justify-between text-[11px] font-medium uppercase tracking-widest text-slate-300">
        <span>{category}</span>
        <BookOpen className="h-3.5 w-3.5 text-slate-400" />
      </div>

      <div className="relative z-10 space-y-2 border-t border-white/15 pt-4">
        <h4 className="font-display text-2xl font-bold leading-tight text-white">{title}</h4>
        <p className="text-xs text-slate-300">By {creatorName}</p>
      </div>
    </div>
  );
}

export function ComicCover({
  coverUrl,
  svgCoverKey,
  title,
  category,
  creatorName,
  className = '',
}: ComicCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const needsZoomCrop = coverUrl?.includes('cover_apex_vanguard');

  if (!coverUrl || imgFailed) {
    return (
      <div className={`relative aspect-[3/4] w-full overflow-hidden bg-[#151521] ${className}`}>
        <SvgEditorialCover
          svgKey={svgCoverKey}
          title={title}
          category={category}
          creatorName={creatorName}
        />
      </div>
    );
  }

  return (
    <div className={`relative aspect-[3/4] w-full overflow-hidden bg-[#151521] ${className}`}>
      <img
        src={coverUrl}
        alt={`${title} comic cover`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
          needsZoomCrop ? 'scale-[1.12] group-hover:scale-[1.15]' : ''
        }`}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#09090F]/80 via-[#09090F]/25 to-transparent" />
    </div>
  );
}
