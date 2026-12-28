import { HUB, HUB_TITLE, HUB_DESCRIPTION, SERIES, validPublication, type Publication } from "../../supabase/functions/_shared/marketExplained";
export const DOMAIN = "https://www.thetradehq.com";
export const MARKET_SHARE = DOMAIN + "/tradehq-preview-2026.png";
const esc = (s: string) => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const date = (s: string) => new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Colombo",day:"numeric",month:"long",year:"numeric"}).format(new Date(s.length===10?s+"T00:00:00Z":s));
export function validatePublications(raw: unknown): Publication[] {
  if(!Array.isArray(raw)||!raw.every(validPublication))throw Error("Invalid publication store");
  const rows=raw as Publication[];
  if(new Set(rows.map(p=>p.slug)).size!==rows.length)throw Error("Duplicate publication");
  return [...rows].sort((a,b)=>b.week_of.localeCompare(a.week_of));
}
export function marketMeta(rows:Publication[],slug?:string) {
  const p=slug?rows.find(x=>x.slug===slug):undefined;
  if(slug&&!p)return null;
  return {title:p?p.document.title+" | TradeHQ":HUB_TITLE,description:p?p.document.description:HUB_DESCRIPTION,canonical:DOMAIN+HUB+(p?"/"+p.slug:""),index:rows.length>0,p};
}
const brand='<svg aria-hidden="true" viewBox="0 0 64 64" width="34" height="34"><defs><linearGradient id="market-brand" x2="1" y2="0"><stop stop-color="#e8ecf1"/><stop offset="1" stop-color="#00e396"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="14" fill="#16161b"/><path d="M14 46 L28 22 L36 34 L50 18" fill="none" stroke="url(#market-brand)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="18" r="3.5" fill="#00e396"/></svg>';
const navItems=[
 ["/","Home"], ["/learn","Learn"], ["/trade","Trade"], ["/portfolio","Portfolio"],
 ["/newsletter","Newsletter"], [HUB,"Market Explained"],
] as const;
const moreGroups=[
 {label:"Explore",items:[["/start","Start Here"],["/practice","Practice Arena"],["/courses","Courses"],["/ai-mentor","Learning Mentor"],["/markets","Markets"],["/daily","Daily Practice"]]},
 {label:"Community",items:[["/leaderboard","Leaderboard"],["/reviews","Reviews"]]},
 {label:"Company",items:[["/about","About"],["/contact","Contact"],["/whats-new","What’s New"],["/roadmap","Roadmap"]]},
 {label:"Legal & Trust",items:[["/privacy","Privacy Policy"],["/terms","Terms of Service"],["/about#disclaimer","Educational Disclaimer"]]},
] as const;
// Keep native fallback links while the shared application navigation enhances the header.
const renderNav=(article:boolean)=>{
 const link=([path,label]:readonly [string,string])=>'<a href="'+esc(path)+'"'+(path===HUB?' aria-current="'+(article?"location":"page")+'"':"")+'>'+esc(label)+'</a>';
 const links=navItems.map(link).join("");
 const groups=moreGroups.map(group=>'<div class="more-group"><p class="more-label">'+esc(group.label)+'</p>'+group.items.map(link).join("")+'</div>').join("");
 const more='<details class="more-nav"><summary>More</summary><div class="more-panel">'+groups+'</div></details>';
 const account='<a class="nav-account" href="/auth">Account</a>';
 const logo=brand;
 return '<header class="market-nav-fallback"><nav aria-label="Main navigation"><a class="brand" href="/" aria-label="TradeHQ home">'+logo+'</a><div class="desktop-nav"><div class="navlinks">'+links+'</div>'+more+account+'</div><details class="mobile-nav"><summary>Menu</summary><div class="mobile-panel"><div class="navlinks">'+links+'</div>'+more+account+'</div></details></nav></header>';
};
const styles=String.raw`:root{color-scheme:dark;--market-bg:#0a0a0f;--market-surface:#141419;--market-ink:#f3f4f6;--market-muted:#a8abb4;--market-accent:#00e396;--market-line:#2b2c33}
*{box-sizing:border-box}body{margin:0;background:var(--market-bg);color:var(--market-ink);font-family:Inter,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:16px;line-height:1.5}
main a,footer a,.market-nav-fallback a{color:var(--market-accent);text-underline-offset:4px}main a:focus-visible,footer a:focus-visible,.market-nav-fallback a:focus-visible,.market-nav-fallback summary:focus-visible{outline:2px solid var(--market-accent);outline-offset:4px;border-radius:4px}
header.market-nav-fallback{border-bottom:1px solid var(--market-line);background:var(--market-bg)}
header.market-nav-fallback nav{max-width:1536px;margin:auto;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 24px}
.brand{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;flex-shrink:0;text-decoration:none}
.brand img,.brand svg{width:32px;height:32px;object-fit:contain;display:block}
.desktop-nav,.navlinks{display:flex;align-items:center;gap:4px}
.navlinks a,.more-nav summary,.nav-account{display:flex;align-items:center;min-height:40px;padding:8px 12px;border-radius:12px;color:var(--market-muted);font-size:15px;font-weight:500;text-decoration:none;white-space:nowrap}
.navlinks a:hover,.more-nav summary:hover,.nav-account:hover,.more-panel a:hover{background:var(--market-surface);color:var(--market-ink)}
.navlinks a[aria-current]{color:var(--market-accent);background:color-mix(in srgb,var(--market-accent) 10%,transparent);font-weight:650}
.nav-account{margin-left:8px;border:1px solid var(--market-line);color:var(--market-ink)}
.more-nav{position:relative}
.more-nav summary,.mobile-nav summary{cursor:pointer;list-style:none}
.more-nav summary::-webkit-details-marker,.mobile-nav summary::-webkit-details-marker{display:none}
.more-nav summary::after,.mobile-nav summary::after{content:"";width:7px;height:7px;margin-left:9px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg);margin-bottom:4px}
.more-nav[open]>summary::after,.mobile-nav[open]>summary::after{transform:rotate(225deg);margin-bottom:0}
.more-panel{position:absolute;z-index:10;right:0;top:calc(100% + 8px);width:240px;max-height:calc(100vh - 90px);max-height:calc(100dvh - 90px);overflow-y:auto;overscroll-behavior:contain;padding:6px;border:1px solid var(--market-line);border-radius:12px;background:var(--market-surface);box-shadow:0 12px 30px #0003}
.more-group+.more-group{border-top:1px solid var(--market-line);padding-top:4px;margin-top:4px}
.more-label{margin:4px 8px;color:var(--market-muted);font-size:10px;font-weight:650;letter-spacing:.13em;text-transform:uppercase}
.more-panel a{display:flex;align-items:center;min-height:36px;padding:5px 8px;border-radius:7px;color:var(--market-muted);font-size:14px;line-height:1.4;text-decoration:none}
.more-panel a:hover{background:var(--market-bg)}
.mobile-nav{display:none}
@media(max-width:1279px){
 header.market-nav-fallback nav{position:relative}
 .brand{position:absolute;inset-block-start:12px;inset-inline-start:24px;z-index:1}
 .desktop-nav{display:none}
 .mobile-nav{display:block;width:100%}
 .mobile-nav>summary{display:flex;align-items:center;width:max-content;min-height:44px;margin-inline-start:auto;padding:8px 14px;border:1px solid var(--market-line);border-radius:10px;background:var(--market-surface);color:var(--market-ink);font-size:15px;font-weight:650}
 .mobile-nav[open]>summary{border-color:var(--market-accent)}
 .mobile-panel{display:grid;gap:4px;margin-top:12px;padding:6px;border:1px solid var(--market-line);border-radius:12px;background:var(--market-surface)}
 .mobile-nav .navlinks{display:grid;gap:2px}
 .mobile-nav .navlinks a,.mobile-nav .more-nav summary,.mobile-nav .nav-account{min-height:44px;padding:8px 12px;border-radius:9px}
 .mobile-nav .nav-account{margin-left:0;border:0}
 .mobile-nav .more-panel{position:static;width:auto;max-height:none;box-shadow:none;border:0;border-left:1px solid var(--market-line);border-radius:0;margin-left:12px}
 .mobile-nav .more-panel a{min-height:44px}
}
main h1,main h2,main h3{font-weight:700}main a,footer a{text-decoration:underline}main .sources{list-style:disc}main{line-height:1.7;max-width:940px;margin:auto;padding:64px 24px 56px}.kicker{text-transform:uppercase;letter-spacing:.17em;font-size:12px;color:var(--market-accent);font-weight:650}main h1{font-size:clamp(2.1rem,5.7vw,3.85rem);line-height:1.08;letter-spacing:-.055em;margin:12px 0 18px;max-width:850px}main h2{font-size:1.45rem;line-height:1.35;letter-spacing:-.025em;margin:32px 0 12px}main h3{font-size:1.2rem;line-height:1.35;margin:8px 0 12px}main p,footer p{margin:0 0 16px}.lede{font-size:1.15rem;max-width:680px;color:var(--market-muted)}.muted,.dates{color:var(--market-muted);font-size:.9rem}.card{background:var(--market-surface);border:1px solid var(--market-line);border-radius:22px;padding:clamp(20px,4vw,36px);margin:28px 0}.card h2{margin-top:12px;font-size:clamp(1.65rem,4vw,2.5rem)}.card h2 a{color:var(--market-ink);text-decoration:none}.card h2 a:hover{text-decoration:underline}.button{display:inline-flex;min-height:44px;align-items:center;border-radius:11px;padding:9px 17px;background:var(--market-accent);color:#08140e;font-weight:700;text-decoration:none}.archive{display:grid;gap:12px;list-style:none;padding:0}.archive li{border-bottom:1px solid var(--market-line);padding:12px 0}.archive a{font-size:1.06rem;font-weight:600;color:var(--market-ink);text-decoration:none}.archive a:hover{text-decoration:underline}.article{max-width:730px}.article section p{font-size:1.05rem}.article section{border-top:1px solid var(--market-line);margin-top:30px}.article section:first-of-type{border:0}.sources{padding-left:20px;overflow-wrap:anywhere}.sources li{margin:10px 0}.sourcebox{background:var(--market-surface);border:1px solid var(--market-line);padding:22px;border-radius:16px;margin-top:35px}.sourcebox h2{margin-top:0}.breadcrumb{font-size:14px;margin-bottom:24px}.note{border-left:3px solid var(--market-accent);padding-left:16px;margin:24px 0;color:var(--market-muted)}footer{border-top:1px solid var(--market-line);max-width:1040px;margin:auto;padding:26px 24px 40px;color:var(--market-muted);font-size:14px}footer div{display:flex;flex-wrap:wrap;gap:18px}footer a{color:var(--market-muted)}
.worked-example{margin:20px 0 24px}.worked-example table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:.9rem}.worked-example caption{text-align:left;font-weight:650;margin-bottom:8px}.worked-example th,.worked-example td{padding:9px 6px;text-align:right;border-bottom:1px solid var(--market-line);line-height:1.35}.worked-example th:first-child{text-align:left}.worked-example thead{background:var(--market-surface)}
@media(max-width:560px){main{padding:40px 20px}header.market-nav-fallback nav{padding-inline:20px}.brand{inset-inline-start:20px}.article section p{font-size:1rem}}
@media(prefers-color-scheme:light){:root:not(.market-theme-ready){color-scheme:light;--market-bg:#fafaf9;--market-surface:#fff;--market-ink:#18181b;--market-muted:#555962;--market-accent:#006e4b;--market-line:#e0e2e4}:root:not(.market-theme-ready) .button{background:#006e4b;color:white}}
:root.light{color-scheme:light;--market-bg:#fafaf9;--market-surface:#fff;--market-ink:#18181b;--market-muted:#555962;--market-accent:#006e4b;--market-line:#e0e2e4}.light .button{background:#006e4b;color:white}
.market-nav-ready .market-nav-fallback{display:none}.market-nav-ready body{padding-top:68px}#market-navigation-host{line-height:1.5;color:hsl(var(--foreground))}#market-navigation-host,#market-bottom-navigation{display:none}.market-nav-ready #market-navigation-host,.market-nav-ready #market-bottom-navigation{display:block}
`;
const topicLabel=(p:Publication)=>p.document.version===2?"Bitcoin market mechanics":SERIES[p.document.topic].label;
const eventDate=(p:Publication)=>p.document.version===1?'Event: '+esc(date(p.document.evidence.releasedOn))+' · ':"";
const time=(value:string)=>'<time datetime="'+esc(value)+'">'+esc(date(value))+'</time>';
const pathFor=(p:Publication)=>HUB+"/"+p.slug;
const titleLink=(p:Publication)=>'<a href="'+esc(pathFor(p))+'">'+esc(p.document.title)+'</a>';
function renderArticle(p:Publication) {
 const d=p.document;
 const checked=d.version===2?d.checkedOn:d.evidence.checkedOn;
 const sources='<aside class="sourcebox"><h2>Sources and evidence</h2><p class="muted">Sources checked '+time(checked)+'.</p><ul class="sources">'+d.sources.map(s=>'<li><a href="'+esc(s.url)+'" rel="noopener noreferrer">'+esc(s.label)+'</a></li>').join("")+'</ul></aside>';
 const title='<p class="kicker">'+esc(topicLabel(p))+'</p><h1>'+esc(d.title)+'</h1><p class="lede">'+esc(d.description)+'</p>';
 const reviewer='<br>Editorial approval recorded by '+esc(p.reviewed_by)+' · TradeHQ</p>';
 if(d.version===1){
  const sections=d.sections.map(s=>'<section><h2>'+esc(s.heading)+'</h2>'+s.paragraphs.map(t=>'<p>'+esc(t)+'</p>').join("")+'</section>').join("");
  return '<main class="article"><p class="breadcrumb"><a href="'+HUB+'">Market Explained</a> / Case study</p>'+title+'<p class="dates">Event: '+time(d.evidence.releasedOn)+' · Published: '+time(p.published_at)+reviewer+sections+sources+'<p class="note">Educational only. This case study is not personalized investment advice or a prediction.</p><a class="button" href="'+esc(d.related.path)+'">'+esc(d.related.label)+' →</a><p style="margin-top:24px"><a href="'+HUB+'">← All editions</a></p></main>';
 }
 const sections=d.sections.map(({heading,paragraphs,example})=>{
  const text=paragraphs.map(t=>'<p>'+esc(t)+'</p>');
  const table=example?'<figure class="worked-example"><table><caption>'+esc(example.caption)+'</caption><thead><tr>'+example.columns.map(column=>'<th scope="col">'+esc(column)+'</th>').join("")+'</tr></thead><tbody>'+example.rows.map(row=>'<tr><th scope="row">'+esc(row[0])+'</th>'+row.slice(1).map(cell=>'<td>'+esc(cell)+'</td>').join("")+'</tr>').join("")+'</tbody></table></figure>':"";
  return '<section><h2>'+esc(heading)+'</h2>'+text[0]+table+text.slice(1).join("")+'</section>';
 }).join("");
 const faq='<section><h2>Frequently asked questions</h2>'+d.faq.map(item=>'<h3>'+esc(item.question)+'</h3><p>'+esc(item.answer)+'</p>').join("")+'</section>';
 return '<main class="article"><p class="breadcrumb"><a href="'+HUB+'">Market Explained</a> / Case study</p><article>'+title+
  '<p class="dates">Published and last updated '+time(p.published_at)+reviewer+sections+
  '<p>For the gap between a displayed price and a fill, try a virtual order in the <a href="'+esc(d.related.path)+'">Bitcoin simulator</a>. The exercise demonstrates how a simulated fill is reported. Its chart is separate from the exchange and benchmark example above. For the general term, see <a href="/wiki/flash-crash">what a flash crash means</a>.</p>'+
  faq+sources+'<p class="note">Market education. This example uses hypothetical prices and does not predict a future move.</p></article></main>';
}
export function renderMarketPage(rows:Publication[],slug?:string,preview=false):string|null{
 const meta=marketMeta(rows,slug);if(!meta)return null;
 const p=meta.p, latest=rows[0];
 // The hub summarizes and links; full content lives on its own stable canonical.
 const body=p?renderArticle(p):
 '<main><p class="kicker">TradeHQ · Financial literacy</p><h1>Markets, explained.</h1><p class="lede">Real events. Simple explanations. Understand the financial stories that matter, one carefully selected case study at a time.</p><p class="muted">One edition per week at most. We skip weeks without a worthwhile verified event.</p>'+
 (latest?'<section class="card" aria-label="Latest edition"><p class="kicker">Latest edition · '+esc(topicLabel(latest))+'</p><h2>'+titleLink(latest)+'</h2><p>'+esc(latest.document.description)+'</p><p class="dates">'+eventDate(latest)+'Published: '+esc(date(latest.published_at))+'</p><a class="button" href="'+esc(pathFor(latest))+'">Read the explanation →</a></section>':'<section class="card"><h2>No edition published yet</h2><p>No edition has been approved yet. We will publish only when a qualifying source-backed event passes editorial review.</p><a class="button" href="/learn">Explore existing lessons →</a></section>')+
 (rows.length>1?'<section><h2>Previous editions</h2><ul class="archive">'+rows.slice(1).map(x=>'<li><p class="dates">'+esc(date(x.published_at))+'</p>'+titleLink(x)+'</li>').join("")+'</ul></section>':'')+
 '<section><h2>How to use Market Explained</h2><p>Start with the event, study the underlying concept and work through a simple hypothetical example. Each edition distinguishes observed facts from interpretation, links to its official sources, and explains what the data cannot tell you. No buy or sell signals.</p><a href="/about">About TradeHQ and our educational approach</a></section></main>';
 const breadcrumbs=p?.document.version===2?{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[
  {"@type":"ListItem",position:1,name:"Market Explained",item:DOMAIN+HUB},
  {"@type":"ListItem",position:2,name:p.document.title,item:meta.canonical},
 ]}:null;
 const robots=preview||!meta.index?"noindex, follow":"index, follow, max-image-preview:large";
 const schema=p?{"@context":"https://schema.org","@type":"Article",headline:p.document.title,description:meta.description,mainEntityOfPage:meta.canonical,image:MARKET_SHARE,datePublished:p.published_at,dateModified:p.published_at,author:{"@type":"Organization",name:"TradeHQ",url:DOMAIN+"/about"},publisher:{"@type":"Organization",name:"TradeHQ",url:DOMAIN},inLanguage:"en"}:null;
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(meta.title)+'</title><meta name="description" content="'+esc(meta.description)+'"><meta name="robots" content="'+robots+'"><link rel="canonical" href="'+esc(meta.canonical)+'"><meta property="og:title" content="'+esc(meta.title)+'"><meta property="og:description" content="'+esc(meta.description)+'"><meta property="og:url" content="'+esc(meta.canonical)+'"><meta property="og:type" content="'+(p?"article":"website")+'"><meta property="og:image" content="'+MARKET_SHARE+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(meta.title)+'"><meta name="twitter:description" content="'+esc(meta.description)+'"><meta name="twitter:image" content="'+MARKET_SHARE+'">'+(schema?'<script type="application/ld+json">'+JSON.stringify(breadcrumbs?[schema,breadcrumbs]:schema).replace(/</g,"\\u003c")+'</script>':"")+'<script>try{document.documentElement.classList.toggle("light",localStorage.getItem("theme")==="light")}catch{}document.documentElement.classList.add("market-theme-ready")</script><link rel="stylesheet" href="/market-explained/navigation.css"><style>'+styles+'</style></head><body>'+renderNav(Boolean(p))+'<div id="market-navigation-host"></div>'+body+'<footer><p>TradeHQ · Understand the markets.</p><div><a href="/about">About</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></div></footer><div id="market-bottom-navigation"></div><script type="module" src="/market-explained/navigation.js"></script></body></html>';
}
export function marketSitemap(rows:Publication[]):string{
 const entry=(path:string,lastmod:string)=>"<url><loc>"+esc(DOMAIN+path)+"</loc><lastmod>"+esc(lastmod.slice(0,10))+"</lastmod></url>";
 const urls=rows.length?entry(HUB,rows[0].published_at)+rows.map(p=>entry(pathFor(p),p.published_at)).join(""):"";
 return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls+"</urlset>";
}
