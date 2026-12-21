import type { ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbJsonLd, pageHead } from "@/lib/seo";
import { LEAD_ENGINE_URL, STORMSCOPE_URL } from "@/lib/product-links";
import { EMAIL } from "@/lib/site";

export const Route = createFileRoute("/security")({
  head: () =>
    pageHead({
      title: "Security | Demore Technology Solutions",
      description:
        "How Demore Technology Solutions handles access, data, and AI on this website, and how to report a security problem with this site, StormScope, or Lead Engine.",
      path: "/security",
    }),
  component: SecurityPage,
});

const linkClass = "text-fg underline underline-offset-4 hover:text-volt";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-2xl font-semibold tracking-tight text-fg">{title}</h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function SecurityPage() {
  return (
    <main id="main" className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Security", path: "/security" },
        ])}
      />
      <header className="pt-10 sm:pt-16">
        <p className="kicker">Security</p>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Security, in plain terms
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-muted">
          What we do on this website, what we will never ask you for, and how to tell us if
          something looks wrong.
        </p>
      </header>
      <div className="mt-12 space-y-10 text-base leading-relaxed text-muted">
        <Block title="Report a problem">
          <p>
            Email{" "}
            <a
              href={`mailto:${EMAIL}?subject=${encodeURIComponent("Security report")}`}
              className={linkClass}
            >
              {EMAIL}
            </a>{" "}
            with the subject “Security report”. Include the page address and the steps you took.
            Please don’t include passwords or another person’s information. Use this address for
            StormScope and Demore Lead Engine too.
          </p>
        </Block>
        <Block title="What we will never ask for">
          <p>
            We will not ask for your password, sign-in code, or API keys by email, text, chat, or
            form. If a message that claims to be from us does, don’t reply to it. Let us know.
          </p>
        </Block>
        <Block title="On this website">
          <p>
            Pages are served over an encrypted connection. Forms are limited to slow down automated
            abuse, and the project brief has a bot check. Customer and administrator areas need a
            sign-in.
          </p>
        </Block>
        <Block title="AI features">
          <p>
            Ask Demore sends your message to an AI provider so it can answer. Leave out anything
            private. Its answers can be wrong, and it can’t change your website or accounts.
          </p>
        </Block>
        <Block title="What we don’t claim">
          <p>
            We don’t hold a SOC 2, ISO 27001, or similar certification. If your company needs a
            security questionnaire answered before buying, send it to us and we will tell you what
            is and isn’t in place.
          </p>
        </Block>
        <Block title="Privacy and terms">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              This website:{" "}
              <Link to="/privacy" className={linkClass}>
                privacy
              </Link>{" "}
              and{" "}
              <Link to="/terms" className={linkClass}>
                terms
              </Link>
            </li>
            <li>
              StormScope:{" "}
              <a href={`${STORMSCOPE_URL}/privacy`} className={linkClass}>
                privacy
              </a>{" "}
              and{" "}
              <a href={`${STORMSCOPE_URL}/terms`} className={linkClass}>
                terms
              </a>
            </li>
            <li>
              Demore Lead Engine:{" "}
              <a href={`${LEAD_ENGINE_URL}/privacy`} className={linkClass}>
                privacy
              </a>{" "}
              and{" "}
              <a href={`${LEAD_ENGINE_URL}/terms`} className={linkClass}>
                terms
              </a>
            </li>
          </ul>
        </Block>
      </div>
    </main>
  );
}
