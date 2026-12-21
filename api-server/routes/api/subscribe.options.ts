import { ORIGINS } from "../../../src/lib/updates";

export default function handler({ req }: { req: Request }) {
  const origin = req.headers.get("origin") ?? "";
  if (!ORIGINS[origin]) return new Response(null, { status: 403 });
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST",
      "Access-Control-Allow-Headers": "content-type",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin",
    },
  });
}
