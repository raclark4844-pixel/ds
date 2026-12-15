import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { NEED_MAP, STORAGE_KEY, industryOptions, wantBuilt } from "@/lib/intake";
import {
  BRIEF_ERROR,
  PROJECT_BRIEF_ENDPOINT,
  briefErrorFromResponse,
  fieldsFromStored,
  honeypotFilled,
  initialIndustries,
  initialWants,
  validateProjectBrief,
  type FieldName,
  type ShortBriefFields,
} from "@/lib/project-brief-payload";
import { SMS_CONSENT_DISCLOSURE } from "@/lib/sms-disclosure";
import { EMAIL, EMAIL_MAILTO, PHONE, PHONE_TEL } from "@/lib/site";
import { TURNSTILE_ACTION, TURNSTILE_SCRIPT_SRC, turnstileSiteKey } from "@/lib/turnstile";
import { cn } from "@/lib/utils";

const control =
  "w-full min-h-12 rounded-lg border border-line bg-elevated px-4 text-fg placeholder:text-faint";

function emptyFields(need?: string, industry?: string): ShortBriefFields {
  return {
    industries: initialIndustries(industry),
    name: "",
    email: "",
    businessName: "",
    phone: "",
    smsOptIn: false,
    website: "",
    city: "",
    serviceArea: "",
    wants: initialWants(need, NEED_MAP),
    budget: "",
    goal: "",
    consent: false,
  };
}

function toggle(list: readonly string[], value: string) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

function BriefFallback() {
  return (
    <p className="text-sm text-muted">
      Call{" "}
      <a
        href={PHONE_TEL}
        className="text-fg underline decoration-line underline-offset-4 hover:text-volt"
      >
        {PHONE}
      </a>{" "}
      or email{" "}
      <a
        href={EMAIL_MAILTO}
        className="text-fg underline decoration-line underline-offset-4 hover:text-volt"
      >
        {EMAIL}
      </a>
      .
    </p>
  );
}

export function IntakeForm({
  need,
  industry,
  reportId,
  handoffToken,
}: {
  need?: string;
  industry?: string;
  reportId?: string;
  handoffToken?: string;
}) {
  const siteKey = turnstileSiteKey();
  const [fields, setFields] = useState(() => emptyFields(need, industry));
  const [routeIds, setRouteIds] = useState({
    reportId: reportId ?? "",
    handoffToken: handoffToken ?? "",
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [invalid, setInvalid] = useState<FieldName[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [canPersist, setCanPersist] = useState(false);
  const [token, setToken] = useState("");
  const [widgetFailed, setWidgetFailed] = useState(false);
  const widgetId = useRef("");
  const widgetHost = useRef<HTMLDivElement>(null);
  const finished = useRef(false);

  useEffect(() => {
    let stored: unknown = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) stored = JSON.parse(raw);
    } catch {
      stored = null;
    }
    setFields((current) => {
      const restored = fieldsFromStored(stored, current);
      const wants = need
        ? [...new Set([...restored.wants, ...initialWants(need, NEED_MAP)])]
        : restored.wants;
      return {
        ...restored,
        industries: industry ? initialIndustries(industry) : restored.industries,
        wants,
      };
    });
    if (stored && typeof stored === "object") {
      const raw = stored as Record<string, unknown>;
      setRouteIds((current) => ({
        reportId:
          reportId || current.reportId || (typeof raw.reportId === "string" ? raw.reportId : ""),
        handoffToken:
          handoffToken ||
          current.handoffToken ||
          (typeof raw.handoffToken === "string" ? raw.handoffToken : ""),
      }));
    }
    setCanPersist(true);
  }, [need, industry, reportId, handoffToken]);

  useEffect(() => {
    if (!canPersist || finished.current) return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...fields,
        reportId: routeIds.reportId,
        handoffToken: routeIds.handoffToken,
      }),
    );
  }, [canPersist, fields, routeIds]);

  useEffect(() => {
    if (!siteKey) return;
    const host = widgetHost.current;
    if (!host) return;
    let cancelled = false;
    let rendered = "";
    const render = () => {
      if (cancelled || rendered || !host.isConnected || !window.turnstile) return;
      rendered = window.turnstile.render(host, {
        sitekey: siteKey,
        action: TURNSTILE_ACTION,
        theme: "dark",
        callback: (next) => {
          setToken(next);
          setWidgetFailed(false);
        },
        "expired-callback": () => setToken(""),
        "error-callback": () => {
          setToken("");
          setWidgetFailed(true);
        },
      });
      widgetId.current = rendered;
    };
    render();
    const script = document.querySelector<HTMLScriptElement>(
      `script[src="${TURNSTILE_SCRIPT_SRC}"]`,
    );
    script?.addEventListener("load", render);
    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      if (window.turnstile) {
        render();
        window.clearInterval(timer);
        return;
      }
      if (tries >= 40) {
        window.clearInterval(timer);
        if (!cancelled) setWidgetFailed(true);
      }
    }, 250);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      script?.removeEventListener("load", render);
      if (rendered) window.turnstile?.remove(rendered);
      widgetId.current = "";
    };
  }, [siteKey]);

  function patch(partial: Partial<ShortBriefFields>) {
    setFields((current) => ({ ...current, ...partial }));
    setErrors([]);
    setInvalid([]);
  }

  function bad(name: FieldName) {
    return invalid.includes(name);
  }

  function resetWidget() {
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
    setToken("");
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || finished.current) return;
    const trap = String(new FormData(event.currentTarget).get("company_website") ?? "");
    if (honeypotFilled(trap)) {
      finished.current = true;
      setSubmitted(true);
      return;
    }
    const result = validateProjectBrief({
      ...fields,
      reportId: routeIds.reportId,
      handoffToken: routeIds.handoffToken,
    });
    if (!result.ok) {
      setErrors(result.errors);
      setInvalid(result.invalid);
      return;
    }
    if (!siteKey || widgetFailed) {
      setErrors([siteKey ? BRIEF_ERROR.bot : BRIEF_ERROR.unconfigured]);
      return;
    }
    if (!token) {
      setErrors([BRIEF_ERROR.bot]);
      return;
    }
    setSubmitting(true);
    setErrors([]);
    setInvalid([]);
    try {
      const response = await fetch(PROJECT_BRIEF_ENDPOINT, {
        method: "POST",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
          "x-turnstile-token": token,
        },
        body: JSON.stringify(result.payload),
      });
      if (!response.ok) {
        setErrors([await briefErrorFromResponse(response)]);
        resetWidget();
        return;
      }
      finished.current = true;
      localStorage.removeItem(STORAGE_KEY);
      setSubmitted(true);
    } catch {
      setErrors([BRIEF_ERROR.submit]);
      resetWidget();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <form
        id="project-brief"
        method="post"
        action={PROJECT_BRIEF_ENDPOINT}
        noValidate
        hidden={submitted}
        className="rounded-xl border border-line bg-surface p-5 sm:p-8"
        onSubmit={(event) => void onSubmit(event)}
      >
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="company_website">Company website</label>
          <input
            type="text"
            id="company_website"
            name="company_website"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <input type="hidden" name="reportId" value={routeIds.reportId} />
        <input type="hidden" name="handoffToken" value={routeIds.handoffToken} />

        {routeIds.reportId ? (
          <p className="rounded-lg border border-volt/40 bg-volt-dim px-4 py-3 text-sm text-volt">
            Continuing Demore Report ID <strong>{routeIds.reportId}</strong>. This same ID stays
            with the project brief, admin queue, CRM handoff and follow-up.
          </p>
        ) : null}

        <fieldset className={routeIds.reportId ? "mt-8" : ""}>
          <legend className="text-sm font-medium text-fg">
            Industries <span aria-hidden="true">*</span>
          </legend>
          <p id="industry-hint" className="mt-1 text-xs text-faint">
            Select all that apply; choose at least one.
          </p>
          <div
            role="group"
            aria-describedby={bad("industries") ? "industry-hint brief-errors" : "industry-hint"}
            aria-invalid={bad("industries") || undefined}
            className="mt-3 grid gap-2 sm:grid-cols-2"
          >
            {industryOptions.map((item) => (
              <label
                key={item}
                className="flex min-h-12 cursor-pointer items-start gap-3 rounded-lg border border-line bg-elevated px-4 py-3"
              >
                <input
                  type="checkbox"
                  name="industry[]"
                  value={item}
                  className="mt-1 size-5 accent-hot"
                  checked={fields.industries.includes(item)}
                  onChange={() => patch({ industries: toggle(fields.industries, item) })}
                />
                <span>{item}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <p className="mt-5 flex flex-col gap-2">
          <label htmlFor="name" className="text-sm font-medium text-fg">
            Full name <span aria-hidden="true">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            aria-required="true"
            maxLength={120}
            className={control}
            value={fields.name}
            aria-invalid={bad("name") || undefined}
            aria-describedby={bad("name") ? "brief-errors" : undefined}
            onChange={(event) => patch({ name: event.target.value })}
          />
        </p>

        <p className="mt-5 flex flex-col gap-2">
          <label htmlFor="email" className="text-sm font-medium text-fg">
            Email <span aria-hidden="true">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            aria-required="true"
            maxLength={254}
            className={control}
            value={fields.email}
            aria-invalid={bad("email") || undefined}
            aria-describedby={bad("email") ? "brief-errors" : undefined}
            onChange={(event) => patch({ email: event.target.value })}
          />
        </p>

        <p className="mt-5 flex flex-col gap-2">
          <label htmlFor="businessName" className="text-sm font-medium text-fg">
            Business name
          </label>
          <input
            id="businessName"
            name="businessName"
            type="text"
            autoComplete="organization"
            maxLength={160}
            className={control}
            value={fields.businessName}
            onChange={(event) => patch({ businessName: event.target.value })}
          />
        </p>

        <p className="mt-5 flex flex-col gap-2">
          <label htmlFor="phone" className="text-sm font-medium text-fg">
            Phone
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={60}
            className={control}
            value={fields.phone}
            onChange={(event) => patch({ phone: event.target.value })}
          />
        </p>

        <div className="mt-5 rounded-lg border border-line bg-elevated px-4 py-3">
          <label htmlFor="smsOptIn" className="flex cursor-pointer items-start gap-3">
            <input
              id="smsOptIn"
              name="smsOptIn"
              type="checkbox"
              value="yes"
              className="mt-1 size-5 accent-hot"
              checked={fields.smsOptIn}
              onChange={(event) => patch({ smsOptIn: event.target.checked })}
            />
            <span className="text-sm leading-relaxed">{SMS_CONSENT_DISCLOSURE}</span>
          </label>
          <p className="mt-3 pl-8 text-sm leading-relaxed">
            <Link
              to="/privacy"
              className="underline decoration-line underline-offset-4 hover:text-volt"
            >
              Privacy Policy
            </Link>
            <span className="mx-2 text-faint" aria-hidden="true">
              ·
            </span>
            <Link
              to="/terms"
              className="underline decoration-line underline-offset-4 hover:text-volt"
            >
              Terms & Conditions
            </Link>
          </p>
        </div>

        <p className="mt-5 flex flex-col gap-2">
          <label htmlFor="website" className="text-sm font-medium text-fg">
            Current website
          </label>
          <input
            id="website"
            name="website"
            type="url"
            inputMode="url"
            autoComplete="url"
            placeholder="https://"
            className={control}
            value={fields.website}
            onChange={(event) => patch({ website: event.target.value })}
          />
        </p>

        <p className="mt-5 flex flex-col gap-2">
          <label htmlFor="city" className="text-sm font-medium text-fg">
            City / market
          </label>
          <input
            id="city"
            name="city"
            type="text"
            autoComplete="address-level2"
            className={control}
            value={fields.city}
            onChange={(event) => patch({ city: event.target.value })}
          />
        </p>

        <p className="mt-5 flex flex-col gap-2">
          <label htmlFor="serviceArea" className="text-sm font-medium text-fg">
            Service area
          </label>
          <input
            id="serviceArea"
            name="serviceArea"
            type="text"
            className={control}
            value={fields.serviceArea}
            onChange={(event) => patch({ serviceArea: event.target.value })}
          />
        </p>

        <fieldset className="mt-8">
          <legend className="text-sm font-medium text-fg">
            What are you looking for? <span aria-hidden="true">*</span>
          </legend>
          <p id="wants-hint" className="mt-1 text-xs text-faint">
            Select at least one.
          </p>
          <div
            role="group"
            aria-describedby={bad("wants") ? "wants-hint brief-errors" : "wants-hint"}
            aria-invalid={bad("wants") || undefined}
            className="mt-3 grid gap-2"
          >
            {wantBuilt.map((item) => (
              <label
                key={item.id}
                className="flex min-h-12 cursor-pointer items-start gap-3 rounded-lg border border-line bg-elevated px-4 py-3"
              >
                <input
                  type="checkbox"
                  name="wants[]"
                  value={item.id}
                  className="mt-1 size-5 accent-hot"
                  checked={fields.wants.includes(item.id)}
                  onChange={() => patch({ wants: toggle(fields.wants, item.id) })}
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <p className="mt-5 flex flex-col gap-2">
          <label htmlFor="budget" className="text-sm font-medium text-fg">
            Project budget <span aria-hidden="true">*</span>
          </label>
          <input
            id="budget"
            name="budget"
            type="number"
            inputMode="numeric"
            min={400}
            step={50}
            required
            aria-required="true"
            aria-describedby={bad("budget") ? "budget-hint brief-errors" : "budget-hint"}
            aria-invalid={bad("budget") || undefined}
            placeholder="400"
            className={control}
            value={fields.budget}
            onChange={(event) => patch({ budget: event.target.value })}
          />
          <span id="budget-hint" className="text-xs text-faint">
            Minimum project budget is $400.
          </span>
        </p>

        <p className="mt-5 flex flex-col gap-2">
          <label htmlFor="goal" className="text-sm font-medium text-fg">
            Primary goal / anything else we should know
          </label>
          <textarea
            id="goal"
            name="goal"
            rows={5}
            className={cn(control, "min-h-32 py-3")}
            value={fields.goal}
            onChange={(event) => patch({ goal: event.target.value })}
          />
        </p>

        <p className="mt-5">
          <label htmlFor="consent" className="flex cursor-pointer items-start gap-3">
            <input
              id="consent"
              name="consent"
              type="checkbox"
              value="yes"
              required
              aria-required="true"
              className="mt-1 size-5 accent-hot"
              checked={fields.consent}
              aria-invalid={bad("consent") || undefined}
              aria-describedby={bad("consent") ? "brief-errors" : undefined}
              onChange={(event) => patch({ consent: event.target.checked })}
            />
            <span className="text-sm leading-relaxed">
              I understand this is a project brief, not a contract, and results such as rankings, AI
              citations, traffic, lead volume, engagement, or conversion lifts are not guaranteed.{" "}
              <span aria-hidden="true">*</span>
            </span>
          </label>
        </p>

        <div className="mt-6">
          <p id="turnstile-label" className="text-sm font-medium text-fg">
            Bot check
          </p>
          {siteKey ? (
            <div
              ref={widgetHost}
              id="turnstile-widget"
              className="mt-3 min-h-16"
              aria-describedby="turnstile-label"
            />
          ) : (
            <p className="mt-2 text-sm text-hot" role="status">
              {BRIEF_ERROR.unconfigured}
            </p>
          )}
          {widgetFailed ? (
            <p className="mt-2 text-sm text-hot" role="status">
              The bot check did not load.
            </p>
          ) : null}
        </div>

        <div id="brief-errors" role="alert" aria-live="assertive" className="mt-6 text-sm text-hot">
          {errors.join(" ")}
        </div>

        <div className="mt-6 flex flex-col gap-4">
          <p>
            <Button type="submit" disabled={submitting || !siteKey}>
              {submitting ? "Sending…" : "Submit project brief"}
            </Button>
          </p>
          <BriefFallback />
        </div>
      </form>

      <div
        id="brief-success"
        hidden={!submitted}
        aria-live="polite"
        className="rounded-xl border border-line bg-surface p-5 sm:p-8"
      >
        <p className="kicker">Brief submitted</p>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
          Your project brief was sent.
        </h2>
        <p className="mt-3 max-w-2xl text-muted">
          Thanks. We will review your brief and follow up at the email you provided. This is a
          project brief, not a contract, and it does not guarantee rankings, AI citations, traffic,
          lead volume, engagement, or conversion lifts.
        </p>
      </div>
    </div>
  );
}
