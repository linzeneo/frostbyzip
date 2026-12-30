"use client";

import Link from "next/link";
import { Sprout } from "lucide-react";
import { CONTACT_EMAIL } from "@/lib/site";

const CROP_LINKS = [
  { href: "/crops/tomatoes", label: "Tomatoes" },
  { href: "/crops/peppers", label: "Peppers" },
  { href: "/crops/lettuce", label: "Lettuce" },
  { href: "/crops/cucumbers", label: "Cucumbers" },
  { href: "/crops/basil", label: "Basil" },
  { href: "/crops/broccoli", label: "Broccoli" },
  { href: "/crops/carrots", label: "Carrots" },
  { href: "/crops/zucchini", label: "Zucchini" },
  { href: "/crops/beans", label: "Bush Beans" },
  { href: "/crops/peas", label: "Sugar Snap Peas" },
];

export function SiteFooter() {
  const openCookiePreferences = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("fbz:open-consent"));
    }
  };

  return (
    <footer className="no-print mt-16 border-t border-[#dfd7c7] bg-[#f3eee2]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1e4d3b] text-[#e9f4ee]">
                <Sprout className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-bold text-[#1a241e]">
                FrostByZip
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[#4b5850]">
              Fast, zero-login US last frost date &amp; 2027 seed starting planner built on the 2023 USDA Plant Hardiness Zone Map (PRISM / Oregon State University) and NOAA 1991–2020 climate normals.
            </p>
            <p className="mt-3 text-xs text-[#647068]">
              Questions or microclimate corrections:{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-medium text-[#1e4d3b] underline underline-offset-2"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#5a665e]">
              Garden Calculators
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/" className="text-[#2c3830] hover:text-[#1e4d3b] hover:underline">
                  Last Frost Date by ZIP
                </Link>
              </li>
              <li>
                <Link
                  href="/seed-starting-calculator"
                  className="text-[#2c3830] hover:text-[#1e4d3b] hover:underline"
                >
                  Seed Starting Calculator
                </Link>
              </li>
              <li>
                <Link
                  href="/planting-calendar"
                  className="text-[#2c3830] hover:text-[#1e4d3b] hover:underline"
                >
                  USDA Zone Planting Calendar
                </Link>
              </li>
              <li>
                <Link
                  href="/raised-bed-soil-calculator"
                  className="text-[#2c3830] hover:text-[#1e4d3b] hover:underline"
                >
                  Raised Bed Soil Calculator
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#5a665e]">
              2027 Crop Guides
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {CROP_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#2c3830] hover:text-[#1e4d3b] hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#5a665e]">
              Site &amp; Legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/about" className="text-[#2c3830] hover:text-[#1e4d3b] hover:underline">
                  About &amp; Data
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-[#2c3830] hover:text-[#1e4d3b] hover:underline">
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-[#2c3830] hover:text-[#1e4d3b] hover:underline"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-[#2c3830] hover:text-[#1e4d3b] hover:underline">
                  Terms of Use
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openCookiePreferences}
                  className="cursor-pointer text-left text-[#2c3830] hover:text-[#1e4d3b] hover:underline"
                >
                  Cookie Settings
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[#dfd7c7] pt-6 text-xs text-[#606d64] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} FrostByZip. All calculations run locally in your browser.</p>
          <p>
            Frost dates are 30-year historical averages—always verify your local 10-day weather forecast before planting.
          </p>
        </div>
      </div>
    </footer>
  );
}
