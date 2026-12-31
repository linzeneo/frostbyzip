import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/jsonld";
import { CONTACT_EMAIL, buildPageMetadata } from "@/lib/site";

const PAGE_TITLE = "Terms of Use & Climate Data Disclaimer | FrostByZip";
const PAGE_DESCRIPTION =
  "Read FrostByZip terms and data limits. Frost dates are rough zone estimates, while custom dates are user supplied. Verify local weather before planting.";

export const metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  pathname: "/terms",
});

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <JsonLd
        data={buildWebPageJsonLd({
          name: PAGE_TITLE,
          description: PAGE_DESCRIPTION,
          pathname: "/terms",
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", pathname: "/" },
          { name: "Terms of Use", pathname: "/terms" },
        ])}
      />

      <nav aria-label="Breadcrumb" className="mb-4 text-xs text-[#5a665e]">
        <Link href="/" className="hover:text-[#1e4d3b] hover:underline">
          Home
        </Link>{" "}
        / <span className="font-semibold text-[#1a241e]">Terms of Use</span>
      </nav>

      <h1 className="font-display text-3xl font-bold text-[#1a241e] sm:text-4xl">
        Terms of Use &amp; Climate Data Disclaimer
      </h1>
      <p className="mt-2 text-xs font-medium text-[#647068]">
        Effective Date: December 30, 2026 · Applies to frostbyzip.com
      </p>

      <div className="mt-6 space-y-6 rounded-2xl border border-[#dfd7c7] bg-white p-6 text-sm leading-relaxed text-[#3d4a42] sm:p-8 sm:text-base">
        <section className="rounded-xl border border-[#f0d8c8] bg-[#fdf7f2] p-5">
          <h2 className="font-display text-xl font-bold text-[#1a241e]">
            Important Weather &amp; Frost Probability Disclaimer
          </h2>
          <p className="mt-2 text-[#46362c]">
            FrostByZip provides <strong>NOAA 1991–2020 station freeze probability normals</strong>, labeled editorial zone fallbacks, crop offsets, and schedules based on a date you choose explicitly. USDA hardiness zones measure average annual extreme winter minimum temperatures and cannot establish local frost dates. Station matches use approximate ZIP centers and distance; they do not correct for terrain or local elevation. No weather prediction or NOAA endorsement is supplied. Missing data, no-freeze normals and year-round freeze risk have different meanings. Where no reliable date is available, automatic schedules are withheld. Custom dates do not establish an autumn frost date or a frost-free season length. Check local extension guidance, soil temperatures, and current weather before planting.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-[#1a241e]">
            1. Informational Use Only
          </h2>
          <p className="mt-2">
            FrostByZip provides gardening calculators, seed starting timelines, raised-bed soil estimators, and crop guides for general educational and home-gardening planning purposes. Content is provided &ldquo;as is&rdquo; without warranties of any kind, express or implied, including merchantability, accuracy, or fitness for commercial agricultural production.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-[#1a241e]">
            2. Limitation of Liability
          </h2>
          <p className="mt-2">
            FrostByZip and its contributors are not liable for crop loss, frost damage, seed failure, soil purchasing overages, or any direct or indirect damages resulting from reliance on rough zone frost estimates or calculator outputs.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-[#1a241e]">
            3. Permitted Use &amp; Attribution
          </h2>
          <p className="mt-2">
            You are welcome to download, print, and share your generated `.ics`, `.csv`, and PDF planting schedules for personal, classroom, or community-garden use. Automated scraping or bulk redistribution of FrostByZip&apos;s editorial crop guides without written permission is prohibited. Underlying USDA 2023 Plant Hardiness Zone Map data is public domain / produced by USDA ARS &amp; Oregon State University PRISM Climate Group.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-[#1a241e]">
            4. Changes &amp; Contact
          </h2>
          <p className="mt-2">
            We may update these Terms of Use as we add new tools or climate datasets. Questions can be directed to{" "}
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
