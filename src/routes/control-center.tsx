import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck, Layers, Workflow } from "lucide-react";
import { pageHead } from "@/lib/seo";
import { BotLibrary } from "@/components/control/BotLibrary";
import { Button } from "@/components/ui/button";
import { capabilities } from "@/lib/control-capabilities";
export const Route = createFileRoute("/control-center")({
  head: () =>
    pageHead({
      title: "AI Control Center | Demore Technology Solutions",
      description:
        "See the bots Demore can plan for finding customers, winning jobs, scheduling, invoicing, hiring and websites, with your approval on the decisions that matter.",
      path: "/control-center",
    }),
  component: ControlCenter,
});
const scenarios = [
  {
    name: "Improve a website",
    risk: "Low risk: analysis",
    steps: [
      "Inspect public pages and record evidence.",
      "Route findings to SEO, accessibility and performance specialists.",
      "Ask a separate reviewer to challenge the proposed changes.",
      "Prepare a preview, verify it, and request approval before publishing.",
    ],
  },
  {
    name: "Follow up with a lead",
    risk: "Medium risk: customer communication",
    steps: [
      "Capture an inquiry with its source and communication preferences.",
      "Check duplicates and route it to the right CRM owner.",
      "Prepare an email or SMS sequence within the approved policy.",
      "Verify consent, handoff and delivery before enabling sending.",
    ],
  },
  {
    name: "Get an invoice paid",
    risk: "Medium risk: customer communication",
    steps: [
      "List invoices that are due soon or overdue.",
      "Check for a payment, dispute or promise already on record.",
      "Draft a polite reminder with the right amount and invoice number.",
      "Ask the owner to approve it before anything is sent.",
    ],
  },
  {
    name: "Start a sold job",
    risk: "Low risk: internal checklist",
    steps: [
      "Collect the address, scope, photos and customer contact.",
      "List permits and association approvals to confirm.",
      "Check material prices and lead times.",
      "Show the crew lead what is ready and what is missing.",
    ],
  },
  {
    name: "Fill an open role",
    risk: "High risk: decisions about people",
    steps: [
      "Draft a job post from the duties and pay you approve.",
      "Prepare the same interview questions for every applicant.",
      "Organize applications without ranking or rejecting anyone.",
      "Leave every hiring decision to a person.",
    ],
  },
  {
    name: "Release a site update",
    risk: "High risk: production changes",
    steps: [
      "Prepare a scoped change and a recoverable version.",
      "Run independent review, form checks and preview verification.",
      "Require owner approval tied to the exact reviewed change.",
      "Publish, check the live result and retain rollback evidence.",
    ],
  },
];
const controls = [
  {
    Icon: Layers,
    title: "Each business kept separate",
    body: "Every business has its own profile, facts, accounts and permissions.",
  },
  {
    Icon: Workflow,
    title: "A second check",
    body: "One specialist does the work. A separate reviewer looks for mistakes before it moves on.",
  },
  {
    Icon: ShieldCheck,
    title: "You make the big decisions",
    body: "Customer messages, spending, hiring and live website changes wait for a person to approve.",
  },
];

export function ControlCenter() {
  const [selected, setSelected] = useState(0);
  const scenario = scenarios[selected];
  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <p className="kicker">Demore AI Control Center</p>
      <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold sm:text-6xl">
        One place to run your websites and your bot team.
      </h1>
      <p className="mt-6 max-w-3xl text-lg text-muted">
        Bots can help with far more than marketing. Plan a team that also covers estimates,
        scheduling, invoices, support and hiring. Demore can run it for you, or build a dashboard so
        you can run it yourself.
      </p>
      <div className="mt-7 flex flex-wrap items-center gap-3">
        <Button asChild size="lg">
          <Link to="/contact" search={{ need: "automation" }}>
            Plan your bot team
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <a href="#library">Browse {capabilities.length} bots</a>
        </Button>
        <Link to="/control-center-admin" className="px-2 py-3 text-volt">
          Administrator workspace →
        </Link>
      </div>
      <p className="mt-5 max-w-3xl text-sm text-muted">
        This page is a guided preview. Nothing here runs a bot, sends a message, spends money or
        changes a website.
      </p>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {controls.map(({ Icon, title, body }) => (
          <article key={title} className="rounded-2xl border border-line bg-surface p-6">
            <Icon className="size-6 text-volt" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-semibold">{title}</h2>
            <p className="mt-3 text-muted">{body}</p>
          </article>
        ))}
      </div>
      <section id="library" className="mt-16 scroll-mt-36">
        <h2 className="font-display text-3xl font-semibold">Choose the help you need</h2>
        <p className="mb-6 mt-4 max-w-3xl text-muted">
          These are examples to plan from, not a fixed list. Start with one or two, and ask for a
          bot you don’t see. Each one needs setup, connected accounts and testing before it is
          switched on.
        </p>
        <BotLibrary bots={capabilities} />
      </section>
      <section
        id="preview"
        className="mt-16 scroll-mt-36 rounded-2xl border border-line bg-surface p-5 sm:p-8"
      >
        <h2 className="font-display text-3xl font-semibold">See how a task gets done</h2>
        <p className="mt-3 text-muted">
          Pick an example to see each step and where a person decides.
        </p>
        <div className="mt-6 flex flex-wrap gap-3" role="group" aria-label="Example tasks">
          {scenarios.map((s, i) => (
            <button
              key={s.name}
              type="button"
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
              className={
                "rounded-lg border px-4 py-3 " +
                (i === selected ? "border-volt text-volt" : "border-line text-muted")
              }
            >
              {s.name}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <p className="mt-6 font-semibold text-volt">{scenario.risk}</p>
          <ol className="mt-5 grid gap-4 md:grid-cols-2">
            {scenario.steps.map((s, i) => (
              <li key={s} className="rounded-xl border border-line p-5">
                <span className="text-sm text-volt">Step {i + 1}</span>
                <p className="mt-2">{s}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="mt-16 grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-semibold">Keep the tools you like</h2>
          <p className="mt-4 text-muted">
            We start with the website, calendar, accounting and customer tools you already use, then
            connect and check one job at a time.
          </p>
        </div>
        <div>
          <h2 className="text-2xl font-semibold">Know the cost first</h2>
          <p className="mt-4 text-muted">
            Your written quote covers the setup. AI subscriptions and usage are separate costs, and
            we agree on a spending limit before any bot is switched on.
          </p>
        </div>
      </section>
      <section className="mt-14 rounded-xl border border-line p-6">
        <h2 className="text-xl font-semibold">What works today</h2>
        <p className="mt-3 text-muted">
          Demore uses this workspace for its own website checks and lead inbox. For customers, each
          bot is planned, connected and tested separately. Phone calling is not a working feature.
          Search rankings, leads and sales are not guaranteed.
        </p>
      </section>
      <div className="mt-10 flex flex-wrap items-center gap-5">
        <Button asChild size="lg">
          <Link to="/contact" search={{ need: "automation" }}>
            Plan your bot team <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
        <Link
          to="/automation"
          hash="bot-dashboard"
          className="py-3 text-volt underline underline-offset-4"
        >
          See a sample dashboard
        </Link>
      </div>
    </main>
  );
}
