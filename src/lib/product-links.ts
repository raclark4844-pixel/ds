/**
 * Links from the parent site to the two products. Public pages carry simple UTMs so each product's
 * analytics can tell parent traffic apart. Sign-in links stay clean.
 */
export const STORMSCOPE_URL = "https://www.storm-scope.com";
export const LEAD_ENGINE_URL = "https://www.demoreleadengine.com";

export function productLink(base: string, path = "/", placement = "site") {
  const url = new URL(path, base);
  url.searchParams.set("utm_source", "demore_parent");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_campaign", placement);
  return url.toString();
}

export const stormLink = (path?: string, placement?: string) =>
  productLink(STORMSCOPE_URL, path, placement);
export const leadLink = (path?: string, placement?: string) =>
  productLink(LEAD_ENGINE_URL, path, placement);
