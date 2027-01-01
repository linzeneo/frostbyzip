import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AnalyticsScripts } from "@/components/AnalyticsScripts";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";
import { JsonLd } from "@/components/JsonLd";
import { CLARITY_PROJECT_ID, GA_MEASUREMENT_ID } from "@/lib/analytics";
import { buildOrganizationJsonLd, buildWebSiteJsonLd } from "@/lib/jsonld";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Last Frost Date by ZIP Code & 2027 Seed Schedule | FrostByZip",
    template: "%s",
  },
  description:
    "Look up rough frost planning estimates by ZIP, check your USDA hardiness zone, and build a 2027 seed calendar from zone estimates or a custom date.",
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
  icons: {
    icon: "/og-image.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#1e4d3b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-[#faf7f0] text-[#1a241e] antialiased">
        {GA_MEASUREMENT_ID && (
          <>
            <Script
              id="fbz-ga4-script"
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`}
              strategy="afterInteractive"
            />
            <Script id="fbz-ga4-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){window.dataLayer.push(arguments);}window.gtag=window.gtag||gtag;if(!["localhost","127.0.0.1","::1"].includes(window.location.hostname)){try{window.gtag("js",new Date());window.gtag("config",${JSON.stringify(GA_MEASUREMENT_ID)},{anonymize_ip:true});}catch(e){}}`}
            </Script>
          </>
        )}
        {CLARITY_PROJECT_ID && (
          <Script id="fbz-clarity-script" strategy="afterInteractive">
            {`if(!["localhost","127.0.0.1","::1"].includes(window.location.hostname)){try{(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];if(y&&y.parentNode){y.parentNode.insertBefore(t,y);}})(window,document,"clarity","script",${JSON.stringify(CLARITY_PROJECT_ID)});}catch(e){}}`}
          </Script>
        )}
        <JsonLd data={buildOrganizationJsonLd()} />
        <JsonLd data={buildWebSiteJsonLd()} />
        <AnalyticsScripts />
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </div>
        <CookieConsentBanner />
      </body>
    </html>
  );
}
