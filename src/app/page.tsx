import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays, Compass, Layers, Sprout } from "lucide-react";
import { HomeFrostPlanner } from "@/components/HomeFrostPlanner";
import { FaqAccordion } from "@/components/FaqAccordion";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { CROP_GUIDE_LIST } from "@/lib/crop-guides";
import {
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
  buildSoftwareAppJsonLd,
  buildWebPageJsonLd,
  type FaqItem,
} from "@/lib/jsonld";
import { buildPageMetadata } from "@/lib/site";

const PAGE_TITLE = "Last Frost Date by ZIP Code (2027 Schedule) | FrostByZip";
const PAGE_DESCRIPTION =
  "Look up NOAA 1991–2020 freeze probabilities by US ZIP, see the source station and distance, and export your 2027 seed calendar.";

export const metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  pathname: "/",
});

const HOME_FAQS: FaqItem[] = [
  {
    question: "How accurate are last frost dates by US ZIP code?",
    answer:
      "FrostByZip matches GeoNames ZIP centers to nearby NOAA NCEI 1991–2020 stations within 50 km for 32°F spring and fall freeze probabilities. The source station and distance are shown. Missing coverage uses an explicitly labeled rough zone fallback. Confirm local guidance, soil temperature, and weather before planting.",
  },
  {
    question: "What changed in the 2023 USDA Plant Hardiness Zone Map?",
    answer:
      "Released in November 2023 using 1991–2020 weather station observations, the updated map shifted roughly half of the United States about half a zone warmer compared to the 2012 map. Cities such as Chicago (now 6b), Austin (9a), Denver (6a), and Seattle (9a) moved warmer, though late-spring cold snaps still occur.",
  },
  {
    question: "What is the difference between a light frost and a hard freeze?",
    answer:
      "A light frost occurs between 29°F and 32°F and kills tender plants like tomatoes, peppers, basil, cucumbers, and squash, while hardy greens like lettuce, spinach, broccoli, and peas survive. A hard freeze drops below 28°F for several hours and damages most actively growing garden plants unless protected.",
  },
  {
    question: "When should I start seeds indoors vs. direct sow outdoors?",
    answer:
      "Long-season warm crops like tomatoes (6–8 weeks before last frost), peppers (8–10 weeks), and eggplant benefit from indoor seed starting. Root crops like carrots, radishes, and beets—as well as fast-growing beans, peas, and sweet corn—dislike root disturbance and perform best when direct sown straight into garden soil.",
  },
  {
    question: "How do I adjust frost dates for a backyard microclimate?",
    answer:
      "Use the built-in ±7 day buttons or custom date picker above the summary card. Low-lying valleys, north-facing slopes, and high-elevation areas typically thaw 7 to 14 days later than nearby cities, while south-facing brick walls and dense urban heat islands often warm 7 days earlier.",
  },
  {
    question: "How does the free .ics calendar export work with Apple and Google Calendar?",
    answer:
      "Click Download .ics Calendar to generate a standard RFC 5545 calendar file directly in your browser—no account or email required. Double-click the downloaded .ics file on macOS or iPhone to import into Apple Calendar, or upload it under Settings > Import & Export in Google Calendar.",
  },
  {
    question: "What if I live in USDA Zones 10b, 11a, or 11b where it rarely freezes?",
    answer:
      "Warm zones can still receive NOAA station dates when available. Zero freeze occurrence normals, year-round freeze risk and missing data are distinct; warm zone fallbacks have no invented dates. Choose a local planting date explicitly in Advanced settings to generate a custom schedule; follow local heat and rainfall guidance.",
  },
  {
    question: "Does FrostByZip store my ZIP code or garden schedule on a server?",
    answer:
      "No. Every ZIP code lookup, frost calculation, and .ics/CSV export runs 100% locally in your web browser using static sharded JSON files. There is no backend database and no user login.",
  },
];

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={buildWebPageJsonLd({
          name: PAGE_TITLE,
          description: PAGE_DESCRIPTION,
          pathname: "/",
        })}
      />
      <JsonLd
        data={buildSoftwareAppJsonLd({
          name: "FrostByZip Last Frost Date & 2027 Seed Starting Calculator",
          description: PAGE_DESCRIPTION,
          pathname: "/",
          featureList: [
            "40,283 US ZIP code lookups mapped to USDA 2023 Plant Hardiness Zones",
            "NOAA station freeze probabilities with source and distance; labeled zone fallback",
            "Interactive 24-crop 2027 seed starting, hardening off, transplant, and direct sow timeline",
            "Manual microclimate frost date override (±7 day quick adjustments)",
            "Client-side RFC 5545 .ics calendar, CSV spreadsheet, and print-ready PDF exports",
          ],
        })}
      />
      <JsonLd data={buildFaqPageJsonLd(HOME_FAQS)} />
      <JsonLd data={buildBreadcrumbJsonLd([{ name: "Home", pathname: "/" }])} />

      {/* Above-the-Fold Hero + Live Tool */}
      <HomeFrostPlanner />

      {/* Below-the-Fold Editorial Sections */}
      <div className="no-print mx-auto max-w-6xl space-y-14 px-4 pt-8 pb-8 sm:px-6">
        {/* How It Works */}
        <section aria-labelledby="how-it-works-heading">
          <div className="max-w-2xl">
            <h2
              id="how-it-works-heading"
              className="font-display text-2xl font-bold text-[#1a241e] sm:text-3xl"
            >
              How to Build Your 2027 Seed Starting Plan in 3 Steps
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4b5850] sm:text-base">
              Every frost date and planting window updates instantly in your browser with zero login or sign-up friction.
            </p>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              {
                step: "Step 01",
                title: "Look up your US ZIP code",
                body: "Enter a 5-digit ZIP for NOAA freeze normals from a nearby station, with distance and any fallback shown.",
              },
              {
                step: "Step 02",
                title: "Fine-tune for your microclimate",
                body: "Garden in a cool valley, windy hilltop, or raised bed against a sunny wall? Nudge your last frost date ±7 days so every crop window shifts in lockstep.",
              },
              {
                step: "Step 03",
                title: "Select crops & export reminders",
                body: "Check off your 2027 garden list across 24 vegetables, herbs, and flowers, then download an .ics calendar, CSV sheet, or clean print-ready PDF.",
              },
            ].map((card) => (
              <div
                key={card.step}
                className="rounded-2xl border border-[#dfd7c7] bg-white p-6"
              >
                <span className="inline-block rounded-full bg-[#ebf3ee] px-2.5 py-1 text-xs font-bold tracking-wider text-[#1e4d3b]">
                  {card.step}
                </span>
                <h3 className="mt-3 font-display text-xl font-bold text-[#1a241e]">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4b5850]">
                  {card.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Methodology & Microclimate Tips */}
        <section
          aria-labelledby="methodology-heading"
          className="rounded-2xl border border-[#dfd7c7] bg-[#f4efe4] p-6 sm:p-8"
        >
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2
                id="methodology-heading"
                className="font-display text-2xl font-bold text-[#1a241e] sm:text-3xl"
              >
                Data Methodology &amp; Microclimate Tips
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#3d4a42] sm:text-base">
                FrostByZip uses community ZIP-to-zone records derived from the <strong>2023 USDA Plant Hardiness Zone Map</strong>. Spring and autumn dates use <strong>NOAA NCEI 1991–2020 station freeze probabilities</strong> where a usable station is within 50 km of the ZIP center. Results identify the station and distance. Where coverage is missing, a rough editorial zone fallback is clearly labeled.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#3d4a42] sm:text-base">
                Remember that hardiness zones measure average extreme <em>winter</em> cold, while seed starting depends on <em>spring soil warmth</em> and late frost risk. Two cities in Zone 9a—such as Seattle and Austin—share similar winter lows, yet Seattle&apos;s cool marine springs warm soil more slowly than central Texas. That is why FrostByZip lets you override your last frost date anytime.
              </p>
              <Link
                href="/about"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1e4d3b] hover:underline"
              >
                Read full data methodology &amp; sources
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="rounded-xl border border-[#dcd3c2] bg-white p-5 lg:col-span-5">
              <h3 className="font-display text-lg font-bold text-[#1a241e]">
                4 Smart Microclimate Adjustments
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-[#435048]">
                <li>
                  <strong className="text-[#1a241e]">Cold air pockets (+7 to +14 days):</strong>{" "}
                  Low valleys and rural open fields collect sinking cold air on clear spring nights.
                </li>
                <li>
                  <strong className="text-[#1a241e]">Urban heat islands (−7 days):</strong>{" "}
                  Brick walls, pavement, and dense trees buffer mild overnight frosts.
                </li>
                <li>
                  <strong className="text-[#1a241e]">Raised beds (−5 to −7 days):</strong>{" "}
                  Elevated beds drain and warm faster than heavy in-ground clay soil.
                </li>
                <li>
                  <strong className="text-[#1a241e]">Safe margin for tender crops:</strong>{" "}
                  Wait 1–2 weeks <em>after</em> your average last frost date for tomatoes, peppers, and basil.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Sister Calculators */}
        <section aria-labelledby="companion-tools-heading">
          <h2
            id="companion-tools-heading"
            className="font-display text-2xl font-bold text-[#1a241e] sm:text-3xl"
          >
            Companion Garden Planning Calculators
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              {
                href: "/seed-starting-calculator",
                icon: Compass,
                title: "Reverse Seed Starting Calculator",
                desc: "Enter any custom frost date to compare all 24 crops side-by-side by indoor start weeks, soil temp, and days to maturity.",
              },
              {
                href: "/planting-calendar",
                icon: CalendarDays,
                title: "USDA Zone 3–10 Planting Calendar",
                desc: "Browse month-by-month January through October tasks for Zones 3a through 10b with instant zone switching.",
              },
              {
                href: "/raised-bed-soil-calculator",
                icon: Layers,
                title: "Raised Bed Soil Calculator",
                desc: "Calculate exact cubic feet, cubic yards, 1.5 & 2 cu ft soil bags, and custom compost/topsoil/perlite mix ratios.",
              },
            ].map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group flex flex-col justify-between rounded-2xl border border-[#dfd7c7] bg-white p-6 transition hover:border-[#1e4d3b] hover:shadow-md"
                >
                  <div>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#ebf3ee] text-[#1e4d3b]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-display text-xl font-bold text-[#1a241e] group-hover:text-[#1e4d3b]">
                      {tool.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4b5850]">
                      {tool.desc}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#1e4d3b]">
                    Open calculator
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Ad Slot between sections */}
        <AdSlot slot="home-mid-content" format="horizontal" />

        {/* 10 Top Crop Guides */}
        <section id="crop-guides" aria-labelledby="crop-guides-heading">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="crop-guides-heading"
                className="font-display text-2xl font-bold text-[#1a241e] sm:text-3xl"
              >
                2027 Crop-by-Crop Planting Guides
              </h2>
              <p className="mt-1 text-sm text-[#4b5850]">
                Each guide includes a dedicated ZIP calculator, exact soil temperature targets, seed depth, and common pitfalls.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1e4d3b]">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              10 Complete US Guides
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {CROP_GUIDE_LIST.map((guide) => (
              <Link
                key={guide.slug}
                href={`/crops/${guide.slug}`}
                className="group rounded-2xl border border-[#dfd7c7] bg-white p-4 transition hover:border-[#1e4d3b] hover:bg-[#fafdf9]"
              >
                <div className="flex items-center justify-between">
                  <Sprout className="h-4 w-4 text-[#1e4d3b]" aria-hidden="true" />
                  <ArrowRight className="h-3.5 w-3.5 text-[#8a948d] transition group-hover:translate-x-0.5 group-hover:text-[#1e4d3b]" aria-hidden="true" />
                </div>
                <h3 className="mt-2.5 font-display text-lg font-bold capitalize text-[#1a241e] group-hover:text-[#1e4d3b]">
                  {guide.slug === "beans"
                    ? "Bush Beans"
                    : guide.slug === "peas"
                      ? "Sugar Snap Peas"
                      : guide.slug}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#5a665e]">
                  {guide.timingSummary}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* 8 High-Intent FAQs */}
        <section aria-labelledby="faq-heading">
          <div className="max-w-2xl">
            <h2
              id="faq-heading"
              className="font-display text-2xl font-bold text-[#1a241e] sm:text-3xl"
            >
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-sm text-[#4b5850]">
              Quick answers on USDA 2023 zones, rough frost estimates, seed starting timing, and calendar exports.
            </p>
          </div>
          <div className="mt-5">
            <FaqAccordion items={HOME_FAQS} toolName="home_frost_calculator" />
          </div>
        </section>
      </div>
    </>
  );
}
