/**
 * The project-brief SMS checkbox sentence published on /terms and /privacy
 * (PR #21, effective November 30, 2026). The form shows this string and sends
 * SMS_CONSENT_DISCLOSURE_VERSION. The API stores SMS_CONSENT_DISCLOSURE from
 * the server environment, so that variable must be this same sentence.
 */
export const SMS_CONSENT_DISCLOSURE =
  "I agree to receive promotional and marketing text messages from Demore Technology Solutions, such as offers and service announcements. Message frequency varies. Message and data rates may apply. Reply HELP for help or STOP to opt out at any time. Consent is not required to submit this form or to make a purchase.";

/** Must equal the server environment variable SMS_CONSENT_DISCLOSURE_VERSION. */
export const SMS_CONSENT_DISCLOSURE_VERSION = "2026-11-30";
