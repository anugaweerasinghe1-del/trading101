import { validatePublications } from "../../src/lib/marketExplainedHtml";
const SUPABASE_URL="https://cbdktpjgczhthflspqjb.supabase.co";
const PUBLIC_KEY="sb_publishable_lmCNfCn4tsB1tD604M49Xw_n4zum_Nr";
export async function readMarketPublications(fetcher:typeof fetch=fetch){
 // Only the public, human-approved projection is readable; never query private drafts.
 const response=await fetcher(SUPABASE_URL+"/rest/v1/market_explained_publications?select=slug,week_of,document,reviewed_by,published_at&order=week_of.desc&limit=1000",{headers:{apikey:PUBLIC_KEY},signal:AbortSignal.timeout(12000),redirect:"manual"});
 // Manual redirects work with the existing compatibility date and fail closed.
 if(!response.ok)throw Error("Public store unavailable");
 const body=await response.json();
 return validatePublications(body);
}
