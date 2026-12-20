# Company in Context — prototype data provenance

## Case
The learner sees a masked alias, "Northstar Health". The underlying issuer is revealed only in the debrief: Johnson & Johnson (NYSE: JNJ; CIK 0000200406).

## Price data
- Original publisher: Boris Marjanovic, "Huge Stock Market Dataset", Kaggle.
- Original dataset licence: CC0: Public Domain (Kaggle dataset page).
- Dataset page: https://www.kaggle.com/datasets/borismarjanovic/price-volume-data-for-all-us-stocks-etfs
- Coverage in original dataset: through 2017-11-10; observations are adjusted for splits and dividends.
- This prototype contains only the JNJ and SPY adjusted-close observations from 2015-03-02 through 2017-11-10 (683 dates).
- Extraction cross-check: https://github.com/citrusquant/citrusquant/blob/main/site/scripts/fetch-sample-data.mjs documents the Kaggle CC0 source, the SEC point-in-time EPS method and the SPY benchmark member. TradeHQ uses its own engine; no source code from that repository is copied.
- The sample data file was extracted from https://github.com/citrusquant/citrusquant/blob/main/site/public/data/sample.json; the original market-data licence remains the Kaggle CC0 licence, not the repository's software licence.

## Fundamentals
The 2014 J&J annual report / SEC 10-K was filed on 2015-02-23. Its consolidated statements report:
- FY2012: sales $67,224m; net earnings attributable to J&J $10,853m; diluted EPS $3.86.
- FY2013: sales $71,312m; net earnings attributable to J&J $13,831m; diluted EPS $4.81.
- FY2014: sales $74,331m; net earnings attributable to J&J $16,323m; diluted EPS $5.70.
Source: https://www.sec.gov/Archives/edgar/data/200406/000020040615000004/ex13-form10xk20141228.htm
Filing index: https://www.sec.gov/Archives/edgar/data/200406/000020040615000004/
Business description and segments are from the same 2014 filing.

## Point-in-time rules
The case begins on 2015-03-02, after the 2014 annual filing became public on 2015-02-23. Only FY2012–FY2014 data appears in the opening information. Later financial filings are not surfaced during the decision path. Daily P/E observations are calculated by the source generator as adjusted close divided by the latest annual diluted EPS reported in a 10-K filed on or before that observation date.

## Calculation rules
- Company adjusted-price return = ending adjusted close / starting adjusted close - 1.
- SPY benchmark adjusted-price return = ending SPY adjusted close / starting SPY adjusted close - 1.
- Relative return = company cumulative adjusted-price return minus SPY cumulative adjusted-price return, expressed in percentage points. This is not alpha or risk-adjusted performance.
- The data is already dividend/split-adjusted. It is described as adjusted-price return; do not add dividends again.
- No transaction costs, taxes, spread, slippage or financing are simulated.
- P/E is indicative and uses dividend-adjusted close; that adjustment can bias P/E slightly downward. The UI discloses this limitation.
- Available horizons are one month, one year, two years and the full available window (2y 8m). Three-year and five-year horizons are not available and are not extrapolated.

## Limits
- Historical data ends 2017-11-10.
- SPY is a benchmark ETF proxy, not a risk-free rate or a perfect sector benchmark.
- No beta, volatility-adjusted alpha, or causal conclusion is calculated.
- The selected company is a survivor in this sample. It cannot teach away survivorship bias; the UI states this.
- The anonymised profile is a teaching device, not a guarantee of anonymity: business descriptions can make an issuer guessable.
