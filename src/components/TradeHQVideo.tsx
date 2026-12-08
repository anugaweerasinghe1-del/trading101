import { useCallback, useId, useState } from "react";
import { Play } from "lucide-react";

const videos = {
  simulator: {
    title: "See TradeHQ in action",
    description: "A short preview of placing a simulated order and learning on TradeHQ. No real money is traded.",
    src: "/videos/tradehq-simulator.mp4",
    poster: "/videos/tradehq-simulator.webp",
    width: 960, height: 540, duration: "16 sec",
  },
  candlestick: {
    title: "How to read a candlestick",
    description: "One candle summarizes four prices for a chosen period: the opening price, highest price, lowest price and closing price. In this fictional example, the price opens at $100, reaches $106, falls as low as $98 and closes at $104. The candle is green because the closing price is above the opening price; the order in which the high and low occurred is not shown.",
    src: "/videos/tradehq-candlestick.mp4",
    poster: "/videos/tradehq-candlestick.webp",
    width: 1920, height: 1080, duration: "20 sec",
  },
} as const;

export function TradeHQVideo({ variant }: { variant: keyof typeof videos }) {
  const [playing, setPlaying] = useState(false);
  const titleId = useId();
  const descriptionId = useId();
  const video = videos[variant];
  const startVideo = useCallback((element: HTMLVideoElement | null) => {
    if (!element) return;
    element.focus({ preventScroll: true });
    void element.play().catch(() => { /* Native controls allow another explicit play attempt. */ });
  }, []);
  return (
    <section data-tradehq-video={variant} aria-labelledby={titleId} className="mx-auto my-8 w-full max-w-3xl rounded-2xl border border-border bg-card p-4 sm:p-6">
      <h2 id={titleId} className="text-xl font-semibold text-foreground sm:text-2xl">{video.title}</h2>
      <p id={descriptionId} className="my-3 text-sm leading-relaxed text-muted-foreground">{video.description}</p>
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
        {playing ? (
          <video aria-labelledby={titleId} aria-describedby={descriptionId} className="block h-full w-full object-contain" width={video.width} height={video.height} controls playsInline preload="none" tabIndex={0} ref={startVideo} poster={video.poster}>
            <source src={video.src} type="video/mp4" />
            Your browser does not support MP4 playback. <a href={video.src}>Open the original video</a>.
          </video>
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`Play ${video.title} (${video.duration})`} className="group relative block h-full w-full overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-primary">
            <img src={video.poster} alt="" width={video.width} height={video.height} loading="lazy" decoding="async" className="block h-full w-full object-contain" />
            <span className="absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/25">
              <span className="flex items-center gap-2 rounded-full bg-black/85 px-5 py-3 text-sm font-semibold text-white"><Play className="h-5 w-5" aria-hidden="true" /> Play video</span>
            </span>
            <span className="absolute bottom-3 right-3 rounded bg-black/80 px-2 py-1 text-xs text-white">{video.duration}</span>
          </button>
        )}
      </div>
      {variant === "simulator" && <p className="mt-3 text-xs text-muted-foreground">Original music and sound effects for TradeHQ, synthesized locally from code written with OpenAI Codex.</p>}
      {variant === "candlestick" && <p className="mt-3 text-xs text-muted-foreground">Music: <a className="underline underline-offset-4" href="https://www.scottbuckley.com.au/library/origami/">“Origami” by Scott Buckley</a>, licensed under <a className="underline underline-offset-4" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Excerpt synchronized with the animation.</p>}
      <p className="mt-3 text-xs text-muted-foreground">Educational simulation only. <a href={video.src} className="underline underline-offset-4">Open original video</a>.</p>
    </section>
  );
}
