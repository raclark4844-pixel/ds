import { Link } from "@tanstack/react-router";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";

const choices = [
  {
    title: "We run them for you",
    text: "Demore sets up the bots, watches their work and brings you the decisions that need an owner. You approve; we handle the rest.",
  },
  {
    title: "You run them yourself",
    text: "We build the bots and a dashboard made for your business, then show you how to use it. You or your team make the day-to-day decisions.",
  },
];

// Made-up business. Never replace these with a real customer's bots or messages.
const teams = [
  {
    name: "Website",
    bots: [
      ["Page editor", "Drafting the spring services page"],
      ["Search helper", "Checking page titles"],
    ],
  },
  {
    name: "Customers",
    bots: [
      ["Question helper", "Sorting new website questions"],
      ["Review watcher", "Waiting on you"],
    ],
  },
  {
    name: "Social",
    bots: [
      ["Post writer", "Waiting on you"],
      ["Photo sorter", "Labeling last week’s photos"],
    ],
  },
];
const waiting = [
  ["Post writer", "Approve Friday’s post about spring hours"],
  ["Review watcher", "Check the reply to a new 4-star review"],
];

function SampleDashboard() {
  return (
    <figure className="mt-4 rounded-xl border border-volt/40 bg-surface p-4 sm:p-6">
      <figcaption className="text-sm text-muted">
        Sample dashboard for a made-up business. These bots are only examples.
      </figcaption>
      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_300px]">
        <div>
          <p className="font-display text-lg font-semibold">Lead bot</p>
          <p className="mt-1 text-sm text-muted">
            Every team reports here. It collects what needs your decision.
          </p>
          <div className="mt-4 grid gap-5 sm:grid-cols-3">
            {teams.map((team) => (
              <div key={team.name} className="border-t border-volt/40 pt-3">
                <p className="text-sm font-medium text-volt">{team.name}</p>
                <ul className="mt-2 space-y-3">
                  {team.bots.map(([name, status]) => (
                    <li key={name}>
                      <p className="text-sm font-medium">{name}</p>
                      <p className="text-sm text-muted">{status}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="border-t border-line pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <p className="font-display text-lg font-semibold">Waiting on you: {waiting.length}</p>
          <ul className="mt-3 divide-y divide-line">
            {waiting.map(([bot, decision]) => (
              <li key={bot} className="py-3">
                <p className="text-sm text-muted">{bot}</p>
                <p className="mt-1 text-sm font-medium">{decision}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </figure>
  );
}

/** Who runs a customer's bots after they are built, with a sample of the dashboard. */
export function BotDashboardSection() {
  return (
    <Section
      id="bot-dashboard"
      title="Your bots, run by us or by you"
      lede="Choose who looks after your bots once they are built."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {choices.map((choice) => (
          <article key={choice.title} className="rounded-xl border border-line bg-surface p-6">
            <h3 className="font-display text-xl font-semibold">{choice.title}</h3>
            <p className="mt-3 text-muted">{choice.text}</p>
          </article>
        ))}
      </div>
      <SampleDashboard />
      <h3 className="mt-8 font-display text-xl font-semibold">Need a different bot?</h3>
      <p className="mt-3 max-w-3xl text-muted">
        You are not limited to the bots shown here. Tell us about a task your team repeats, and we
        can plan a bot around it, using the tools and accounts you choose to connect.
      </p>
      <p className="mt-4 max-w-3xl text-muted">
        The dashboard shows each bot, its job, its latest update, who it reports to and what is
        waiting on you. It is built separately for each customer and quoted in writing. AI
        subscriptions and usage are separate costs.
      </p>
      <Button asChild size="lg" className="mt-6">
        <Link to="/contact" search={{ need: "automation" }}>
          Ask about a bot dashboard
        </Link>
      </Button>
    </Section>
  );
}
