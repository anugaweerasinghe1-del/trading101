import { HUB } from "../supabase/functions/_shared/marketExplained";
import { onRequestGet as article } from "../functions/market-explained/[[path]]";
import { onRequestGet as sitemap } from "../functions/market-explained-sitemap.xml";

// This entry point supports a section-only release on the existing Pages hostname.
export default {
  fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (request.method !== "GET" && request.method !== "HEAD") return fetch(request);

    const path = url.pathname.replace(/\/+$/, "");
    const handler = path === HUB || path.startsWith(HUB + "/")
      ? article
      : url.pathname === "/market-explained-sitemap.xml" ? sitemap : undefined;
    if (!handler) return fetch(request);
    if (request.method === "GET") return handler({ request });
    return handler({ request }).then(response => new Response(null, response));
  },
};
