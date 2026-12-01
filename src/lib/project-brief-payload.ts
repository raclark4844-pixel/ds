import { selectedIndustries } from "./industry-selection.ts";

/** Existing project-brief route. The handler accepts JSON only. */
export const PROJECT_BRIEF_ENDPOINT = "/api/project-brief";

/** Published minimum. Matches the live site and the handler's budget check. */
export const MIN_PROJECT_BUDGET = 400;

export const BRIEF_ERROR = {
  contact: "At least one industry, your name, and email are required.",
  wants: "Select at least one thing you are looking for.",
  budget: "Project budget must be at least $400.",
  consent: "Consent is required to submit the brief.",
  submit: "Submission failed. Please try again.",
} as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type FieldName = "industries" | "name" | "email" | "wants" | "budget" | "consent";

export type ShortBriefFields = {
  industries: readonly string[];
  name: string;
  email: string;
  businessName: string;
  phone: string;
  smsOptIn: boolean;
  website: string;
  city: string;
  serviceArea: string;
  wants: readonly string[];
  budget: string;
  goal: string;
  consent: boolean;
  reportId?: string;
  handoffToken?: string;
};

export type ProjectBriefPayload = {
  industries: string[];
  industry: string;
  name: string;
  email: string;
  businessName: string;
  phone: string;
  website: string;
  city: string;
  serviceArea: string;
  wants: string[];
  budget: number;
  goal: string;
  consent: true;
  smsOptIn: boolean;
  reportId?: string;
  handoffToken?: string;
};

export type BriefValidation =
  | { ok: true; payload: ProjectBriefPayload }
  | { ok: false; errors: string[]; invalid: FieldName[] };

function clip(value: string, max: number) {
  return value.trim().slice(0, max);
}

export function honeypotFilled(value: string) {
  return value.trim().length > 0;
}

export function initialIndustries(industry?: string) {
  return industry ? selectedIndustries([industry]) : [];
}

export function initialWants(
  need: string | undefined,
  known: Readonly<Record<string, readonly string[]>>,
) {
  if (!need) return [];
  return [...(known[need] ?? [])];
}

/**
 * Shape a short-form submission so /api/project-brief's JSON checks can pass:
 * industries via selectedIndustries, wants (at least one), budget >= 400,
 * consent === true, and smsOptIn as a boolean.
 * smsDisclosureVersion is intentionally omitted. That value is the server env
 * SMS_CONSENT_DISCLOSURE_VERSION, which is not published to the page. A checked
 * SMS box still cannot clear that server check until the version is available.
 */
export function validateProjectBrief(fields: ShortBriefFields): BriefValidation {
  const industries = selectedIndustries([...fields.industries]);
  const name = clip(fields.name, 120);
  const email = clip(fields.email, 254);
  const wants = [
    ...new Set(
      fields.wants
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim().slice(0, 200))
        .filter(Boolean),
    ),
  ].slice(0, 30);
  const budget = Number(String(fields.budget).trim());
  const errors: string[] = [];
  const invalid: FieldName[] = [];

  if (!industries.length || !name || !EMAIL.test(email)) {
    errors.push(BRIEF_ERROR.contact);
    if (!industries.length) invalid.push("industries");
    if (!name) invalid.push("name");
    if (!email || !EMAIL.test(email)) invalid.push("email");
  }
  if (!wants.length) {
    errors.push(BRIEF_ERROR.wants);
    invalid.push("wants");
  }
  if (!Number.isFinite(budget) || budget < MIN_PROJECT_BUDGET) {
    errors.push(BRIEF_ERROR.budget);
    invalid.push("budget");
  }
  if (fields.consent !== true) {
    errors.push(BRIEF_ERROR.consent);
    invalid.push("consent");
  }
  if (errors.length) return { ok: false, errors, invalid };

  const reportId = clip(fields.reportId ?? "", 100);
  const handoffToken = clip(fields.handoffToken ?? "", 512);
  const payload: ProjectBriefPayload = {
    industries,
    industry: industries.join(" | "),
    name,
    email,
    businessName: clip(fields.businessName, 160),
    phone: clip(fields.phone, 80),
    website: clip(fields.website, 500),
    city: clip(fields.city, 200),
    serviceArea: clip(fields.serviceArea, 300),
    wants,
    budget,
    goal: clip(fields.goal, 4000),
    consent: true,
    smsOptIn: fields.smsOptIn === true,
  };
  if (reportId) payload.reportId = reportId;
  if (handoffToken) payload.handoffToken = handoffToken;
  return { ok: true, payload };
}

export function fieldsFromStored(stored: unknown, fallback: ShortBriefFields): ShortBriefFields {
  if (!stored || typeof stored !== "object") return fallback;
  const raw = stored as Record<string, unknown>;
  const industries = selectedIndustries(raw.industries ?? raw.industry);
  const wants = Array.isArray(raw.wants)
    ? raw.wants.filter((item): item is string => typeof item === "string")
    : [];
  return {
    industries: industries.length ? industries : fallback.industries,
    wants: wants.length ? wants : fallback.wants,
    name: typeof raw.name === "string" ? raw.name : fallback.name,
    email: typeof raw.email === "string" ? raw.email : fallback.email,
    businessName: typeof raw.businessName === "string" ? raw.businessName : fallback.businessName,
    phone: typeof raw.phone === "string" ? raw.phone : fallback.phone,
    smsOptIn: raw.smsOptIn === true,
    website: typeof raw.website === "string" ? raw.website : fallback.website,
    city: typeof raw.city === "string" ? raw.city : fallback.city,
    serviceArea: typeof raw.serviceArea === "string" ? raw.serviceArea : fallback.serviceArea,
    budget:
      typeof raw.budget === "string" || typeof raw.budget === "number"
        ? String(raw.budget)
        : fallback.budget,
    goal: typeof raw.goal === "string" ? raw.goal : fallback.goal,
    consent: raw.consent === true,
    reportId: fallback.reportId,
    handoffToken: fallback.handoffToken,
  };
}
