import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/jsonld";
import { CONTACT_EMAIL, buildPageMetadata } from "@/lib/site";

const PAGE_TITLE = "About FrostByZip — Zone Estimates & Planning & Methodology";
const PAGE_DESCRIPTION =
  "Learn how FrostByZip matches ZIP centers to NOAA 1991–2020 freeze normals. Review station quality, coverage, fallbacks and custom planting dates.";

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
            Our ZIP-to-zone lookup table covers <strong>40,283 US 5-digit ZIP codes</strong> across all 50 states, Washington D.C., and US territories. This community dataset is derived from the{" "}
            <strong>2023 USDA Plant Hardiness Zone Map (PHZM)</strong>, developed by the PRISM Climate Group at Oregon State University for the USDA Agricultural Research Service (released November 2023 based on 1991–2020 annual extreme minimum temperatures), accessed via the open community bulk dataset at{" "}
            <code className="rounded bg-[#f4efe4] px-1.5 py-0.5 text-xs">phzmapi.org/all.csv</code>{" "}
            (a community API, not the official USDA map; maintained by <code className="rounded bg-[#f4efe4] px-1.5 py-0.5 text-xs">waldoj/frostline</code>).
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-[#435048] sm:text-base">
            To keep page loads nearly instantaneous on mobile networks, the dataset is pre-sharded into ten tiny static JSON files (grouped by the first digit of the ZIP code, ~35–60 KB each). Your browser fetches only the single shard needed for your lookup.
          </p>
        </section>

        <section className="rounded-2xl border border-[#dfd7c7] bg-white p-6">
          <h2 className="font-display text-2xl font-bold text-[#1a241e]">
            2. NOAA Freeze Normals &amp; Crop Timing
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#435048] sm:text-base">
            ZIP lookups use NOAA NCEI 1991–2020 annual/seasonal freeze normals, V1.0.1, with a 32°F or colder air-temperature threshold. We match the GeoNames ZIP center to the nearest usable station within 50 km by great-circle distance. Results show the station ID, name, distance and station elevation. GeoNames postal coordinates are licensed CC BY 4.0. ZIP centers are approximate; we do not correct for ZIP elevation, mountains, coastlines or urban heat.
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-[#435048] sm:text-base">
            Main dates use fields ANN-TMIN-PRBLST-T32FP50 (spring) and ANN-TMIN-PRBFST-T32FP50 (fall). The 50% dates are median probability dates, not means or forecasts. The table also shows P10 and P90: spring probabilities mean a freeze later than the listed date; fall probabilities mean a freeze earlier than the date. Lower spring risk gives a later spring date; lower fall risk gives an earlier fall date. Spring is evaluated through July 31 and fall from August 1. For the planning year, spring dates in August–December map to the prior year and fall dates in January–July to the next year. A February 29 normal maps to February 28 in a non-leap planning year; original month/day values remain in the probability table. NOAA’s element-description PDF has ambiguous “or earlier” wording for spring; the official summary PDF headings and actual P10/P90 ordering establish the direction used here. The displayed season is the difference between the two median dates, not the independently modeled NOAA season-length percentile.
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-[#435048] sm:text-base">
            Missing or insufficient data (-9999, M or Y) never means no frost. V means year-round freeze risk, too cold to compute. We label a no-freeze normal only when the annual ≤32°F occurrence is an unflagged zero and the 50% freeze-free period is 365 days; this is not a guarantee about future frost. Both states require a custom planting date for a schedule. Stations with missing seasonal values are skipped. Matching requires at least 10 years and S, R or P completeness; short-record estimated E values are excluded. If no usable station is within 50 km, coordinates are missing, or static data cannot load, the result explicitly labels the old editorial zone estimate as a fallback. Warm fallback zones have no invented dates. S/R/P/E completeness flags and years used remain available; provisional data may be included and shown. Crop timing remains general editorial guidance; consult local extension advice and current weather.
          </p>
          <p className="mt-3 text-sm leading-relaxed">Sources: <a className="underline" href="https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/doc/Normals_ANN_Documentation_1991-2020.pdf">NOAA field definitions</a> · <a className="underline" href="https://www.ncei.noaa.gov/access/services/data/v1?dataset=normals-annualseasonal-1991-2020&amp;format=pdf&amp;stations=USW00094728">Official probability summary</a> · <a className="underline" href="https://registry.opendata.aws/noaa-climate-normals/">NOAA public data distribution</a> · <a className="underline" href="https://download.geonames.org/export/zip/">GeoNames ZIP coordinates</a> · <a className="underline" href="/data/noaa/meta.json">Actual coverage, source hashes &amp; build metadata</a>. This site is not endorsed by NOAA or USDA.</p>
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
