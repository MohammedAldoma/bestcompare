import { useState } from 'react';
import { ExternalLink, Loader2, Plus, Trash2 } from 'lucide-react';
import { getUiStrings } from '../i18n/translations';
import type {
  AffiliateNetwork,
  ComparisonPage,
  Language,
  NetworkLinks,
  PageId,
  Product,
  UseCasePage,
  UseCaseType,
} from '../types/comparison';
import { getEffectiveArticleLang, getTextDir, pickList, pickText } from '../types/comparison';
import { resolveProductAffiliateUrl } from '../utils/seo';
import { Breadcrumbs } from './Breadcrumbs';

interface UseCasesViewProps {
  lang: Language;
  page: ComparisonPage;
  affiliateLinks: Record<string, NetworkLinks>;
  onNavigate: (pageId: PageId) => void;
  onAffiliateClick: (product: Product, network: AffiliateNetwork) => void;
  onAddUseCase: (useCase: UseCasePage) => void;
  onDeleteUseCase: (useCaseId: string) => void;
}

export function UseCasesView({
  lang,
  page,
  affiliateLinks,
  onNavigate,
  onAffiliateClick,
  onAddUseCase,
  onDeleteUseCase,
}: UseCasesViewProps) {
  const s = getUiStrings(lang);
  const articleLang = getEffectiveArticleLang(page, lang);
  const articleDir = getTextDir(articleLang);
  const aUi = getUiStrings(articleLang);
  const isAr = lang === 'ar';
  const isArticleAr = articleLang === 'ar';
  const [filterType, setFilterType] = useState<'all' | UseCaseType>('all');
  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState<'ai' | 'manual'>('ai');
  const [aiTopic, setAiTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Manual form fields
  const [mType, setMType] = useState<UseCaseType>('vs');
  const [mTitle, setMTitle] = useState('');
  const [mSummary, setMSummary] = useState('');
  const [mVerdict, setMVerdict] = useState('');
  const [mRank1, setMRank1] = useState(1);
  const [mRank2, setMRank2] = useState(2);
  const [mBullets, setMBullets] = useState('');

  const typeLabel = (ucType: UseCaseType, useLang: Language = lang) => {
    const ar = useLang === 'ar';
    if (ucType === 'budget') return ar ? 'الميزانية المحدودة' : 'Budget Pick';
    if (ucType === 'vs') return ar ? 'مقارنة VS' : 'Head-to-Head VS';
    return ar ? 'حالة استخدام' : 'Scenario';
  };

  const filtered =
    filterType === 'all'
      ? page.useCases
      : page.useCases.filter((u) => u.type === filterType);

  const handleGenerateAi = async (e: React.FormEvent) => {
    e.preventDefault();
    const topic = aiTopic.trim();
    if (!topic) {
      setErrorMsg(
        isAr
          ? 'يرجى إدخال موضوع المقارنة أو حالة الاستخدام.'
          : 'Please enter a use-case or VS topic.'
      );
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const resp = await fetch('/api/generate-usecase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nicheTitle: pickText(lang, page.title, page.titleEn),
          topic,
          lang,
          products: page.products.map((p) => ({
            rank: p.rank,
            name: p.name,
            priceDisplay: pickText(lang, p.priceDisplay, p.priceDisplayEn),
          })),
        }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.ok || !json.data) {
        throw new Error(
          json.error || (isAr ? 'تعذر توليد الصفحة الآن.' : 'Failed to generate page.')
        );
      }
      const d = json.data;
      const validType: UseCaseType =
        d.type === 'budget' || d.type === 'vs' || d.type === 'scenario' ? d.type : 'scenario';
      onAddUseCase({
        id: `uc-${Date.now().toString(36)}`,
        type: validType,
        title: String(d.title || topic),
        summary: String(d.summary || ''),
        verdict: String(d.verdict || ''),
        recommendedRank: Math.min(page.products.length, Math.max(1, Number(d.recommendedRank) || 1)),
        vsSecondRank: Math.min(page.products.length, Math.max(0, Number(d.vsSecondRank) || 0)),
        bullets: Array.isArray(d.bullets) ? d.bullets.map(String).filter(Boolean).slice(0, 4) : [],
        createdAt: new Date().toISOString().slice(0, 10),
      });
      setAiTopic('');
      setShowForm(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mTitle.trim() || !mVerdict.trim()) {
      setErrorMsg(
        isAr
          ? 'يرجى إدخال العنوان والخلاصة على الأقل.'
          : 'Please provide a title and bottom-line verdict.'
      );
      return;
    }
    const bullets = mBullets
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 5);
    onAddUseCase({
      id: `uc-manual-${Date.now().toString(36)}`,
      type: mType,
      title: mTitle.trim(),
      summary: mSummary.trim() || mVerdict.trim(),
      verdict: mVerdict.trim(),
      recommendedRank: mRank1,
      vsSecondRank: mType === 'vs' ? mRank2 : 0,
      bullets,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setMTitle('');
    setMSummary('');
    setMVerdict('');
    setMBullets('');
    setErrorMsg('');
    setShowForm(false);
  };

  const shortCat = pickText(lang, page.shortCategory, page.shortCategoryEn);

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      <Breadcrumbs
        lang={lang}
        items={[
          { label: s.navHome, pageId: 'home' },
          { label: s.navUseCases },
        ]}
        onNavigate={onNavigate}
      />

      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold text-[#1d4ed8] dark:text-blue-400">{shortCat}</p>
          <h1 className="text-3xl font-bold text-[#0b1b3a] dark:text-white">
            {isAr ? 'صفحات حالات الاستخدام ومقارنات VS' : s.exploreUseCases}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {isAr
              ? 'أضف صفحات مخصصة للميزانية المحدودة أو مقارنات مباشرة A مقابل B لتغطية الكلمات المفتاحية طويلة الذيل.'
              : 'Add focused budget recommendations, travel guides, or head-to-head A vs B comparisons targeting long-tail buyer intent.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm((v) => !v);
            setErrorMsg('');
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0b1b3a] dark:bg-[#1d4ed8] hover:bg-[#122954] dark:hover:bg-[#1e40af] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{s.addUseCaseBtn}</span>
        </button>
      </header>

      {/* Dynamic Add Use-Case / VS Form */}
      {showForm && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
            <button
              type="button"
              onClick={() => {
                setFormMode('ai');
                setErrorMsg('');
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                formMode === 'ai'
                  ? 'bg-white dark:bg-slate-900 text-[#0b1b3a] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0b1b3a] dark:hover:text-white'
              }`}
            >
              {s.aiTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setFormMode('manual');
                setErrorMsg('');
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                formMode === 'manual'
                  ? 'bg-white dark:bg-slate-900 text-[#0b1b3a] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0b1b3a] dark:hover:text-white'
              }`}
            >
              {s.manualTab}
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="text-sm text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 rounded-xl px-4 py-3"
            >
              {errorMsg}
            </div>
          )}

          {formMode === 'ai' ? (
            <form onSubmit={handleGenerateAi} className="space-y-4">
              <div>
                <label
                  htmlFor="uc-ai-topic"
                  className="block text-sm font-semibold text-[#0b1b3a] dark:text-white mb-1.5"
                >
                  {isAr
                    ? 'موضوع الصفحة (مثال: أفضل خيار للمكالمات أو #1 vs #3)'
                    : 'Page Topic (e.g., Best for Travel or #1 vs #3)'}
                </label>
                <input
                  id="uc-ai-topic"
                  type="text"
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  placeholder={
                    isAr
                      ? `مثال: ${page.products[0]?.name || 'الخيار 1'} مقابل ${page.products[1]?.name || 'الخيار 2'}`
                      : `e.g., ${page.products[0]?.name || 'Pick 1'} vs ${page.products[1]?.name || 'Pick 2'}`
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  <span>
                    {loading
                      ? s.genLoading
                      : isAr
                        ? 'توليد الصفحة عبر Gemini'
                        : 'Generate via Gemini'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  {s.cancel}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleManualSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="uc-type"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1"
                >
                  {isAr ? 'النوع' : 'Type'}
                </label>
                <select
                  id="uc-type"
                  value={mType}
                  onChange={(e) => setMType(e.target.value as UseCaseType)}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl"
                >
                  <option value="vs">
                    {isAr ? 'مقارنة VS (A مقابل B)' : 'VS Comparison (A vs B)'}
                  </option>
                  <option value="budget">
                    {isAr ? 'أفضل خيار للميزانية' : 'Best Budget Pick'}
                  </option>
                  <option value="scenario">
                    {isAr ? 'حالة استخدام / سفر' : 'Use-Case / Travel'}
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="uc-rank1"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1"
                >
                  {isAr ? 'المنتج الموصى به' : 'Primary Recommended Product'}
                </label>
                <select
                  id="uc-rank1"
                  value={mRank1}
                  onChange={(e) => setMRank1(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl"
                >
                  {page.products.map((p) => (
                    <option key={p.id} value={p.rank}>
                      #{p.rank} {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {mType === 'vs' && (
                <div className="sm:col-span-2">
                  <label
                    htmlFor="uc-rank2"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1"
                  >
                    {isAr ? 'المنتج المنافس في المقارنة' : 'Second Product (VS Rival)'}
                  </label>
                  <select
                    id="uc-rank2"
                    value={mRank2}
                    onChange={(e) => setMRank2(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl"
                  >
                    {page.products.map((p) => (
                      <option key={p.id} value={p.rank}>
                        #{p.rank} {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="sm:col-span-2">
                <label
                  htmlFor="uc-title"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1"
                >
                  {isAr ? 'عنوان الصفحة' : 'Page Title'}
                </label>
                <input
                  id="uc-title"
                  type="text"
                  value={mTitle}
                  onChange={(e) => setMTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="uc-summary"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1"
                >
                  {isAr ? 'ملخص قصير' : 'Summary'}
                </label>
                <input
                  id="uc-summary"
                  type="text"
                  value={mSummary}
                  onChange={(e) => setMSummary(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="uc-verdict"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1"
                >
                  {s.verdictLabel}
                </label>
                <textarea
                  id="uc-verdict"
                  rows={2}
                  value={mVerdict}
                  onChange={(e) => setMVerdict(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="uc-bullets"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1"
                >
                  {isAr ? 'نقاط المقارنة (كل نقطة في سطر)' : 'Key Points (one per line)'}
                </label>
                <textarea
                  id="uc-bullets"
                  rows={3}
                  value={mBullets}
                  onChange={(e) => setMBullets(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl"
                />
              </div>

              <div className="sm:col-span-2 flex items-center gap-3">
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-xl cursor-pointer"
                >
                  {s.save}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  {s.cancel}
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* Filter Segmented Control */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit">
        {(['all', 'budget', 'vs', 'scenario'] as const).map((key) => {
          const label = key === 'all' ? (isAr ? 'الكل' : 'All') : typeLabel(key);
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilterType(key)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                filterType === key
                  ? 'bg-white dark:bg-slate-800 text-[#0b1b3a] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#0b1b3a] dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Use-Case Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          {isAr
            ? 'لا توجد صفحات ضمن هذا التصنيف حالياً.'
            : 'No use-case pages in this filter yet.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((uc) => {
            const p1 = page.products.find((p) => p.rank === uc.recommendedRank) || page.products[0];
            const p2 =
              uc.vsSecondRank > 0
                ? page.products.find((p) => p.rank === uc.vsSecondRank)
                : undefined;
            const bullets = pickList(articleLang, uc.bullets, uc.bulletsEn);
            const p1Link = p1 ? resolveProductAffiliateUrl(p1, affiliateLinks) : null;
            const p2Link = p2 ? resolveProductAffiliateUrl(p2, affiliateLinks) : null;

            return (
              <article
                key={uc.id}
                dir={articleDir}
                lang={articleLang}
                className="text-start bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-5 shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-[#047857] dark:text-emerald-400">
                        {typeLabel(uc.type, articleLang)}
                      </span>
                      <span aria-hidden="true" className="mx-2 text-slate-300 dark:text-slate-600">
                        ·
                      </span>
                      <span className="font-data">{uc.createdAt}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteUseCase(uc.id)}
                      aria-label={`${aUi.deleteLabel} ${pickText(articleLang, uc.title, uc.titleEn)}`}
                      className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h2 className="text-xl font-bold text-[#0b1b3a] dark:text-white leading-snug">
                    {pickText(articleLang, uc.title, uc.titleEn)}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {pickText(articleLang, uc.summary, uc.summaryEn)}
                  </p>

                  {bullets.length > 0 && (
                    <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800 list-disc list-inside">
                      {bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  )}

                  <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
                    <div className="text-xs font-bold text-[#0b1b3a] dark:text-white mb-1">
                      {isArticleAr ? aUi.verdictLabel : 'Bottom-Line Verdict'}
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {pickText(articleLang, uc.verdict, uc.verdictEn)}
                    </p>
                  </div>
                </div>

                {p1 && p1Link && (
                  <div className="flex flex-wrap gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <a
                      href={p1Link.url}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      onClick={() => onAffiliateClick(p1, p1Link.network)}
                      className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-xl transition-colors"
                    >
                      <span className="truncate">{p1.name}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                    {p2 && p2Link && (
                      <a
                        href={p2Link.url}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        onClick={() => onAffiliateClick(p2, p2Link.network)}
                        className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0b1b3a] dark:text-white border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors"
                      >
                        <span className="truncate">{p2.name}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
