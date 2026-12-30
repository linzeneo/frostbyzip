"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Sprout, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Frost Calculator" },
  { href: "/seed-starting-calculator", label: "Seed Calculator" },
  { href: "/planting-calendar", label: "Planting Calendar" },
  { href: "/raised-bed-soil-calculator", label: "Raised Bed Soil" },
  { href: "/crops/tomatoes", label: "Crop Guides" },
  { href: "/about", label: "Methodology" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#e2dacb] bg-[#faf7f0]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label="FrostByZip Home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1e4d3b] text-[#e9f4ee] shadow-sm transition group-hover:bg-[#163b2d]">
            <Sprout className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="font-display text-lg font-bold leading-none text-[#1a241e]">
              FrostByZip
            </span>
            <span className="text-[11px] font-medium tracking-wide text-[#5a665e]">
              2027 US Frost &amp; Seed Planner
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : item.href === "/crops/tomatoes"
                  ? pathname.startsWith("/crops/")
                  : pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-[#e9f3ed] text-[#1e4d3b]"
                    : "text-[#3b4740] hover:bg-[#f0eadd] hover:text-[#1a241e]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Toggle navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#dcd3c2] bg-white text-[#1a241e] md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#e2dacb] bg-[#faf7f0] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : item.href === "/crops/tomatoes"
                    ? pathname.startsWith("/crops/")
                    : pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-[#e9f3ed] text-[#1e4d3b]"
                      : "text-[#36423a] hover:bg-[#f0eadd]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
