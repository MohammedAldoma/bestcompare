import { useEffect, useState } from 'react';
import {
  Camera,
  Coffee,
  Headphones,
  Laptop,
  Monitor,
  Mouse,
  Package,
  Smartphone,
  Speaker,
  Watch,
  Wind,
} from 'lucide-react';
import {
  buildProductImageQuery,
  fetchRealProductImage,
  sanitizeImageUrl,
} from '../utils/imageFetcher';

interface ProductVisualProps {
  src?: string;
  manualOverrideUrl?: string;
  imageQuery?: string;
  category?: string;
  articleLang?: string;
  alt: string;
  rank: number;
  brand: string;
  name: string;
  aspectClass?: string;
}

function getCategoryIcon(category: string, name: string) {
  const text = `${category} ${name}`.toLowerCase();
  if (/headphone|earbud|airpod|shokz|jabra|bose|audio|سماع/.test(text)) return Headphones;
  if (/desk|monitor|table|مكتب|شاش/.test(text)) return Monitor;
  if (/mouse|mice|keyboard|ماوس|فأر|كيبورد/.test(text)) return Mouse;
  if (/laptop|macbook|notebook|computer|لابتوب|حاسوب/.test(text)) return Laptop;
  if (/camera|lens|webcam|كاميرا/.test(text)) return Camera;
  if (/coffee|espresso|kettle|قهو|إسبريسو/.test(text)) return Coffee;
  if (/air|purifier|fan|humidifier|تنقي|هواء/.test(text)) return Wind;
  if (/watch|tracker|garmin|fitbit|ساع/.test(text)) return Watch;
  if (/phone|charger|powerbank|هاتف|شاحن/.test(text)) return Smartphone;
  if (/speaker|soundbar|مكبر/.test(text)) return Speaker;
  return Package;
}

export function ProductVisual({
  src,
  manualOverrideUrl,
  imageQuery,
  category = '',
  articleLang = 'en',
  alt,
  rank,
  brand,
  name,
  aspectClass = 'aspect-[16/9] max-h-64 md:max-h-72',
}: ProductVisualProps) {
  const safeOverride = sanitizeImageUrl(manualOverrideUrl);
  const safeFallback = sanitizeImageUrl(src);
  const query = buildProductImageQuery({ imageQuery, name, brand, category });

  const [resolvedUrl, setResolvedUrl] = useState<string>(safeOverride || '');
  const [sourceTag, setSourceTag] = useState<'override' | 'openverse' | 'wikimedia' | 'fallback' | 'placeholder' | 'loading'>(
    safeOverride ? 'override' : 'loading'
  );
  const [triedFallback, setTriedFallback] = useState(false);

  useEffect(() => {
    let active = true;
    if (safeOverride) {
      setResolvedUrl(safeOverride);
      setSourceTag('override');
      setTriedFallback(false);
      return;
    }

    setResolvedUrl('');
    setSourceTag('loading');
    setTriedFallback(false);

    fetchRealProductImage(query, Math.max(0, rank - 1)).then((res) => {
      if (!active) return;
      if (res?.url) {
        setResolvedUrl(res.url);
        setSourceTag(res.source);
      } else if (safeFallback) {
        setResolvedUrl(safeFallback);
        setSourceTag('fallback');
        setTriedFallback(true);
      } else {
        setSourceTag('placeholder');
      }
    });

    return () => {
      active = false;
    };
  }, [safeOverride, query, safeFallback, rank]);

  const handleImgError = () => {
    if (!triedFallback && safeFallback && resolvedUrl !== safeFallback) {
      setTriedFallback(true);
      setResolvedUrl(safeFallback);
      setSourceTag('fallback');
    } else {
      setResolvedUrl('');
      setSourceTag('placeholder');
    }
  };

  if (sourceTag === 'loading') {
    return (
      <div
        aria-busy="true"
        aria-label={alt}
        className={`${aspectClass} w-full rounded-xl bc-skeleton overflow-hidden`}
      />
    );
  }

  if (resolvedUrl && sourceTag !== 'placeholder') {
    return (
      <div
        className={`${aspectClass} w-full rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden relative flex items-center justify-center`}
      >
        <img
          src={resolvedUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={handleImgError}
          className="w-full h-full object-cover object-center rounded-xl transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  // Compact clean fallback (180-220px tall, subtle gradient, category icon, never a giant grid wall)
  const CategoryIcon = getCategoryIcon(category, name);
  const unavailableText =
    articleLang === 'ar' ? 'معاينة الصورة غير متاحة' : 'Image preview unavailable';

  return (
    <div
      className="w-full h-[188px] sm:h-[208px] max-h-64 rounded-xl bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50/70 dark:from-slate-800 dark:via-slate-800/95 dark:to-slate-900 border border-slate-200/80 dark:border-slate-700/70 p-4 flex flex-col justify-between overflow-hidden"
    >
      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="font-data font-semibold">#{String(rank).padStart(2, '0')}</span>
        <span className="truncate font-medium max-w-[75%]">{brand}</span>
      </div>

      <div className="flex flex-col items-center justify-center text-center gap-2 my-auto px-2">
        <div className="w-11 h-11 rounded-xl bg-white dark:bg-slate-700/70 border border-slate-200 dark:border-slate-600/70 flex items-center justify-center text-[#1d4ed8] dark:text-blue-300 shadow-xs">
          <CategoryIcon className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 max-w-full">
          <p className="text-sm font-bold text-[#0b1b3a] dark:text-white leading-snug line-clamp-1">
            {name}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {unavailableText}
          </p>
        </div>
      </div>

      <div className="text-[10px] font-semibold tracking-wider uppercase text-center text-slate-400 dark:text-slate-500">
        BestCompare
      </div>
    </div>
  );
}
