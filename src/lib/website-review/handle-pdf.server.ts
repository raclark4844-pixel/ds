import { z } from "zod";
import { websiteReviewFilename } from "../report-filenames";
import { readReviewTicket } from "./ticket.ts";

const schema = z.object({
  recordId: z.string().trim().min(8).max(20),
  token: z.string().trim().min(16).max(400000),
});

export async function handleWebsiteReviewPdf(req: Request) {
  if (req.method.toUpperCase() !== "POST")
    return Response.json({ error: "Method not allowed." }, { status: 405 });
  const { rateLimit } = await import("@/lib/comparison-store");
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`review-pdf:${ip}`, 12))
    return Response.json({ error: "Too many download requests." }, { status: 429 });
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return Response.json({ error: "Report access is invalid." }, { status: 400 });
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success)
    return Response.json({ error: "Report access is invalid." }, { status: 400 });
  const report = readReviewTicket(parsed.data.token);
  if (!report || report.recordId !== parsed.data.recordId) {
    return Response.json({ error: "That report is not available." }, { status: 404 });
  }
  if (!report.contact && !report.ownerReview) {
    return Response.json(
      { error: "Please create a new review with your contact details before downloading." },
      { status: 400 },
    );
  }
  try {
    const { renderWebsiteReviewPdf } = await import("./render-pdf.server");
    const pdf = await renderWebsiteReviewPdf(report);
    if (!pdf.subarray(0, 5).toString().startsWith("%PDF-"))
      throw new Error("renderer-did-not-return-pdf");
    const filename = websiteReviewFilename(report.recordId);
    // Notification delivery is independent of the customer's valid download.
    let internalEmailStatus = "failed";
    try {
      const { sendWebsiteReviewCopy } = await import("@/lib/report-mail");
      const mailed = await sendWebsiteReviewCopy(report, pdf);
      internalEmailStatus = mailed.ok ? "ok" : "failed";
      if (!mailed.ok) console.error("[website-review-report] notification not accepted");
    } catch {
      console.error("[website-review-report] notification failed");
    }
    return new Response(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
        "X-Report-Id": report.recordId,
        "X-Internal-Email-Status": internalEmailStatus,
      },
    });
  } catch (err) {
    console.error(
      "[website-review-report] pdf failed",
      err instanceof Error ? err.message : "unknown",
    );
    return Response.json(
      { error: "The PDF could not be generated. Retry without losing the review." },
      { status: 500 },
    );
  }
}
