import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { startGalaxy, type SceneState } from "@/components/bot-galaxy-scene";
import { cn } from "@/lib/utils";

type Bot = { name: string; job: string; status: string; waiting?: boolean };

// Made-up business. Never replace these with a real customer's bots or messages.
const teams: { name: string; color: string; bots: Bot[] }[] = [
  {
    name: "Website",
    color: "#b48cff",
    bots: [
      {
        name: "Page editor",
        job: "Drafts page updates",
        status: "Drafting the spring services page",
      },
      {
        name: "Search helper",
        job: "Checks how pages appear in search",
        status: "Checking page titles",
      },
      { name: "Link checker", job: "Looks for broken links", status: "No broken links today" },
      {
        name: "Photo updater",
        job: "Prepares new photos for the site",
        status: "Resizing six photos",
      },
    ],
  },
  {
    name: "Customers",
    color: "#5aa9ff",
    bots: [
      { name: "Question helper", job: "Sorts website questions", status: "Sorting new questions" },
      {
        name: "Review watcher",
        job: "Drafts replies to reviews",
        status: "Check the reply to a new 4-star review",
        waiting: true,
      },
      {
        name: "Reminder writer",
        job: "Drafts appointment reminders",
        status: "Tomorrow’s reminders are drafted",
      },
      {
        name: "Feedback reader",
        job: "Summarizes customer feedback",
        status: "Reading last week’s comments",
      },
    ],
  },
  {
    name: "Social",
    color: "#ff5fae",
    bots: [
      {
        name: "Post writer",
        job: "Drafts social posts",
        status: "Approve Friday’s post about spring hours",
        waiting: true,
      },
      { name: "Photo sorter", job: "Labels job photos", status: "Labeling last week’s photos" },
      { name: "Calendar keeper", job: "Plans the posting schedule", status: "Planning next month" },
      { name: "Caption helper", job: "Writes photo captions", status: "Three captions drafted" },
    ],
  },
  {
    name: "Leads",
    color: "#ff9a3d",
    bots: [
      {
        name: "Lead sorter",
        job: "Groups inquiries by service",
        status: "Two new inquiries sorted",
      },
      {
        name: "Follow-up writer",
        job: "Drafts follow-up messages",
        status: "Approve a follow-up about an estimate",
        waiting: true,
      },
      {
        name: "Handoff helper",
        job: "Prepares notes for the sales team",
        status: "Notes ready for one lead",
      },
      {
        name: "Source tracker",
        job: "Tracks where inquiries come from",
        status: "Updating this week’s totals",
      },
    ],
  },
  {
    name: "Office",
    color: "#ef8bff",
    bots: [
      {
        name: "Report writer",
        job: "Writes the weekly summary",
        status: "Starting Friday’s summary",
      },
      {
        name: "Document finder",
        job: "Finds answers in company files",
        status: "Ready for a question",
      },
      { name: "Task tracker", job: "Lists open tasks", status: "Five tasks open" },
      { name: "Meeting helper", job: "Turns notes into next steps", status: "No new notes" },
    ],
  },
  {
    name: "Research",
    color: "#35e0c2",
    bots: [
      { name: "Market watcher", job: "Follows news in your trade", status: "Two articles saved" },
      {
        name: "Price watcher",
        job: "Tracks supplier prices",
        status: "Comparing this month’s prices",
      },
      {
        name: "Idea collector",
        job: "Gathers topics customers ask about",
        status: "Four new topics listed",
      },
      {
        name: "Area researcher",
        job: "Looks up facts about your service area",
        status: "Reading town updates",
      },
    ],
  },
];

const bots = teams.flatMap((team, t) => team.bots.map((bot, slot) => ({ ...bot, team, t, slot })));
const waitingCount = bots.filter((bot) => bot.waiting).length;

export function BotGalaxy() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<SceneState>({ playing: true, held: false, selected: -1, team: -1 });
  const [selected, setSelected] = useState(-1);
  const [team, setTeam] = useState(-1);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    Object.assign(scene.current, { selected, team, playing });
  }, [selected, team, playing]);

  useEffect(() => {
    if (!root.current || !canvas.current) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) setPlaying(false);
    return startGalaxy({
      root: root.current,
      canvas: canvas.current,
      nodes: Array.from(root.current.querySelectorAll<HTMLElement>("[data-bot]")),
      colors: teams.map((item) => item.color),
      bots: bots.map((item) => ({ team: item.t, slot: item.slot, waiting: Boolean(item.waiting) })),
      state: scene.current,
      still,
    });
  }, []);

  const bot = selected >= 0 ? bots[selected] : null;
  const hold = (on: boolean) => () => {
    scene.current.held = on;
  };
  const showTeam = (next: number) => {
    setTeam(next === team ? -1 : next);
    setSelected(-1);
  };

  return (
    <figure className="relative mt-12 overflow-hidden rounded-2xl border border-[#6d4bb8]/60 bg-[#05040d] shadow-[0_0_80px_rgb(124_72_220/0.28)]">
      <div className="flex items-start justify-between gap-3 border-b border-[#6d4bb8]/40 p-3 sm:p-4">
        <div>
          <p className="font-display text-lg font-semibold">
            <span className="bg-gradient-to-r from-[#ff7ab8] via-[#b48cff] to-[#5aa9ff] bg-clip-text text-transparent">
              Bot galaxy
            </span>
            <span className="ml-3 font-sans text-sm font-normal text-muted">
              {bots.length} sample bots
            </span>
          </p>
          <div role="group" aria-label="Light up one team" className="mt-2 flex flex-wrap gap-1.5">
            {teams.map((item, t) => (
              <button
                key={item.name}
                type="button"
                aria-pressed={team === t}
                onClick={() => showTeam(t)}
                className={cn(
                  "inline-flex min-h-9 items-center gap-2 rounded-lg border px-2.5 text-sm transition-colors",
                  team === t ? "bg-fg/15 text-fg" : "bg-bg/60 text-fg/85 hover:bg-fg/10",
                )}
                style={{ borderColor: team === t ? item.color : `${item.color}55` }}
              >
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full"
                  style={{ background: item.color, boxShadow: `0 0 8px ${item.color}` }}
                />
                {item.name}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPlaying((on) => !on)}
          aria-label={playing ? "Pause the movement" : "Start the movement"}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#e0489a] to-[#6b4dff] text-white"
        >
          {playing ? (
            <Pause className="size-4" aria-hidden="true" />
          ) : (
            <Play className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>
      <div
        ref={root}
        role="group"
        aria-label="Interactive map of sample bots"
        className="relative h-[440px] cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing sm:h-[640px]"
        style={{
          background:
            "radial-gradient(ellipse at 28% 72%, rgb(190 40 120 / 0.28), transparent 55%), radial-gradient(ellipse at 75% 25%, rgb(40 80 210 / 0.28), transparent 55%), radial-gradient(ellipse at 50% 50%, rgb(92 48 170 / 0.4), transparent 65%)",
        }}
      >
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
        {bots.map((item, i) => (
          <button
            key={item.name}
            data-bot
            type="button"
            aria-pressed={selected === i}
            aria-label={`${item.name}, ${item.team.name} team${item.waiting ? ", waiting on you" : ""}`}
            onClick={() => setSelected(i)}
            onPointerEnter={(event) => {
              if (event.pointerType !== "mouse" || event.buttons) return;
              scene.current.held = true;
              setSelected(i);
            }}
            onPointerLeave={hold(false)}
            onFocus={hold(true)}
            onBlur={hold(false)}
            className="absolute left-0 top-0 size-10 rounded-full"
          >
            <span
              data-label
              className={cn(
                "absolute left-0 top-0 whitespace-nowrap rounded-md border bg-black/80 px-2 py-0.5 text-xs font-semibold opacity-0 transition-opacity duration-200 sm:text-[13px]",
                selected === i ? "text-white" : "text-fg/90",
              )}
              style={{
                borderColor: selected === i ? item.team.color : `${item.team.color}80`,
                boxShadow: selected === i ? `0 0 18px ${item.team.color}` : undefined,
              }}
            >
              {item.name}
            </span>
          </button>
        ))}
        <button
          type="button"
          aria-pressed={selected === -1}
          onClick={() => {
            setSelected(-1);
            setTeam(-1);
          }}
          className="absolute left-1/2 top-1/2 z-[2] min-h-11 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg border-2 border-white/80 bg-black/80 px-4 text-base font-bold text-white shadow-[0_0_44px_rgb(200_170_255/0.8)]"
        >
          Lead bot
        </button>
      </div>
      <figcaption className="grid gap-4 border-t border-[#6d4bb8]/40 bg-surface p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
        <div aria-live="polite" className="min-h-[5.5rem] sm:min-h-[3.25rem]">
          <p className="font-display text-lg font-semibold">
            {bot ? bot.name : "Lead bot"}
            <span className="ml-2 text-sm font-normal" style={{ color: bot?.team.color }}>
              {bot ? `${bot.team.name} team` : `${bots.length} bots report here`}
            </span>
          </p>
          <p className="mt-1 text-sm text-muted">
            {bot
              ? `${bot.job}. ${bot.waiting ? "Waiting on you" : "Latest"}: ${bot.status}.`
              : `Collects what needs your decision. ${waitingCount} are waiting on you, circled in yellow.`}
          </p>
        </div>
        <p className="text-sm text-muted sm:max-w-[17rem] sm:text-right">
          Sample bots for a made-up business. Drag to spin, or choose a bot to see its job.
        </p>
      </figcaption>
    </figure>
  );
}
