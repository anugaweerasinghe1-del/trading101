import { withBrowserSecurityHeaders } from "../scripts/browser-security-headers.mjs";

// _routes.json keeps static traffic outside Functions; _headers covers that layer.
// The same contract wraps dynamic HTML, fallbacks and handled error/redirect responses.
export async function onRequest({ next }: { next: () => Promise<Response> }): Promise<Response> {
  return withBrowserSecurityHeaders(await next());
}
