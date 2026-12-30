"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import type { FaqItem } from "@/lib/jsonld";

interface FaqAccordionProps {
  items: FaqItem[];
  toolName: string;
}

export function FaqAccordion({ items, toolName }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number, question: string) => {
    const next = openIndex === idx ? null : idx;
    setOpenIndex(next);
    if (next !== null) {
      trackEvent("faq_expand", {
        tool_name: toolName,
        label: question,
        success: true,
      });
    }
  };

  return (
    <div className="divide-y divide-[#e4dccd] rounded-2xl border border-[#dfd7c7] bg-white">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question} className="px-5 py-4 sm:px-6">
            <button
              type="button"
              onClick={() => toggle(idx, item.question)}
              aria-expanded={isOpen}
              className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
            >
              <span className="font-display text-base font-semibold text-[#1a241e] sm:text-lg">
                {item.question}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[#1e4d3b] transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <p className="mt-3 pr-6 text-sm leading-relaxed text-[#46534b] sm:text-[15px]">
                {item.answer}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
