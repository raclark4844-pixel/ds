import { useEffect, useState } from "react";
import { botTeams, capabilities } from "@/lib/control-capabilities";
type Status = {
  budget: { enabled: boolean; daily_limit: number; monthly_limit: number };
  usage: { daily: number; monthly: number; held: number };
  providers: { openai: boolean; claude: boolean; ratesCurrent: boolean };
  ratesExpire?: string;
  runs: {
    id: string;
    site_id: string;
    bot_id: string;
    status: string;
    artifact: string | null;
    review: string | null;
  }[];
};
export function HostedBots({
  site,
  bot,
  onBot,
}: {
  site: string;
  bot: string;
  onBot: (id: string) => void;
}) {
  const [data, setData] = useState<Status | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [id, setId] = useState("");
  const [objective, setObjective] = useState("");
  useEffect(() => setId(crypto.randomUUID()), [bot]);
  async function refresh() {
    const r = await fetch("/api/admin/bot-runs", { credentials: "same-origin" });
    if (!r.ok) throw new Error("Sign in to view hosted execution.");
    setData(await r.json());
  }
  useEffect(() => {
    void refresh().catch((e) => setError(e.message));
    setId(crypto.randomUUID());
  }, []);
  const ready =
    data?.budget.enabled &&
    data.providers.openai &&
    data.providers.claude &&
    data.providers.ratesCurrent;
  async function run(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/admin/bot-runs", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, siteId: site, botId: bot, objective }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Run could not start");
      setId(crypto.randomUUID());
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Run failed");
    } finally {
      setBusy(false);
    }
  }
  const problems = data
    ? [
        !data.budget.enabled && "The shared budget is switched off.",
        !data.providers.openai && "The OpenAI key is missing.",
        !data.providers.claude && "The Claude key is missing.",
        !data.providers.ratesCurrent &&
          `The AI price check expired${data.ratesExpire ? " on " + data.ratesExpire : ""}. Someone must confirm current prices before bots can spend.`,
      ].filter((x): x is string => Boolean(x))
    : [];
  const botName = (id: string) => capabilities.find((b) => b.id === id)?.name ?? id;
  const money = (v: number) => "$" + (v / 1e6).toFixed(4);
  return (
    <section id="run-a-bot" className="mt-8 scroll-mt-36 rounded-xl border border-line p-6">
      <h2 className="text-2xl font-semibold">Run a bot</h2>
      <p className="mt-2 text-muted">
        A bot writes an analysis or draft, then a separate reviewer checks it. Runs here never
        publish, send messages, make calls or change a website.
      </p>
      {problems.length > 0 && (
        <div role="status" className="mt-4 rounded-lg border border-sun/60 p-4">
          <p className="font-semibold">Bot runs are off</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
            {problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-3">
          {error}
        </p>
      )}
      {data && (
        <>
          <p className="mt-3">
            Spent: {money(data.usage.daily)} / $2 today; {money(data.usage.monthly)} / $40 this
            month. Held: {money(data.usage.held)}. Each run reserves $0.10.
          </p>
          <p className="mt-2">
            OpenAI: {data.providers.openai ? "configured" : "missing key"} · Claude:{" "}
            {data.providers.claude ? "configured" : "missing key"} · Shared budget:{" "}
            {data.budget.enabled ? "enabled" : "awaiting cutover"} · Pricing:{" "}
            {data.providers.ratesCurrent ? "current" : "refresh required"}
          </p>
        </>
      )}
      <form onSubmit={run} className="mt-4 space-y-3">
        <fieldset disabled={busy || !ready}>
          <label className="block">
            Bot
            <select
              className="mt-2 block min-h-11 w-full max-w-xl rounded border border-line bg-surface p-2"
              value={bot}
              onChange={(e) => onBot(e.target.value)}
            >
              {botTeams.map((t) => (
                <optgroup key={t.id} label={t.name}>
                  {capabilities
                    .filter((b) => b.team === t.id)
                    .map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label className="mt-3 block">
            Objective and supporting facts
            <textarea
              className="mt-2 block w-full rounded border border-line bg-surface p-3"
              minLength={8}
              placeholder="Example: Review StormScope sign-up. Paste the facts the bot should use."
              maxLength={4000}
              required
              value={objective}
              onChange={(e) => {
                setObjective(e.target.value);
                setId(crypto.randomUUID());
              }}
            />
          </label>
          <button
            className="mt-3 rounded bg-volt px-4 py-3 text-black disabled:cursor-not-allowed disabled:opacity-40"
            disabled={busy || !ready}
          >
            {busy ? "Running and reviewing…" : "Run and review"}
          </button>
        </fieldset>
      </form>
      <button
        className="mt-3 underline"
        onClick={() => void refresh().catch((e) => setError(e.message))}
      >
        Refresh results
      </button>
      {data?.runs
        .filter((r) => r.site_id === site)
        .map((r) => (
          <article key={r.id} className="mt-5 border-t border-line pt-4">
            <h3>
              {botName(r.bot_id)}: {r.status.replaceAll("_", " ")}
            </h3>
            <p className="mt-2 whitespace-pre-wrap">{r.artifact}</p>
            <p className="mt-2 whitespace-pre-wrap text-muted">{r.review}</p>
          </article>
        ))}
    </section>
  );
}
