import { ALL_CANONICAL_ROUTES, SITE_SLUG } from "./site";

export type AnalyticsEventName =
  | "tool_start"
  | "tool_complete"
  | "tool_error"
  | "result_download"
  | "result_copy"
  | "faq_expand"
  | "cta_click";

export type CookieConsentStatus = "accepted" | "essential" | null;

export interface UtmParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
}

export interface AnalyticsEventParams {
  tool_name?: string;
  success?: boolean;
  error_code?: string;
  latency_ms?: number;
  format?: "ics" | "pdf" | "csv";
  label?: string;
  crop?: string;
  zone?: string;
  zip_prefix?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface RecordedAnalyticsEvent extends AnalyticsEventParams {
  event: AnalyticsEventName;
  timestamp: string;
  site_slug: string;
  page_path: string;
  device: "mobile" | "tablet" | "desktop";
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
}

export const CONSENT_STORAGE_KEY = "fbz_cookie_consent_v1";
export const UTM_STORAGE_KEY = "fbz_utm_params_v1";
export const DEFAULT_GA_MEASUREMENT_ID = "G-6WY2HYX10Q";
export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || DEFAULT_GA_MEASUREMENT_ID;
export const DEFAULT_CLARITY_PROJECT_ID = "1020bjm7bwh";
export const CLARITY_PROJECT_ID =
  process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim() || DEFAULT_CLARITY_PROJECT_ID;
const MAX_BUFFER_EVENTS = 100;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    clarity?: (...args: unknown[]) => void;
    __fbzEvents?: RecordedAnalyticsEvent[];
  }
}

export function getConsentStatus(): CookieConsentStatus {
  if (typeof window === "undefined") return null;
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === "accepted" || val === "essential") return val;
  } catch {
    // ignore storage restrictions
  }
  return null;
}

export function setConsentStatus(status: "accepted" | "essential"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, status);
    window.dispatchEvent(new CustomEvent("fbz:consent-change", { detail: status }));
  } catch {
    // ignore storage restrictions
  }
}

export function detectDevice(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w < 640) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

// Arbitrary URL tags can contain personal data. Do not retain or forward their values.
export function captureUtmParams(): UtmParams { return {}; }

export function sanitizeAnalyticsParams(params: AnalyticsEventParams): AnalyticsEventParams {
  const safe: AnalyticsEventParams = {};
  const allowed = ["tool_name", "success", "error_code", "latency_ms", "format", "crop", "zone"];
  for (const key of allowed) {
    const value = params[key];
    if (typeof value === "boolean" || typeof value === "number") safe[key] = value;
    else if (typeof value === "string" && /^[a-zA-Z0-9_-]{1,64}$/.test(value) && !/\d{5}/.test(value)) safe[key] = value;
  }
  return safe;
}
export function analyticsPagePath(): string {
  const path = typeof window !== "undefined" ? window.location.pathname : "/";
  return ALL_CANONICAL_ROUTES.some(route => route.path === path) ? path : "/not-found";
}
export function analyticsEnabled(): boolean {
  return (
    typeof window !== "undefined" &&
    process.env.NEXT_PUBLIC_ENABLE_ANALYTICS !== "false" &&
    !["localhost", "127.0.0.1", "::1"].includes(window.location.hostname) &&
    getConsentStatus() === "accepted"
  );
}

export function trackEvent(
  eventName: AnalyticsEventName,
  params: AnalyticsEventParams = {}
): RecordedAnalyticsEvent {
  const utm = captureUtmParams();
  const pagePath = analyticsPagePath();

  const payload: RecordedAnalyticsEvent = {
    event: eventName,
    timestamp: new Date().toISOString(),
    site_slug: SITE_SLUG,
    page_path: pagePath,
    device: detectDevice(),
    ...utm,
    ...sanitizeAnalyticsParams(params),
  };

  if (typeof window !== "undefined") {
    if (!Array.isArray(window.__fbzEvents)) {
      window.__fbzEvents = [];
    }
    window.__fbzEvents.push(payload);
    if (window.__fbzEvents.length > MAX_BUFFER_EVENTS) {
      window.__fbzEvents.splice(0, window.__fbzEvents.length - MAX_BUFFER_EVENTS);
    }

    if (typeof window.gtag === "function" && analyticsEnabled()) {
      try {
        const { event: _ev, timestamp: _ts, ...gtagProps } = payload;
        window.gtag("event", eventName, gtagProps);
      } catch {
        // Ignore ad-blocker or third-party script errors
      }
    }
  }

  if (analyticsEnabled() && typeof window.clarity === "function") {
    try {
      window.clarity("event", eventName);
    } catch {
      // Ignore ad-blocker or third-party script errors
    }
  }
  return payload;
}
