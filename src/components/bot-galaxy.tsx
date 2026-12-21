import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Bot = { name: string; job: string; status: string; waiting?: boolean };

// Made-up business. Never replace these with a real customer's bots or messages.
const teams: { name: string; color: string; bots: Bot[] }[] = [
  {
    name: "Website",
    color: "#00ff9c",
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
    color: "#6ab7ff",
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
    color: "#ff8fc4",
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
    color: "#ff8a3d",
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
    color: "#b9a2ff",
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
];

const bots = teams.flatMap((team, t) => team.bots.map((bot, b) => ({ ...bot, team, t, b })));
const waitingCount = bots.filter((bot) => bot.waiting).length;
const stars = Array.from({ length: 60 }, (_, i) => ({
  x: (i * 61.8) % 100,
  y: (i * 38.2 + (i % 7) * 9) % 100,
  size: i % 9 === 0 ? 3 : i % 3 === 0 ? 2 : 1,
}));

type Point = { x: number; y: number };
const TURN = Math.PI * 2;

/** Positions are percentages of the box, so the same math fits a phone and a desktop. */
function teamPoint(t: number, spin: number, tilt: Point): Point {
  const angle = (t / teams.length) * TURN - Math.PI / 2 + spin;
  return { x: 50 + Math.cos(angle) * 32 + tilt.x * 2, y: 50 + Math.sin(angle) * 33 + tilt.y * 2 };
}
function botPoint(t: number, b: number, spin: number, tilt: Point): Point {
  const hub = teamPoint(t, spin, tilt);
  const angle = (b / 4) * TURN + Math.PI / 4 + t * 0.5 - spin * 2;
  return { x: hub.x + Math.cos(angle) * 10 + tilt.x, y: hub.y + Math.sin(angle) * 12 + tilt.y };
}
const at = (p: Point) => ({ left: `${p.x.toFixed(2)}%`, top: `${p.y.toFixed(2)}%` });
const still = { x: 0, y: 0 };

export function BotGalaxy() {
  const box = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(-1);
  const [playing, setPlaying] = useState(true);
  const held = useRef(false);
  const spin = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    const root = box.current;
    if (!root || !playing) return;
    const hubs = root.querySelectorAll<HTMLElement>("[data-hub]");
    const nodes = root.querySelectorAll<HTMLElement>("[data-bot]");
    const spokes = root.querySelectorAll<SVGLineElement>("[data-spoke]");
    const links = root.querySelectorAll<SVGLineElement>("[data-link]");
    const sky = root.querySelector<HTMLElement>("[data-sky]");
    const target = { x: 0, y: 0 };
    const tilt = { x: 0, y: 0 };
    let frame = 0;
    let last = 0;

    const place = (el: HTMLElement, p: Point) => Object.assign(el.style, at(p));
    const line = (el: SVGLineElement, from: Point, to: Point) => {
      el.setAttribute("x1", from.x.toFixed(2));
      el.setAttribute("y1", from.y.toFixed(2));
      el.setAttribute("x2", to.x.toFixed(2));
      el.setAttribute("y2", to.y.toFixed(2));
    };
    const draw = (now: number) => {
      const seconds = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      if (!held.current) {
        spin.current += seconds * 0.05;
        tilt.x += (target.x - tilt.x) * 0.05;
        tilt.y += (target.y - tilt.y) * 0.05;
        const hubPoints = teams.map((_, t) => teamPoint(t, spin.current, tilt));
        hubPoints.forEach((p, t) => {
          place(hubs[t], p);
          line(spokes[t], { x: 50, y: 50 }, p);
        });
        bots.forEach((bot, i) => {
          const p = botPoint(bot.t, bot.b, spin.current, tilt);
          place(nodes[i], p);
          line(links[i], hubPoints[bot.t], p);
        });
        if (sky) sky.style.transform = `translate(${tilt.x * -6}px, ${tilt.y * -6}px)`;
      }
      frame = requestAnimationFrame(draw);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = root.getBoundingClientRect();
      target.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      target.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    };
    const leave = () => Object.assign(target, still);
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    seen.observe(root);
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
    };
  }, [playing]);

  const bot = selected >= 0 ? bots[selected] : null;
  const hold = (on: boolean) => () => {
    held.current = on;
  };

  return (
    <figure className="relative mt-12 overflow-hidden rounded-xl border border-line bg-bg">
      <div
        ref={box}
        role="group"
        aria-label="Interactive map of sample bots"
        className="relative h-[460px] overflow-hidden sm:h-[600px]"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgb(66 40 120 / 0.45), rgb(12 14 34 / 0.5) 45%, transparent 75%)",
        }}
      >
        <div data-sky aria-hidden="true" className="absolute -inset-3">
          {stars.map((star, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-fg/50"
              style={{ ...at(star), width: star.size, height: star.size }}
            />
          ))}
        </div>
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
        >
          {teams.map((team, t) => {
            const p = teamPoint(t, 0, still);
            return (
              <line
                key={team.name}
                data-spoke
                x1="50"
                y1="50"
                x2={p.x.toFixed(2)}
                y2={p.y.toFixed(2)}
                stroke={team.color}
                strokeOpacity="0.55"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
          {bots.map((item) => {
            const from = teamPoint(item.t, 0, still);
            const to = botPoint(item.t, item.b, 0, still);
            return (
              <line
                key={item.name}
                data-link
                x1={from.x.toFixed(2)}
                y1={from.y.toFixed(2)}
                x2={to.x.toFixed(2)}
                y2={to.y.toFixed(2)}
                stroke={item.team.color}
                strokeOpacity="0.35"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </svg>
        {teams.map((team, t) => (
          <p
            key={team.name}
            data-hub
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded bg-bg/80 px-1.5 text-sm font-semibold"
            style={{ ...at(teamPoint(t, 0, still)), color: team.color }}
          >
            {team.name}
          </p>
        ))}
        {bots.map((item, i) => (
          <button
            key={item.name}
            data-bot
            type="button"
            aria-pressed={selected === i}
            aria-label={`${item.name}, ${item.team.name} team${item.waiting ? ", waiting on you" : ""}`}
            onClick={() => setSelected(i)}
            onPointerEnter={(event) => {
              if (event.pointerType !== "mouse") return;
              held.current = true;
              setSelected(i);
            }}
            onPointerLeave={hold(false)}
            onFocus={hold(true)}
            onBlur={hold(false)}
            className="absolute grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
            style={at(botPoint(item.t, item.b, 0, still))}
          >
            <span
              className={cn(
                "rounded-full transition-[width,height]",
                selected === i ? "size-5" : "size-3",
                item.waiting && "outline-2 outline-offset-3 outline-sun",
              )}
              style={{ background: item.team.color, boxShadow: `0 0 14px ${item.team.color}` }}
            />
            <span
              className={cn(
                "pointer-events-none absolute top-8 hidden whitespace-nowrap text-xs sm:block",
                selected === i ? "text-fg" : "text-fg/75",
              )}
            >
              {item.name}
            </span>
          </button>
        ))}
        <button
          type="button"
          aria-pressed={selected === -1}
          onClick={() => setSelected(-1)}
          className="absolute left-1/2 top-1/2 grid min-h-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-fg/60 bg-bg px-4 font-display text-sm font-semibold shadow-[0_0_40px_rgb(185_162_255/0.6)] sm:text-base"
        >
          Lead bot
        </button>
        <button
          type="button"
          onClick={() => setPlaying((on) => !on)}
          aria-label={playing ? "Pause the movement" : "Start the movement"}
          className="absolute right-2 top-2 grid size-11 place-items-center rounded-full border border-line bg-bg/80"
        >
          {playing ? (
            <Pause className="size-4" aria-hidden="true" />
          ) : (
            <Play className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>
      <figcaption className="grid gap-4 border-t border-line bg-surface p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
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
        <p className="text-sm text-muted sm:max-w-[16rem] sm:text-right">
          Sample bots for a made-up business. Choose one to see its job.
        </p>
      </figcaption>
    </figure>
  );
}
