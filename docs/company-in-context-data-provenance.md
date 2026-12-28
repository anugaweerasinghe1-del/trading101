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
- Archive members: `Stocks/jnj.us.txt` and `ETFs/spy.us.txt`. The prototype retains the original adjusted-close precision on their 683 common market dates, rebased to 100 in the interface. The publisher declares CC0 and describes adjustment for dividends and splits. This is not independent validation of the adjustment factors or a warranty of vendor-specific rights. Do not present the values as exchange-certified prices or reconstruct raw fills from them.

## Fundamentals and timing
- [SEC EDGAR filing index](https://www.sec.gov/Archives/edgar/data/200406/000020040615000004/0000200406-15-000004-index.htm): the FY2014 Form 10-K was filed on 2015-02-24 after EDGAR accepted it the previous evening, before the fictional first decision on 2015-03-02.
- [Filed financial statements](https://www.sec.gov/Archives/edgar/data/200406/000020040615000004/ex13-form10xk20141228.htm): FY2012–FY2014 revenue, net income attributable to Johnson & Johnson and diluted earnings per share; amounts are USD millions except per-share figures.
- The opening company snapshot uses this one filing throughout. Later checkpoints show the next selected date's price index and, only after the release date, a masked account of the [March 19, 2015 acquisition announcement](https://www.investor.jnj.com/investor-news/news-details/2015/Janssen-Acquires-XO1-Limited-03-19-2015/default.aspx). The company name and exact link are disclosed only in the debrief; the story does not assert that the announcement caused a price move. The historical series is bundled, so masking is a classroom device, not a technical secrecy guarantee.

## Classroom accounting and benchmark
- Exit converts the position to fictional cash at the displayed checkpoint index. That is a classroom marking convention, not a historical fill an investor could obtain after observing that close.
- The equal-starting-allocation SPY comparison holds to the selected horizon and uses the same adjusted-history basis. It is descriptive, not an alpha estimate. No dividends are added separately; no verified unadjusted prices or P/E figures are supplied.
