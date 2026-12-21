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
import { AloneOrTogether } from "@/components/alone-or-together";
import { Section } from "@/components/section";
import { JsonLd } from "@/components/json-ld";
import { stormLink } from "@/lib/product-links";
import { cn } from "@/lib/utils";
import { pageHead, breadcrumbJsonLd } from "@/lib/seo";

const description =
  "StormScope is storm tracking and a contractor CRM in one: hail and wind history, leads, job sites, claims, quotes, invoices, routes and crew weather.";
export const Route = createFileRoute("/stormscope")({
  head: () =>
    pageHead({
      title: "StormScope | Storm Tracking & CRM for Contractors",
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

/** The CRM side, each with its own screen from the app. The screens are filled with sample records. */
const crm = [
  {
    image: "sites",
    alt: "StormScope job site list on a phone, with contacts, insurance label, conditions and biggest storm days for each site",
    title: "Every customer and job in one record",
    text: "Each address keeps its contact, claim, photos and storm history together, so the office and the field see the same details.",
    points: [
      "Contacts, insurance carrier and claim contact",
      "Job photos and storm reports attached to the right address",
      "A status for each job, from interested to signed",
      "Import a list from a spreadsheet, or export yours any time",
    ],
    slug: "job-sites-and-photos",
    link: "Explore job sites & claims",
  },
  {
    image: "leads",
    alt: "StormScope canvassing map on a phone with houses marked interested, inspection set and signed, and one sample lead open",
    title: "Leads tracked from first knock to signed",
    text: "Start with the homes under a storm, log each visit on the map, and see what every lead needs next.",
    points: [
      "Log not home, interested, inspection set, quote sent or signed in a tap",
      "Call, text, email, get directions or start a quote from the lead",
      "Give each rep a territory and see results by rep",
      "Plan up to 25 follow-up stops, with the weather at each one",
    ],
    slug: "canvassing",
    link: "Explore canvassing & leads",
  },
  {
    image: "quote",
    alt: "Sample StormScope roofing quote on a phone with line items, a total, a deposit and the customer's acceptance",
    title: "Quotes signed online, then invoiced",
    text: "Write the quote from the lead or job site, then send a link the customer can sign on their phone.",
    points: [
      "Customer and address filled in from the job",
      "Your logo, company details and terms on the page",
      "A signed quote marks the job signed and becomes an invoice in one tap",
      "Add your own payment link from Stripe, Square, PayPal or QuickBooks",
    ],
    slug: "quotes-and-invoices",
    link: "Explore quotes & invoices",
  },
  {
    image: "conditions",
    alt: "StormScope job site conditions on a phone with gusts, rain chance, a 12-hour gust chart and crew limits",
    title: "Crews planned around the weather",
    text: "See live conditions at each job site next to the limits for the work, and move jobs to a better day.",
    points: [
      "Clear, caution or stop calls, with the reason shown",
      "A weather score for every scheduled task",
      "Suggested better days from the 7-day forecast",
      "A log of hours lost to weather and what they cost",
    ],
    slug: "crew-scheduling",
    link: "Explore crew scheduling",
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
            StormScope: <span className="text-volt">know the storm. Run the job.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
            More than a storm app. StormScope tracks the weather, then keeps your leads, job sites,
            claims, quotes, invoices and crews together. Built for roofing, siding, gutter, window
            and other exterior contractors.
          </p>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
            You can look up reported hail and wind near any U.S. address with no account.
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
        title="A contractor CRM, with the storm built in"
        lede="Follow one address from the storm to the signed job without typing it twice."
      >
        <div className="space-y-5">
          {crm.map(({ image, alt, title, text, points, slug, link }, i) => (
            <article
              key={image}
              className={cn(
                "grid items-center gap-6 rounded-xl border border-line bg-surface p-5 sm:p-8 md:gap-12",
                i % 2 === 1 ? "md:grid-cols-[260px_1fr]" : "md:grid-cols-[1fr_260px]",
              )}
            >
              <div>
                <h3 className="font-display text-2xl font-semibold tracking-tight">{title}</h3>
                <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">{text}</p>
                <ul className="mt-5 list-disc space-y-2 pl-5 text-base leading-relaxed">
                  {points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <a
                  href={stormLink("/features/" + slug, "stormscope_page")}
                  className="mt-4 inline-flex min-h-11 items-center gap-2 text-base font-medium text-volt underline underline-offset-4"
                >
                  {link}
                  <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
              <img
                src={`/media/stormscope-${image}.webp`}
                alt={alt}
                width={576}
                height={1247}
                loading="lazy"
                className={cn(
                  "mx-auto h-auto w-full max-w-[260px] rounded-lg border border-line",
                  i % 2 === 1 && "md:order-first",
                )}
              />
            </article>
          ))}
        </div>
        <p className="mt-5 text-sm text-muted">
          Screens show sample names and prices. Map imagery © Esri, Maxar, Earthstar Geographics.
          Some tools need a paid plan.{" "}
          <a
            href={stormLink("/pricing", "stormscope_page")}
            className="text-volt underline underline-offset-4"
          >
            Compare plans
          </a>
        </p>
      </Section>
      <Section
        title="Everything in StormScope"
        lede="Storm tools, job records, sales and crews in one app."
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
      <AloneOrTogether page="stormscope" />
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
