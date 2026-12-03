import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ASSETS } from "../src/lib/assets";
import { getAssetSimulatorSeo } from "../src/lib/assetSimulatorSeo";
import { getRouteMetadataOverride } from "../src/lib/routeMetadataOverrides";
import { uniqueRoutes } from "./routes";

const baseline = JSON.parse(readFileSync("scripts/fixtures/asset-seo-published.json", "utf8"));
const routes = uniqueRoutes();
for (const before of baseline) {
  const route = routes.find(r => r.path === before.path)!;
  assert.ok(route, before.path);
  assert.deepEqual({title:route.title,description:route.description,noindex:route.noindex}, before.metadata, before.path + ": preserve published head and indexability");
  const asset = ASSETS.find(a => route.path === `/trade/${a.id}`)!;
  const metadata = {...getAssetSimulatorSeo(asset), ...getRouteMetadataOverride(route.path)};
  assert.equal(metadata.title, route.title, route.path + ": shared title");
  assert.equal(metadata.description, route.description, route.path + ": shared description");
}
const page = readFileSync("src/pages/TradeAsset.tsx", "utf8");
assert.match(page, /getAssetSimulatorSeo\(routeAsset\)/);
assert.doesNotMatch(page, /generateAssetMetaTitle|generateAssetMetaDescription/);
assert.equal(routes.find(r => r.path === "/")?.title, "TradeHQ — Free Paper Trading Simulator | $100K Virtual Cash (No Signup)");
console.log(`PASS ${baseline.length} asset routes retain published metadata and indexability with shared React/prerender fallback; homepage title preserved.`);
