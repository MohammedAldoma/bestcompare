import type { LanguageCode } from "../i18n/languages";

export interface OnDemandRequestParams {
  query: string;
  language: LanguageCode;
  timeoutMs?: number;
}

export type OnDemandResult =
  | {
      ok: true;
      data: Record<string, unknown>;
      language: LanguageCode;
      query: string;
      endpointUsed: "/api/generate-comparison" | "/api/generate";
    }
  | {
      ok: false;
      error: string;
      code: string;
      retryable: boolean;
    };

function getFriendlyError(
  lang: LanguageCode,
  code: string,
  status?: number,
): string {
  const isAr = lang === "ar";
  if (code === "TIMEOUT" || status === 504) {
    return isAr
      ? "استغرق توليد المقارنة وقتاً أطول من المعتاد. يرجى المحاولة مرة أخرى."
      : "Generating this comparison took longer than expected. Please try again.";
  }
  if (code === "RATE_LIMIT" || status === 429) {
    return isAr
      ? "تم الوصول إلى حد الطلبات المؤقت. انتظر لحظة ثم أعد المحاولة."
      : "Too many requests right now. Please wait a moment and retry.";
  }
  if (code === "INVALID_QUERY" || status === 400) {
    return isAr
      ? "يرجى إدخال اسم منتج أو مقارنة واضحة (حرفان على الأقل)."
      : "Please enter a valid product or comparison query (at least 2 characters).";
  }
  if (code === "NETWORK_ERROR") {
    return isAr
      ? "تعذر الاتصال بالخادم. تحقق من اتصالك بالإنترنت ثم أعد المحاولة."
      : "Could not reach the comparison server. Check your connection and retry.";
  }
  if (code === "MISSING_KEY" || status === 503) {
    return isAr
      ? "محرك المقارنة الفوري غير متاح حالياً. يرجى المحاولة لاحقاً."
      : "The on-demand comparison engine is temporarily unavailable. Please try again later.";
  }
  return isAr
    ? "تعذر إنشاء هذه المقارنة الآن. يرجى إعادة المحاولة."
    : "Unable to generate this comparison right now. Please try again.";
}

async function postJsonWithTimeout(
  url: string,
  body: Record<string, unknown>,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch("/api/generate-comparison", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Calls the secure backend proxy endpoint `/api/generate-comparison` with `{ query, language }`.
 * If that route is unavailable (404/405), falls back cleanly to `/api/generate` on the same origin.
 * Zero API keys or Gemini SDK imports ever exist in the frontend bundle.
 */
export async function requestOnDemandComparison(
  params: OnDemandRequestParams,
): Promise<OnDemandResult> {
  const query = params.query.trim();
  const language = params.language;
  const timeoutMs = params.timeoutMs ?? 45000;

  if (query.length < 2) {
    return {
      ok: false,
      error: getFriendlyError(language, "INVALID_QUERY", 400),
      code: "INVALID_QUERY",
      retryable: false,
    };
  }

  const attempts: Array<{
    endpoint: "/api/generate-comparison" | "/api/generate";
    payload: Record<string, unknown>;
  }> = [
    {
      endpoint: "/api/generate-comparison",
      payload: { query, language },
    },
    {
      endpoint: "/api/generate",
      payload: { keyword: query, lang: language },
    },
  ];

  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    try {
      const resp = await postJsonWithTimeout(
        attempt.endpoint,
        attempt.payload,
        timeoutMs,
      );

      // If primary endpoint is missing (e.g., older dev route or static host), try fallback
      if ((resp.status === 404 || resp.status === 405) && i === 0) {
        continue;
      }

      let json: Record<string, unknown> | null = null;
      try {
        json = (await resp.json()) as Record<string, unknown>;
      } catch {
        json = null;
      }

      if (
        resp.ok &&
        json &&
        json.ok === true &&
        json.data &&
        typeof json.data === "object"
      ) {
        return {
          ok: true,
          data: json.data as Record<string, unknown>,
          language,
          query,
          endpointUsed: attempt.endpoint,
        };
      }

      const code = String(
        json?.code || (resp.status === 429 ? "RATE_LIMIT" : "UPSTREAM_ERROR"),
      );
      // Never surface raw upstream stack traces or internal server messages
      const safeError = getFriendlyError(language, code, resp.status);
      return {
        ok: false,
        error: safeError,
        code,
        retryable: resp.status !== 400,
      };
    } catch (err) {
      const isAbort =
        err instanceof DOMException
          ? err.name === "AbortError"
          : err instanceof Error && err.name === "AbortError";
      if (isAbort) {
        return {
          ok: false,
          error: getFriendlyError(language, "TIMEOUT", 504),
          code: "TIMEOUT",
          retryable: true,
        };
      }
      if (i === 0) {
        continue;
      }
      return {
        ok: false,
        error: getFriendlyError(language, "NETWORK_ERROR"),
        code: "NETWORK_ERROR",
        retryable: true,
      };
    }
  }

  return {
    ok: false,
    error: getFriendlyError(language, "UPSTREAM_ERROR"),
    code: "UPSTREAM_ERROR",
    retryable: true,
  };
}

export function humanizeSlugToQuery(slug: string): string {
  const decoded = (() => {
    try {
      return decodeURIComponent(slug);
    } catch {
      return slug;
    }
  })();
  return decoded.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
}
