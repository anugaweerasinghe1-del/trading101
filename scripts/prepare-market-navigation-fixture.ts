import {mkdirSync,writeFileSync} from 'node:fs';
import {renderMarketPage} from '../src/lib/marketExplainedHtml';
import {bitcoinMarketDocument as document} from '../supabase/functions/_shared/marketExplainedBitcoin';
const rows=[{slug:document.slug,week_of:'2026-12-28',document,reviewed_by:'Isolated fixture reviewer',published_at:'2026-12-28T08:00:00Z'}];
mkdirSync('.build',{recursive:true});
writeFileSync('.build/market-nav-hub.html',renderMarketPage(rows)!);
writeFileSync('.build/market-nav-article.html',renderMarketPage(rows,document.slug)!);
