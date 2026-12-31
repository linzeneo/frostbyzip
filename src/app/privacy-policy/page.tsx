import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/jsonld";
import { CONTACT_EMAIL, buildPageMetadata } from "@/lib/site";

const PAGE_TITLE = "Privacy Policy — Local Browser Calculations | FrostByZip";
const PAGE_DESCRIPTION =
  "FrostByZip runs frost lookups locally in your browser with zero server storage. Read our cookie consent, GA4, Clarity, and AdSense disclosures.";

export const metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  pathname: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <JsonLd
        data={buildWebPageJsonLd({
          name: PAGE_TITLE,
          description: PAGE_DESCRIPTION,
          pathname: "/privacy-policy",
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", pathname: "/" },
          { name: "Privacy Policy", pathname: "/privacy-policy" },
        ])}
      />

      <nav aria-label="Breadcrumb" className="mb-4 text-xs text-[#5a665e]">
        <Link href="/" className="hover:text-[#1e4d3b] hover:underline">
          Home
        </Link>{" "}
        / <span className="font-semibold text-[#1a241e]">Privacy Policy</span>
      </nav>

      <h1 className="font-display text-3xl font-bold text-[#1a241e] sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs font-medium text-[#647068]">
        Effective Date: December 30, 2026 · Applies to frostbyzip.com
      </p>

      <div className="mt-6 space-y-6 rounded-2xl border border-[#dfd7c7] bg-white p-6 text-sm leading-relaxed text-[#3d4a42] sm:p-8 sm:text-base">
        <section>
          <h2 className="font-display text-xl font-bold text-[#1a241e]">
            1. Browser-Only Calculations
          </h2>
          <p className="mt-2">
            FrostByZip is designed as a zero-backend static web application. We do not offer user accounts, logins, or databases. When you enter a US ZIP code, adjust a frost date, calculate raised-bed soil volume, or generate an `.ics` or `.csv` schedule, all computation happens locally inside your web browser. We never store your ZIP code, custom frost dates, or crop lists on a FrostByZip server.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-[#1a241e]">
            2. Local Browser Storage
          </h2>
          <p className="mt-2">
            To operate smoothly without server tracking, FrostByZip uses limited browser storage:
          </p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>
              <strong>Cookie Consent Preference (`localStorage`):</strong> Remembers whether you selected <em>Accept</em> or <em>Essential Only</em> on our cookie banner.
            </li>
            <li>
              <strong>Garden Plan (`localStorage`):</strong> Remembers your ZIP, zone, selected crops, and custom planning date across pages and browser restarts. Clear this site’s browser storage to remove the saved plan. UTM tag values are not retained or sent.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-[#1a241e]">
            3. Optional Analytics &amp; Advertising Services
          </h2>
          <p className="mt-2">
            When configured and only after you grant consent via our Cookie Consent Banner, FrostByZip may load the following third-party services to understand aggregate tool usage and keep our calculators free:
          </p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>
              <strong>Google Analytics 4 (GA4):</strong> Collects anonymized aggregate usage metrics (such as which calculator pages are visited and whether exports succeed) with explicit production opt-in and cookie consent. Raw ZIP codes, ZIP prefixes, arbitrary labels, and query strings are excluded from application event payloads.
            </li>
            <li>
              <strong>Microsoft Clarity:</strong> Provides optional usability insights with form fields and plan results masked. Local previews never load GA4 or Clarity.
            </li>
            <li>
              <strong>Google AdSense:</strong> Displays contextual or personalized advertisements. Google and its partners may use cookies (including the DoubleClick DART cookie) to serve ads based on your visits to this site and other websites.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-[#1a241e]">
            4. Your Choices &amp; Opt-Out Controls
          </h2>
          <p className="mt-2">
            You are always in control of optional cookies:
          </p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>
              Choose <strong>Essential Only</strong> on our Cookie Consent Banner (or click <em>Cookie Settings</em> in the site footer at any time) to prevent GA4, Microsoft Clarity, and AdSense scripts from loading.
            </li>
            <li>
              Opt out of Google personalized advertising at{" "}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#1e4d3b] underline"
              >
                Google Ads Settings
              </a>{" "}
              or install the{" "}
              <a
                href="https://tools.google.com/dlpage/gaoptout"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#1e4d3b] underline"
              >
                Google Analytics Opt-out Browser Add-on
              </a>
              .
            </li>
            <li>
              Use your browser&apos;s built-in cookie controls or private browsing mode to clear local storage at any time.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-[#1a241e]">
            5. Contact Us
          </h2>
          <p className="mt-2">
            If you have questions about this Privacy Policy, email{" "}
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
