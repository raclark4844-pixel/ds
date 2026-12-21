import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { navIcons } from "@/lib/nav-icons";
import { primaryNav } from "@/lib/site";
import { authClient, authEnabled, signOut } from "@/lib/auth/client";
import { cn } from "@/lib/utils";
import { allMainPages, pathMatches } from "@/lib/nav";
import { CompanyLinks } from "@/components/company-links";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => setOpen(false), [pathname]);
  const [signedIn, setSignedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [canSkipContact, setCanSkipContact] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [authError, setAuthError] = useState("");
  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const response = await fetch("/api/admin/review-access", { cache: "no-store" });
        if (!response.ok) {
          if (active) {
            setSignedIn(false);
            setIsAdmin(false);
            setCanSkipContact(false);
            setAdminOpen(false);
          }
          return;
        }
        const admin = await response.json();
        if (active) {
          const nextSignedIn = Boolean(admin.signedIn ?? admin.canSkipContact ?? false);
          const nextIsAdmin = Boolean(admin.isAdmin);
          const nextCanSkip = Boolean(admin.canSkipContact);
          setSignedIn(nextSignedIn);
          setIsAdmin(nextIsAdmin);
          setCanSkipContact(nextCanSkip);
          if (!nextIsAdmin) setAdminOpen(false);
        }
      } catch {
        /* Retain the last confirmed session state. */
      }
    }
    void refresh();
    window.addEventListener("focus", refresh);
    const timer = window.setInterval(refresh, 60000);
    return () => {
      active = false;
      window.removeEventListener("focus", refresh);
      window.clearInterval(timer);
    };
  }, []);
  async function logout() {
    setLoggingOut(true);
    setAuthError("");
    try {
      const response = await fetch("/api/admin/session", { method: "DELETE" });
      if (!response.ok) throw new Error("Could not log out. Please retry.");
      if (authEnabled) await signOut("/");
      else window.location.href = "/";
    } catch {
      setAuthError("Could not log out. Please retry.");
      setLoggingOut(false);
    }
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        setAdminOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-bg/75 backdrop-blur-xl">
      {signedIn ? (
        <nav aria-label="Workspace shortcuts" className="border-b border-line bg-surface">
          <div className="mx-auto flex max-w-6xl flex-wrap gap-2 px-4 py-2 sm:px-6">
            <a
              href="/workspace"
              className="inline-flex min-h-11 items-center rounded-lg border border-volt bg-volt px-4 py-2 text-sm font-medium text-bg"
            >
              Workspace · all pages
            </a>
          </div>
        </nav>
      ) : null}
      {isAdmin ? (
        <div className="border-b border-line bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-2 sm:px-6">
            <button
              type="button"
              aria-expanded={adminOpen}
              aria-controls="admin-pages-nav"
              onClick={() => {
                setAdminOpen((value) => !value);
                setOpen(false);
              }}
              className="min-h-11 rounded-lg border border-volt/30 px-4 py-2 text-sm font-medium text-volt"
            >
              {adminOpen ? "Close admin pages" : "Admin pages"}
            </button>
            {adminOpen ? (
              <nav
                id="admin-pages-nav"
                aria-label="Administrator pages"
                className="mt-2 grid gap-2 sm:grid-cols-3"
              >
                {[
                  {
                    to: "/control-center-admin",
                    label: "Multi-site control center",
                    description: "Bots, specialists, automation and spending controls",
                  },
                  {
                    to: "/admin",
                    label: "Comparison queue",
                    description: "Website reports, follow-up and comparison settings",
                  },
                  {
                    to: "/lead-inbox",
                    label: "Shared lead inbox",
                    description: "Leads and pipeline for Demore Technology Solutions",
                  },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setAdminOpen(false)}
                    className="rounded-lg border border-line px-3 py-3 text-sm hover:bg-elevated"
                  >
                    <span className="font-medium text-fg">{item.label}</span>
                    <span className="mt-1 block text-xs text-muted">{item.description}</span>
                  </Link>
                ))}
              </nav>
            ) : null}
          </div>
        </div>
      ) : null}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Logo size="header" className="shrink-0" />
        <nav
          className="hidden min-w-0 flex-wrap items-center justify-center gap-0.5 xl:flex"
          aria-label="Primary"
        >
          {primaryNav.map((item) => {
            const Icon = navIcons[item.to];
            return (
              <Link
                key={item.to}
                to={item.to}
                className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 py-2 text-xs text-muted transition hover:bg-elevated hover:text-fg"
              >
                {Icon ? <Icon className="size-4" aria-hidden="true" /> : null}
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          {signedIn ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={loggingOut}
              onClick={() => void logout()}
            >
              {loggingOut ? "Signing out…" : "Sign out"}
            </Button>
          ) : (
            <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
              <Link to="/login">Log in</Link>
            </Button>
          )}
          <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
            <Link to="/contact">Request a consultation</Link>
          </Button>
          <button
            type="button"
            className="inline-flex min-h-11 items-center rounded-lg border border-line px-3 text-sm xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
            <span className="sr-only">Menu</span>
          </button>
        </div>
      </div>
      <CompanyLinks />
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile menu"
          className="max-h-[65dvh] overflow-y-auto border-t border-line bg-bg px-4 py-3 xl:hidden"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-2 sm:grid-cols-3">
            {allMainPages.map((item) => {
              const Icon = navIcons[item.to];
              const active = pathMatches(item.to, pathname);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex min-h-12 items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm",
                    active ? "bg-volt-dim text-volt" : "text-fg hover:bg-elevated",
                  )}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
            {!signedIn && (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center rounded-lg border border-line px-3 text-sm"
              >
                Log in
              </Link>
            )}
          </div>
        </nav>
      )}
      {authError ? (
        <p className="border-t border-line px-4 py-2 text-sm text-hot sm:px-6" role="alert">
          {authError}
        </p>
      ) : null}
    </header>
  );
}
