/**
 * Prepares Cloudflare Pages preview AFTER Vite's normal prerender build.
 * The real static route HTML remains intact; only selected dynamic URLs
 * invoke Pages Functions. Never rewrite unknown URLs to the SEO homepage.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, unlinkSync } from "node:fs";
import { resolve } from "node:path";
import { RETIRED_MEDIA_PATHS } from "./retired-media.mjs";
import { BROWSER_SECURITY_HEADERS } from "./browser-security-headers.mjs";

const dir = resolve(process.cwd(), "dist");
const shellFile = resolve(dir, "app-shell.html");
if (!existsSync(shellFile)) throw new Error("Missing dist/app-shell.html; run npm run build first.");
const shell = readFileSync(shellFile, "utf8");
if (!/name=["']robots["'][^>]*content=["']noindex, follow["']/.test(shell)
  || /<link[^>]+rel=["']canonical["']/.test(shell)) {
  throw new Error("Fallback must be noindex with no canonical.");
}
writeFileSync(resolve(dir, "404.html"), shell, "utf8");

// Pages serves folder/index.html at /folder/ but file.html at /file.
// Our sitemap, React routes and canonical tags all use extensionless URLs
// without a trailing slash. Flatten route indexes AFTER the ordinary build
// checks; keep publisher-notes JSON and the Vercel build layout untouched.
// https://developers.cloudflare.com/pages/configuration/serving-pages/
function flattenRoutes(folder) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === "publisher-notes") continue;
    const child = resolve(folder, entry.name);
    flattenRoutes(child);
    const index = resolve(child, "index.html");
    if (existsSync(index)) {
      writeFileSync(child + ".html", readFileSync(index));
      unlinkSync(index);
    }
  }
}
flattenRoutes(dir);

// A staging pages.dev *production* deployment is not necessarily a preview URL.
// Make every staging static page explicitly noindex by default. Removing this
// protection requires a deliberate environment flag at owner-approved cutover.
const productionApproved = process.env.TRADEHQ_CLOUDFLARE_LIVE === "1";
// Cloudflare _headers supports host-qualified URL patterns. Keep BOTH the
// main and per-deployment pages.dev mirrors noindex after custom-domain launch.
// Pages Functions do not inherit these rules and must set their own headers.
const pagesDevNoindex =
  "/media-credits.json\n  X-Robots-Tag: noindex\n" +
  "https://:project.pages.dev/*\n  X-Robots-Tag: noindex\n" +
  "https://:version.:project.pages.dev/*\n  X-Robots-Tag: noindex\n";
const securityHeaders = Object.entries(BROWSER_SECURITY_HEADERS)
  .map(([name, value]) => "  " + name + ": " + value + "\n").join("");
writeFileSync(resolve(dir, "_headers"), "/*\n"
  + (productionApproved ? "" : "  X-Robots-Tag: noindex\n")
  + securityHeaders + pagesDevNoindex + "/market-explained/navigation.js\n  Cache-Control: no-store\n  X-Robots-Tag: noindex\n/market-explained/navigation.css\n  Cache-Control: no-store\n  X-Robots-Tag: noindex\n", "utf8");
const include = [
  "/videos/tradehq-simulator.mp4", "/videos/tradehq-candlestick.mp4",
  "/auth", "/reset-password", "/admin", "/admin/*",
  "/trader/*", "/trade/*", "/challenge", "/challenge/*",
  "/courses/*", "/course-sitemap.xml", "/learn/article/*",
  "/market-explained", "/market-explained/*", "/market-explained-sitemap.xml",
  "/api/contact", "/api/fx-reference", ...RETIRED_MEDIA_PATHS
];
if (include.length > 100 || include.some((x) => x.length > 100)) {
  throw new Error("Cloudflare Pages Functions routing limit exceeded.");
}
writeFileSync(resolve(dir, "_routes.json"),
  JSON.stringify({ version: 1, include, exclude: ["/market-explained/navigation.js", "/market-explained/navigation.css"] }, null, 2) + "\n");

for (const required of ["index.html", "sitemap.xml", "robots.txt", "ads.txt", "404.html", "app-shell.html"]) {
  if (!existsSync(resolve(dir, required))) throw new Error("Missing Cloudflare output: " + required);
}
console.log("Cloudflare preview prepared: prerendered static routes retained; narrow Functions routing.");
