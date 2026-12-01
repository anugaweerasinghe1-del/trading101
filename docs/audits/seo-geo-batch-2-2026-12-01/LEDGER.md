# Batch 2 before/after ledger

Exactly 15 target routes. Metrics are the user-supplied Google Web, www-property page-level baseline for 2–29 November 2026 (28 days), requested as finalized data. Search Console was not connected, so neither finalization nor query-level brand/nonbrand segmentation was independently retrieved. The numbers do not establish search intent or cause.

Controls: `/`, `/trade/btc` and the three PR #585 routes. Their metadata and editorial content are compared per rendering mode with the public pre-change capture. No CTR target or deployment-derived visibility gain is claimed.

## 1. `/leaderboard`

Baseline: 7 clicks / 978 impressions; CTR 0.72%; average position 4.55. Query evidence: unavailable; branded/nonbranded intent not inferred.

Before title: Trader Leaderboard — Top Practice Portfolios | TradeHQ
Before description: Community practice board for public TradeHQ accounts.
Before H1: Trader Leaderboard

After title: Paper Trading Leaderboard: Virtual Portfolios | TradeHQ
After description: See how opted-in public accounts qualify for simulated portfolio rankings, what the board measures, and how to begin your own practice session.
After H1: Paper Trading Leaderboard: Virtual Portfolios

Answer: Only accounts that opt into public visibility appear here. Rankings compare eligible simulated portfolios after a server-recorded practice trade; they are not audited investment performance. You can start practising privately before deciding whether to make an account public.

Next actions: [Start a paper trading session](/start)

Evidence and preserved limits: Existing public-profile/rank eligibility copy and server-recorded portfolio presentation in Leaderboard.tsx. Ranking, opt-in privacy, authentication and refresh handlers are unchanged.

Tests: included in the four-case route matrix (320px/1440px, JS off/on): HTTP 200, exact title/description/social fields, one self-canonical and H1, unchanged indexability/schema types, visible answer immediately below H1, no duplicated intro, resolving links/anchors and no overflow. Per-route results are in `after-local.json`; preview and production replay results are recorded on the release PR.

## 2. `/courses`

Baseline: 2 clicks / 575 impressions; CTR 0.35%; average position 5.69. Query evidence: unavailable; branded/nonbranded intent not inferred.

Before title: Free Trading Courses — Options, Futures, Macro & Psychology | TradeHQ
Before description: Four structured trading courses with original lessons, quizzes and completion badges. Practise concepts with $100,000 virtual cash.
Before H1: Structured Trading Courses

After title: Free Trading Courses With Practice Quizzes | TradeHQ
After description: Explore options, futures, macro and trading behaviour through free lessons, cited sources and practice quizzes. Choose a course and check its prerequisites.
After H1: Free Trading Courses With Practice Quizzes

Answer: Explore Options Trading Fundamentals, Futures & Derivatives, Macro Reading for Traders, and Trading Decisions and Behaviour. Start by checking a track’s prerequisites, then work through its lessons and practice quizzes. Completion badges record participation, not accreditation or evidence of trading skill.

Next actions: [Explore Options Trading Fundamentals](/courses/options-trading-fundamentals)

Evidence and preserved limits: The four named bundled tracks exist in coursesData.ts; the live catalog can include additional approved tracks. Existing cards, prerequisites, lessons, quizzes and start actions remain. Badges are participation records, not accreditation.

Tests: included in the four-case route matrix (320px/1440px, JS off/on): HTTP 200, exact title/description/social fields, one self-canonical and H1, unchanged indexability/schema types, visible answer immediately below H1, no duplicated intro, resolving links/anchors and no overflow. Per-route results are in `after-local.json`; preview and production replay results are recorded on the release PR.

## 3. `/learn/article/what-is-paper-trading`

Baseline: 1 clicks / 561 impressions; CTR 0.18%; average position 31.48. Query evidence: unavailable; branded/nonbranded intent not inferred.

Before title: What Is Paper Trading? Practice, Uses and Limitations | TradeHQ Learn
Before description: Learn how paper trading works with $100,000 in virtual cash on TradeHQ. Practice orders are simulated; real-market costs and outcomes can differ.
Before H1: What Is Paper Trading? Practice, Uses and Limitations

After title: What Is Paper Trading? A Worked Example | TradeHQ
After description: See how paper trading uses virtual money, calculate a five-unit example, and learn which real-market costs and risks a simulation cannot reproduce.
After H1: What Is Paper Trading? A Worked Example

Answer: Paper trading means practising orders and portfolio calculations with virtual money. The resulting gains and losses are fictional: a simulation does not reproduce every real-market cost, execution constraint or reaction to losing money.

First-screen example: Hypothetical example: five units bought at $20 cost $100 before fees. At an assumed $22 each, their value is $110: a $10 gross gain before fees. These are worksheet inputs, not live quotes.

Next actions: [Start your first paper trading session](/start)

Evidence and preserved limits: Two-sentence definition; a hypothetical 5 × $20 to 5 × $22 example gives $10 gross. The extended calculation deducts $0.10 and $0.11 simulated fees for $9.79 net; a $18 adverse path loses $10 before fees. Existing SEC references and limitations remain.

Tests: included in the four-case route matrix (320px/1440px, JS off/on): HTTP 200, exact title/description/social fields, one self-canonical and H1, unchanged indexability/schema types, visible answer immediately below H1, no duplicated intro, resolving links/anchors and no overflow. Per-route results are in `after-local.json`; preview and production replay results are recorded on the release PR.

## 4. `/how-to-trade/eth`

Baseline: 6 clicks / 496 impressions; CTR 1.21%; average position 14.75. Query evidence: unavailable; branded/nonbranded intent not inferred.

Before title: Learn Ethereum — Virtual Practice Guide | TradeHQ
Before description: Study Ethereum instrument mechanics, fictional accounting examples and quote limitations. Free educational worksheets; no real-money transactions.
Before H1: Learn Ethereum — Virtual Practice

After title: Ethereum (ETH) Trading Guide: Virtual Practice | TradeHQ
After description: Read an ETH/USD quote, calculate two hypothetical ETH plus a 0.1% virtual fee, and distinguish paper orders from gas charges and staking.
After H1: Ethereum (ETH) Trading Guide: Virtual Practice

Answer: An ETH/USD quote states the dollar price of one ether. Check its source and timestamp before multiplying by a hypothetical quantity; the quote and chart can have different source labels. The worksheet below separates position value, the simulated order fee and cash required. No ETH is transferred or staked.

Next actions: [Open the separate ETH simulator](/trade/eth)

Evidence and preserved limits: Existing 2 ETH × $2,500 = $5,000 worksheet, $5 buy fee and adverse $2,400 path moved ahead of longer context. Existing five steps, gas distinction and staking limitations remain. Sources: https://ethereum.org/what-is-ether/ and https://ethereum.org/developers/docs/gas/. Existing ETH search-intent test retained.

Tests: included in the four-case route matrix (320px/1440px, JS off/on): HTTP 200, exact title/description/social fields, one self-canonical and H1, unchanged indexability/schema types, visible answer immediately below H1, no duplicated intro, resolving links/anchors and no overflow. Per-route results are in `after-local.json`; preview and production replay results are recorded on the release PR.

## 5. `/about`

Baseline: 3 clicks / 470 impressions; CTR 0.64%; average position 3.28. Query evidence: unavailable; branded/nonbranded intent not inferred.

Before title: About TradeHQ — Built by Anuga Weerasinghe | TradeHQ
Before description: TradeHQ is a free educational trading simulator built by Anuga Weerasinghe. No brokerage, no real money, no signup — just $100,000 virtual cash to learn with.
Before H1: About TradeHQ

After title: About TradeHQ: Who Built It and How It Works | TradeHQ
After description: Meet creator Anuga Weerasinghe and learn how TradeHQ uses virtual practice, worked examples and stated editorial limits for financial education.
After H1: About TradeHQ: Who Built It and How It Works

Answer: Anuga Weerasinghe created TradeHQ for learning through virtual trading and worked examples. It is an educational simulator, not a brokerage or financial adviser. Its source checks and AI-assisted editorial process do not amount to independent professional review or proof that practice results predict real returns.

Next actions: [Read the editorial approach](/about#editorial-approach); [Start your first practice session](/start)

Evidence and preserved limits: Creator and educational limits come from the existing Creator, Transparency and editorial sections. The new editorial anchor points to that existing section. No credentials or independent-review claim added.

Tests: included in the four-case route matrix (320px/1440px, JS off/on): HTTP 200, exact title/description/social fields, one self-canonical and H1, unchanged indexability/schema types, visible answer immediately below H1, no duplicated intro, resolving links/anchors and no overflow. Per-route results are in `after-local.json`; preview and production replay results are recorded on the release PR.

## 6. `/how-to-trade/sol`

Baseline: 3 clicks / 396 impressions; CTR 0.76%; average position 9.36. Query evidence: unavailable; branded/nonbranded intent not inferred.

Before title: Learn Solana — Virtual Practice Guide | TradeHQ
Before description: Study Solana instrument mechanics, fictional accounting examples and quote limitations. Free educational worksheets; no real-money transactions.
Before H1: Learn Solana — Virtual Practice

After title: Solana (SOL) Trading Guide: Virtual Practice | TradeHQ
After description: Read a SOL/USD quote and work through a 40-SOL hypothetical position, virtual fees and two price paths. Separate trading costs from network fees.
After H1: Solana (SOL) Trading Guide: Virtual Practice

Answer: A SOL/USD quote is a dollar price per SOL token, not the fee for sending a Solana network transaction. Check the price source, observation time and chart labels. The worksheet below calculates a hypothetical position and virtual trading fee; TradeHQ does not send tokens, pay network fees or stake SOL.

Next actions: [Open the separate SOL simulator](/trade/sol)

Evidence and preserved limits: Existing 40 SOL × $125 = $5,000 worksheet and $5 virtual buy fee moved ahead of longer context; both $130 and $115 paths remain. Network fees remain separate. Sources: https://solana.com/docs/core/fees and https://solana.com/docs/references/terminology.

Tests: included in the four-case route matrix (320px/1440px, JS off/on): HTTP 200, exact title/description/social fields, one self-canonical and H1, unchanged indexability/schema types, visible answer immediately below H1, no duplicated intro, resolving links/anchors and no overflow. Per-route results are in `after-local.json`; preview and production replay results are recorded on the release PR.

## 7. `/daily`

Baseline: 1 clicks / 364 impressions; CTR 0.27%; average position 4.48. Query evidence: unavailable; branded/nonbranded intent not inferred.

Before title: Daily Trading Challenge — Build Your Streak | TradeHQ
Before description: A fictional daily scenario plus an optional 10-question case study with labelled visuals and worked explanations. 50 exercises rotate and may repeat.
Before H1: Daily Trading Challenge

After title: Daily Trading Challenge: Practise One Decision | TradeHQ
After description: Choose a fictional trading response, then read its explanation. Try a 10-question case study from 50 reviewed cases; progress stays in your browser.
After H1: Daily Trading Challenge: Practise One Decision

Answer: Choose a response to a fictional trading scenario, then read the explanation of its assumptions and alternatives. An optional case study has 10 linked questions from 50 reviewed cases. The quick scenario rotates with your browser’s local calendar day; answers stay in this browser, and no choice guarantees a market outcome.

Next actions: [Try today’s fictional scenario](/daily#daily-scenario)

Evidence and preserved limits: getTodayChallenge uses the browser local calendar day. Fixed observations: 1 Dec 2026 at 00:01 and 23:59 both select ID 29; 2 Dec 00:01 selects ID 30. There are 30 quick scenarios and 50 authored ten-question cases. No bank, answer key, streak or progress implementation changed. Guest UI replay checks choice explanation and longer-case question progress after reload.

Tests: included in the four-case route matrix (320px/1440px, JS off/on): HTTP 200, exact title/description/social fields, one self-canonical and H1, unchanged indexability/schema types, visible answer immediately below H1, no duplicated intro, resolving links/anchors and no overflow. Per-route results are in `after-local.json`; preview and production replay results are recorded on the release PR.

## 8. `/start`

Baseline: 1 clicks / 353 impressions; CTR 0.28%; average position 2.75. Query evidence: unavailable; branded/nonbranded intent not inferred.

Before title: Start Here — Beginner Practice Trading Journey | TradeHQ
Before description: Learn how virtual trading works, practise an order, understand its costs, review your portfolio and continue with daily exercises.
Before H1: Your First Virtual Trade, Explained

After title: Start Paper Trading: Your First Practice Session | TradeHQ
After description: Read an order-and-fee example, try an optional virtual order, then review its cash movement and holding. Guest progress is stored in this browser.
After H1: Start Paper Trading: Your First Practice Session

Answer: First, read the quote-and-fee lesson. Next, choose whether to place a virtual order. Then review its cash movement, simulated fee and holding in Portfolio. Guests can start without an account; their practice records and place in this journey are stored in this browser.

Next actions: [Begin with the quote-and-fee lesson](/start#first-practice-lesson)

Evidence and preserved limits: The existing first three steps are Understand, Practise, Portfolio. The hero now describes that order and guest browser storage. Existing optional Daily action, quote/fee lesson and start button handlers are unchanged; the new link scrolls to the existing lesson.

Tests: included in the four-case route matrix (320px/1440px, JS off/on): HTTP 200, exact title/description/social fields, one self-canonical and H1, unchanged indexability/schema types, visible answer immediately below H1, no duplicated intro, resolving links/anchors and no overflow. Per-route results are in `after-local.json`; preview and production replay results are recorded on the release PR.

## 9. `/wiki/fud`

Baseline: 2 clicks / 351 impressions; CTR 0.57%; average position 21.00. Query evidence: unavailable; branded/nonbranded intent not inferred.

Before title: FUD (Fear, Uncertainty, Doubt) — Explanation & Learning Exercise | TradeHQ Wiki
Before description: FUD means fear, uncertainty and doubt.
Before H1: FUD (Fear, Uncertainty, Doubt) — Trading Wiki

After title: What Does FUD Mean in Trading? Example | TradeHQ
After description: FUD means fear, uncertainty and doubt. Test a fictional alarming headline against a dated source, and see why the label cannot prove a report false.
After H1: What Does FUD Mean in Trading? Example

Answer: FUD means fear, uncertainty and doubt. Calling a report FUD does not prove it false or establish the author’s motive. For a fictional unsourced headline such as “Project Cedar has lost its reserves,” look for a dated original disclosure and evidence that supports or contradicts the claim.

Next actions: [Work through the evidence check](/wiki/fud#worked-exercise)

Evidence and preserved limits: The fictional Project Cedar headline is explicitly unsourced. The worksheet asks for dated original disclosure or checkable reserve evidence and preserves the caveat that the FUD label cannot disprove a claim or establish motive. Existing investor-risk and social-media references remain.

Tests: included in the four-case route matrix (320px/1440px, JS off/on): HTTP 200, exact title/description/social fields, one self-canonical and H1, unchanged indexability/schema types, visible answer immediately below H1, no duplicated intro, resolving links/anchors and no overflow. Per-route results are in `after-local.json`; preview and production replay results are recorded on the release PR.

## 10. `/learn`

Baseline: 6 clicks / 327 impressions; CTR 1.83%; average position 6.68. Query evidence: unavailable; branded/nonbranded intent not inferred.

Before title: Learn to Trade — Free Lessons, Guides & Glossary | TradeHQ
Before description: Free trading lessons, glossary, and step-by-step guides for beginners. Learn stocks, crypto and technical analysis, then practice with $100,000 virtual cash.
Before H1: Learn to Trade

After title: Learn Paper Trading: Guides, Courses and Glossary | TradeHQ
After description: Choose a beginner guide for explanations, a course for sequenced lessons and quizzes, or the glossary for a specific trading term.
After H1: Learn Paper Trading: Guides, Courses and Glossary

Answer: Choose a beginner guide if you want an explanation and worked example, a course if you want sequenced lessons and practice quizzes, or the glossary if you need a specific term. These learning paths use educational examples. Choose Start for the separate guided first-practice session.

Next actions: [Read a beginner guide](/learn/article/what-is-paper-trading); [Take a course](/courses); [Look up a term](/wiki)

Evidence and preserved limits: The three links use existing beginner-guide, course and glossary destinations; existing course/topic/glossary cards remain. Start remains the distinct guided first-practice flow.

Tests: included in the four-case route matrix (320px/1440px, JS off/on): HTTP 200, exact title/description/social fields, one self-canonical and H1, unchanged indexability/schema types, visible answer immediately below H1, no duplicated intro, resolving links/anchors and no overflow. Per-route results are in `after-local.json`; preview and production replay results are recorded on the release PR.

## 11. `/strategy/macd-strategy`

Baseline: 3 clicks / 326 impressions; CTR 0.92%; average position 11.61. Query evidence: unavailable; branded/nonbranded intent not inferred.

Before title: MACD Crossover — Strategy Guide | TradeHQ
Before description: Study MACD Crossover with a hypothetical worksheet. The separate simulator supports spot orders with $100,000 in virtual cash.
Before H1: MACD Crossover

After title: MACD Strategy: Crossovers and False Signals | TradeHQ
After description: Understand a MACD signal-line crossover, examine a fictional failed signal, and distinguish a historical calculation from a reliable price prediction.
After H1: MACD Strategy: Crossovers and False Signals

Answer: A MACD crossover occurs when the MACD line moves from one side of its signal line to the other. It can fail: in a fictional example, an upward crossover at a price of $100 is followed by a fall to $95. The crossing describes historical inputs, not a guaranteed direction or profitable rule.

Next actions: [Understand the MACD histogram](/wiki/macd-histogram)

Evidence and preserved limits: Defines a MACD/signal-line crossing and a fictional failed upward crossing at $100 followed by $95. The worksheet compares a later recovery with continued decline; existing no-overlay, lag, costs and no-guaranteed-performance limits remain. Existing Fidelity source retained; links to /wiki/macd-histogram.

Tests: included in the four-case route matrix (320px/1440px, JS off/on): HTTP 200, exact title/description/social fields, one self-canonical and H1, unchanged indexability/schema types, visible answer immediately below H1, no duplicated intro, resolving links/anchors and no overflow. Per-route results are in `after-local.json`; preview and production replay results are recorded on the release PR.

## 12. `/strategy/rsi-strategy`

Baseline: 5 clicks / 298 impressions; CTR 1.68%; average position 7.51. Query evidence: unavailable; branded/nonbranded intent not inferred.

Before title: RSI Mean-Reversion — Strategy Guide | TradeHQ
Before description: Study RSI Mean-Reversion with a hypothetical worksheet. The separate simulator supports spot orders with $100,000 in virtual cash.
Before H1: RSI Mean-Reversion

After title: RSI Strategy: What 30 and 70 Really Mean | TradeHQ
After description: Learn what standard RSI thresholds describe, test a hypothetical continuing trend, and distinguish historical RSI from TradeHQ’s RSI-style display.
After H1: RSI Strategy: What 30 and 70 Really Mean

Answer: Standard RSI readings below 30 or above 70 describe recent gains and losses; they are not automatic entry or exit rules. In a hypothetical trend, RSI can stay above 70 while price rises from $100 to $110. TradeHQ’s RSI-style display is not a standard historical RSI calculation.

Next actions: [Study bullish and bearish RSI divergence](/wiki/rsi-divergence)

Evidence and preserved limits: Treats 30/70 as descriptive thresholds, with a hypothetical $100 to $110 continuing trend while RSI stays above 70. Existing standard-RSI versus display distinction and limitations remain. Existing Fidelity source retained; /wiki/rsi-divergence is linked and otherwise unchanged.

Tests: included in the four-case route matrix (320px/1440px, JS off/on): HTTP 200, exact title/description/social fields, one self-canonical and H1, unchanged indexability/schema types, visible answer immediately below H1, no duplicated intro, resolving links/anchors and no overflow. Per-route results are in `after-local.json`; preview and production replay results are recorded on the release PR.

## 13. `/trade/qqq`

Baseline: 5 clicks / 265 impressions; CTR 1.89%; average position 7.21. Query evidence: unavailable; branded/nonbranded intent not inferred.

Before title: Paper Trade Invesco QQQ Trust (QQQ) Free — $100,000 Simulator | TradeHQ
Before description: Practise Invesco QQQ Trust (QQQ) with $100,000 virtual cash. Simulated charts, portfolio tracking, no signup. Educational only.
Before H1: Paper Trade Invesco QQQ Trust (QQQ)

After title: QQQ Paper Trading Simulator: Free Virtual Practice | TradeHQ
After description: Practise QQQ position sizing and virtual order accounting with $100,000 virtual cash. Check quote and chart labels; no real ETF shares are purchased.
After H1: QQQ Paper Trading Simulator: Free Virtual Practice

Answer: Practise QQQ position sizing and virtual market orders with $100,000 in virtual cash; guest practice needs no signup. Check the quote and chart source labels before using either price. For a hypothetical five shares at $400, position value is $2,000 and a 0.1% simulated buy fee is $2. The assumed $400 is not a live quote.

Next actions: [Start QQQ order practice](/trade/qqq#qqq-practice-entry); [Read the index ETF guide](/learn/article/stock-market-index-etfs); [Invesco QQQ: benchmark and fund details](https://www.invesco.com/qqq-etf/en/about.html)

Evidence and preserved limits: QQQ guest preview opens the actual quantity input and 0.1% fee; no order is submitted. The first-screen hypothetical 5 × $400 example gives $2,000 plus $2 simulated buy fee. Quote/chart provenance and execution limits remain. Invesco confirms the Nasdaq-100 benchmark: https://www.invesco.com/qqq-etf/en/about.html (HTTP 200 and issuer content checked). There is no published dedicated /how-to-trade/qqq entry; the resolving existing /learn/article/stock-market-index-etfs guide covers QQQ and is linked truthfully.

Tests: included in the four-case route matrix (320px/1440px, JS off/on): HTTP 200, exact title/description/social fields, one self-canonical and H1, unchanged indexability/schema types, visible answer immediately below H1, no duplicated intro, resolving links/anchors and no overflow. Per-route results are in `after-local.json`; preview and production replay results are recorded on the release PR.

## 14. `/wiki/bollinger-band-squeeze`

Baseline: 0 clicks / 259 impressions; CTR 0.00%; average position 14.66. Query evidence: unavailable; branded/nonbranded intent not inferred.

Before title: Bollinger Band Squeeze — Explanation & Learning Exercise | TradeHQ Wiki
Before description: A Bollinger Band squeeze describes a narrow distance between the bands relative to a selected comparison period.
Before H1: Bollinger Band Squeeze — Trading Wiki

After title: Bollinger Band Squeeze: Meaning and Example | TradeHQ
After description: Learn what narrowing Bollinger Bands measure, compare hypothetical band widths, and see why a squeeze supplies neither direction nor a deadline.
After H1: Bollinger Band Squeeze: Meaning and Example

Answer: A Bollinger Band squeeze is narrowing between the upper and lower bands relative to a chosen comparison period and the same settings. Hypothetical band width falling from $10 to $4 indicates lower measured volatility. It does not predict whether the next price move will be up or down, or when it will happen.

Next actions: [Compare both possible price paths](/wiki/bollinger-band-squeeze#worked-exercise)

Evidence and preserved limits: Defines narrowing with matching settings and a selected comparison period. Chosen $10 to $4 band widths are explicitly hypothetical, not calculated market data. The existing two-direction worksheet and Fidelity band-construction reference remain.

Tests: included in the four-case route matrix (320px/1440px, JS off/on): HTTP 200, exact title/description/social fields, one self-canonical and H1, unchanged indexability/schema types, visible answer immediately below H1, no duplicated intro, resolving links/anchors and no overflow. Per-route results are in `after-local.json`; preview and production replay results are recorded on the release PR.

## 15. `/wiki/liquidation-cascade`

Baseline: 0 clicks / 258 impressions; CTR 0.00%; average position 10.85. Query evidence: unavailable; branded/nonbranded intent not inferred.

Before title: Liquidation Cascade — Explanation & Learning Exercise | TradeHQ Wiki
Before description: A liquidation cascade is feedback in which forced position reductions add price pressure that can trigger further reductions.
Before H1: Liquidation Cascade — Trading Wiki

After title: What Is a Liquidation Cascade? Worked Example | TradeHQ
After description: Follow a fictional feedback loop from price pressure to forced position closures. Venue rules vary, and TradeHQ does not simulate leveraged liquidation.
After H1: What Is a Liquidation Cascade? Worked Example

Answer: A liquidation cascade is a feedback loop in which forced position closures add price pressure that can trigger further closures. For a fictional long-position sequence, a price decline prompts forced selling, that selling pushes prices lower, and more positions close; the sequence can stop if liquidity absorbs the selling. TradeHQ does not simulate leveraged liquidations.

Next actions: [Follow the fictional feedback sequence](/wiki/liquidation-cascade#worked-exercise)

Evidence and preserved limits: Replaces the leverage-sizing worksheet with a fictional price-pressure/forced-closure/absorption sequence. There is no universal trigger, leverage instruction or claim that TradeHQ simulates liquidations. Existing venue-rule caveats and risk reference remain.

Tests: included in the four-case route matrix (320px/1440px, JS off/on): HTTP 200, exact title/description/social fields, one self-canonical and H1, unchanged indexability/schema types, visible answer immediately below H1, no duplicated intro, resolving links/anchors and no overflow. Per-route results are in `after-local.json`; preview and production replay results are recorded on the release PR.
