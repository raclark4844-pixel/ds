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

export const iRadar = {
  name: "iRadar",
  status: "In progress / In development",
  summary:
    "Property and storm intelligence that combines county parcel data, permit coverage, NOAA storm history, roof-age confidence, and A–D property grading. iRadar is being built to connect with StormScope and Demore contractor workflows.",
  capabilities: [
    "County parcel data for property-level context.",
    "Permit coverage to help distinguish recorded work from unknown roof history.",
    "NOAA storm history for recorded weather near a property.",
    "Roof-age confidence based on the available property and permit signals.",
    "A–D property grading for a clear, comparable review of each property.",
    "Designed to connect with StormScope weather intelligence and Demore contractor workflows.",
  ],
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
    name: "Demore Lead Engine",
    status: "Live",
    summary:
      "Contractor lead sourcing and campaign workspace for properties, conversations, estimates, and deals.",
    href: "/lead-generation" as const,
    label: "Explore Demore Lead Engine",
  },
  {
    name: "StormScope",
    status: "Live",
    summary:
      "Storm, hail, and job-site intelligence for roofing and exterior contractors, from radar and history through canvassing and crew scheduling.",
    href: "/stormscope" as const,
    label: "Explore StormScope",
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
