import { selectedIndustries } from "./industry-selection.ts";
import { SMS_CONSENT_DISCLOSURE_VERSION } from "./sms-disclosure.ts";

/** Existing project-brief route. The handler accepts JSON only. */
export const PROJECT_BRIEF_ENDPOINT = "/api/project-brief";

/** Published minimum. Matches the live site and the handler's budget check. */
export const MIN_PROJECT_BUDGET = 400;

export const BRIEF_ERROR = {
  contact: "At least one industry, your name, and email are required.",
  wants: "Select at least one thing you are looking for.",
  budget: "Project budget must be at least $400.",
  consent: "Consent is required to submit the brief.",
  bot: "Complete the bot check, then submit again.",
  unconfigured: "The bot check is not configured on this build.",
  submit: "The brief could not be sent. Call or email instead.",
} as const;

const ERROR_BY_CODE: Record<string, string> = {
  BOT_VERIFICATION_REQUIRED: BRIEF_ERROR.bot,
  BOT_VERIFICATION_FAILED: "The bot check failed. Complete it again, then submit.",
  BOT_VERIFICATION_UNAVAILABLE: "The bot check is unavailable. Call or email instead.",
  ORIGIN_NOT_ALLOWED: "This page cannot submit the brief from here. Call or email instead.",
  RATE_LIMITED: "Too many briefs were sent just now. Wait a minute, or call or email.",
  SMS_DISCLOSURE_ACKNOWLEDGMENT_REQUIRED:
    "The text-message consent text is out of date. Refresh the page, or call or email.",
  SMS_CONSENT_EVIDENCE_REQUIRED:
    "Text-message consent could not be recorded. Call or email instead.",
  INVALID_PROJECT_BRIEF: "Check the required fields and submit again.",
  CONFIGURATION_UNAVAILABLE: "The project brief is not available right now. Call or email instead.",
  UNAPPROVED_CRM_DESTINATION:
    "The project brief is not available right now. Call or email instead.",
  INVALID_CRM_CONFIGURATION: "The project brief is not available right now. Call or email instead.",
  INVALID_ROUTING_CONFIGURATION:
    "The project brief is not available right now. Call or email instead.",
  INVALID_ORIGIN_CONFIGURATION:
    "The project brief is not available right now. Call or email instead.",
  EMAIL_DELIVERY_FAILED: "The brief could not be emailed. Call or email instead.",
  PROJECT_BRIEF_UNAVAILABLE: "The project brief is not available right now. Call or email instead.",
  REPORT_NOT_FOUND: "That report could not be continued. Call or email instead.",
  INVALID_HANDOFF: "That report link is not valid. Call or email instead.",
  HANDOFF_SCOPE_MISMATCH: "That report could not be continued. Call or email instead.",
};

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
  smsDisclosureVersion: string;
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

export async function briefErrorFromResponse(response: Response): Promise<string> {
  const data = (await response.json().catch(() => null)) as { error?: unknown } | null;
  const code = data && typeof data.error === "string" ? data.error : "";
  return ERROR_BY_CODE[code] ?? BRIEF_ERROR.submit;
}

/**
 * Shape a short-form submission so /api/project-brief's JSON checks can pass:
 * industries via selectedIndustries, wants (at least one), budget >= 400,
 * consent === true, smsOptIn as a boolean, and smsDisclosureVersion equal to
 * SMS_CONSENT_DISCLOSURE_VERSION.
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
    smsDisclosureVersion: SMS_CONSENT_DISCLOSURE_VERSION,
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
