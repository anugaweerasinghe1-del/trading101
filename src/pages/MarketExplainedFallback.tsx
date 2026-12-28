import { Helmet } from "react-helmet-async";
/** The live public reader is a server-rendered Pages Function with shared navigation, not an SPA article shell. */
export default function MarketExplainedFallback(){
 return <main className="mx-auto max-w-2xl px-6 py-20 space-y-6"><Helmet><title>Market Explained | TradeHQ</title><meta name="robots" content="noindex,follow"/></Helmet><h1 className="text-4xl font-semibold">Markets, explained.</h1><p className="text-muted-foreground">Read the latest approved financial case studies on TradeHQ.</p><a className="text-primary underline" href={"https://www.thetradehq.com"+window.location.pathname}>Open the published Market Explained page</a><p><a className="text-primary underline" href="/">Return to TradeHQ</a></p></main>;
}
