import Link from "next/link";
import { PlantingCalendarTool } from "@/components/PlantingCalendarTool";
import { FaqAccordion } from "@/components/FaqAccordion";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import {
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
  buildSoftwareAppJsonLd,
  buildWebPageJsonLd,
  type FaqItem,
} from "@/lib/jsonld";
import { buildPageMetadata } from "@/lib/site";

const PAGE_TITLE = "USDA Zone 3–10 Planting Calendar (2027) | FrostByZip";
const PAGE_DESCRIPTION =
  "Explore your 2027 monthly planting calendar from NOAA ZIP freeze normals, zone fallbacks or custom dates. Export reminders for your selected crops.";

export const metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  pathname: "/planting-calendar",
});

const CALENDAR_FAQS: FaqItem[] = [
  {
    question: "How is a USDA Plant Hardiness Zone planting calendar built?",
    answer:
      "Each zone uses an editorial rough planning anchor, not a measured frost normal. Crop windows are calculated from that anchor or your custom date. USDA winter zones cannot determine local frost timing.",
  },
  {
    question: "Which USDA zones have the longest vegetable growing season?",
    answer:
      "Warmer winter zones do not guarantee a particular frost-free season. This calendar uses rough editorial anchors where available, or your custom planning date. For zones 10b and warmer, supply a local date explicitly; heat and rainfall may matter more than freezing.",
  },
  {
    question: "Why should I still check my ZIP code instead of only a broad zone?",
    answer:
      "Using your exact 5-digit ZIP code ensures you get your updated 2023 USDA zone (many US neighborhoods shifted half a zone warmer in 2023) and lets you apply a ±7 day microclimate override.",
  },
];

export default function PlantingCalendarPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd
        data={buildWebPageJsonLd({
          name: PAGE_TITLE,
          description: PAGE_DESCRIPTION,
          pathname: "/planting-calendar",
        })}
      />
      <JsonLd
        data={buildSoftwareAppJsonLd({
          name: "FrostByZip USDA Zone 3–10 Planting Calendar",
          description: PAGE_DESCRIPTION,
          pathname: "/planting-calendar",
          featureList: [
            "Interactive USDA Zone 3a through 10b selector with ZIP lookup helper",
            "Month-by-month January–October planting matrix for 24 US crops",
            "Complete USDA zone frost date reference table and .ics export",
          ],
        })}
      />
      <JsonLd data={buildFaqPageJsonLd(CALENDAR_FAQS)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", pathname: "/" },
          { name: "Planting Calendar", pathname: "/planting-calendar" },
        ])}
      />

      <nav aria-label="Breadcrumb" className="no-print mb-4 text-xs text-[#5a665e]">
        <Link href="/" className="hover:text-[#1e4d3b] hover:underline">
          Home
        </Link>{" "}
        / <span className="font-semibold text-[#1a241e]">Planting Calendar</span>
      </nav>

      <header className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold text-[#1a241e] sm:text-4xl">
          USDA Zone 3–10 Monthly Planting Calendar (2027)
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-[#4b5850]">
          Select your USDA 2023 Hardiness Zone—or enter your ZIP code—to view a complete month-by-month garden calendar showing what to start indoors, transplant, and direct sow.
        </p>
      </header>

      <div className="mt-6">
        <PlantingCalendarTool />
      </div>

      <AdSlot slot="planting-calendar-bottom" format="horizontal" />

      <section className="no-print mt-12">
        <h2 className="font-display text-2xl font-bold text-[#1a241e]">
          Planting Calendar Questions
        </h2>
        <div className="mt-4">
          <FaqAccordion items={CALENDAR_FAQS} toolName="usda_planting_calendar" />
        </div>
      </section>
    </div>
  );
}
