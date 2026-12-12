import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(path, "utf8");
const nav=read("src/components/Navigation.tsx");
const pageTransition=read("src/components/PageTransition.tsx");
const markets=read("src/pages/Markets.tsx");
const clusters=read("src/components/MarketClusters.tsx");
const footer=read("src/components/MegaFooter.tsx");
const home=read("src/pages/Index.tsx");
const weekly=read("src/pages/NewsletterPage.tsx");
const calculator=read("src/components/CompoundCalculator.tsx");
const roadmap=read("src/pages/Roadmap.tsx");
const routes=read("src/App.tsx");

assert.match(markets, /<Navigation\s*\/>/);
assert.doesNotMatch(markets, /<TradingSidebar|trading\/TradingSidebar/);
assert.match(markets, /pt-24 px-4 pb-8 md:pt-28/);
assert.match(nav, /text-\[15px\] 2xl:text-base/);
assert.match(pageTransition, /useReducedMotion/);
assert.match(pageTransition, /motion\.div/);
assert.match(pageTransition, /duration: reduced \? 0 : 0\.2/);
assert.doesNotMatch(pageTransition, /scale-\[0\.98\]|translate-y-4|blur-\[2px\]/);
assert.match(nav, /label: "Roadmap"/);
assert.match(footer, /to: "\/roadmap", label: "Roadmap"/);
assert.match(routes, /path="\/roadmap"/);

assert.match(home, /<NewsletterSignup prominent\s*\/>/);
assert.match(weekly, /<NewsletterSignup prominent\s*\/>/);
assert.match(footer, /pathname === "\/" \|\| pathname\.startsWith\("\/newsletter"\)/);
assert.match(footer, /hasPrimaryNewsletterSignup \? \(/);
assert.match(footer, /Contact TradeHQ/);
assert.match(footer, /mailto:anugaweerasinghe1@gmail\.com/);
assert.match(footer, /<NewsletterSignup\s*\/>/);
assert.match(footer, /to="\/privacy"/);
assert.match(footer, /to="\/terms"/);
const tradehqInstagram = "https://www.instagram.com/thetradehq.1/";
for (const [label, page] of [["footer", footer], ["homepage", home]]) {
  assert.ok(page.includes(`href="${tradehqInstagram}"`), `${label} TradeHQ Instagram link is missing`);
  assert.ok(page.includes("@thetradehq.1"), `${label} must identify the owner-supplied handle`);
  assert.equal((page.match(/href="https:\/\/www\.instagram\.com\/thetradehq\.1\/"/g) || []).length, 1, `${label} should link the account only once`);
  assert.doesNotMatch(page, /anw_0081?|thetradehq_1|instagram\.com\/(?!thetradehq\.1\/)|bsky\.app\/profile/i,
    `${label} must not promote retired handles or any other social account`);
}
assert.match(footer, /TradeHQ Instagram/);
assert.match(home, /TradeHQ Instagram/);
const youtubeLink = read("src/components/TradeHQYouTubeLink.tsx");
const christmasInvite = read("src/components/christmas/ChristmasYouTubeInvitation.tsx");
const christmasCountdown = read("src/components/christmas/ChristmasCountdown.tsx");
assert.ok(youtubeLink.includes("https://www.youtube.com/channel/UClpr71a-gKsKFM4aoH5YALQ"));
assert.ok(youtubeLink.includes('target="_blank" rel="noopener noreferrer"'));
assert.ok(!youtubeLink.includes("onClick=") && !youtubeLink.includes("<iframe"));
for (const [placement, page] of [["footer", footer], ["homepage", home], ["countdown", christmasCountdown]]) {
  assert.equal(page.split('placement="' + placement + '"').length - 1, 1, placement + " YouTube placement");
}
for (const placement of ["countdown", "before-start", "completed"]) {
  assert.ok(christmasInvite.includes(placement), "Missing Christmas invitation variant: " + placement);
}
assert.ok(christmasCountdown.indexOf("if (remaining === 0 && approvedExperience != null)") <
  christmasCountdown.indexOf('<ChristmasYouTubeInvitation placement="countdown"'), "Preserve the approved experience gate");

assert.match(footer, /tel:\+94714897346/);
assert.match(home, /aria-labelledby="follow-tradehq-heading"/);
assert.equal((home.match(/id="follow-tradehq-heading"/g) || []).length, 1, "Only one homepage follow section");
const followSectionPosition = home.indexOf('aria-labelledby="follow-tradehq-heading"');
assert.ok(
  followSectionPosition > home.indexOf("<PremiumFeatures />") &&
  followSectionPosition < home.indexOf("<TopAssetsGrid />"),
  "Homepage follow invitation belongs after core product features and before long exploration links"
);
assert.ok(
  home.indexOf("<LearningActivationCard />") < followSectionPosition &&
  home.indexOf('aria-label="Daily engagement"') < followSectionPosition,
  "Beginner journey and Daily Practice must remain ahead of social promotion"
);
assert.doesNotMatch(read("index.html"), /<meta\s+name="twitter:creator"\s+content="@tradehq"/, "Do not assert an unverified X account");


assert.match(calculator, /window\.location\.hash !== "#compound-initial-capital"/);
assert.match(calculator, /requestAnimationFrame/);
assert.match(calculator, /target\.scrollIntoView/);
assert.match(calculator, /target\.focus/);
assert.match(calculator, /addEventListener\("hashchange"/);
assert.match(calculator, /Math\.min\(100000000/);
assert.match(calculator, /Math\.min\(1000000/);
assert.match(calculator, /Math\.max\(result\.finalValue, 1\)/);
assert.match(calculator, /useState\(1000\)/);
assert.match(clusters, /a\.changePercent/);
assert.doesNotMatch(clusters, /sum \+ \(a\.change \|\| 0\)/);

assert.match(roadmap, /TradeHQ Newsletter/);
assert.match(roadmap, /One Beginner Journey/);
assert.match(roadmap, /21 Nov 2026/);
assert.match(roadmap, /Learn\. Practise\. Grow\./);
assert.doesNotMatch(roadmap, /adsense/i);
assert.match(roadmap, /status: "in-progress"/);
assert.match(roadmap, /status: "shipped"/);
// Performance regressions: core content must paint immediately on every visit,
// and the optional audio must never preload across unrelated routes.
const hero = read("src/components/PremiumHero.tsx");
const music = read("src/components/BackgroundMusic.tsx");
const challenge = read("src/components/home/DailyChallengeCard.tsx");
assert.ok(hero.includes("min-h-[100svh]"));
assert.ok(hero.includes("<h1") && !hero.includes("<motion.h1"));
assert.ok(pageTransition.includes("initial={false}"));
assert.ok(music.includes("new Audio()") && music.includes('a.preload = "none"'));
assert.ok(!music.includes("new Audio(TRACK_URL)"));
assert.ok(challenge.includes("useState(() => hasPlayedToday())"));

console.log("PASS consistent desktop/mobile navigation, single newsletter form per route, contact footer, calculator deep link, market percent units and public November roadmap");
