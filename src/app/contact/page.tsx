import Link from "next/link";
import { Mail, MapPin, Wrench } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/jsonld";
import { CONTACT_EMAIL, buildPageMetadata } from "@/lib/site";

const PAGE_TITLE = "Contact FrostByZip — Corrections & Support | FrostByZip";
const PAGE_DESCRIPTION =
  "Contact FrostByZip at hello@frostbyzip.com to report a ZIP code discrepancy, suggest a crop guide, or ask a question about our 2027 planner.";

export const metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  pathname: "/contact",
});

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <JsonLd
        data={buildWebPageJsonLd({
          name: PAGE_TITLE,
          description: PAGE_DESCRIPTION,
          pathname: "/contact",
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", pathname: "/" },
          { name: "Contact", pathname: "/contact" },
        ])}
      />

      <nav aria-label="Breadcrumb" className="mb-4 text-xs text-[#5a665e]">
        <Link href="/" className="hover:text-[#1e4d3b] hover:underline">
          Home
        </Link>{" "}
        / <span className="font-semibold text-[#1a241e]">Contact</span>
      </nav>

      <h1 className="font-display text-3xl font-bold text-[#1a241e] sm:text-4xl">
        Contact FrostByZip
      </h1>
      <p className="mt-3 text-base leading-relaxed text-[#4b5850]">
        FrostByZip is a static, privacy-first web tool with no backend form database. The fastest and most reliable way to reach our editorial team is by direct email.
      </p>

      <section className="mt-6 rounded-2xl border border-[#c9ddd0] bg-[#edf5f0] p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1e4d3b] text-white">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-[#143528]">
              Email Editorial &amp; Data Support
            </h2>
            <p className="mt-1 text-sm text-[#3b594b]">
              Send questions, data corrections, or partnership inquiries directly to:
            </p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="mt-2 inline-block font-display text-2xl font-bold text-[#1e4d3b] underline decoration-[#1e4d3b]/40 underline-offset-4 hover:decoration-[#1e4d3b]"
            >
              {CONTACT_EMAIL}
            </a>
            <p className="mt-2 text-xs text-[#4a6357]">
              We review messages weekly and prioritize missing US ZIP code reports and horticultural accuracy fixes.
            </p>
          </div>
        </div>
      </section>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-[#dfd7c7] bg-white p-6">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-[#1e4d3b]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#1a241e]">
              Reporting a ZIP Code or Frost Date Discrepancy
            </h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#4b5850]">
            To help us verify a local climate adjustment quickly, please include:
          </p>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-[#4b5850]">
            <li>Your 5-digit US ZIP code and city/state</li>
            <li>The USDA 2023 zone currently shown on FrostByZip</li>
            <li>Your local cooperative extension or NOAA weather station reference (if known)</li>
          </ul>
        </section>

        <section className="rounded-2xl border border-[#dfd7c7] bg-white p-6">
          <div className="flex items-center gap-2">
            <Wrench className="h-5 w-5 text-[#1e4d3b]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#1a241e]">
              Bug Reports &amp; Crop Guide Requests
            </h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#4b5850]">
            Running into a calendar import issue (.ics) or hoping to see a new vegetable, herb, or flower guide added for 2027? Let us know:
          </p>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-[#4b5850]">
            <li>Which browser and calendar app (Apple Calendar, Google Calendar, Outlook) you used</li>
            <li>Which page URL or crop guide you were viewing</li>
            <li>Any crops or companion calculators you want us to build next</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
