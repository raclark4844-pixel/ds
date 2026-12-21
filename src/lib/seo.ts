import {
  CITY,
  CITY_LINE,
  COUNTRY,
  EMAIL,
  PHONE,
  REGION_ABBR,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";
import { LEAD_ENGINE_URL, STORMSCOPE_URL } from "@/lib/product-links";
import { isPlaceholder } from "@/lib/publish";

const postalAddress = isPlaceholder(CITY)
  ? { "@type": "PostalAddress", addressCountry: "US" }
  : {
      "@type": "PostalAddress",
      addressLocality: CITY,
      addressRegion: REGION_ABBR,
      addressCountry: "US",
    };

const areaServed = { "@type": "Country", name: COUNTRY };

/** United States and Ohio. City-only address stays on postalAddress — no street or postal code. */
const entityAreaServed = [
  { "@type": "Country", name: COUNTRY },
  { "@type": "State", name: "Ohio" },
];

function contactFields() {
  return {
    ...(isPlaceholder(EMAIL) ? {} : { email: EMAIL }),
    ...(isPlaceholder(PHONE) ? {} : { telephone: PHONE }),
  };
}

/** Published business phone for the shared organization graph. Not an Offer or price. */
function entityContact() {
  return {
    ...contactFields(),
    telephone: "+1-440-920-6133",
  };
}

export function pageHead({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}) {
  const url = `${SITE_URL}${path}`;
  const og = `${SITE_URL}/og.png`;
  const privatePage = /^\/(?:login|workspace|admin|control-center-admin|lead-inbox)(?:\/|$)/.test(
    path,
  );
  return {
    scripts: privatePage
      ? []
      : [
          {
            type: "application/ld+json",
            children: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              "@id": `${url}#webpage`,
              url,
              name: title,
              description,
              isPartOf: { "@id": `${SITE_URL}/#website` },
              ...(path === "/" ? { about: { "@id": `${SITE_URL}/#organization` } } : {}),
              publisher: { "@id": `${SITE_URL}/#organization` },
              inLanguage: "en-US",
            }).replace(/</g, "\\u003c"),
          },
        ],
    meta: [
      { title },
      { name: "description", content: description },
      {
        name: "robots",
        content: privatePage
          ? "noindex,nofollow"
          : "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1",
      },
      { name: "author", content: SITE_NAME },
      ...(isPlaceholder(CITY_LINE) ? [] : [{ name: "geo.placename", content: CITY_LINE }]),
      ...(REGION_ABBR ? [{ name: "geo.region", content: `US-${REGION_ABBR}` }] : []),
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { property: "og:image", content: og },
      { property: "og:image:alt", content: `${SITE_NAME} digital technology and growth solutions` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: og },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

/** Same ids the product sites use for themselves, so search engines can join the three. */
const products = [
  {
    name: "StormScope",
    url: STORMSCOPE_URL,
    organizationId: `${STORMSCOPE_URL}/#organization`,
    appId: `${STORMSCOPE_URL}/#app`,
    description:
      "Storm tracking and a CRM for roofing and exterior contractors: leads, job sites, claims, quotes, invoices, and crew weather.",
  },
  {
    name: "Demore Lead Engine",
    url: LEAD_ENGINE_URL,
    organizationId: `${LEAD_ENGINE_URL}/#organization`,
    appId: `${LEAD_ENGINE_URL}/#software`,
    description: "Managed lead generation for exterior and home-service contractors.",
  },
] as const;

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        legalName: "Demore Technology Solutions LLC",
        url: SITE_URL,
        logo: `${SITE_URL}/logo.png`,
        image: `${SITE_URL}/logo.png`,
        ...entityContact(),
        address: postalAddress,
        areaServed: entityAreaServed,
        sameAs: ["https://www.google.com/maps?cid=11038014414842148303"],
        hasMap: "https://www.google.com/maps?cid=11038014414842148303",
        description:
          "Demore Technology Solutions is the parent company of StormScope, a storm tracking app and CRM for exterior contractors, and Demore Lead Engine, managed contractor lead generation. It also builds custom websites and business automation. Based in Mentor, Ohio and serving clients nationwide.",
        subOrganization: products.map((item) => ({
          "@type": "Organization",
          "@id": item.organizationId,
          name: item.name,
          url: `${item.url}/`,
        })),
        knowsAbout: [
          "storm intelligence for contractors",
          "hail and wind history",
          "CRM for roofing contractors",
          "contractor lead generation",
          "AI-assisted digital marketing",
          "lead generation",
          "SEO",
          "search engine optimization",
          "AEO",
          "answer engine optimization",
          "GEO",
          "generative engine optimization",
          "CRO",
          "conversion rate optimization",
          "technical SEO",
          "website performance",
          "user experience",
          "custom websites",
          "ecommerce",
          "landing pages",
          "analytics",
          "conversion tracking",
          "social media automation",
          "Google Business Profile automation",
          "review workflows",
          "content automation",
          "business workflow automation",
          "AI assistants",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        publisher: { "@id": `${SITE_URL}/#organization` },
        about: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en-US",
      },
      ...products.map((item) => ({
        "@type": "SoftwareApplication",
        "@id": item.appId,
        name: item.name,
        description: item.description,
        url: `${item.url}/`,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        publisher: { "@id": item.organizationId },
      })),
      {
        "@type": "ProfessionalService",
        "@id": `${SITE_URL}/#service`,
        name: SITE_NAME,
        url: SITE_URL,
        ...entityContact(),
        address: postalAddress,
        areaServed: entityAreaServed,
        description:
          "Nationwide digital technology, website, ecommerce, AI-assisted marketing, lead-generation, search optimization, analytics, content, and automation services.",
        serviceType: [
          "Website development",
          "Ecommerce development",
          "AI-assisted digital marketing",
          "Lead generation",
          "Business automation",
          "Search engine optimization",
          "Answer engine optimization",
          "Generative engine optimization",
          "Conversion rate optimization",
          "Analytics implementation",
          "Conversion tracking",
          "Content and social automation",
        ],
      },
    ],
  };
}

export function serviceJsonLd({
  name,
  description,
  path,
  serviceType,
}: {
  name: string;
  description: string;
  path: string;
  serviceType: string | string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}${path}#service`,
    name,
    description,
    url: `${SITE_URL}${path}`,
    areaServed,
    serviceType,
    provider: {
      "@id": `${SITE_URL}/#organization`,
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}

export function breadcrumbJsonLd(items: readonly { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

export function faqJsonLd(items: readonly { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}
