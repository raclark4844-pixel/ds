/** Shared product-family copy for showcase pages. Keep claims factual and free of invented metrics. */

export const familyTreeAi = {
  name: "Family Tree AI",
  poweredBy: "Powered by Demore Solutions",
  status: "New",
  summary:
    "An interactive family tree web app for building, reviewing, and privately sharing a family history. Accounts stay isolated, family share links can be revoked, and living relatives stay private.",
  capabilities: [
    "Five interactive display views for exploring the same tree in different layouts.",
    "Google and Apple Sign-In, with private isolated accounts for each user.",
    "Revocable family share links so access can be granted and later withdrawn.",
    "Uploads for GEDCOM, JSON, CSV, or photos of family charts and documents.",
    "One-click “+ Add Previous Family / Earlier Generation” on every person card.",
    "Live Chief of Staff review chat for checking tree updates before they settle.",
    "A Learning AI Tree Assistant that answers questions about the tree.",
  ],
  research:
    "Twice-weekly background sweeps research confirmed deceased lines for earlier generations, country of origin, military or war service, life contributions, and verified public historical photos. When verified records are found, the tree is updated with citations and the account holder is notified. Living family members stay strictly private.",
} as const;

export const coordinatedAiBots = {
  name: "Coordinated AI bots",
  summary:
    "Demore Technology Solutions builds and operates scheduled AI bot teams that continuously research, monitor, and update information across websites, records, and customer workflows. Privacy controls and human approval gates stay in place before consequential changes are published or sent.",
  capabilities: [
    "Scheduled research and monitoring instead of one-off manual checks.",
    "Updates across websites, records, and customer workflows when verified information is found.",
    "Privacy controls that keep private records and living people out of public updates.",
    "Human approval gates so a person reviews consequential changes before they go live.",
  ],
} as const;

export const existingProducts = [
  {
    name: "StormScope",
    status: "Live",
    summary:
      "Storm tracking and a contractor CRM in one app: hail and wind history, leads, job sites, claims, quotes, invoices, and crew schedules.",
    href: "/stormscope" as const,
    label: "Explore StormScope",
  },
  {
    name: "Demore Lead Engine",
    status: "Open by request",
    summary:
      "Contractor lead generation that Demore runs for you, from property sourcing and replies to booked estimates, for $80.00 per qualified lead. Or run your own campaigns, starting at $200 a month.",
    href: "/lead-generation" as const,
    label: "Explore Demore Lead Engine",
  },
  {
    name: "AI Control Center",
    status: "Preview",
    summary:
      "A guided preview of multi-site AI coordination, independent review, approval gates, and monitoring. The demo does not run bots or change a website.",
    href: "/control-center" as const,
    label: "Preview the AI Control Center",
  },
] as const;
