import { ArrowUpRight } from "lucide-react";
import { leadLink, stormLink } from "@/lib/product-links";

const companies = [
  {
    name: "Demore Technology Solutions",
    href: "https://www.demoretechnologysolutions.com/",
    role: "Parent company",
  },
  {
    name: "StormScope",
    href: stormLink("/", "company_bar"),
    role: "Storm tracking and contractor CRM",
  },
  {
    name: "Demore Lead Engine",
    href: leadLink("/", "company_bar"),
    role: "Lead generation",
  },
] as const;

export function CompanyLinks() {
  return (
    <nav aria-label="Demore technology companies" className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-3 py-1 sm:px-6">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
          Our companies
        </span>
        {companies.map((company) => (
          <a
            key={company.href}
            href={company.href}
            aria-current={company.role === "Parent company" ? "true" : undefined}
            className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-fg underline-offset-4 hover:text-volt hover:underline sm:text-sm"
          >
            {company.name}
            {company.role !== "Parent company" && (
              <ArrowUpRight className="size-3.5 shrink-0 text-volt" aria-hidden="true" />
            )}
          </a>
        ))}
      </div>
    </nav>
  );
}
