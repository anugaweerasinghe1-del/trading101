/**
 * Evidence-led Bitcoin landing-page metadata shared by static prerender and
 * hydrated React. Keep one source of truth; search appearance is monitored
 * in Search Console rather than claiming rank improvements from a rewrite.
 */
export const BITCOIN_SIMULATOR_SEO = {
  title: "Bitcoin Simulator — Free $100K Virtual Practice | TradeHQ",
  description: "Free Bitcoin simulator: practise BTC orders with $100K virtual cash. Explore fees, portfolios and simulated charts. No signup or real money.",
  h1: "Bitcoin Trading Simulator — Free Virtual Practice",
} as const;

// Shared, hypothetical learning example for the browser and prerendered HTML.
export const BITCOIN_DRAWDOWN_LESSON = {
  heading: "Bitcoin price drops: a virtual-money practice example",
  paragraphs: [
    "Suppose a fictional Bitcoin price falls from $50,000 to $40,000. A virtual holding of 0.02 BTC falls in value from $1,000 to $800: a $200 loss, or 20%, before fees.",
    "A return from $40,000 to $50,000 requires a 25% rise, not 20%. Percentage losses and recoveries have different starting values.",
    "Use the Bitcoin simulator to inspect quantity, practice price, fees and portfolio value. The figures above are invented for learning, not live quotes or a prediction. You can complete the calculation without placing any order.",
  ],
  links: [
    { href: "/wiki/drawdown", label: "Understand drawdown and recovery" },
    { href: "/wiki/paper-trading", label: "Learn how paper trading works" },
    { href: "/start", label: "Follow the free beginner journey" },
  ],
} as const;
