import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { dockTabs, featuredActive, featuredPills, pathMatches, type AppPath } from "@/lib/nav";
import { navIcons } from "@/lib/nav-icons";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

export function FeaturedPills({
  className,
  items = featuredPills,
}: {
  className?: string;
  items?: readonly { to: AppPath; label: string; short?: string }[];
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const three = items.length >= 3;

  return (
    <div className={cn("grid gap-2", three ? "grid-cols-3" : "grid-cols-2", className)}>
      {items.map((item) => {
        const active = featuredActive(item.to, pathname);
        const Icon = navIcons[item.to];
        return (
          <Link
            key={item.to}
            to={item.to}
            aria-current={active ? "page" : undefined}
            aria-label={item.label}
            className={cn(
              "group inline-flex min-h-12 items-center justify-center gap-1.5 rounded-pill border px-2 py-2 text-center text-[9px] font-semibold uppercase tracking-[0.16em] no-underline transition-colors duration-200 min-[400px]:px-3 min-[400px]:text-[10px] sm:text-[11px] sm:tracking-[0.18em]",
              active
                ? "border-volt/50 bg-volt-dim text-volt"
                : "border-fg/25 bg-transparent text-fg hover:border-fg/45 hover:bg-elevated",
            )}
          >
            <Icon className="size-3.5 shrink-0" aria-hidden="true" />
            {item.short && item.short !== item.label ? (
              <>
                <span className="truncate sm:hidden" aria-hidden="true">
                  {item.short}
                </span>
                <span className="hidden truncate sm:inline" aria-hidden="true">
                  {item.label}
                </span>
              </>
            ) : (
              <span className="truncate" aria-hidden="true">
                {item.label}
              </span>
            )}
            <ArrowUpRight
              className="size-3.5 shrink-0 text-muted group-hover:text-fg"
              aria-hidden="true"
            />
          </Link>
        );
      })}
    </div>
  );
}

export function SiteDock() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const scrollRef = useRef<HTMLElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  useEffect(() => {
    const nav = scrollRef.current;
    if (!nav) return;
    const update = () => {
      setCanLeft(nav.scrollLeft > 2);
      setCanRight(nav.scrollWidth - nav.clientWidth - nav.scrollLeft > 2);
    };
    const observer = new ResizeObserver(update);
    observer.observe(nav);
    nav.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      nav.removeEventListener("scroll", update);
    };
  }, []);

  useEffect(() => {
    const nav = scrollRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && active) {
      const offset = active.getBoundingClientRect().left - nav.getBoundingClientRect().left;
      if (offset < 0 || offset + active.offsetWidth > nav.clientWidth) {
        nav.scrollTo({
          left: nav.scrollLeft + offset - (nav.clientWidth - active.offsetWidth) / 2,
          behavior: "instant",
        });
      }
    }
  }, [pathname]);

  function move(direction: -1 | 1) {
    const nav = scrollRef.current;
    if (!nav) return;
    nav.scrollBy({
      left: direction * Math.max(76, nav.clientWidth * 0.75),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl print:hidden"
      data-site-dock
    >
      <div className="mx-auto flex max-w-6xl items-center">
        <button
          type="button"
          aria-label="More options to the left"
          aria-controls="site-dock-tabs"
          disabled={!canLeft}
          className={cn(
            "flex min-h-14 w-9 shrink-0 items-center justify-center text-volt",
            !canLeft && "invisible",
          )}
          onClick={() => move(-1)}
        >
          <ChevronLeft className="size-6" aria-hidden="true" />
        </button>
        <nav
          id="site-dock-tabs"
          ref={scrollRef}
          aria-label="Site sections"
          className="site-dock-scroll flex min-w-0 flex-1 snap-x snap-mandatory overflow-x-auto py-1.5"
        >
          {dockTabs.map((item) => {
            const Icon = navIcons[item.to];
            const active = pathMatches(item.to, pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                aria-label={item.label}
                className={cn(
                  "flex min-h-14 min-w-[4.75rem] flex-1 snap-start flex-col items-center justify-center gap-1 rounded-md px-1 text-center no-underline transition-colors duration-200",
                  active ? "bg-volt-dim text-volt" : "text-muted hover:text-fg",
                )}
              >
                <Icon className="size-5" strokeWidth={active ? 2 : 1.5} aria-hidden="true" />
                <span className="max-w-full truncate text-[9px] font-medium leading-none tracking-wide min-[400px]:text-[10px]">
                  {item.short ?? item.label}
                </span>
              </Link>
            );
          })}
        </nav>
        <button
          type="button"
          aria-label="More options to the right"
          aria-controls="site-dock-tabs"
          disabled={!canRight}
          className={cn(
            "flex min-h-14 w-9 shrink-0 items-center justify-center text-volt",
            !canRight && "invisible",
          )}
          onClick={() => move(1)}
        >
          <ChevronRight className="size-6" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
