import { INTERNAL_TO, mailConfig } from "./report-mail-copy";
import type { Mail, Sender } from "./updates";

async function email(mail: Mail) {
  const cfg = mailConfig();
  if (!cfg.apiKey) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": mail.key,
      },
      body: JSON.stringify({
        from: cfg.from.includes("<") ? cfg.from : `Demore Technology Solutions <${cfg.from}>`,
        to: [mail.to],
        reply_to: INTERNAL_TO[0],
        subject: mail.subject,
        text: mail.text,
        ...(mail.unsubscribe && {
          headers: {
            "List-Unsubscribe": `<${mail.unsubscribe}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        }),
      }),
      signal: AbortSignal.timeout(8000),
    });
    await res.body?.cancel();
    if (!res.ok) console.error("[updates] email rejected", res.status);
    return res.ok;
  } catch {
    console.error("[updates] email failed");
    return false;
  }
}

/** Sends through Telnyx once TELNYX_API_KEY and UPDATES_TEXT_FROM (the registered number) are saved in Vercel. */
function texting(): Sender["text"] {
  const key = process.env.TELNYX_API_KEY?.trim();
  const from = process.env.UPDATES_TEXT_FROM?.trim();
  if (!key || !from || !/^\+1\d{10}$/.test(from)) return null;
  return async (to, text) => {
    try {
      const res = await fetch("https://api.telnyx.com/v2/messages", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to, text }),
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        await res.body?.cancel();
        return "sent";
      }
      const body = (await res.json().catch(() => null)) as { errors?: { code?: string }[] } | null;
      const code = String(body?.errors?.[0]?.code ?? "");
      console.error("[updates] text rejected", res.status, code);
      return code === "40300" ? "stopped" : "failed"; // 40300: this person replied STOP.
    } catch {
      console.error("[updates] text failed");
      return "failed";
    }
  };
}

export const sender = (): Sender => ({ email, text: texting() });

/** Tells the owner someone signed up. Contact details stay on the private page. */
export const notifyOwner = (site: string) =>
  email({
    to: INTERNAL_TO[0],
    subject: "New sign-up for updates",
    text: `Someone signed up for updates and the 20% offer on the ${site} website.\n\nSee who: https://www.demoretechnologysolutions.com/updates-admin`,
    key: `signup-notice/${crypto.randomUUID()}`,
  });
