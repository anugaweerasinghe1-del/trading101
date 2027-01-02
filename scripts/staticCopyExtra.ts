/**
 * Additional crawler-visible sections for the interactive/tool pages.
 * Merged onto STATIC_COPY in content.ts. Everything here must be true of
 * the live product — this is what Google and AdSense read.
 */

import type { PageSection } from "./content";
import { GUEST_LEARNING_IMPORT_DISCLOSURE } from "../src/lib/privacyCopy";

export const EXTRA_SECTIONS: Record<string, PageSection[]> = {
  "/": [
    {
      h: "What educational simulation can and cannot show",
      p: [
        "Fictional examples can explain market mechanics without requiring a real transaction. Practice does not guarantee profit or replace independent education. A beginner can practice buying and selling holdings with virtual capital, then review those decisions without risking savings. TradeHQ currently supports market orders only; it does not simulate resting limit orders or short positions.",
        "A simulator does not reproduce the financial or personal consequences of a real loss. A written record can support review, but no pattern of participation establishes the quality of future decisions.",
      ],
    },
    {
      h: "Common questions",
      list: [
        "Is TradeHQ free? Yes, entirely. There is no paid tier, no trial and no card required.",
        "Do I need an account? No. Practice trading, courses and the glossary work without signing up. An optional account supports profiles and community features. Account cash, positions and server-recorded trades restore across devices when available; earlier guest trade history and journals remain on the original browser, while signed-in lessons and journey progress can sync privately when online.",
        "Is the money real? No. Every balance, order and result is simulated, and the platform holds no funds.",
        "Are the prices real? Supported assets use periodically refreshed provider observations. Unsupported assets can use fixed simulator prices; charts may be synthetic. Check each source and timestamp rather than assuming a continuous exchange feed.",
        "Does TradeHQ execute investments or provide personalized advice? No. Trading examples and educational indicator labels are illustrative, not personal recommendations, and the simulator places virtual orders only.",
        "Where is my data? Guest practice records stay in your browser. Signed-in cash, positions and server-recorded trades are stored in Supabase and restored when the service is available. Guest trade history, journal entries and streaks remain browser-held; signed-in lessons and journey progress can sync privately. A badge count alone is not the complete course record.",
      ],
    },
  ],

  "/trade": [
    {
      h: "Orders supported by this simulator",
      list: [
        "The market practice order shows a price estimate. Signed-in fills use an eligible quote at execution. Real market orders seek execution at available prices and may fill at different prices or not complete during market interruptions.",
        "Limit orders appear in the learning material. The current simulator supports market practice orders only.",
        "Closing a position: sell some or all of an existing holding. You cannot sell more than you hold or open a short position. Completed buys and sells appear in portfolio trade history.",
      ],
    },
    {
      h: "Optional review of fictional examples",
      p: [
        "Choose an exercise with a stated question, record the assumptions before placing orders and review the result afterwards. Transaction count alone does not measure learning or validate a strategy.",
        "A sample journal can ask whether the observed virtual quantity matched the written assumption, what changed after the quoted timestamp and which execution costs are missing. A journal helps review choices but does not establish improved returns.",
      ],
    },
  ],

  "/markets": [
    {
      h: "Reading a market list without being misled",
      p: [
        "A percentage move needs a clearly stated interval, observation source and comparison sample. A 3% move can have different meanings for different instruments and periods; it is not a permanent volatility category. Generated practice changes do not establish a real-market daily range.",
        "Volume describes trading activity when it is supplied by a valid market-data source. It does not establish the identity or intentions of buyers and sellers, or prove that a price move will continue or reverse. Simulated or unavailable volume cannot confirm an actual market event.",
      ],
    },
    {
      h: "Things that trip beginners on a markets screen",
      list: [
        "Assuming a large recent gain predicts the next price move; an observed change does not determine future returns or a suitable entry.",
        "Assuming a low nominal price alone establishes whether an asset is inexpensive; the units and method of valuation matter.",
        "Treating any ETF as automatically low-risk: sector funds and concentrated funds still carry market and holding-specific risks.",
        "Ignoring market hours: equities gap overnight, crypto trades continuously, forex has session-driven liquidity.",
      ],
    },
  ],

  "/portfolio": [
    {
      h: "The metrics explained in plain language",
      list: [
        "Unrealised P&L: the difference between an open position's current marked value and its cost basis. Closing a position records realised P&L using its actual recorded proceeds and cost basis, which can differ from the earlier mark. All balances and results here remain virtual.",
        "Realised P&L: the result of trades you have actually closed. It is an accounting result, not a measure of decision quality.",
        "Open positions in profit: the share of current open positions showing positive unrealised P&L. This is not a closed-trade win rate.",
        "Open-position P&L dispersion: the spread of current position returns around their average. This is a snapshot, not a Sharpe ratio or time-series volatility measure.",
        "Practice maximum drawdown: the largest fall from a peak in locally stored snapshots, which can include generated hourly backfill. It is not an observed market record or proof that a strategy is survivable.",
      ],
    },
    {
      h: "Reviewing the portfolio weekly",
      p: [
        "Choose a repeatable review interval for virtual results and compare the information recorded before each order with what became known later. A loss alone cannot establish whether the original reasoning was sound.",
        "Compare the largest virtual gain with its position size, price change, quotation source and costs. A large one-off outcome does not by itself establish skill or predict a similar future result.",
      ],
    },
  ],

  "/learn": [
    {
      h: "What a realistic learning timeline looks like",
      p: [
        "Learning timelines differ with prior knowledge, study time and the task being practised. A calendar duration does not establish proficiency or investment readiness. Set an observable learning goal, such as explaining an order fill or reproducing a fee calculation, and record which parts remain uncertain.",
        "For a concrete self-check, write down a quote price, quantity and the simulator's 0.1% fee, calculate the virtual purchase cost, then compare your result with the practice order panel. If the figures differ, inspect quantity, rounding and quote freshness before moving on. Completing this exercise checks one skill, not overall investing readiness.",
      ],
    },
    {
      h: "How to tell good trading education from bad",
      list: [
        "Good material explains mechanics and probability; bad material promises returns.",
        "Check whether examples include unfavorable outcomes and explain how they were selected.",
        "Check whether a source actually supports the claim. A primary document can provide useful evidence; a screenshot without verifiable context is insufficient on its own.",
        "Good material tells you who it is not for; bad material claims to suit everyone.",
        "A credible educational source separates observations from forecasts, documents data limitations and does not use time pressure as evidence.",
      ],
    },
  ],

  "/learn-trading-guide": [
    {
      h: "The vocabulary you need before anything else",
      list: [
        "Bid and ask: at a given time, the best displayed bid and ask are quoted buying and selling prices. Their difference is the spread. Actual fills and costs can differ from that snapshot.",
        "Liquidity: the availability of buyers and sellers at prices and quantities. Limited liquidity can make a real order harder or more costly to execute.",
        "Volatility: a measure of price variation over a stated period. It describes past movement; it cannot dictate one universally appropriate exit level or position size.",
        "Leverage: exposure larger than posted funds through borrowing or derivatives. Gains and losses can be magnified, and collateral or liquidation rules vary by product and venue. TradeHQ does not provide leverage.",
        "Expectancy example, not a forecast: five hypothetical wins of $30 and five losses of $20 total $50 before costs. Ten $2 round-trip fees reduce that to $30 net. This invented ten-trade record is too small and artificial to establish a repeatable advantage.",
      ],
    },
    {
      h: "A first-month plan",
      list: [
        "Week one: label the bid, ask, spread and quote time on an example, then inspect virtual market orders without using real funds.",
        "Week two: write assumptions before a virtual example, including quantity, fee, possible lower sale price and an alternative outcome.",
        "Week three: check each recorded virtual outcome against its original assumptions; distinguish a mark from an executable real-world quote.",
        "Week four: compare the journal entries for missing costs, changed assumptions and hindsight bias. Note what the simulation cannot test.",
      ],
    },
  ],

  "/leaderboard": [
    {
      h: "Why we show it at all",
      p: [
        "The practice board provides an optional comparison of simulated records. A ranking can prompt a discussion about exposure and assumptions, but no improvement in habits or financial results is established by participation. There is no reward.",
        "Ranked practice uses server-recorded orders. Previous results preserve earlier browser-reported summaries separately, with their last-reported date. They do not enter current rankings and are not verified investment returns.",
      ],
    },
    {
      h: "Privacy on the leaderboard",
      list: [
        "New accounts start private. Only profiles that their owners explicitly make public show selected profile fields and simulated statistics.",
        "Public board entries may show your chosen username, country if supplied, selected virtual statistics and separately enabled eligible trophy flair. Email addresses are not displayed by the board.",
        "Switching to private hides the entry from new leaderboard requests; already open pages reflect changes when refreshed.",
      ],
    },
    {
      h: "Frequently asked",
      list: [
        "Do I have to appear here? No. New profiles start private, and you may opt into public visibility at any time from your profile page.",
        "Is there a prize? No. There is no money, no entry fee and nothing to win.",
        "Can I see someone's trades? Only if that member independently opts in to showing recent current-cycle server-recorded practice orders on an otherwise public profile. Private journal entries and browser-only history never appear.",
        "How often does it update? Held assets are checked in the background every five minutes, with traditional instruments rotating through a limited batch. The visible board refreshes every minute. Provider delays and outages can leave older quotes; unsupported assets use fixed simulator prices.",
        "Who appears? Public members, including accounts without trades, are eligible; the current board requests up to 500 records. Only comparable server-recorded portfolios receive practice ranks after a first trade; imported portfolios stay unranked.",
      ],
    },
  ],

  "/ai-mentor": [
    {
      h: "Good questions to ask it",
      list: [
        "Explain what happens to a call option's value if the stock does not move for two weeks.",
        "What is the difference between a stop-loss order and a stop-limit order, and when does each fail?",
        "My practice win rate is 60% but I am down overall — what does that imply about my exits?",
        "Why do forex pairs move on interest-rate announcements?",
        "Explain the distinction between a fictional holding's marked value and the total account value.",
      ],
    },
    {
      h: "How it works and what it costs",
      p: [
        "The mentor uses a built-in library of authored educational answers, topic matching and calculations. Chat does not call an AI provider or use AI credits. Its coverage is limited to the available topics; an unfamiliar question may receive a general explanation rather than a tailored answer.",
        "Mentor topic matching happens in your browser and does not send the conversation to an AI provider. Advertising and analytics are separate services described in the privacy policy. Educational answers can still contain mistakes or omit context; check substantive claims against a primary source before relying on them.",
      ],
    },
    {
      h: "A reminder about limits",
      p: [
        "No assistant, however fluent, can assess whether a trade suits your finances, and none of the answers here are regulated advice. Treat the mentor as a patient tutor for mechanics and vocabulary, and take anything that sounds like a recommendation as a sign the question needs rewording.",
      ],
    },
  ],

  "/daily": [
    {
      h: "A longer daily practice session",
      p: [
        "The deeper exercise develops one case across ten linked questions, so the learner can calculate an input, interpret the result and identify a limitation. Topics rotate between portfolio arithmetic, transaction costs and supported orders, price-data freshness, risk and uncertainty, and decision habits. The visuals show selected hypothetical inputs with numeric labels; they are not live market charts. Worked explanations appear after each submitted answer, including when the answer was wrong.",
        "After you finish, the case takeaway provides a review guide for checking the reasoning. Checked answers are saved on this browser. After the first saved answer, the case keeps its own snapshot if a new bank is approved while you are working. Clearing site data removes this local history; an account does not synchronize this case history to another device.",
        "The configured generation workflow targets a new 50-exercise bank every two calendar months in five parts using the configured Gemini API. A target schedule is not a publication guarantee. Each completed bank remains private and editable in the owner’s admin panel until final review and approval. If generation hits a quota limit, fails validation or awaits review, the approved bank continues rotating. Fifty exercises can therefore repeat before the next bank begins; revisits are review practice rather than a claim of brand-new daily content. The feature does not use a paid provider fallback.",
      ],
    },
    {
      h: "What the challenges cover",
      list: [
        "A hypothetical market scenario with stated exercise inputs, rather than current market news.",
        "Comparing long, short and hold reasoning without grading one market direction as objectively correct.",
        "A bank of 50 deeper exercises, each with a substantial hypothetical case, a labelled visual and ten linked questions with worked explanations.",
        "The existing short bonus quiz plus a case takeaway with a review guide.",
      ],
    },
    {
      h: "How the streak is counted",
      p: [
        "A streak advances once per calendar day in your own local time zone, so completing a challenge late one evening and early the next morning still counts as two consecutive days. The counter lives in your browser, which means clearing site data resets it and using a different device starts a separate count even when you have an account; sign-in does not back up local streaks.",
        "There is no penalty for missing a day beyond the counter resetting, and longer streaks unlock browser-local completion badges, not prizes or qualifications. Nothing about the challenge involves money, prizes or entry fees.",
      ],
    },
    {
      h: "If you miss a day",
      p: [
        "Nothing bad happens beyond the counter going back to one. The purpose of the streak is to make practice frequent, not to punish a missed evening, and restarting after a gap is the normal experience rather than a failure. The counter is not a judgment about you or a measurement of future returns.",
        "If daily practice does not fit your schedule, choose a workable review rhythm. A record of what you learned is more informative than a raw session count.",
      ],
    },
  ],

  "/reviews": [
    {
      h: "How reviews are handled",
      list: [
        "Browser storage and server-side duplicate checks limit repeat submissions; these checks do not verify identity.",
        "New reviews are held for moderation before appearing publicly; truthful critical feedback may be approved.",
        "The moderation process can publish critical feedback; ratings alone cannot establish how submissions were selected.",
        "Reviews are about the software — usability, content quality, bugs — not about trading returns.",
      ],
    },
    {
      h: "What we would rather you sent us",
      p: [
        "A specific bug report or content correction can help the maintainer investigate a problem. Use the contact page to describe the affected page, your device or the disputed sentence.",
        "Core educational features are free and require no account or real-money deposit. Optional account and community features involve separate data processing, described in the Privacy Policy.",
      ],
    },
    {
      h: "Reading reviews of any trading product",
      list: [
        "Be sceptical of any review mentioning profits — a simulator cannot produce them, and a real platform showing them proves nothing about you.",
        "A cluster of reviews on one day is a reason to examine context, not proof of a shared author or source.",
        "The most useful reviews describe a specific task the reviewer tried to complete and whether it worked.",
        "An absence of negative reviews does not establish whether feedback was removed. Consider the sample size and how submissions are handled.",
      ],
    },
    {
      h: "Leaving one",
      p: [
        "You do not need an account to leave feedback. Browser and server-side duplicate checks limit repeat submissions. Say what you were trying to learn, what helped and what did not, including missing content or confusing pages.",
      ],
    },
  ],

  "/challenge": [
    {
      h: "What a duel does and does not prove",
      p: [
        "A 30-day simulated result cannot separate skill from luck or predict who would lead over a year. Concentrated exposure can produce large gains or losses. Compare the stated assumptions and drawdowns without inferring a reliable future ranking.",
        "If participants independently choose to discuss their fictional records, they can compare assumptions and limitations. No participation, ranking or journal comparison guarantees learning.",
      ],
    },
    {
      h: "Practical details",
      list: [
        "Each participant uses their own recorded starting balance; those balances can differ.",
        "The scoreboard compares percentage changes from recorded starting values. Different exposure, costs and activity can limit comparability.",
        "The page shows a 30-day countdown based on the recorded duel dates.",
        "There is no fee, stake, prize or real-money exchange. This feature is for an optional educational comparison of simulated records.",
      ],
    },
    {
      h: "Setting up a duel",
      list: [
        "Create the duel and copy the invite link that appears.",
        "Send it to one person; the duel starts when they join.",
        "Joining records the second participant's current synced starting value; it does not reset either portfolio.",
        "The scoreboard and countdown appear on this page for both participants for the next 30 days.",
        "The countdown reaching zero does not stop simulator trading. For server-scored duels, final scores are frozen using server-recorded trades and the last cached valuation quotes available at the deadline. Legacy duels have no reconstructed final scores. Neither type is an audited investment record.",
      ],
    },
  ],

  "/roadmap": [
    {
      h: "How features get prioritised",
      p: [
        "Contact feedback can help identify broken features, unclear explanations and barriers to learning. The roadmap records priorities rather than a measured ranking of how every request is weighted.",
        "Historical dates identify recorded implementation milestones. Proposed features have no confirmed release date. A feature appearing in the code does not guarantee that its backend is available; account and community features depend on that service.",
      ],
    },
    {
      h: "Current priorities",
      list: [
        "Improve worked examples, source notes, and labels for simulated data.",
        "Make it easier to report a confusing page and use feedback to fix it.",
        "Review mobile layouts, keyboard navigation, and links across the site.",
      ],
    },
    {
      h: "How to influence it",
      p: [
        `${GUEST_LEARNING_IMPORT_DISCLOSURE} Optional sign-in stores account cash, positions and server-recorded trades for restoration on another device, alongside profile and community features.`,
        "Use the contact page to describe the learning task and where you encountered a problem. Specific feedback can inform future roadmap updates.",
      ],
    },
  ],

  "/about": [
    {
      h: "Why this site exists",
      p: [
        "TradeHQ explains order mechanics, costs and the limits of simulation through worked examples and virtual practice.",
        "TradeHQ does not present practice results as evidence of future income. Community Reviews publish visitor-submitted feedback without independently verifying identity or experience. The Community Practice Board displays server-recorded ranked simulated portfolios, not verified investment returns.",
      ],
    },
    {
      h: "Editorial standards",
      list: [
        "Education-first positioning: illustrations of market indicators or price scenarios do not constitute verified trade signals, profitable strategies or personal financial recommendations.",
        "No invented statistics, testimonials, credentials or performance figures.",
        "Numbers in lessons are worked examples and are labelled as such.",
        "Educational content distinguishes simulation from real financial activity; some account and utility screens do not repeat the full educational disclaimer.",
        "Reported factual errors can be checked against relevant evidence; correction timing depends on the scope and maintainer availability.",
      ],
    },
    {
      h: "Contacting the maintainer",
      p: [
        "The contact page reaches the person who writes and maintains everything here. Corrections, bug reports and feature requests all go to the same place; response times vary with request volume.",
      ],
    },
  ],

  "/contact": [
    {
      h: "Support questions we answer most often",
      list: [
        "My portfolio disappeared — check which account, browser and device you are using. Guest records are browser-held. Account cash, positions and server-recorded trades can be restored when the service is available. Earlier guest trade history and journals stay on the original browser; signed-in lesson and journey progress can sync privately. If sync fails, contact the maintainer before resetting the practice account.",
        "How do I reset my practice balance? The portfolio help explains browser-held guest records and account restoration. Clearing site data removes the local copy, including browser-only history and progress, but does not delete or reset the server account copy.",
        "A price looks wrong — quotes refresh periodically, can be stale or use a labelled fixed fallback, and need not match a broker’s executable price.",
        "Can I use TradeHQ on my phone? TradeHQ is designed for mobile browsers; no app installation is required. Report device-specific layout or interaction problems through the contact page.",
        "Do you have an affiliate or partnership programme? No.",
      ],
    },
    {
      h: "Reporting a content error",
      p: [
        "For a content correction, send the page URL, the sentence you believe is wrong and, when available, a relevant primary source. After review, confirmed corrections can be incorporated into the published lesson.",
      ],
    },
    {
      h: "Response times and expectations",
      p: [
        "TradeHQ is maintained by one person, so response times vary with request volume and development work. Contact details include email and phone; there is no live support queue. If you have not heard back after a while, sending the message again is reasonable.",
      ],
    },
  ],

  "/privacy": [
    {
      h: "Cookies and analytics",
      p: [
        "TradeHQ stores guest practice records in local browser storage. Account cash, positions and server-recorded trades are stored with Supabase. Optional Amplitude events require affirmative adult consent. Cloudflare Web Analytics performance beacons and Google Fonts requests are separate and can run before that choice or after rejection. Ad-serving scripts are disabled; the full privacy policy explains the applicable provider controls.",
        "Only after a visitor confirms they are 18 or older and explicitly accepts the renewed optional analytics choice, the Practice Arena can send limited Amplitude events recording exercises viewed, started, completed or resumed, plus a same-browser day-to-day return proxy. The website disables analytics session replay and automatic click, page and form capture. These custom event properties do not include virtual account balances, trading decisions, notes or questionnaire answers. Declining analytics blocks the events. A separate, voluntary five-minute user test prepares feedback only if the participant chooses to share it by email.",
      ],
    },
    {
      h: "Data you can send us, and what happens to it",
      list: [
        "Contact messages: where configured, direct-send messages are delivered through the email provider. TradeHQ does not retain direct-send message bodies in its application database; the maintainer’s email provider retains delivered messages according to its settings.",
        "Reviews: submitted display names, review text and ratings may be shown publicly after moderation. Removed reviews can remain in the private admin panel for restoration; contact TradeHQ to request removal or exercise privacy rights.",
        "Accounts: email address and server-recorded practice trades and holdings; deletable on request. Guest practice, journal notes and Daily reflections remain browser-specific; signed-in lessons and beginner-journey progress can sync privately between devices when online. Optional Foundations assessments and requested certificates also involve account-linked records, including the supplied certificate name and its revision history, as described in the full privacy policy.",
        "Public trader profiles and duels: profile fields and selected simulated statistics can be public. New accounts start private; you can make your profile public from your profile page.",
      ],
    },
    {
      h: "Children and jurisdiction",
      p: [
        "The core simulator works without an account, and optional signup does not collect age. Advertising availability depends on provider approval, settings and applicable consent choices; advertising consent is not an age check. Parents or guardians can raise privacy concerns through the contact page. TradeHQ holds no funds and executes no real trades. This policy does not determine the legal classification of the service or certify compliance in every jurisdiction.",
      ],
    },
    {
      h: "Changes and contact",
      p: [
        "TradeHQ does not sell simulated portfolio data to brokers. Optional analytics and advertising are separate third-party services described in the privacy policy and are subject to the user's applicable consent choices.",
        "If this policy changes materially, the updated text appears on this page. Questions about what is stored, requests for a copy of account data, and deletion requests all go through the contact page and are handled by the person who maintains the site rather than an automated system.",
      ],
    },
  ],

  "/terms": [
    {
      h: "No advisory relationship",
      p: [
        "Using this site creates no advisory, fiduciary or brokerage relationship of any kind. Lessons, glossary entries, comparisons, strategy walkthroughs and educational mentor responses are general educational information published to the public at large, with no knowledge of your circumstances, objectives, tax position or risk tolerance.",
        "Before trading real money, consider seeking advice from a professional licensed in your jurisdiction. Leverage magnifies gains and losses; whether losses can exceed a deposit depends on the product, account protections and applicable rules. TradeHQ does not provide leverage or establish a loss rate for retail traders.",
      ],
    },
    {
      h: "Content, accounts and acceptable use",
      list: [
        "TradeHQ claims rights in its original educational writing to the extent those rights belong to its publisher. Third-party material retains its owners’ rights and applicable licenses. Reuse must respect the applicable rights and license terms.",
        "Accounts may be removed for abuse, spam, or attempts to present the simulator as a real trading record to third parties.",
        "Automated scraping that degrades the service for others is not permitted.",
        "These terms may change; material changes are reflected on this page.",
      ],
    },
    {
      h: "Availability and jurisdiction",
      p: [
        "You must be old enough to form a contract where you live to use the account features, and you are responsible for keeping your login details private. Accounts that are used to abuse other people through public profiles, reviews or duels can be removed.",
        "The service is provided as described in the Terms, with no promise of uninterrupted access. It does not hold funds or execute real trades. Questions about virtual account data, simulated outcomes or site operation can still be raised through the Contact page; external brokerage issues are outside this simulator.",
      ],
    },
  ],
};
