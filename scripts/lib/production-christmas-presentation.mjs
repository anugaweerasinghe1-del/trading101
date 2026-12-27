/** Reviewed presentation edits for the exact observed live asset. */
export const LIVE_ASSET = "/assets/index-BJJJAq_N.js";
export const LIVE_SHA256 = "62e3391f80f30e76c5074ac4163ddf22b4ef57117a04371f64625e21398f5c63";
export const LIVE_BYTES = 1385403;
export const PRESENTATION_EDITS = [
  [
    "official-youtube-link",
    '"https://www.youtube.com/channel/UClpr71a-gKsKFM4aoH5YALQ"',
    '"https://www.youtube.com/@thetradehq?sub_confirmation=1"'
  ],
  [
    "original-logo",
    "function lW({className:e,alt:t=\"TradeHQ\"}){return d.jsx(\"img\",{className:e,src:\"/christmas-media/logo.webp\",alt:t,width:32,height:32,style:{objectFit:\"contain\",flexShrink:0}})}",
    "function lW({className:e,alt:t=\"TradeHQ\"}){return d.jsx(\"svg\",{className:e,viewBox:\"0 0 64 64\",width:32,height:32,role:\"img\",\"aria-label\":t,style:{flexShrink:0},dangerouslySetInnerHTML:{__html:\"<defs><linearGradient id=\\\"market-mobile-retired-plate\\\" x1=\\\"0\\\" y1=\\\"0\\\" x2=\\\"0\\\" y2=\\\"1\\\"><stop offset=\\\"0%\\\" stop-color=\\\"#1C1C22\\\"></stop><stop offset=\\\"100%\\\" stop-color=\\\"#0A0A0F\\\"></stop></linearGradient><linearGradient id=\\\"market-mobile-retired-wedge\\\" x1=\\\"0\\\" y1=\\\"1\\\" x2=\\\"1\\\" y2=\\\"0\\\"><stop offset=\\\"0%\\\" stop-color=\\\"#E8ECF1\\\"></stop><stop offset=\\\"100%\\\" stop-color=\\\"#00E396\\\"></stop></linearGradient><linearGradient id=\\\"market-mobile-retired-rim\\\" x1=\\\"0\\\" y1=\\\"0\\\" x2=\\\"0\\\" y2=\\\"1\\\"><stop offset=\\\"0%\\\" stop-color=\\\"#FFFFFF\\\" stop-opacity=\\\"0.08\\\"></stop><stop offset=\\\"55%\\\" stop-color=\\\"#FFFFFF\\\" stop-opacity=\\\"0\\\"></stop></linearGradient></defs><rect x=\\\"2\\\" y=\\\"2\\\" width=\\\"60\\\" height=\\\"60\\\" rx=\\\"14\\\" fill=\\\"url(#market-mobile-retired-plate)\\\"></rect><rect x=\\\"2\\\" y=\\\"2\\\" width=\\\"60\\\" height=\\\"60\\\" rx=\\\"14\\\" fill=\\\"url(#market-mobile-retired-rim)\\\"></rect><path d=\\\"M14 46 L28 22 L36 34 L50 18\\\" fill=\\\"none\\\" stroke=\\\"url(#market-mobile-retired-wedge)\\\" stroke-width=\\\"5\\\" stroke-linecap=\\\"round\\\" stroke-linejoin=\\\"round\\\"></path><circle cx=\\\"50\\\" cy=\\\"18\\\" r=\\\"3.5\\\" fill=\\\"#00E396\\\"></circle>\"}})}"
  ],
  [
    "event-routes",
    "d.jsx(K,{path:Xs.path,element:d.jsx(PG,{})}),d.jsx(K,{path:\"/christmas-leaders\",element:d.jsx(_G,{})}),",
    ""
  ],
  [
    "snow-and-invitation",
    "t!==Xs.path&&d.jsx(dW,{}),t!==Xs.path&&!/^\\/(?:admin|auth|reset-password|newsletter\\/(?:confirm|unsubscribe))(?:\\/|$)/.test(t)&&d.jsx(hW,{}),",
    ""
  ],
  [
    "seasonal-music",
    "d.jsx(cV,{christmas:t===Xs.path||t===\"/christmas-leaders\"?r:void 0})",
    "d.jsx(cV,{})"
  ]
];

export function applyPresentationEdits(source) {
  for (const [name, before, after] of PRESENTATION_EDITS) {
    if (source.split(before).length !== 2) throw new Error("Unexpected presentation anchor: " + name);
    source = source.replace(before, after);
  }
  return source;
}
