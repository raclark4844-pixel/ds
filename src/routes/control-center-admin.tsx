import { AutomationPanel } from "@/components/control/AutomationPanel";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { HostedBots } from "@/components/control/HostedBots";
import { BotLibrary } from "@/components/control/BotLibrary";
import { capabilities, type Capability } from "@/lib/control-capabilities";
import { pageHead } from "@/lib/seo";
type Registry = {
  mode: string;
  updatedAt: string;
  sites: {
    id: string;
    name: string;
    url: string;
    email: string;
    platform: string;
    status: string;
  }[];
  capabilities: Capability[];
  providers: string[];
  gates: string[];
  nextSteps: string[];
};
export const Route = createFileRoute("/control-center-admin")({
  head: () => {
    const h = pageHead({
      title: "Control Center Administration | Demore Technology Solutions",
      description: "Private multi-site readiness workspace.",
      path: "/control-center-admin",
    });
    return {
      ...h,
      meta: h.meta
        .filter((m) => !("name" in m && m.name === "robots"))
        .concat([{ name: "robots", content: "noindex,nofollow" }]),
    };
  },
  component: Admin,
});
function Admin() {
  const [data, setData] = useState<Registry | null>(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState("demore-technology");
  const [bot, setBot] = useState<string>(capabilities[0].id);
  const chooseBot = (id: string) => {
    setBot(id);
    document.getElementById("run-a-bot")?.scrollIntoView({ block: "start" });
  };
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/control-center", { credentials: "same-origin", signal: controller.signal })
      .then(async (r) => {
        if (!r.ok)
          throw new Error(
            r.status === 401 || r.status === 403 || r.status === 503
              ? "Administrator sign-in is required."
              : "The registry is temporarily unavailable.",
          );
        return r.json();
      })
      .then(setData)
      .catch((e) => {
        if (e.name !== "AbortError") setError(e.message);
      });
    return () => controller.abort();
  }, []);
  const site = data?.sites.find((s) => s.id === selected);
  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <p className="kicker">Administrator workspace</p>
      <h1 className="mt-4 text-4xl font-semibold">Control center</h1>
      <Link
        to="/lead-inbox"
        className="mt-5 mr-6 inline-block rounded-lg bg-volt px-5 py-3 font-semibold text-black"
      >
        Open shared lead inbox →
      </Link>
      <Link to="/control-center" className="mt-4 inline-block text-volt">
        View customer preview →
      </Link>
      {error ? (
        <div className="mt-8 rounded-xl border border-line p-6">
          <p role="alert">{error}</p>
          <Link to="/login" className="mt-4 inline-block text-volt underline">
            Log in
          </Link>
          <p className="mt-3 text-sm text-muted">After signing in, return to this page.</p>
        </div>
      ) : !data ? (
        <p className="mt-8" role="status">
          Checking administrator access…
        </p>
      ) : (
        <>
          <p className="mt-6 max-w-3xl text-muted">
            {data.mode}. Settings last reviewed {data.updatedAt}.
          </p>
          <nav aria-label="On this page" className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            {[
              ["#run-a-bot", "Run a bot"],
              ["#bots", "Bot library"],
              ["#approvals", "What needs approval"],
              ["#next-steps", "Next steps"],
              ["/updates-admin", "Updates and sign-ups"],
            ].map(([href, label]) => (
              <a key={href} href={href} className="py-2 text-volt underline underline-offset-4">
                {label}
              </a>
            ))}
          </nav>
          <AutomationPanel />
          <HostedBots key={selected} site={selected} bot={bot} onBot={setBot} />
          <label className="mt-8 block">
            Site profile
            <select
              className="mt-2 block w-full max-w-xl rounded-lg border border-line bg-surface p-3"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
            >
              {data.sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          {site && (
            <section className="mt-6 rounded-xl border border-line p-6">
              <h2 className="text-2xl font-semibold">{site.name}</h2>
              <a className="mt-3 block break-all text-volt underline" href={site.url}>
                {site.url}
              </a>
              <p className="mt-3">Public email: {site.email}</p>
              <p className="mt-2 text-muted">
                {site.platform} · {site.status}
              </p>
            </section>
          )}
          <section className="mt-8">
            <h2 className="text-xl font-semibold">AI services</h2>
            <p className="mt-3 text-muted">
              {data.providers.join(" · ")}. Credentials and provider balances are not exposed here.
            </p>
          </section>
          <section id="approvals" className="mt-8 scroll-mt-36">
            <h2 className="text-xl font-semibold">What needs approval</h2>
            <ul className="mt-4 space-y-3">
              {data.gates.map((g) => (
                <li key={g} className="rounded-lg border border-line p-4">
                  {g}
                </li>
              ))}
            </ul>
          </section>
          <section id="bots" className="mt-12 scroll-mt-36">
            <h2 className="text-2xl font-semibold">Bot library</h2>
            <p className="mb-6 mt-3 max-w-3xl text-muted">
              {data.capabilities.length} bots, including{" "}
              {data.capabilities.filter((b) => b.added).length} added in the December 2026 review.
              Being listed doesn’t mean a bot is connected to your accounts. Runs from this page
              only write drafts. Search “StormScope” or “Lead Engine” to see the new bots for that
              site and app.
            </p>
            <BotLibrary bots={data.capabilities} onChoose={chooseBot} />
          </section>
          <section id="next-steps" className="mt-10 scroll-mt-36">
            <h2 className="text-xl font-semibold">Next steps</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-muted">
              {data.nextSteps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </section>
        </>
      )}
    </main>
  );
}
