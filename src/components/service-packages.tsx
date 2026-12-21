const packages = [
  {
    name: "Launch",
    fit: "You need a site that explains the business and brings in inquiries.",
    items: [
      "Website or landing pages, designed for phones first",
      "Contact, estimate, or booking form",
      "Basic search setup and conversion tracking",
    ],
  },
  {
    name: "Growth",
    fit: "You have a site and need more of the right people to find it and act.",
    items: [
      "Search, local, and AI-answer visibility work",
      "Service, campaign, and landing page content",
      "Measurement and conversion improvements",
    ],
  },
  {
    name: "Connected",
    fit: "You want the website, follow-up, and daily work to run together.",
    items: [
      "Lead routing, CRM handoffs, and alerts",
      "Assistants and workflows with human approval",
      "Dashboards, portals, or custom tools",
    ],
  },
] as const;

const exclusions = [
  "Domain, hosting, software, and other third-party fees",
  "Ad spend, purchased data, and messaging charges",
  "Changes after launch, or work added after the quote",
  "Copywriting, photography, video, and moving old content",
  "Legal, tax, accessibility, or compliance sign-off",
] as const;

export function ServicePackages() {
  return (
    <div>
      <ul className="grid gap-5 md:grid-cols-3">
        {packages.map((item) => (
          <li key={item.name} className="rounded-xl border border-line bg-surface p-6">
            <h3 className="font-display text-2xl font-semibold tracking-tight">{item.name}</h3>
            <p className="mt-3 text-base leading-relaxed text-muted">{item.fit}</p>
            <ul className="mt-5 list-disc space-y-2 pl-5 text-base leading-relaxed">
              {item.items.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <div className="mt-5 rounded-xl border border-line bg-elevated p-6 sm:p-8">
        <h3 className="font-display text-xl font-semibold tracking-tight">
          Projects start at $400. Your written quote sets the price and scope.
        </h3>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted">
          These are not included unless your quote lists them:
        </p>
        <ul className="mt-4 grid list-disc gap-x-8 gap-y-2 pl-5 text-base leading-relaxed sm:grid-cols-2">
          {exclusions.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
