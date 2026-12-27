/** Disposable compatibility fixture, not an owner approval or real publication. */
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {buildMarketDocument} from '../supabase/functions/_shared/marketExplained';
import {bitcoinMarketDocument} from '../supabase/functions/_shared/marketExplainedBitcoin';
assert.equal(process.argv.length,3,'Pass one new fixture output file.');
const jobs=buildMarketDocument({topic:'empsit',current:4.6,previous:4.2,period:'2026-10',releasedOn:'2026-11-06',checkedOn:'2026-11-07',archiveUrl:'https://www.bls.gov/news.release/archives/empsit_11062026.htm'});
const ppi=buildMarketDocument({topic:'ppi',current:99.9,previous:100,period:'2026-11',releasedOn:'2026-12-15',checkedOn:'2026-12-16',archiveUrl:'https://www.bls.gov/news.release/archives/ppi_12152026.htm',ppiSplit:{headline:-.1,goods:-1.4,services:.5}});
assert.ok(jobs&&ppi);
const rows=[{document:jobs,week_of:'2026-11-02',published_at:'2026-11-08T12:00:00Z'},{document:ppi,week_of:'2026-12-14',published_at:'2026-12-16T12:00:00Z'},{document:bitcoinMarketDocument,week_of:'2026-12-21',published_at:'2026-12-22T12:00:00Z'}].map(r=>({...r,slug:r.document.slug,reviewed_by:'Isolated test fixture — not a publication'}));
writeFileSync(resolve(process.argv[2]),JSON.stringify(rows),{flag:'wx'});
console.log('Prepared three isolated compatibility fixtures; no live data or approval.');
