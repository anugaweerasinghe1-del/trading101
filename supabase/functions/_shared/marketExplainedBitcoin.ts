/** The exact copy the owner reviews. Preserve this version once any edition uses it. */
export const bitcoinMarketDocument = {
  version: 2 as const,
  eventKey: "bitcoin:exchange-price-and-index",
  slug: "why-bitcoin-prices-differ-across-exchanges",
  topic: "bitcoin" as const,
  title: "Why do Bitcoin prices differ across exchanges?",
  description: "Learn why Bitcoin exchanges show different prices, how a large sell order moves a local market, and how a real-time index handles an unusual quote.",
  checkedOn: "2026-12-21",
  sections: [
    {
      heading: "Each exchange has its own buyers and sellers",
      paragraphs: [
        "Bitcoin prices differ because each exchange matches its own buyers and sellers. What you see may be the last trade on one exchange, a live quote, or an index that combines data from several exchanges. So a sharp drop on one chart can be a real local trade, a feed error, or part of a wider sell-off. The chart alone cannot tell you which.",
        "A bid is a price someone is willing to buy at. An ask is a price someone is willing to sell at. The gap between the best bid and best ask is the spread. The order book lists those prices and the quantities available at each. Two exchanges can display the same last trade price but have very different amounts available near that price.",
        "Start by checking the trading pair and timestamp. BTC/USD is quoted in U.S. dollars, while BTC/USDT is quoted in units of a stablecoin. If a unit of USDT is worth $0.99, a quote of 60,000 USDT is about $59,400 at that conversion rate, before fees. A different quote currency can explain part of a gap before you look at what traded.",
      ],
    },
    {
      heading: "What happens when someone sells Bitcoin?",
      paragraphs: [
        "Consider two fictional exchanges where the last trade was $60,000. A seller sends a 1 BTC market order to Exchange A, which matches it against the highest available bids first. The same hypothetical order on Exchange B would find 1 BTC of bids at $59,990. The table uses invented prices and quantities and excludes fees.",
        "On Exchange A the three fills total $59,068. The last fill was $58,500, so a chart based on completed trades can show $58,500 even though the average execution price for the whole order was $59,068. On Exchange B the order would fill at $59,990. Fewer bids close to the last price made the same sell order move further on A. That difference in execution is a result of market depth.",
      ],
      example: {
        caption: "Hypothetical bids used to fill a 1 BTC sell order",
        columns: ["Exchange", "Bid per BTC", "BTC filled", "Proceeds before fees"],
        rows: [
          ["A", "$59,990", "0.20", "$11,998"],
          ["A", "$59,400", "0.30", "$17,820"],
          ["A", "$58,500", "0.50", "$29,250"],
          ["B", "$59,990", "1.00", "$59,990"],
        ],
      },
    },
    {
      heading: "How a real-time Bitcoin index handles an odd price",
      paragraphs: [
        "The CME CF Bitcoin Real Time Index (BRTI) uses buy and sell orders from eligible BTC/USD exchanges. Each exchange’s latest completed trade is a separate piece of information. A bad trade print on a chart has no direct route into this order-book index. A genuine sale can still affect the index if it changes the bids and asks.",
        "The administrator screens for malformed or one-sided books and flags books whose midpoint is unusually far from the median exchange midpoint. A midpoint is halfway between the best bid and best ask. The published methodology specifies how far a book can deviate before it is excluded and how close it must come back before it can rejoin. After screening, the calculation combines eligible books and weights midpoints at different order sizes. The median is one part of the screening process.",
        "Suppose the midpoints at three fictional exchanges are $60,000, $59,980 and $57,000. The middle reading is $59,980, leaving the third exchange about 4.97% below it. That tells you how unusual that book is relative to the others. Whether it is excluded depends on the index rules, and the gap alone cannot prove the quote was an error. If most exchanges slide together, the median moves with them, and a benchmark can reflect the broader decline.",
      ],
    },
    {
      heading: "How to read a sudden drop on a chart",
      paragraphs: [
        "Check whether the chart shows an exchange’s last trade or a multi-exchange index. Compare the same trading pair and time on another venue. If the first exchange confirms a trade at the low and other venues stay near their earlier prices, a local drop is plausible. If the exchange reports a feed problem or the chart provider corrects its data, that supports a data error. If comparable prices fall across several venues, a broader move is plausible. None of those observations by itself identifies the cause.",
        "When people say Bitcoin fell because of a headline, separate the observation from the explanation. Prices and trades can show when and where the decline happened. Establishing what triggered the selling takes additional evidence, and even a well-documented explanation does not tell you where Bitcoin will trade next.",
      ],
    },
  ],
  faq: [
    {
      question: "Is there one official Bitcoin price?",
      answer: "Each venue has its own trades and quotes. A benchmark defines which venues it uses and how it combines their data. A daily reference rate can use completed trades over a time window, and a real-time index can use live bids and asks. Both can be correctly calculated and show different values.",
    },
    {
      question: "Why did an order fill at a different price from the chart?",
      answer: "A last trade tells you where someone else traded. A market order uses the orders available when it arrives, potentially filling at several prices. Your average fill depends on the quantities at each level, and fees can change the final amount you pay or receive.",
    },
    {
      question: "Does an unusual Bitcoin price always mean the feed is wrong?",
      answer: "A real trade can happen far from other venues when nearby bids or asks are thin. Check the venue’s completed trades, the chart provider’s source and whether other venues moved at the same time. A benchmark’s screening flag is a rule-based decision about its inputs.",
    },
  ],
  sources: [
    { label: "Coinbase Markets Trading Rules — order matching, market orders and execution", url: "https://www.coinbase.com/legal/trading_rules" },
    { label: "CF Benchmarks — Bitcoin Real Time Index and eligible markets", url: "https://www.cfbenchmarks.com/data/indices/brti" },
    { label: "CF Benchmarks — real-time index methodology, sections 4 and 5", url: "https://docs.cfbenchmarks.com/CME%20CF%20Real%20Time%20Indices%20Methodology.pdf" },
    { label: "CME Group — differences between real-time indices and daily reference rates", url: "https://www.cmegroup.com/articles/faqs/cme-cf-cryptocurrency-benchmarks-faq.html" },
  ],
  related: { label: "Explore the Bitcoin simulator with virtual funds", path: "/trade/btc" },
};
