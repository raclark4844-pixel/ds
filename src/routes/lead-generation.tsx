import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  MapPin,
  Users,
  MessagesSquare,
  CalendarCheck,
  ChartNoAxesCombined,
  FileChartColumn,
  Search,
  Handshake,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AloneOrTogether } from "@/components/alone-or-together";
import { Section } from "@/components/section";
import { JsonLd } from "@/components/json-ld";
import { LeadFollowupForm } from "@/components/lead-followup-form";
import { LEAD_ENGINE_URL, leadLink } from "@/lib/product-links";
import { pageHead, breadcrumbJsonLd } from "@/lib/seo";

const description =
  "Contractor lead generation: Demore runs your campaign for $80.00 per qualified lead, no extra cost, or run your own starting at $200 a month.";
export const Route = createFileRoute("/lead-generation")({
  head: () =>
    pageHead({
      title: "Demore Lead Engine | Contractor Lead Generation",
      description,
      path: "/lead-generation",
    }),
  component: LeadGeneration,
});

const modules = [
  {
    title: "Property lead sourcing",
    icon: Search,
    text: "Search by state, county, city or ZIP code. Narrow by build year, property type, grade and trade. Check available counts before importing.",
    path: "/sourcing",
  },
  {
    title: "Trades & territory coverage",
    icon: MapPin,
    text: "Explore 22 trades, select multiple specialties and check county availability for your service area.",
    path: "/coverage",
  },
  {
    title: "Lead lists & campaigns",
    icon: Users,
    text: "Import property records or your CSV, organize them in folders and assign campaigns to the people who work them.",
    path: "/features/leads-folders",
  },
  {
    title: "Two-way messaging",
    icon: MessagesSquare,
    text: "Review SMS conversations, opt-outs, lead history and AI reply suggestions when enabled. Sourced contacts start unapproved.",
    path: "/features/messages-inbox",
  },
  {
    title: "Estimate scheduling",
    icon: CalendarCheck,
    text: "Offer a booking link with your available times and see upcoming appointments in Today.",
    path: "/features/scheduling",
  },
  {
    title: "Deals & sales pipeline",
    icon: ChartNoAxesCombined,
    text: "Record estimate values, track proposals, negotiations and contracts, and mark jobs won or lost.",
    path: "/features/deals",
  },
  {
    title: "Daily workload",
    icon: Handshake,
    text: "See follow-ups due, unanswered replies and booked estimates across assigned campaigns.",
    path: "/features/overview-today",
  },
  {
    title: "Team access & reporting",
    icon: FileChartColumn,
    text: "Assign campaign permissions and share private read-only customer reports with activity and qualified handoffs.",
    path: "/features/users-reports",
  },
];

const LEAD_ENGINE_APP = `${LEAD_ENGINE_URL}/app?utm_source=demore_parent`;

const previewExamples = [
  {
    name: "Roofing estimate requests",
    industry: "Roofing",
    status: "Current",
    offer: "Roof replacement estimates",
    next: "Review homeowner replies and confirm estimate appointments.",
  },
  {
    name: "Siding replacement inquiries",
    industry: "Siding",
    status: "Draft",
    offer: "Siding replacement estimates",
    next: "Set the service area, qualification questions, and campaign schedule.",
  },
  {
    name: "Window replacement opportunities",
    industry: "Windows",
    status: "Past",
    offer: "Window replacement quotes",
    next: "Review the campaign history and use the findings to plan the next offer.",
  },
];

function LeadEnginePreview() {
  const [view, setView] = useState("All campaigns");
  const choices = ["All campaigns", "Current", "Past"];
  return (
    <div className="rounded-xl border border-volt/30 bg-surface p-5 sm:p-8">
      <p className="kicker text-volt">For viewing purposes only · example campaigns</p>
      <p className="mt-3 max-w-3xl text-sm text-muted">
        This public preview is for viewing purposes only. Visitors cannot create or save campaign
        drafts here. The campaigns shown are fictional examples. Creating campaigns requires an
        authorized login.
      </p>
      <div role="group" aria-label="Preview campaign views" className="mt-6 flex flex-wrap gap-2">
        {choices.map((choice) => (
          <Button
            key={choice}
            variant={view === choice ? "volt" : "outline"}
            aria-pressed={view === choice}
            onClick={() => {
              setView(choice);
            }}
          >
            {choice}
          </Button>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-3" aria-live="polite">
        {previewExamples
          .filter((item) => view === "All campaigns" || item.status === view)
          .map((item) => (
            <article key={item.name} className="rounded-lg border border-line bg-bg p-5">
              <span className="rounded-pill border border-line px-3 py-1 text-xs text-volt">
                {item.status} · Example
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold">{item.name}</h3>
              <p className="mt-2 text-sm text-muted">
                {item.industry} · {item.offer}
              </p>
              <p className="mt-4 border-t border-line pt-4 text-sm">{item.next}</p>
            </article>
          ))}
      </div>
      <LeadFollowupForm />
      <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-5">
        <Button asChild className="whitespace-normal text-center">
          <a href={LEAD_ENGINE_APP}>Authorized users: log in to Demore Lead Engine</a>
        </Button>
        <Button asChild variant="outline">
          <a href="/contact?need=leadgen">Plan a system for my business</a>
        </Button>
      </div>
    </div>
  );
}

function LeadGeneration() {
  return (
    <main id="main" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Demore Lead Engine", path: "/lead-generation" },
        ])}
      />
      <section className="grid gap-8 pt-12 sm:pt-20 lg:grid-cols-[1.25fr_0.75fr] lg:items-center">
        <div>
          <p className="kicker text-volt">A Demore Technology Solutions company</p>
          <h1 className="mt-4 font-display text-[2.4rem] font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Demore Lead Engine: <span className="text-volt">from first lead to signed job.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
            Lead generation for contractors, run by Demore or by your own team. We find properties
            in your service area, follow up with interested homeowners and hand booked estimates to
            your team.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <a href={leadLink("/", "lead_page")}>
                Visit Demore Lead Engine <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={leadLink("/contact", "lead_page")}>Ask about Lead Engine</a>
            </Button>
            <Button asChild variant="volt">
              <a href={LEAD_ENGINE_APP}>
                Open workspace <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </div>
        <a
          href={leadLink("/features/deals", "lead_page")}
          className="block overflow-hidden rounded-xl border border-line bg-surface p-4 hover:border-volt"
        >
          <div className="aspect-[1104/615] w-full overflow-hidden rounded-lg bg-elevated">
            <img
              src="/media/lead-engine-deals.jpg"
              alt="Example Lead Engine deals board with estimates across sales stages"
              width={1104}
              height={615}
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
          <p className="mt-3 text-sm text-muted">
            Product screenshot · sample data · explore the deals board{" "}
            <ArrowUpRight className="inline size-4" aria-hidden="true" />
          </p>
        </a>
      </section>
      <Section
        title="What Lead Engine does"
        lede="Explore the live product’s actual features, with a direct link to each product tour."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {modules.map(({ title, icon: Icon, text, path }) => (
            <article
              key={title}
              className="flex flex-col rounded-xl border border-line bg-surface p-5"
            >
              <Icon className="size-6 text-volt" aria-hidden="true" />
              <h3 className="mt-4 font-display text-xl font-semibold">{title}</h3>
              <p className="my-3 text-sm leading-relaxed text-muted">{text}</p>
              <a
                href={leadLink(path, "lead_page")}
                className="mt-auto inline-flex min-h-11 items-center gap-2 text-sm font-medium text-volt underline underline-offset-4"
              >
                Explore {title.toLowerCase()}{" "}
                <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
        <p className="mt-5 text-sm text-muted">
          Importing a contact does not grant permission to contact them. Review consent and opt-outs
          before sending. County and contact coverage varies.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <a href={leadLink("/industries", "lead_page")}>
            Browse the 22 contractor trades <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </Button>
      </Section>
      <Section title="How you can use Lead Engine today">
        <div className="grid gap-4 md:grid-cols-2">
          <article className="rounded-xl border border-volt/40 bg-surface p-6">
            <p className="kicker text-volt">By request</p>
            <h3 className="mt-3 font-display text-2xl font-semibold">Demore runs it</h3>
            <p className="mt-3 text-lg font-semibold">$80.00 per qualified lead. No extra cost.</p>
            <p className="mt-3 text-muted">
              Agree on your trade, service area, capacity and job criteria. Demore runs the
              campaign, qualifies interest and hands opportunities to your team to quote and close.
              We take a small number of contractors, after a consent and compliance review.
            </p>
            <Button asChild variant="outline" className="mt-5">
              <a href={leadLink("/service-options", "lead_page")}>How managed service works</a>
            </Button>
          </article>
          <article className="rounded-xl border border-line bg-surface p-6">
            <p className="kicker">By request</p>
            <h3 className="mt-3 font-display text-2xl font-semibold">You run it</h3>
            <p className="mt-3 text-lg font-semibold">
              Custom pricing starting at $200 a month, plus carrier texting fees and 10¢ per
              property record.
            </p>
            <p className="mt-3 text-muted">
              Your team builds lists, sends its own campaigns and handles the replies. You are
              responsible for having permission to text each contact. Existing users can sign in.
            </p>
            <Button asChild variant="outline" className="mt-5">
              <a href={leadLink("/contact?mode=in-house", "lead_page")}>
                Ask about running your own
              </a>
            </Button>
          </article>
        </div>
      </Section>
      <AloneOrTogether page="lead" />
      <Section
        title="How property records are used"
        lede="When you run your own campaign, property records are 10¢ each. When Demore runs it, there is no charge for records."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <article className="rounded-xl border border-line bg-surface p-6">
            <h3 className="font-display text-xl font-semibold">Owner and property address</h3>
            <p className="mt-3 text-muted">
              One record for each returned owner and address; this option does not include phone
              details.
            </p>
          </article>
          <article className="rounded-xl border border-line bg-surface p-6">
            <h3 className="font-display text-xl font-semibold">
              Owner, property and contact details
            </h3>
            <p className="mt-3 text-muted">
              A record is used for a home when both a mobile number and an email are returned. Set a
              maximum before importing; unused records return to your balance.
            </p>
          </article>
        </div>
        <Button asChild variant="volt" className="mt-5">
          <a href={leadLink("/pricing", "lead_page")}>
            See Lead Engine pricing <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </Button>
      </Section>
      <Section
        id="preview"
        className="scroll-mt-40"
        title="Explore an example campaign"
        lede="This sample on the parent website is a viewing-only demonstration. Visit Lead Engine for the current workspace and product tours."
      >
        <LeadEnginePreview />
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
            to="/stormscope"
            className="rounded-xl border border-line bg-surface p-5 hover:border-volt"
          >
            <h3 className="font-display text-xl font-semibold">StormScope</h3>
            <p className="mt-2 text-sm text-muted">
              Storm tracking and a contractor CRM: leads, job sites, claims, quotes and crews.
            </p>
          </Link>
        </div>
      </Section>
    </main>
  );
}
