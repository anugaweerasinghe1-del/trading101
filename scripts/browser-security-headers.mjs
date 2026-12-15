/** Shared by Pages static output and Functions; no reporting endpoint or telemetry. */
export const RESOURCE_CSP_REPORT_ONLY = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "script-src 'self' 'unsafe-inline' https://cdn.amplitude.com https://challenges.cloudflare.com https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https://cbdktpjgczhthflspqjb.supabase.co wss://cbdktpjgczhthflspqjb.supabase.co https://api.github.com https://api2.amplitude.com https://cloudflareinsights.com",
  "frame-src 'self' https://challenges.cloudflare.com",
  "worker-src 'self' blob:",
  "form-action 'self'",
].join("; ");

export const BROWSER_SECURITY_HEADERS = Object.freeze({
  // Enforce structural safeguards first; script, connect and other resource rules remain staged.
  "Content-Security-Policy": "frame-ancestors 'self'; base-uri 'self'; object-src 'none'",
  "Content-Security-Policy-Report-Only": RESOURCE_CSP_REPORT_ONLY,
  "X-Frame-Options": "SAMEORIGIN",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
});

export function withBrowserSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(BROWSER_SECURITY_HEADERS)) headers.set(name, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
