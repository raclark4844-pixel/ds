export default async function controlCenter(event: { req: Request }) {
  const { requireAdmin, adminErrorResponse } =
    await import("../../../../src/lib/admin-auth.server");
  try {
    await requireAdmin(event.req);
    const { capabilities } = await import("../../../../src/lib/control-capabilities");
    return Response.json(
      {
        mode: "Scheduled specialist reviews, website monitoring, comparison triage and lead routing",
        updatedAt: "2026-12-21",
        executionConnected: false,
        hostedAnalysisConnected: true,
        leadRoutingConnected: process.env.INBOX_AUTO_ROUTING_DISABLED !== "1",
        sites: [
          {
            id: "demore-technology",
            name: "Demore Technology Solutions",
            url: "https://www.demoretechnologysolutions.com/",
            email: "ryan@demoretechnologysolutions.com",
            platform: "Vercel",
            status:
              "Bot drafts with a second review, and automatic lead assignment. Not connected to website editing.",
          },
        ],
        capabilities,
        providers: ["OpenAI", "xAI Grok", "Anthropic Claude", "Base44"],
        gates: [
          "Runs on its own: checks, sorting and internal drafts, within the permissions and budget you set.",
          "Runs after a second review: internal changes that are easy to undo.",
          "Needs your approval: customer messages, spending, hiring decisions, legal or account changes, and anything published on a live website.",
        ],
        nextSteps: [
          "If bot runs are off, confirm current OpenAI and Claude prices first. Paid work stops by itself when the price check expires.",
          "Start with the Connection Watcher, so expired logins and keys are caught before they stop other bots.",
          "For StormScope and Lead Engine, next set up the App Walkthrough Tester, Customer Onboarding and Support Desk. Keep every message as a draft until permission and wording are approved.",
          "Connect analytics and check real events before running experiments or reporting results.",
          "Add bots for invoices, scheduling and renewals once the accounts they need are connected.",
        ],
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    const response = adminErrorResponse(error);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
}
