import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import {
  SMS_CONSENT_DISCLOSURE,
  SMS_CONSENT_DISCLOSURE_VERSION,
} from "../../../src/lib/sms-disclosure.ts";

const ORIGIN = "https://www.demoretechnologysolutions.com";
const MIGRATION = readFileSync(
  new URL("../../../migrations/0015_project_briefs.sql", import.meta.url),
  "utf8",
);

test("project brief migration is idempotent and matches the handler tables", async () => {
  const db = new PGlite();
  try {
    await db.exec(MIGRATION);
    await db.exec(MIGRATION);
    const tables = await db.query<{ tablename: string }>(
      "select tablename from pg_tables where schemaname = 'public' order by tablename",
    );
    assert.deepEqual(
      tables.rows.map((row) => row.tablename),
      [
        "consent_events",
        "project_brief_rate_limits",
        "project_briefs",
        "project_handoffs",
        "project_reports",
      ],
    );

    await db.query(
      `insert into project_brief_rate_limits (project_id, bucket, requests)
       values ('p', date_trunc('minute', CURRENT_TIMESTAMP), 30)`,
    );
    const limited = await db.query(
      `insert into project_brief_rate_limits (project_id, bucket, requests)
       values ('p', date_trunc('minute', CURRENT_TIMESTAMP), 1)
       on conflict (project_id, bucket)
       do update set requests = project_brief_rate_limits.requests + 1
       where project_brief_rate_limits.requests < 30
       returning requests`,
    );
    assert.equal(limited.rows.length, 0);

    await db.exec("insert into project_reports (project_id, report_id) values ('p', 'r1')");
    await assert.rejects(
      db.exec("insert into project_reports (project_id, report_id) values ('p', 'r1')"),
    );

    await db.query(
      `insert into consent_events (
         id, project_id, submission_id, report_id, type, value,
         disclosure_text, disclosure_version, occurred_at, source_origin
       ) values (
         'c1', 'p', 's1', null, 'sms_opt_in', false, 'text', '2026-11-30', now(), $1
       )`,
      [ORIGIN],
    );
    await assert.rejects(
      db.query("update consent_events set value = true where id = 'c1'"),
      /append-only/,
    );
    await assert.rejects(db.query("delete from consent_events where id = 'c1'"), /append-only/);
  } finally {
    await db.close();
  }
});

type Call = { url: string; body: string };

test("project brief handler accepts a valid brief and rejects bot, origin, rate, and disclosure failures", async () => {
  for (const key of Object.keys(process.env)) {
    if (key.startsWith("DATABASE")) delete process.env[key];
  }

  const saved = new Map<string, string | undefined>();
  const setEnv = (key: string, value: string | undefined) => {
    if (!saved.has(key)) saved.set(key, process.env[key]);
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  };

  const calls: Call[] = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const raw = init?.body;
    const body =
      typeof raw === "string"
        ? raw
        : raw instanceof URLSearchParams
          ? raw.toString()
          : raw == null
            ? ""
            : String(raw);
    calls.push({ url, body });
    if (url.includes("/turnstile/v0/siteverify")) {
      const token = new URLSearchParams(body).get("response");
      if (token !== "ok-token") {
        return Response.json({ success: false, hostname: "example.com" });
      }
      return Response.json({
        success: true,
        hostname: "www.demoretechnologysolutions.com",
        action: "project_brief",
      });
    }
    if (url === "https://api.resend.com/emails") return Response.json({ id: "email_test" });
    return new Response("unexpected", { status: 500 });
  };

  const { createServer } = await import("vite");
  const root = fileURLToPath(new URL("../../../", import.meta.url));
  const server = await createServer({
    configFile: false,
    root,
    logLevel: "error",
    appType: "custom",
    server: { middlewareMode: true, hmr: false },
    resolve: { alias: { "@": fileURLToPath(new URL("../../../src", import.meta.url)) } },
  });

  try {
    const route = (await server.ssrLoadModule("/api-server/routes/api/project-brief.post.ts")) as {
      default: (args: { req: Request }) => Promise<Response>;
    };
    const db = (await server.ssrLoadModule("/src/lib/db.ts")) as {
      getSql: () => Promise<{
        query: <T>(text: string, params?: unknown[]) => Promise<T[]>;
      }>;
    };
    const sql = await db.getSql();
    const handler = route.default;

    setEnv("PROJECT_ID", "dts-main");
    setEnv("PROJECT_BRIEF_TO_JSON", JSON.stringify(["briefs@demoretechnologysolutions.com"]));
    setEnv("INDUSTRY_ROUTING_JSON", "{}");
    setEnv("PROJECT_BRIEF_ORIGINS_JSON", JSON.stringify([ORIGIN]));
    setEnv("PROJECT_BRIEF_FROM_EMAIL", "briefs@demoretechnologysolutions.com");
    setEnv("RESEND_API_KEY", "re_test_not_a_real_key");
    setEnv("SMS_CONSENT_DISCLOSURE", SMS_CONSENT_DISCLOSURE);
    setEnv("SMS_CONSENT_DISCLOSURE_VERSION", SMS_CONSENT_DISCLOSURE_VERSION);
    setEnv("TURNSTILE_SECRET_KEY", "turnstile-test-secret-not-real");
    setEnv("CRM_HANDOFF_WEBHOOK_URL", undefined);
    setEnv("PROJECT_BRIEF_TEST_MODE", undefined);

    const brief = {
      industries: ["Restaurants"],
      name: "Ada Lovelace",
      email: "ada@example.test",
      wants: ["website"],
      budget: 400,
      consent: true,
      smsOptIn: true,
      smsDisclosureVersion: SMS_CONSENT_DISCLOSURE_VERSION,
      businessName: "Analytical Engines",
      phone: "440-555-0100",
      goal: "More catering inquiries",
    };

    const post = (body: unknown, headers: Record<string, string> = {}, origin = ORIGIN) =>
      new Request(`${ORIGIN}/api/project-brief`, {
        method: "POST",
        headers: { "content-type": "application/json", origin, ...headers },
        body: JSON.stringify(body),
      });

    const resendCalls = () => calls.filter((call) => call.url === "https://api.resend.com/emails");

    calls.length = 0;
    const wrongOrigin = await handler({
      req: post(brief, { "x-turnstile-token": "ok-token" }, "https://evil.example"),
    });
    assert.equal(wrongOrigin.status, 403);
    assert.equal((await wrongOrigin.json()).error, "ORIGIN_NOT_ALLOWED");
    assert.equal(calls.length, 0);

    calls.length = 0;
    const missingToken = await handler({ req: post(brief) });
    assert.equal(missingToken.status, 403);
    assert.equal((await missingToken.json()).error, "BOT_VERIFICATION_REQUIRED");
    assert.equal(calls.length, 0);

    calls.length = 0;
    const badToken = await handler({ req: post(brief, { "x-turnstile-token": "not-a-token" }) });
    assert.equal(badToken.status, 403);
    assert.equal((await badToken.json()).error, "BOT_VERIFICATION_FAILED");
    assert.equal(resendCalls().length, 0);
    assert.equal(
      calls.some((call) => call.url.includes("siteverify")),
      true,
    );

    calls.length = 0;
    setEnv("PROJECT_ID", "dts-disclosure");
    const mismatch = await handler({
      req: post(
        { ...brief, smsDisclosureVersion: "1999-01-01" },
        { "x-turnstile-token": "ok-token" },
      ),
    });
    assert.equal(mismatch.status, 400);
    assert.equal((await mismatch.json()).error, "SMS_DISCLOSURE_ACKNOWLEDGMENT_REQUIRED");
    assert.equal(resendCalls().length, 0);
    const mismatchRows = await sql.query<{ id: string }>(
      "select id from consent_events where project_id = $1",
      ["dts-disclosure"],
    );
    assert.equal(mismatchRows.length, 0);

    calls.length = 0;
    setEnv("PROJECT_ID", "dts-rate");
    await sql.query(
      `insert into project_brief_rate_limits (project_id, bucket, requests)
       values ($1, date_trunc('minute', CURRENT_TIMESTAMP), 30)`,
      ["dts-rate"],
    );
    const limited = await handler({
      req: post(brief, { "x-turnstile-token": "ok-token" }),
    });
    assert.equal(limited.status, 429);
    assert.equal((await limited.json()).error, "RATE_LIMITED");
    assert.equal(limited.headers.get("retry-after"), "60");
    assert.equal(resendCalls().length, 0);

    calls.length = 0;
    setEnv("PROJECT_ID", "dts-main");
    const accepted = await handler({
      req: post(brief, { "x-turnstile-token": "ok-token" }),
    });
    assert.equal(accepted.status, 200);
    assert.deepEqual(await accepted.json(), { ok: true, reportId: null });
    assert.equal(resendCalls().length, 1);
    const mailed = JSON.parse(resendCalls()[0].body) as {
      from: string;
      to: string[];
      text: string;
    };
    assert.equal(mailed.from, "briefs@demoretechnologysolutions.com");
    assert.deepEqual(mailed.to, ["briefs@demoretechnologysolutions.com"]);
    assert.equal(mailed.text.toLowerCase().includes("exterior"), false);

    const events = await sql.query<{
      disclosure_text: string;
      disclosure_version: string;
      value: boolean;
      source_origin: string;
    }>(
      "select disclosure_text, disclosure_version, value, source_origin from consent_events where project_id = $1",
      ["dts-main"],
    );
    assert.equal(events.length, 1);
    assert.equal(events[0].disclosure_text, SMS_CONSENT_DISCLOSURE);
    assert.equal(events[0].disclosure_version, SMS_CONSENT_DISCLOSURE_VERSION);
    assert.equal(events[0].value, true);
    assert.equal(events[0].source_origin, ORIGIN);
    const briefs = await sql.query<{ submission_id: string }>(
      "select submission_id from project_briefs where project_id = $1",
      ["dts-main"],
    );
    assert.equal(briefs.length, 1);
    const handoffs = await sql.query<{ submission_id: string }>(
      "select submission_id from project_handoffs where project_id = $1",
      ["dts-main"],
    );
    assert.equal(handoffs.length, 0);
  } finally {
    globalThis.fetch = originalFetch;
    for (const [key, value] of saved) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    await server.close();
  }
});
