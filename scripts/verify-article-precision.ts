import { COMPARE_PAIRS } from "../src/lib/seoData";
import assert from "node:assert/strict";
import { LEARN_ARTICLES } from "../src/lib/learnArticles";
import { ARTICLE_REFERENCES } from "../src/lib/articleReferences";
const bySlug=new Map(LEARN_ARTICLES.map(a=>[a.slug,a]));
const all=LEARN_ARTICLES.flatMap(a=>a.sections.flatMap(s=>s.paragraphs)).join("\n");
assert.equal(LEARN_ARTICLES.length,10);
assert.equal(bySlug.size, LEARN_ARTICLES.length, "Article slugs must be unique");
const guest = bySlug.get("ai-bubble-vs-dot-com-bubble")!;
assert.equal(guest.author, "Troy Swetnam");
assert.equal(guest.title, "Is AI a Bubble? 2 Clues From the Dot-Com Crash");
assert.equal(LEARN_ARTICLES.filter(a => a.author).length, 1);
assert.deepEqual(guest.sections.map(section => section.heading), [
  "Clue 1: What does hype do to prices?",
  "The story of Allbirds",
  "Zapata and Zap.Com",
  "Clue 2: Can earnings live up to expectations?",
  "So, are we in another bubble?",
]);
assert.ok(guest.sections[4].paragraphs.includes("History provides warnings, not schedules."));
assert.equal(ARTICLE_REFERENCES[guest.slug].length, 7);
for (const reference of ARTICLE_REFERENCES[guest.slug]) {
  assert.match(reference.href, /^https:\/\//);
  assert.ok(guest.sections.some(section => section.paragraphs.includes(reference.label)));
}
assert.equal(guest.relatedLinks[0]?.href, "/practice");
assert.doesNotMatch(all,/Candlestick charts are the most popular|You can trade 170 assets/);
assert.match(all,/hollow-candle conventions vary/);
assert.match(all,/The Nasdaq-100 is a distinct index/);
assert.match(all,/cancelled or expire before the quoted price/);
for (const [slug,ref] of [["crypto-vs-stocks","https://www.nyse.com/trade/trading-information"],["stock-market-index-etfs","https://indexes.nasdaq.com/Index/Overview/NDX"],["market-orders-vs-limit-orders","https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-14"]]) assert.ok(ARTICLE_REFERENCES[slug].some(x=>x.href===ref),slug);
assert.ok(bySlug.get("technical-indicators-rsi-macd-moving-averages")?.sections.some(s=>s.paragraphs.some(p=>p.includes("does not provide a MACD chart overlay"))));
const examples = bySlug.get("technical-indicators-rsi-macd-moving-averages")!;
assert.match(examples.sections[0].paragraphs.join(" "), /three-period SMA.*\(98 \+ 100 \+ 102\) \/ 3 = 100/);
assert.match(examples.sections[1].paragraphs.join(" "), /already-smoothed inputs.*100 − 100 \/ \(1 \+ RS\).*RS is 3 and RSI is 75/);
assert.match(examples.sections[1].paragraphs.join(" "), /not TradeHQ’s RSI-style practice value/);
assert.match(examples.sections[2].paragraphs.join(" "), /104 − 100 = 4.*already-calculated signal line is 2\.5.*4 − 2\.5 = 1\.5/);
const strategyCopy = bySlug.get("trading-strategies-for-beginners")!.sections[2].paragraphs.join(" ");
assert.match(strategyCopy, /same fictional price path and start with \$120 in virtual cash/);
assert.match(strategyCopy, /one purchase with all \$120 on the first date.*two \$60 purchases one week apart.*first date/);
assert.match(strategyCopy, /include any unspent cash.*same observation dates.*ignore fees and interest/);
assert.doesNotMatch(strategyCopy, /same total contribution and dates/);
console.log("PASS learning article precision and primary source scope");

assert.equal(COMPARE_PAIRS.length,8);
assert.ok(COMPARE_PAIRS.filter(p=>p.a.symbol==="BTC").every(p=>p.a.tag==="Digital network asset"));
assert.equal(COMPARE_PAIRS.find(p=>p.slug==="stocks-vs-crypto")?.a.tag,"Index-tracking fund");
assert.equal(COMPARE_PAIRS.find(p=>p.slug==="forex-vs-stocks")?.a.tag,"Currency-pair exposure");
assert.ok(COMPARE_PAIRS.find(p=>p.slug==="bitcoin-vs-gold")?.sources.some(s=>s.href==="https://www.spdrgoldshares.com/usa/gld/"));
console.log("PASS neutral comparison labels and source scope");
