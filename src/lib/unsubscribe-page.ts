export const unsubscribePage = (title: string, body: string, status = 200) =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><style>body{font:17px/1.5 system-ui,sans-serif;max-width:32rem;margin:12vh auto;padding:0 20px;color:#111}button{font:inherit;font-weight:600;min-height:48px;padding:0 22px;border:0;border-radius:8px;background:#111;color:#fff;cursor:pointer}</style></head><body><h1>${title}</h1>${body}</body></html>`,
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
      },
    },
  );
