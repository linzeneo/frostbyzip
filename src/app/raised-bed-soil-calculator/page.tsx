import Link from "next/link";
import { RaisedBedSoilTool } from "@/components/RaisedBedSoilTool";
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

const PAGE_TITLE = "Raised Bed Soil Calculator (Bags & Yards) | FrostByZip";
const PAGE_DESCRIPTION =
  "Calculate exact cubic feet, cubic yards, and 1.5 or 2 cu ft soil bags for any raised garden bed with customizable compost, topsoil, and perlite.";

export const metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  pathname: "/raised-bed-soil-calculator",
});

const SOIL_FAQS: FaqItem[] = [
  {
    question: "How many bags of soil do I need for a 4x8 raised bed?",
    answer:
      "A standard 4 ft × 8 ft raised bed filled 12 inches deep holds 32 cubic feet (1.19 cubic yards) of soil. That equals 22 bags of 1.5 cu ft raised-bed soil or 16 bags of 2.0 cu ft soil.",
  },
  {
    question: "What is the best soil mix ratio for vegetable raised beds?",
    answer:
      "For deep-rooted vegetables like tomatoes, peppers, and carrots, a balanced 50% screened topsoil, 35% finished compost, and 15% perlite/vermiculite blend holds moisture without compacting. For shallow beds (6–10 inches), an equal-parts 1/3 compost, 1/3 coco coir/peat, 1/3 vermiculite mix drains rapidly.",
  },
  {
    question: "How deep should a raised vegetable garden bed be?",
    answer:
      "Most leafy greens and herbs thrive in 8–10 inches of loose soil, while tomatoes, carrots, squash, and root crops perform best in 12–18 inches of soil depth.",
  },
];

export default function RaisedBedSoilCalculatorPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd
        data={buildWebPageJsonLd({
          name: PAGE_TITLE,
          description: PAGE_DESCRIPTION,
          pathname: "/raised-bed-soil-calculator",
        })}
      />
      <JsonLd
        data={buildSoftwareAppJsonLd({
          name: "FrostByZip Raised Bed Soil Calculator",
          description: PAGE_DESCRIPTION,
          pathname: "/raised-bed-soil-calculator",
          featureList: [
            "Computes cubic feet, cubic yards, and liters for single or multiple raised beds",
            "Automatic 1.5 cu ft, 2.0 cu ft, and 0.75 cu ft soil bag counts",
            "Customizable topsoil, compost, and perlite/vermiculite blend calculator",
          ],
        })}
      />
      <JsonLd data={buildFaqPageJsonLd(SOIL_FAQS)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", pathname: "/" },
          { name: "Raised Bed Soil Calculator", pathname: "/raised-bed-soil-calculator" },
        ])}
      />

      <nav aria-label="Breadcrumb" className="no-print mb-4 text-xs text-[#5a665e]">
        <Link href="/" className="hover:text-[#1e4d3b] hover:underline">
          Home
        </Link>{" "}
        / <span className="font-semibold text-[#1a241e]">Raised Bed Soil Calculator</span>
      </nav>

      <header className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold text-[#1a241e] sm:text-4xl">
          Raised Bed Soil Calculator (Cubic Yards, Bags &amp; Mix Ratios)
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-[#4b5850]">
          Size your raised garden beds in seconds—get exact cubic feet, bulk cubic yards, 1.5 cu ft and 2 cu ft soil bag counts, and a custom compost, topsoil, and aeration shopping list.
        </p>
      </header>

      <div className="mt-6">
        <RaisedBedSoilTool />
      </div>

      <AdSlot slot="soil-calc-bottom" format="horizontal" />

      <section className="no-print mt-12">
        <h2 className="font-display text-2xl font-bold text-[#1a241e]">
          Raised Bed Soil Questions
        </h2>
        <div className="mt-4">
          <FaqAccordion items={SOIL_FAQS} toolName="raised_bed_soil_calculator" />
        </div>
      </section>
    </div>
  );
}
