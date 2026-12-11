import { Helmet } from "react-helmet-async";
import { ChristmasCountdown } from "@/components/christmas/ChristmasCountdown";
import { Navigation } from "@/components/Navigation";
import { christmasSeason } from "@/lib/christmasSeason";
import { SITE_DOMAIN } from "@/lib/constants";

export default function Christmas() {
  const canonical = SITE_DOMAIN + christmasSeason.path;
  return <>
    <Helmet>
      <title>{christmasSeason.title}</title>
      <meta name="robots" content="noindex,follow" />
      <meta name="description" content={christmasSeason.description} />
      <link rel="canonical" href={canonical} />
      <meta property="og:title" content={christmasSeason.title} />
      <meta property="og:description" content={christmasSeason.description} />
      <meta property="og:url" content={canonical} />
    </Helmet>
    <Navigation />
    <main className="pt-16 pb-24"><ChristmasCountdown /></main>
  </>;
}
