// Run only against a local Vercel build, never a deployed endpoint:
// npm run build && node --test scripts/verify-report-bundle.mjs
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "node:test";

// Synthetic fixtures, local embedded database, mock all network requests.
const bundle = resolve(process.env.REPORT_TEST_BUNDLE || ".vercel/output/functions/__server.func");
delete process.env.DATABASE_URL;
delete process.env.CONTACT_DATABASE_URL;
process.env.COMPARISON_SIGNING_SECRET = "local-report-test-secret-not-for-production";
process.env.RESEND_API_KEY = "local-mock-resend-key";
process.env.REPORT_FROM_EMAIL = "briefs@demoretechnologysolutions.com";
const mailbox = "ryan@demoretechnologysolutions.com";
const origin = "https://www.demoretechnologysolutions.com";

const ticket = (report) => {
  const body = Buffer.from(JSON.stringify({ v: 1, report })).toString("base64url");
  return (
    body +
    "." +
    createHmac("sha256", process.env.COMPARISON_SIGNING_SECRET).update(body).digest("base64url")
  );
};
const route = (name) =>
  import(pathToFileURL(resolve(bundle, "_routes/api", name + ".mjs")).href).then(
    (mod) => mod.default,
  );
function request(path, body) {
  return {
    req: new Request(origin + "/api/" + path, {
      method: "POST",
      headers: { origin, "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  };
}

const check = {
  id: "title",
  category: "Search foundations",
  label: "Page title",
  offer: "SEO",
  action: "Write a title.",
  effort: "Quick win",
  status: "Detected",
  evidence: "Synthetic Café",
  verify: "View source.",
  improve: "Name the service.",
};
const review = {
  version: 3,
  recordId: "DTS-TEST1234",
  createdAt: "2026-12-18T12:00:00Z",
  current: { url: "https://example.invalid/", title: "Synthetic Café", checks: [check] },
  benchmark: { url: "https://reference.invalid/", title: "Reference", checks: [] },
  industry: {
    id: "general",
    name: "General",
    source: "Synthetic",
    evidence: "",
    journey: "request an estimate",
    conversion: "",
    measure: "",
    sources: [],
    capabilities: [],
  },
  contact: {
    name: "Synthetic Customer",
    company: "Synthetic Café",
    email: "test@example.invalid",
    phone: "555-010-1234",
  },
  categories: [{ name: check.category, detected: 1, total: 1 }],
  recommendations: [],
  offerings: [],
  methodology: "Synthetic public HTML signals only.",
  assistantBrief: "Synthetic website review for local test only",
};

const comparison = {
  reportNumber: "DTS-20261218-TEST01",
  reportDate: "2026-12-18",
  measurementDate: "2026-12-18",
  scoringVersion: "test",
  companyName: "Synthetic Café",
  website: "https://example.invalid/",
  industry: "Other",
  market: "Test market",
  contactName: "Synthetic Customer",
  contactEmail: "test@example.invalid",
  currentTotal: 35,
  competitorAverage: 45,
  marketLeader: 60,
  potential: 70,
  confidence: 40,
  path: "Optimize",
  summary: {
    current: "Test current",
    competitors: "Test competitors",
    strongest: "Test",
    opportunities: "Test",
    holdingBack: "Test",
    demoreCan: "Test",
    nextStep: "Test",
  },
  categories: { seo: 8, geo: 8, conversion: 7, technical: 6, aeo: 2, ux: 2, trust: 1, leadgen: 1 },
  competitors: [],
  competitorSelection: "Synthetic data only",
  capabilities: [],
  tech: {
    platform: "Unknown",
    hosting: "Unknown",
    domainDns: "Unknown",
    analytics: "Unknown",
    crm: "Unknown",
    scheduling: "Unknown",
    marketing: "Unknown",
    confirmed: [],
    unknown: [],
    accessStatus: "Unknown",
    transferability: "Unknown",
    restrictions: "None",
    accessNeeded: "None",
  },
  outlook: {
    current: "Test",
    websiteOnly: "Test",
    platform: "Test",
    maturity: [],
    roadmap: [],
    priorities: [],
  },
  recommendations: [],
  methodology: {
    measured: [],
    detected: [],
    supplied: [],
    sources: [],
    benchmarks: [],
    assumptions: [],
    unknowns: [],
    confidenceNote: "Synthetic fixture",
  },
};

async function pdf(response, status) {
  assert.equal(
    response.status,
    200,
    response.status === 200 ? undefined : await response.clone().text(),
  );
  assert.match(response.headers.get("content-type"), /application\/pdf/);
  assert.match(response.headers.get("content-disposition"), /attachment; filename=".*\.pdf"/);
  assert.equal(response.headers.get("x-internal-email-status"), status);
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.equal(bytes.subarray(0, 5).toString(), "%PDF-");
  assert.ok(bytes.length > 1000);
  assert.match(bytes.toString("latin1").slice(-100), /%%EOF/);
}

test("isolated production bundle: verified PDF assets and both PDF endpoints; follow-up emails do not depend on PDF", async () => {
  assert.ok(existsSync(resolve(bundle, "node_modules/unicode-properties/data.trie")));
  const calls = [];
  let acceptMail = true;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    assert.equal(String(url), "https://api.resend.com/emails", "No other network access permitted");
    calls.push(JSON.parse(options.body));
    return acceptMail
      ? Response.json({ id: "mock-id" })
      : Response.json({ error: "test failure" }, { status: 503 });
  };
  try {
    const followup = await route("lead_followup");
    const followupBody = {
      requestId: "a3d3a58c-7573-4c3c-bc8d-1b77b37c075e",
      name: "TEST Customer",
      company: "Synthetic Café",
      email: "test@example.invalid",
      phone: "555-010-1234",
      goals: "Please contact me about website improvements",
    };
    assert.equal((await followup(request("lead-followup", followupBody))).status, 200);
    assert.deepEqual(calls.at(-1).to, [mailbox]);
    assert.equal(calls.at(-1).reply_to, followupBody.email);
    assert.equal(calls.at(-1).attachments, undefined);

    const websiteReview = await route("website_review_report");
    const reviewBody = { recordId: review.recordId, token: ticket(review) };
    await pdf(await websiteReview(request("website-review-report", reviewBody)), "ok");
    assert.deepEqual(calls.at(-1).to, [mailbox]);
    assert.equal(
      Buffer.from(calls.at(-1).attachments[0].content, "base64").subarray(0, 5).toString(),
      "%PDF-",
    );
    acceptMail = false;
    await pdf(await websiteReview(request("website-review-report", reviewBody)), "failed");
    assert.equal(
      (
        await websiteReview(
          request("website-review-report", { ...reviewBody, token: reviewBody.token + "x" }),
        )
      ).status,
      404,
    );
    assert.equal(
      (
        await followup(
          request("lead-followup", { ...followupBody, requestId: crypto.randomUUID() }),
        )
      ).status,
      503,
    );

    acceptMail = true;
    const comparisonReport = await route("comparison_report");
    const comparisonBody = {
      reportId: comparison.reportNumber,
      token: ticket(comparison),
      email: true,
    };
    await pdf(await comparisonReport(request("comparison-report", comparisonBody)), "ok");
    assert.deepEqual(calls.at(-1).to, [mailbox]);
    assert.deepEqual(calls.at(-2).to, [comparison.contactEmail]);
    acceptMail = false;
    await pdf(await comparisonReport(request("comparison-report", comparisonBody)), "failed");
  } finally {
    globalThis.fetch = originalFetch;
  }
});
