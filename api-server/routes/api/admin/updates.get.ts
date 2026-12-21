export default async function handler({ req }: { req: Request }) {
  const { requireAdmin, adminErrorResponse } =
    await import("../../../../src/lib/admin-auth.server");
  const headers = { "Cache-Control": "private, no-store" };
  try {
    await requireAdmin(req);
    const { getSql } = await import("../../../../src/lib/db");
    const { overview } = await import("../../../../src/lib/updates");
    const { sender } = await import("../../../../src/lib/updates.server");
    return Response.json(await overview(await getSql(), Boolean(sender().text)), { headers });
  } catch (error) {
    const response = adminErrorResponse(error);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
}
