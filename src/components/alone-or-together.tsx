import { ArrowUpRight } from "lucide-react";
import { Section } from "@/components/section";
import { leadLink, stormLink } from "@/lib/product-links";

const products = {
  stormscope: {
    title: "StormScope on its own",
    text: "Storm tracking and a CRM for your leads, job sites, claims, quotes and crews. You don’t need Lead Engine to use it.",
  },
  lead: {
    title: "Lead Engine on its own",
    text: "Demore finds homes in your service area, follows up and hands you the interested ones. You don’t need a StormScope account.",
  },
};

/** How the two products work alone and together, with the page's own product first. */
export function AloneOrTogether({ page }: { page: "stormscope" | "lead" }) {
  const other = page === "stormscope" ? "lead" : "stormscope";
  const link =
    "inline-flex min-h-11 items-center gap-2 text-sm font-medium text-volt underline underline-offset-4";
  return (
    <Section
      title={`Use it alone, or with ${page === "stormscope" ? "Lead Engine" : "StormScope"}`}
      lede="Each has its own website, plans and sign-in. Start with one and add the other when you need it."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {[page, other].map((key) => (
          <article key={key} className="rounded-xl border border-line bg-surface p-6">
            <h3 className="font-display text-xl font-semibold">
              {products[key as keyof typeof products].title}
            </h3>
            <p className="mt-3 text-muted">{products[key as keyof typeof products].text}</p>
          </article>
        ))}
        <article className="rounded-xl border border-volt/40 bg-surface p-6 md:col-span-2">
          <h3 className="font-display text-xl font-semibold">Both together</h3>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-muted">
            <li>Use the same confirmed email on each.</li>
            <li>When a lead is ready for a visit, someone presses Hand off in Lead Engine.</li>
            <li>
              The person receiving it gets a text, and the lead is added to their Job Sites in
              StormScope if it has a street address.
            </li>
          </ol>
          <p className="mt-3 text-muted">Everyone else in the campaign stays in Lead Engine.</p>
          <a
            href={
              page === "stormscope" ? leadLink("/", "stormscope_page") : stormLink("/", "lead_page")
            }
            className={link}
          >
            Visit {page === "stormscope" ? "Demore Lead Engine" : "StormScope"}{" "}
            <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
          </a>
        </article>
      </div>
    </Section>
  );
}
