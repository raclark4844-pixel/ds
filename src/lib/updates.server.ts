import { INTERNAL_TO, mailConfig } from "./report-mail-copy";
import { usPhone, type Mail, type Sender, type Signup } from "./updates";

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
  const from = usPhone(process.env.UPDATES_TEXT_FROM ?? "");
  if (!key || !from) return null;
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

const SITE_NAMES = {
  demore: "Demore Technology Solutions (demoretechnologysolutions.com)",
  stormscope: "StormScope (storm-scope.com)",
  "lead-engine": "Demore Lead Engine (demoreleadengine.com)",
};

/** Emails the owner about every sign-up, from any of the three websites. */
export function notifyOwner(site: keyof typeof SITE_NAMES, signup: Signup, isNew: boolean) {
  const name = SITE_NAMES[site].split(" (")[0];
  const test = signup.email.endsWith("@resend.dev") ? "TEST: " : "";
  return email({
    to: INTERNAL_TO[0],
    subject: `${test}${isNew ? "New sign-up" : "Signed up again"} from ${name}`,
    text: [
      isNew
        ? "Someone new signed up for updates and the 20% offer."
        : "Someone who is already on your list signed up again. They keep the same code.",
      "",
      `Website: ${SITE_NAMES[site]}`,
      `Name: ${signup.name}`,
      `Company: ${signup.company || "Not given"}`,
      `Email: ${signup.email}`,
      `Mobile: ${signup.phone || "Not given"}`,
      `Agreed to: ${[signup.emailOk && "email", signup.smsOk && "texts"].filter(Boolean).join(" and ")}`,
      "",
      "See everyone: https://www.demoretechnologysolutions.com/updates-admin",
    ].join("\n"),
    key: `signup-notice/${crypto.randomUUID()}`,
  });
}
