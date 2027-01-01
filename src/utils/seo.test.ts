import test from "node:test";
import assert from "node:assert/strict";
import {
  buildJsonLdSchema,
  escapeCsvCell,
  escapeHtml,
  exportClickStatsToCsv,
  exportComparisonToHtml,
  extractAffiliateLinksFromGenerated,
  generateRobotsTxt,
  generateSitemapXml,
  getTopClickedProducts,
  incrementClickRecord,
  normalizeGeneratedComparison,
  resolveProductAffiliateUrl,
  sanitizeAffiliateUrl,
} from "./seo";
import {
  buildStaticCacheFiles,
  deleteCachedComparison,
  detectQueryLanguage,
  normalizeComparisonSlug,
  readCompareSlugFromLocation,
  recordCacheHit,
  upsertCachedComparison,
  type ComparisonsCacheMap,
} from "./comparisonCache";
import {
  formatLocalizedCurrency,
  SUPPORTED_LANGUAGES,
} from "../i18n/languages";
import { INITIAL_AFFILIATE_LINKS, SEED_COMPARISON } from "../data/seedData";
import { getEffectiveArticleLang, getTextDir } from "../types/comparison";
import {
  buildProductImageQuery,
  isSafeImageTitle,
  sanitizeImageUrl,
} from "./imageFetcher";
import {
  containsInternalOrSensitiveData,
  DEFAULT_SITE_BASE_URL,
  isInternalOrPreviewHost,
  resolvePublicSiteBaseUrl,
  validateSiteBaseUrl,
} from "./siteUrl";
import { verifyAdminPin } from "./adminAuth";

test("supports all 12 global languages with Arabic as RTL", () => {
  assert.equal(SUPPORTED_LANGUAGES.length, 12);
  const ar = SUPPORTED_LANGUAGES.find((l) => l.code === "ar");
  const en = SUPPORTED_LANGUAGES.find((l) => l.code === "en");
  assert.equal(ar?.dir, "rtl");
  assert.equal(ar?.nativeName, "العربية");
  assert.equal(en?.dir, "ltr");
});

test("getTextDir and getEffectiveArticleLang isolate English articles inside Arabic UI", () => {
  assert.equal(getTextDir("ar"), "rtl");
  assert.equal(getTextDir("he"), "rtl");
  assert.equal(getTextDir("en"), "ltr");
  assert.equal(getTextDir("fr"), "ltr");

  // Seed adapts to UI language
  assert.equal(getEffectiveArticleLang(SEED_COMPARISON, "ar"), "ar");
  assert.equal(getEffectiveArticleLang(SEED_COMPARISON, "en"), "en");

  // Generated English comparison stays English LTR even when UI is Arabic
  const generatedEn = {
    ...SEED_COMPARISON,
    isSeed: false,
    language: "en" as const,
    articleLang: "en" as const,
  };
  assert.equal(getEffectiveArticleLang(generatedEn, "ar"), "en");
  assert.equal(getTextDir(getEffectiveArticleLang(generatedEn, "ar")), "ltr");
});

test("sanitizeImageUrl allows https and local asset paths while blocking unsafe schemes", () => {
  assert.equal(
    sanitizeImageUrl("https://cdn.openverse.org/thumb.jpg"),
    "https://cdn.openverse.org/thumb.jpg",
  );
  assert.equal(
    sanitizeImageUrl(
      "/src/assets/images/product_openrun_bone_1798667117294.jpg",
    ),
    "/src/assets/images/product_openrun_bone_1798667117294.jpg",
  );
  assert.equal(sanitizeImageUrl("javascript:alert(1)"), "");
  assert.equal(sanitizeImageUrl("data:image/svg+xml,<svg/>"), "");
});

test("formatLocalizedCurrency converts USD into localized formats", () => {
  const usd = formatLocalizedCurrency(100, "USD", "en");
  const sar = formatLocalizedCurrency(100, "SAR", "en");
  assert.ok(usd.includes("100"));
  assert.ok(sar.includes("375"));
});

test("sanitizeAffiliateUrl accepts http/https and blocks dangerous schemes", () => {
  assert.equal(
    sanitizeAffiliateUrl("https://www.amazon.com/dp/B123"),
    "https://www.amazon.com/dp/B123",
  );
  assert.equal(sanitizeAffiliateUrl("javascript:alert(1)"), "");
  assert.equal(
    sanitizeAffiliateUrl("data:text/html,<script>alert(1)</script>"),
    "",
  );
});

test("escapeHtml and escapeCsvCell neutralize injection payloads", () => {
  assert.equal(
    escapeHtml(`<script>alert("x" & 'y')</script>`),
    "&lt;script&gt;alert(&quot;x&quot; &amp; &#39;y&#39;)&lt;/script&gt;",
  );
  assert.equal(escapeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`);
});

test("buildJsonLdSchema includes WebSite, Organization, BreadcrumbList, ItemList, and FAQPage", () => {
  const schema = buildJsonLdSchema(
    SEED_COMPARISON,
    "en",
    "https://bestcompare.site/#test",
  ) as {
    "@context": string;
    "@graph": Array<{
      "@type": string;
      numberOfItems?: number;
      mainEntity?: unknown[];
    }>;
  };
  assert.equal(schema["@context"], "https://schema.org");
  const types = schema["@graph"].map((n) => n["@type"]);
  assert.deepEqual(types, [
    "WebSite",
    "Organization",
    "BreadcrumbList",
    "ItemList",
    "FAQPage",
  ]);
});

test("generateSitemapXml and generateRobotsTxt include hreflang alternates and sitemap URL", () => {
  const xml = generateSitemapXml("https://bestcompare.site", [SEED_COMPARISON]);
  assert.ok(xml.includes('hreflang="ar"'));
  assert.ok(xml.includes('hreflang="ja"'));
  assert.ok(xml.includes(SEED_COMPARISON.slug));
  const robots = generateRobotsTxt("https://bestcompare.site");
  assert.ok(robots.includes("Sitemap: https://bestcompare.site/sitemap.xml"));
});

test("exportComparisonToHtml escapes untrusted strings, keeps article dir/lang, and emits hreflang + manualImageUrl", () => {
  const maliciousPage = {
    ...SEED_COMPARISON,
    isSeed: false,
    language: "en" as const,
    articleLang: "en" as const,
    titleEn: "Test <img src=x onerror=alert(1)> Title",
    products: [
      {
        ...SEED_COMPARISON.products[0],
        manualImageUrl: "https://cdn.example.com/uplift-v2.jpg",
        affiliatePlaceholder: "javascript:alert(1)",
      },
    ],
  };
  const html = exportComparisonToHtml(maliciousPage, "ar", {});
  assert.ok(html.includes('<html lang="en" dir="ltr">'));
  assert.ok(html.includes('hreflang="ar"'));
  assert.ok(html.includes('hreflang="x-default"'));
  assert.ok(html.includes('property="og:locale"'));
  assert.ok(html.includes("https://cdn.example.com/uplift-v2.jpg"));
  assert.ok(html.includes('rel="nofollow sponsored noopener noreferrer"'));
  assert.ok(html.includes("&lt;img src=x onerror=alert(1)&gt;"));
  assert.ok(!html.includes("javascript:alert(1)"));
});

test("isSafeImageTitle rejects cardboard/DIY/junk photos and buildProductImageQuery builds fallback queries", () => {
  assert.equal(
    isSafeImageTitle("DIY cardboard standing desk prototype"),
    false,
  );
  assert.equal(isSafeImageTitle("Cartoon clipart desk drawing"), false);
  assert.equal(isSafeImageTitle("Old broken desk in warehouse"), false);
  assert.equal(
    isSafeImageTitle("Modern ergonomic standing desk office setup"),
    true,
  );

  assert.equal(
    buildProductImageQuery({
      imageQuery: "FlexiSpot E7 standing desk",
      name: "FlexiSpot E7",
      category: "Desks",
    }),
    "FlexiSpot E7 standing desk",
  );
  assert.equal(
    buildProductImageQuery({ name: "UPLIFT V2", category: "Standing Desks" }),
    "UPLIFT V2 Standing Desks product photo",
  );
});

test("incrementClickRecord, getTopClickedProducts, and exportClickStatsToCsv work accurately", () => {
  let clicks = {};
  clicks = incrementClickRecord(
    clicks,
    "shokz-openrun-pro-2",
    "amazon",
    "2026-12-20T10:00:00Z",
  );
  clicks = incrementClickRecord(
    clicks,
    "powerbeats-pro-2",
    "noon",
    "2026-12-20T10:01:00Z",
  );
  clicks = incrementClickRecord(
    clicks,
    "powerbeats-pro-2",
    "amazon",
    "2026-12-20T10:02:00Z",
  );
  const ranked = getTopClickedProducts([SEED_COMPARISON], clicks, "en");
  assert.equal(ranked[0].productId, "powerbeats-pro-2");
  assert.equal(ranked[0].total, 2);
  const csv = exportClickStatsToCsv(ranked);
  assert.ok(csv.includes("product_id,product_name"));
  assert.ok(csv.includes("powerbeats-pro-2"));
});

test("resolveProductAffiliateUrl and normalizeGeneratedComparison behave safely", () => {
  const resolved = resolveProductAffiliateUrl(
    SEED_COMPARISON.products[0],
    INITIAL_AFFILIATE_LINKS,
    "noon",
  );
  assert.equal(resolved.network, "noon");
  const page = normalizeGeneratedComparison(
    {
      title: "Best Standing Desks 2026",
      comparisonColumns: [{ key: "motor", label: "Motor System" }],
      products: [
        {
          rank: 1,
          name: "FlexiSpot E7",
          brand: "FlexiSpot",
          priceNumeric: 499,
          rating: 9.9,
          imageQuery: "FlexiSpot E7 standing desk",
          imageUrl: "javascript:bad()",
          specs: [{ key: "motor", value: "Dual Motor" }],
          affiliatePlaceholder: "javascript:evil()",
        },
      ],
      faqs: [],
      buyingGuide: { title: "Guide", mistakes: [], checklist: [] },
      useCases: [],
    },
    "Best Standing Desks 2026",
    "en",
  );
  assert.equal(page.articleLang, "en");
  assert.equal(page.products[0].imageQuery, "FlexiSpot E7 standing desk");
  assert.equal(page.products[0].imageUrl, undefined);
  assert.equal(page.products[0].rating, 5);
  assert.ok(
    page.products[0].affiliatePlaceholder.startsWith(
      "https://www.amazon.com/s?k=",
    ),
  );
  assert.equal(page.comparisonColumns.length, 4);
});

test("siteUrl rejects localhost, preview, and Cloud Run hosts and accepts public domains", () => {
  assert.equal(isInternalOrPreviewHost("localhost"), true);
  assert.equal(isInternalOrPreviewHost("127.0.0.1"), true);
  assert.equal(isInternalOrPreviewHost("ais-dev-abc123.run.app"), true);
  assert.equal(
    isInternalOrPreviewHost("ais-pre-xyz789.us-west1.run.app"),
    true,
  );
  assert.equal(isInternalOrPreviewHost("bestcompare.example.com"), false);
  assert.equal(isInternalOrPreviewHost("myreviews.org"), false);

  assert.equal(
    resolvePublicSiteBaseUrl("http://localhost:3000"),
    DEFAULT_SITE_BASE_URL,
  );
  assert.equal(
    resolvePublicSiteBaseUrl("https://ais-dev-abc.run.app"),
    DEFAULT_SITE_BASE_URL,
  );
  assert.equal(resolvePublicSiteBaseUrl(""), DEFAULT_SITE_BASE_URL);
  assert.equal(
    resolvePublicSiteBaseUrl("https://myreviews.org/"),
    "https://myreviews.org",
  );

  assert.equal(
    validateSiteBaseUrl("https://ais-pre-test.run.app").valid,
    false,
  );
  assert.equal(validateSiteBaseUrl("https://myreviews.org").valid, true);
});

test("exported HTML, JSON-LD, sitemap.xml, and robots.txt strip internal/preview URLs and sensitive keys", () => {
  const dirtyOrigin = "https://ais-dev-secret-preview.run.app";
  const html = exportComparisonToHtml(
    SEED_COMPARISON,
    "en",
    INITIAL_AFFILIATE_LINKS,
    dirtyOrigin,
  );
  assert.equal(containsInternalOrSensitiveData(html), false);
  assert.ok(
    html.includes(
      `<link rel="canonical" href="${DEFAULT_SITE_BASE_URL}/comparisons/`,
    ),
  );
  assert.ok(
    html.includes(
      `<meta property="og:url" content="${DEFAULT_SITE_BASE_URL}/comparisons/`,
    ),
  );
  assert.ok(
    html.includes(
      `<meta name="twitter:url" content="${DEFAULT_SITE_BASE_URL}/comparisons/`,
    ),
  );
  assert.ok(html.includes(`"@id": "${DEFAULT_SITE_BASE_URL}/#website"`));
  assert.ok(html.includes(`"@id": "${DEFAULT_SITE_BASE_URL}/#organization"`));
  assert.ok(html.includes('hreflang="en"'));
  assert.ok(html.includes('hreflang="ar"'));

  const schema = buildJsonLdSchema(
    SEED_COMPARISON,
    "en",
    "http://localhost:3000/#test",
    undefined,
    "http://localhost:3000",
  );
  const schemaStr = JSON.stringify(schema);
  assert.equal(containsInternalOrSensitiveData(schemaStr), false);
  assert.ok(schemaStr.includes(DEFAULT_SITE_BASE_URL));

  const xml = generateSitemapXml("https://ais-pre-internal.run.app", [
    SEED_COMPARISON,
  ]);
  assert.equal(containsInternalOrSensitiveData(xml), false);
  assert.ok(xml.includes(`${DEFAULT_SITE_BASE_URL}/sitemap`));

  const robots = generateRobotsTxt("http://127.0.0.1:3000");
  assert.equal(containsInternalOrSensitiveData(robots), false);
  assert.ok(robots.includes(`Sitemap: ${DEFAULT_SITE_BASE_URL}/sitemap.xml`));
});

test("verifyAdminPin validates hashed default PIN and rejects wrong values", async () => {
  assert.equal(await verifyAdminPin("magnum2020x2"), true);
  assert.equal(await verifyAdminPin("000000000000"), false);
  assert.equal(await verifyAdminPin(""), false);
});

test("normalizeComparisonSlug, detectQueryLanguage, and readCompareSlugFromLocation handle multilingual queries", () => {
  assert.equal(
    normalizeComparisonSlug("Best Robot Vacuum 2026!"),
    "best-robot-vacuum-2026",
  );
  assert.equal(
    normalizeComparisonSlug("iPhone 16 Pro vs. Samsung S25 Ultra?"),
    "iphone-16-pro-vs-samsung-s25-ultra",
  );
  assert.equal(
    normalizeComparisonSlug("أفضل مكنسة روبوت 2026"),
    "أفضل-مكنسة-روبوت-2026",
  );

  assert.equal(detectQueryLanguage("Best Budget Mic for Podcasting"), "en");
  assert.equal(detectQueryLanguage("أفضل سماعات لاسلكية"), "ar");
  assert.equal(detectQueryLanguage("mejores auriculares baratos"), "es");
  assert.equal(detectQueryLanguage("meilleur casque sans fil"), "fr");
  assert.equal(detectQueryLanguage("лучшие наушники"), "ru");
  assert.equal(detectQueryLanguage("おすすめ ワイヤレスイヤホン"), "ja");
  assert.equal(detectQueryLanguage("最好的降噪耳机"), "zh");
  assert.equal(detectQueryLanguage("सर्वश्रेष्ठ वायरलेस ईयरबड्स"), "hi");

  assert.equal(
    readCompareSlugFromLocation("/compare/best-robot-vacuum-2026", ""),
    "best-robot-vacuum-2026",
  );
  assert.equal(
    readCompareSlugFromLocation("/", "#/compare/iphone-vs-samsung"),
    "iphone-vs-samsung",
  );
  assert.equal(readCompareSlugFromLocation("/about", ""), null);
});

test("comparisonCache supports upsert, hit counting, deletion, and sanitized static bundle generation", () => {
  let cache: ComparisonsCacheMap = {};
  const page = normalizeGeneratedComparison(
    {
      slug: "best-robot-vacuum-2026",
      category: "Robot Vacuums",
      title: "Best Robot Vacuums 2026",
      intro: "Top picks tested for suction and navigation.",
      conclusion: "Roborock S8 MaxV leads overall value.",
      products: [
        {
          id: "p1",
          rank: 1,
          badge: "Best Overall",
          brand: "Roborock",
          name: "Roborock S8 MaxV Ultra",
          priceUSD: 1299,
          rating: 4.8,
          reviewCount: 1520,
          imageQuery: "Roborock S8 MaxV robot vacuum",
          bestFor: "Homes with pets",
          summary: "Flagship suction and auto-empty dock.",
          specs: {
            suctionPower: "10000 Pa",
            batteryLife: "180 min",
            navigation: "LiDAR",
            mopping: "Sonic Vibrating",
          },
          pros: [
            "Great suction",
            "Reliable mapping",
            "Quiet dock",
            "Auto mop wash",
          ],
          cons: ["Expensive", "Large dock", "Heavy unit"],
          affiliateLinks: {
            amazon: "https://www.amazon.com/dp/B0TEST123",
            noon: "javascript:bad()",
            aliexpress: "https://www.aliexpress.com/item/123.html",
            custom: "https://roborock.com/s8",
          },
        },
      ],
      faqs: [{ question: "Worth it?", answer: "Yes for busy homes." }],
    },
    "Best Robot Vacuum 2026",
    "en",
  );

  assert.equal(page.slug, "best-robot-vacuum-2026");
  assert.equal(page.shortCategory, "Robot Vacuums");
  assert.equal(
    page.heroSummary,
    "Top picks tested for suction and navigation.",
  );
  assert.equal(page.conclusion, "Roborock S8 MaxV leads overall value.");
  assert.equal(page.products[0].awardLabel, "Best Overall");
  assert.equal(page.products[0].priceNumeric, 1299);
  assert.equal(
    page.products[0].shortReview,
    "Flagship suction and auto-empty dock.",
  );
  assert.equal(page.comparisonColumns[0].key, "suctionPower");
  assert.equal(page.products[0].specs[0].value, "10000 Pa");

  const extracted = extractAffiliateLinksFromGenerated(
    {
      products: [
        {
          affiliateLinks: {
            amazon: "https://www.amazon.com/dp/B0TEST123",
            noon: "javascript:bad()",
            aliexpress: "https://www.aliexpress.com/item/123.html",
            custom: "https://roborock.com/s8",
          },
        },
      ],
    },
    page,
  );
  assert.equal(
    extracted[page.products[0].id].amazon,
    "https://www.amazon.com/dp/B0TEST123",
  );
  assert.ok(
    extracted[page.products[0].id].noon.startsWith("https://www.noon.com/"),
  );
  assert.equal(extracted[page.products[0].id].saas, "https://roborock.com/s8");

  cache = upsertCachedComparison(
    cache,
    {
      slug: "best-robot-vacuum-2026",
      query: "Best Robot Vacuum 2026",
      language: "en",
      page,
    },
    "2026-12-30T10:00:00Z",
  );
  assert.equal(cache["best-robot-vacuum-2026"].hits, 1);

  cache = recordCacheHit(
    cache,
    "best-robot-vacuum-2026",
    "2026-12-30T11:00:00Z",
  );
  assert.equal(cache["best-robot-vacuum-2026"].hits, 2);

  const bundle = buildStaticCacheFiles(
    cache,
    [SEED_COMPARISON],
    extracted,
    "https://ais-dev-preview.run.app",
  );
  const paths = bundle.files.map((f) => f.path);
  assert.ok(paths.includes("sitemap.xml"));
  assert.ok(paths.includes("robots.txt"));
  assert.ok(paths.includes("cached-queries.json"));
  assert.ok(paths.includes("compare/best-robot-vacuum-2026/index.html"));
  assert.equal(containsInternalOrSensitiveData(bundle.sitemapXml), false);
  assert.equal(containsInternalOrSensitiveData(bundle.robotsTxt), false);
  assert.equal(containsInternalOrSensitiveData(bundle.manifestJson), false);
  assert.ok(
    bundle.sitemapXml.includes(
      `${DEFAULT_SITE_BASE_URL}/compare/best-robot-vacuum-2026`,
    ),
  );
  const htmlEntry = bundle.files.find(
    (f) => f.path === "compare/best-robot-vacuum-2026/index.html",
  );
  assert.ok(
    htmlEntry?.content.includes("Roborock S8 MaxV leads overall value."),
  );

  cache = deleteCachedComparison(cache, "best-robot-vacuum-2026");
  assert.equal(Object.keys(cache).length, 0);
});
