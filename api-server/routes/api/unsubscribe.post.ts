import { unsubscribePage } from "../../../src/lib/unsubscribe-page";

export default async function handler({ req }: { req: Request }) {
  const token =
    new URL(req.url, "https://www.demoretechnologysolutions.com").searchParams.get("t") ?? "";
  try {
    const { getSql } = await import("../../../src/lib/db");
    const { unsubscribe } = await import("../../../src/lib/updates");
    if (await unsubscribe(await getSql(), token))
      return unsubscribePage(
        "You're unsubscribed",
        "<p>You won't get any more news or offers by email.</p>",
      );
  } catch {
    console.error("[updates] unsubscribe failed");
  }
  return unsubscribePage(
    "That didn't work",
    "<p>Email ryan@demoretechnologysolutions.com and we'll take you off the list.</p>",
    400,
  );
}
