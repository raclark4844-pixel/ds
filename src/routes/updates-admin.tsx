import { useCallback, useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/seo";

type Site = "demore" | "stormscope" | "lead-engine";
type Person = {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string | null;
  email_ok: boolean;
  sms_ok: boolean;
  code: string;
  code_used_for: string | null;
  source_site: Site;
  created_at: string;
};
type Data = {
  texting: boolean;
  counts: { site: Site; people: number; email: number; sms: number }[];
  people: Person[];
  sent: {
    id: string;
    subject: string;
    sms_body: string;
    audience: string;
    approved_at: string;
    sent: number;
    failed: number;
    skipped: number;
    waiting: number;
  }[];
};
const SITE_NAMES: Record<string, string> = {
  all: "Everyone",
  demore: "Demore Technology Solutions",
  stormscope: "StormScope",
  "lead-engine": "Demore Lead Engine",
};
const USES = {
  stormscope: "StormScope",
  "custom-project": "Custom project",
  "lead-engine": "Lead Engine",
};
const field = "mt-2 block w-full rounded-lg border border-line bg-surface p-3 text-base";

export const Route = createFileRoute("/updates-admin")({
  head: () => {
    const head = pageHead({
      title: "Updates and sign-ups | Demore Technology Solutions",
      description: "Private workspace for sign-ups and customer updates.",
      path: "/updates-admin",
    });
    return { ...head, meta: [...head.meta, { name: "robots", content: "noindex, nofollow" }] };
  },
  component: UpdatesAdmin,
});

async function post(body: unknown) {
  const res = await fetch("/api/admin/updates", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}

export function UpdatesAdmin() {
  const [data, setData] = useState<Data | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [audience, setAudience] = useState("all");
  const [subject, setSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [smsBody, setSmsBody] = useState("");
  const [id, setId] = useState(() => crypto.randomUUID());

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/updates", { cache: "no-store" });
    if (res.status === 401 || res.status === 403)
      return setNotice("Administrator sign-in is required.");
    if (!res.ok) return setNotice("Couldn’t load the list. Refresh to try again.");
    setData(await res.json());
  }, []);
  useEffect(() => {
    void load().catch(() => setNotice("Couldn’t load the list. Refresh to try again."));
  }, [load]);

  async function run(work: () => Promise<string>) {
    setBusy(true);
    setNotice("");
    try {
      setNotice(await work());
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
      await load().catch(() => undefined);
    }
  }

  const chosen = (data?.counts ?? []).filter((c) => audience === "all" || c.site === audience);
  const add = (key: "people" | "email" | "sms") => chosen.reduce((n, c) => n + c[key], 0);
  // One phone can be on two sign-ups, so texts are counted by number.
  const phones = new Set(
    (data?.people ?? [])
      .filter((p) => p.sms_ok && (audience === "all" || p.source_site === audience))
      .map((p) => p.phone),
  ).size;
  const smsPeople = audience === "all" ? phones : add("sms");
  const toEmail = emailBody.trim() ? add("email") : 0;
  const toText = smsBody.trim() ? smsPeople : 0;

  async function deliver(sendId: string) {
    for (;;) {
      const step = await post({ action: "send", id: sendId });
      if (!step.waiting) return "Done. See the results under Sent updates.";
      if (!step.handled)
        return `${step.waiting} still waiting. Texts only go out from 11 AM to 8 PM Eastern. Press Continue sending later.`;
      setNotice(`Sending. ${step.waiting} left. Keep this page open.`);
    }
  }
  const send = () => {
    const parts = [
      toEmail ? `${toEmail} email${toEmail === 1 ? "" : "s"}` : "",
      toText ? `${toText} text${toText === 1 ? "" : "s"}` : "",
    ];
    if (!window.confirm(`Send ${parts.filter(Boolean).join(" and ")} now? This can’t be undone.`))
      return;
    void run(async () => {
      await post({
        action: "approve",
        update: {
          id,
          subject,
          emailBody,
          smsBody,
          audience,
          expectEmail: toEmail,
          expectSms: toText,
        },
      });
      const result = await deliver(id);
      setId(crypto.randomUUID());
      setSubject("");
      setEmailBody("");
      setSmsBody("");
      return result;
    });
  };

  return (
    <main id="main" className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <p className="kicker">Administrator workspace</p>
      <h1 className="mt-4 text-4xl font-semibold">Updates and sign-ups</h1>
      <Link to="/control-center-admin" className="mt-4 inline-block py-2 text-volt">
        ← Control center
      </Link>
      <p role="status" className={notice ? "mt-5 rounded-lg border border-line p-4" : "sr-only"}>
        {notice}
      </p>
      {!data && notice.startsWith("Administrator") ? (
        <Link to="/login" className="mt-4 inline-block py-2 text-volt underline">
          Sign in
        </Link>
      ) : null}
      {data ? (
        <>
          <section className="mt-8 grid gap-4 sm:grid-cols-3">
            {(["demore", "stormscope", "lead-engine"] as const).map((site) => {
              const c = data.counts.find((x) => x.site === site);
              return (
                <div key={site} className="rounded-xl border border-line p-5">
                  <h2 className="font-semibold">{SITE_NAMES[site]}</h2>
                  <p className="mt-2 text-3xl font-semibold">{c?.people ?? 0}</p>
                  <p className="mt-1 text-sm text-muted">
                    {c?.email ?? 0} for email, {c?.sms ?? 0} for texts
                  </p>
                </div>
              );
            })}
          </section>
          {!data.texting ? (
            <p className="mt-6 rounded-lg border border-sun/60 p-4">
              <strong>Texts are off.</strong>{" "}
              <span className="text-muted">
                People can still agree to them. To turn texts on, save TELNYX_API_KEY and
                UPDATES_TEXT_FROM (your registered number, like +14405550123) in this site’s Vercel
                settings, then redeploy.
              </span>
            </p>
          ) : null}

          <section className="mt-10 rounded-xl border border-line p-6">
            <h2 className="text-2xl font-semibold">Send an update</h2>
            <p className="mt-2 text-muted">
              Write it here or paste the wording from your updates bot. Nothing goes out until you
              press Send.
            </p>
            <label className="mt-5 block">
              Who gets it
              <select
                className={field}
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
              >
                {Object.entries(SITE_NAMES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {value === "all" ? label : `Signed up on ${label}`}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-5 block">
              Email subject
              <input
                className={field}
                maxLength={150}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </label>
            <label className="mt-5 block">
              Email
              <textarea
                className={field}
                rows={9}
                maxLength={10000}
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
              />
            </label>
            <p className="mt-1 text-sm text-muted">
              Your mailing address and an unsubscribe link are added for you.
            </p>
            <label className="mt-5 block">
              Text message
              <textarea
                className={field}
                rows={3}
                maxLength={300}
                disabled={!data.texting}
                value={smsBody}
                onChange={(e) => setSmsBody(e.target.value)}
              />
            </label>
            <p className="mt-1 text-sm text-muted">
              Your company name and “Reply STOP to opt out” are added for you. Each text costs
              money.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                variant="outline"
                size="lg"
                disabled={busy || !subject.trim() || !emailBody.trim()}
                onClick={() =>
                  void run(async () => {
                    await post({ action: "test", subject, emailBody });
                    return "Test email sent to you.";
                  })
                }
              >
                Email me a test
              </Button>
              <Button
                size="lg"
                disabled={busy || !(toEmail || toText) || (toEmail > 0 && !subject.trim())}
                onClick={send}
              >
                Send to {toEmail} by email{data.texting ? `, ${toText} by text` : ""}
              </Button>
            </div>
          </section>

          <section className="mt-10">
            <h2 className="text-2xl font-semibold">Sent updates</h2>
            {!data.sent.length ? <p className="mt-3 text-muted">Nothing sent yet.</p> : null}
            <ul className="mt-4 space-y-3">
              {data.sent.map((b) => (
                <li key={b.id} className="rounded-lg border border-line p-4">
                  <p className="font-semibold">{b.subject || b.sms_body}</p>
                  <p className="mt-1 text-sm text-muted">
                    {new Date(b.approved_at).toLocaleString()} · {SITE_NAMES[b.audience]} · {b.sent}{" "}
                    sent, {b.failed} failed, {b.skipped} skipped, {b.waiting} waiting
                  </p>
                  {b.waiting ? (
                    <Button
                      className="mt-3"
                      variant="outline"
                      disabled={busy}
                      onClick={() => void run(() => deliver(b.id))}
                    >
                      Continue sending
                    </Button>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-10">
            <h2 className="text-2xl font-semibold">People</h2>
            <p className="mt-2 text-muted">
              Mark a code as used when you apply the discount. Each code works once. Remove stops
              all email and texts to that person.
            </p>
            {!data.people.length ? <p className="mt-4 text-muted">No sign-ups yet.</p> : null}
            <ul className="mt-4 space-y-3">
              {data.people.map((p) => (
                <li key={p.id} className="rounded-lg border border-line p-4">
                  <p className="font-semibold">
                    {p.name}
                    {p.company ? ` · ${p.company}` : ""}
                  </p>
                  <p className="mt-1 break-all text-sm text-muted">
                    {p.email}
                    {p.phone ? ` · ${p.phone}` : ""} · {SITE_NAMES[p.source_site]} ·{" "}
                    {new Date(p.created_at).toLocaleDateString()}
                  </p>
                  <p className="mt-1 text-sm">
                    Email {p.email_ok ? "yes" : "no"} · Texts {p.sms_ok ? "yes" : "no"} · {p.code}
                    {p.code_used_for
                      ? ` (used: ${USES[p.code_used_for as keyof typeof USES]})`
                      : ""}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    {!p.code_used_for ? (
                      <select
                        aria-label={`Mark ${p.name}'s code as used`}
                        className="min-h-11 rounded-lg border border-line bg-surface px-3 text-sm"
                        value=""
                        disabled={busy}
                        onChange={(e) => {
                          const usedFor = e.target.value as keyof typeof USES;
                          if (
                            !usedFor ||
                            !window.confirm(`Mark ${p.code} as used for ${USES[usedFor]}?`)
                          )
                            return;
                          void run(async () => {
                            await post({ action: "use-code", id: p.id, usedFor });
                            return "Code marked as used.";
                          });
                        }}
                      >
                        <option value="">Mark code as used for…</option>
                        {Object.entries(USES).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    ) : null}
                    {p.email_ok || p.sms_ok ? (
                      <Button
                        variant="outline"
                        disabled={busy}
                        onClick={() => {
                          if (!window.confirm(`Stop all email and texts to ${p.name}?`)) return;
                          void run(async () => {
                            await post({ action: "remove", id: p.id });
                            return `${p.name} won’t get any more updates.`;
                          });
                        }}
                      >
                        Remove
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : null}
    </main>
  );
}
