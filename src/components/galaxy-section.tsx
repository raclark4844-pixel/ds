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
            One system. Three connected products.
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted">
            Demore Technology Solutions is the parent platform. Lead Engine and Storm Scope are the
            specialized tools that sit inside the same connected growth system.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-line bg-surface/80 p-5 backdrop-blur">
            <p className="kicker">Parent</p>
            <h3 className="mt-2 font-display text-xl font-semibold">Demore Technology Solutions</h3>
            <p className="mt-2 text-sm text-muted">
              Custom websites, AI bots, growth, and connected systems.
            </p>
            <Button asChild variant="outline" className="mt-4" size="sm">
              <Link to="/platform">Explore platform</Link>
            </Button>
          </div>
          <div className="rounded-xl border border-line bg-surface/80 p-5 backdrop-blur">
            <p className="kicker">Daughter</p>
            <h3 className="mt-2 font-display text-xl font-semibold">Demore Lead Engine</h3>
            <p className="mt-2 text-sm text-muted">
              Campaign workspace, lead review, conversations, and handoffs for contractors.
            </p>
            <Button asChild variant="outline" className="mt-4" size="sm">
              <a href="https://www.demoreleadengine.com/" target="_blank" rel="noopener noreferrer">
                Visit Lead Engine
              </a>
            </Button>
          </div>
          <div className="rounded-xl border border-line bg-surface/80 p-5 backdrop-blur">
            <p className="kicker">Daughter</p>
            <h3 className="mt-2 font-display text-xl font-semibold">Storm Scope</h3>
            <p className="mt-2 text-sm text-muted">
              Storm radar, hail history, job-site weather, canvassing, and crew scheduling.
            </p>
            <Button asChild variant="outline" className="mt-4" size="sm">
              <a href="https://storm-scope.com/" target="_blank" rel="noopener noreferrer">
                Visit Storm Scope
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
