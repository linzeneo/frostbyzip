import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/jsonld";
import { CONTACT_EMAIL, buildPageMetadata } from "@/lib/site";

const PAGE_TITLE = "About FrostByZip — USDA 2023 Frost Data & Methodology";
const PAGE_DESCRIPTION =
  "Learn how FrostByZip calculates US last spring frost dates and 2027 seed starting windows using USDA 2023 PHZM and NOAA 1991–2020 climate data.";

export const metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  pathname: "/about",
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <JsonLd
        data={buildWebPageJsonLd({
          name: PAGE_TITLE,
          description: PAGE_DESCRIPTION,
          pathname: "/about",
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", pathname: "/" },
          { name: "About", pathname: "/about" },
        ])}
      />

      <nav aria-label="Breadcrumb" className="mb-4 text-xs text-[#5a665e]">
        <Link href="/" className="hover:text-[#1e4d3b] hover:underline">
          Home
        </Link>{" "}
        / <span className="font-semibold text-[#1a241e]">About &amp; Data Methodology</span>
      </nav>

      <h1 className="font-display text-3xl font-bold text-[#1a241e] sm:text-4xl">
        About FrostByZip &amp; Our Data Methodology
      </h1>
      <p className="mt-3 text-base leading-relaxed text-[#4b5850]">
        FrostByZip was built to solve a frustrating spring gardening problem: most frost-date tools hide behind slow pages, outdated 2012 climate maps, or email sign-up walls just to download a planting calendar. FrostByZip is 100% free, runs entirely in your browser, and delivers instant 2027 schedules for 40,283 US ZIP codes.
      </p>

      <div className="mt-8 space-y-6">
        <section className="rounded-2xl border border-[#dfd7c7] bg-white p-6">
          <h2 className="font-display text-2xl font-bold text-[#1a241e]">
            1. 2023 USDA Plant Hardiness Zone Map Dataset
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#435048] sm:text-base">
            Our ZIP-to-zone lookup table covers <strong>40,283 US 5-digit ZIP codes</strong> across all 50 states, Washington D.C., and US territories. The underlying zone classifications originate from the{" "}
            <strong>2023 USDA Plant Hardiness Zone Map (PHZM)</strong>, developed by the PRISM Climate Group at Oregon State University for the USDA Agricultural Research Service (released November 2023 based on 1991–2020 annual extreme minimum temperatures), accessed via the open community bulk dataset at{" "}
            <code className="rounded bg-[#f4efe4] px-1.5 py-0.5 text-xs">phzmapi.org/all.csv</code>{" "}
            (maintained by <code className="rounded bg-[#f4efe4] px-1.5 py-0.5 text-xs">waldoj/frostline</code>).
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-[#435048] sm:text-base">
            To keep page loads nearly instantaneous on mobile networks, the dataset is pre-sharded into ten tiny static JSON files (grouped by the first digit of the ZIP code, ~35–60 KB each). Your browser fetches only the single shard needed for your lookup.
          </p>
        </section>

        <section className="rounded-2xl border border-[#dfd7c7] bg-white p-6">
          <h2 className="font-display text-2xl font-bold text-[#1a241e]">
            2. NOAA 1991–2020 Frost Normals &amp; Crop Timing
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#435048] sm:text-base">
            Each USDA hardiness zone (`1a` through `13b`) is mapped to typical historical <strong>Average Last Spring Frost</strong> and <strong>Average First Fall Frost</strong> dates aligned with{" "}
            <strong>NOAA National Centers for Environmental Information (NCEI) 1991–2020 U.S. Climate Normals</strong> (50% probability threshold for 32°F / 0°C).
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-[#435048] sm:text-base">
            Zones `10b` through `13b` experience freezes only in rare winters or never at all. Rather than displaying misleading freeze dates, FrostByZip marks these zones as virtually frost-free and provides a practical early-February spring anchor for warm-season planting schedules.
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-[#435048] sm:text-base">
            Seed starting, hardening off, transplanting, and direct sowing intervals for all 24 crops follow cooperative extension horticulture recommendations (minimum germination soil temperatures, weeks before/after last frost, and frost-tolerance tiers).
          </p>
        </section>

        <section className="rounded-2xl border border-[#dfd7c7] bg-[#f4efe4] p-6">
          <h2 className="font-display text-2xl font-bold text-[#1a241e]">
            3. Why We Include a Manual Frost Date Override
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#435048] sm:text-base">
            Hardiness zones measure winter minimum lows, not local topography. A gardener in a cool mountain valley or coastal marine climate may thaw 1–2 weeks later than a nearby downtown station in the same USDA zone. Our built-in ±7 day buttons and custom date picker let you tailor every crop date to your actual backyard microclimate—or use FrostByZip anywhere outside the US.
          </p>
          <p className="mt-3 text-sm text-[#435048]">
            Spot a discrepancy or want to suggest a crop? Reach us at{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-semibold text-[#1e4d3b] underline"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
