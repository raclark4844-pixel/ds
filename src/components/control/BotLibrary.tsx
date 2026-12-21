import { useState } from "react";
import { botTeams, type BotTeam, type Capability } from "@/lib/control-capabilities";
import { cn } from "@/lib/utils";

/** The searchable bot list, shared by the public page and the administrator workspace. */
export function BotLibrary({
  bots,
  onChoose,
}: {
  bots: readonly Capability[];
  onChoose?: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [team, setTeam] = useState<BotTeam | "all">("all");
  const words = query.trim().toLowerCase();
  const found = bots.filter(
    (bot) =>
      (team === "all" || bot.team === team) &&
      `${bot.name} ${bot.purpose} ${bot.output} ${onChoose ? (bot.products ?? []).join(" ") : ""}`
        .toLowerCase()
        .includes(words),
  );
  const chip = "min-h-11 rounded-lg border px-4 text-sm";
  return (
    <div>
      <label className="block max-w-xl text-sm">
        Search the bots
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          type="search"
          className="mt-2 min-h-12 w-full rounded-lg border border-line bg-surface px-4 text-base"
          placeholder="Try invoice, hiring, reviews or ads"
        />
      </label>
      <div role="group" aria-label="Show one team" className="mt-4 flex flex-wrap gap-2">
        {[{ id: "all" as const, name: "All" }, ...botTeams].map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={team === item.id}
            onClick={() => setTeam(item.id)}
            className={cn(
              chip,
              team === item.id ? "border-volt text-volt" : "border-line text-muted",
            )}
          >
            {item.name}
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted" role="status">
        Showing {found.length} of {bots.length}
      </p>
      {botTeams
        .filter((item) => found.some((bot) => bot.team === item.id))
        .map((item) => (
          <section key={item.id} className="mt-8">
            <h3 className="font-display text-xl font-semibold">{item.name}</h3>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {found
                .filter((bot) => bot.team === item.id)
                .map((bot) => (
                  <li key={bot.id} className="flex flex-col rounded-xl border border-line p-5">
                    <p className="font-semibold">
                      {bot.name}
                      {bot.added ? (
                        <span className="ml-2 rounded bg-volt-dim px-2 py-0.5 text-xs text-volt">
                          New
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-2 text-sm text-muted">{bot.purpose}.</p>
                    <p className="mt-3 text-sm">You get: {bot.output}</p>
                    {onChoose && bot.products?.length ? (
                      <p className="mt-2 text-sm text-volt">Helps: {bot.products.join(" and ")}</p>
                    ) : null}
                    {onChoose ? (
                      <button
                        type="button"
                        onClick={() => onChoose(bot.id)}
                        className="mt-auto min-h-11 self-start pt-3 text-sm text-volt underline underline-offset-4"
                      >
                        Use this bot
                      </button>
                    ) : null}
                  </li>
                ))}
            </ul>
          </section>
        ))}
    </div>
  );
}
