/**
 * Crawler-visible copy for pages whose content is interactive (tools,
 * hubs, legal). Every paragraph here must be true of the live app —
 * this text is what Google and AdSense read before JavaScript runs.
 */

import type { PageContent } from "./content";
import { PRIVACY_SECTIONS, PRIVACY_REFERENCES, PRIVACY_UPDATED } from "../src/lib/privacyCopy";
import { RELEASE_NOTES } from "../src/lib/releaseNotes";

const D = "Educational simulation only — not financial advice.";

export const STATIC_COPY: Record<string, PageContent> = {
  "/": {
    sections: [
      {
        h: "What TradeHQ actually is",
        p: [
          "TradeHQ is a free paper-trading simulator for people learning how markets work. Every account starts with $100,000 in virtual cash. Nothing on the site touches real money: there is no brokerage account, no deposit, no withdrawal and no order ever reaches an exchange. Supported holdings use periodically refreshed provider quotes. Unsupported assets can use fixed simulator prices, and charts may show synthetic practice candles. Price and chart labels explain their source and freshness.",
          "A practice account lets you examine decisions without putting savings at risk. For example, compare how different quantities change a hypothetical loss, or record why you changed an exit plan. These exercises do not establish why most beginners lose money or guarantee that practice changes later behaviour.",
        ],
      },
      {
        h: "What you can do here",
        list: [
          "Paper trade 170 instruments across stocks, crypto, ETFs, forex and commodities using market orders.",
          "Track a full practice portfolio — open positions, realised and unrealised P&L, maximum drawdown, open-position P&L dispersion and allocation snapshots.",
          "Explore four bundled course tracks (options, futures, macroeconomics and decision behaviour) and additional approved catalog releases, with quizzes and completion badges.",
          "Read a 49-term trading glossary written in plain language, each entry with a detailed explanation and a worked example.",
          "Follow step-by-step guides for individual assets, side-by-side asset comparisons, and named strategy walkthroughs.",
          "Keep a trading journal, build daily streaks with the daily challenge, and run a 30-day practice duel against a friend.",
        ],
      },
      {
        h: "Who it is for, and who it is not for",
        p: [
          "TradeHQ is built for beginners and self-directed learners who want a place to rehearse market mechanics and a repeatable process without using real money. It can also be useful in classroom or independent-study settings.",
          "It is not for you if you want signals, copy-trading, portfolio management, or someone to tell you what to buy. We do not publish price targets, we do not run a Discord with calls, and we do not accept payment for coverage of any asset. If you are looking for a recommendation, this is the wrong site.",
        ],
      },
      {
        h: "Ways to begin learning",
        p: ["Choose Start Trading Free to begin a free quote-and-fee lesson. Then decide whether to place a virtual trade using the $100,000 practice portfolio. No signup is required."],
        list: [
          "Open the markets page and pick one instrument you already recognise.",
          "Read its available educational notes and distinguish identified facts from hypotheses about price changes.",
          "Compare fictional quantities and price changes to understand their effect on a virtual account.",
          "Record the assumptions and limitations of the selected worksheet.",
          "Review what the example illustrates at a time that suits your schedule; no transaction is required.",
        ],
      },
    ],
    links: [
      { href: "/markets", label: "Browse all markets" },
      { href: "/courses", label: "Structured trading courses" },
      { href: "/learn-trading-guide", label: "Beginner practice guide" },
      { href: "/wiki", label: "Trading glossary" },
      { href: "/how-to-trade", label: "Asset-by-asset guides" },
      { href: "/about", label: "About TradeHQ" },
    ],
  },

  "/trade": {
    sections: [
      {
        h: "How the practice trading desk works",
        p: [
          "Choose an instrument, side and quantity to preview a market practice order. Guest orders use the browser's virtual execution input and are recorded in that browser. For signed-in orders, the server selects an eligible quote at execution, so the fill price may differ from the estimate. Account cash, positions and server-recorded trade history restore across devices when the service is available.",
          "The desk supports market practice orders only. A signed-in order may pause if an eligible quote is unavailable. The glossary explains limit and stop orders. Learners choose their own quantities and compare hypothetical exposure to practise the arithmetic. The simplified fill model does not validate real-market risk management.",
        ],
      },
      {
        h: "What to practise on the desk",
        list: [
          "Position sizing: compare hypothetical quantities under the same adverse price move. A fixed fraction does not guarantee a smoother equity curve, and the current simulator does not execute automatic stop orders.",
          "Exit assumptions: compare the stated hypothetical price with alternative observations; an assumption is not a resting order.",
          "Entry timing: note the price you intended versus the price you received on a fast-moving instrument, and record the gap in the journal.",
          "Concentration: compare otherwise identical hypothetical portfolios with different holdings and state the assumptions.",
        ],
      },
      {
        h: "Limits of any simulator",
        p: [
          "TradeHQ applies a fixed 0.1% virtual fee to each simulated buy or sell, but that classroom input is not a real broker's fee schedule. Simplified practice fills do not reproduce real-world spreads, slippage, overnight financing or taxes; practice also lacks the emotional weight of risking your own money. Treat results as evidence about your practice process, not a forecast of live returns. Past simulated performance does not predict future real-world performance.",
        ],
      },
    ],
    links: [
      { href: "/markets", label: "Choose an instrument" },
      { href: "/portfolio", label: "Your practice portfolio" },
      { href: "/how-to-trade", label: "How-to guides per asset" },
      { href: "/strategy", label: "Strategy walkthroughs" },
    ],
  },

  "/start": {
    sections: [
      {
        h: "Step 1 — Understand an order before placing one",
        p: [
          "Begin with the required quote-and-fee lesson. Daily Practice and the Practice Arena are optional. In this guided lesson, compare a displayed quote with the execution price. Consider two fictional shares showing $50 each. Their quoted purchase value is $100, and a 0.1% simulated fee adds $0.10. The estimated debit is therefore $100.10, assuming a $50 fill. The U.S. Securities and Exchange Commission's Investor.gov guidance explains that a real market order's execution price is not guaranteed by the last quote. The simulator is simpler, and must not be mistaken for a live brokerage.",
          "The learner answers a short understanding check before entering the trading desk. The exercise presents an invented scenario for reading costs and uncertainty, not a stock recommendation or a return promise.",
        ],
      },
      {
        h: "Steps 2 and 3 — Place a voluntary virtual trade, then inspect the numbers",
        p: [
          "Before opening the main virtual trading terminal, learners can optionally try a five-round fictional Practice Arena warm-up covering cash, holdings and a model fee. The warm-up's invented prices and browser-local balances are separate from the $100,000 trading portfolio, do not enter leaderboards, and do not advance the five-step journey. It can be skipped at any time; an Arena completion is not a saved guided trade.",
          "The guided link opens the normal virtual trading terminal, optionally selecting an illustrative asset. It never places an order on the learner's behalf. The visitor chooses a quantity and explicitly confirms any simulated transaction. A successful saved trade advances the journey; merely pressing a guide button does not.",
          "The next stage reads the learner's actual saved practice data. It shows remaining virtual cash, total account value, number of holdings, and the chosen trade's quantity, execution price, calculated fee and cash movement. Open-position returns change with the available reference price and are not guaranteed cash profits. A refreshed or delayed quote can differ from an earlier reference.",
        ],
      },
      {
        h: "Steps 4 and 5 — Reflect and choose your next activity",
        p: [
          "Learners write a private reflection explaining what surprised them about the price or fee and what they will check before another exercise. New reflection text stays in the browser even when signed in. Only the completed step can sync with the account. Older reflections that already synced remain private. TradeHQ then suggests a next learning activity based on saved progress, with other activities kept optional; completion does not certify readiness to risk real money.",
          "The journey records completed steps in browser storage so guest visitors can return later on the same browser. Signed-in members can also privately sync supported lessons, quiz drafts, reading position and journey progress between devices when online. A course's most-recent-lesson record helps resume the right lesson. Clearing guest browser data can remove that guest's progress; portfolio backups do not include learning records.",
        ],
      },
      {
        h: "What a first practice result can and cannot show",
        p: [
          "A fictional profit or loss is useful for checking arithmetic, exposure, and whether the learner understood their own decision. It does not reproduce real transaction liquidity, bid/ask spreads, slippage, tax obligations or the consequences of risking money. A short winning streak is not evidence of an investing skill. The intended result of this lesson is a better explanation of the order and its limitations, not a trade signal.",
        ],
      },
    ],
    links: [
      { href: "/practice", label: "Optional fictional decision warm-up before the first virtual trade" },
      { href: "/trade", label: "Voluntary virtual trading terminal" },
      { href: "/portfolio", label: "Inspect your simulated portfolio and fee records" },
      { href: "/daily", label: "Daily Practice exercises" },
      { href: "/courses", label: "Resume a structured course" },
      { href: "/learn/article/risk-management-in-trading", label: "Risk-management lesson" },
      { href: "https://www.investor.gov/introduction-investing/investing-basics/how-stock-markets-work/types-orders", label: "SEC Investor.gov: Types of Orders" },
    ],
  },

  "/markets": {
    sections: [
      {
        h: "What is on the markets page",
        p: [
          "The markets page lists every instrument available in the simulator, grouped by asset class: US equities, cryptocurrencies, exchange-traded funds, major and minor forex pairs, and commodities. Each row shows a generated practice price and practice change, and links to a dedicated page for that instrument. Changes are seeded initially and then describe the latest generated update, not a measured daily return.",
          "The Markets page uses simulated practice prices and estimated changes for visual feedback. Provider-backed, delayed or cached data may appear elsewhere on TradeHQ and is labelled separately when available. This is a learning environment, not a market-data terminal — do not use these quotes for any real decision.",
        ],
      },
      {
        h: "How to choose what to practise first",
        list: [
          "Start with something you already understand as a customer or user — a retailer, an index ETF, or a currency you have actually spent.",
          "The generated list cannot measure actual liquidity or spreads; study those concepts separately using dated reference material.",
          "Choose a manageable set of instruments and record what each exercise tests. No fixed study period establishes competence.",
          "Use the linked educational notes to distinguish an instrument's definition from uncertain explanations of price changes.",
        ],
      },
      {
        h: "Asset classes explained briefly",
        list: [
          "Stocks: fractional ownership of a listed company; move on earnings, guidance, sector rotation and rates.",
          "ETFs: funds with stated holdings and objectives. Diversification, concentration, leverage and product structure affect risk.",
          "Crypto: digital assets traded on venues with varying operating schedules, liquidity and risks. No fixed volatility or price relationship is implied.",
          "Forex: relative pricing of two currencies; central-bank announcements, economic data and other conditions are possible research topics.",
          "Commodities: exposures linked to physical goods, supply, demand and seasonal conditions.",
        ],
      },
    ],
    links: [
      { href: "/trade", label: "Open the trading desk" },
      { href: "/wiki", label: "Glossary of market terms" },
      { href: "/courses", label: "Structured courses" },
      { href: "/compare", label: "Asset comparisons" },
    ],
  },

  "/portfolio": {
    sections: [
      {
        h: "What the practice portfolio tracks",
        p: [
          "The portfolio page shows open positions with entry prices, current practice prices and unrealised profit or loss, plus eligible recorded transaction history. Guest records live in local storage. Signed-in cash, positions and server-recorded transactions can restore when the service is available; clearing browser data does not delete that account copy. Earlier guest records and journals remain browser-held.",
          "Beyond raw P&L, the page calculates fee-inclusive closed-result win rate, average win versus average loss, current open-position return dispersion, and practice maximum drawdown. These summarize recorded outcomes and exposures that can help you review your practice process. The chart can include generated history; it is not a verified sequence of account observations.",
        ],
      },
      {
        h: "How to read your own numbers honestly",
        list: [
          "Compare win rate, average realized win, average realized loss and costs together. A high win rate alone does not establish a positive result.",
          "Maximum drawdown describes a selected peak-to-trough decline. It does not measure every risk or predict your response to a real loss.",
          "A short run is an observation, not proof of a repeatable advantage. Selection, dependence, costs and changing conditions matter; no fixed trade count establishes an edge.",
          "If one position contributes most of a measured result, that observation alone cannot establish the effect of a method.",
        ],
      },
      {
        h: "Why results here do not transfer one-to-one",
        p: [
          "The simulator applies a 0.1% practice transaction fee, rather than a real broker fee schedule. It does not model financing costs, taxes or actual market execution. Review practice results alongside these limits; they do not predict real-money results.",
        ],
      },
    ],
    links: [
      { href: "/trade", label: "Place a practice trade" },
      { href: "/learn-trading-guide", label: "Risk management guide" },
      { href: "/wiki/drawdown", label: "What drawdown means" },
    ],
  },

  "/learn": {
    sections: [
      {
        h: "Two different ways to learn here",
        p: [
          "TradeHQ separates learning into two formats on purpose. Full courses organize related topics into multi-lesson tracks with quizzes, source notes and completion badges. Quick reads address narrower questions. Neither format certifies complete mastery.",
          "Both formats link to the virtual practice desk. Reading explains concepts; a simulated order can illustrate the arithmetic and interface, but the resulting virtual performance cannot validate financial competence.",
        ],
      },
      {
        h: "A suggested order for complete beginners",
        list: [
          "Use the beginner practice guide to learn what virtual orders, prices and fees mean, then follow a structured course for more detail.",
          "Use the trading psychology course to examine records, decisions and bias; it does not assign a universal cause to beginner losses.",
          "Use the macro course to read releases and distinguish observed information from uncertain explanations of price changes.",
          "Study the options and futures lessons as conceptual examples of contracts, leverage and risk; TradeHQ does not execute real or simulated derivative contracts.",
          "Keep the glossary open in a second tab and look up every unfamiliar term as it appears.",
        ],
      },
      {
        h: "How this material is written and reviewed",
        p: [
          "Lessons are designed for independent study. Relevant sources accompany many definitions and examples, while some references are background rather than evidence of a strategy's effectiveness. Numerical scenarios are illustrative, not forecasts or individual financial recommendations. Report missing or misleading citations through the Contact page.",
        ],
      },
    ],
    links: [
      { href: "/courses", label: "Structured courses" },
      { href: "/learn-trading-guide", label: "Beginner practice guide" },
      { href: "/wiki", label: "Trading glossary" },
      { href: "/learn/country", label: "Country guides" },
    ],
  },

  "/learn-trading-guide": {
    sections: [
      {
        h: "What this page actually provides",
        p: [
          "This page is a starting map and interactive practice dashboard, not a complete textbook or independently tested trading course. It introduces quote reading, simulated market orders, fees and reviewing hypothetical outcomes. Use the linked structured courses for deeper explanations of instruments, order types and portfolio concepts. The exercises illustrate arithmetic and questions to ask, not a profitable strategy.",
        ],
      },
      {
        h: "Four checks for a virtual practice exercise",
        list: [
          "Exposure: quantify the share of virtual cash used and calculate what a chosen adverse price change would do to the holding.",
          "Exit assumptions: write down both a higher and a lower hypothetical sale price. TradeHQ does not support resting limit or stop orders.",
          "Observation quality: record the quote source, timestamp, asset and quote currency. A generated chart need not reproduce traded market history.",
          "Review: retain the original assumptions, both virtual fees and alternative outcomes. One or ten practice results do not establish a repeatable advantage.",
        ],
      },
      {
        h: "Worked example: virtual shares, fees and two outcomes",
        p: [
          "Assume a purely hypothetical purchase of ten shares at $50 each. The gross cost is $500 and a 0.1% virtual purchase fee is $0.50, so the total cash used is $500.50. If the assumed sale price is $46, the gross proceeds are $460 and a 0.1% virtual sale fee is $0.46; net proceeds are $459.54. Compared with the original $500.50 cost, the round trip produces a loss of $40.96.",
          "For the same ten shares, a separate hypothetical sale at $54 yields $540 gross, less a $0.54 virtual sale fee, or $539.46 net. Subtract the $500.50 initial cost to get a gain of $38.96. These prices are invented, not a forecast or observed fills. Actual transactions can involve spreads, slippage, taxes and other costs not captured here.",
        ],
      },
      {
        h: "What this simulator cannot teach by itself",
        p: [
          "TradeHQ offers virtual market orders, not real brokerage transactions, short positions or resting limit/stop orders. Even when a displayed quote comes from an external provider, a simulated fill does not establish that the same price or liquidity would be available on an exchange.",
          "Use the structured courses and linked sources to check concepts rather than treating a synthetic sentiment label, an indicator, or a hypothetical growth calculator as a verified trading signal. Practice outcomes do not predict real-money results.",
        ],
      },
    ],
    links: [
      { href: "/courses", label: "Structured courses and quizzes" },
      { href: "/wiki", label: "Glossary: order terms and market mechanics" },
      { href: "/strategy", label: "Strategy concepts and limits" },
      { href: "/trade", label: "Virtual practice desk" },
    ],
  },

  "/leaderboard": {
    sections: [
      {
        h: "What the leaderboard shows",
        p: [
          "Public practice profiles can appear without a minimum trade count. The current board requests up to 500 current member records. Comparable portfolios receive numbered practice ranks after their first server-recorded trade, ordered by simulated return. Unranked members appear separately. New accounts start private and may opt in to public visibility from their profile. Values use a $100,000 virtual starting balance and display quote freshness and simulation status.",
          "There is no prize, no fee and no real money involved. Use the scoreboard as a prompt to review exposure, costs and assumptions; rank alone does not measure a reliable method.",
        ],
      },
      {
        h: "How to read a ranking without fooling yourself",
        list: [
          "A large return over a handful of trades is insufficient evidence of skill; inspect exposure and the full record.",
          "Compare drawdown alongside return where comparable records exist. Neither statistic alone measures method reliability.",
          "Short windows can hide adverse paths and sample uncertainty. Compare consistent periods before drawing a conclusion.",
          "Nobody's practice ranking is a recommendation to copy their trades.",
        ],
      },
    ],
    links: [
      { href: "/challenge", label: "Challenge a friend" },
      { href: "/portfolio", label: "Your own metrics" },
      { href: "/trade", label: "Practice desk" },
    ],
  },

  "/ai-mentor": {
    sections: [
      {
        h: "What the rule-based mentor does",
        p: [
          "This chat matches your question to a built-in library of educational answers about trading concepts, indicators and order types. It does not call a language model, read your journal or assess a proposed investment. Separate portfolio mentor tools can use the simulated figures shown on that page.",
        ],
      },
      {
        h: "What it will not do",
        list: [
          "It does not give buy or sell recommendations, price targets or personalised financial advice.",
          "It does not know your real financial circumstances and cannot assess suitability.",
          "Authored answers and topic matching can be wrong or miss the question. Check important claims against a primary source.",
          "It is not a substitute for a licensed professional in your own jurisdiction.",
        ],
      },
      {
        h: "Getting useful answers",
        p: [
          "Ask about mechanics rather than what to buy. Try a supported topic such as risk/reward, diversification or dollar-cost averaging. Topic matching may return a general answer or miss your intent; it does not provide a personalised suitability assessment. Derivatives lessons are conceptual because this simulator does not trade options or futures contracts.",
        ],
      },
    ],
    links: [
      { href: "/courses", label: "Structured courses" },
      { href: "/wiki", label: "Glossary" },
      { href: "/learn-trading-guide", label: "Beginner guide" },
    ],
  },

  "/practice": {
    sections: [
      {
        h: "How Practice Arena works",
        p: [
          "Practice Arena is an interactive training exercise built around deliberate choices rather than trading predictions. Choose one of three authored paths: Your First Decision, Size Changes Everything, or Stay With the Plan. Each path contains five small decision rounds. The next hypothetical observation is hidden until you choose to buy a fictional unit, sell units you already hold, or wait without making an order. This helps you practise noticing assumptions without claiming that a particular price direction is objectively correct.",
          "All instruments and prices in the Arena are invented classroom examples. They are not historical exchange observations, live quotes, market forecasts or recommendations to buy or sell any real security. A user can enter the exercise without an account, paying a fee or connecting a brokerage. The separate practice balance begins with 10,000 fictional dollars for the purposes of these specific decisions. This is not the main TradeHQ simulator's 100,000-dollar balance, and nothing in the Arena sends an order to the main trading terminal.",
        ],
      },
      {
        h: "A worked illustration of the virtual ledger",
        p: [
          "Imagine a fictional asset displayed at $100 a unit, an exercise cash balance of $10,000 and an order to purchase one unit. The classroom calculation uses the purchase notional of $100 plus a 0.1% transaction fee of $0.10. Exercise cash becomes $9,899.90 and the held unit is initially worth $100 at the same fictional mark, leaving marked equity of $9,999.90. The decrease is the modelled fee, not the loss of the entire purchase value.",
          "If the next invented observation is $102, the one held unit is marked at $102 and the combined exercise equity would be $10,001.90. If a user simply observes instead of buying, no units are purchased or sold, cash stays unchanged and no transaction fee is charged. A sale is allowed only for units actually held; a user cannot open a short position in this teaching exercise. Costs and changes are displayed immediately after each decision. These examples describe arithmetic, not actual exchange settlement, liquidity, taxes or execution.",
        ],
      },
      {
        h: "Why the Arena asks for a reason",
        p: [
          "Before revealing the next scenario observation, you may write what you are trying to test or why you would prefer to observe without placing an order. Afterward, the review panel compares the recorded action with the next invented mark, the modelled fee, remaining cash and the value of any held units. A profitable fictional decision is not declared a good decision, and an unprofitable one is not automatically described as a mistake. The purpose is to examine what is known, what was assumed and how the decision affects the ledger.",
          "The first path focuses on basic cash and fee accounting, the second on the dollar effect of position quantity, and the intermediate path on distinguishing evidence from unsupported claims under changing conditions. The next step can be an existing beginner journey, a risk-management lesson or a deeper Daily Practice case. The three paths are finite and can be repeated; TradeHQ does not advertise unlimited new historical market scenarios.",
          "After completing five rounds, the review separates the value effect of fictional price changes from the virtual fees charged for buying or selling. The price effect includes changes in units still held, so it is not necessarily a realized trading result. Learners can expand a chronological record of every decision and its optional stated reason, then write a private closing reflection about what to test again. This information remains on their device.",
          "The optional usefulness prompt lets a learner choose whether an exercise was useful, confusing or too easy. Choosing an option does not transmit it. If a learner explicitly opens the Contact page, TradeHQ can prefill an email draft that they may edit and decide whether to send. Selecting a usefulness response does not automatically submit the response. Separate performance and optional analytics requests are described in the Privacy Policy.",
        ],
      },
      {
        h: "Privacy, limitations and what the result means",
        list: [
          "Arena exercises use intentionally fictional prices and an isolated local ledger. They never change the signed-in practice portfolio, guest simulator balance, public rankings or verified competition records.",
          "Decisions, optional notes and completion history stay in the same browser. Clearing site data may erase them, and signing in does not currently synchronize Arena sessions across devices.",
          "The exercise does not simulate market spreads, order-book depth, slippage, broker regulation, borrowing, stop execution, tax costs or the emotional consequences of risking real savings.",
          "A finished session is a record of educational participation, not investment advice, a skill certification, a personalized trading recommendation or evidence of likely real financial returns.",
          "Visitors can leave without making a trade. Waiting is a deliberate choice and carries no fictional transaction fee.",
          "Optional Arena usage milestones use Amplitude only after an adult visitor confirms they are at least 18 and explicitly accepts the renewed analytics choice; no prior acceptance is reused. Replay and automatic interactions are disabled in the website analytics setup. These events can indicate a start, completion, resume or later same-browser visit, but do not transmit decisions, balances, portfolio identities or written reflections. Rejecting analytics does not disable the simulator. A five-minute voluntary study offers before-and-after concept questions and optional feedback; the answers stay in the current page until the participant explicitly copies or prepares an email, and no message is sent automatically.",
        ],
      },
    ],
    links: [
      { href: "/start", label: "First virtual trade journey" },
      { href: "/daily", label: "Daily practice with worked answers" },
      { href: "/learn/article/risk-management-in-trading", label: "Risk-management lesson" },
      { href: "/courses", label: "Structured trading courses" },
      { href: "/privacy", label: "Browser storage and privacy choices" },
    ],
  },

  "/newsletter": {
    sections: [
      {
        h: "A weekly lesson, delivered only if you want it",
        p: [
          "The TradeHQ Newsletter is a free, optional educational email for readers who want to understand financial concepts one useful idea at a time. Each issue is designed to explain a beginner-friendly topic in plain language, with a specific example and an honest account of what the example does not show. The newsletter is intended as a separate educational resource; no TradeHQ account, brokerage account or real-money trade is necessary to read it.",
          "Issues are prepared through an editorial process and sent only after the owner has approved their content. Drafts are not automatically distributed. The intended frequency is one lesson per week, but provider outages, review delays or quota limits can interrupt the schedule. An email subscription is not a course enrolment and does not guarantee a new lesson on a particular date.",
        ],
      },
      {
        h: "What readers can expect",
        list: [
          "A focused beginner-level explanation about topics such as order mechanics, portfolio accounting, market data, risk concepts and common assumptions.",
          "Concrete arithmetic or a worked hypothetical example when it helps clarify a concept, with its simplifications made explicit.",
          "Educational context instead of individual investment recommendations, price predictions, 'buy now' messages or promotions of a brokerage account.",
          "A free and optional subscription. Core TradeHQ learning pages and simulated practice tools remain available without signing up for the newsletter.",
        ],
      },
      {
        h: "How subscribing and unsubscribing work",
        p: [
          "To request the newsletter, enter an email address and explicitly agree to receive the lessons. TradeHQ sends a confirmation link and a six-digit verification code to eligible addresses. The subscription is not active until the recipient confirms using either method. An unconfirmed email address is not placed into the confirmed delivery list. This double opt-in process is intended to reduce unwanted mail and accidental sign-ups.",
          "Every confirmed recipient can unsubscribe using the link in an email. The unsubscribe page does not require a TradeHQ account. Unsubscribing stops future educational mailings through this list; it does not erase an unrelated account or a browser-held virtual portfolio. If you want more information about how newsletter contact data and service providers are handled, read the Privacy Policy.",
        ],
      },
      {
        h: "Educational purpose and limitations",
        p: [
          "TradeHQ is a virtual-trading education project, not a brokerage or a registered investment advisory service. Newsletter content cannot assess your finances, risk tolerance or suitability for a particular trade. Descriptions of historical events require their own checked sources and dates, while invented practice examples should never be treated as market history. Reading a lesson is not evidence of trading competence or a promise of investment returns.",
          "The best way to use an issue is to understand one idea, work through its example yourself and then practise the relevant concept in a clearly labelled fictional scenario or a voluntary virtual order. The Practice Arena and Daily Practice give you those options without asking you to risk real savings.",
        ],
      },
    ],
    links: [
      { href: "/privacy", label: "How newsletter information is used" },
      { href: "/contact", label: "Questions about your subscription" },
      { href: "/practice", label: "Try a free fictional Practice Arena exercise" },
      { href: "/daily", label: "Explore Daily Practice" },
      { href: "/learn", label: "Read free educational lessons" },
    ],
  },

  "/daily": {
    sections: [
      {
        h: "How the daily challenge works",
        p: [
          "Daily offers a quick hypothetical market scenario alongside a longer ten-question case study. You choose a response, compare the reasoning and trade-offs, then answer a short bonus knowledge question about market basics. Completing the quick reasoning step or all ten case-study questions advances the browser-stored streak at most once per local day. Directional reflections are not forecast scores.",
          "The scenario's prices, news events and dates are exercise inputs, not a report of what happened in today's markets. Choosing long, short or hold records a reflection; it does not place an order. Use the explanation to compare assumptions and uncertainty rather than treating completion as evidence of forecasting skill.",
        ],
      },
      {
        h: "Using a daily habit to support review",
        list: [
          "Review the reasoning and arithmetic when it is useful; no particular frequency establishes skill.",
          "A short exercise is optional. Choose a study interval that fits your schedule.",
          "A streak counts participation; it does not establish that a particular study habit has formed.",
          "After a missed day, resume when your schedule allows; a streak is a participation aid, not a skill grade.",
        ],
      },
    ],
    links: [
      { href: "/trade", label: "Practice desk" },
      { href: "/wiki", label: "Glossary" },
      { href: "/challenge", label: "Challenge a friend" },
    ],
  },

  "/reviews": {
    sections: [
      {
        h: "Community reviews",
        p: [
          "This page collects visitor-submitted feedback about the practice simulator. New submissions are not publicly displayed while awaiting moderation; approved reviews may appear publicly, including criticism. Browser and server-side duplicate checks limit repeat submissions, but identity and usage are not independently verified. Reviews are feedback about the product, not verified investment-performance testimonials.",
          "Signed-in visitors can like or unlike reviews once per account. Like totals are public; individual liker identities are private. Replies from the site owner are labelled separately from visitor feedback.",
          "The displayed average covers the returned sample of up to 100 visible reviews, with featured reviews first and then newest first; it does not establish that each author used every feature or that the feedback represents all visitors. Read the specific task and experience described. For a factual correction or a privacy concern, the contact page provides a direct way to reach the maintainer.",
        ],
      },
      {
        h: "What we do not do",
        list: [
          "We do not pay for reviews or offer anything in exchange for one.",
          "Critical reviews can be approved under the same moderation process; the displayed sample does not establish how every submission was handled.",
          "Visitor reviews and leaderboards concern simulated activity; they are not independent evidence of actual investment skill, performance or income.",
        ],
      },
    ],
    links: [
      { href: "/about", label: "About TradeHQ" },
      { href: "/contact", label: "Contact us" },
    ],
  },

  "/challenge": {
    sections: [
      {
        h: "How a practice duel works",
        p: [
          "An optional practice duel requires public profiles for creation and joining. Both starting values are recorded when the invitation is accepted; the values can differ. While the applicable profiles are public, other visitors can view eligible duel records and scores, not only the invited participant. Making a profile private restricts new public access, while participants may retain access. The page shows a 30-day countdown and compares server-recorded simulated percentage changes. Final scores use trades and the last cached valuation quotes available at the deadline and are then frozen. Older client-summary duels are labelled legacy because reliable final values cannot be recovered.",
          "Nothing is wagered and nothing is won. There is no entry fee, no prize pool and no real money at any point — this is an optional comparison of simulated records; participation is not required and no improvement in study habits is established.",
        ],
      },
      {
        h: "Rules that make a duel actually useful",
        list: [
          "For a virtual challenge, agree on the example's quantity and exposure assumptions; TradeHQ does not provide leverage or real-money wagering.",
          "If participants choose to keep a virtual journal, compare stated assumptions and data-source labels rather than treating ranking as a measure of investment ability.",
          "Compare the illustrated drawdowns and simulated returns without claiming they establish superior real-world skill.",
          "Discuss which hypothetical assumptions were missing or changed; there is no prize or real-money outcome.",
        ],
      },
    ],
    links: [
      { href: "/leaderboard", label: "Leaderboard" },
      { href: "/trade", label: "Practice desk" },
      { href: "/portfolio", label: "Track your results" },
    ],
  },

  "/whats-new": {
    sections: RELEASE_NOTES.map(note => ({ h: note.title, p: [note.summary] })),
    links: RELEASE_NOTES.map(note => ({ href: note.href, label: note.action })),
  },

  "/roadmap": {
    sections: [
      {
        h: "What this page is",
        p: [
          "The roadmap lists what has already shipped on TradeHQ and what is being worked on next, with honest status labels. Shipped identifies an implemented feature; account and community features still depend on the backend being available. Planned means it is intended but not built, and no confirmed delivery date is promised.",
        ],
      },
      {
        h: "What TradeHQ currently excludes from its educational scope",
        list: [
          "Real-money trading or any brokerage function.",
          "Trade signals, price targets or copy-trading.",
          "Paid tips, sponsored asset coverage or affiliate broker rankings.",
          "Anything that implies simulated performance predicts real returns.",
        ],
      },
    ],
    links: [
      { href: "/whats-new", label: "What’s New" },
      { href: "/about", label: "About TradeHQ" },
      { href: "/contact", label: "Suggest a feature" },
    ],
  },

  "/about": {
    sections: [
      {
        h: "Media credits",
        p: [
          "Course-cover illustrations were generated for TradeHQ with OpenAI image generation. Lesson diagrams, completion-token artwork and certificate backgrounds were created from project source code. They illustrate hypothetical concepts, not actual market observations or verified investment outcomes. The existing TradeHQ brand mark is retained.",
          "The optional ambient track, TradeHQ Practice Reflections, was synthesized for this project without third-party recordings or samples. Creation records identify the sources and methods; AI generation does not guarantee exclusive rights or freedom from all third-party claims.",
        ],
      },
      {
        h: "Who builds TradeHQ",
        p: [
          "TradeHQ is maintained as an independent educational project to help learners explore market mechanics with virtual balances. The simulator does not require or enable real-money trading.",
          "TradeHQ is an educational simulator, not a brokerage or registered investment adviser. It does not accept funds or place real securities orders, and no exchange or brokerage affiliation is claimed.",
        ],
      },
      {
        h: "How the content is produced",
        list: [
          "TradeHQ uses AI-assisted drafting and editing for educational material and software. Content is prepared for this site rather than syndicated; AI assistance does not establish accuracy or originality by itself.",
          "Factual claims about market mechanics cite exchange, regulator or central-bank documentation where possible.",
          "Illustrative chart-pattern labels, calculated indicators and hypothetical scenarios should not be interpreted as verified price forecasts or personalised instrument recommendations.",
          "Report suspected errors through the contact page; the maintainer can review the evidence and correct verified errors.",
        ],
      },
      {
        h: "How the project is funded",
        p: [
          "TradeHQ is free to use with no paid subscription or paid tier. The optional newsletter is also free. TradeHQ is not funded by broker referrals or by payment for asset coverage, and no company pays to appear in a lesson, comparison or guide.",
        ],
      },
    ],
    links: [
      { href: "/contact", label: "Contact" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of service" },
      { href: "/roadmap", label: "Roadmap" },
    ],
  },

  "/contact": {
    sections: [
      {
        h: "Getting in touch",
        p: [
          "Use the email or phone link below to contact the maintainer. With JavaScript enabled, the contact form also offers email-app and webmail drafts. Those draft options do not send a message automatically or submit it to TradeHQ's servers. Response times vary with request volume. For a bug report, include the page URL and reproducible steps so the current build can be checked.",
        ],
      },
      {
        h: "What to include so we can help quickly",
        list: [
          "The exact page URL where the problem happened.",
          "What you expected to happen, and what happened instead.",
          "Your browser and whether you are on desktop or mobile.",
          "For content corrections: the sentence you believe is wrong and, ideally, a source.",
        ],
      },
      {
        h: "What we cannot answer",
        list: [
          "Requests for investment advice, trade ideas or price opinions — we do not provide them at any price.",
          "Account or money questions for real brokers; TradeHQ holds no funds and has no brokerage relationship.",
          "Requests to promote an asset, product or course on the site.",
        ],
      },
    ],
    links: [
      { href: "mailto:anugaweerasinghe1@gmail.com", label: "Email TradeHQ" },
      { href: "tel:+94714897346", label: "Phone TradeHQ" },
      { href: "/about", label: "About TradeHQ" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of service" },
    ],
  },

  "/privacy": {
    sections: [{ h: "Policy update", p: [`Last Updated: ${PRIVACY_UPDATED}`] }, ...PRIVACY_SECTIONS.map(section => ({ h: section.title, p: section.content.split("\n\n") }))],
    links: [...PRIVACY_REFERENCES, { href: "/terms", label: "Terms of service" }, { href: "/contact", label: "Contact TradeHQ" }],
  },

  "/terms": {
    sections: [
      {
        h: "The short version",
        p: [
          "TradeHQ is a free educational simulator. It does not execute real trades, does not hold money, and is not a broker, exchange or investment adviser. Nothing on the site is investment, financial, legal or tax advice, and no content is personalised to your circumstances.",
        ],
      },
      {
        h: "Your responsibilities",
        list: [
          "Use the simulator for learning, not as a source of trading recommendations.",
          "Do not present simulated results as real trading performance to anyone.",
          "Do not scrape, resell or republish the site's lessons and guides without permission.",
          "Follow the laws that apply where you live before trading with real money anywhere.",
        ],
      },
      {
        h: "Liability and accuracy",
        p: [
          "Market data may be delayed, incomplete or simulated between refreshes, and lessons may contain errors. We make no warranty of accuracy. The limitations in these Terms apply only to the extent permitted by law and are subject to mandatory rights that apply in your location. Past simulated performance does not predict future real-world performance.",
        ],
      },
    ],
    links: [
      { href: "/privacy", label: "Privacy policy" },
      { href: "/about", label: "About TradeHQ" },
      { href: "/contact", label: "Contact us" },
    ],
  },
};

export const DISCLAIMER = D;
