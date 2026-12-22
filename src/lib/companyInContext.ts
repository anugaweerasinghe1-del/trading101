export type HorizonId = "one-month" | "one-year" | "two-years" | "full-window";
export type LearnerAction = "hold" | "exit" | "review";
export interface Observation { date:number; close:number; benchmarkClose:number; }
export interface CaseData {
  meta:{startDate:string;endDate:string;sourceUrl:string;limitations:string[]};
  profile:{alias:string;sector:string;description:string;revenueModel:string;initialSnapshotDate:string;fundamentalsAvailableFrom:string;financials:{fiscalYear:number;revenue:number;netIncomeAttributable:number;dilutedEps:number}[];identityReveal:string;identityTicker:string;sources:Record<string,string>};
  observations:Observation[];
}
export interface Decision { date:number; index:number; action:LearnerAction; note:string; units:number; cash:number; markedValue:number; }
export const HORIZONS: {id:HorizonId;label:string;months:number|null}[] = [
  {id:"one-month",label:"1 month",months:1},
  {id:"one-year",label:"1 year",months:12},
  {id:"two-years",label:"2 years",months:24},
  {id:"full-window",label:"Longest available (2y 8m)",months:null},
];
export const STARTING_CASH=10_000;
export function parseYmd(value:number): Date {
  const s=String(value);
  if (!/^\d{8}$/.test(s)) throw new Error("Invalid observation date");
  const date = new Date(Date.UTC(Number(s.slice(0,4)), Number(s.slice(4,6))-1, Number(s.slice(6,8))));
  if (date.toISOString().slice(0,10).replace(/-/g,"") !== s) throw new Error("Invalid observation date");
  return date;
}
export function formatYmd(value:number):string {
  const d=parseYmd(value);
  return d.toISOString().slice(0,10);
}
export function addMonths(value:number, months:number):number {
  const d=parseYmd(value);
  const day=d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth()+months);
  const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();
  d.setUTCDate(Math.min(day,last));
  return Number(d.toISOString().slice(0,10).replace(/-/g,""));
}
export function observationAtOrBefore(data:CaseData,target:number):number {
  let lo=0,hi=data.observations.length-1,answer=-1;
  while(lo<=hi){const mid=(lo+hi)>>1;if(data.observations[mid].date<=target){answer=mid;lo=mid+1;}else hi=mid-1;}
  return answer;
}
export function buildCheckpoints(data:CaseData,horizon:HorizonId):Observation[] {
  const start=data.observations[0];
  const choice=HORIZONS.find(h=>h.id===horizon);
  if(!choice) throw new Error("Unknown investment horizon");
  const target=choice.months===null?data.observations.at(-1)!.date:addMonths(start.date,choice.months);
  const endIndex=observationAtOrBefore(data,target);
  if(endIndex<1) throw new Error("The selected horizon has no historical observations");
  const count=Math.min(4,endIndex);
  const indices=Array.from({length:count},(_,i)=>Math.max(1,Math.round((i+1)*endIndex/count)));
  return [...new Set(indices)].map(i=>data.observations[i]);
}
export function positive(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}
export function calculateBenchmark(start: number, end: number): number {
  if (!positive(start) || !positive(end)) throw new Error("Benchmark levels must be finite and positive");
  return (end - start) / start;
}
export function calculateInvestment(start: number, end: number, invested: number): number {
  if (!positive(start) || !positive(end) || !Number.isFinite(invested) || invested < 0) {
    throw new Error("Invalid investment inputs");
  }
  return invested * (end / start);
}
export function normalizedIndex(start: number, current: number): number {
  return calculateInvestment(start, current, 100);
}
export function startLedger(invested: number) {
  if (!Number.isFinite(invested) || invested < 0 || invested > STARTING_CASH) throw new Error("Invalid allocation");
  return { cash: STARTING_CASH - invested, units: invested / 100 };
}
export function finishLedger(data: CaseData, end: Observation, invested: number, cash: number, units: number) {
  startLedger(invested);
  if (!Number.isFinite(cash) || cash < 0 || !Number.isFinite(units) || units < 0) throw new Error("Invalid ledger");
  const start = data.observations[0];
  const companyReturn = calculateBenchmark(start.close, end.close);
  const benchmarkReturn = positive(end.benchmarkClose) && positive(start.benchmarkClose)
    ? calculateBenchmark(start.benchmarkClose, end.benchmarkClose) : null;
  const finalCash = cash + units * normalizedIndex(start.close, end.close);
  const passiveCash = benchmarkReturn === null ? null : STARTING_CASH + invested * benchmarkReturn;
  return { finalCash, passiveCash, companyReturn, benchmarkReturn, learnerReturn: (finalCash - STARTING_CASH) / STARTING_CASH };
}
export function relativeReturnPercentagePoints(investmentReturn:number,benchmarkReturn:number):number {
  if(!Number.isFinite(investmentReturn)||!Number.isFinite(benchmarkReturn)) throw new Error("Returns must be finite");
  return (investmentReturn-benchmarkReturn)*100;
}
export function validateNote(note:string):string {
  const cleaned=note.trim();
  if(cleaned.length>240) throw new Error("Decision note must be 240 characters or fewer");
  return cleaned;
}
export function makeDecision(input:{observation:Observation;startClose:number;action:LearnerAction;note:string;units:number;cash:number}):Decision {
  if(!["hold","exit","review"].includes(input.action)) throw new Error("Invalid action");
  if(!Number.isFinite(input.units)||input.units<0||!Number.isFinite(input.cash)||input.cash<0) throw new Error("Invalid ledger");
  if (input.action === "exit" && input.units === 0) throw new Error("No exposure to exit");
  const index = normalizedIndex(input.startClose, input.observation.close);
  const note=validateNote(input.note);
  const units=input.action==="exit"?0:input.units;
  const cash=input.action==="exit"?input.cash+input.units*index:input.cash;
  return {date:input.observation.date,index,action:input.action,note,units,cash,markedValue:cash+units*index};
}
export function verifyDataset(data:CaseData):string[] {
  const errors:string[]=[];
  if(!Array.isArray(data.observations) || data.observations.length < 2) return ["No historical observations"];
  const dates=new Set<number>();
  for(const [i,row] of data.observations.entries()){
    try { parseYmd(row.date); } catch { errors.push("Invalid observation date at index "+i); }
    if(!positive(row.close)||!positive(row.benchmarkClose)) errors.push("Invalid observation level at index "+i);
    if(dates.has(row.date)) errors.push("Duplicate date "+row.date);
    dates.add(row.date);
    if(i&&row.date<=data.observations[i-1].date) errors.push("Dates are not strictly ascending");
  }
  try { parseYmd(Number(data.profile.fundamentalsAvailableFrom.replace(/-/g, ""))); } catch { errors.push("Invalid filing date"); }
  if(data.profile.initialSnapshotDate !== data.meta.startDate || data.profile.fundamentalsAvailableFrom>data.profile.initialSnapshotDate) errors.push("Fundamentals contain look-ahead data");
  if(data.observations[0].date!==Number(data.meta.startDate.replace(/-/g,""))) errors.push("Start date mismatch");
  if(data.observations.at(-1)!.date!==Number(data.meta.endDate.replace(/-/g,""))) errors.push("End date mismatch");
  return errors;
}


const CASE_NEWS_DATE = 20150319;
const CASE_NEWS_SOURCE = "https://www.investor.jnj.com/investor-news/news-details/2015/Janssen-Acquires-XO1-Limited-03-19-2015/default.aspx";

export function maskedCompanyUpdate(checkpoint: number) {
  return checkpoint > CASE_NEWS_DATE ? {
    date: CASE_NEWS_DATE,
    text: "The company's pharmaceutical division announced it had acquired a small developer of an experimental treatment. The announcement did not establish whether the treatment would be approved or generate sales.",
  } : null;
}
export function revealedCompanyUpdateSource(checkpoint: number) {
  return maskedCompanyUpdate(checkpoint) ? CASE_NEWS_SOURCE : null;
}
