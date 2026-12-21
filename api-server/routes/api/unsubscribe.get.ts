import { unsubscribePage } from "../../../src/lib/unsubscribe-page";

// Mail programs open links on their own, so opening this page changes nothing. The button does.
export default function handler({ req }: { req: Request }) {
  const token =
    new URL(req.url, "https://www.demoretechnologysolutions.com").searchParams.get("t") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(token))
    return unsubscribePage(
      "This link isn't complete",
      "<p>Email ryan@demoretechnologysolutions.com and we'll take you off the list.</p>",
      400,
    );
  return unsubscribePage(
    "Stop email updates?",
    `<p>We'll stop sending you news and offers by email. To stop texts, reply STOP to any text.</p><form method="post" action="/api/unsubscribe?t=${token}"><button>Unsubscribe</button></form>`,
  );
}
