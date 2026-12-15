import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { SMS_CONSENT_DISCLOSURE, SMS_CONSENT_DISCLOSURE_VERSION } from "./sms-disclosure.ts";
import { TURNSTILE_ACTION, TURNSTILE_SCRIPT_SRC } from "./turnstile.ts";
import { validateProjectBrief } from "./project-brief-payload.ts";

function flat(text: string) {
  return text.replace(/\s+/g, " ");
}

test("sms disclosure matches the live terms sentence and a fixed version", () => {
  const terms = flat(readFileSync(new URL("../routes/terms.tsx", import.meta.url), "utf8"));
  const privacy = flat(readFileSync(new URL("../routes/privacy.tsx", import.meta.url), "utf8"));
  assert.equal(SMS_CONSENT_DISCLOSURE_VERSION, "2026-11-30");
  assert.ok(terms.includes(SMS_CONSENT_DISCLOSURE));
  assert.ok(privacy.includes(SMS_CONSENT_DISCLOSURE));
});

test("contact loads Turnstile explicitly and other pages do not", () => {
  const contact = readFileSync(new URL("../routes/contact.tsx", import.meta.url), "utf8");
  const home = readFileSync(new URL("../routes/index.tsx", import.meta.url), "utf8");
  const form = readFileSync(new URL("../components/intake-form.tsx", import.meta.url), "utf8");
  assert.match(contact, /async:\s*true/);
  assert.match(contact, /defer:\s*true/);
  assert.ok(contact.includes("TURNSTILE_SCRIPT_SRC"));
  assert.equal(TURNSTILE_SCRIPT_SRC.includes("render=explicit"), true);
  assert.equal(home.includes("challenges.cloudflare.com"), false);
  assert.equal(home.includes("TURNSTILE_SCRIPT_SRC"), false);
  assert.ok(form.includes("x-turnstile-token"));
  assert.ok(form.includes(TURNSTILE_ACTION) || form.includes("TURNSTILE_ACTION"));
  assert.ok(form.includes("tel:+14409206133") || form.includes("PHONE_TEL"));
  assert.ok(form.includes("ryan@demoretechnologysolutions.com") || form.includes("EMAIL"));
});

test("valid brief payload includes the disclosure version the handler checks", () => {
  const result = validateProjectBrief({
    industries: ["Restaurants"],
    name: "Ada Lovelace",
    email: "ada@example.test",
    businessName: "Analytical Engines",
    phone: "440-555-0100",
    smsOptIn: true,
    website: "https://example.test",
    city: "Mentor",
    serviceArea: "Lake County",
    wants: ["website"],
    budget: "400",
    goal: "More catering inquiries",
    consent: true,
    reportId: "",
    handoffToken: "",
  });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.payload.smsDisclosureVersion, SMS_CONSENT_DISCLOSURE_VERSION);
  assert.equal(result.payload.smsOptIn, true);
  assert.equal(result.payload.consent, true);
  assert.equal(result.payload.budget, 400);
  assert.deepEqual(result.payload.industries, ["Restaurants"]);
  assert.equal(result.payload.reportId, undefined);
});

test("brief validation rejects a short budget and missing consent", () => {
  const result = validateProjectBrief({
    industries: ["Restaurants"],
    name: "Ada",
    email: "ada@example.test",
    businessName: "",
    phone: "",
    smsOptIn: false,
    website: "",
    city: "",
    serviceArea: "",
    wants: ["website"],
    budget: "100",
    goal: "",
    consent: false,
  });
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.ok(result.invalid.includes("budget"));
  assert.ok(result.invalid.includes("consent"));
});
