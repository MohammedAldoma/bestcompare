import { Star } from 'lucide-react';
import { formatLocalizedNumber, type LanguageCode } from '../i18n/languages';

interface RatingStarsProps {
  rating: number;
  reviewCount?: number;
  reviewsLabel?: string;
  lang?: LanguageCode;
  size?: 'sm' | 'md';
}

export function RatingStars({
  rating,
  reviewCount,
  reviewsLabel,
  lang = 'en',
  size = 'sm',
}: RatingStarsProps) {
  const iconSize = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';
  const filledCount = Math.round(rating);

  return (
    <div className="inline-flex items-center gap-1.5" aria-label={`${rating} out of 5`}>
      <div className="inline-flex items-center gap-0.5 text-amber-500">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className={`${iconSize} ${
              i <= filledCount
                ? 'fill-amber-400 text-amber-500'
                : 'fill-slate-200 text-slate-300 dark:fill-slate-700 dark:text-slate-600'
            }`}
            aria-hidden="true"
          />
        ))}
      </div>
      <span className="font-data text-sm font-semibold text-slate-900 dark:text-slate-100">
        {rating.toFixed(1)}
      </span>
      {typeof reviewCount === 'number' && reviewsLabel && (
        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          ({formatLocalizedNumber(reviewCount, lang)} {reviewsLabel})
        </span>
      )}
    </div>
  );
}
