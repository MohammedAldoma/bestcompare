export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 1. معالجة طلبات البحث / API
    if (url.pathname === "/api/generate-comparison") {
      const corsHeaders = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Content-Type": "application/json; charset=utf-8",
      };

      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: corsHeaders });
      }

      if (request.method !== "POST") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), {
          status: 405,
          headers: corsHeaders,
        });
      }

      try {
        const { query, language = "en" } = await request.json();
        if (!query || typeof query !== "string" || query.trim().length < 2) {
          return new Response(
            JSON.stringify({ error: "Please enter a valid comparison query." }),
            {
              status: 400,
              headers: corsHeaders,
            },
          );
        }

        const apiKey = env.GEMINI_API_KEY;
        if (!apiKey) {
          return new Response(
            JSON.stringify({
              error:
                "GEMINI_API_KEY is missing in Cloudflare Variables and Secrets.",
            }),
            { status: 500, headers: corsHeaders },
          );
        }

        const cleanQuery = query.trim().slice(0, 120);
        const cleanLang = String(language).slice(0, 10);
        const model = env.GEMINI_MODEL || "gemini-2.5-flash";

        const prompt = `
You are an expert product reviewer for BestCompare.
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
      "badge": "string",
      "brand": "string",
      "name": "string",
      "priceUSD": "string",
      "rating": 4.8,
      "reviewCount": 4820,
      "imageQuery": "short English product photo search query",
      "imageUrl": "",
      "bestFor": "string",
      "summary": "string",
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
- All article content MUST be written in "${cleanLang}".
- No markdown, only valid JSON.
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
          },
        );

        if (!geminiRes.ok) {
          const errText = await geminiRes.text();
          return new Response(
            JSON.stringify({
              error: "AI generation failed.",
              detail: errText.slice(0, 300),
            }),
            { status: 502, headers: corsHeaders },
          );
        }

        const geminiJson = await geminiRes.json();
        const rawText =
          geminiJson?.candidates?.[0]?.content?.parts
            ?.map((p) => p.text)
            .join("") || "{}";

        let parsed;
        try {
          parsed = JSON.parse(rawText);
        } catch {
          const start = rawText.indexOf("{");
          const end = rawText.lastIndexOf("}");
          parsed = JSON.parse(rawText.slice(start, end + 1));
        }

        return new Response(JSON.stringify(parsed), {
          status: 200,
          headers: corsHeaders,
        });
      } catch (err) {
        return new Response(
          JSON.stringify({
            error: "Unexpected server error.",
            detail: String(err),
          }),
          { status: 500, headers: corsHeaders },
        );
      }
    }

    // 2. باقي الصفحات والملفات الثابتة من dist
    return env.ASSETS.fetch(request);
  },
};
