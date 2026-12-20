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
b79a1a`); `ETFs/spy.us.txt` (SHA-256 `c678bccc09a3ee667e591d97e95498f2ac185c98408702cae738ba3320ebdeec`). Their copies under `Data/` matched byte for byte.
- The publisher declares CC0 and identifies adjustment for dividends and splits. This verifies the published licence and the matching files, not a separate warranty of vendor-specific data rights or validation of split/dividend factors. Do not describe it as exchange-certified prices or reconstruct raw fills from it.