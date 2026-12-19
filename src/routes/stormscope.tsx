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
import { IRadarSection } from "@/components/product-showcase";
import { Section } from "@/components/section";
import { JsonLd } from "@/components/json-ld";
import { pageHead, breadcrumbJsonLd } from "@/lib/seo";

const STORM = "https://www.storm-scope.com";
const description =
  "StormScope by Demore brings live radar, hail history, job-site weather, storm alerts, canvassing, territories, routes, quotes and crew scheduling together for contractors.";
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
            StormScope: <span className="text-volt">track the storm. Run the job.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
            Weather intelligence and field operations for roofing, siding, gutter, window and other
            exterior contractors — from storm detection and property evidence to canvassing, sales
            and weather-aware crew planning.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <a href={STORM + "/"}>
                Visit StormScope <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={STORM + "/features"}>Explore features</a>
            </Button>
            <Button asChild variant="volt">
              <a href={STORM + "/hail-history-by-address"}>Check hail history</a>
            </Button>
          </div>
        </div>
        <a
          href={STORM + "/features/storm-map"}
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
        title="From the storm to the signed job"
        lede="Explore StormScope’s weather, sales and operations features on the product website."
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
                href={STORM + "/features/" + slug}
                className="mt-auto inline-flex min-h-11 items-center gap-2 text-sm font-medium text-volt underline underline-offset-4"
              >
                Explore {title.toLowerCase()}{" "}
                <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
        <p className="mt-5 text-sm text-muted">
          Storm reports and radar estimates do not prove property damage. StormScope is a planning
          tool, not a substitute for official warnings, inspections or on-site safety decisions.
        </p>
      </Section>
      <Section
        title="Get started with StormScope"
        lede="Use the website on your computer or phone. See current plans, add-ons and mobile app availability directly on StormScope."
      >
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <a href={STORM + "/pricing"}>See plans & add-ons</a>
          </Button>
          <Button asChild variant="outline">
            <a href={STORM + "/mobile-app"}>Phone app details</a>
          </Button>
          <Button asChild variant="outline">
            <a href={STORM + "/contact"}>Contact StormScope</a>
          </Button>
        </div>
      </Section>
      <IRadarSection />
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
