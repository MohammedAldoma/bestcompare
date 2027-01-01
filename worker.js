// worker.js
import {
  onRequestPost,
  onRequestOptions,
} from "./functions/api/generate-comparison.js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const isApiRoute =
      url.pathname === "/api/generate-comparison" ||
      url.pathname === "/api/generate";

    if (isApiRoute) {
      if (request.method === "OPTIONS") {
        return onRequestOptions();
      }

      if (request.method === "POST") {
        const waitUntil =
          ctx && typeof ctx.waitUntil === "function"
            ? ctx.waitUntil.bind(ctx)
            : () => {};

        return onRequestPost({
          request,
          env,
          waitUntil,
        });
      }

      return new Response(
        JSON.stringify({
          ok: false,
          code: "METHOD_NOT_ALLOWED",
          error: "Method not allowed. Use POST.",
        }),
        {
          status: 405,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            Allow: "POST, OPTIONS",
            "Access-Control-Allow-Origin": "*",
          },
        },
      );
    }

    // Serve static assets / SPA fallback for all non-API routes
    return env.ASSETS.fetch(request);
  },
};
