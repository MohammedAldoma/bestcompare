import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Language, PageId } from '../types/comparison';

interface BreadcrumbStep {
  label: string;
  pageId?: PageId;
}

interface BreadcrumbsProps {
  lang: Language;
  items: BreadcrumbStep[];
  onNavigate: (pageId: PageId) => void;
}

export function Breadcrumbs({ lang, items, onNavigate }: BreadcrumbsProps) {
  const Sep = lang === 'ar' ? ChevronLeft : ChevronRight;
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-slate-500 dark:text-slate-400">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={idx} className="inline-flex items-center gap-1.5">
              {idx > 0 && <Sep className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600" aria-hidden="true" />}
              {item.pageId && !isLast ? (
                <button
                  type="button"
                  onClick={() => onNavigate(item.pageId!)}
                  className="hover:text-[#0b1b3a] dark:hover:text-white transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ) : (
                <span className={isLast ? 'font-medium text-slate-800 dark:text-slate-200' : ''}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
