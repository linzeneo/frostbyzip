"use client";

import { useEffect, useRef } from "react";
import { getConsentStatus } from "@/lib/analytics";

const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() || "";

interface AdSlotProps {
  slot: string;
  format?: "horizontal" | "rectangle" | "auto";
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * CLS-safe Google AdSense container.
 * Renders nothing (`null`) when NEXT_PUBLIC_ADSENSE_CLIENT is unset so there are
 * zero empty boxes prior to AdSense approval.
 */
export function AdSlot({ slot, format = "auto", className = "" }: AdSlotProps) {
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!ADSENSE_CLIENT || pushedRef.current) return;
    if (getConsentStatus() !== "accepted") return;

    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // Ignore AdSense initialization errors in blocked/dev environments
    }
  }, []);

  if (!ADSENSE_CLIENT) {
    return null;
  }

  const minHeightClass =
    format === "rectangle" ? "min-h-[250px]" : "min-h-[100px]";

  return (
    <aside
      aria-label="Advertisement"
      className={`no-print my-6 rounded-xl border border-[#e5dfd2] bg-[#f6f2e8] p-3 text-center ${minHeightClass} ${className}`}
    >
      <p className="mb-1.5 text-[10px] font-medium uppercase tracking-widest text-[#6b756e]">
        Advertisement
      </p>
      <ins
        className="adsbygoogle block"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
