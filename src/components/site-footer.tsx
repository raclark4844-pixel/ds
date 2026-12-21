import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/logo";
import { FeaturedPills } from "@/components/site-dock";
import { featuredPillsWide, allMainPages } from "@/lib/nav";
import { AREA_LINE, CITY_LINE, EMAIL, EMAIL_MAILTO, PHONE, PHONE_TEL, SITE_NAME } from "@/lib/site";
import { PageButtons } from "@/components/page-buttons";
import { leadLink, stormLink } from "@/lib/product-links";
import { isPlaceholder } from "@/lib/publish";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="mx-auto hidden max-w-6xl px-4 pt-8 xl:block sm:px-6">
        <FeaturedPills items={featuredPillsWide} />
      </div>
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Logo size="footer" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            {SITE_NAME} is the company behind StormScope and Demore Lead Engine. We also design
            custom websites, automation, and business tools. Based in Mentor, Ohio and serving
            clients nationwide.
          </p>
          <dl className="mt-6 space-y-1 text-sm text-muted">
            {!isPlaceholder(EMAIL) ? (
              <div className="flex gap-3">
                <dt className="w-16 text-faint">Email</dt>
                <dd>
                  <a className="text-fg underline-offset-4 hover:underline" href={EMAIL_MAILTO}>
                    {EMAIL}
                  </a>
                </dd>
              </div>
            ) : null}
            {!isPlaceholder(PHONE) ? (
              <div className="flex items-center gap-3">
                <dt className="w-16 text-faint">Phone</dt>
                <dd>
                  <a
                    href={PHONE_TEL}
                    className="inline-flex min-h-11 items-center text-fg underline-offset-4 hover:underline"
                  >
                    <span className="sr-only">Call </span>
                    {PHONE}
                  </a>
                </dd>
              </div>
            ) : null}
            <div className="flex gap-3">
              <dt className="w-16 text-faint">Base</dt>
              <dd>{CITY_LINE}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-16 text-faint">Area</dt>
              <dd>{AREA_LINE}</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm text-muted">
            <a
              href="https://www.google.com/maps?cid=11038014414842148303"
              target="_blank"
              rel="noopener"
              className="underline decoration-line underline-offset-4 hover:text-volt"
            >
              Find us on Google
            </a>
          </p>
          <p className="mt-4 text-sm text-muted">
            Need custom work?{" "}
            <Link
              to="/contact"
              className="underline decoration-line underline-offset-4 hover:text-volt"
            >
              Request a consultation
            </Link>
            .
          </p>
        </div>
        <div className="grid gap-8 lg:col-span-7">
          <div>
            <p className="kicker">Our companies</p>
            <ul className="mt-4 flex flex-wrap gap-3 text-sm">
              <li>
                <a
                  href={stormLink("/", "footer")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center rounded-pill border border-line px-4 text-fg hover:text-volt"
                >
                  StormScope
                </a>
              </li>
              <li>
                <a
                  href={leadLink("/", "footer")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center rounded-pill border border-line px-4 text-fg hover:text-volt"
                >
                  Demore Lead Engine
                </a>
              </li>
              <li>
                <Link
                  to="/control-center"
                  className="inline-flex min-h-11 items-center rounded-pill border border-line px-4 text-fg hover:text-volt"
                >
                  AI Control Center
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="inline-flex min-h-11 items-center rounded-pill border border-line px-4 text-fg hover:text-volt"
                >
                  Family Tree AI
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="kicker">Pages</p>
            <div className="mt-4">
              <PageButtons items={allMainPages} size="sm" label="Pages" />
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-faint sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {new Date().getFullYear()} {SITE_NAME}. Rankings, AI citations, traffic, lead volume,
            engagement, and conversion lifts are not guaranteed.
          </p>
          <p className="flex flex-wrap gap-x-3 gap-y-1">
            <a
              href="#get-20-off"
              className="underline decoration-line underline-offset-4 hover:text-volt"
            >
              Get 20% off with updates
            </a>
            <Link
              to="/security"
              className="underline decoration-line underline-offset-4 hover:text-volt"
            >
              Security
            </Link>
            <Link
              to="/privacy"
              className="underline decoration-line underline-offset-4 hover:text-volt"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="underline decoration-line underline-offset-4 hover:text-volt"
            >
              Terms &amp; Conditions
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
