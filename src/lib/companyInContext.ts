export type HorizonId = "one-month" | "one-year" | "two-years" | "full-window";
export type LearnerAction = "hold" | "exit" | "review";
export interface Observation { date:number; close:number; pe:number|null; benchmarkClose:number; }
export interface CaseData {
  meta:{startDate:string;endDate:string;sourceUrl:string;limitations:string[]};
  profile:{alias:string;sector:string;description:string;revenueModel:string;initialSnapshotDate:string;fundamentalsAvailableFrom:string;financials:{fiscalYear:number;revenue:number;netIncomeAttributable:number;dilutedEps:number}[];identityReveal:string;identityTicker:string;sources:Record<string,string>};
  observations:Observation[];
}
export interface Decision { date:number; price:number; action:LearnerAction; note:string; shares:number; cash:number; markedValue:number; }
export const HORIZONS: {id:HorizonId;label:string;months:number|null}[] = [
  {id:"one-month",label:"1 month",months:1},
  {id:"one-year",label:"1 year",months:12},
  {id:"two-years",label:"2 years",months:24},
  {id:"full-window",label:"Longest available (2y 8m)",months:null},
];
export const STARTING_CASH=10_000;
export function parseYmd(value:number): Date {
  const s=String(value);
  return new Date(Date.UTC(Number(s.slice(0,4)),Number(s.slice(4,6))-1,Number(s.slice(6,8))));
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
  return Number(d.toISOString().slice(0,10).replaceAll("-",""));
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
export function initialPe(data:CaseData):number|null {
  const v=data.observations[0].pe;
  return typeof v==="number"&&Number.isFinite(v)&&v>0?v:null;
}
export function calculateBenchmark(start:number,end:number):number {
  if(!(start>0)||!(end>0)) throw new Error("Benchmark prices must be positive");
  return end/start-1;
}
export function calculateInvestment(start:number,end:number,invested:number):number {
  if(!(start>0)||!(end>0)||!(invested>=0)||!Number.isFinite(invested)) throw new Error("Invalid investment inputs");
  return invested*(end/start);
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
export function makeDecision(input:{observation:Observation;action:LearnerAction;note:string;shares:number;cash:number}):Decision {
  if(!["hold","exit","review"].includes(input.action)) throw new Error("Invalid action");
  if(!Number.isFinite(input.shares)||input.shares<0||!Number.isFinite(input.cash)||input.cash<0) throw new Error("Invalid ledger");
  const note=validateNote(input.note);
  const shares=input.action==="exit"?0:input.shares;
  const cash=input.action==="exit"?input.cash+input.shares*input.observation.close:input.cash;
  return {date:input.observation.date,price:input.observation.close,action:input.action,note,shares,cash,markedValue:cash+shares*input.observation.close};
}
export function verifyDataset(data:CaseData):string[] {
  const errors:string[]=[];
  if(!data.observations.length) return ["No historical observations"];
  const dates=new Set<number>();
  for(const [i,row] of data.observations.entries()){
    if(!Number.isInteger(row.date)||!(row.close>0)||!(row.benchmarkClose>0)) errors.push("Invalid observation at index "+i);
    if(dates.has(row.date)) errors.push("Duplicate date "+row.date);
    dates.add(row.date);
    if(i&&row.date<=data.observations[i-1].date) errors.push("Dates are not strictly ascending");
    if(row.pe!==null&&(!Number.isFinite(row.pe)||row.pe<=0)) errors.push("Invalid P/E at index "+i);
  }
  if(data.profile.fundamentalsAvailableFrom>data.profile.initialSnapshotDate) errors.push("Fundamentals contain look-ahead data");
  if(data.observations[0].date!==Number(data.meta.startDate.replaceAll("-",""))) errors.push("Start date mismatch");
  if(data.observations.at(-1)!.date!==Number(data.meta.endDate.replaceAll("-",""))) errors.push("End date mismatch");
  return errors;
}
