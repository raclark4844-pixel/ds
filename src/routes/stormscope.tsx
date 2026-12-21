import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Radar,
  CloudHail,
  BellRing,
  Camera,
  MapPinned,
  Route as RouteIcon,
  Users,
  FileText,
  CalendarDays,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/section";
import { JsonLd } from "@/components/json-ld";
import { stormLink } from "@/lib/product-links";
import { pageHead, breadcrumbJsonLd } from "@/lib/seo";

const description =
  "StormScope by Demore gives roofing and exterior contractors live radar, hail and wind history by address, job-site weather, crew alerts and storm evidence sheets.";
export const Route = createFileRoute("/stormscope")({
  head: () =>
    pageHead({
      title: "StormScope | Weather, Hail & Contractor Intelligence",
      description,
      path: "/stormscope",
    }),
  component: StormScope,
});

const features = [
  {
    title: "Live storm map",
    icon: Radar,
    text: "Radar, official weather alerts, hail swaths, wind, storm history and your job sites on one map. Play weather from recent radar into the forecast.",
    slug: "storm-map",
  },
  {
    title: "Hail & wind history",
    icon: CloudHail,
    text: "Search by address, view reported hail and wind nearby and create dated storm evidence sheets with photos and company branding.",
    slug: "hail-and-wind-history",
  },
  {
    title: "Weather alerts",
    icon: BellRing,
    text: "Get notices for nearby storms, official warnings and job-site weather thresholds. Choose supported notification channels and your own limits.",
    slug: "weather-alerts",
  },
  {
    title: "Job sites & claims",
    icon: Camera,
    text: "Keep address, contact, claim details, photos, reports and live conditions together. Import or export job sites.",
    slug: "job-sites-and-photos",
  },
  {
    title: "Canvassing & leads",
    icon: MapPinned,
    text: "Use storm areas to build door lists, log knocks, track inspection and sales stages, and connect doors to job sites.",
    slug: "canvassing",
  },
  {
    title: "Route & drive weather",
    icon: RouteIcon,
    text: "Plan up to 25 stops, view forecasts along your route and use navigation for follow-ups.",
    slug: "route-planning",
  },
  {
    title: "Teams & territories",
    icon: Users,
    text: "Draw territories, assign reps and review team progress; location sharing remains optional.",
    slug: "teams-and-territories",
  },
  {
    title: "Quotes & invoices",
    icon: FileText,
    text: "Create quotes from leads or job sites, share for signature, then convert signed quotes into invoices.",
    slug: "quotes-and-invoices",
  },
  {
    title: "Crew scheduling",
    icon: CalendarDays,
    text: "Review job-site conditions and trade-specific weather planning recommendations for upcoming work.",
    slug: "crew-scheduling",
  },
];

function StormScope() {
  return (
    <main id="main" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "StormScope", path: "/stormscope" },
        ])}
      />
      <section className="grid items-center gap-8 pt-12 sm:pt-20 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="kicker text-volt">A Demore Technology Solutions company</p>
          <h1 className="mt-4 font-display text-[2.4rem] font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            StormScope: <span className="text-volt">know the storm. Know your sites.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
            Storm intelligence, job sites and crew weather alerts for roofing, siding, gutter,
            window and other exterior contractors. Look up reported hail and wind near any U.S.
            address, no account needed.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <a href={stormLink("/hail-history-by-address", "stormscope_page")}>
                Check hail history free
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={stormLink("/", "stormscope_page")}>
                Visit StormScope <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={stormLink("/pricing", "stormscope_page")}>See plans</a>
            </Button>
          </div>
        </div>
        <a
          href={stormLink("/features/storm-map", "stormscope_page")}
          className="block rounded-xl border border-line bg-surface p-4 text-center hover:border-volt"
        >
          <img
            src="/media/stormscope-map.webp"
            alt="StormScope storm map product screenshot"
            width={576}
            height={1247}
            className="mx-auto max-h-[430px] w-auto max-w-full rounded-lg object-contain"
          />
          <p className="mt-3 text-sm text-muted">
            Sample product screen · explore the storm map{" "}
            <ArrowUpRight className="inline size-4" aria-hidden="true" />
          </p>
        </a>
      </section>
      <Section
        title="Storm intelligence first, with the tools to act on it"
        lede="Start with the map, the history and the alerts. The rest is there when your team needs it."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ title, icon: Icon, text, slug }) => (
            <article
              key={slug}
              className="flex flex-col rounded-xl border border-line bg-surface p-5"
            >
              <Icon className="size-6 text-volt" aria-hidden="true" />
              <h3 className="mt-4 font-display text-xl font-semibold">{title}</h3>
              <p className="my-3 text-sm leading-relaxed text-muted">{text}</p>
              <a
                href={stormLink("/features/" + slug, "stormscope_page")}
                className="mt-auto inline-flex min-h-11 items-center gap-2 text-sm font-medium text-volt underline underline-offset-4"
              >
                Explore {title.toLowerCase()}{" "}
                <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
        <p className="mt-5 text-sm text-muted">
          Weather intelligence estimate, not a structural or engineering inspection. Storm reports
          and radar do not prove property damage. Follow official warnings and your own site rules.
        </p>
      </Section>
      <Section
        title="Get started with StormScope"
        lede="Use the website on your computer or phone. See current plans, add-ons and mobile app availability directly on StormScope."
      >
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <a href={stormLink("/pricing", "stormscope_page")}>See plans & add-ons</a>
          </Button>
          <Button asChild variant="outline">
            <a href={stormLink("/mobile-app", "stormscope_page")}>Phone app details</a>
          </Button>
          <Button asChild variant="outline">
            <a href={stormLink("/contact", "stormscope_page")}>Contact StormScope</a>
          </Button>
        </div>
      </Section>
      <Section title="Part of the Demore technology family">
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            to="/platform"
            className="rounded-xl border border-line bg-surface p-5 hover:border-volt"
          >
            <h3 className="font-display text-xl font-semibold">Demore Technology Solutions</h3>
            <p className="mt-2 text-sm text-muted">
              Custom websites, AI and connected growth systems.
            </p>
          </Link>
          <Link
            to="/lead-generation"
            className="rounded-xl border border-line bg-surface p-5 hover:border-volt"
          >
            <h3 className="font-display text-xl font-semibold">Demore Lead Engine</h3>
            <p className="mt-2 text-sm text-muted">
              Property sourcing, campaigns, messages, estimates and deals.
            </p>
          </Link>
        </div>
      </Section>
    </main>
  );
}
