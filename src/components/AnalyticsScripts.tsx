"use client";

import { useEffect, useState } from "react";
import {
  GA_MEASUREMENT_ID,
  analyticsEnabled,
  analyticsPagePath,
  captureUtmParams,
  getConsentStatus,
  type CookieConsentStatus,
} from "@/lib/analytics";

const GA_ID = GA_MEASUREMENT_ID;
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim() || "";
const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() || "";

function injectScriptOnce(id: string, src: string, attrs?: Record<string, string>) {
  if (typeof document === "undefined" || document.getElementById(id)) return;
  const script = document.createElement("script");
  script.id = id;
  script.async = true;
  script.src = src;
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      script.setAttribute(k, v);
    }
  }
  document.head.appendChild(script);
}

export function AnalyticsScripts() {
  const [consent, setConsent] = useState<CookieConsentStatus>(null);

  useEffect(() => {
    captureUtmParams();
    setConsent(getConsentStatus());

    const handleConsent = (event: Event) => {
      const custom = event as CustomEvent<CookieConsentStatus>;
      setConsent(custom.detail ?? getConsentStatus());
    };
    window.addEventListener("fbz:consent-change", handleConsent);
    return () => window.removeEventListener("fbz:consent-change", handleConsent);
  }, []);

  useEffect(() => {
    if (consent !== "accepted" || !analyticsEnabled()) return;

    if (GA_ID && !document.getElementById("fbz-ga4-script")) {
      window.dataLayer = window.dataLayer || [];
      if (!window.gtag) {
        window.gtag = function gtag(...args: unknown[]) {
          window.dataLayer?.push(args);
        };
      }
      try {
        window.gtag("js", new Date());
        window.gtag("config", GA_ID, {
          anonymize_ip: true,
          page_location: window.location.origin + analyticsPagePath(),
          page_referrer: "",
          send_page_view: true,
        });
      } catch {
        // Ignore ad-blocker or third-party script errors
      }
      injectScriptOnce(
        "fbz-ga4-script",
        `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`
      );
    }

    if (CLARITY_ID && !window.location.search && !window.location.hash && !document.getElementById("fbz-clarity-script")) {
      const w = window as unknown as Record<string, unknown>;
      if (typeof w.clarity !== "function") {
        const fn = (...args: unknown[]) => {
          const q = (fn as unknown as { q?: unknown[] }).q || [];
          q.push(args);
          (fn as unknown as { q?: unknown[] }).q = q;
        };
        w.clarity = fn;
      }
      injectScriptOnce(
        "fbz-clarity-script",
        `https://www.clarity.ms/tag/${encodeURIComponent(CLARITY_ID)}`
      );
    }

    if (ADSENSE_CLIENT) {
      injectScriptOnce(
        "fbz-adsense-script",
        `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADSENSE_CLIENT)}`,
        { crossorigin: "anonymous" }
      );
    }
  }, [consent]);

  return null;
}
