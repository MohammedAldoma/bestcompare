import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const LANGUAGE_INSTRUCTIONS = {
  en: 'Write all titles, summaries, reviews, pros, cons, FAQs, buying guide, and use cases in crisp, trustworthy editorial English similar to Wirecutter or RTINGS.',
  ar: 'اكتب جميع النصوص والعناوين والمراجعات والمميزات والعيوب والأسئلة الشائعة ودليل الشراء وحالات الاستخدام باللغة العربية الفصحى السلسة والموثوقة. احتفظ بأسماء المنتجات والعلامات التجارية العالمية واضحة.',
  es: 'Escribe todos los títulos, resúmenes, reseñas, pros, contras, preguntas frecuentes, guía de compra y casos de uso en español natural, claro y confiable.',
  fr: 'Rédigez tous les titres, résumés, avis, avantages, inconvénients, FAQ, guide d’achat et cas d’usage dans un français éditorial fluide, clair et fiable.',
  de: 'Verfassen Sie alle Titel, Zusammenfassungen, Bewertungen, Vor- und Nachteile, FAQs, den Kaufratgeber und Anwendungsfälle in präzisem, vertrauenswürdigem Deutsch.',
  pt: 'Escreva todos os títulos, resumos, análises, prós, contras, perguntas frequentes, guia de compra e casos de uso em português natural, claro e confiável.',
  ru: 'Напишите все заголовки, обзоры, плюсы, минусы, часто задаваемые вопросы, руководство по покупке и сценарии использования на грамотном, доверительном русском языке.',
  zh: '请使用自然、专业、可信赖的简体中文撰写所有标题、摘要、评测、优缺点、常见问题、选购指南和使用场景，保留国际品牌及产品原名。',
  ja: 'すべての見出し、概要、レビュー、メリット、デメリット、FAQ、選び方ガイド、ユースケースを自然で信頼性の高い日本語で記述してください。ブランド名と製品名は正確に保持してください。',
  hi: 'सभी शीर्षक, सारांश, समीक्षाएँ, लाभ, हानियाँ, सामान्य प्रश्न, खरीदारी गाइड और उपयोग के मामले स्पष्ट, विश्वसनीय और स्वाभाविक हिन्दी में लिखें। ब्रांड और मॉडल के नाम स्पष्ट रखें।',
  it: 'Scrivi tutti i titoli, riepiloghi, recensioni, pro, contro, FAQ, guida all’acquisto e casi d’uso in italiano naturale, chiaro e autorevole.',
  tr: 'Tüm başlıkları, özetleri, incelemeleri, artıları, eksileri, SSS bölümünü, satın alma rehberini ve kullanım senaryolarını doğal, açık ve güvenilir Türkçe ile yazın.',
};

type SupportedLang = keyof typeof LANGUAGE_INSTRUCTIONS;

const VALID_LANGS = new Set<string>(Object.keys(LANGUAGE_INSTRUCTIONS));

function resolveLang(raw: unknown): SupportedLang {
  if (typeof raw === 'string' && VALID_LANGS.has(raw)) return raw as SupportedLang;
  return 'en';
}

const COMPARISON_JSON_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Catchy SEO page title for the top 5 comparison in 2026' },
    slug: { type: 'string', description: 'Clean lowercase ASCII URL slug e.g. best-robot-vacuum-2026' },
    category: { type: 'string', description: 'Short 2-4 word product category name' },
    shortCategory: { type: 'string', description: 'Short 2-4 word product category name' },
    metaTitle: { type: 'string', description: 'SEO meta title (45-65 characters)' },
    metaDescription: { type: 'string', description: 'SEO meta description (120-160 characters)' },
    intro: { type: 'string', description: '2 concise sentences summarizing how we evaluated and selected the winners' },
    heroSummary: { type: 'string', description: '2 concise sentences summarizing how we tested and picked the winners' },
    badgeLabel: { type: 'string', description: 'Editorial trust label e.g. Updated 2026' },
    conclusion: { type: 'string', description: '2-3 sentence final buying verdict helping readers choose between the top picks' },
    comparisonColumns: {
      type: 'array',
      description: 'Exactly 4 concise comparison criteria keys used in the table',
      items: {
        type: 'object',
        properties: {
          key: { type: 'string', description: 'Short ASCII key like battery, rating_fit, weight, warranty' },
          label: { type: 'string', description: 'Localized column header label' },
        },
        required: ['key', 'label'],
      },
    },
    products: {
      type: 'array',
      description: 'Exactly 5 ranked products from #1 best overall to #5',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Short ASCII id slug for the product' },
          rank: { type: 'integer' },
          name: { type: 'string' },
          brand: { type: 'string' },
          badge: { type: 'string', description: 'Short verdict award e.g. Best Overall, Best Value, Best Budget' },
          awardLabel: { type: 'string', description: 'Short verdict award e.g. Best Overall, Best Value, Best Budget' },
          priceDisplay: { type: 'string', description: 'Approximate price string e.g. $179' },
          priceUSD: { type: 'number', description: 'Numeric approximate price in USD' },
          priceNumeric: { type: 'number', description: 'Numeric approximate price in USD' },
          currency: { type: 'string', description: 'Always USD for normalized conversion' },
          rating: { type: 'number', description: 'Rating between 4.0 and 5.0' },
          reviewCount: { type: 'integer' },
          bestFor: { type: 'string', description: 'One concise phrase describing ideal buyer' },
          summary: { type: 'string', description: 'Practical 2-3 sentence editorial review with specific strengths and trade-offs' },
          shortReview: { type: 'string', description: 'Practical 2-3 sentence editorial review with specific strengths and trade-offs' },
          pros: { type: 'array', items: { type: 'string' }, description: '4 concise specific pros' },
          cons: { type: 'array', items: { type: 'string' }, description: '3 concise honest cons' },
          specs: {
            type: 'array',
            description: '4 key-value pairs matching comparisonColumns keys',
            items: {
              type: 'object',
              properties: {
                key: { type: 'string' },
                value: { type: 'string' },
              },
              required: ['key', 'value'],
            },
          },
          imageQuery: {
            type: 'string',
            description: 'Short 3-5 word English search query for real product photography, e.g. "Roborock S8 robot vacuum"',
          },
          imageUrl: {
            type: 'string',
            description: 'Direct HTTPS image URL ONLY if 100% confident it exists; otherwise empty string',
          },
          affiliateLinks: {
            type: 'object',
            properties: {
              amazon: { type: 'string' },
              noon: { type: 'string' },
              aliexpress: { type: 'string' },
              custom: { type: 'string' },
            },
          },
          affiliatePlaceholder: { type: 'string', description: 'Safe https:// search URL on amazon.com' },
        },
        required: [
          'rank',
          'name',
          'brand',
          'awardLabel',
          'priceDisplay',
          'priceNumeric',
          'currency',
          'rating',
          'reviewCount',
          'bestFor',
          'shortReview',
          'pros',
          'cons',
          'specs',
          'imageQuery',
          'affiliatePlaceholder',
        ],
      },
    },
    faqs: {
      type: 'array',
      description: '5 realistic buyer FAQ items',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string' },
          answer: { type: 'string' },
        },
        required: ['question', 'answer'],
      },
    },
    buyingGuide: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'How to choose X: 5 mistakes to avoid' },
        intro: { type: 'string' },
        mistakes: {
          type: 'array',
          description: 'Exactly 5 mistakes to avoid with clear solution',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              detail: { type: 'string' },
              tip: { type: 'string' },
            },
            required: ['title', 'detail', 'tip'],
          },
        },
        checklist: {
          type: 'array',
          description: '4 practical pre-purchase checklist items',
          items: { type: 'string' },
        },
      },
      required: ['title', 'intro', 'mistakes', 'checklist'],
    },
    useCases: {
      type: 'array',
      description: '3 starter use-case or VS mini-pages referencing product names',
      items: {
        type: 'object',
        properties: {
          type: { type: 'string', description: 'Either budget, vs, or scenario' },
          title: { type: 'string' },
          summary: { type: 'string' },
          verdict: { type: 'string' },
          recommendedRank: { type: 'integer', description: '1-5 rank of main recommended product' },
          vsSecondRank: { type: 'integer', description: 'Optional 1-5 rank when type is vs, otherwise 0' },
          bullets: { type: 'array', items: { type: 'string' }, description: '3 concise comparison or decision points' },
        },
        required: ['type', 'title', 'summary', 'verdict', 'recommendedRank', 'vsSecondRank', 'bullets'],
      },
    },
  },
  required: [
    'title',
    'slug',
    'shortCategory',
    'metaTitle',
    'metaDescription',
    'heroSummary',
    'badgeLabel',
    'conclusion',
    'comparisonColumns',
    'products',
    'faqs',
    'buyingGuide',
    'useCases',
  ],
};

const USECASE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    type: { type: 'string', description: 'budget, vs, or scenario' },
    title: { type: 'string' },
    summary: { type: 'string' },
    verdict: { type: 'string' },
    recommendedRank: { type: 'integer' },
    vsSecondRank: { type: 'integer' },
    bullets: { type: 'array', items: { type: 'string' } },
  },
  required: ['type', 'title', 'summary', 'verdict', 'recommendedRank', 'vsSecondRank', 'bullets'],
};

function sanitizeKeyword(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 140);
}

function classifyGeminiError(err: unknown, lang: SupportedLang) {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  const isAr = lang === 'ar';

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 503,
      code: 'MISSING_API_KEY',
      message: isAr
        ? 'مفتاح Gemini API غير مُعدّ في بيئة التشغيل. يرجى التحقق من لوحة Settings > Secrets.'
        : 'Gemini API key is not configured. Please check Settings > Secrets.',
    };
  }
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403') || lower.includes('401')) {
    return {
      status: 403,
      code: 'API_KEY_INVALID',
      message: isAr
        ? 'تعذر التحقق من مفتاح Gemini API. يرجى التحقق من المفتاح في لوحة Settings > Secrets.'
        : 'Could not verify the Gemini API key. Please check Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      message: isAr
        ? 'تم تجاوز حد الطلبات المؤقت لـ Gemini API. انتظر لحظات ثم أعد المحاولة.'
        : 'Gemini API rate limit reached. Please wait a moment and try again.',
    };
  }
  if (lower.includes('timeout') || lower.includes('abort')) {
    return {
      status: 504,
      code: 'TIMEOUT',
      message: isAr
        ? 'استغرق توليد المقارنة وقتاً أطول من المعتاد. يرجى إعادة المحاولة.'
        : 'Generating this comparison timed out. Please try again.',
    };
  }
  return {
    status: 502,
    code: 'UPSTREAM_ERROR',
    message: isAr
      ? 'تعذر إنشاء المقارنة حالياً. يرجى المحاولة مرة أخرى بعد قليل.'
      : 'Could not generate this comparison right now. Please try again in a moment.',
  };
}

async function callGeminiJson(
  prompt: string,
  systemInstruction: string,
  schema: Record<string, unknown>,
  retries = 1
): Promise<string> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema,
        },
      });
      const text = interaction.output_text?.trim();
      if (!text) {
        throw new Error('Empty model response');
      }
      return text;
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message.toLowerCase() : '';
      const isTransient = msg.includes('503') || msg.includes('500') || msg.includes('timeout') || msg.includes('fetch');
      if (attempt < retries && isTransient) {
        await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

const app = express();
app.use(express.json({ limit: '512kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, configured: Boolean(process.env.GEMINI_API_KEY), languages: Array.from(VALID_LANGS) });
});

async function handleGenerateComparison(req: express.Request, res: express.Response) {
  const keyword = sanitizeKeyword(req.body?.query ?? req.body?.keyword);
  const lang = resolveLang(req.body?.language ?? req.body?.lang);

  if (!keyword || keyword.length < 2) {
    res.status(400).json({
      error:
        lang === 'ar'
          ? 'يرجى إدخال كلمة مفتاحية أو فئة منتج واضحة.'
          : 'Please provide a clear product query or niche.',
      code: 'INVALID_INPUT',
    });
    return;
  }

  if (!process.env.GEMINI_API_KEY) {
    const errInfo = classifyGeminiError(new Error('Missing key'), lang);
    res.status(errInfo.status).json({ error: errInfo.message, code: errInfo.code });
    return;
  }

  const languageDirective = LANGUAGE_INSTRUCTIONS[lang];

  const systemInstruction = `You are a senior global consumer product reviewer and technical SEO architect building content for "BestCompare".
Generate realistic, honest, balanced, well-structured 2026 product comparison pages.
Include real-world-plausible products and honest trade-offs (never pure marketing hype).
Ensure priceNumeric and priceUSD are approximate USD numbers (so our client shows USD by default and only converts when the user explicitly selects another currency).
For every product, provide a concise English imageQuery (e.g., "Roborock S8 robot vacuum") for real image lookup. Leave imageUrl empty unless you are completely confident of a real, non-hallucinated HTTPS image URL.
Ensure every affiliatePlaceholder is a valid https:// search URL on amazon.com (e.g., https://www.amazon.com/s?k=Product+Name).
Ensure every product has 4 specs entries matching the exact 4 keys defined in comparisonColumns.
Ensure products are ranked 1 through 5, with 4 pros, 3 cons, 5 FAQs, buyingGuide (5 mistakes), and a 2-3 sentence conclusion.
${languageDirective}`;

  const prompt = `Create a complete 2026 top-5 comparison page, buying guide (5 mistakes to avoid), 5 FAQs, 3 starter use-case / VS mini-pages, and final conclusion verdict for the query: "${keyword}". Output language code: "${lang}".`;

  try {
    const jsonText = await callGeminiJson(prompt, systemInstruction, COMPARISON_JSON_SCHEMA, 1);
    const parsed = JSON.parse(jsonText);
    res.json({ ok: true, lang, language: lang, keyword, query: keyword, data: parsed });
  } catch (err) {
    const classified = classifyGeminiError(err, lang);
    res.status(classified.status).json({ error: classified.message, code: classified.code });
  }
}

app.post('/api/generate', handleGenerateComparison);
app.post('/api/generate-comparison', handleGenerateComparison);

app.post('/api/generate-usecase', async (req, res) => {
  const nicheTitle = sanitizeKeyword(req.body?.nicheTitle);
  const topic = sanitizeKeyword(req.body?.topic);
  const lang = resolveLang(req.body?.lang);
  const rawProducts = Array.isArray(req.body?.products) ? req.body.products : [];
  const productSummary = rawProducts
    .slice(0, 5)
    .map(
      (p: { rank?: unknown; name?: unknown; priceDisplay?: unknown }) =>
        `#${Number(p?.rank) || 0}: ${sanitizeKeyword(p?.name)} (${sanitizeKeyword(p?.priceDisplay)})`
    )
    .join('\n');

  if (!topic || !nicheTitle) {
    res.status(400).json({
      error: lang === 'ar' ? 'يرجى تحديد عنوان حالة الاستخدام أو المقارنة.' : 'Please provide a use-case or VS topic.',
      code: 'INVALID_INPUT',
    });
    return;
  }

  const systemInstruction = `You are a consumer product comparison editor for "BestCompare".
Generate one concise, high-converting use-case or head-to-head VS mini-page JSON using the existing ranked products list.
${LANGUAGE_INSTRUCTIONS[lang]}`;

  const prompt = `Comparison Niche: "${nicheTitle}"
Available products:
${productSummary}

Create a use-case or VS mini-page for: "${topic}".
Pick valid recommendedRank (1-5) and vsSecondRank (1-5 if VS comparison, else 0).`;

  try {
    const jsonText = await callGeminiJson(prompt, systemInstruction, USECASE_JSON_SCHEMA, 1);
    const parsed = JSON.parse(jsonText);
    res.json({ ok: true, data: parsed });
  } catch (err) {
    const classified = classifyGeminiError(err, lang);
    res.status(classified.status).json({ error: classified.message, code: classified.code });
  }
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: process.env.DISABLE_HMR !== 'true' },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BestCompare server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
