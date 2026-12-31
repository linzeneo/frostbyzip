import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowRight, CheckCircle2, Ruler, Sprout, Sun, Thermometer } from "lucide-react";
import { CROP_BY_ID } from "@/lib/crops";
import { CROP_GUIDES, CROP_GUIDE_LIST } from "@/lib/crop-guides";
import { CropMiniCalculator } from "@/components/CropMiniCalculator";
import { FaqAccordion } from "@/components/FaqAccordion";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import {
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
  buildSoftwareAppJsonLd,
  buildWebPageJsonLd,
} from "@/lib/jsonld";
import { buildPageMetadata } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return CROP_GUIDE_LIST.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = CROP_GUIDES[slug];
  if (!guide) {
    return buildPageMetadata({
      title: "Crop Planting Guide | FrostByZip",
      description: "2027 US crop planting guide by ZIP code.",
      pathname: `/crops/${slug}`,
    });
  }
  return buildPageMetadata({
    title: guide.seoTitle,
    description: guide.seoDescription,
    pathname: `/crops/${guide.slug}`,
  });
}

export default async function CropGuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = CROP_GUIDES[slug];
  if (!guide) notFound();

  const crop = CROP_BY_ID[guide.cropId];
  if (!crop) notFound();

  const pathname = `/crops/${guide.slug}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd
        data={buildWebPageJsonLd({
          name: guide.seoTitle,
          description: guide.seoDescription,
          pathname,
        })}
      />
      <JsonLd
        data={buildSoftwareAppJsonLd({
          name: `FrostByZip ${crop.name} Planting Date Calculator`,
          description: guide.seoDescription,
          pathname,
          featureList: [
            `2027 ${crop.name} planting dates by 5-digit US ZIP code`,
            "ZIP-to-hardiness-zone lookup with rough editorial frost estimates",
            "Custom frost date override and .ics calendar reminder export",
          ],
        })}
      />
      <JsonLd data={buildFaqPageJsonLd(guide.faqs)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", pathname: "/" },
          { name: "Planting Calendar", pathname: "/planting-calendar" },
          { name: crop.name, pathname },
        ])}
      />

      <nav aria-label="Breadcrumb" className="no-print mb-4 text-xs text-[#5a665e]">
        <Link href="/" className="hover:text-[#1e4d3b] hover:underline">
          Home
        </Link>{" "}
        /{" "}
        <Link href="/planting-calendar" className="hover:text-[#1e4d3b] hover:underline">
          Planting Calendar
        </Link>{" "}
        / <span className="font-semibold text-[#1a241e]">{crop.name}</span>
      </nav>

      <header className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ebf3ee] px-3 py-1 text-xs font-semibold text-[#1e4d3b]">
          <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
          2027 US Planting Guide · {crop.frostTolerance}
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold text-[#1a241e] sm:text-4xl">
          {guide.h1}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#4b5850]">
          {guide.lead}
        </p>
      </header>

      {/* Embedded Crop-Specific Mini Calculator */}
      <div className="mt-6">
        <CropMiniCalculator cropId={crop.id} />
      </div>

      {/* Quick Specs Strip */}
      <section aria-label={`${crop.name} growing specifications`} className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#dfd7c7] bg-white p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#526057]">
            <Thermometer className="h-4 w-4 text-[#1e4d3b]" aria-hidden="true" />
            Soil Temperature
          </div>
          <p className="mt-1 font-display text-lg font-bold text-[#1a241e]">
            {crop.soilTempOptF}
          </p>
          <p className="text-xs text-[#647068]">Minimum to plant: {crop.soilTempMinF}°F</p>
        </div>

        <div className="rounded-xl border border-[#dfd7c7] bg-white p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#526057]">
            <Ruler className="h-4 w-4 text-[#1e4d3b]" aria-hidden="true" />
            Seed Depth &amp; Spacing
          </div>
          <p className="mt-1 font-display text-lg font-bold text-[#1a241e]">
            {crop.seedDepthIn} deep
          </p>
          <p className="text-xs text-[#647068]">Plant spacing: {crop.spacingIn}</p>
        </div>

        <div className="rounded-xl border border-[#dfd7c7] bg-white p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#526057]">
            <Sun className="h-4 w-4 text-[#1e4d3b]" aria-hidden="true" />
            Frost Tolerance
          </div>
          <p className="mt-1 font-display text-lg font-bold text-[#1a241e]">
            {crop.frostTolerance}
          </p>
          <p className="text-xs text-[#647068]">Days to maturity: ~{crop.daysToMaturity} days</p>
        </div>

        <div className="rounded-xl border border-[#dfd7c7] bg-white p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#526057]">
            <CheckCircle2 className="h-4 w-4 text-[#1e4d3b]" aria-hidden="true" />
            Best Companions
          </div>
          <p className="mt-1 text-sm font-semibold text-[#1a241e]">
            {guide.companionPlants.join(", ")}
          </p>
        </div>
      </section>

      <AdSlot slot={`crop-${guide.slug}-mid`} format="horizontal" />

      {/* Substantive Editorial Guide */}
      <article className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-2xl border border-[#dfd7c7] bg-white p-6">
            <h2 className="font-display text-2xl font-bold text-[#1a241e]">
              Frost Timing Overview for {crop.name}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#3d4a42] sm:text-base">
              {guide.timingSummary}
            </p>
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#dfd7c7] bg-white p-5">
              <h2 className="font-display text-lg font-bold text-[#1a241e]">
                Indoor Seed Starting Notes
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#46534b]">
                {guide.indoorNotes}
              </p>
            </div>
            <div className="rounded-2xl border border-[#dfd7c7] bg-white p-5">
              <h2 className="font-display text-lg font-bold text-[#1a241e]">
                Outdoor Planting &amp; Transplanting
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#46534b]">
                {guide.outdoorNotes}
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-[#dfd7c7] bg-white p-6">
            <h2 className="font-display text-xl font-bold text-[#1a241e]">
              Soil, Sunlight &amp; Watering Care
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#46534b]">
              <strong className="text-[#1a241e]">Soil &amp; Sun:</strong> {guide.soilAndSun}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#46534b]">
              <strong className="text-[#1a241e]">Watering &amp; Harvest:</strong> {guide.wateringAndCare}
            </p>
          </section>

          <section className="rounded-2xl border border-[#f0d8c8] bg-[#fdf7f2] p-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-[#b85627]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[#1a241e]">
                Common {crop.name} Timing Mistakes to Avoid
              </h2>
            </div>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#46362c]">
              {guide.commonMistakes.map((mistake) => (
                <li key={mistake} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b85627]" />
                  <span>{mistake}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Sidebar Links */}
        <aside className="no-print space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-[#dfd7c7] bg-[#f4efe4] p-5">
            <h2 className="font-display text-lg font-bold text-[#1a241e]">
              Plan Your Full 24-Crop Garden
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#4b5850]">
              Combine {crop.name.toLowerCase()} with 23 other vegetables, herbs, and flowers in one unified 2027 timeline and export a single .ics calendar.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <Link
                href="/"
                className="inline-flex items-center justify-between rounded-xl bg-[#1e4d3b] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#163b2d]"
              >
                <span>Open Full 24-Crop Planner</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/raised-bed-soil-calculator"
                className="inline-flex items-center justify-between rounded-xl border border-[#cfc6b4] bg-white px-4 py-2.5 text-xs font-semibold text-[#1a241e] hover:border-[#1e4d3b]"
              >
                <span>Raised Bed Soil Calculator</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-[#dfd7c7] bg-white p-5">
            <h2 className="font-display text-lg font-bold text-[#1a241e]">
              Related 2027 Crop Guides
            </h2>
            <ul className="mt-3 space-y-2">
              {guide.relatedSlugs.map((relSlug) => {
                const rel = CROP_GUIDES[relSlug];
                const relCrop = rel ? CROP_BY_ID[rel.cropId] : null;
                if (!rel || !relCrop) return null;
                return (
                  <li key={relSlug}>
                    <Link
                      href={`/crops/${relSlug}`}
                      className="flex items-center justify-between rounded-xl border border-[#eee8db] bg-[#faf8f3] px-3.5 py-2.5 text-sm font-semibold text-[#1a241e] transition hover:border-[#1e4d3b] hover:bg-[#edf5f0]"
                    >
                      <span>{relCrop.name}</span>
                      <span className="text-xs font-normal text-[#5a665e]">
                        {relCrop.frostTolerance}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </article>

      {/* Crop-Specific FAQs */}
      <section className="no-print mt-12">
        <h2 className="font-display text-2xl font-bold text-[#1a241e]">
          {crop.name} Planting FAQs
        </h2>
        <div className="mt-4">
          <FaqAccordion items={guide.faqs} toolName={`crop_guide_${guide.slug}`} />
        </div>
      </section>
    </div>
  );
}
