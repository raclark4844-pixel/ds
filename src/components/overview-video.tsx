import { Section } from "@/components/section";

const VIDEO_ID = "-AFT2LFIRu8";
const VIDEO_TITLE =
  "Demore Technology Solutions: Websites, Automation, StormScope and Lead Engine";
const EMBED_SRC = `https://www.youtube.com/embed/${VIDEO_ID}?rel=0`;
const WATCH_HREF = `https://www.youtube.com/watch?v=${VIDEO_ID}`;

/** Company overview video, placed on the homepage after the hero. */
export function OverviewVideoSection() {
  return (
    <Section
      id="overview-video"
      kicker="Overview"
      title="Watch how Demore Technology Solutions works."
      lede="Demore Technology Solutions is the parent company behind StormScope, Demore Lead Engine, and Custom Services; this overview covers websites, automation, and those two contractor products."
    >
      <div className="relative aspect-video w-full max-w-full overflow-hidden rounded-xl border border-line bg-elevated">
        <iframe
          className="absolute inset-0 h-full w-full border-0"
          src={EMBED_SRC}
          title={VIDEO_TITLE}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
      <p className="mt-4 text-sm leading-relaxed text-muted">
        {"If the player does not load, "}
        <a
          href={WATCH_HREF}
          target="_blank"
          rel="noopener noreferrer"
          className="text-fg underline underline-offset-4 hover:text-volt"
        >
          watch the overview on YouTube
        </a>
        {"."}
      </p>
    </Section>
  );
}
