export interface LearnArticleSection {
  heading: string;
  paragraphs: string[];
}

export interface LearnArticleLink {
  href: string;
  label: string;
}

export interface LearnArticle {
  slug: string;
  title: string;
  summary: string;
  metaDescription: string;
  readTime: string;
  author?: string;
  sourceCheck?: { date: string; scope: string };
  sections: LearnArticleSection[];
  relatedLinks: LearnArticleLink[];
}

export function guestArticlePublisherNote(sourceCheck?: LearnArticle["sourceCheck"]): string {
  if (!sourceCheck) return "Published by TradeHQ.";
  const date = new Intl.DateTimeFormat("en-US", {
    year: "numeric", month: "short", day: "numeric", timeZone: "UTC",
  }).format(new Date(sourceCheck.date + "T00:00:00Z"));
  return `Published by TradeHQ. Sources checked ${date}.`;
}

export const LEARN_ARTICLES: LearnArticle[] = [
  {
    "slug": "ai-bubble-vs-dot-com-bubble",
    "title": "Is AI a Bubble? 2 Clues From the Dot-Com Crash",
    "author": "Troy Swetnam",
    "summary": "Are we really in another bubble? The historical record does not establish that the U.S. economy is ‘due’ for a downturn. But the dot-com era raises a more useful question: how similar is today’s market to previous periods of extreme speculation? The AI boom shows some startling parallels with the late 1990s and early 2000s, but there are important differences too. This comparison centers on two clues: hype and valuation. It’s up to you to decide what to make of the bubble fears.",
    "metaDescription": "Compare the AI boom with the dot-com crash. Troy Swetnam explains how hype moves prices and why earnings expectations matter.",
    "readTime": "5 min read",
    "sourceCheck": {
      "date": "2026-12-03",
      "scope": "Limited check of the cited filings, market reports and working paper. Historical examples and hypothetical valuation math do not forecast returns."
    },
    "sections": [
      {
        "heading": "Clue 1: What does hype do to prices?",
        "paragraphs": [
          "During the dot-com boom, even some companies that changed their names to sound internet-related saw their shares rise after the announcements. That doesn’t show that a name change created a better business. It shows how quickly the market’s expectations can change when a company is linked to the technology everyone is talking about.",
          "Source: Cooper, Dimitrov and Rau, “A Rose.Com by Any Other Name” (SSRN working paper)"
        ]
      },
      {
        "heading": "The story of Allbirds",
        "paragraphs": [
          "Allbirds’ shares jumped after the company announced an AI pivot and new financing in April 2026. The footwear company planned to move into AI computing infrastructure. This wasn’t just attaching AI to the end of a name. Allbirds had already agreed to sell its footwear assets and announced a convertible financing facility of up to $50 million for the new business.",
          "The reaction is striking, but a jump in the stock price doesn’t tell us how much more valuable the underlying business had become. Because the financing and proposed change in business were announced together, the price move alone can’t tell us whether AI hype contributed, or by how much. At first glance, it echoes the dot-com era, when simply being associated with the internet could attract enormous attention.",
          "Source: Allbirds’ April 2026 announcement filed with the SEC",
          "Source: Reuters’ report on Allbirds’ April 15, 2026 share-price move",
          "However, the Allbirds example should not be interpreted as evidence that AI itself is a fraudulent or purely speculative trend. Hype clearly exists, but the existence of hype alone does not determine whether an entire market is in a bubble."
        ]
      },
      {
        "heading": "Zapata and Zap.Com",
        "paragraphs": [
          "Zapata had a stake in Omega Protein, which produced fish oil and fish meal. During the dot-com boom it backed Zap.Com, an internet venture that intended to build a network of websites. Zap.Com reported no significant revenue for 2000 and ceased its internet operations that December. The parallel isn’t that both businesses were destined to end the same way. It’s that being associated with a new technology can draw attention long before we know whether the new business can deliver.",
          "Source: Zap.Com’s 2000 annual report",
          "Source: Zapata’s 2000 annual report on its holdings",
          "One informal but noticeable example of the enthusiasm surrounding AI can be seen among younger investors. In my own experience at school, when the stock market comes up in conversation, companies such as Nvidia are often more recognizable to students than broader indices like the S&P 500. This is only anecdotal evidence and should not be treated as a representation of teenagers as a whole, but it provides an interesting illustration of how prominent AI-related companies have become in popular investment culture.",
          "The next time a stock jumps after a big announcement, ask: what changed besides the story? Look for what happened to the assets, financing or actual operating plans. The price move alone can’t tell you which of those mattered most."
        ]
      },
      {
        "heading": "Clue 2: Can earnings live up to expectations?",
        "paragraphs": [
          "However, the differences are just as important. Some of today’s largest technology companies have substantial revenues, significant profits, and established customer bases. That makes them different from the most speculative companies of the dot-com era. In its October 2026 report, the IMF noted that core AI companies had been profitable so far, but also pointed to rising borrowing in the AI ecosystem. That does not make today’s market safe, but it does make a direct comparison to the dot-com bubble incomplete.",
          "Source: IMF, October 2026 Global Financial Stability Report",
          "Valuation may be the most important distinction. A company trading at an elevated valuation because investors expect extraordinary future growth is risky, but it is fundamentally different from a company with little or no revenue being valued primarily on the promise of the internet. Valuation is about what you’re paying relative to what the business earns or is expected to earn. Those expectations can be wrong in either direction. Take a fictional company. Its shares cost $30 and its expected earnings for next year are $10 per share. That’s a forward price-to-earnings ratio of 3×. If the forecast for that same year falls to $5 and the share price doesn’t move, the ratio rises to 6×. Same share price, but now you’re paying twice as much for each dollar of expected earnings.",
          "When you see a stock called cheap, ask: what happens to the valuation if the earnings forecast is too high? A low ratio can tell a very different story once you change the earnings assumption.",
          "None of this means a major market decline cannot happen. Markets do not need to be as irrational as they were in 2000 to fall substantially. Expectations can become too optimistic, economic growth can weaken, interest rates can remain elevated, corporate earnings can disappoint, or AI investment can produce lower returns than investors currently expect. Any of these outcomes could cause valuations to contract sharply.",
          "The dot-com crash shows how far prices can fall when expectations change. It doesn’t give us a target for what happens next. Nasdaq puts the Nasdaq-100’s decline from its March 2000 peak to its October 2002 low at over 80%. Those dates tell us what happened to that particular index over that period. They don’t tell us how much another index, a single stock, or anyone’s portfolio would fall if expectations about AI changed.",
          "Source: Nasdaq’s account of the Nasdaq-100 peak-to-trough decline"
        ]
      },
      {
        "heading": "So, are we in another bubble?",
        "paragraphs": [
          "The answer, based on the evidence presented, is not a simple yes or no. Both extremes are dangerous: assuming the market must crash because history appears to show a cycle, and assuming AI makes today’s market immune to a crash. The similarities deserve attention, but the differences deserve just as much.",
          "History provides warnings, not schedules.",
          "Try it on TradeHQ: In the Practice Arena, choose “Size Changes Everything” to see how position size affects the result when a fictional price moves.",
          "Educational commentary, not a recommendation to buy or sell any security."
        ]
      }
    ],
    "relatedLinks": [
      {
        "href": "/practice",
        "label": "Try it on TradeHQ: In the Practice Arena, choose “Size Changes Everything” to see how position size affects the result when a fictional price moves."
      }
    ]
  },
  {
    slug: "what-is-paper-trading",
    title: "What Is Paper Trading? Practice, Uses and Limitations",
    summary: "Paper trading uses virtual money to explore order placement, portfolio arithmetic and record-keeping. It avoids real-money trades, but cannot reproduce all live-market costs or risks.",
    metaDescription: "Learn how paper trading works with $100,000 in virtual cash on TradeHQ. Practice orders are simulated; real-market costs and outcomes can differ.",
    sourceCheck: { date: "2026-10-31", scope: "Limited source check: SEC Investor.gov order-type definitions and simulator practice-scope statements were compared with the public TradeHQ implementation. This does not verify every learning claim or constitute independent professional review." },
    readTime: "5 min read",
    sections: [
      {
        heading: "What changes after fees and a lower price?",
        paragraphs: [
          "At the assumed $22 exit in the example above, a 0.1% simulated buy fee on $100 is $0.10 and a 0.1% sell fee on $110 is $0.11. The hypothetical net gain is $9.79. Those selected inputs are not observed prices or a promise of execution.",
          "If the five units instead fell from $20 to $18, the gross result would be a $10 loss before fees. Compare both paths rather than treating a favourable worksheet outcome as evidence of trading skill. Real markets add spread, slippage, liquidity constraints and the emotions attached to real losses.",
          "TradeHQ starts new practice portfolios with $100,000 in virtual cash. Its catalogue contains 170 instrument examples, including legacy entries; not every entry represents a currently available real-market instrument. Practice orders and resulting positions appear in the simulator's records, subject to its stated guest and account-data limitations. This is not a brokerage execution record."
        ]
      },
      {
        heading: "What Beginners Can Practise",
        paragraphs: [
          "Paper trading gives you a controlled environment to make mistakes, test a process, and learn the mechanics before real money is involved. There is no universal number of practice weeks or months that guarantees better results. A more useful goal is to practise until you can follow the same written process consistently across a meaningful sample of simulated trades.",
          "A virtual exercise can compare day trading, swing trading and buy-and-hold under the same stated assumptions. Record hypothetical entries and exits and review gains and losses over a meaningful sample. TradeHQ executes market orders; stop and limit orders are explained conceptually rather than implemented as pending orders.",
          "Paper trading can also be used to practise risk management. You can test position sizing, predefined exit rules, diversification, and the discipline of writing a trading plan before placing an order. Any percentage risk limit should be treated as a practice parameter, not a universal rule."
        ]
      },
      {
        heading: "How to Get Started with Paper Trading on TradeHQ",
        paragraphs: [
          "Visit TradeHQ to start with $100,000 in virtual cash. Browse the asset catalogue, read the practice-data labels, place a simulated market order, and review the portfolio accounting. The practice snapshot is descriptive and need not reflect actual news or market execution.",
          "The mentor offers rule-based educational prompts about a practice portfolio. Use those prompts as questions for a journal, rather than personalized investment recommendations. Compare what was expected with what happened in the simulation and record where an assumption failed.",
          "A simulator can help document a process before testing it elsewhere, but virtual results do not establish readiness for real-money trading. Liquidity, transaction costs, gaps, taxes and behaviour under real losses can differ. Learning the mechanics is the purpose of this exercise."
        ]
      }
    ],
    relatedLinks: [
      { href: "/start", label: "Your first paper trading session" },
      { href: "/trade", label: "Start paper trading with $100,000 virtual cash" },
      { href: "/trade/aapl", label: "Practice trading Apple (AAPL)" },
      { href: "/trade/btc", label: "Practice trading Bitcoin (BTC)" },
      { href: "/learn/article/how-to-read-stock-charts", label: "Learn how to read stock charts" },
    ],
  },
  {
    slug: "how-to-read-stock-charts",
    title: "How to Read a Stock Chart: A Beginner's Guide",
    summary: "Learn to describe candlesticks, historical price movements and common indicator calculations without assuming that a recognizable pattern predicts returns.",
    metaDescription: "Learn chart-reading basics, including candles, volume, support and resistance, and why technical indicators cannot guarantee future prices.",
    sourceCheck: { date: "2026-10-31", scope: "Limited source check: OHLC candlestick descriptions and standard indicator terminology were compared with the linked chart-learning materials. Pattern forecasts and trading outcomes have not been independently validated." },
    readTime: "6 min read",
    sections: [
      {
        heading: "Understanding the Basics of Stock Charts",
        paragraphs: [
          "A stock chart is a visual representation of a security's price movement over time. The x-axis shows time (minutes, hours, days, or years) and the y-axis shows price. The most common chart types are line charts, bar charts, and candlestick charts. Candlesticks display four key observations: opening, high, low and closing prices.",
          "Each candlestick represents a specific time period. Many chart themes use green for a close above the open and red for a close below it. Colours and hollow-candle conventions vary; use the chart legend and the actual open and close values. The body of the candle shows the open-to-close range, while the thin lines above and below (called wicks or shadows) show the high and low.",
          "Candlestick names such as Doji, Hammer and Engulfing describe shapes in an observed price series. They do not prove that a reversal or continuation will occur. On TradeHQ, inspect whether the chart uses provider candles or generated practice candles before interpreting the displayed shape."
        ]
      },
      {
        heading: "Support, Resistance, and Trend Lines",
        paragraphs: [
          "Support and resistance describe areas where a price has previously paused or changed direction. They are approximate chart observations rather than floors or ceilings. A price may cross a marked level and keep moving, so compare both continuation and reversal scenarios in a journal.",
          "Trend lines connect selected price points, such as higher lows or lower highs. Their placement depends on the observation period and chosen points. A break changes that chart description; it does not establish that a new trend will continue.",
          "Volume counts shares, contracts or units traded during a stated period. A price move with high volume is an observation to investigate, not proof of reliability or institutional intent. Compare the source, interval and alternative explanations before making a simulated assumption."
        ]
      },
      {
        heading: "Key Technical Indicators for Beginners",
        paragraphs: [
          "Moving averages smooth a specified historical price series. A 50-period average crossing above a 200-period average is commonly called a golden cross; the reverse is a death cross. These lagging descriptions can change repeatedly and do not guarantee useful entry or exit timing.",
          "The Relative Strength Index (RSI) measures momentum on a scale of 0 to 100. Under common RSI settings, values above 70 are often labelled overbought and below 30 oversold. Those conventional labels are descriptions, not evidence that a reversal is imminent or certain. MACD (Moving Average Convergence Divergence) is another momentum indicator that shows the relationship between two moving averages.",
          "Practice reading charts on TradeHQ by opening any asset page — for example, NVIDIA (NVDA) or Ethereum (ETH). Identify the chosen candle shapes and levels, recording the source, time interval and calculation settings. Compare cases where a labelled pattern is followed by continuation as well as reversal; observations on generated practice charts cannot validate historical predictive accuracy."
        ]
      }
    ],
    relatedLinks: [
      { href: "/trade/nvda", label: "Practice reading NVIDIA (NVDA) charts" },
      { href: "/trade/eth", label: "Analyze Ethereum (ETH) price action" },
      { href: "/learn/article/trading-strategies-for-beginners", label: "5 trading strategies for beginners" },
      { href: "/learn/article/what-is-paper-trading", label: "What is paper trading?" },
    ],
  },
  {
    slug: "crypto-vs-stocks",
    title: "Crypto vs Stocks: Which Should You Practice Trading First?",
    summary: "Crypto and stocks differ in market structure, trading hours and price risk. Compare the same virtual exposure and observation window rather than assuming either is the right starting point.",
    metaDescription: "Crypto vs stocks — which should beginners practice first? Compare volatility, risk, and trading hours. Practice both free on TradeHQ.",
    sourceCheck: { date: "2026-10-31", scope: "Limited source check: listed-share versus crypto-asset exposure and variable regulatory protections were compared with SEC Investor.gov crypto-asset guidance. Market hours and issuer claims are descriptive, not investment recommendations." },
    readTime: "5 min read",
    sections: [
      {
        heading: "The Key Differences Between Crypto and Stocks",
        paragraphs: [
          "A listed company share represents an ownership interest rather than direct ownership of the issuer's underlying assets. U.S.-listed public companies such as Apple publish financial disclosures under applicable securities rules; some companies pay dividends, but payouts are not guaranteed. The NYSE core equity session normally runs on trading weekdays from 9:30 AM to 4:00 PM Eastern Time; holidays, shortened sessions and other trading sessions are separate.",
          "Cryptocurrency networks differ in governance, issuance and degree of decentralization. Many crypto trading venues operate around the clock, although maintenance, outages and provider restrictions can interrupt access. Prices can move outside stock-exchange sessions, including weekends and holidays; continuous market hours do not guarantee that a particular venue or order is available.",
          "Price variability depends on the asset, observation period and market conditions. A cryptocurrency and a company share can both have large gains or losses; a typical daily percentage is not a fixed risk classification. Compare percentage changes over the same sample rather than assume a permanent volatility ranking."
        ]
      },
      {
        heading: "Company Disclosures and Market Rules",
        paragraphs: [
          "Company reports provide information about revenue, expenses and business risks. Such information can inform an analysis without making a stock stable or its future return predictable. Any historical index return depends on the dates, reinvestment assumptions, inflation and costs used.",
          "Listed shares and cryptocurrencies can be subject to different disclosure, custody and market rules. These vary by jurisdiction and asset; regulation does not eliminate loss risk. Use dated company filings rather than assumptions about familiar brands when researching a historical price change.",
          "TradeHQ lets you study company examples using virtual cash. Treat a news explanation as a hypothesis and compare alternative outcomes. Generated simulator changes do not reproduce an earnings announcement or establish how the actual stock responded."
        ]
      },
      {
        heading: "What a Crypto Practice Example Teaches Differently",
        paragraphs: [
          "Many cryptocurrency trading venues operate throughout weekends, but availability can be interrupted by outages, maintenance or restrictions. Observed price movements can be rapid or slow depending on the asset and period, and continuous access does not make learning easier or safer. An asset's unit price also does not measure its risk or accessibility; position size and total exposure matter more than whether one token costs less than $1.",
          "The crypto ecosystem introduces you to concepts like blockchain technology, decentralized finance (DeFi), and tokenomics — knowledge that helps you distinguish a network's function from a token's market price. Understanding both worlds can help you ask more precise questions about the risks.",
          "A learning exercise can compare one company example with one cryptocurrency using the same hypothetical position value and observation period. Record differences in mechanics and uncertainty without treating either market as the required starting choice. Virtual results do not establish real-money suitability."
        ]
      }
    ],
    relatedLinks: [
      { href: "/trade/btc", label: "Practice trading Bitcoin (BTC)" },
      { href: "/trade/aapl", label: "Practice trading Apple (AAPL)" },
      { href: "/markets", label: "Explore the virtual instrument catalogue" },
      { href: "/learn/article/how-to-build-a-portfolio", label: "How to build a balanced portfolio" },
    ],
  },
  {
    slug: "trading-strategies-for-beginners",
    title: "5 Trading Strategy Hypotheses to Study with Virtual Cash",
    summary: "From buy-and-hold to momentum trading, compare five strategy hypotheses with virtual cash, explicit costs and adverse outcomes. The exercises do not demonstrate real-world suitability.",
    metaDescription: "Study five trading strategy hypotheses with $100K virtual cash on TradeHQ. Compare simulated gains, losses and limitations; no real money is traded.",
    sourceCheck: { date: "2026-10-31", scope: "Limited source check: the SEC Investor.gov definition of dollar-cost averaging was reviewed; buy-and-hold, swing, momentum and mean-reversion examples remain hypothetical hypotheses without performance verification." },
    readTime: "7 min read",
    sections: [
      {
        heading: "1. Buy and Hold (A Holding-Period Hypothesis)",
        paragraphs: [
          "Buy and hold means retaining an investment over a longer period instead of trading each short-term move. A business can lose value permanently, and patience does not guarantee recovery. In a simulation, define the observation period and compare a hold with alternative rules under the same assumptions.",
          "A virtual holding can be marked at several assumed later prices to compare a hold with a different hypothetical rule. Results depend on the window, costs, source quotes and omitted distributions. A lower price might be a lasting loss rather than a temporary dip.",
          "For an educational company comparison, record revenue, costs, debt and business assumptions before observing later results. The mentor provides rule-based practice prompts, not a forecast or a recommendation to commit capital. Distinguish information available at the time from hindsight."
        ]
      },
      {
        heading: "2. Swing Trading (Capturing Multi-Day Moves)",
        paragraphs: [
          "Swing trading involves holding positions for several days to weeks, aiming to capture medium-term price moves. Holding overnight introduces gaps and news exposure. A written example can compare review schedules, but a holding period does not establish suitability for a particular person or guarantee that less monitoring is sufficient.",
          "A swing-trading hypothesis may refer to support, resistance or a chosen chart pattern. Those descriptions do not identify an asset that is certainly about to move. Record an entry assumption and hypothetical exit, then compare alternative outcomes and the effect of gaps or costs.",
          "Compare virtual swing-trading examples with a simple hold over the same period. Record entry, exit and sample size in a journal. TradeHQ implements market orders; a stop or target recorded in the journal does not automatically execute. A short sample cannot establish a dependable edge."
        ]
      },
      {
        heading: "3. Momentum Trading, 4. Mean Reversion, and 5. Dollar-Cost Averaging",
        paragraphs: [
          "Momentum methods use past price changes to define a rule for studying continuation. A trend may reverse after entry. Compare a precisely specified hypothetical rule with a simple baseline rather than treat a moving average or RSI reading as confirmation of the next move.",
          "Mean-reversion methods test whether deviations from a specified average tend to narrow in a chosen sample. A price may remain far from its average or continue moving away. Define the sample, exit assumption and costs before interpreting any simulated result.",
          "Dollar-cost averaging means contributing a fixed amount at regular intervals. It changes purchase timing and units acquired, but it does not guarantee a lower average cost or remove loss risk. For a hypothetical comparison, use the same fictional price path and start with $120 in virtual cash in each example. The lump-sum example makes one purchase with all $120 on the first date. The staged example makes two $60 purchases one week apart, starting on that same first date. Track units held and include any unspent cash when valuing both examples on the same observation dates. For this worksheet, ignore fees and interest in both examples.",
          "Compare the five methods as educational hypotheses with a common starting balance, period and cost assumptions. Record failed assumptions as carefully as favourable outcomes. Neither a comfortable routine nor several successful practice weeks proves that a method will work with real money."
        ]
      }
    ],
    relatedLinks: [
      { href: "/trade", label: "Start testing strategies with $100K virtual cash" },
      { href: "/trade/tsla", label: "Tesla virtual instrument example" },
      { href: "/trade/sol", label: "Solana virtual instrument example" },
      { href: "/learn/article/how-to-read-stock-charts", label: "How to read stock charts" },
    ],
  },
  {
    slug: "stock-market-index-etfs",
    title: "What Is a Stock Market Index and How Do ETFs Work?",
    summary: "Compare different stock-index methodologies and learn how index-tracking ETFs provide specified exposure rather than ownership of an entire market.",
    metaDescription: "What are stock market indexes and ETFs? Learn about the S&P 500, Nasdaq, and Dow Jones. Practice trading SPY, QQQ on TradeHQ — free simulator.",
    sourceCheck: { date: "2026-10-31", scope: "Limited source check: ETF ownership, fund-diversification limitations and the distinction between an index and a fund were compared with SEC Investor.gov fund guidance. Named index methodology and current holdings require dated issuer documents." },
    readTime: "5 min read",
    sections: [
      {
        heading: "What Is a Stock Market Index?",
        paragraphs: [
          "A stock index summarizes a selected set of securities using published rules. The S&P 500 measures a large-company segment using float-adjusted market-capitalization weighting, the Nasdaq Composite covers eligible Nasdaq-listed common-type securities, and the Dow Jones Industrial Average is a price-weighted index of 30 companies. The Nasdaq-100 is a distinct index covering a selected group of large non-financial Nasdaq-listed companies. These have different constituents and weighting methods; consult dated index methodology documents for current details.",
          "An index is a calculation rather than a security purchased directly. Some exchange-traded funds seek to track named indexes using a specified portfolio and method. Fees, replication choices and distributions can cause a fund's return to differ from a reported index.",
          "When a report states that 'the market' rose, identify its index, interval, currency and dividend treatment. A price index, total-return index and tracking ETF are distinct observations."
        ]
      },
      {
        heading: "How ETFs Work",
        paragraphs: [
          "An ETF has shares that trade on an exchange and pursues an objective specified in its prospectus. Examples include SPY (S&P 500), QQQ (Nasdaq-100) and DIA (Dow Jones Industrial Average). An ETF shareholder owns shares of that fund rather than separately registered shares in every underlying company. Holdings, fees and returns may differ from those of its reference index.",
          "An ETF provides the exposure specified by its objective and holdings. Diversification, concentration, leverage, annual expenses and trading costs vary by fund; low cost or broad diversification is not guaranteed. Read the current fund documents before interpreting a historical comparison.",
          "Compare ETF examples with an individual company using the same period and position value in the simulator. Examine holdings and concentration rather than treating any fund as a universally appropriate beginner investment. Several funds can hold overlapping securities."
        ]
      },
      {
        heading: "Building a Portfolio with ETFs",
        paragraphs: [
          "As a hypothetical accounting exercise, compare a 60% SPY, 20% QQQ and 20% cash allocation with another allocation that also totals 100%. These are arbitrary practice settings, not a suggested beginner portfolio. Overlapping holdings can create concentration even when several instruments are used.",
          "Sector, regional and thematic ETFs offer differing exposure, but the name alone does not establish diversification, concentration or risk. Compare dated holdings, weights, fees and tracking objectives.",
          "For a virtual portfolio comparison, hold constant the initial notional value and observation period for an ETF and a single-company example. Record overlapping holdings and missing distributions or execution costs. This study does not establish that the virtual allocation is truly diversified or that a real strategy would perform similarly."
        ]
      }
    ],
    relatedLinks: [
      { href: "/trade/spy", label: "Practice trading the S&P 500 ETF (SPY)" },
      { href: "/trade/qqq", label: "Trade the Nasdaq 100 ETF (QQQ)" },
      { href: "/learn/article/how-to-build-a-portfolio", label: "How to build a balanced portfolio" },
      { href: "/learn/article/crypto-vs-stocks", label: "Crypto vs stocks comparison" },
    ],
  },
  {
    slug: "how-to-build-a-portfolio",
    title: "How to Build a Balanced Virtual Portfolio from Scratch",
    summary: "Learn the fundamentals of portfolio construction — asset allocation, diversification, and rebalancing — using your $100,000 TradeHQ virtual cash.",
    metaDescription: "Learn how to build a diversified portfolio from scratch. Practice asset allocation with $100K virtual cash on TradeHQ — free stock simulator.",
    sourceCheck: { date: "2026-10-31", scope: "Limited source and arithmetic check: SEC Investor.gov diversification guidance and the hypothetical 25% × 30% × $100,000 = $7,500 sector-loss example were checked. No asset allocation or rebalancing schedule is recommended." },
    readTime: "6 min read",
    sections: [
      {
        heading: "The Foundation: Asset Allocation",
        paragraphs: [
          "Asset allocation divides a portfolio across selected asset classes or holdings. Its effect depends on exposures, correlations and the period examined. Allocation does not guarantee diversification or performance; document the assumptions rather than rank it as universally more important than every other decision.",
          "For a virtual accounting example, choose percentages that total 100%, such as 60% in a stock-index example, 30% cash and 10% another practice asset. These numbers illustrate weighting only. Compare another normalized allocation and identify overlapping holdings and concentration.",
          "Real-money allocation depends on circumstances including objectives, time horizon, liabilities and ability to bear loss. Age alone cannot determine a suitable stock/bond split. A simulator can compare hypothetical exposures, but it cannot discover a person's true risk tolerance or certify an investment allocation."
        ]
      },
      {
        heading: "Diversification: Don't Put All Eggs in One Basket",
        paragraphs: [
          "Diversification distributes selected exposures but cannot prevent several holdings declining together. For arithmetic practice, if a sector is 25% of a $100,000 virtual portfolio and falls 30% while everything else stays unchanged, that sector contributes a $7,500 loss before costs. Actual results depend on overlapping holdings and how other prices change.",
          "Compare exposures by issuer, sector, geography, currency and economic sensitivity. More tickers do not necessarily mean less concentration when holdings overlap. An index fund provides a specified basket, not every type of protection.",
          "Compare a concentrated virtual portfolio with one spread across different practice exposures. Keep total starting value and observation period equal and record each contribution to gains and losses. A commodity or ETF is not an assured hedge; correlations and fund holdings can change."
        ]
      },
      {
        heading: "Rebalancing and Ongoing Management",
        paragraphs: [
          "Portfolio weights can drift as holdings change in value. In a hypothetical portfolio with no cash flows, a 50% crypto gain and a 10% stock gain increase crypto's relative weight. This changes sensitivity to crypto; the calculation alone does not determine the portfolio's overall risk. Rebalancing adjusts toward selected target weights through purchases, sales or new contributions where available. Targets are study assumptions, and fees, taxes and subsequent price changes affect the comparison. Rebalancing does not guarantee smaller losses or higher returns.",
          "Rebalancing adjusts holdings toward selected target weights, subject to fills, rounding and costs. Timing and thresholds are choices to compare, not universal quarterly or five-percent rules. Rebalancing can add costs and can reduce returns in a continuing trend, so record turnover and compare against a portfolio left unchanged.",
          "For an educational rebalancing worksheet, set hypothetical weights, recalculate them after invented price changes and quantify the effect of virtual transaction fees. Compare the adjusted portfolio with one left unchanged. No allocation, monthly schedule or calculated benefit should be treated as a recommendation for a real account."
        ]
      }
    ],
    relatedLinks: [
      { href: "/portfolio", label: "View and manage your virtual portfolio" },
      { href: "/trade/spy", label: "Study the SPY virtual example" },
      { href: "/trade/btc", label: "Study the Bitcoin virtual example" },
      { href: "/learn/article/stock-market-index-etfs", label: "Understanding ETFs and indexes" },
    ],
  },
  {
    slug: "risk-management-in-trading",
    title: "Risk Management for Paper Trading: Risk Budgets and Exits",
    summary: "Study position sizing, conceptual exits and risk-budget arithmetic. TradeHQ supports manual market orders; percentage rules such as 1% or 2% are worksheet assumptions.",
    metaDescription: "Learn risk-management concepts including position sizing, stop-loss orders, reward-to-risk assumptions, and example percentage risk limits using TradeHQ practice tools.",
    sourceCheck: { date: "2026-10-31", scope: "Limited calculation and source check: 0.4×2−0.6×1=0.2, 0.25×3−0.75×1=0, and 192×(5+0.10+0.095)=997.44 were recalculated. SEC order guidance supports the limitations of stop orders. No strategy performance or suitability claim was verified." },
    readTime: "6 min read",
    sections: [
      {
        heading: "Measuring Risk Alongside Trade Outcomes",
        paragraphs: [
          "Risk management describes how exposure and losses are measured or limited under a chosen process. Profitability also depends on realized gains, losses, frequency and costs. For example, a 40% win rate with fixed 2R gains and 1R losses has gross expectancy 0.4×2−0.6×1=0.2R per trade before costs; it is hypothetical arithmetic.",
          "Exposure rules and intended exits can be compared in a hypothetical worksheet, but they do not guarantee survival through a loss sequence or establish that a profitable edge exists. Gaps, costs and correlated holdings can create losses beyond a chosen assumption.",
          "On TradeHQ, you can practise risk-management ideas with $100,000 in virtual cash. Experiment with different position sizes, exit rules, and reward-to-risk assumptions, then review how each choice changes drawdown and variability over a larger sample of trades. The aim is to build a repeatable process, not to discover a guaranteed formula."
        ]
      },
      {
        heading: "Position Sizing With a Predefined Risk Limit",
        paragraphs: [
          "Position sizing determines how much of your portfolio you expose to a single trade. Percentage-based limits such as 1% or 2% are common educational examples, but they are not universal prescriptions. On a $100,000 practice account, a 1% risk budget would be $1,000 and a 2% budget would be $2,000.",
          "For a hypothetical $100,000 account, a chosen 1% worksheet loss budget is $1,000. An entry at $100 and an assumed exit at $95 create a $5 price loss per share before costs. Dividing $1,000 by $5 gives 200 shares and a $20,000 entry notional, but that excludes fees. TradeHQ's 0.1% buy and sell fees add $20 at entry and $19 at that exit, making the total loss $1,039. To include those fees in the same assumed $1,000 budget, divide by $5 + $0.10 + $0.095 = $5.195 per share: rounding down to 192 whole shares gives a $997.44 loss at exactly $95. This remains a worksheet assumption, not a guaranteed maximum loss: a gap or different fill can exceed it, and TradeHQ does not execute an automatic stop.",
          "In a fixed-loss hypothetical model, smaller fractional losses reduce the cumulative decline relative to larger losses. Actual outcomes can exceed assumptions, particularly where fills, fees or simultaneous exposures differ. Use the simulator to compare several fixed-risk assumptions and record the resulting drawdowns rather than treating any single percentage as a magic number."
        ]
      },
      {
        heading: "Stop-Losses and Risk-Reward Ratios",
        paragraphs: [
          "A stop order uses a trigger price, while its eventual fill depends on the order type and market conditions. Gaps or limited liquidity can produce a worse fill than the planned price. A journal exit assumption is useful for arithmetic but does not establish an exact maximum loss.",
          "Reward-to-risk compares an assumed gain with an assumed loss. With fixed realized 3R wins and 1R losses, a 25% win rate gives 0.25×3−0.75×1=0R gross expectancy before costs. A planned target need not be achieved, and fees can make even that break-even example negative.",
          "Compare position sizes and hypothetical exit rules in a practice journal, using the same observation period and stated cost assumptions. TradeHQ executes market orders and does not place automatic stop orders. Review drawdown, realized gains and losses, sample size and assumptions without treating any ratio as a guarantee."
        ]
      }
    ],
    relatedLinks: [
      { href: "/trade", label: "Practice risk management with $100K virtual cash" },
      { href: "/learn/article/trading-strategies-for-beginners", label: "5 beginner trading strategies" },
      { href: "/trade/btc", label: "Practice position sizing on Bitcoin (BTC)" },
      { href: "/learn/article/how-to-read-stock-charts", label: "How to read stock charts" },
    ],
  },
  {
    slug: "market-orders-vs-limit-orders",
    title: "Market Orders vs Limit Orders: Price Control and Execution Uncertainty",
    summary: "Compare market and limit order mechanics, fill uncertainty and the situations each order type is designed for. TradeHQ only simulates market orders.",
    metaDescription: "Compare market and limit orders, price uncertainty, slippage and unfilled orders. TradeHQ simulates market orders only; limit orders are explained conceptually.",
    sourceCheck: { date: "2026-10-31", scope: "Limited source check: market, limit and stop order definitions and execution/price uncertainty were compared with the SEC Investor.gov Types of Orders page. Hypothetical BTC prices are illustrative, not a verified market quotation." },
    readTime: "5 min read",
    sections: [
      {
        heading: "What Is a Market Order?",
        paragraphs: [
          "A market order seeks execution at available prices rather than specifying a limit price. Execution and the final price depend on available liquidity, trading halts and other conditions. The displayed quote is not a guaranteed fill, particularly when prices move quickly.",
          "Market orders prioritize seeking execution over a specified price limit. That trade-off can involve substantial uncertainty in the eventual fill. Compare hypothetical outcomes under different liquidity and gap assumptions rather than prescribe one order type for every urgent situation.",
          "Slippage is the difference between an expected price and the actual fill. Its size varies with order size, liquidity and timing; it is not always pennies in a named asset. TradeHQ uses simplified practice market fills and does not reproduce every exchange execution condition."
        ]
      },
      {
        heading: "What Is a Limit Order?",
        paragraphs: [
          "A limit order specifies the highest acceptable price for a buy or the lowest acceptable price for a sale; an execution may occur at a better price. A buy limit order executes only at your specified price or lower; a sell limit order executes only at your specified price or higher. Unlike market orders, limit orders give you price control but don't guarantee execution.",
          "In a hypothetical example, suppose Bitcoin is quoted at $68,000 while a buy limit is set at $65,000. If the market reaches that level, the order becomes eligible to fill, subject to available liquidity and order priority. A limit instruction can also be cancelled or expire before the quoted price reaches its boundary; its lifetime depends on the specified conditions.",
          "Limit orders can be useful when price control matters more than immediate execution. They are commonly used for planned entries and exits, but the trade-off is that the order may not fill at all, or may fill only partially, if there is not enough matching liquidity."
        ]
      },
      {
        heading: "When to Use Each Order Type",
        paragraphs: [
          "A market order and a limit order make different trade-offs between seeking execution and controlling price. For a learning exercise, compare possible fills during a liquid session, a wide spread and a price gap. Neither urgency nor a familiar ticker guarantees a small execution cost.",
          "A limit order specifies a maximum buy price or minimum sell price. Price control does not guarantee any fill or a full fill, even when a chart touches the level. Compare an unfilled order with a partial fill and a completed fill in a written hypothetical example.",
          "TradeHQ currently executes market orders only. Study limit-order mechanics conceptually with a written example; there is no pending limit-order feature to test on SOL or another asset. Simulator fills cannot establish which order type gives better actual execution."
        ]
      }
    ],
    relatedLinks: [
      { href: "/trade/nvda", label: "Practice a simulated market order on NVIDIA (NVDA)" },
      { href: "/trade/sol", label: "Practice market orders on Solana (SOL)" },
      { href: "/learn/article/risk-management-in-trading", label: "Risk management guide" },
      { href: "/wiki/limit-order-vs-market-order", label: "Glossary: Limit vs Market Order" },
    ],
  },
  {
    slug: "technical-indicators-rsi-macd-moving-averages",
    sourceCheck: { date: "2026-10-18", scope: "RSI, MACD and moving-average definitions compared with the linked Fidelity guides; no predictive-performance or professional review claimed." },
    title: "Technical Indicators Explained: RSI, MACD and Moving Averages",
    summary: "RSI, MACD and moving averages describe selected price observations. Learn their calculations, conventional interpretations and limits, then compare hypothetical examples without treating a signal as a trade recommendation.",
    metaDescription: "Understand RSI, MACD and moving-average calculations, how crossovers describe past prices, and why those observations cannot guarantee future returns.",
    readTime: "7 min read",
    sections: [
      {
        heading: "Moving Averages: The Foundation of Trend Analysis",
        paragraphs: [
          "Moving averages smooth a selected price series rather than establish a hidden or future trend. Two commonly used calculations are the simple moving average (SMA), which weights observations in its window equally, and the exponential moving average (EMA), which gives greater weight to recent observations.",
          "Hypothetical three-period SMA: for closing prices of 98, 100 and 102, add them and divide by three: (98 + 100 + 102) / 3 = 100. An EMA weights recent observations more heavily and generally gives a different result.",
          "A 50-period average crossing above a 200-period average is called a golden cross; the reverse is a death cross. The period might mean days or another chart interval. These lagging observations describe the selected series and do not establish that a rally or decline will follow.",
          "Shorter averages such as a 9-period or 21-period EMA react differently from longer averages. A price above an average describes its position relative to that calculation, not a guaranteed trend. TradeHQ chart controls include moving-average and volume overlays; indicator examples should match the actual chart features."
        ]
      },
      {
        heading: "RSI: Measuring Momentum and Overbought/Oversold Conditions",
        paragraphs: [
          "Standard RSI, introduced by J. Welles Wilder, expresses the relationship between smoothed gains and losses on a 0–100 scale. Fourteen periods is a common default; the conventional thresholds are descriptive labels rather than evidence of misvaluation or future direction.",
          "To calculate RSI from already-smoothed inputs, divide average gain by the magnitude of average loss to get relative strength (RS), then compute 100 − 100 / (1 + RS). If average gain is 1.5 and average loss magnitude is 0.5, RS is 3 and RSI is 75. These are invented inputs, not TradeHQ’s RSI-style practice value.",
          "Readings above 70 or below 30 are conventional RSI descriptions rather than instructions to sell or buy. An extreme reading can persist. Divergence means price and oscillator observations differ; it does not prove a reversal or make one signal universally most reliable.",
          "Compare hypothetical RSI settings and record what each describes before looking at later prices. A pullback to 40–50 or a bounce to 50–60 is not a universal entry rule. TradeHQ's simplified RSI-style practice value should not be mistaken for a standard RSI calculation on historical provider closes."
        ]
      },
      {
        heading: "MACD: Combining Trend and Momentum Signals",
        paragraphs: [
          "The Moving Average Convergence Divergence (MACD) is a versatile indicator that shows the relationship between two exponential moving averages — typically the 12-period and 26-period EMAs. The MACD line is the difference between these two EMAs, and the signal line is a 9-period EMA of the MACD line. The histogram shows the gap between them.",
          "Suppose the 12-period EMA is 104 and the 26-period EMA is 100. The MACD line is 104 − 100 = 4. If the already-calculated signal line is 2.5, the histogram is 4 − 2.5 = 1.5. That positive value describes this example; it does not predict a price move.",
          "A positive histogram means the MACD line is above its signal line; a negative histogram means it is below. Those relationships are often called bullish and bearish respectively, but describe the selected calculations rather than the next price move. Crossovers can reverse in both trending and sideways samples; performance depends on the rules, period, costs and comparison used.",
          "Combining indicators creates another hypothesis to evaluate, rather than guaranteeing the best results. Define each calculation, interval and decision rule, then compare against a simple baseline with the same costs and sample. TradeHQ does not provide a MACD chart overlay; journal examples are conceptual."
        ]
      }
    ],
    relatedLinks: [
      { href: "https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/RSI", label: "Fidelity — RSI definition and limitations" },
      { href: "https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/macd", label: "Fidelity — MACD calculation" },
      { href: "https://www.fidelity.com/learning-center/trading-investing/technical-analysis/technical-indicator-guide/sma", label: "Fidelity — simple moving average" },
      { href: "/trade/eth", label: "Ethereum practice workspace — indicator examples are conceptual" },
      { href: "/trade/nvda", label: "NVDA practice workspace — indicator examples are conceptual" },
      { href: "/wiki/macd", label: "Glossary: MACD explained" },
      { href: "/wiki/rsi-divergence", label: "Glossary: RSI Divergence" },
    ],
  },
];
