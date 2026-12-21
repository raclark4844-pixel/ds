import { z } from "zod";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("test"),
    subject: z.string().trim().min(1).max(150),
    emailBody: z.string().trim().min(1).max(10_000),
  }),
  z.object({ action: z.literal("approve"), update: z.unknown() }),
  z.object({ action: z.literal("send"), id: z.string().uuid() }),
  z.object({
    action: z.literal("use-code"),
    id: z.string().uuid(),
    usedFor: z.enum(["stormscope", "custom-project", "lead-engine"]),
  }),
  z.object({ action: z.literal("remove"), id: z.string().uuid() }),
]);

export default async function handler({ req }: { req: Request }) {
  const { requireAdmin, adminErrorResponse } =
    await import("../../../../src/lib/admin-auth.server");
  const headers = { "Cache-Control": "private, no-store" };
  const fail = (status: number, error: string) => Response.json({ error }, { status, headers });
  let actor;
  try {
    actor = await requireAdmin(req);
  } catch (error) {
    const response = adminErrorResponse(error);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
  const { requireLeadOrigin, LeadError } = await import("../../../../src/lib/control-leads");
  const updates = await import("../../../../src/lib/updates");
  try {
    requireLeadOrigin(req);
    const raw = await req.text();
    if (raw.length > 20_000) return fail(413, "That's too long.");
    const parsed = actionSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return fail(400, "Please check the form.");
    const input = parsed.data;
    const { sender } = await import("../../../../src/lib/updates.server");
    const { INTERNAL_TO } = await import("../../../../src/lib/report-mail-copy");
    const send = sender();
    if (input.action === "test") {
      const ok = await send.email({
        to: INTERNAL_TO[0],
        subject: `TEST: ${input.subject}`,
        text: input.emailBody + updates.footer("00000000-0000-0000-0000-000000000000"),
        key: `update-test/${crypto.randomUUID()}`,
      });
      return ok ? Response.json({ ok }, { headers }) : fail(502, "The test email didn't send.");
    }
    const { getSql } = await import("../../../../src/lib/db");
    const sql = await getSql();
    if (input.action === "approve") {
      const update = updates.broadcastSchema.safeParse(input.update);
      if (!update.success)
        return fail(400, update.error.issues[0]?.message ?? "Please check the update.");
      return Response.json(await updates.approve(sql, update.data, actor.id, Boolean(send.text)), {
        headers,
      });
    }
    if (input.action === "send")
      return Response.json(await updates.sendBatch(sql, input.id, send), { headers });
    if (input.action === "use-code") await updates.useCode(sql, input.id, input.usedFor);
    else await updates.removePerson(sql, input.id);
    return Response.json({ ok: true }, { headers });
  } catch (error) {
    if (error instanceof updates.UpdatesError || error instanceof LeadError)
      return fail(error.status, error.message);
    if (error instanceof SyntaxError) return fail(400, "Please check the form.");
    console.error("[updates] admin action failed", error instanceof Error ? error.name : "unknown");
    return fail(503, "Something went wrong. Please try again.");
  }
}
