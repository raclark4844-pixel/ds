export type AppPath =
  | "/"
  | "/control-center"
  | "/platform"
  | "/websites"
  | "/lead-generation"
  | "/stormscope"
  | "/growth"
  | "/automation"
  | "/industries"
  | "/contact"
  | "/work"
  | "/process"
  | "/compare"
  | "/about"
  | "/security";

export type NavItem = {
  to: AppPath;
  label: string;
  short?: string;
};

export const featuredPills: readonly NavItem[] = [
  { to: "/stormscope", label: "StormScope", short: "StormScope" },
  { to: "/lead-generation", label: "Lead Engine", short: "Leads" },
  { to: "/about", label: "Our companies", short: "About" },
  { to: "/websites", label: "Websites & ecommerce", short: "Sites" },
  { to: "/growth", label: "Growth", short: "Growth" },
  { to: "/automation", label: "AI & automation", short: "AI" },
];

export const featuredPillsWide = featuredPills;

export const dockTabs: readonly NavItem[] = [
  { to: "/", label: "Home", short: "Home" },
  { to: "/stormscope", label: "StormScope", short: "StormScope" },
  { to: "/lead-generation", label: "Lead Engine", short: "Leads" },
  { to: "/about", label: "Our companies", short: "About" },
  { to: "/websites", label: "Websites", short: "Sites" },
  { to: "/automation", label: "Automation", short: "AI" },
  { to: "/growth", label: "Growth", short: "Growth" },
  { to: "/platform", label: "Connected system", short: "Platform" },
  { to: "/compare", label: "Compare options", short: "Compare" },
  { to: "/industries", label: "Industries", short: "Industries" },
  { to: "/contact", label: "Request a consultation", short: "Consult" },
];

export const allMainPages: readonly NavItem[] = [
  { to: "/", label: "Home" },
  { to: "/stormscope", label: "StormScope" },
  { to: "/lead-generation", label: "Lead Engine" },
  { to: "/about", label: "Our companies" },
  { to: "/websites", label: "Websites & Ecommerce" },
  { to: "/growth", label: "Growth" },
  { to: "/automation", label: "AI & Automation" },
  { to: "/platform", label: "Connected system" },
  { to: "/control-center", label: "AI Control Center" },
  { to: "/industries", label: "Industries" },
  { to: "/work", label: "Work" },
  { to: "/process", label: "Process" },
  { to: "/compare", label: "Compare options" },
  { to: "/security", label: "Security" },
  { to: "/contact", label: "Request a consultation" },
];

export const laterPages: readonly NavItem[] = [
  { to: "/work", label: "Work" },
  { to: "/process", label: "Process" },
];

export function pathMatches(to: AppPath, pathname: string): boolean {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function featuredActive(to: AppPath, pathname: string): boolean {
  return pathMatches(to, pathname);
}
