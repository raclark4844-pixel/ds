import { createHash, randomInt, randomUUID } from "node:crypto";
import { z } from "zod";
import type { Sql } from "./db";
import { SMS_CONSENT_DISCLOSURE } from "./sms-disclosure.ts";

type DB = Pick<Sql, "query">;
export const SITES = ["demore", "stormscope", "lead-engine"] as const;
export const ORIGINS: Record<string, (typeof SITES)[number]> = {
  "https://www.demoretechnologysolutions.com": "demore",
  "https://demoretechnologysolutions.com": "demore",
  "https://www.storm-scope.com": "stormscope",
  "https://storm-scope.com": "stormscope",
  "https://www.demoreleadengine.com": "lead-engine",
  "https://demoreleadengine.com": "lead-engine",
};
/** The exact sentences beside the pop-up's two checkboxes (public/signup.js). A test keeps them equal. */
export const EMAIL_DISCLOSURE =
  "Email me news, offers and updates about Demore Technology Solutions, StormScope and Demore Lead Engine. I can unsubscribe at any time.";
export const SMS_DISCLOSURE = SMS_CONSENT_DISCLOSURE;
export const POSTAL_ADDRESS = "Demore Technology Solutions LLC, 6348 Meldon Dr, Mentor, Ohio 44060";
const SITE = "https://www.demoretechnologysolutions.com";

export class UpdatesError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** A US mobile number as +1XXXXXXXXXX, or null. */
export function usPhone(raw: string) {
  const digits = raw.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(digits) ? `+1${digits}` : null;
}

const line = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v.replace(/[\r\n\t]+/g, " "));
export const signupSchema = z
  .object({
    name: line(100).pipe(z.string().min(2, "Enter your name.")),
    company: line(120).default(""),
    email: z.string().trim().toLowerCase().max(254).email("Enter a valid email address."),
    phone: z.string().trim().max(40).default(""),
    emailOk: z.boolean(),
    smsOk: z.boolean(),
    page: line(200).default(""),
    website: z.string().max(200).default(""), // the box people never see
  })
  .refine((v) => v.emailOk || v.smsOk, "Choose email, texts or both.")
  .refine((v) => !v.phone || usPhone(v.phone), "Enter a 10-digit US phone number.")
  .refine((v) => !v.smsOk || v.phone, "Enter a phone number to get texts.");
export type Signup = z.infer<typeof signupSchema>;

export type Mail = {
  to: string;
  subject: string;
  text: string;
  key: string;
  unsubscribe?: string;
};
export type Sender = {
  email: (mail: Mail) => Promise<boolean>;
  /** Null until texting is set up on this site. "stopped" means the person replied STOP. */
  text: ((to: string, body: string) => Promise<"sent" | "failed" | "stopped">) | null;
};

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newCode = () =>
  "DEMORE20-" + Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
export const unsubscribeUrl = (token: string) => `${SITE}/api/unsubscribe?t=${token}`;
export const senderKey = (ip: string) =>
  createHash("sha256").update(`signup:${ip}`).digest("hex").slice(0, 32);

export function codeEmail(row: { name: string; code: string }) {
  return [
    `Hi ${row.name},`,
    "",
    `Your 20% code is ${row.code}`,
    "",
    "You're signed up for updates from Demore Technology Solutions, StormScope and Demore Lead Engine. There's no need to sign up again on our other websites.",
    "",
    "Use it once, on one of these:",
    "- Your first month of a paid StormScope plan. On a yearly plan, the 20% comes off one month's share of the price.",
    "- Demore's own work on your first custom website, automation or software project.",
    "- Demore's own fees on your first Lead Engine quote.",
    "",
    "To use it, reply to this email with your code before you pay or approve a quote. The StormScope checkout page doesn't take codes, so please reply first.",
    "",
    `Offer terms: ${SITE}/terms#signup-offer`,
    "",
    "Didn't sign up? Reply and tell us, and we'll remove you.",
  ].join("\n");
}
export const footer = (token: string) =>
  `\n\n--\nYou get this because you signed up for updates from Demore Technology Solutions.\nUnsubscribe: ${unsubscribeUrl(token)}\n${POSTAL_ADDRESS}`;
export const textMessage = (body: string) =>
  `Demore Technology Solutions: ${body.trim()} Reply STOP to opt out.`;

const WELCOME_TEXT =
  "Demore Technology Solutions: You're signed up for offers and updates. Message frequency varies. Msg & data rates may apply. Reply HELP for help or STOP to opt out.";

type Row = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  code: string;
  unsubscribe_token: string;
  send_code: boolean;
};

/** Saves one sign-up with its permission record, then emails the code. */
export async function signUp(
  sql: DB,
  input: Signup,
  from: { site: (typeof SITES)[number]; sender: string },
  send: Sender,
) {
  if (input.website) return { ok: true, isNew: false }; // A filled-in hidden box is a program: answer as if it worked.
  await sql.query("delete from dts_signup_attempts where at < now() - interval '1 day'");
  const [seen] = await sql.query<{ mine: number; total: number }>(
    "select (count(*) filter (where sender=$1 and at > now() - interval '10 minutes'))::int as mine, count(*)::int as total from dts_signup_attempts",
    [from.sender],
  );
  if (seen.mine >= 5 || seen.total >= 500)
    throw new UpdatesError(429, "Too many tries. Please wait a few minutes.");
  await sql.query("insert into dts_signup_attempts(sender) values($1)", [from.sender]);

  const phone = input.phone ? usPhone(input.phone) : null;
  const source = `${from.site}${input.page.startsWith("/") ? input.page : ""}`;
  // Text permission belongs to one number, so a saved number that has it is only replaced by a number that has it too.
  const id = randomUUID();
  const [row] = await sql.query<Row>(
    `with saved as (
      insert into dts_subscribers as s(id,email,name,company,phone,email_ok,sms_ok,code,source_site,unsubscribe_token)
      values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      on conflict(email) do update set
        name=excluded.name,
        company=coalesce(nullif(excluded.company,''),s.company),
        phone=case when excluded.sms_ok or not s.sms_ok then coalesce(excluded.phone,s.phone) else s.phone end,
        email_ok=s.email_ok or excluded.email_ok,
        sms_ok=s.sms_ok or excluded.sms_ok
      returning *
    ), log as (
      insert into dts_subscriber_events(subscriber_id,kind,contact,disclosure,source)
      select id,'email_opt_in',email,$11,$13 from saved where $6
      union all select id,'sms_opt_in',$5,$12,$13 from saved where $7
    )
    select id,name,email,phone,code,unsubscribe_token,
      (code_sent_at is null or code_sent_at < now() - interval '10 minutes') as send_code from saved`,
    [
      id,
      input.email,
      input.name,
      input.company,
      phone,
      input.emailOk,
      input.smsOk,
      newCode(),
      from.site,
      randomUUID(),
      EMAIL_DISCLOSURE,
      SMS_DISCLOSURE,
      source,
    ],
  );
  const isNew = row.id === id;
  if (!row.send_code) return { ok: true, isNew };
  const mailed = await send.email({
    to: row.email,
    subject: "Your 20% code from Demore Technology Solutions",
    text: codeEmail(row) + footer(row.unsubscribe_token),
    key: `signup-code/${row.id}/${Math.floor(Date.now() / 600_000)}`,
    unsubscribe: unsubscribeUrl(row.unsubscribe_token),
  });
  if (!mailed)
    throw new UpdatesError(
      502,
      "You're on the list, but the code email didn't send. Please try again.",
    );
  await sql.query("update dts_subscribers set code_sent_at=now() where id=$1", [row.id]);
  if (input.smsOk && send.text && phone) {
    if ((await send.text(phone, WELCOME_TEXT)) === "stopped")
      await stopTexts(sql, phone, "carrier");
  }
  return { ok: true, isNew };
}

export async function stopTexts(sql: DB, phone: string, source: string) {
  await sql.query(
    `with s as (update dts_subscribers set sms_ok=false where phone=$1 and sms_ok returning id)
     insert into dts_subscriber_events(subscriber_id,kind,contact,source) select id,'sms_opt_out',$1,$2 from s`,
    [phone, source],
  );
}

/** The link in every email. It stops email; texts stop with STOP or by email request. */
export async function unsubscribe(sql: DB, token: string) {
  if (!z.string().uuid().safeParse(token).success) return false;
  await sql.query(
    `with s as (update dts_subscribers set email_ok=false where unsubscribe_token=$1 and email_ok returning id,email)
     insert into dts_subscriber_events(subscriber_id,kind,contact,source) select id,'email_opt_out',email,'link' from s`,
    [token],
  );
  const found = await sql.query("select 1 from dts_subscribers where unsubscribe_token=$1", [
    token,
  ]);
  return found.length > 0;
}

// Resend's own test addresses never count as people.
const REAL = "email not like '%@resend.dev'";

export async function overview(sql: DB, texting: boolean) {
  const counts = await sql.query(
    `select source_site as site, count(*)::int as people, (count(*) filter (where email_ok))::int as email,
      (count(distinct phone) filter (where sms_ok))::int as sms from dts_subscribers where ${REAL} group by source_site order by source_site`,
  );
  const people = await sql.query(
    `select id,name,company,email,phone,email_ok,sms_ok,code,code_used_for,source_site,created_at from dts_subscribers where ${REAL} order by created_at desc limit 500`,
  );
  const sent = await sql.query(
    `select b.id,b.subject,b.sms_body,b.audience,b.approved_at,
      (count(d.*) filter (where d.status='sent'))::int as sent,(count(d.*) filter (where d.status='failed'))::int as failed,
      (count(d.*) filter (where d.status='skipped'))::int as skipped,
      (count(d.*) filter (where d.status in ('pending','sending')))::int as waiting
     from dts_broadcasts b left join dts_broadcast_deliveries d on d.broadcast_id=b.id group by b.id order by b.approved_at desc limit 20`,
  );
  return { texting, counts, people, sent };
}

export const broadcastSchema = z
  .object({
    id: z.string().uuid(),
    subject: line(150).default(""),
    emailBody: z.string().trim().max(10_000).default(""),
    smsBody: line(300).default(""),
    audience: z.enum(["all", ...SITES]),
    expectEmail: z.number().int().min(0),
    expectSms: z.number().int().min(0),
  })
  .refine((v) => v.emailBody || v.smsBody, "Write an email, a text or both.")
  .refine((v) => !v.emailBody || v.subject, "Add a subject for the email.");

/** Texts go out from 11 AM to 8 PM Eastern, which is 8 AM to 5 PM on the Pacific coast. */
export function textingHours(now = new Date()) {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      hour: "numeric",
      hourCycle: "h23",
    }).format(now),
  );
  return hour >= 11 && hour < 20;
}

/** Records the administrator's approval and lists who will get it. Nothing is sent here. */
export async function approve(
  sql: DB,
  input: z.infer<typeof broadcastSchema>,
  actor: string,
  texting: boolean,
  now = new Date(),
) {
  if (input.smsBody && !texting)
    throw new UpdatesError(409, "Texting isn't set up on this site yet.");
  if (input.smsBody && !textingHours(now))
    throw new UpdatesError(409, "Texts can go out from 11 AM to 8 PM Eastern.");
  const who = `${REAL} and ($1='all' or source_site=$1)`;
  const [n] = await sql.query<{ email: number; sms: number }>(
    `select (count(*) filter (where email_ok))::int as email,(count(distinct phone) filter (where sms_ok))::int as sms from dts_subscribers where ${who}`,
    [input.audience],
  );
  const email = input.emailBody ? n.email : 0;
  const sms = input.smsBody ? n.sms : 0;
  if (email !== input.expectEmail || sms !== input.expectSms)
    throw new UpdatesError(409, "The list changed. Check the new numbers and approve again.");
  if (!email && !sms) throw new UpdatesError(409, "No one on this list has agreed to that yet.");
  await sql.query(
    `with b as (insert into dts_broadcasts(id,subject,email_body,sms_body,audience,approved_by) values($2,$3,$4,$5,$1,$6) on conflict(id) do nothing returning id)
     insert into dts_broadcast_deliveries(broadcast_id,subscriber_id,channel)
     select b.id,s.id,'email' from b, dts_subscribers s where $4<>'' and email_ok and ${who}
     union all select b.id,t.id,'sms' from b,(select distinct on (phone) id from dts_subscribers where $5<>'' and sms_ok and ${who} order by phone,created_at) t`,
    [input.audience, input.id, input.subject, input.emailBody, input.smsBody, actor],
  );
  return { id: input.id };
}

type Job = {
  subscriber_id: string;
  channel: "email" | "sms";
};

/** Sends the next few messages of an approved update. Permission is read again just before each one. */
export async function sendBatch(
  sql: DB,
  id: string,
  send: Sender,
  opts: { size?: number; pauseMs?: number; now?: Date } = {},
) {
  const { size = 20, pauseMs = 550, now = new Date() } = opts;
  // An email can be retried safely (the provider ignores a repeat). A text can't, so an interrupted one is not sent again.
  await sql.query(
    `update dts_broadcast_deliveries set status=case when channel='email' then 'pending' else 'failed' end,
      error=case when channel='email' then '' else 'Interrupted; not sent again' end
     where broadcast_id=$1 and status='sending' and claimed_at < now() - interval '5 minutes'`,
    [id],
  );
  const channels = textingHours(now) && send.text ? ["email", "sms"] : ["email"];
  const jobs = await sql.query<Job>(
    `update dts_broadcast_deliveries d set status='sending',claimed_at=now() from (
       select broadcast_id,subscriber_id,channel from dts_broadcast_deliveries where broadcast_id=$1 and status='pending' and channel=any($3) limit $2 for update skip locked
     ) n where d.broadcast_id=n.broadcast_id and d.subscriber_id=n.subscriber_id and d.channel=n.channel returning d.subscriber_id,d.channel`,
    [id, size, channels],
  );
  const [b] = await sql.query<{ subject: string; email_body: string; sms_body: string }>(
    "select subject,email_body,sms_body from dts_broadcasts where id=$1",
    [id],
  );
  for (const [i, job] of jobs.entries()) {
    if (i && pauseMs) await new Promise((done) => setTimeout(done, pauseMs));
    const [s] = await sql.query<{
      email: string;
      phone: string | null;
      email_ok: boolean;
      sms_ok: boolean;
      unsubscribe_token: string;
    }>("select email,phone,email_ok,sms_ok,unsubscribe_token from dts_subscribers where id=$1", [
      job.subscriber_id,
    ]);
    let status = "skipped";
    if (job.channel === "email" && s.email_ok) {
      const ok = await send.email({
        to: s.email,
        subject: b.subject,
        text: b.email_body + footer(s.unsubscribe_token),
        key: `update/${id}/${job.subscriber_id}`,
        unsubscribe: unsubscribeUrl(s.unsubscribe_token),
      });
      status = ok ? "sent" : "failed";
    } else if (job.channel === "sms" && s.sms_ok && s.phone && send.text) {
      const result = await send.text(s.phone, textMessage(b.sms_body));
      if (result === "stopped") await stopTexts(sql, s.phone, "carrier");
      status = result === "stopped" ? "skipped" : result;
    }
    await sql.query(
      "update dts_broadcast_deliveries set status=$4 where broadcast_id=$1 and subscriber_id=$2 and channel=$3",
      [id, job.subscriber_id, job.channel, status],
    );
  }
  const [left] = await sql.query<{ waiting: number }>(
    "select count(*)::int as waiting from dts_broadcast_deliveries where broadcast_id=$1 and status in ('pending','sending')",
    [id],
  );
  return { handled: jobs.length, waiting: left.waiting };
}

export async function useCode(sql: DB, id: string, usedFor: string) {
  const rows = await sql.query(
    "update dts_subscribers set code_used_for=$2,code_used_at=now() where id=$1 and code_used_for is null returning id",
    [id, usedFor],
  );
  if (!rows.length) throw new UpdatesError(409, "That code was already used.");
}

/** An administrator removes someone who asked by phone, text or email. */
export async function removePerson(sql: DB, id: string) {
  await sql.query(
    `with old as (select id,email,phone,email_ok,sms_ok from dts_subscribers where id=$1),
     s as (update dts_subscribers set email_ok=false,sms_ok=false where id=$1)
     insert into dts_subscriber_events(subscriber_id,kind,contact,source)
     select id,'email_opt_out',email,'administrator' from old where email_ok
     union all select id,'sms_opt_out',phone,'administrator' from old where sms_ok`,
    [id],
  );
}
