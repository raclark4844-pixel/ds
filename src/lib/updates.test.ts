import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Sql } from "./db";
import {
  EMAIL_DISCLOSURE,
  SMS_DISCLOSURE,
  approve,
  broadcastSchema,
  footer,
  overview,
  removePerson,
  sendBatch,
  signUp,
  signupSchema,
  textingHours,
  unsubscribe,
  usPhone,
  useCode,
  type Mail,
  type Sender,
} from "./updates.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const DAY = new Date("2026-12-21T18:00:00Z"); // 1 PM Eastern
const NIGHT = new Date("2026-12-22T03:00:00Z"); // 10 PM Eastern

async function setup() {
  const db = new PGlite();
  await db.exec(read("../../migrations/0016_updates_signup.sql"));
  const sql = {
    query: async <T>(q: string, p?: unknown[]) => (await db.query<T>(q, p)).rows,
  } as Pick<Sql, "query">;
  const mails: Mail[] = [];
  const texts: { to: string; body: string }[] = [];
  const send: Sender = {
    email: async (m) => (mails.push(m), true),
    text: async (to, body) => (texts.push({ to, body }), "sent"),
  };
  const join = (
    over: object = {},
    site: "demore" | "stormscope" | "lead-engine" = "demore",
    sender: string = randomUUID(),
  ) =>
    signUp(
      sql,
      signupSchema.parse({
        name: "Pat Sample",
        email: "pat@example.com",
        emailOk: true,
        smsOk: false,
        ...over,
      }),
      { site, sender },
      send,
    );
  const one = async <T>(q: string) => (await sql.query<T>(q))[0];
  return { db, sql, mails, texts, send, join, one };
}

test("the pop-up shows the exact permission wording that is saved", () => {
  const popup = read("../../public/signup.js");
  assert.ok(popup.includes(JSON.stringify(EMAIL_DISCLOSURE)));
  assert.ok(popup.includes(JSON.stringify(SMS_DISCLOSURE)));
  assert.ok(
    !/checked(?!\b[^>]*\bfunction)/.test(
      popup.slice(popup.indexOf("var FORM"), popup.indexOf("var dialog")),
    ),
  );
});

test("the form needs a way to reach the person and a choice", () => {
  const ok = (v: object) =>
    signupSchema.safeParse({ name: "Pat", email: "a@b.co", emailOk: true, smsOk: false, ...v })
      .success;
  assert.ok(ok({}));
  assert.ok(!ok({ emailOk: false }));
  assert.ok(!ok({ smsOk: true }));
  assert.ok(ok({ smsOk: true, emailOk: false, phone: "(440) 555-0123" }));
  assert.ok(!ok({ phone: "123" }));
  assert.equal(usPhone("1-440-555-0123"), "+14405550123");
  assert.equal(usPhone("140-555-0123"), null);
});

test("signing up emails one code, records permission and can't be used to spam someone", async () => {
  const t = await setup();
  assert.equal((await t.join({ company: "Sample Co" }, "stormscope")).isNew, true);
  assert.equal((await t.join({ email: "PAT@example.com" }, "lead-engine")).isNew, false);
  assert.equal(t.mails.length, 1);
  assert.match(t.mails[0].text, /DEMORE20-[A-Z2-9]{8}/);
  assert.match(t.mails[0].text, /6348 Meldon Dr/);
  const row = await t.one<{ n: number; company: string; source_site: string }>(
    "select count(*) over()::int as n,company,source_site from dts_subscribers",
  );
  assert.deepEqual([row.n, row.company, row.source_site], [1, "Sample Co", "stormscope"]);
  const event = await t.one<{ disclosure: string }>(
    "select disclosure from dts_subscriber_events order by id limit 1",
  );
  assert.equal(event.disclosure, EMAIL_DISCLOSURE);
  assert.equal(t.texts.length, 0);
  await t.db.close();
});

test("a filled hidden box saves nothing, and one sender is limited", async () => {
  const t = await setup();
  await t.join({ website: "spam" });
  assert.equal((await t.sql.query("select 1 from dts_subscribers")).length, 0);
  for (let i = 0; i < 5; i++) await t.join({ email: `p${i}@example.com` }, "demore", "same");
  await assert.rejects(t.join({ email: "p9@example.com" }, "demore", "same"), /Too many/);
  await t.db.close();
});

test("text permission stays with the number that gave it", async () => {
  const t = await setup();
  await t.join({ smsOk: true, phone: "4405550123" });
  assert.match(t.texts[0].body, /STOP/);
  await t.join({ phone: "4405550199" });
  assert.equal(
    (await t.one<{ phone: string }>("select phone from dts_subscribers")).phone,
    "+14405550123",
  );
  await t.db.close();
});

test("a failed code email can be tried again", async () => {
  const t = await setup();
  const good = t.send.email;
  t.send.email = async () => false;
  await assert.rejects(t.join(), /didn't send/);
  t.send.email = good;
  await t.join();
  assert.equal(t.mails.length, 1);
  await t.db.close();
});

test("an approved update goes once to people who agreed, by the way they agreed", async () => {
  const t = await setup();
  await t.join({ email: "email@example.com" });
  await t.join({ email: "both@example.com", smsOk: true, phone: "4405550101" }, "stormscope");
  await t.join({ email: "text@example.com", emailOk: false, smsOk: true, phone: "4405550102" });
  await t.join({
    email: "samephone@example.com",
    emailOk: false,
    smsOk: true,
    phone: "4405550102",
  });
  await t.join({ email: "leaver@example.com" });
  await t.join({ email: "delivered@resend.dev" });
  t.mails.length = t.texts.length = 0;
  const id = randomUUID();
  const update = broadcastSchema.parse({
    id,
    subject: "News",
    emailBody: "Hello",
    smsBody: "Hello.",
    audience: "all",
    expectEmail: 3,
    expectSms: 2,
  });
  await assert.rejects(
    approve(t.sql, { ...update, expectEmail: 9 }, "admin", true, DAY),
    /list changed/,
  );
  await assert.rejects(approve(t.sql, update, "admin", false, DAY), /isn't set up/);
  await assert.rejects(approve(t.sql, update, "admin", true, NIGHT), /11 AM/);
  await approve(t.sql, update, "admin", true, DAY);
  await approve(t.sql, update, "admin", true, DAY); // A double press adds nothing.
  const { unsubscribe_token } = await t.one<{ unsubscribe_token: string }>(
    "select unsubscribe_token from dts_subscribers where email='leaver@example.com'",
  );
  assert.equal(await unsubscribe(t.sql, unsubscribe_token), true);
  const night = await sendBatch(t.sql, id, t.send, { pauseMs: 0, now: NIGHT });
  assert.equal(t.texts.length, 0);
  assert.equal(night.waiting, 2);
  await sendBatch(t.sql, id, t.send, { pauseMs: 0, now: DAY });
  await sendBatch(t.sql, id, t.send, { pauseMs: 0, now: DAY });
  assert.deepEqual(t.mails.map((m) => m.to).sort(), ["both@example.com", "email@example.com"]);
  assert.deepEqual(t.texts.map((m) => m.to).sort(), ["+14405550101", "+14405550102"]);
  assert.ok(t.mails.every((m) => m.unsubscribe && m.text.includes("Unsubscribe: ")));
  const seen = await overview(t.sql, true);
  assert.deepEqual([seen.sent[0].sent, seen.sent[0].skipped, seen.sent[0].waiting], [4, 1, 0]);
  assert.equal(seen.people.length, 5);
  await t.db.close();
});

test("STOP reported by the carrier turns texts off for that number", async () => {
  const t = await setup();
  await t.join({ smsOk: true, phone: "4405550123" });
  const id = randomUUID();
  await approve(
    t.sql,
    broadcastSchema.parse({ id, smsBody: "Hi", audience: "all", expectEmail: 0, expectSms: 1 }),
    "admin",
    true,
    DAY,
  );
  await sendBatch(t.sql, id, { ...t.send, text: async () => "stopped" }, { pauseMs: 0, now: DAY });
  assert.equal(
    (await t.one<{ sms_ok: boolean }>("select sms_ok from dts_subscribers")).sms_ok,
    false,
  );
  await t.db.close();
});

test("a code works once, and removing someone stops everything", async () => {
  const t = await setup();
  await t.join({ smsOk: true, phone: "4405550123" });
  const { id } = await t.one<{ id: string }>("select id from dts_subscribers");
  await useCode(t.sql, id, "stormscope");
  await assert.rejects(useCode(t.sql, id, "lead-engine"), /already used/);
  await removePerson(t.sql, id);
  const row = await t.one<{ email_ok: boolean; sms_ok: boolean }>(
    "select email_ok,sms_ok from dts_subscribers",
  );
  assert.deepEqual(row, { email_ok: false, sms_ok: false });
  assert.equal(
    (await t.sql.query("select 1 from dts_subscriber_events where kind like '%opt_out'")).length,
    2,
  );
  await t.db.close();
});

test("texting hours and footer", () => {
  assert.equal(textingHours(DAY), true);
  assert.equal(textingHours(NIGHT), false);
  assert.match(footer("x"), /Unsubscribe/);
});
