import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/section";
import { leadLink, stormLink } from "@/lib/product-links";

/** The two products first, then one card for custom services. */
export function ProductHubSection({ placement = "home_products" }: { placement?: string }) {
  return (
    <Section
      id="our-companies"
      kicker="Our companies"
      title="Two products for exterior contractors, and one team behind them."
      lede="StormScope and Demore Lead Engine each have their own website, plans, and sign-in. Demore Technology Solutions builds and runs both."
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <article className="flex flex-col rounded-xl border border-volt/40 bg-surface p-6 sm:p-8">
          <p className="kicker text-volt">Live · free plan available</p>
          <h3 className="mt-3 font-display text-3xl font-semibold tracking-tight">StormScope</h3>
          <p className="mt-4 text-base leading-relaxed text-muted">
            Storm intelligence for roofing and exterior contractors. See live radar and reported
            hail and wind, keep an eye on your job sites, and get crew weather alerts.
          </p>
          <ul className="mt-5 list-disc space-y-2 pl-5 text-base leading-relaxed">
            <li>Hail and wind history for any U.S. address, with no account</li>
            <li>Dated storm evidence sheets with sources and your photos</li>
            <li>Alerts for hail, wind, lightning, and rain near your job sites</li>
          </ul>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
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
          <p className="kicker">Managed service · by request</p>
          <h3 className="mt-3 font-display text-3xl font-semibold tracking-tight">
            Demore Lead Engine
          </h3>
          <p className="mt-4 text-base leading-relaxed text-muted">
            Contractor lead generation that Demore runs for you: property sourcing, campaigns,
            replies, and booked estimates. Self-service accounts are not open to new customers yet.
          </p>
          <ul className="mt-5 list-disc space-y-2 pl-5 text-base leading-relaxed">
            <li>Check which counties and trades are covered</li>
            <li>Tell us your service area, trade, and capacity</li>
            <li>Consent and opt-outs reviewed before any message is sent</li>
          </ul>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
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
        <article className="flex flex-col gap-5 rounded-xl border border-line bg-surface p-6 sm:p-8 lg:col-span-2 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="kicker">Custom services</p>
            <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight">
              Websites, automation, and connected systems
            </h3>
            <p className="mt-3 text-base leading-relaxed text-muted">
              We also take a limited number of custom projects. Every project is quoted in writing,
              with a $400 minimum.
            </p>
          </div>
          <a
            href="/#services"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 text-base font-medium text-volt underline underline-offset-4"
          >
            See services and packages
            <ArrowUpRight aria-hidden="true" className="size-4" />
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
