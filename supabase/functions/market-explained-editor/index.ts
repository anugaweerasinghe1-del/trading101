import { createClient } from "npm:@supabase/supabase-js@2.75.1";
import { allow, clientIp } from "../_shared/rateLimit.ts";
import { TOPICS, SERIES, colomboDay, colomboWeek, isScheduledDay, releaseFromHtml, evidenceFromApi, buildMarketDocument, validMarketDocument, type MarketDocument } from "../_shared/marketExplained.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false}});
const headers={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type, x-admin-key, x-market-scheduler","Access-Control-Allow-Methods":"POST, OPTIONS"};
const reply=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers});
const error=(message:string,status:number)=>reply({error:message},status);
function equalSecret(a:string|undefined,b:string|null){
 if(!a||!b||a.length!==b.length)return false;
 let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;
}
const validWeek=(x:unknown):x is string=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x));
const validRevision=(x:unknown):x is number=>typeof x==="number"&&Number.isSafeInteger(x)&&x>0;
async function officialText(url:string,init:RequestInit={}){
 const u=new URL(url);
 if(u.protocol!=="https:"||!["www.bls.gov","api.bls.gov"].includes(u.hostname)||u.port||u.username||u.password)throw Error("Source not permitted");
 const response=await fetch(url,{...init,redirect:"error",signal:AbortSignal.timeout(11000),headers:{Accept:"text/html, application/json, */*","User-Agent":"TradeHQ educational release reader (+https://www.thetradehq.com/about)",...(init.headers??{})}});
 if(!response.ok||!response.body)throw Error("Official source unavailable");
 const reader=response.body.getReader(),decoder=new TextDecoder();
 let total=0,out="";
 try{
  for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>1500000)throw Error("Source too large");out+=decoder.decode(value,{stream:true});}
  return out+decoder.decode();
 }finally{try{await reader.cancel()}catch{/* stream complete */}}
}
async function discover(now:Date,excludeKeys:Set<string>,excludeTopics:Set<string>){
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
 if(!releases.length)return {document:null,detail:unavailable?"No eligible verified release; "+unavailable+" source pair(s) unavailable.":"No fresh, non-repeated release with a verified permanent archive."};
 const year=now.getUTCFullYear();
 const raw=JSON.parse(await officialText("https://api.bls.gov/publicAPI/v1/timeseries/data/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({seriesid:releases.map(r=>SERIES[r.topic].id),startyear:String(year-2),endyear:String(year)})}));
 const documents=releases.flatMap(r=>{const e=evidenceFromApi(r,raw,now);const doc=e&&buildMarketDocument(e);return doc&&validMarketDocument(doc)?[doc]:[];});
 documents.sort((a,b)=>b.evidence.releasedOn.localeCompare(a.evidence.releasedOn)||TOPICS.indexOf(a.topic)-TOPICS.indexOf(b.topic));
 return {document:documents[0]??null,detail:documents.length?"Selected verified recent release"+(unavailable?"; some other source pairs were unavailable.":"."):"No candidate passed data freshness and significance checks."};
}
async function history(now:Date){
 const week=colomboWeek(now);
 const cutoff=new Date(Date.parse(week)-42*86400000).toISOString().slice(0,10);
 const {data,error}=await db.from("market_explained_editions").select("event_key,topic,week_of").gte("week_of",cutoff);
 if(error)throw Error("Editorial history unavailable");
 // A six-week cooldown prevents near-duplicate coverage of the same mechanism.
 return {keys:new Set<string>((data??[]).map(r=>String(r.event_key))),topics:new Set<string>((data??[]).map(r=>String(r.topic)))};
}
async function generate(now:Date){
 const day=colomboDay(now),week=colomboWeek(now);
 if(!isScheduledDay(now))return {status:"skipped",detail:"Not a scheduled Sri Lankan day."};
 const {data:settings,error:settingsError}=await db.from("market_explained_settings").select("enabled").eq("id",true).single();
 if(settingsError)throw Error("Schedule settings unavailable");
 if(!settings?.enabled)return {status:"paused"};
 const {error:attemptError}=await db.from("market_explained_attempts").insert({attempt_day:day,week_of:week,status:"started"});
 if(attemptError?.code==="23505")return {status:"skipped",detail:"This scheduled day already ran."};
 if(attemptError)throw Error("Could not claim scheduled attempt");
 const finish=async(status:string,detail:string)=>{
  const {error}=await db.from("market_explained_attempts").update({status,detail:detail.slice(0,400),finished_at:new Date().toISOString()}).eq("attempt_day",day);
  if(error)throw Error("Could not record scheduled result");
  return {status,detail};
 };
 try{
  const {data:existing,error}=await db.from("market_explained_editions").select("week_of").eq("week_of",week).maybeSingle();
  if(error)throw Error("Could not inspect weekly slot");
  if(existing)return await finish("skipped","This week already has a selected edition; no additional research or publication.");
  const prior=await history(now),result=await discover(now,prior.keys,prior.topics);
  if(!result.document)return await finish("skipped",result.detail);
  const doc=result.document;
  const {error:insertError}=await db.from("market_explained_editions").insert({week_of:week,event_key:doc.eventKey,topic:doc.topic,document:doc,status:"draft"});
  if(insertError?.code==="23505")return await finish("skipped","Duplicate release or already selected weekly slot.");
  if(insertError)throw Error("Could not save private edition");
  return await finish("draft",result.detail+" Awaiting explicit owner review; nothing published.");
 }catch{return await finish("failed","Source, validation or database failure. Previous publication unchanged.");}
}
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response(null,{headers});
 if(req.method!=="POST")return error("Method not allowed",405);
 try{
  if(!(await allow("market-explained-global","market-explained-global",60,90)))return error("Too many requests",429);
  if(Number(req.headers.get("content-length")??0)>12000)return error("Request too large",413);
  const raw=await req.text();if(raw.length>12000)return error("Request too large",413);
  let body:Record<string,unknown>;try{body=JSON.parse(raw);if(!body||typeof body!=="object"||Array.isArray(body))throw Error("Invalid");}catch{return error("Invalid request",400);}
  const action=body.action;
  if(action==="generate"||action==="preview-sources"){
   const token=req.headers.get("x-market-scheduler");
   if(!token||!(/^[a-f0-9]{64}$/.test(token)))return error("Unauthorized",401);
   const {data:authorized,error:authError}=await db.rpc("market_explained_scheduler_authorized",{p_token:token});
   if(authError||authorized!==true)return error("Unauthorized",401);
   if(action==="preview-sources"){
    const now=new Date(),prior=await history(now),result=await discover(now,prior.keys,prior.topics);
    return reply({data:{status:result.document?"candidate":"skipped",detail:result.detail,document:result.document,published:false}});
   }
   return reply({data:await generate(new Date())});
  }
  if(!(await allow("market-explained:"+clientIp(req),"market-explained-admin",60,20)))return error("Too many requests",429);
  if(!equalSecret(Deno.env.get("ADMIN_MASTER_KEY"),req.headers.get("x-admin-key")))return error("Unauthorized",401);
  if(action==="status"){
   const week=colomboWeek();
   const [settings,current]=await Promise.all([db.from("market_explained_settings").select("enabled").eq("id",true).single(),db.from("market_explained_editions").select("status").eq("week_of",week).maybeSingle()]);
   if(settings.error||current.error)throw Error("Editorial status unavailable");
   return reply({data:{enabled:settings.data.enabled,pending:current.data?.status==="draft"}});
  }
  if(action==="list"){
   const [editions,attempts,settings]=await Promise.all([
    db.from("market_explained_editions").select("week_of,status,revision,document,reviewed_by,published_at,created_at").order("week_of",{ascending:false}).limit(16),
    db.from("market_explained_attempts").select("attempt_day,week_of,status,detail,finished_at").order("attempt_day",{ascending:false}).limit(12),
    db.from("market_explained_settings").select("enabled").eq("id",true).single()
   ]);
   if(editions.error||attempts.error||settings.error)throw Error("Editorial store unavailable");
   return reply({data:{editions:editions.data,attempts:attempts.data,enabled:settings.data.enabled,currentWeek:colomboWeek()}});
  }
  // Public state and schedule mutations require both the master key and a live registered owner session.
  const auth=req.headers.get("authorization");
  if(!auth?.startsWith("Bearer "))return error("Registered owner session required",403);
  const [owner,session]=await Promise.all([db.rpc("tradehq_repair_registered_owner"),db.auth.getUser(auth.slice(7))]);
  if(owner.error||session.error||typeof owner.data!=="string"||session.data.user?.id!==owner.data)return error("Registered owner session required",403);
  if(action==="set-enabled"){
   if(typeof body.enabled!=="boolean")return error("Invalid setting",400);
   const {error:writeError}=await db.from("market_explained_settings").update({enabled:body.enabled,updated_at:new Date().toISOString()}).eq("id",true);
   if(writeError)throw Error("Schedule setting failed");
   return reply({data:{enabled:body.enabled}});
  }
  if(action!=="approve"&&action!=="reject"&&action!=="withdraw")return error("Unknown action",400);
  if(!validWeek(body.week_of)||!validRevision(body.revision))return error("Invalid edition revision",400);
  if(action==="approve"){
   const name=typeof body.reviewer==="string"?body.reviewer.trim():"";
   if(body.confirmed!==true||name.length<2||name.length>80||/[\u0000-\u001f<>]/.test(name))return error("Confirm source review and enter the public reviewer name",400);
   if(body.week_of!==colomboWeek())return error("This edition is from an earlier week and is no longer eligible to publish",409);
   const {data:d,error:readError}=await db.from("market_explained_editions").select("status,revision,document").eq("week_of",body.week_of).maybeSingle();
   if(readError)throw Error("Draft unavailable");
   if(!d||d.status!=="draft"||d.revision!==body.revision||!validMarketDocument(d.document))return error("Draft changed or failed validation; refresh",409);
   const {data:ok,error:writeError}=await db.rpc("market_explained_approve",{p_week:body.week_of,p_revision:body.revision,p_reviewer:name});
   if(writeError)throw Error("Publication failed");
   if(ok!==true)return error("Draft changed; refresh",409);
   return reply({data:{status:"published",slug:(d.document as MarketDocument).slug}});
  }
  if(action==="withdraw"){
   if(body.confirmed!==true)return error("Confirm withdrawal",400);
   const {data:ok,error:writeError}=await db.rpc("market_explained_withdraw",{p_week:body.week_of,p_revision:body.revision});
   if(writeError)throw Error("Withdrawal failed");
   return ok===true?reply({data:{status:"withdrawn"}}):error("Edition changed; refresh",409);
  }
  const {data:rejected,error:rejectError}=await db.from("market_explained_editions").update({status:"rejected",revision:body.revision+1}).eq("week_of",body.week_of).eq("revision",body.revision).eq("status","draft").select("week_of").maybeSingle();
  if(rejectError)throw Error("Rejection failed");
  return rejected?reply({data:{status:"rejected"}}):error("Draft changed; refresh",409);
 }catch{return error("Market Explained service unavailable; no unverified publication is performed.",503);}
});
