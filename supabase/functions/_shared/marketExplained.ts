import { bitcoinMarketDocument } from "./marketExplainedBitcoin.ts";

/**
 * Market Explained v1. Deterministic, source-backed educational drafts.
 * No LLM, paid API, scraped publisher prose, or trading recommendation.
 * Keep this version's document format immutable for approved archives.
 */
export const HUB = "/market-explained";
export const HUB_TITLE = "Market Explained — Financial Events for Beginners | TradeHQ";
export const HUB_DESCRIPTION = "Understand real economic releases through clear beginner-friendly explanations, worked examples and original educational case studies.";
export const SERIES = {
  cpi: { id: "CUUR0000SA0", headline: "CONSUMER PRICE INDEX", label: "Consumer Price Index", archive: "cpi" },
  empsit: { id: "LNS14000000", headline: "THE EMPLOYMENT SITUATION", label: "Employment Situation", archive: "empsit" },
  ppi: { id: "WPSFD4", headline: "PRODUCER PRICE INDEXES", label: "Producer Price Index", archive: "ppi" },
} as const;
export type Topic = keyof typeof SERIES;
export const TOPICS = Object.keys(SERIES) as Topic[];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAY = 86400000;
const f = (n: number) => (Math.round(n * 10) / 10).toFixed(1);
const r = (n: number) => Math.round(n * 10) / 10;
const money = (n: number) => "$" + n.toFixed(2);
const change = (a: number,b: number) => 100 * (a / b - 1);
const validDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
export function colomboDay(now = new Date()) { return new Date(now.getTime()+330*60000).toISOString().slice(0,10); }
export function colomboWeek(now = new Date()) {
  const d = new Date(colomboDay(now)+"T00:00:00Z");
  return new Date(d.getTime()-((d.getUTCDay()+6)%7)*DAY).toISOString().slice(0,10);
}
export function isScheduledDay(now = new Date()) {
  const d = new Date(colomboDay(now)+"T00:00:00Z");
  return [1,3,6].includes(d.getUTCDay());
}
export type Release = { topic: Topic; releasedOn: string; period: string; archiveUrl: string };
export type Evidence = Release & { current: number; previous: number; yearAgo?: number; previousYearAgo?: number; checkedOn: string; ppiSplit?: {headline:number;goods:number;services:number} };
type ReleaseDocument = {
  version: 1; eventKey: string; slug: string; topic: Topic; title: string; description: string; evidence: Evidence;
  sections: { heading: string; paragraphs: string[] }[];
  sources: { label: string; url: string }[]; related: { label: string; path: string };
};
export type MarketDocument = ReleaseDocument | typeof bitcoinMarketDocument;
export type Publication = { slug: string; week_of: string; document: MarketDocument; reviewed_by: string; published_at: string };
function archiveStem(topic: Topic, date: string) {
  return "https://www.bls.gov/news.release/archives/" + SERIES[topic].archive + "_" + date.slice(5,7)+date.slice(8,10)+date.slice(0,4);
}
function approvedArchive(topic: Topic, date: string, url: string) {
  const stem = archiveStem(topic,date);
  return url===stem+".htm" || url===stem+".pdf";
}
export function releaseFromHtml(topic: Topic, html: string, archiveIndex: string, now: Date): Release | null {
  // Only use the official release's preformatted news body; ignore nav, scripts, comments, etc.
  const pre = html.match(/<pre\b[^>]*>([\s\S]*?)<\/pre>/i)?.[1];
  if (!pre) return null;
  const body = pre.replace(/<[^>]*>/g," ").replace(/&nbsp;|&#160;/gi," ").replace(/&ndash;|&mdash;|&#8211;|&#8212;/gi,"-").replace(/\s+/g," ");
  const date = body.match(/embargoed until.{0,120}?8:30\s*a\.m\.\s*\(ET\)\s*(?:Monday|Tuesday|Wednesday|Thursday|Friday),\s*([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})/i);
  const ref = body.match(new RegExp(SERIES[topic].headline+"\\s*[-–—]\\s*([A-Za-z]+)\\s+(\\d{4})","i"));
  if (!date || !ref) return null;
  const dm = MONTHS.findIndex(m=>m.toLowerCase()===date[1].toLowerCase())+1;
  const rm = MONTHS.findIndex(m=>m.toLowerCase()===ref[1].toLowerCase())+1;
  if (!dm || !rm) return null;
  const pad = (n: number) => String(n).padStart(2,"0");
  const releasedOn = date[3]+"-"+pad(dm)+"-"+pad(Number(date[2]));
  const period = ref[2]+"-"+pad(rm);
  if (!validDate(releasedOn) || period >= releasedOn.slice(0,7)) return null;
  // Releases are normally 08:30 Eastern; reject future, embargoed and stale material.
  const east = new Intl.DateTimeFormat("en-CA",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(now);
  const part=(name:string)=>east.find(p=>p.type===name)?.value??"";
  const easternDay=part("year")+"-"+part("month")+"-"+part("day");
  const age=(Date.parse(easternDay)-Date.parse(releasedOn))/DAY;
  if (age<0 || age>7 || (age===0 && Number(part("hour"))*60+Number(part("minute"))<510)) return null;
  // Verify a permanent, exact archive link in the official archive index. No guessed links.
  const stem=archiveStem(topic,releasedOn);
  let archiveUrl="";
  for(const m of archiveIndex.matchAll(/href\s*=\s*["']([^"']+)["']/gi)){
    try {
      const u=new URL(m[1],"https://www.bls.gov").href;
      if(u===stem+".htm" || u===stem+".pdf"){ archiveUrl=u; if(u.endsWith(".htm")) break; }
    } catch { /* ignore unrelated links */ }
  }
  return archiveUrl ? {topic,releasedOn,period,archiveUrl} : null;
}
function periodBefore(period:string,months:number){
  const d=new Date(period+"-01T00:00:00Z"); d.setUTCMonth(d.getUTCMonth()-months); return d.toISOString().slice(0,7);
}
export function evidenceFromApi(release: Release, raw: unknown, now: Date): Evidence | null {
  if (!raw || typeof raw!=="object") return null;
  const result=raw as {status?:unknown;Results?:unknown};
  if(result.status!=="REQUEST_SUCCEEDED") return null;
  // BLS v1 responses may wrap Results in a list. Accept only the expected series.
  const groups=Array.isArray(result.Results)?result.Results:[result.Results];
  const all=groups.flatMap(g=>g && typeof g==="object" && Array.isArray((g as {series?:unknown}).series)?(g as {series:unknown[]}).series:[]);
  const series=all.filter(s=>s && typeof s==="object" && (s as {seriesID?:unknown}).seriesID===SERIES[release.topic].id);
  if(series.length!==1) return null;
  const rows=(series[0] as {data?:unknown}).data;
  if(!Array.isArray(rows))return null;
  const values=new Map<string,number>();
  for(const row of rows){
    if(!row || typeof row!=="object" || !/^\d{4}$/.test(String(row.year)) || !/^M(?:0[1-9]|1[0-2])$/.test(String(row.period)) || !/^\d+(?:\.\d+)?$/.test(String(row.value)))continue;
    const p=String(row.year)+"-"+String(row.period).slice(1), n=Number(row.value);
    if(!Number.isFinite(n)||values.has(p))return null;
    values.set(p,n);
  }
  // The data API must actually have caught up to the release; a stale series is not news.
  const periods=[...values.keys()].sort();
  if(periods[periods.length-1]!==release.period)return null;
  const current=values.get(release.period),previous=values.get(periodBefore(release.period,1));
  if(current===undefined||previous===undefined)return null;
  const e:Evidence={...release,current,previous,checkedOn:colomboDay(now)};
  if(release.topic==="cpi"){
    e.yearAgo=values.get(periodBefore(release.period,12));
    e.previousYearAgo=values.get(periodBefore(release.period,13));
  }
  return e;
}

// Use only the bounded opening of the official archived release, never tables
// or third-party prose. Missing or changed format is not evidence of a split.
export function ppiSplitFromArchive(html: string, period: string): Evidence["ppiSplit"] {
  const pre = html.match(/<pre\b[^>]*>([\s\S]*?)<\/pre>/i)?.[1];
  if (!pre || !/^\d{4}-(?:0[1-9]|1[0-2])$/.test(period)) return undefined;
  const body = pre.replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(/\s+/g, " ");
  const month = MONTHS[Number(period.slice(5)) - 1];
  const title = new RegExp("PRODUCER PRICE INDEXES\\s*[-–—]\\s*" + month + "\\s+" + period.slice(0,4), "i");
  const headline = title.exec(body);
  if (!headline) return undefined;
  const opening = body.slice(headline.index + headline[0].length, headline.index + headline[0].length + 1200);
  const match = opening.match(new RegExp("Producer Price Index for final demand (rose|fell|increased|decreased|advanced|declined|moved up|moved down) (\\d+(?:\\.\\d+)?) percent in " + month + ", seasonally adjusted", "i"));
  const sides = opening.match(/(\d+(?:\.\d+)?)-percent (increase|decrease) in the index for final demand goods\.\s*In contrast, prices for final demand services (moved up|moved down|rose|fell|increased|decreased|declined|advanced) (\d+(?:\.\d+)?) percent/i);
  if (!match || !sides) return undefined;
  const signed = (direction: string, magnitude: string) => (/fell|decreas|declin|down/i.test(direction) ? -1 : 1) * Number(magnitude);
  const result = {headline:signed(match[1],match[2]),goods:signed(sides[2],sides[1]),services:signed(sides[3],sides[4])};
  return Object.values(result).every(n=>Number.isFinite(n)&&Math.abs(n)<=20) ? result : undefined;
}
export function buildMarketDocument(e: Evidence): ReleaseDocument | null {
  if(!e||!TOPICS.includes(e.topic)||!validDate(e.releasedOn)||!validDate(e.checkedOn)||!validDate(e.period+"-01")||e.period>=e.releasedOn.slice(0,7)||e.checkedOn<e.releasedOn||!approvedArchive(e.topic,e.releasedOn,e.archiveUrl))return null;
  if(!Number.isFinite(e.current)||!Number.isFinite(e.previous))return null;
  const label=MONTHS[Number(e.period.slice(5))-1]+" "+e.period.slice(0,4);
  const eventKey=e.topic+":"+e.period, slug=({cpi:"us-inflation",empsit:"us-jobs",ppi:"us-producer-prices"}[e.topic])+"-"+e.period;
  const sources=[{label:"U.S. Bureau of Labor Statistics — "+SERIES[e.topic].label+" ("+label+" release)",url:e.archiveUrl},{label:"BLS series "+SERIES[e.topic].id+" — published data (may later be revised)",url:"https://data.bls.gov/timeseries/"+SERIES[e.topic].id}];
  let title:string,description:string,sections:ReleaseDocument["sections"];
  if(e.topic==="cpi"){
    if(e.current<=0||e.previous<=0||typeof e.yearAgo!=="number"||typeof e.previousYearAgo!=="number"||!Number.isFinite(e.yearAgo)||!Number.isFinite(e.previousYearAgo)||e.yearAgo<=0||e.previousYearAgo<=0)return null;
    const annual=r(change(e.current,e.yearAgo)),prior=r(change(e.previous,e.previousYearAgo)),delta=r(annual-prior);
    if(Math.abs(delta)<0.3||Math.abs(annual)>50||Math.abs(prior)>50)return null;
    const falling=delta<0;
    title=(falling?"What slowing U.S. inflation actually means":"What rising U.S. inflation actually means")+" — "+label;
    description="Explore "+label+" U.S. inflation, how prices differ from the inflation rate, and why investors watch purchasing power.";
    sections=[
      {heading:"What changed?",paragraphs:["The U.S. Bureau of Labor Statistics released its "+label+" Consumer Price Index on "+e.releasedOn+". Using the all-items CPI for urban consumers, before seasonal adjustment, the year-on-year change is "+f(annual)+"%, compared with "+f(prior)+"% for the preceding month. This is a "+f(Math.abs(delta))+" percentage-point "+(falling?"decrease":"increase")+" in the annual rate, calculated from the data available on "+e.checkedOn+".","The CPI tracks the cost of a weighted basket of goods and services. It is an average, not a record of every family's spending. An annual rate compares a month with the same month a year earlier; it is not the monthly change."]},
      {heading:falling?"A slower rise is not necessarily a fall":"Two prices, one purchasing-power problem",paragraphs:[falling?"When the annual inflation rate falls but stays positive, the general price level can still be higher than a year ago. Think of a car slowing from 60 to 40 kilometres per hour: it is still moving forward. If inflation is negative, the comparison indicates lower average prices instead.":"A rising inflation rate means the annual comparison has strengthened. It does not mean every price has risen or that the same rate will continue. What matters for a household is how its own spending and income change relative to each other.","Investors watch inflation because persistent price pressure can affect expectations about interest rates and companies' expenses. A rate announcement or a stock's reaction cannot be inferred from CPI alone: expectations, earnings and other information matter."]},
      {heading:"Try the numbers",paragraphs:["Imagine a basket that cost $100 a year earlier and moved exactly with this national index. At "+f(annual)+"% annual inflation it would cost about "+money(100*(1+annual/100))+". A separate $100 basket rising at the preceding annual rate would cost "+money(100*(1+prior/100))+". These are alternative comparisons against the same starting price, not two consecutive months of one basket.","Ask yourself: if the inflation rate becomes smaller but remains above zero, has the basket become cheaper than it was a year earlier? No. Distinguish the rate of change from the level before interpreting the next headline."]},
      {heading:"What this does not tell us",paragraphs:["This U.S. index does not measure your local cost of living, guarantee future inflation or explain the movement of a particular share on the release day. Different baskets have different weights; data can be revised. Use the release as a lesson in interpreting percentages, not as a signal to buy or sell."]}
    ];
  }else if(e.topic==="empsit"){
    if(e.current<0||e.previous<0||e.current>30||e.previous>30)return null;
    const delta=r(e.current-e.previous);
    if(Math.abs(delta)<0.2)return null;
    title="What "+(delta>0?"rising":"falling")+" U.S. unemployment can tell investors — "+label;
    description="Learn what the "+label+" unemployment rate measures, why it can change, and why a jobs headline is not a stock-market prediction.";
    sections=[
      {heading:"The latest labour-market signal",paragraphs:["The "+label+" U.S. Employment Situation release, dated "+e.releasedOn+", includes the seasonally adjusted civilian unemployment rate. The BLS data available on "+e.checkedOn+" put it at "+f(e.current)+"%, versus "+f(e.previous)+"% in the preceding month: a "+f(Math.abs(delta))+" percentage-point "+(delta>0?"increase":"decrease")+".","Unemployment is measured as a share of the labour force: people working or actively looking for work. People outside that group are not automatically counted as unemployed. This is a different measure from the number of new payroll jobs, which comes from a separate survey."]},
      {heading:"Why the denominator matters",paragraphs:["Imagine a town where 100 people participate in the labour force and five are unemployed. The unemployment rate is 5%. If two unemployed people stop looking for work, the measured rate becomes 3 divided by 98, about 3.1%, even though no new jobs appeared in this example.","Check your understanding: did the town gain any jobs when its rate fell from 5% to about 3.1%? No: two people stopped looking. A falling rate alone does not prove that jobs were created. This is why one rate cannot describe the entire labour market. It helps to look at employment, labour-force participation and changes across several months rather than assume the headline tells the full story."]},
      {heading:"How it connects to markets",paragraphs:["A stronger labour market can support consumer spending and company sales. It can also influence expectations about interest rates. A weaker labour market can create concerns about demand, while leading some investors to expect easier monetary policy. Those effects can pull in different directions.","Try separating the question of what happened to employment from the question of what investors had already expected. The same jobs report can produce different market reactions if the surrounding expectations differ."]},
      {heading:"Use the release carefully",paragraphs:["The examples above are invented to explain the measurement, not descriptions of the U.S. population. Survey sampling, seasonal adjustments and revisions matter. This release alone cannot prove why a stock or Bitcoin moved or predict what happens next."]}
    ];
  }else{
    if(e.current<=0||e.previous<=0)return null;
    const monthly=r(change(e.current,e.previous));
    const split=e.ppiSplit;
    const hasSplit=!!split && [split.headline,split.goods,split.services].every(n=>Number.isFinite(n)&&Math.abs(n)<=20)
      && r(split.headline)===monthly && split.goods*split.services<0 && Math.min(Math.abs(split.goods),Math.abs(split.services))>=0.4
      && Math.abs(split.goods-split.services)>=1.5;
    if((Math.abs(monthly)<0.5&&!hasSplit)||Math.abs(monthly)>20)return null;
    title=hasSplit?"Why the producer price headline hides two different stories — "+label:"Why "+(monthly>0?"rising":"falling")+" producer prices matter for businesses — "+label;
    description="Understand the "+label+" U.S. producer price release with a simple example of company costs, selling prices and profit margins.";
    sections=[
      {heading:"What producers received",paragraphs:["The BLS released the "+label+" Producer Price Index on "+e.releasedOn+". Its final-demand index, adjusted for seasonal variation, changed by "+f(monthly)+"% from the preceding month, calculated from the index observations available on "+e.checkedOn+". Producer prices measure selling prices received by domestic producers, not the prices every shopper pays.","An index describes changes across a collection of products and services. It is not a bill sent to a particular business. Initial producer-price data can also be revised."]},
      {heading:"The price-and-cost puzzle",paragraphs:["Consider a fictional shop selling a product for $20. The product costs the shop $12 to acquire, leaving $8 before its other costs. If that acquisition cost rises to $13 while the selling price stays at $20, the amount left falls to $7. If the shop raises its price to $21 instead, the amount left is again $8, but customers might buy fewer products.","Check your understanding: if the cost rises to $13 and the selling price stays $20, how much remains before other expenses? $7, not $8. A higher selling price is not automatically a higher profit. This illustrates two possible responses to cost pressure: accepting a smaller margin or trying to pass costs through to customers. The producer-price index does not directly tell us how much any particular shop's acquisition cost changes. The example is deliberately separate from the national index."]},
      {heading:"Why investors look beyond the number",paragraphs:["For a company's shareholders, the relevant question is how its own costs, sales volumes and selling prices interact. Some businesses can pass price increases through easily. Others face fixed contracts or close competition. Falling producer prices may ease some costs but can also reflect weak demand.","Before interpreting a company's share price, ask which prices it receives and which prices it pays. Revenue is not the same as profit, and neither the index nor this example establishes a company's future earnings."]},
      {heading:"Keep the limits in view",paragraphs:["This is an educational reading of one U.S. release. It is not a forecast of consumer inflation, an explanation of a particular stock move, or a recommendation. Compare later releases and the relevant company disclosures rather than treat one aggregate index as a trading rule."]}
    ];
  }
    if(e.topic==="ppi" && e.ppiSplit && title.startsWith("Why the producer price headline")) {
    const {goods,services}=e.ppiSplit;
    const movement=(n:number)=>(n<0?"fell ":"rose ")+f(Math.abs(n))+"%";
    description="See how goods and services moved in opposite directions in "+label+", and why a weighted average can hide both moves.";
    sections.splice(1,0,{heading:"Two moves behind one headline",paragraphs:[
      "Over the same month, final-demand goods prices "+movement(goods)+" and final-demand services prices "+movement(services)+". These figures and the headline are monthly and seasonally adjusted. The overall measure uses weights; you cannot recover it by simply averaging those two percentages.",
      "Imagine a toy index with 25% goods and 75% services. If goods fall 3% and services rise 1%, the weighted changes cancel in this simplified example. An unchanged headline would not mean both prices stayed put. Those weights and numbers are invented for the exercise, not the official PPI."
    ]});
  }
  return {version:1,eventKey,slug,topic:e.topic,title,description,evidence:{...e},sections,sources,related:{label:"Explore financial-market fundamentals",path:"/learn"}};
}
function stable(x:unknown):string{
  if(x===null||typeof x!=="object")return JSON.stringify(x)??"null";
  if(Array.isArray(x))return "["+x.map(stable).join(",")+"]";
  const obj=x as Record<string,unknown>;
  return "{"+Object.keys(obj).filter(k=>obj[k]!==undefined).sort().map(k=>JSON.stringify(k)+":"+stable(obj[k])).join(",")+"}";
}
export function validMarketDocument(x:unknown):x is MarketDocument{
  try{
    if(!x||typeof x!=="object")return false;
    const d=x as MarketDocument;
    if(d.version===2)return stable(d)===stable(bitcoinMarketDocument);
    const expected=buildMarketDocument(d.evidence);
    return !!expected&&stable(d)===stable(expected);
  }catch{return false;}
}
export function validPublication(x:unknown):x is Publication{
  if(!x||typeof x!=="object")return false;
  const p=x as Publication;
  return validMarketDocument(p.document)&&p.slug===p.document.slug&&validDate(p.week_of)&&typeof p.reviewed_by==="string"&&p.reviewed_by.trim().length>=2&&p.reviewed_by.length<=80&&typeof p.published_at==="string"&&Number.isFinite(Date.parse(p.published_at));
}
