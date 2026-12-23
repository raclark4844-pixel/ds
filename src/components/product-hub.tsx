import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/section";
import { leadLink, stormLink } from "@/lib/product-links";

/** What the company offers: its two products and custom services, given equal weight. */
export function ProductHubSection({ placement = "home_products" }: { placement?: string }) {
  return (
    <Section
      id="our-companies"
      kicker="What we do"
      title="Two contractor products, plus custom work for any business."
      lede="Use StormScope and Demore Lead Engine together or on their own, or hire the team that builds and runs them to create something for you."
    >
      <div className="grid gap-5 lg:grid-cols-3">
        <article className="flex flex-col rounded-xl border border-volt/40 bg-surface p-6 sm:p-8">
          <p className="kicker text-volt">Live · free plan available</p>
          <h3 className="mt-3 font-display text-3xl font-semibold tracking-tight">StormScope</h3>
          <p className="mt-4 text-base leading-relaxed text-muted">
            More than a storm app. StormScope is also a contractor CRM: it keeps your leads, job
            sites, claims, quotes, and crews in one place for roofing and exterior contractors.
          </p>
          <ul className="mt-5 list-disc space-y-2 pl-5 text-base leading-relaxed">
            <li>Live radar, storm alerts, and hail and wind history by address</li>
            <li>Contacts, claim details, photos, and reports kept with each job site</li>
            <li>Door-to-door leads tracked from first knock to signed</li>
            <li>Quotes customers sign online, then turn into invoices</li>
            <li>Sales territories, routes of up to 25 stops, and crew scheduling</li>
          </ul>
          <div className="mt-auto flex flex-col gap-3 pt-7">
            <Button asChild size="lg">
              <a href={stormLink("/hail-history-by-address", placement)}>Check an address free</a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={stormLink("/pricing", placement)}>See plans</a>
            </Button>
          </div>
          <Link
            to="/stormscope"
            className="mt-4 inline-flex min-h-11 items-center self-start text-base text-volt underline underline-offset-4"
          >
            More about StormScope
          </Link>
        </article>
        <article className="flex flex-col rounded-xl border border-line bg-surface p-6 sm:p-8">
          <p className="kicker">$80.00 per qualified lead · no extra cost</p>
          <h3 className="mt-3 font-display text-3xl font-semibold tracking-tight">
            Demore Lead Engine
          </h3>
          <p className="mt-4 text-base leading-relaxed text-muted">
            Contractor lead generation that Demore runs for you: property sourcing, campaigns,
            replies, and booked estimates. Or run your own campaigns, with custom pricing starting
            at $200 a month, plus carrier texting fees and 10¢ per property record.
          </p>
          <ul className="mt-5 list-disc space-y-2 pl-5 text-base leading-relaxed">
            <li>Check which counties and trades are covered</li>
            <li>Tell us your service area, trade, and capacity</li>
            <li>Consent and opt-outs reviewed before any message is sent</li>
          </ul>
          <div className="mt-auto flex flex-col gap-3 pt-7">
            <Button asChild size="lg" variant="outline">
              <a href={leadLink("/coverage", placement)}>Preview your territory</a>
            </Button>
          </div>
          <Link
            to="/lead-generation"
            className="mt-4 inline-flex min-h-11 items-center self-start text-base text-volt underline underline-offset-4"
          >
            More about Lead Engine
          </Link>
        </article>
        <article
          id="custom-services"
          className="flex scroll-mt-40 flex-col rounded-xl border border-volt/40 bg-surface p-6 sm:p-8"
        >
          <p className="kicker text-volt">Any business · quoted in writing</p>
          <h3 className="mt-3 font-display text-3xl font-semibold tracking-tight">
            Custom Services
          </h3>
          <p className="mt-4 text-base leading-relaxed text-muted">
            Websites, automation, and tools built around how your business works. Hire us for one
            piece, or have us connect all of it.
          </p>
          <ul className="mt-5 list-disc space-y-2 pl-5 text-base leading-relaxed">
            <li>New websites, redesigns, and online stores</li>
            <li>Lead follow-up, assistants, and business automation</li>
            <li>Search visibility, dashboards, and customer portals</li>
          </ul>
          <div className="mt-auto flex flex-col gap-3 pt-7">
            <Button asChild size="lg">
              <Link to="/contact">Start a custom project</Link>
            </Button>
          </div>
          <a
            href="/#services"
            className="mt-4 inline-flex min-h-11 items-center self-start text-base text-volt underline underline-offset-4"
          >
            See services and packages
          </a>
        </article>
      </div>
      <p className="mt-5 max-w-3xl text-sm leading-relaxed text-muted">
        Storm reports and radar are weather estimates. They do not prove damage to a property and
        are not a structural or engineering inspection.
      </p>
    </Section>
  );
}
