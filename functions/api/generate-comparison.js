// functions/api/generate-comparison.js
// Cloudflare Workers backend handler for POST /api/generate-comparison (and /api/generate)

const VALID_LANGS = new Set([
  "en",
  "ar",
  "es",
  "fr",
  "de",
  "pt",
  "ru",
  "zh",
  "ja",
  "hi",
  "it",
  "tr",
]);

function jsonResponse(payload, status, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      ...extraHeaders,
    },
  });
}

function sanitizeQuery(raw) {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, 140);
}

function slugify(text) {
  return (
    String(text || "")
      .toLowerCase()
      .trim()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "comparison"
  );
}

function asString(value, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function asNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function ensureStringArray(value, exactLength, fallbackFn) {
  const arr = Array.isArray(value)
    ? value.map((item) => asString(item)).filter(Boolean)
    : [];
  while (arr.length < exactLength) {
    arr.push(fallbackFn(arr.length));
  }
  return arr.slice(0, exactLength);
}

function extractJson(rawText) {
  let text = String(rawText || "").trim();
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) text = fenceMatch[1].trim();
  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(text.slice(start, end + 1));
    }
    throw new Error("INVALID_JSON_FROM_MODEL");
  }
}

function normalizeComparison(parsed, query) {
  const obj = parsed && typeof parsed === "object" ? parsed : {};

  const rawCols = Array.isArray(obj.comparisonColumns)
    ? obj.comparisonColumns
    : [];

  const originalColKeys = Array.from({ length: 4 }, (_, i) => {
    const col = rawCols[i] && typeof rawCols[i] === "object" ? rawCols[i] : {};
    return typeof col.key === "string" && col.key.trim() ? col.key.trim() : "";
  });

  const comparisonColumns = Array.from({ length: 4 }, (_, i) => {
    const col = rawCols[i] && typeof rawCols[i] === "object" ? rawCols[i] : {};
    return {
      key: String(i),
      label: asString(col.label, `Spec ${i + 1}`),
    };
  });

  const rawProducts = Array.isArray(obj.products) ? obj.products : [];
  const products = Array.from({ length: 5 }, (_, i) => {
    const p =
      rawProducts[i] && typeof rawProducts[i] === "object"
        ? rawProducts[i]
        : {};

    let specsSource = p.specs;
    if (
      specsSource &&
      !Array.isArray(specsSource) &&
      typeof specsSource === "object"
    ) {
      specsSource = Object.values(specsSource);
    }

    const specsArray = ensureStringArray(
      specsSource,
      4,
      (idx) => `${comparisonColumns[idx]?.label || `Spec ${idx + 1}`}: N/A`,
    );

    // Build specs map covering numeric keys ("0".."3"), column label, and original Gemini key
    const specsMap = {};
    specsArray.forEach((val, idx) => {
      const col = comparisonColumns[idx];
      specsMap[String(idx)] = val;
      if (col?.label) specsMap[col.label] = val;
      const origKey = originalColKeys[idx];
      if (origKey) specsMap[origKey] = val;
    });

    const priceDisplay = asString(
      p.priceDisplay ?? p.priceUSD ?? p.price,
      p.priceNumeric != null ? `$${p.priceNumeric}` : "$0",
    );
    const priceNumeric = asNumber(
      p.priceNumeric,
      asNumber(String(priceDisplay).replace(/[^0-9.]/g, ""), 0),
    );
    const name = asString(p.name, `Product ${i + 1}`);

    return {
      id: asString(p.id, `product-${i + 1}`),
      rank: i + 1,
      name,
      brand: asString(p.brand, "Brand"),
      badge: asString(p.badge, i === 0 ? "Best Overall" : `Pick #${i + 1}`),
      awardLabel: asString(p.awardLabel, asString(p.badge, `Pick #${i + 1}`)),
      priceDisplay,
      priceUSD: asString(p.priceUSD, priceDisplay),
      priceNumeric,
      currency: asString(p.currency, "USD"),
      rating: Math.min(5, Math.max(1, asNumber(p.rating, 4.5))),
      reviewCount: Math.max(1, Math.round(asNumber(p.reviewCount, 100))),
      bestFor: asString(p.bestFor, "General use"),
      summary: asString(
        p.summary,
        `${name} is a strong option in this comparison.`,
      ),
      shortReview: asString(
        p.shortReview,
        asString(p.summary, `${name} offers solid value.`),
      ),
      pros: ensureStringArray(
        p.pros,
        4,
        (idx) => `Strong advantage #${idx + 1}`,
      ),
      cons: ensureStringArray(p.cons, 3, (idx) => `Trade-off #${idx + 1}`),
      specs: specsMap,
      imageQuery: asString(p.imageQuery, `${name} product photo`),
      imageUrl: asString(p.imageUrl, ""),
      affiliatePlaceholder: asString(p.affiliatePlaceholder, "Check Price"),
      affiliateLinks: {
        amazon: asString(p.affiliateLinks?.amazon, ""),
        noon: asString(p.affiliateLinks?.noon, ""),
        aliexpress: asString(p.affiliateLinks?.aliexpress, ""),
        custom: asString(p.affiliateLinks?.custom, ""),
      },
    };
  });

  const rawFaqs = Array.isArray(obj.faqs) ? obj.faqs : [];
  const faqs = Array.from({ length: 5 }, (_, i) => {
    const f = rawFaqs[i] && typeof rawFaqs[i] === "object" ? rawFaqs[i] : {};
    return {
      question: asString(f.question, `Question ${i + 1} about ${query}?`),
      answer: asString(
        f.answer,
        `This is an important factor when comparing ${query}.`,
      ),
    };
  });

  const rawGuide =
    obj.buyingGuide && typeof obj.buyingGuide === "object"
      ? obj.buyingGuide
      : {};
  const buyingGuide = {
    title: asString(rawGuide.title, `How to choose the best ${query}`),
    intro: asString(
      rawGuide.intro,
      `Consider your needs and budget before buying ${query}.`,
    ),
    mistakes: ensureStringArray(
      rawGuide.mistakes,
      5,
      (idx) => `Common mistake #${idx + 1} when choosing ${query}`,
    ),
    checklist: ensureStringArray(
      rawGuide.checklist,
      4,
      (idx) => `Checklist item #${idx + 1}`,
    ),
  };

  const rawUseCases = Array.isArray(obj.useCases) ? obj.useCases : [];
  const useCases = Array.from({ length: 3 }, (_, i) => {
    const u = rawUseCases[i];
    if (typeof u === "string") {
      return { title: u, description: u, summary: u, icon: "✨" };
    }
    const item = u && typeof u === "object" ? u : {};
    const desc = asString(
      item.description ?? item.summary ?? item.content,
      `Suitable use case #${i + 1}`,
    );
    return {
      title: asString(item.title, `Use Case #${i + 1}`),
      description: desc,
      summary: desc,
      icon: asString(item.icon, "✨"),
    };
  });

  return {
    title: asString(obj.title, `Best 5 ${query} of 2026: Complete Comparison`),
    slug: asString(obj.slug, slugify(query)),
    category: asString(obj.category, query),
    shortCategory: asString(obj.shortCategory, asString(obj.category, query)),
    metaTitle: asString(
      obj.metaTitle,
      `Best 5 ${query} of 2026: Complete Comparison`,
    ),
    metaDescription: asString(
      obj.metaDescription,
      `We compared the top 5 ${query} options for performance, value, and build quality.`,
    ),
    intro: asString(
      obj.intro,
      `We evaluated leading ${query} options to find the best picks for 2026.`,
    ),
    heroSummary: asString(
      obj.heroSummary,
      `Our top five picks balance performance, features, and value across every use case.`,
    ),
    badgeLabel: asString(obj.badgeLabel, "2026 Top 5"),
    conclusion: asString(
      obj.conclusion,
      `Choose the option that best fits your budget and daily needs.`,
    ),
    comparisonColumns,
    products,
    faqs,
    buyingGuide,
    useCases,
  };
}

function buildSystemInstruction(query, language) {
  return `
You are a senior global consumer product reviewer and technical SEO architect building content for "BestCompare".
Create a complete, truthful, well-structured 2026 top-5 comparison article for: "${query}".
Output language code: "${language}". Write ALL user-facing text in "${language}" (keep brand/product names accurate, and keep imageQuery in concise English).

Return STRICT JSON ONLY (no markdown, no code fences, no explanations) with this EXACT shape:
{
  "title": "string",
  "slug": "lowercase-slug",
  "category": "string",
  "shortCategory": "string",
  "metaTitle": "string",
  "metaDescription": "string",
  "intro": "string (2-3 sentences)",
  "heroSummary": "string (1-2 sentences)",
  "badgeLabel": "string (e.g. 2026 Top 5)",
  "conclusion": "string (2-3 sentences)",
  "comparisonColumns": [
    { "key": "spec1", "label": "Spec Label 1" },
    { "key": "spec2", "label": "Spec Label 2" },
    { "key": "spec3", "label": "Spec Label 3" },
    { "key": "spec4", "label": "Spec Label 4" }
  ],
  "products": [
    {
      "id": "product-1",
      "rank": 1,
      "name": "string",
      "brand": "string",
      "badge": "Best Overall | Best Value | ...",
      "awardLabel": "string",
      "priceDisplay": "$249",
      "priceUSD": "$249",
      "priceNumeric": 249,
      "currency": "USD",
      "rating": 4.8,
      "reviewCount": 4820,
      "bestFor": "string",
      "summary": "string (2-3 sentences)",
      "shortReview": "string (1-2 sentences)",
      "pros": ["pro 1", "pro 2", "pro 3", "pro 4"],
      "cons": ["con 1", "con 2", "con 3"],
      "specs": ["value for col 0", "value for col 1", "value for col 2", "value for col 3"],
      "imageQuery": "concise English product photo search query",
      "imageUrl": "",
      "affiliatePlaceholder": "Check Price",
      "affiliateLinks": { "amazon": "", "noon": "", "aliexpress": "", "custom": "" }
    }
  ],
  "faqs": [
    { "question": "string", "answer": "string" }
  ],
  "buyingGuide": {
    "title": "string",
    "intro": "string",
    "mistakes": ["mistake 1", "mistake 2", "mistake 3", "mistake 4", "mistake 5"],
    "checklist": ["item 1", "item 2", "item 3", "item 4"]
  },
  "useCases": [
    { "title": "string", "description": "string", "icon": "emoji" }
  ]
}

CRITICAL RULES:
- Exactly 5 products in "products".
- "comparisonColumns" MUST have exactly 4 items with meaningful lowercase keys and labels.
- Each product's "specs" MUST be an array of exactly 4 concrete string values matching the 4 comparisonColumns in order (never empty or "—").
- Each product MUST have exactly 4 pros and 3 cons.
- "faqs" MUST have exactly 5 objects with "question" and "answer".
- "buyingGuide.mistakes" MUST have exactly 5 strings; "buyingGuide.checklist" MUST have exactly 4 strings.
- "useCases" MUST have exactly 3 objects with "title", "description", and "icon".
- Do NOT invent affiliate URLs; keep affiliateLinks values as empty strings "".
- Keep imageUrl as "" (the frontend fetches product images).
`;
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  const apiKey = env?.GEMINI_API_KEY;
  if (!apiKey) {
    return jsonResponse(
      {
        ok: false,
        code: "MISSING_KEY",
        error: "Comparison generator is not configured on this deployment.",
      },
      503,
      corsHeaders,
    );
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    return jsonResponse(
      { ok: false, code: "INVALID_QUERY", error: "Invalid JSON body." },
      400,
      corsHeaders,
    );
  }

  const query = sanitizeQuery(body.query ?? body.keyword);
  if (query.length < 2) {
    return jsonResponse(
      {
        ok: false,
        code: "INVALID_QUERY",
        error: "Please enter a valid comparison query.",
      },
      400,
      corsHeaders,
    );
  }

  const rawLang =
    typeof (body.language ?? body.lang) === "string"
      ? String(body.language ?? body.lang)
          .trim()
          .toLowerCase()
      : "en";
  const language = VALID_LANGS.has(rawLang) ? rawLang : "en";
  const slug = slugify(query);

  const cacheKey = new Request(
    `https://cache.bestcompare.internal/v4/${language}/${encodeURIComponent(slug)}`,
    { method: "GET" },
  );
  const cache = typeof caches !== "undefined" ? caches.default : null;

  if (cache) {
    try {
      const cached = await cache.match(cacheKey);
      if (cached) {
        const cachedPayload = await cached.json();
        return jsonResponse(
          {
            ...cachedPayload,
            ok: true,
            cached: true,
          },
          200,
          corsHeaders,
        );
      }
    } catch (cacheReadErr) {
      console.error("Cache read failed (non-fatal):", String(cacheReadErr));
    }
  }

  const model = env.GEMINI_MODEL || "gemini-helium";
  const supportsThinkingLevel =
    model.includes("helium") ||
    model.includes("gemini-3") ||
    model.includes("gemini-4");

  const generationConfig = {
    temperature: 0.4,
    maxOutputTokens: 16384,
    responseMimeType: "application/json",
    ...(supportsThinkingLevel
      ? { thinkingConfig: { thinkingLevel: "low" } }
      : {}),
  };

  try {
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model,
      )}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: buildSystemInstruction(query, language) }],
          },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `Generate the 2026 top-5 comparison for "${query}" in language "${language}". Return JSON only.`,
                },
              ],
            },
          ],
          generationConfig,
        }),
      },
    );

    if (!upstream.ok) {
      const errText = await upstream.text().catch(() => "");
      console.error(
        "Gemini upstream error:",
        upstream.status,
        errText.slice(0, 600),
      );

      if (upstream.status === 429) {
        return jsonResponse(
          {
            ok: false,
            code: "RATE_LIMIT",
            error: "Rate limit reached. Please wait a moment and try again.",
          },
          429,
          corsHeaders,
        );
      }

      return jsonResponse(
        {
          ok: false,
          code: "UPSTREAM_ERROR",
          error:
            "Could not generate this comparison right now. Please try again.",
          upstreamStatus: upstream.status,
        },
        502,
        corsHeaders,
      );
    }

    const geminiJson = await upstream.json();
    const candidate = geminiJson?.candidates?.[0];
    const parts = candidate?.content?.parts || [];

    const rawText = parts
      .filter((p) => p && p.thought !== true && typeof p.text === "string")
      .map((p) => p.text)
      .join("");

    if (!rawText || !rawText.trim()) {
      console.error(
        "Gemini empty response:",
        JSON.stringify(geminiJson).slice(0, 500),
      );
      return jsonResponse(
        {
          ok: false,
          code: "UPSTREAM_ERROR",
          error: "Generator returned an empty response. Please retry.",
        },
        502,
        corsHeaders,
      );
    }

    let parsed;
    try {
      parsed = extractJson(rawText);
    } catch (parseErr) {
      console.error("Gemini invalid JSON:", rawText.slice(0, 500));
      return jsonResponse(
        {
          ok: false,
          code: "UPSTREAM_ERROR",
          error: "Generator returned invalid JSON. Please retry.",
        },
        502,
        corsHeaders,
      );
    }

    const normalizedData = normalizeComparison(parsed, query);

    const payload = {
      ok: true,
      language,
      lang: language,
      query,
      keyword: query,
      data: normalizedData,
      cached: false,
    };

    if (cache) {
      const cacheWrite = cache
        .put(
          cacheKey,
          new Response(JSON.stringify(payload), {
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": "public, max-age=86400",
            },
          }),
        )
        .catch((err) =>
          console.error("Cache write failed (non-fatal):", String(err)),
        );

      if (typeof context.waitUntil === "function") {
        context.waitUntil(cacheWrite);
      }
    }

    return jsonResponse(payload, 200, corsHeaders);
  } catch (err) {
    console.error("Unexpected error in generate-comparison:", String(err));
    return jsonResponse(
      {
        ok: false,
        code: "UPSTREAM_ERROR",
        error: "Unexpected server error while generating comparison.",
      },
      500,
      corsHeaders,
    );
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
