import type { RouteMetadataOverride } from "@/lib/routeMetadataOverrides";

/** Shared editorial lead; no authentication, progress or order side effects. */
export function RouteAnswer({ metadata, centered = false }: { metadata: RouteMetadataOverride; centered?: boolean }) {
  return <>
    <p data-route-answer className={`mt-4 text-base leading-relaxed text-muted-foreground max-w-3xl ${centered ? "mx-auto" : ""}`}>{metadata.answer}</p>
    {metadata.example && <p data-route-example className="mt-3 text-sm leading-relaxed text-foreground max-w-3xl">{metadata.example}</p>}
  </>;
}

export function RouteNextActions({ metadata, centered = false }: { metadata: RouteMetadataOverride; centered?: boolean }) {
  if (!metadata.links?.length) return null;
  return <nav data-route-next-actions aria-label="Next learning steps" className={`mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm ${centered ? "justify-center" : ""}`}>
    {metadata.links.map(link => <a key={link.href} href={link.href} className="inline-flex min-h-11 items-center text-primary underline underline-offset-4">{link.label}</a>)}
  </nav>;
}
