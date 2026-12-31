/**
 * Cloudflare Pages Function: POST /api/generate-comparison
 * Deploy automatically when hosting the static build on Cloudflare Pages.
 * Set GEMINI_API_KEY in Cloudflare Pages > Settings > Environment variables (never in client code).
 */

interface Env {
  GEMINI_API_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

const VALID_LANGS = new Set([
  'en', 'ar', 'es', 'fr', 'de', 'pt', 'ru', 'zh', 'ja', 'hi', 'it', 'tr',
]);

function sanitizeQuery(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 140);
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;
  const apiKey = env?.GEMINI_API_KEY;

  if (!apiKey) {
    return new Response(
      JSON.stringify({
        ok: false,
        code: 'MISSING_API_KEY',
        error: 'Comparison generator is not configured on this deployment.',
      }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  let body: { query?: unknown; keyword?: unknown; language?: unknown; lang?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return new Response(
      JSON.stringify({ ok: false, code: 'INVALID_JSON', error: 'Invalid request body.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const query = sanitizeQuery(body.query ?? body.keyword);
  const rawLang = typeof (body.language ?? body.lang) === 'string' ? String(body.language ?? body.lang) : 'en';
  const language = VALID_LANGS.has(rawLang) ? rawLang : 'en';

  if (query.length < 2) {
    return new Response(
      JSON.stringify({ ok: false, code: 'INVALID_INPUT', error: 'Please enter a valid product query.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const systemInstruction = `You are a senior global consumer product reviewer and technical SEO architect building content for "BestCompare".
Output strict JSON with fields: title, slug, category, shortCategory, metaTitle, metaDescription, intro, heroSummary, badgeLabel, conclusion, comparisonColumns (4 items with key/label), products (5 items with id, rank, name, brand, badge, awardLabel, priceDisplay, priceUSD, priceNumeric, currency="USD", rating, reviewCount, bestFor, summary, shortReview, pros[4], cons[3], specs[4 matching comparisonColumns], imageQuery, imageUrl="", affiliatePlaceholder, affiliateLinks{amazon,noon,aliexpress,custom}), faqs (5 items with question/answer), buyingGuide (title, intro, mistakes[5], checklist[4]), useCases (3 items).
Write all text in language code "${language}". Keep brand and product names accurate and imageQuery in concise English.`;

  try {
    const endpoint = 'https://generativelanguage.googleapis.com/v1beta/interactions';
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
        'User-Agent': 'aistudio-build',
      },
      body: JSON.stringify({
        model: 'gemini-helium',
        input: `Create a complete 2026 top-5 comparison page for: "${query}". Output language: "${language}".`,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
        },
      }),
    });

    if (upstream.status === 429) {
      return new Response(
        JSON.stringify({
          ok: false,
          code: 'RESOURCE_EXHAUSTED',
          error: 'Rate limit reached. Please wait a moment and try again.',
        }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!upstream.ok) {
      return new Response(
        JSON.stringify({
          ok: false,
          code: 'UPSTREAM_ERROR',
          error: 'Could not generate this comparison right now. Please try again.',
        }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const result = (await upstream.json()) as { output_text?: string };
    const text = result.output_text?.trim();
    if (!text) {
      return new Response(
        JSON.stringify({
          ok: false,
          code: 'EMPTY_RESPONSE',
          error: 'Generator returned an empty response. Please retry.',
        }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const parsed = JSON.parse(text);
    return new Response(
      JSON.stringify({ ok: true, language, lang: language, query, keyword: query, data: parsed }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch {
    return new Response(
      JSON.stringify({
        ok: false,
        code: 'UPSTREAM_ERROR',
        error: 'Could not reach the comparison generator. Please try again.',
      }),
      { status: 502, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
