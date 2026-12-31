// functions/api/generate-comparison.js
export async function onRequestPost(context) {
  const { request, env } = context;
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json; charset=utf-8",
  };

  try {
    const { query, language = "en" } = await request.json();
    if (!query || typeof query !== "string" || query.trim().length < 3) {
      return new Response(JSON.stringify({ error: "Please enter a valid comparison query." }), {
        status: 400,
        headers: corsHeaders,
      });
    }

    const cleanQuery = query.trim().slice(0, 120);
    const cleanLang = String(language).slice(0, 10);
    const slug = cleanQuery
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80);

    const cacheKey = new Request(
      `https://cache.bestcompare.internal/v1/${cleanLang}/${encodeURIComponent(slug)}`,
      { method: "GET" }
    );
    const cache = caches.default;
    const cached = await cache.match(cacheKey);
    if (cached) {
      const cachedJson = await cached.json();
      return new Response(JSON.stringify({ ...cachedJson, cached: true }), {
        status: 200,
        headers: corsHeaders,
      });
    }

    const apiKey = env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Server API key is not configured." }), {
        status: 500,
        headers: corsHeaders,
      });
    }

    const model = env.GEMINI_MODEL || "gemini-2.5-flash";
    const prompt = `
You are an expert product reviewer and SEO copywriter for BestCompare.
Generate a complete, truthful, well-structured comparison article in language code: "${cleanLang}".
Topic/query: "${cleanQuery}".

Return STRICT JSON ONLY with this exact schema:
{
  "title": "string",
  "slug": "string",
  "metaTitle": "string",
  "metaDescription": "string",
  "category": "string",
  "intro": "string",
  "products": [
    {
      "id": "string",
      "rank": 1,
      "badge": "string (Best Overall / Best Value / etc.)",
      "brand": "string",
      "name": "string",
      "priceUSD": "string (e.g. $249)",
      "rating": 4.8,
      "reviewCount": 4820,
      "imageQuery": "short English product photo search query",
      "imageUrl": "empty string",
      "bestFor": "string",
      "summary": "string (2-3 sentences)",
      "specs": {
        "heightRange": "string",
        "loadCapacity": "string",
        "motorSystem": "string",
        "warranty": "string"
      },
      "pros": ["4 concise pros"],
      "cons": ["3 concise cons"],
      "affiliateLinks": { "amazon": "", "noon": "", "aliexpress": "", "custom": "" }
    }
  ],
  "comparisonTable": [
    { "productName": "string", "rating": 4.8, "price": "$249", "spec1": "string", "spec2": "string", "spec3": "string", "spec4": "string" }
  ],
  "faqs": [
    { "question": "string", "answer": "string" }
  ],
  "buyingGuide": "string",
  "conclusion": "string"
}
Rules:
- Exactly 5 products.
- All article content MUST be written in "${cleanLang}" direction/language.
- No markdown, no code fences, only valid JSON.
- Avoid inventing fake exact URLs; leave affiliateLinks strings empty unless standard placeholders.
`;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return new Response(
        JSON.stringify({ error: "AI generation failed or rate-limited.", detail: errText.slice(0, 200) }),
        { status: 502, headers: corsHeaders }
      );
    }

    const geminiJson = await geminiRes.json();
    const rawText =
      geminiJson?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "{}";

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      const start = rawText.indexOf("{");
      const end = rawText.lastIndexOf("}");
      parsed = JSON.parse(rawText.slice(start, end + 1));
    }

    const responsePayload = { ...parsed, cached: false };

    const cacheResponse = new Response(JSON.stringify(responsePayload), {
      headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=86400" },
    });
    context.waitUntil(cache.put(cacheKey, cacheResponse));

    return new Response(JSON.stringify(responsePayload), {
      status: 200,
      headers: corsHeaders,
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Unexpected server error.", detail: String(err).slice(0, 200) }), {
      status: 500,
      headers: corsHeaders,
    });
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