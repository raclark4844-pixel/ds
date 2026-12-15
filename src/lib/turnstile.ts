/** Explicit-render API. Loaded only from the /contact route head. */
export const TURNSTILE_SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

/** Must match the action the project-brief handler requires at siteverify. */
export const TURNSTILE_ACTION = "project_brief";

export function turnstileSiteKey(): string {
  const value = import.meta.env.VITE_TURNSTILE_SITE_KEY;
  return typeof value === "string" ? value.trim() : "";
}
