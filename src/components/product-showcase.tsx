import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/section";
import { coordinatedAiBots, existingProducts, familyTreeAi, iRadar } from "@/lib/product-showcases";
import { cn } from "@/lib/utils";

function StatusPill({ children, tone }: { children: string; tone: "new" | "progress" | "live" }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit min-h-8 items-center self-start rounded-pill border px-3 text-sm font-medium",
        tone === "new" && "border-volt/40 bg-volt-dim text-volt",
        tone === "progress" && "border-sun/40 bg-elevated text-sun",
        tone === "live" && "border-line bg-elevated text-muted",
      )}
    >
      {children}
    </span>
  );
}

function CapabilityList({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-5 space-y-3 text-base leading-relaxed text-fg">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-volt" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function ProductFamilySection({
  kicker = "Product family",
  title = "Live products, new work, and systems still in development.",
  lede = "Demore Lead Engine, StormScope, and the AI Control Center stay in the same family as Family Tree AI, iRadar, and the scheduled AI bot teams that keep information current.",
}: {
  kicker?: string;
  title?: string;
  lede?: string;
}) {
  return (
    <Section kicker={kicker} title={title} lede={lede}>
      <ul className="grid gap-5 md:grid-cols-2">
        {existingProducts.map((product) => (
          <li
            key={product.name}
            className="flex flex-col rounded-xl border border-line bg-surface p-6 sm:p-8"
          >
            <StatusPill tone="live">{product.status}</StatusPill>
            <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight">
              {product.name}
            </h3>
            <p className="mt-4 text-base leading-relaxed text-muted">{product.summary}</p>
            <Link
              to={product.href}
              className="mt-6 inline-flex min-h-11 items-center gap-2 self-start text-base font-medium text-volt underline underline-offset-4"
            >
              {product.label}
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </li>
        ))}
        <li className="flex flex-col rounded-xl border border-line bg-surface p-6 sm:p-8">
          <StatusPill tone="new">{familyTreeAi.status}</StatusPill>
          <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight">
            {familyTreeAi.name}
          </h3>
          <p className="mt-2 text-base text-muted">{familyTreeAi.poweredBy}</p>
          <p className="mt-4 text-base leading-relaxed text-muted">{familyTreeAi.summary}</p>
          <Link
            to="/contact"
            className="mt-6 inline-flex min-h-11 items-center gap-2 self-start text-base font-medium text-volt underline underline-offset-4"
          >
            Request early access or a demo
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </li>
        <li className="flex flex-col rounded-xl border border-line bg-surface p-6 sm:p-8 md:col-span-2">
          <StatusPill tone="progress">{iRadar.status}</StatusPill>
          <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight">{iRadar.name}</h3>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted">{iRadar.summary}</p>
          <Link
            to="/contact"
            className="mt-6 inline-flex min-h-11 items-center gap-2 self-start text-base font-medium text-volt underline underline-offset-4"
          >
            Ask about iRadar development
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </li>
      </ul>
    </Section>
  );
}

export function FamilyTreeAiSection() {
  return (
    <Section
      id="family-tree-ai"
      kicker={familyTreeAi.poweredBy}
      title="Family Tree AI: a private, interactive family history app."
      lede={familyTreeAi.summary}
    >
      <div className="rounded-xl border border-line bg-surface p-6 sm:p-8">
        <StatusPill tone="new">{familyTreeAi.status}</StatusPill>
        <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight">
          What the app can do today
        </h3>
        <CapabilityList items={familyTreeAi.capabilities} />
        <div className="mt-8 border-t border-line pt-6">
          <h3 className="font-display text-2xl font-semibold tracking-tight">
            Automatic AI bot ancestor research and notifications
          </h3>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted">
            {familyTreeAi.research}
          </p>
        </div>
        <div className="mt-8">
          <Button asChild size="lg">
            <Link to="/contact">Request Family Tree AI access</Link>
          </Button>
        </div>
      </div>
    </Section>
  );
}

export function IRadarSection() {
  return (
    <Section
      id="iradar"
      kicker="In progress / In development"
      title="iRadar: property and storm intelligence still being built."
      lede={iRadar.summary}
    >
      <div className="rounded-xl border border-line bg-surface p-6 sm:p-8">
        <StatusPill tone="progress">{iRadar.status}</StatusPill>
        <CapabilityList items={iRadar.capabilities} />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-muted">
          iRadar is not a finished public product. StormScope remains the live storm and job-site
          platform. Ask for a development update or a contractor workflow discussion through the
          project brief.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link to="/contact">Request an iRadar update</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/stormscope">See StormScope</Link>
          </Button>
        </div>
      </div>
    </Section>
  );
}

export function CoordinatedBotsSection({ kicker = "Scheduled AI bot teams" }: { kicker?: string }) {
  return (
    <Section
      id="coordinated-ai-bots"
      kicker={kicker}
      title="Coordinated AI bots that keep information updated."
      lede={coordinatedAiBots.summary}
    >
      <div className="rounded-xl border border-line bg-surface p-6 sm:p-8">
        <CapabilityList items={coordinatedAiBots.capabilities} />
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-muted">
          Family Tree AI uses this pattern for ancestor research on confirmed deceased lines. The
          same operating model can support website, record, and customer-workflow updates when the
          data sources, privacy rules, and approval gates are defined.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link to="/contact" search={{ need: "automation" }}>
              Discuss a scheduled bot team
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/automation">See bots and automation</Link>
          </Button>
        </div>
      </div>
    </Section>
  );
}
