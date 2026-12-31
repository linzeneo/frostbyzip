import Link from "next/link";
import { SeedCalculatorTool } from "@/components/SeedCalculatorTool";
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

const PAGE_TITLE = "2027 Seed Starting Calculator by Frost Date | FrostByZip";
const PAGE_DESCRIPTION =
  "Plan 2027 seed and transplant windows for 24 crops using NOAA freeze normals or custom dates. Export your selected garden calendar, CSV or text.";

export const metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  pathname: "/seed-starting-calculator",
});

const SEED_FAQS: FaqItem[] = [
  {
    question: "How does reverse seed-starting calculation work?",
    answer:
      "Every crop has an optimal transplant age—for example, tomatoes grow best when started indoors 6 to 8 weeks before your last spring frost date, whereas fast-growing cucumbers should only be started 3 to 4 weeks early. Entering a local planning date counts backward for a rough schedule; light, containers, and growing conditions still affect seedling quality.",
  },
  {
    question: "What does hardening off mean on my seed schedule?",
    answer:
      "Hardening off is the 7- to 10-day transition where indoor seedlings spend progressively longer periods outside in dappled shade, breeze, and direct sunlight. Skipping this step causes sunscald and transplant shock.",
  },
  {
    question: "Can I use this seed calculator outside the United States?",
    answer:
      "Yes! Simply enter your local average last spring frost date in the date picker at the top of the calculator—all 24 crop windows and exports recalculate immediately for Canada, the UK, Europe, or any northern-hemisphere garden.",
  },
];

export default function SeedStartingCalculatorPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd
        data={buildWebPageJsonLd({
          name: PAGE_TITLE,
          description: PAGE_DESCRIPTION,
          pathname: "/seed-starting-calculator",
        })}
      />
      <JsonLd
        data={buildSoftwareAppJsonLd({
          name: "FrostByZip 2027 Seed Starting Calculator",
          description: PAGE_DESCRIPTION,
          pathname: "/seed-starting-calculator",
          featureList: [
            "Reverse-calculates indoor seed start, hardening off, transplant, and direct sow dates",
            "Side-by-side comparison table across 24 vegetables, herbs, and flowers",
            "Supports custom frost dates and US ZIP auto-fill",
            "Free .ics, CSV, clipboard, and print exports",
          ],
        })}
      />
      <JsonLd data={buildFaqPageJsonLd(SEED_FAQS)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", pathname: "/" },
          { name: "Seed Starting Calculator", pathname: "/seed-starting-calculator" },
        ])}
      />

      <nav aria-label="Breadcrumb" className="no-print mb-4 text-xs text-[#5a665e]">
        <Link href="/" className="hover:text-[#1e4d3b] hover:underline">
          Home
        </Link>{" "}
        / <span className="font-semibold text-[#1a241e]">Seed Starting Calculator</span>
      </nav>

      <header className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold text-[#1a241e] sm:text-4xl">
          2027 Seed Starting Calculator &amp; Crop Comparison Table
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-[#4b5850]">
          Set any custom last spring frost date—or pull one from your US ZIP code—to reverse-calculate indoor seed starting dates, soil temperature minimums, and estimated first harvest windows across 24 crops.
        </p>
      </header>

      <div className="mt-6">
        <SeedCalculatorTool />
      </div>

      <AdSlot slot="seed-calc-bottom" format="horizontal" />

      <section className="no-print mt-12 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#dfd7c7] bg-white p-6">
          <h2 className="font-display text-xl font-bold text-[#1a241e]">
            Indoor Seed Starting Essentials
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#4b5850]">
            <li>
              <strong className="text-[#1a241e]">Use sterile seed-starting mix:</strong>{" "}
              Lightweight coir/peat and perlite prevent damping-off fungal disease better than heavy garden soil.
            </li>
            <li>
              <strong className="text-[#1a241e]">Keep grow lights close:</strong>{" "}
              Hang LED shop or grow lights 2–3 inches above leaves for 14–16 hours daily to grow thick stems.
            </li>
            <li>
              <strong className="text-[#1a241e]">Bottom heat speeds warm crops:</strong>{" "}
              Peppers, eggplant, basil, and tomatoes sprout twice as fast on a 75–85°F seedling heat mat.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[#dfd7c7] bg-[#f4efe4] p-6">
          <h2 className="font-display text-xl font-bold text-[#1a241e]">
            Next Planning Tools
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4b5850]">
            Need a visual month-by-month overview for your USDA zone, or calculating soil volume for new raised beds?
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link
              href="/"
              className="rounded-xl bg-[#1e4d3b] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163b2d]"
            >
              ZIP Frost Timeline
            </Link>
            <Link
              href="/planting-calendar"
              className="rounded-xl border border-[#cfc6b4] bg-white px-4 py-2 text-xs font-semibold text-[#1a241e] hover:border-[#1e4d3b]"
            >
              USDA Zone Calendar
            </Link>
            <Link
              href="/raised-bed-soil-calculator"
              className="rounded-xl border border-[#cfc6b4] bg-white px-4 py-2 text-xs font-semibold text-[#1a241e] hover:border-[#1e4d3b]"
            >
              Raised Bed Soil Calculator
            </Link>
          </div>
        </div>
      </section>

      <section className="no-print mt-12">
        <h2 className="font-display text-2xl font-bold text-[#1a241e]">
          Seed Starting Questions
        </h2>
        <div className="mt-4">
          <FaqAccordion items={SEED_FAQS} toolName="seed_starting_calculator" />
        </div>
      </section>
    </div>
  );
}
