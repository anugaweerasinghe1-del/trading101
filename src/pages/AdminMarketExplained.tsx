import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAdminRequestScope } from "@/hooks/useAdminRefresh";
import { isAdminRequestCancelled } from "@/lib/adminRequestScope";
import { setPendingPath } from "@/lib/pendingRedirect";
import { validMarketDocument, type MarketDocument } from "../../supabase/functions/_shared/marketExplained";

type Edition = {week_of:string;status:"draft"|"published"|"rejected"|"withdrawn";revision:number;document:MarketDocument;reviewed_by:string|null;published_at:string|null;created_at:string};
type Attempt={attempt_day:string;week_of:string;status:string;detail:string;finished_at:string|null};
type Desk={editions:Edition[];attempts:Attempt[];enabled:boolean;currentWeek:string};
const card="rounded-2xl border border-border bg-card p-5 sm:p-7 space-y-4 min-w-0";
const formatDate=(value:string)=>new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Colombo"}).format(new Date(value.length===10?value+"T00:00:00Z":value));
function parseDesk(raw:unknown):Desk {
 const d=raw as Desk;
 if(!d||typeof d.enabled!=="boolean"||typeof d.currentWeek!=="string"||!Array.isArray(d.editions)||!Array.isArray(d.attempts)||!d.editions.every(e=>validMarketDocument(e.document)&&Number.isSafeInteger(e.revision)&&["draft","published","rejected","withdrawn"].includes(e.status)))throw Error("Editorial data could not be verified.");
 return d;
}
export default function AdminMarketExplained(){
 const [key,setKey]=useState(""),[unlocked,setUnlocked]=useState(false),[desk,setDesk]=useState<Desk|null>(null),[selected,setSelected]=useState<string|null>(null);
 const [reviewer,setReviewer]=useState(""),[confirmed,setConfirmed]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[message,setMessage]=useState("");
 const [websiteSignedIn,setWebsiteSignedIn]=useState<boolean|null>(null);
 const scope=useAdminRequestScope(key),pending=useRef(false);
 const lock=useCallback(()=>{scope.invalidate();pending.current=false;setKey("");setUnlocked(false);setDesk(null);setSelected(null);setReviewer("");setConfirmed(false);setBusy(false);setError("");setMessage("");},[scope]);
 useEffect(()=>{
  let active=true,receivedEvent=false;
  const {data}=supabase.auth.onAuthStateChange((event,session)=>{
   receivedEvent=true;if(!active)return;
   setWebsiteSignedIn(!!session?.access_token);
   if(event==="SIGNED_OUT")lock();
  });
  void supabase.auth.getSession().then(({data,error})=>{
   if(active&&!receivedEvent)setWebsiteSignedIn(!error&&!!data.session?.access_token);
  }).catch(()=>{if(active&&!receivedEvent)setWebsiteSignedIn(false);});
  return()=>{active=false;data.subscription.unsubscribe();};
 },[lock]);
 const call=useCallback(async(action:string,payload:Record<string,unknown>={},owner=false)=>{
  const guard=scope.capture(key);
  const headers:Record<string,string>={"x-admin-key":key};
  if(owner){
   const {data,error}=await supabase.auth.getSession();guard.assert();
   if(error||!data.session?.access_token){setWebsiteSignedIn(false);throw Error("No TradeHQ account session was found on this site. Use Sign in on this site below; Cloudflare Access and other TradeHQ hostnames have separate logins.");}
   headers.authorization="Bearer "+data.session.access_token;
  }
  const {data,error}=await supabase.functions.invoke("market-explained-editor",{body:{...payload,action},headers});
  guard.assert();
  if(error||data?.error){
   const code=(error as {context?:{status?:number}}|null)?.context?.status;
   throw Error(code===401?"Admin key rejected.":code===403?"The signed-in account was not accepted as the registered TradeHQ owner. Use the registered owner account on this site.":code===409?"This edition changed or is no longer eligible. Refresh the desk.":code===429?"Too many requests. Try again shortly.":"The editorial request could not be confirmed. Refresh before trying again.");
  }
  return data?.data;
 },[scope,key]);
 const refresh=useCallback(async()=>{
  const guard=scope.capture(key);
  const next=parseDesk(await call("list",{supportsBitcoinEdition:true}));guard.assert();setDesk(next);
  setSelected(previous=>next.editions.some(e=>e.week_of===previous)?previous:next.editions.find(e=>e.status==="draft"&&e.week_of===next.currentWeek)?.week_of??next.editions[0]?.week_of??null);
 },[scope,key,call]);
 const run=async(action:()=>Promise<void>)=>{
  if(pending.current||!key)return;
  pending.current=true;const guard=scope.capture(key);setBusy(true);setError("");setMessage("");
  try{await action();}catch(e){if(guard.current()&&!isAdminRequestCancelled(e)){setError(e instanceof Error?e.message:"Editorial request failed.");}}finally{if(guard.current()){pending.current=false;setBusy(false);}}
 };
 const load=()=>void run(async()=>{setDesk(null);setConfirmed(false);setReviewer("");await refresh();setUnlocked(true);});
 const current=desk?.editions.find(e=>e.week_of===selected);
 const eligible=!!current&&current.status==="draft"&&current.week_of===desk?.currentWeek;
 const canStageBitcoin=desk&&!desk.editions.some(e=>e.week_of===desk.currentWeek||e.document.topic==="bitcoin");
 const write=(action:"approve"|"reject"|"withdraw"|"set-enabled"|"stage-bitcoin-edition",payload:Record<string,unknown>)=>void run(async()=>{
  const guard=scope.capture(key);
  const result=await call(action,payload,true);guard.assert();
  setDesk(null);setConfirmed(false);setReviewer("");
  setMessage(action==="approve"?"Publication approved. Its public URL is /market-explained/"+String(result?.slug??"")+".":action==="withdraw"?"Edition withdrawn; the previous published edition remains available.":action==="reject"?"Draft rejected. No publication or replacement this week.":action==="stage-bitcoin-edition"?"Bitcoin edition staged for review. It is still private.":"Schedule updated.");
  try{await refresh();}catch(e){guard.assert();setError("The action was acknowledged, but the desk could not reload. Refresh before another action.");}
 });
 return <>
  <Helmet><title>Market Explained Editorial Desk | TradeHQ</title><meta name="robots" content="noindex,nofollow"/></Helmet>
  <main className="mx-auto max-w-6xl px-4 sm:px-8 py-10 space-y-6 min-h-screen">
   <header className="flex flex-wrap justify-between gap-4 items-start">
    <div><Link className="text-sm text-primary hover:underline" to="/admin">← Admin dashboard</Link><p className="mt-5 text-xs uppercase tracking-[.2em] text-primary">Project Signal · Private editorial desk</p><h1 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight">Market Explained</h1><p className="mt-2 text-muted-foreground">One verified financial event per week, only after your approval.</p></div>
    <div className="flex gap-2 flex-wrap"><a className="text-sm text-primary underline underline-offset-4 self-center" href="/market-explained" target="_blank" rel="noopener">Public hub ↗</a>{unlocked&&<Button variant="outline" onClick={lock}>Lock</Button>}</div>
   </header>
   <section className={card} aria-label="Website account for publication">
    <h2 className="text-lg font-semibold">Website account for publication</h2>
    <p className="text-sm">{websiteSignedIn===null?"Checking the TradeHQ account session on this site…":websiteSignedIn?"A TradeHQ account is signed in on this site. Publication still requires the server to verify the registered owner.":"No TradeHQ account is signed in on this site. Cloudflare Access only unlocks the preview; it does not sign you into TradeHQ. A login on www.thetradehq.com is separate from a preview login."}</p>
    {websiteSignedIn===false&&<Link to="/auth" onClick={()=>setPendingPath("/admin/market-explained")} className="inline-flex min-h-11 items-center font-semibold text-primary underline">Sign in on this site</Link>}
   </section>
   {error&&<p className="rounded-xl border border-destructive/50 p-4 text-sm" role="alert">{error}</p>}
   {message&&<p className="rounded-xl border border-primary/30 p-4 text-sm" role="status">{message}</p>}
   {!unlocked?<form className={card+" max-w-lg"} onSubmit={e=>{e.preventDefault();load();}}>
     <h2 className="text-xl font-semibold">Unlock editorial desk</h2><p className="text-sm text-muted-foreground">Your existing master key remains in memory only. Publication and schedule changes also require the registered owner's website login.</p>
     <label htmlFor="market-admin-key" className="block text-sm font-medium">Admin master key</label><Input id="market-admin-key" type="password" autoComplete="off" required value={key} onChange={e=>setKey(e.target.value)} disabled={busy}/><Button type="submit" disabled={busy||!key}>{busy?"Checking…":"Unlock"}</Button>
    </form>:<>
    <section className={card}>
     <div className="flex justify-between gap-3 flex-wrap items-center"><h2 className="font-semibold text-xl">Weekly pipeline</h2><Button variant="outline" onClick={load} disabled={busy}>Refresh</Button></div>
     {desk?<><p className="text-sm">Week beginning <strong>{formatDate(desk.currentWeek)}</strong> · <strong>{desk.enabled?"Schedule enabled":"Schedule paused"}</strong></p><p className="text-sm text-muted-foreground">Monday, Wednesday and Saturday at 05:00 Sri Lanka time. Once a draft is selected, all later attempts for that week skip. No qualifying event means no new edition. A source or database failure is reported separately below, not counted as a quiet news day. The previous approved publication stays online.</p><Button variant="outline" disabled={busy} onClick={()=>write("set-enabled",{enabled:!desk.enabled})}>{desk.enabled?"Pause discovery":"Enable discovery"}</Button></>:<p role="status" className="text-muted-foreground">No verified current snapshot. Refresh to load the editorial desk.</p>}
    </section>
    {canStageBitcoin&&<section className={card}>
     <h2 className="font-semibold">Bitcoin price case study</h2>
     <p className="text-sm text-muted-foreground">Queue the researched article in this week's available slot. Review and approve the exact edition separately.</p>
     <Button variant="outline" disabled={busy} onClick={()=>write("stage-bitcoin-edition",{})}>Stage private draft</Button>
    </section>}
    {desk&&<>
     <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className={card}><h2 className="font-semibold">Edition history</h2>{desk.editions.length===0?<p className="text-sm text-muted-foreground">No drafts have been selected yet.</p>:desk.editions.map(e=><button type="button" key={e.week_of} disabled={busy} aria-pressed={selected===e.week_of} onClick={()=>{setSelected(e.week_of);setConfirmed(false);setReviewer("");}} className={"w-full text-left rounded-xl border p-3 space-y-1 "+(selected===e.week_of?"border-primary bg-primary/5":"border-border")}><span className="block text-xs text-muted-foreground">{formatDate(e.week_of)} · {e.status}</span><span className="block text-sm font-medium">{e.document.title}</span></button>)}</aside>
      <section className={card}>
       {current?<><p className="text-xs text-muted-foreground uppercase tracking-widest">{current.status} · Revision {current.revision}</p><h2 className="text-2xl font-semibold tracking-tight">{current.document.title}</h2><p className="text-muted-foreground">{current.document.description}</p><p className="text-xs text-muted-foreground">{current.document.version===1&&<>Release: {formatDate(current.document.evidence.releasedOn)} · </>}Sources checked: {formatDate(current.document.version===2?current.document.checkedOn:current.document.evidence.checkedOn)}</p>
        {current.document.sections.map(s=><section key={s.heading} className="space-y-2 border-t border-border pt-4"><h3 className="font-semibold text-lg">{s.heading}</h3>{s.paragraphs.map((p,i)=><p key={i} className="text-sm sm:text-base leading-relaxed">{p}</p>)}</section>)}
        {current.document.version===2&&<>
         {current.document.sections.flatMap(s=>s.example?[s.example]:[]).map(example=><div key={example.caption} className="overflow-x-auto"><table className="w-full text-sm text-left"><caption className="text-left font-semibold">{example.caption}</caption><thead><tr>{example.columns.map(column=><th key={column} scope="col" className="p-2">{column}</th>)}</tr></thead><tbody>{example.rows.map(row=><tr key={row.join("|")}>{row.map(cell=><td key={cell} className="border-t p-2">{cell}</td>)}</tr>)}</tbody></table></div>)}
         <section className="space-y-2"><h3 className="font-semibold">Frequently asked questions</h3>{current.document.faq.map(item=><div key={item.question}><h4 className="font-medium">{item.question}</h4><p>{item.answer}</p></div>)}</section>
        </>}
        <div className="space-y-2 rounded-xl border border-border p-4"><h3 className="font-semibold">Verify original sources</h3>{current.document.sources.map(s=><a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="block text-sm text-primary underline underline-offset-4 break-words">{s.label} ↗</a>)}</div>
        {eligible?<div className="space-y-4 rounded-xl border border-primary/30 p-4"><h3 className="font-semibold">Editorial approval</h3><p className="text-sm text-muted-foreground">Review the complete article, calculations, source links and release date. Your entered name will be displayed publicly as the person recording editorial approval, not as a professional financial reviewer.</p><label htmlFor="market-reviewer" className="block text-sm font-medium">Public reviewer name</label><Input id="market-reviewer" value={reviewer} onChange={e=>setReviewer(e.target.value)} maxLength={80} disabled={busy} autoComplete="off"/><label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)} disabled={busy} className="mt-1"/><span>I checked the linked sources and the entire text and approve this exact edition for public publication.</span></label><div className="flex flex-wrap gap-2"><Button disabled={busy||!confirmed||reviewer.trim().length<2} onClick={()=>write("approve",{week_of:current.week_of,revision:current.revision,reviewer,confirmed})}>Approve &amp; publish</Button><Button variant="outline" disabled={busy} onClick={()=>{if(window.confirm("Reject this draft and skip publication for this week?"))write("reject",{week_of:current.week_of,revision:current.revision});}}>Reject</Button></div></div>:
         current.status==="published"?<div className="space-y-3"><p className="text-sm">Approved by {current.reviewed_by} on {current.published_at?formatDate(current.published_at):"unknown date"}.</p><a className="text-primary underline block text-sm" href={"/market-explained/"+current.document.slug} target="_blank" rel="noopener">View published edition ↗</a><Button variant="outline" disabled={busy} onClick={()=>{if(window.confirm("Withdraw this public edition? It will disappear from the hub and sitemap."))write("withdraw",{week_of:current.week_of,revision:current.revision,confirmed:true});}}>Withdraw publication</Button></div>:
         <p className="text-sm text-muted-foreground">{current.status==="draft"?"This earlier week's draft has expired; it cannot be published now.":"This edition is not eligible for publication."}</p>}
       </>:<div><h2 className="text-xl font-semibold">Nothing awaiting review</h2><p className="mt-2 text-sm text-muted-foreground">A qualifying event will appear here after a successful scheduled discovery. No placeholder article will be published.</p></div>}
      </section>
     </div>
     <section className={card}><h2 className="text-xl font-semibold">Recent scheduled attempts</h2>{desk.attempts.length?desk.attempts.map(a=><div key={a.attempt_day} className="border-t border-border pt-3"><p className="text-sm font-medium">{formatDate(a.attempt_day)} · {a.status}</p><p className="text-sm text-muted-foreground">{a.detail||"Attempt started; final result not recorded yet."}</p>{a.status==="failed"&&<p className="text-sm text-destructive">Discovery needs attention. The previous publication is unchanged; the next scheduled attempt can try again.</p>}</div>):<p className="text-sm text-muted-foreground">No recorded attempts yet.</p>}</section>
    </>}
   </>}
  </main>
 </>;
}
