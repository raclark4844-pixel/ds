import { ORIGINS, UpdatesError, senderKey, signUp, signupSchema } from "../../../src/lib/updates";

/** The sign-up pop-up on all three websites posts here. It never says whether someone was already on the list. */
export default async function handler({ req }: { req: Request }) {
  const origin = req.headers.get("origin") ?? "";
  const site = ORIGINS[origin];
  if (!site) return Response.json({ error: "Not allowed." }, { status: 403 });
  const headers = {
    "Access-Control-Allow-Origin": origin,
    Vary: "Origin",
    "Cache-Control": "no-store",
  };
  const fail = (status: number, error: string) => Response.json({ error }, { status, headers });
  try {
    const raw = await req.text();
    if (raw.length > 6000) return fail(413, "That's too long.");
    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return fail(400, "Please check the form.");
    }
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success)
      return fail(400, parsed.error.issues[0]?.message ?? "Please check the form.");
    const { getSql } = await import("../../../src/lib/db");
    const { notifyOwner, sender } = await import("../../../src/lib/updates.server");
    const ip =
      req.headers.get("x-real-ip") ||
      (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
    const { isNew } = await signUp(
      await getSql(),
      parsed.data,
      { site, sender: senderKey(ip) },
      sender(),
    );
    if (!parsed.data.website) await notifyOwner(site, parsed.data, isNew);
    return Response.json({ ok: true }, { headers });
  } catch (error) {
    if (error instanceof UpdatesError) return fail(error.status, error.message);
    console.error("[updates] sign-up failed", error instanceof Error ? error.name : "unknown");
    return fail(503, "Something went wrong. Please try again.");
  }
}
