/** Exact metadata for approved SEO/GEO routes; other routes retain their fallbacks. */
export interface RouteMetadataOverride {
  title: string; description: string; h1?: string; answer?: string; example?: string;
  links?: { href: string; label: string }[];
}
const overrides: Readonly<Partial<Record<string, RouteMetadataOverride>>> = {
  "/courses/options-trading-fundamentals/what-is-an-option": {
    "title": "What Is an Option Contract? Calls and Puts | TradeHQ",
    "description": "Learn call and put contract rights. A fictional $3 premium costs $300 for one standard 100-share U.S. equity option, before fees; compare expiration payoffs.",
    "h1": "What Is an Option Contract? Calls and Puts",
    "answer": "A call gives its buyer a right to buy; a put gives a right to sell at the strike under the contract terms. For one standard unadjusted 100-share U.S. equity option, a fictional $3 per-share premium costs $300 before fees. Contract size, exercise style and settlement terms can differ; the writer takes the corresponding obligation."
},
  "/wiki/dark-pool": {
    "title": "Dark Pool Meaning: Quotes and Trade Reporting | TradeHQ",
    "description": "See how a fictional $20 bid and $20.04 ask give a $20.02 midpoint. Separate undisplayed orders from reported U.S. stock trades and avoid inferring intent.",
    "h1": "Dark Pool Meaning: Quotes and Trade Reporting",
    "answer": "A dark pool is a venue that generally does not display its resting orders in public pre-trade quotes. Undisplayed orders and unreported trades are different concepts. For U.S. listed stocks, FINRA explains that ATS trades, including dark-pool executions, are reported through a Trade Reporting Facility and published on the consolidated tape. Other markets and instruments can follow different rules.",
    "example": "In an original fictional U.S.-stock example, the public bid is $20 and ask $20.04: their midpoint is ($20 + $20.04) ÷ 2 = $20.02. Separately stipulate a completed 1,000-share dark-pool trade at $20.02: notional value is $20,020 before costs. Choosing that price as an input does not establish an available fill or identify either participant’s motive."
},
  "/strategy/scalping": {
    "title": "Scalping Strategy: Worked Example After Fees | TradeHQ",
    "description": "Study a fictional one-BTC plan: a $90 gross gain becomes a $100.33 net loss under the worksheet’s 0.1% per-side fee model. Compare costs and manual exits.",
    "h1": "Scalping Strategy: Worked Example After Fees",
    "answer": "Scalping describes attempts to capture small price changes over short intervals; no fixed interval defines the concept. This educational plan compares fictional entry, exit and cost assumptions, not automated signals or a proven profitable system. In the one-BTC worksheet below, buying at $95,120 and selling at $95,210 gives a $90 gross gain before costs.",
    "example": "Under the worksheet’s stated 0.1% fee on each transaction, the entry fee is $95.12 and the exit fee is $95.21. Total fees are $190.33, so $90 − $190.33 = −$100.33 net. The fee-only break-even exit is about $95,310.43 before additional costs. These prices and fills are assumptions; TradeHQ supports manual spot market orders and does not reproduce exchange queues or resting stop orders."
},
  "/wiki/ichimoku-cloud": {
    "title": "Ichimoku Cloud Calculation: Worked Example | TradeHQ",
    "description": "Calculate fictional 9/26/52-period ranges: Conversion $106, Base $105, Span A $105.50 and Span B $105. See why plotting ahead does not supply future prices.",
    "h1": "Ichimoku Cloud Calculation: Worked Example",
    "answer": "Ichimoku combines historical-price components with different lookbacks and plotting offsets. Under the common 9/26/52-period convention, Conversion = (9-period high + low) ÷ 2 and Base = (26-period high + low) ÷ 2. Supplied fictional ranges of $102–$110 and $90–$120 give a $106 Conversion Line and a $105 Base Line. These are range midpoints, not averages of closing prices.",
    "example": "Leading Span A = ($106 + $105) ÷ 2 = $105.50. With a supplied 52-period range of $80–$130, Leading Span B = ($130 + $80) ÷ 2 = $105. The convention plots both spans 26 periods ahead and the current close 26 periods back. These offsets move historical inputs on the chart; they do not supply future prices or establish signal performance."
},
  "/wiki/flash-crash": {
    "title": "Flash Crash Meaning: Drop and Rebound Example | TradeHQ",
    "description": "Use a fictional $100 → $80 → $95 path: a 20% drop, 18.75% rebound and a 5% remaining decline. Separate a plotted recovery from actual order fills.",
    "h1": "Flash Crash Meaning: Drop and Rebound Example",
    "answer": "A flash crash describes a very rapid price decline, sometimes followed by a partial or full rebound. In this fictional three-minute sketch, supplied observations are $100 at minute 0, $80 at minute 1 and $95 at minute 3. The initial fall is ($100 − $80) ÷ $100 = 20%. These observations are not a complete record of trades, quotes or liquidity.",
    "example": "The rebound from $80 to $95 is $15 ÷ $80 = 18.75%, yet $95 remains 5% below the $100 starting point. The percentages use different bases, so they do not cancel. A plotted rebound does not establish an available fill, identify the cause or guarantee that a later decline will recover. All prices and times here are invented teaching inputs."
},
  "/wiki/risk-reward-ratio": {
    "title": "Risk-Reward Ratio: What 3R Means in Trading | TradeHQ",
    "description": "Define 1R from a fictional $100 entry and $98 planned exit. A $106 target is 3R; a supplied $97 exit is −1.5R. Planned ratios do not guarantee fills.",
    "h1": "Risk-Reward Ratio: What 3R Means in Trading",
    "answer": "The risk-reward ratio compares a planned loss with a planned gain. In this fictional worksheet, entry is $100, planned loss exit is $98 and target is $106. Define 1R as the initial planned risk per unit: $100 − $98 = $2. The target gain is $6 per unit, or 3R, so risk:reward is $2:$6 = 1:3.",
    "example": "For a separate supplied outcome, suppose the actual exit is $97 rather than the planned $98. The loss is $3 per unit: ($97 − $100) ÷ $2 = −1.5R. A planned 1R exit does not cap the realized loss. Here 3R means three times the defined initial risk, not a 3% account return or a guaranteed profit."
},
  "/wiki/pump-and-dump": {
    "title": "Pump and Dump Meaning: Fictional Stock Example | TradeHQ",
    "description": "Understand pump-and-dump stock promotion with a fictional $2 purchase and $0.50 mark. Calculate a 75% loss and separate price movement from evidence of fraud.",
    "h1": "Pump and Dump Meaning: Fictional Stock Example",
    "answer": "A pump-and-dump scheme uses false or misleading promotion to inflate a price while promoters seek to sell holdings they own. The SEC explanation focuses on stocks. In the fictional case below, misleading promotion and the promoter’s sale are supplied story assumptions; a rising and falling price alone would not establish them.",
    "example": "Fictional stock marks: $1 → $2 → $0.50. A buyer who pays $2 for each of 100 shares spends $200. At the supplied $0.50 mark, those shares are worth $50: $50 − $200 = −$150, a 75% unrealized loss before costs. These are invented teaching inputs, not a real stock, a forecast, evidence against anyone or a guaranteed available exit price."
},
  "/wiki/leverage-trading": {
    "title": "How Leverage Trading Works: 10× Loss Example | TradeHQ",
    "description": "A fictional $1,000 equity account with $10,000 linear exposure loses $200 on a 2% price fall. Compare that 20% equity loss with an unleveraged case.",
    "h1": "How Leverage Trading Works: 10× Loss Example",
    "answer": "Leverage compares exposure with the equity or collateral supporting it. In this fictional linear example, $10,000 of long exposure divided by $1,000 of total account equity gives 10× initial leverage. A 2% adverse price move loses $200 before costs: $200 ÷ $1,000 = 20% of initial equity, leaving $800 in the simplified model.",
    "example": "With the same $1,000 starting equity but only $1,000 of unleveraged exposure, a 2% fall instead loses $20, or 2% of initial equity. In the 10× case, holding quantity fixed makes the marked exposure $9,800; $9,800 ÷ $800 = 12.25× remaining equity. This accounting comparison assumes no intervention and does not say a real venue would allow the position to remain open."
},
  "/wiki/market-maker": {
    "title": "What Is a Market Maker? Bid and Ask Example | TradeHQ",
    "description": "Read fictional $10 bid and $10.02 ask quotes. Compare a conditional $2 gross spread on 100 shares with a separate $20 unrealized inventory loss before costs.",
    "h1": "What Is a Market Maker? Bid and Ask Example",
    "answer": "A market maker quotes a bid price at which it is prepared to buy and an ask at which it is prepared to sell, under the relevant market’s rules. In this fictional dealer quote, bid = $10 and ask = $10.02, so the quoted spread is $0.02 per share. A quote alone is not an executed trade or guaranteed profit.",
    "example": "If both fictional 100-share fills occur at those prices, cash paid is $1,000 and cash received is $1,002: a $2 gross difference before costs. In a separate case with only the purchase completed, a supplied $9.80 mark values the 100-share inventory at $980, a $20 unrealized loss. The two cases are alternatives, not a forecast or a promise of liquidity."
  },
  "/wiki/elliott-wave-theory": {
    "title": "Elliott Wave Theory: Five Waves and a Worked Example | TradeHQ",
    "description": "Read a fictional five-wave advance and A–B–C correction. Check wave lengths and a failed count without treating labels as a forecast or measured success rate.",
    "h1": "Elliott Wave Theory: Five Waves and a Worked Example",
    "answer": "Elliott wave theory is a chart-reading framework that labels selected price movements as motive and corrective waves. Its introductory outline combines a five-wave move in the larger trend with a correction often drawn as A–B–C. Within a rising five-wave outline, moves 1, 3 and 5 rise while 2 and 4 pull back. Counts depend on chosen turning points and scale; not every correction has only three simple moves.",
    "example": "Fictional outline: $100 → $110 → $104 → $120 → $114 → $126. Label the five moves 1–5; upward legs 1, 3 and 5 span $10, $16 and $12. An invented continuation $118 → $123 → $112 can be labelled A–B–C for this exercise. Those labels describe supplied points, not a prediction that another rally will follow."
  },
  "/wiki/vwap": {
    "title": "VWAP Formula: Volume-Weighted Average Price Example | TradeHQ",
    "description": "Calculate VWAP from fictional trades: 10 units at $100 and 30 at $104 give $103. See how another trade and a different starting point change the average.",
    "h1": "VWAP Formula: Volume-Weighted Average Price Example",
    "answer": "VWAP stands for volume-weighted average price. For a stated sample, add each trade’s price × quantity, then divide by the total quantity. With fictional trades of 10 units at $100 and 30 at $104, VWAP = ($100 × 10 + $104 × 30) ÷ (10 + 30) = $4,120 ÷ 40 = $103.",
    "example": "The unweighted average of the two prices is $102, so it answers a different question. Add a third fictional trade of 60 units at $102 in the same window: cumulative VWAP becomes ($4,120 + $6,120) ÷ 100 = $102.40. Starting a new sample at that third trade instead gives $102. A chosen window changes the calculation, not the future price."
  },
  "/wiki/head-and-shoulders": {
    "title": "Head and Shoulders Pattern: Neckline and Example | TradeHQ",
    "description": "Identify the three peaks and neckline in a fictional head and shoulders pattern. Calculate a $37 projection and see why a neckline break can fail.",
    "h1": "Head and Shoulders Pattern: Neckline and Example",
    "answer": "A head and shoulders pattern describes three peaks after an upward price trend: a higher middle peak between two lower shoulders. Its neckline joins the intervening lows. A move below that line completes the conventional top-pattern description; it does not confirm a future decline.",
    "example": "Fictional observations: $40 → $45 → $50 → $46 → $55 → $46 → $51 → $45. The peaks are $50, $55 and $51, and the two $46 lows give a flat neckline. Head-to-neckline height = $55 − $46 = $9; the conventional projection is $46 − $9 = $37. A later move to $52 would instead recover above the neckline and right shoulder. These are invented possibilities, not market data, a forecast or instructions to trade."
  },
  "/wiki/dollar-cost-averaging": {
    title: "Dollar-Cost Averaging: Chart and Worked Example | TradeHQ",
    description: "See a fictional DCA chart for two $100 purchases at $10 and $5. Calculate 30 units, about $6.67 average cost and a $50 loss before fees.",
    h1: "Dollar-Cost Averaging: Chart and Worked Example",
    links: [{ href: "#dca-example", label: "Jump to the fictional chart and table" }],
    answer: "Dollar-cost averaging means investing equal amounts at regular intervals regardless of price. In this fictional fee-free example, $100 at $10 buys 10 units and $100 at $5 buys 20. The 30 units cost $200 in total: $200 ÷ 30 ≈ $6.67 per unit.",
    example: "At the second price of $5, the 30 units are worth $150, a $50 loss against $200 contributed. The chart and table below compare unit price with cumulative average unit cost. A lower average cost does not mean a gain or guarantee a future profit.",
  },
  "/wiki/fomo": {
    title: "FOMO in Trading: Meaning and Worked Example | TradeHQ",
    description: "Learn what FOMO means in trading. Use a fictional message and a $20–$25–$20 price path to separate observed prices from claims about profits and future gains.",
    h1: "FOMO in Trading: Meaning and Worked Example",
    answer: "FOMO means fear of missing out. In trading discussions it can describe concern about missing apparent gains or pressure to copy a publicly shared trade. In this fictional example, a message claims everyone is profiting and urges a purchase before the price doubles. That claim is not verified by a supplied price rise from $20 to $25.",
    example: "The rise from $20 to $25 is 25%. An assumed purchase at $25 and sale at $20 instead loses 20% before costs. These invented observations do not establish other people's returns, anyone's emotional state or the next price move.",
  },
  "/wiki/short-squeeze": {
    title: "What Is a Short Squeeze? Worked Example | TradeHQ",
    description: "See how buying to close short positions can add demand. Calculate an invented $80 loss and learn why short interest and days to cover cannot time a squeeze.",
    h1: "What Is a Short Squeeze? Worked Example",
    answer: "A short squeeze can develop when rising prices or borrowing pressure lead short sellers to buy shares to close positions, adding demand that can intensify the rise. In an invented example, 10 borrowed shares sold at $20 and bought back at $28 lose 10 × ($28 − $20) = $80 before costs.",
    example: "That arithmetic illustrates a short sale, not proof that a squeeze occurred. Short interest is a periodic snapshot of outstanding short positions; days to cover compares it with average daily share volume. Neither sets a universal trigger or a deadline for a squeeze.",
  },
  "/wiki/day-trading": {
    title: "What Is Day Trading? Costs and a Worked Example | TradeHQ",
    description: "Learn what day trading means and calculate a fictional $10 gross gain that becomes a $2 net loss after costs. See why an intended same-day exit can fail.",
    h1: "What Is Day Trading? Costs and a Worked Example",
    answer: "Day trading means opening and closing a position within the same trading day. In a fictional example, buying 100 shares at $20 and selling them that day at $20.10 produces a $10 gross gain: 100 × ($20.10 − $20). With $12 of modeled round-trip costs, the net result is a $2 loss.",
    example: "Under those fixed assumptions, covering $12 of costs requires a $0.12 gain per share: a $20.12 sale price breaks even before taxes. Actual costs and fills vary. A plan to close by day-end does not guarantee an exit during a halt, outage or liquidity shortage.",
  },
  "/wiki/candlestick-patterns": {
    title: "Candlestick Patterns: Body and Wick Examples | TradeHQ",
    description: "Read candlestick bodies and wicks with an invented OHLC example. Calculate their sizes, compare two candle bodies and separate a shape from a forecast.",
    h1: "Candlestick Patterns: Body and Wick Examples",
    answer: "Candlestick patterns describe shapes formed from opening, high, low and closing prices over a stated interval. For an invented candle with open $100, high $106, low $98 and close $104, the body runs from $100 to $104. Its size is $104 − $100 = $4.",
    example: "The upper wick is $106 − $104 = $2; the lower wick is $100 − $98 = $2. The full high-to-low range is $8. A close above the open describes this candle, not the next price move. Chart colours vary, so read the prices and legend.",
  },
  "/wiki/fair-value-gap": {
    title: "What Is a Fair Value Gap? Three-Candle Example | TradeHQ",
    description: "Identify a fair value gap with invented three-candle ranges: a $100 high and $102 low leave a $2 interval. Compare overlapping wicks and the limits of the label.",
    h1: "What Is a Fair Value Gap? Three-Candle Example",
    answer: "A fair value gap (FVG) labels a three-candle sequence whose first and third full price ranges do not overlap. In an invented upward example, the first candle's high is $100 and the third candle's low is $102. The marked interval is $100–$102, with a width of $102 − $100 = $2.",
    example: "Compare the full high-to-low ranges, including wicks, rather than just the candle bodies. The middle candle can span the marked interval. This chart label does not establish that no trades occurred there, that orders remain unfilled, or that price will return.",
  },
  "/wiki/fibonacci-retracement": {
    title: "Fibonacci Retracement Levels: Worked Example | TradeHQ",
    description: "Calculate 38.2%, 50% and 61.8% retracement levels from an invented $80–$120 move. See why a marked level does not predict a reversal.",
    h1: "Fibonacci Retracement Levels: A Worked Example",
    answer: "Fibonacci retracement marks conventional percentages of a chosen price swing. For a rise from $80 to $120, the swing is $40: a 61.8% retracement is $120 − (0.618 × $40) = $95.28. This is a fictional arithmetic example, not market data or a reversal forecast.",
    example: "Using the same anchors, 38.2% gives $104.72 and 50% gives $100. The 50% line is a midpoint convention, not a Fibonacci ratio. Changing the anchors changes the levels; price can cross every line.",
  },
  "/wiki/rsi-divergence": {
    title: "RSI Divergence: Bullish and Bearish Examples | TradeHQ",
    description: "Learn to spot bullish and bearish RSI divergence with a worked example, and see why it does not reliably predict a reversal.",
  },
  "/compare/tesla-vs-nvidia": {
    title: "Tesla vs NVIDIA Stock: Business and Risk | TradeHQ",
    description: "Compare Tesla’s automotive and energy businesses with NVIDIA’s computing business. Use company filings to compare demand risks and margins.",
  },
  "/how-to-trade/nvda": {
    title: "NVIDIA (NVDA) Stock: Virtual Trading Guide | TradeHQ",
    description: "Practise reading NVDA quote and chart labels, calculating a virtual position and spotting overlap with an ETF. No real-money trades.",
  },
  "/leaderboard": {
    "title": "Paper Trading Leaderboard: Virtual Portfolios | TradeHQ",
    "description": "See how opted-in public accounts qualify for simulated portfolio rankings, what the board measures, and how to begin your own practice session.",
    "h1": "Paper Trading Leaderboard: Virtual Portfolios",
    "answer": "Only accounts that opt into public visibility appear here. Rankings compare eligible simulated portfolios after a server-recorded practice trade; they are not audited investment performance. You can start practising privately before deciding whether to make an account public.",
    "links": [
      {
        "href": "/start",
        "label": "Start a paper trading session"
      }
    ]
  },
  "/courses": {
    "title": "Free Trading Courses With Practice Quizzes | TradeHQ",
    "description": "Explore options, futures, macro and trading behaviour through free lessons, cited sources and practice quizzes. Choose a course and check its prerequisites.",
    "h1": "Free Trading Courses With Practice Quizzes",
    "answer": "Explore Options Trading Fundamentals, Futures & Derivatives, Macro Reading for Traders, and Trading Decisions and Behaviour. Start by checking a track’s prerequisites, then work through its lessons and practice quizzes. Completion badges record participation, not accreditation or evidence of trading skill.",
    "links": [
      {
        "href": "/courses/options-trading-fundamentals",
        "label": "Explore Options Trading Fundamentals"
      }
    ]
  },
  "/learn/article/what-is-paper-trading": {
    "example": "Hypothetical example: five units bought at $20 cost $100 before fees. At an assumed $22 each, their value is $110: a $10 gross gain before fees. These are worksheet inputs, not live quotes.",
    "title": "What Is Paper Trading? A Worked Example | TradeHQ",
    "description": "See how paper trading uses virtual money, calculate a five-unit example, and learn which real-market costs and risks a simulation cannot reproduce.",
    "h1": "What Is Paper Trading? A Worked Example",
    "answer": "Paper trading means practising orders and portfolio calculations with virtual money. The resulting gains and losses are fictional: a simulation does not reproduce every real-market cost, execution constraint or reaction to losing money.",
    "links": [
      {
        "href": "/start",
        "label": "Start your first paper trading session"
      }
    ]
  },
  "/how-to-trade/eth": {
    "title": "Ethereum (ETH) Trading Guide: Virtual Practice | TradeHQ",
    "description": "Read an ETH/USD quote, calculate two hypothetical ETH plus a 0.1% virtual fee, and distinguish paper orders from gas charges and staking.",
    "h1": "Ethereum (ETH) Trading Guide: Virtual Practice",
    "answer": "An ETH/USD quote states the dollar price of one ether. Check its source and timestamp before multiplying by a hypothetical quantity; the quote and chart can have different source labels. The worksheet below separates position value, the simulated order fee and cash required. No ETH is transferred or staked.",
    "links": [
      {
        "href": "/trade/eth",
        "label": "Open the separate ETH simulator"
      }
    ]
  },
  "/about": {
    "title": "About TradeHQ: Who Built It and How It Works | TradeHQ",
    "description": "Meet creator Anuga Weerasinghe and learn how TradeHQ uses virtual practice, worked examples and stated editorial limits for financial education.",
    "h1": "About TradeHQ: Who Built It and How It Works",
    "answer": "Anuga Weerasinghe created TradeHQ for learning through virtual trading and worked examples. It is an educational simulator, not a brokerage or financial adviser. Its source checks and AI-assisted editorial process do not amount to independent professional review or proof that practice results predict real returns.",
    "links": [
      {
        "href": "/about#editorial-approach",
        "label": "Read the editorial approach"
      },
      {
        "href": "/start",
        "label": "Start your first practice session"
      }
    ]
  },
  "/how-to-trade/sol": {
    "title": "Solana (SOL) Trading Guide: Virtual Practice | TradeHQ",
    "description": "Read a SOL/USD quote and work through a 40-SOL hypothetical position, virtual fees and two price paths. Separate trading costs from network fees.",
    "h1": "Solana (SOL) Trading Guide: Virtual Practice",
    "answer": "A SOL/USD quote is a dollar price per SOL token, not the fee for sending a Solana network transaction. Check the price source, observation time and chart labels. The worksheet below calculates a hypothetical position and virtual trading fee; TradeHQ does not send tokens, pay network fees or stake SOL.",
    "links": [
      {
        "href": "/trade/sol",
        "label": "Open the separate SOL simulator"
      }
    ]
  },
  "/daily": {
    "title": "Daily Trading Challenge: Practise One Decision | TradeHQ",
    "description": "Choose a fictional trading response, then read its explanation. Try a 10-question case study from 50 reviewed cases; progress stays in your browser.",
    "h1": "Daily Trading Challenge: Practise One Decision",
    "answer": "Choose a response to a fictional trading scenario, then read the explanation of its assumptions and alternatives. An optional case study has 10 linked questions from 50 reviewed cases. The quick scenario rotates with your browser’s local calendar day; answers stay in this browser, and no choice guarantees a market outcome.",
    "links": [
      {
        "href": "/daily#daily-scenario",
        "label": "Try today’s fictional scenario"
      }
    ]
  },
  "/start": {
    "title": "Start Paper Trading: Your First Practice Session | TradeHQ",
    "description": "Read an order-and-fee example, try an optional virtual order, then review its cash movement and holding. Guest progress is stored in this browser.",
    "h1": "Start Paper Trading: Your First Practice Session",
    "answer": "First, read the quote-and-fee lesson. Next, choose whether to place a virtual order. Then review its cash movement, simulated fee and holding in Portfolio. Guests can start without an account; their practice records and place in this journey are stored in this browser.",
    "links": [
      {
        "href": "/start#first-practice-lesson",
        "label": "Begin with the quote-and-fee lesson"
      }
    ]
  },
  "/wiki/fud": {
    "title": "What Does FUD Mean in Trading? Example | TradeHQ",
    "description": "FUD means fear, uncertainty and doubt. Test a fictional alarming headline against a dated source, and see why the label cannot prove a report false.",
    "h1": "What Does FUD Mean in Trading? Example",
    "answer": "FUD means fear, uncertainty and doubt. Calling a report FUD does not prove it false or establish the author’s motive. For a fictional unsourced headline such as “Project Cedar has lost its reserves,” look for a dated original disclosure and evidence that supports or contradicts the claim.",
    "links": [
      {
        "href": "/wiki/fud#worked-exercise",
        "label": "Work through the evidence check"
      }
    ]
  },
  "/learn": {
    "title": "Learn Paper Trading: Guides, Courses and Glossary | TradeHQ",
    "description": "Choose a beginner guide for explanations, a course for sequenced lessons and quizzes, or the glossary for a specific trading term.",
    "h1": "Learn Paper Trading: Guides, Courses and Glossary",
    "answer": "Choose a beginner guide if you want an explanation and worked example, a course if you want sequenced lessons and practice quizzes, or the glossary if you need a specific term. These learning paths use educational examples. Choose Start for the separate guided first-practice session.",
    "links": [
      {
        "href": "/learn/article/what-is-paper-trading",
        "label": "Read a beginner guide"
      },
      {
        "href": "/courses",
        "label": "Take a course"
      },
      {
        "href": "/wiki",
        "label": "Look up a term"
      }
    ]
  },
  "/strategy/macd-strategy": {
    "title": "MACD Strategy: Crossovers and False Signals | TradeHQ",
    "description": "Understand a MACD signal-line crossover, examine a fictional failed signal, and distinguish a historical calculation from a reliable price prediction.",
    "h1": "MACD Strategy: Crossovers and False Signals",
    "answer": "A MACD crossover occurs when the MACD line moves from one side of its signal line to the other. It can fail: in a fictional example, an upward crossover at a price of $100 is followed by a fall to $95. The crossing describes historical inputs, not a guaranteed direction or profitable rule.",
    "links": [
      {
        "href": "/wiki/macd-histogram",
        "label": "Understand the MACD histogram"
      }
    ]
  },
  "/strategy/rsi-strategy": {
    "title": "RSI Strategy: What 30 and 70 Really Mean | TradeHQ",
    "description": "Learn what standard RSI thresholds describe, test a hypothetical continuing trend, and distinguish historical RSI from TradeHQ’s RSI-style display.",
    "h1": "RSI Strategy: What 30 and 70 Really Mean",
    "answer": "Standard RSI readings below 30 or above 70 describe recent gains and losses; they are not automatic entry or exit rules. In a hypothetical trend, RSI can stay above 70 while price rises from $100 to $110. TradeHQ’s RSI-style display is not a standard historical RSI calculation.",
    "links": [
      {
        "href": "/wiki/rsi-divergence",
        "label": "Study bullish and bearish RSI divergence"
      }
    ]
  },
  "/trade/qqq": {
    "title": "QQQ Paper Trading Simulator: Free Virtual Practice | TradeHQ",
    "description": "Practise QQQ position sizing and virtual order accounting with $100,000 virtual cash. Check quote and chart labels; no real ETF shares are purchased.",
    "h1": "QQQ Paper Trading Simulator: Free Virtual Practice",
    "answer": "Practise QQQ position sizing and virtual market orders with $100,000 in virtual cash; guest practice needs no signup. Check the quote and chart source labels before using either price. For a hypothetical five shares at $400, position value is $2,000 and a 0.1% simulated buy fee is $2. The assumed $400 is not a live quote.",
    "links": [
      {
        "href": "/trade/qqq#qqq-practice-entry",
        "label": "Start QQQ order practice"
      },
      {
        "href": "/learn/article/stock-market-index-etfs",
        "label": "Read the index ETF guide"
      },
      {
        "href": "https://www.invesco.com/qqq-etf/en/about.html",
        "label": "Invesco QQQ: benchmark and fund details"
      }
    ]
  },
  "/wiki/bollinger-band-squeeze": {
    "title": "What Is a Bollinger Band Squeeze? Worked Example | TradeHQ",
    "description": "See a hypothetical Bollinger Band squeeze from $98–$102 to $99–$101: 50% narrower bands. Learn why this cannot predict the next move’s size, direction or timing.",
    "h1": "What Is a Bollinger Band Squeeze? Worked Example",
    "answer": "A Bollinger Band squeeze means the upper and lower bands narrow relative to a chosen comparison period, reflecting lower measured volatility. In an original hypothetical illustration, keep the center at $100 and the same 20-period, two-standard-deviation settings: bands narrow from $98–$102 to $99–$101. Absolute width falls from $4 to $2, or 50% narrower. These are invented band values, not real market data. This contraction cannot tell you the size, direction or timing of the next price move.",
    "links": [
      {
        "href": "/wiki/bollinger-band-squeeze#worked-exercise",
        "label": "Compare both possible price paths"
      }
    ]
  },
  "/wiki/liquidation-cascade": {
    "title": "What Is a Liquidation Cascade? Worked Example | TradeHQ",
    "description": "Follow a fictional feedback loop from price pressure to forced position closures. Venue rules vary, and TradeHQ does not simulate leveraged liquidation.",
    "h1": "What Is a Liquidation Cascade? Worked Example",
    "answer": "A liquidation cascade is a feedback loop in which forced position closures add price pressure that can trigger further closures. For a fictional long-position sequence, a price decline prompts forced selling, that selling pushes prices lower, and more positions close; the sequence can stop if liquidity absorbs the selling. TradeHQ does not simulate leveraged liquidations.",
    "links": [
      {
        "href": "/wiki/liquidation-cascade#worked-exercise",
        "label": "Follow the fictional feedback sequence"
      }
    ]
  }
};
export function getRouteMetadataOverride(path: string): RouteMetadataOverride | undefined {
  return overrides[path];
}
