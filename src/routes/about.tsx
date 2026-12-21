import { createFileRoute, Link } from "@tanstack/react-router";
import { JsonLd } from "@/components/json-ld";
import { ProductHubSection } from "@/components/product-hub";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { breadcrumbJsonLd, pageHead } from "@/lib/seo";
import { EMAIL, EMAIL_MAILTO, PHONE, PHONE_TEL } from "@/lib/site";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead({
      title: "About Demore Technology Solutions | Our Companies",
      description:
        "Demore Technology Solutions is the parent company of StormScope and Demore Lead Engine. See what each one does, who runs it, and how to reach us.",
      path: "/about",
    }),
  component: AboutPage,
});

const linkClass = "text-fg underline underline-offset-4 hover:text-volt";

function AboutPage() {
  return (
    <main id="main" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <header className="pt-10 sm:pt-16">
        <p className="kicker">About</p>
        <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold tracking-tight sm:text-6xl">
          The parent company of StormScope and Demore Lead Engine
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
          Demore Technology Solutions LLC is based in Mentor, Ohio. We build and run software for
          exterior contractors, and build custom websites, automation, and business tools for
          companies nationwide.
        </p>
      </header>

      <ProductHubSection placement="about" />

      <Section title="How the companies fit together">
        <div className="max-w-3xl space-y-4 text-base leading-relaxed text-muted">
          <p>
            StormScope and Demore Lead Engine work on their own or together. Use the same email for
            both, and once it is confirmed they know you are the same person. When a lead is ready
            for a visit, press Hand off in Lead Engine: the person receiving it gets a text, and the
            lead is added to their Job Sites in StormScope. Everyone else in the campaign stays in
            Lead Engine.
          </p>
          <p>
            You can also use just one. Each has its own website, plans, sign-in, terms, and privacy
            policy.
          </p>
          <p>
            Demore Technology Solutions is the company behind both. When you see “A Demore
            Technology Solutions company” on either site, this is the company it means.
          </p>
        </div>
      </Section>

      <Section title="How we work">
        <ul className="grid gap-4 md:grid-cols-3">
          <li className="rounded-xl border border-line bg-surface p-6">
            <h3 className="font-display text-xl font-semibold">No invented proof</h3>
            <p className="mt-3 text-base leading-relaxed text-muted">
              We publish results only when the work is real and we have permission. If an example
              comes from a business we own, we say so.
            </p>
          </li>
          <li className="rounded-xl border border-line bg-surface p-6">
            <h3 className="font-display text-xl font-semibold">Sources shown</h3>
            <p className="mt-3 text-base leading-relaxed text-muted">
              Weather data should show where it came from and when. A storm estimate is not proof of
              damage.
            </p>
          </li>
          <li className="rounded-xl border border-line bg-surface p-6">
            <h3 className="font-display text-xl font-semibold">People approve</h3>
            <p className="mt-3 text-base leading-relaxed text-muted">
              AI helps with research, drafts, and repeat work. A person decides what gets published
              or sent.
            </p>
          </li>
        </ul>
      </Section>

      <Section title="Talk with us">
        <p className="max-w-2xl text-base leading-relaxed text-muted">
          Write to Ryan Bomer at{" "}
          <a href={EMAIL_MAILTO} className={linkClass}>
            {EMAIL}
          </a>{" "}
          or call{" "}
          <a href={PHONE_TEL} className={linkClass}>
            {PHONE}
          </a>
          . You can also read our{" "}
          <Link to="/security" className={linkClass}>
            security page
          </Link>
          .
        </p>
        <Button asChild size="lg" variant="outline" className="mt-6">
          <Link to="/contact">Request a consultation</Link>
        </Button>
      </Section>
    </main>
  );
}
