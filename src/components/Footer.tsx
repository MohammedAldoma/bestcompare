import { useRef } from "react";
import { getUiStrings } from "../i18n/translations";
import type { ComparisonPage, Language, PageId } from "../types/comparison";
import {
  getEffectiveArticleLang,
  getTextDir,
  pickText,
} from "../types/comparison";
import { getLegalFooterNav, getPrimaryNav } from "../utils/i18n";

interface FooterProps {
  lang: Language;
  comparisons: ComparisonPage[];
  activeComparisonId: string;
  onNavigate: (page: PageId) => void;
  onSelectComparison: (id: string) => void;
  onRequestAdmin: () => void;
}

export function Footer({
  lang,
  comparisons,
  activeComparisonId,
  onNavigate,
  onSelectComparison,
  onRequestAdmin,
}: FooterProps) {
  const s = getUiStrings(lang);
  const primaryNav = getPrimaryNav(lang);
  const legalNav = getLegalFooterNav(lang);

  // Discreet 5-click trigger on the copyright year (no visible hint or button styling)
  const clickTimestampsRef = useRef<number[]>([]);
  const handleYearClick = () => {
    const now = Date.now();
    const recent = clickTimestampsRef.current.filter((t) => now - t < 3000);
    recent.push(now);
    if (recent.length >= 5) {
      clickTimestampsRef.current = [];
      onRequestAdmin();
    } else {
      clickTimestampsRef.current = recent;
    }
  };

  // Split copyright copy around "2026" so the year can quietly accept the 5-click trigger
  const yearMatch = s.copyright.match(/(.*?)(2026)(.*)/);

  return (
    <footer className="bg-[#071329] dark:bg-[#040a16] text-slate-300 mt-16 sm:mt-20 border-t border-slate-800">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12 sm:py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-start">
        <div className="min-w-0 space-y-3">
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="text-xl font-bold text-white tracking-tight break-words text-start cursor-pointer hover:text-blue-300 transition-colors"
          >
            {s.brand}
          </button>
          <p className="text-sm leading-relaxed text-slate-300/90 break-words">
            {s.disclosureBanner}
          </p>
          <p className="text-xs leading-relaxed text-slate-400 break-words border-t border-slate-800/80 pt-3">
            As an Amazon Associate, I earn from qualifying purchases.
          </p>
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-white mb-3.5 break-words">
            {s.footerExplore}
          </h3>
          <ul className="space-y-2.5 text-sm">
            {primaryNav.map((item) => (
              <li key={item.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="text-start text-slate-300 hover:text-white transition-colors cursor-pointer break-words"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-white mb-3.5 break-words">
            {s.footerLegal}
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm">
            {legalNav.map((item) => (
              <li key={item.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="text-start text-slate-300 hover:text-white transition-colors cursor-pointer break-words"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-white mb-3.5 break-words">
            {s.allComparisons}
          </h3>
          <ul className="space-y-2.5 text-sm">
            {comparisons.slice(0, 6).map((comp) => {
              const effLang = getEffectiveArticleLang(comp, lang);
              return (
                <li key={comp.id} className="min-w-0">
                  <button
                    type="button"
                    dir={getTextDir(effLang)}
                    lang={effLang}
                    onClick={() => {
                      onSelectComparison(comp.id);
                      onNavigate("comparison");
                    }}
                    className={`text-start transition-colors cursor-pointer break-words line-clamp-2 max-w-full ${
                      comp.id === activeComparisonId
                        ? "text-emerald-300 font-medium"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {pickText(
                      effLang,
                      comp.shortCategory,
                      comp.shortCategoryEn,
                    ) || pickText(effLang, comp.title, comp.titleEn)}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400 text-center sm:text-start">
          <span className="break-words select-none">
            {yearMatch ? (
              <>
                {yearMatch[1]}
                <span onClick={handleYearClick}>{yearMatch[2]}</span>
                {yearMatch[3]}
              </>
            ) : (
              <span onClick={handleYearClick}>{s.copyright}</span>
            )}
          </span>
          <button
            type="button"
            onClick={() => onNavigate("disclosure")}
            className="text-slate-400 hover:text-slate-200 transition-colors cursor-pointer break-words"
          >
            {s.footerDisclosure}
          </button>
        </div>
      </div>
    </footer>
  );
}
