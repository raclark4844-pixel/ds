import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { AssistantWebsiteReview } from "@/components/assistant-website-review";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/section";
import { EMAIL } from "@/lib/site";
import { faqJsonLd, pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

const TITLE = "Website Design, AI Bots, Lead Engine & Storm Scope | Demore Tech";
const DESCRIPTION =
  "Custom website design, ecommerce, AI bots, growth marketing, Demore Lead Engine, and Storm Scope storm intelligence. Based in Mentor, Ohio, serving clients nationwide.";

const LOCATION =
  "Based in Mentor, Ohio. We meet clients at their location or a convenient spot nearby, and work remotely nationwide.";
const PHONE_VISIBLE = "440-920-6133";
const PHONE_TEL = "tel:+14409206133";
const MAILTO = `mailto:${EMAIL}`;

export const Route = createFileRoute("/")({
  head: () =>
    pageHead({
      title: TITLE,
      description: DESCRIPTION,
      path: "/",
    }),
  component: Home,
});

const serviceAreas = [
  {
    number: "01",
    title: "Website design and ecommerce",
    accent: "bg-hot",
    to: "/websites",
    label: "Explore website design",
    body: "Give your business a digital home that looks like you, explains what you offer, and makes the next step easy. We design new sites, refresh existing ones, and build online stores around the way your customers buy.",
    details: [
      "Custom design, mobile layouts, and clear navigation",
      "Service pages, product catalogs, menus, and campaign landing pages",
      "Contact forms, booking paths, checkout, and conversion tracking",
    ],
    outcome: "A clear path from first impression to inquiry, booking, or purchase.",
  },
  {
    number: "02",
    title: "Bots and business automation",
    accent: "bg-flare",
    to: "/automation",
    label: "Explore bots and automation",
    body: "Put useful assistants and repeatable workflows behind your website and daily operations. Connect customer questions, content preparation, lead intake, and follow-up to the tools your team already uses.",
    details: [
      "Website Q&A assistants and internal knowledge bots",
      "Lead routing, CRM handoffs, alerts, and follow-up tasks",
      "Social scheduling, AI-generated content drafts, and approval workflows",
    ],
    outcome: "Less repetitive work, with your team in control of what gets published and sent.",
  },
  {
    number: "03",
    title: "Demore Lead Engine",
    accent: "bg-sun",
    to: "/lead-generation",
    label: "Explore Demore Lead Engine",
    body: "The private campaign workspace that connects your website, campaigns, conversations, and qualified handoffs. Plan campaigns by industry and territory, review the leads that come in, manage replies, and hand opportunities to your team.",
    details: [
      "Customer records and campaign planning with territories and qualification questions",
      "Lead review, a shared SMS and email inbox, and AI reply drafts your team reviews",
      "Campaign history, cost views, and team controls in one workspace",
    ],
    outcome: "A clear path from campaign draft to a qualified opportunity your team can act on.",
  },
  {
    number: "03b",
    title: "Storm Scope",
    accent: "bg-volt",
    to: "/platform",
    label: "Explore Storm Scope",
    body: "StormScope by Demore is the storm, hail, and job-site intelligence platform for roofing and exterior contractors. Track live radar, hail and wind history, weather alerts, canvassing lists, quotes, and crew scheduling in one place.",
    details: [
      "Live radar, hail swaths, and address-level hail/wind history reports",
      "Job-site weather, photos, claims, and safety alerts (wind, lightning, rain)",
      "Canvassing, territories, routes, quotes, and weather-aware crew scheduling",
    ],
    outcome: "From storm detection to signed job, with weather intelligence built in.",
  },
  {
    number: "04",
    title: "Growth and search",
    accent: "bg-volt",
    to: "/growth",
    label: "Explore growth services",
    body: "Help the right people discover your business and understand why to choose it. This work covers search-engine optimization (SEO), visibility in AI-generated answers (GEO / AEO), local discovery, campaign content, and conversion-rate optimization (CRO).",
    details: [
      "SEO, local search, and AI-answer visibility",
      "Campaign content, social presence, and targeted landing pages",
      "CRO, analytics, and intake workflows",
    ],
    outcome: "A measurable customer journey from discovery through follow-up.",
  },
  {
    number: "05",
    title: "Custom tools and connected systems",
    accent: "bg-hot",
    to: "/platform",
    label: "Explore custom tools and systems",
    body: "Turn an idea or a manual process into a purpose-built web system. We use AI-assisted development to create connected websites, dashboards, portals, and workflows tailored to your business.",
    details: [
      "Custom dashboards, customer portals, and business workspaces",
      "AI-assisted content tools and connected marketing systems",
      "Forms, data, integrations, and workflows shaped around your process",
    ],
    outcome: "A system built around how your business works, with room to grow.",
  },
] as const;

// ... rest of file continues as before with hero buttons updated ...
