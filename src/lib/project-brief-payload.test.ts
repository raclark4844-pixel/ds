import assert from "node:assert/strict";
import { test } from "node:test";
import { selectedIndustries } from "./industry-selection.ts";
import {
  BRIEF_ERROR,
  fieldsFromStored,
  honeypotFilled,
  initialIndustries,
  initialWants,
  MIN_PROJECT_BUDGET,
  validateProjectBrief,
  type ShortBriefFields,
} from "./project-brief-payload.ts";

const base: ShortBriefFields = {
  industries: ["Landscaping & Outdoor Services", "Other"],
  name: "Ada Lovelace",
  email: "ada@example.com",
  businessName: "Ada Gardens",
  phone: "440-555-0100",
  smsOptIn: false,
  website: "https://example.com",
  city: "Mentor",
  serviceArea: "Lake County",
  wants: ["platform", "leadgen"],
  budget: "400",
  goal: "More qualified estimate requests",
  consent: true,
  reportId: "DTS-1",
  handoffToken: "handoff-token",
};

test("keeps the published $400 minimum", () => {
  assert.equal(MIN_PROJECT_BUDGET, 400);
  assert.equal(BRIEF_ERROR.budget, "Project budget must be at least $400.");
});

test("maps a valid short brief onto the handler's JSON checks", () => {
  const result = validateProjectBrief(base);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  const payload = result.payload;
  assert.deepEqual(selectedIndustries(payload.industries), payload.industries);
  assert.equal(payload.industry, "Landscaping & Outdoor Services | Other");
  assert.equal(payload.consent, true);
  assert.equal(typeof payload.smsOptIn, "boolean");
  assert.equal(payload.smsOptIn, false);
  assert.deepEqual(payload.wants, ["platform", "leadgen"]);
  assert.equal(payload.budget, 400);
  assert.equal(payload.reportId, "DTS-1");
  assert.equal(payload.handoffToken, "handoff-token");
  assert.equal("smsDisclosureVersion" in payload, false);
  assert.equal("company_website" in payload, false);
  assert.equal("features" in payload, false);
});

test("sends a checked SMS box as a boolean and does not invent a disclosure version", () => {
  const result = validateProjectBrief({ ...base, smsOptIn: true });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.payload.smsOptIn, true);
  assert.equal("smsDisclosureVersion" in result.payload, false);
});

test("rejects an empty brief with the draft's error copy", () => {
  const result = validateProjectBrief({
    ...base,
    industries: [],
    name: " ",
    email: "not-an-email",
    wants: [],
    budget: "399",
    consent: false,
  });
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.deepEqual(result.errors, [
    BRIEF_ERROR.contact,
    BRIEF_ERROR.wants,
    BRIEF_ERROR.budget,
    BRIEF_ERROR.consent,
  ]);
  assert.deepEqual(result.invalid, ["industries", "name", "email", "wants", "budget", "consent"]);
});

test("drops unknown industries and keeps a handler-sized budget", () => {
  const result = validateProjectBrief({
    ...base,
    industries: ["Not a real industry", "Pubs"],
    budget: "1250",
    reportId: "",
    handoffToken: " ",
  });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.deepEqual(result.payload.industries, ["Pubs"]);
  assert.equal(result.payload.budget, 1250);
  assert.equal("reportId" in result.payload, false);
  assert.equal("handoffToken" in result.payload, false);
});

test("preselects industry and need the same way inbound links do", () => {
  assert.deepEqual(initialIndustries("Retail & Ecommerce"), ["Retail & Ecommerce"]);
  assert.deepEqual(initialIndustries("Nope"), []);
  assert.deepEqual(initialWants("platform", { platform: ["platform"] }), ["platform"]);
  assert.deepEqual(initialWants(undefined, { platform: ["platform"] }), []);
});

test("restores a saved draft without treating the honeypot as a field", () => {
  assert.equal(honeypotFilled(" https://spam.example "), true);
  assert.equal(honeypotFilled("  "), false);
  const restored = fieldsFromStored(
    { industry: "Pubs | Other", wants: ["website"], name: "Grace", smsOptIn: true, budget: 800 },
    { ...base, industries: ["Hospitality"], wants: ["platform"], name: "", smsOptIn: false },
  );
  assert.deepEqual(restored.industries, ["Pubs", "Other"]);
  assert.deepEqual(restored.wants, ["website"]);
  assert.equal(restored.name, "Grace");
  assert.equal(restored.smsOptIn, true);
  assert.equal(restored.budget, "800");
  assert.equal(restored.reportId, base.reportId);
});
