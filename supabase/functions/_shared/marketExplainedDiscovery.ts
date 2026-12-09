import { TOPICS, SERIES, releaseFromHtml, evidenceFromApi, buildMarketDocument, validMarketDocument } from "./marketExplained.ts";

export async function discover(now:Date,excludeKeys:Set<string>,excludeTopics:Set<string>, officialText:(url:string,init?:RequestInit)=>Promise<string>){
 // Fixed official release routes and archive indexes. No untrusted URLs or publisher text passed into generation.
 const results=await Promise.allSettled(TOPICS.filter(t=>!excludeTopics.has(t)).map(async topic=>{
  const [html,archive]=await Promise.all([
   officialText("https://www.bls.gov/news.release/"+topic+".nr0.htm"),
   officialText("https://www.bls.gov/bls/news-release/"+topic+".htm")
  ]);
  return releaseFromHtml(topic,html,archive,now);
 }));
 const releases=results.flatMap(r=>r.status==="fulfilled"&&r.value?[r.value]:[]).filter(r=>!excludeKeys.has(r.topic+":"+r.period));
 const unavailable=results.filter(r=>r.status==="rejected").length;
 if(!releases.length)return {document:null,status:unavailable?"failed":"skipped",detail:unavailable?"No eligible verified release; "+unavailable+" source pair(s) unavailable.":"No fresh, non-repeated release with a verified permanent archive."};
 const year=now.getUTCFullYear();
 const raw=JSON.parse(await officialText("https://api.bls.gov/publicAPI/v1/timeseries/data/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({seriesid:releases.map(r=>SERIES[r.topic].id),startyear:String(year-2),endyear:String(year)})}));
 const evidence=releases.map(r=>evidenceFromApi(r,raw,now));
 const lagging=evidence.filter(e=>!e).length;
 // A published CPI release can lack a historical comparison (e.g. October 2025).
 // That is an evidence gap, not proof of a small change; never interpolate it.
 const missingComparison=evidence.filter(e=>e?.topic==="cpi"&&(!Number.isFinite(e.yearAgo)||!Number.isFinite(e.previousYearAgo)||!e.yearAgo||!e.previousYearAgo)).length;
 const documents=evidence.flatMap(e=>{const doc=e&&buildMarketDocument(e);return doc&&validMarketDocument(doc)?[doc]:[];});
 documents.sort((a,b)=>b.evidence.releasedOn.localeCompare(a.evidence.releasedOn)||TOPICS.indexOf(a.topic)-TOPICS.indexOf(b.topic));
 return {document:documents[0]??null,status:documents.length?"candidate":lagging||unavailable||missingComparison?"failed":"skipped",detail:documents.length?"Selected verified recent release"+(unavailable||missingComparison?"; some other source pairs or historical comparisons were unavailable.":"."):missingComparison?"Official CPI release verified, but required year-ago comparison data is missing. No annual-rate change was inferred.":lagging?"Official release found, but its data is missing, invalid or not yet current. Retry at the next scheduled attempt.":unavailable?"No significant candidate verified; some source pairs were unavailable.":"Verified releases did not meet the editorial significance threshold."};
}
