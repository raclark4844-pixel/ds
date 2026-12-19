import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";

export function GalaxySection() {
  return (
    <section className="relative mt-16 overflow-hidden rounded-xl border border-line bg-bg">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[url('/media/hero-orbs.jpg')] bg-cover bg-center opacity-40"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-bg via-bg/80 to-transparent"
      />

      <div className="relative z-10 p-6 sm:p-10">
        <div className="mb-6 text-center">
          <p className="kicker text-volt">TECHNOLOGY GALAXY</p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            One system. Live products and work in progress.
          </h2>
          <p className="mx-auto mt-3 max-w-3xl text-base leading-relaxed text-muted">
            Demore Technology Solutions is the parent platform. Lead Engine, StormScope, and the AI
            Control Center sit in the same family as Family Tree AI and iRadar, with scheduled AI
            bots that keep information updated.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-xl border border-line bg-surface/80 p-5 backdrop-blur">
            <p className="kicker">Parent</p>
            <h3 className="mt-2 font-display text-xl font-semibold">Demore Technology Solutions</h3>
            <p className="mt-2 text-base leading-relaxed text-muted">
              Custom websites, AI bots, growth, and connected systems.
            </p>
            <Button asChild variant="outline" className="mt-4" size="sm">
              <Link to="/platform">Explore platform</Link>
            </Button>
          </div>
          <div className="rounded-xl border border-line bg-surface/80 p-5 backdrop-blur">
            <p className="kicker">Live product</p>
            <h3 className="mt-2 font-display text-xl font-semibold">Demore Lead Engine</h3>
            <p className="mt-2 text-base leading-relaxed text-muted">
              Property sourcing, SMS campaigns, estimate scheduling and deals for contractors.
            </p>
            <Button asChild variant="outline" className="mt-4" size="sm">
              <a href="https://www.demoreleadengine.com/" target="_blank" rel="noopener noreferrer">
                Visit Lead Engine
              </a>
            </Button>
            <Link
              to="/lead-generation"
              className="mt-3 block text-base text-volt underline underline-offset-4"
            >
              Product details
            </Link>
          </div>
          <div className="rounded-xl border border-line bg-surface/80 p-5 backdrop-blur">
            <p className="kicker">Live product</p>
            <h3 className="mt-2 font-display text-xl font-semibold">StormScope</h3>
            <p className="mt-2 text-base leading-relaxed text-muted">
              Storm radar, hail history, job-site weather, canvassing, and crew scheduling.
            </p>
            <Button asChild variant="outline" className="mt-4" size="sm">
              <a href="https://www.storm-scope.com/" target="_blank" rel="noopener noreferrer">
                Visit StormScope
              </a>
            </Button>
            <Link
              to="/stormscope"
              className="mt-3 block text-base text-volt underline underline-offset-4"
            >
              Product details
            </Link>
          </div>
          <div className="rounded-xl border border-line bg-surface/80 p-5 backdrop-blur">
            <p className="kicker">Preview</p>
            <h3 className="mt-2 font-display text-xl font-semibold">AI Control Center</h3>
            <p className="mt-2 text-base leading-relaxed text-muted">
              Coordinate websites, specialist bots, review, and approval gates in one guided
              preview.
            </p>
            <Button asChild variant="outline" className="mt-4" size="sm">
              <Link to="/control-center">Preview Control Center</Link>
            </Button>
          </div>
          <div className="rounded-xl border border-line bg-surface/80 p-5 backdrop-blur">
            <p className="kicker">New</p>
            <h3 className="mt-2 font-display text-xl font-semibold">Family Tree AI</h3>
            <p className="mt-2 text-base leading-relaxed text-muted">
              Interactive family tree app with private accounts, share links, and scheduled ancestor
              research on deceased lines.
            </p>
            <Button asChild variant="outline" className="mt-4" size="sm">
              <Link to="/contact">Request early access</Link>
            </Button>
            <a
              href="#family-tree-ai"
              className="mt-3 block text-base text-volt underline underline-offset-4"
            >
              Product details
            </a>
          </div>
          <div className="rounded-xl border border-line bg-surface/80 p-5 backdrop-blur">
            <p className="kicker">In progress</p>
            <h3 className="mt-2 font-display text-xl font-semibold">iRadar</h3>
            <p className="mt-2 text-base leading-relaxed text-muted">
              Property and storm intelligence in development, built to connect with StormScope and
              contractor workflows.
            </p>
            <Button asChild variant="outline" className="mt-4" size="sm">
              <Link to="/contact">Ask about iRadar</Link>
            </Button>
            <a
              href="#iradar"
              className="mt-3 block text-base text-volt underline underline-offset-4"
            >
              Development details
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
