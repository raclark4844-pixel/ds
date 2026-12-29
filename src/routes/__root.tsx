import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SiteDock } from "@/components/site-dock";
import { SiteAssistant } from "@/components/site-assistant";
import { JsonLd } from "@/components/json-ld";
import { organizationJsonLd } from "@/lib/seo";
import { SITE_NAME, THEME_COLOR } from "@/lib/site";
import appCss from "../styles.css?url";

/** Public GA4 measurement ID. Included on every route through the root document head. */
const GA_MEASUREMENT_ID = "G-YML80BE28C";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: SITE_NAME },
      { name: "theme-color", content: THEME_COLOR },
    ],
    links: [
      {
        rel: "preload",
        href: "/fonts/syne-latin.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        href: "/fonts/outfit-latin.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "icon", href: "/favicon.ico" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
    scripts: [
      // The sign-up pop-up. StormScope and Lead Engine load this same file from this site.
      { src: "/signup.js", defer: true },
      {
        async: true,
        src: `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`,
      },
      {
        children: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}');`,
      },
    ],
  }),
  component: RootDocument,
});

function SitewideEntityJsonLd() {
  return <JsonLd data={organizationJsonLd()} />;
}

function RootDocument() {
  return (
    <html lang="en" className="dark antialiased" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="site-dock-offset min-h-dvh bg-bg font-sans text-fg">
        <PreviewHostBridge />
        <AuthProvider>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <SiteHeader />
          <Outlet />
          <SiteFooter />
          <SiteDock />
          <SiteAssistant />
          <SitewideEntityJsonLd />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  );
}
