"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getConsentStatus, setConsentStatus } from "@/lib/analytics";

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(getConsentStatus() === null);

    const onReopen = () => setVisible(true);
    window.addEventListener("fbz:open-consent", onReopen);
    return () => window.removeEventListener("fbz:open-consent", onReopen);
  }, []);

  if (!visible) return null;

  const handleChoice = (choice: "accepted" | "essential") => {
    setConsentStatus(choice);
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="no-print fixed inset-x-0 bottom-0 z-50 border-t border-[#dfd7c7] bg-[#faf7f0]/98 backdrop-blur-md shadow-[0_-6px_24px_rgba(26,36,30,0.08)]"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-sm leading-relaxed text-[#36423a]">
          <strong className="font-semibold text-[#1a241e]">Privacy-first calculations:</strong>{" "}
          All frost lookups run locally in your browser. Optional cookies support anonymous analytics and advertising to keep FrostByZip free.{" "}
          <Link
            href="/privacy-policy"
            className="font-medium text-[#1e4d3b] underline decoration-[#1e4d3b]/40 underline-offset-2 hover:decoration-[#1e4d3b]"
          >
            Privacy Policy
          </Link>
        </p>
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleChoice("essential")}
            className="cursor-pointer rounded-lg border border-[#cfc6b4] bg-white px-3.5 py-2 text-xs font-semibold text-[#2d3831] transition hover:bg-[#f2ece0]"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => handleChoice("accepted")}
            className="cursor-pointer rounded-lg bg-[#1e4d3b] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#163b2d]"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
