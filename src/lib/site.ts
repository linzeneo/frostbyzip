import type { Metadata } from "next";

export const SITE_NAME = "FrostByZip";
export const SITE_SLUG = "frostbyzip";
export const PLANNING_YEAR = 2027;
export const CONTACT_EMAIL = "hello@frostbyzip.com";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://frostbyzip.com"
).replace(/\/+$/, "");

export function canonicalUrl(pathname: string): string {
  if (!pathname || pathname === "/") {
    return SITE_URL;
  }
  const normalized = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return `${SITE_URL}${normalized.replace(/\/+$/, "")}`;
}

export interface RouteEntry {
  path: string;
  priority: number;
  changefreq: "weekly" | "monthly" | "yearly";
}

export const ALL_CANONICAL_ROUTES: RouteEntry[] = [
  { path: "/", priority: 1.0, changefreq: "weekly" },
  { path: "/seed-starting-calculator", priority: 0.9, changefreq: "monthly" },
  { path: "/planting-calendar", priority: 0.9, changefreq: "monthly" },
  { path: "/raised-bed-soil-calculator", priority: 0.85, changefreq: "monthly" },
  { path: "/crops/tomatoes", priority: 0.8, changefreq: "monthly" },
  { path: "/crops/peppers", priority: 0.8, changefreq: "monthly" },
  { path: "/crops/lettuce", priority: 0.8, changefreq: "monthly" },
  { path: "/crops/cucumbers", priority: 0.8, changefreq: "monthly" },
  { path: "/crops/basil", priority: 0.8, changefreq: "monthly" },
  { path: "/crops/broccoli", priority: 0.8, changefreq: "monthly" },
  { path: "/crops/carrots", priority: 0.8, changefreq: "monthly" },
  { path: "/crops/zucchini", priority: 0.8, changefreq: "monthly" },
  { path: "/crops/beans", priority: 0.8, changefreq: "monthly" },
  { path: "/crops/peas", priority: 0.8, changefreq: "monthly" },
  { path: "/about", priority: 0.5, changefreq: "yearly" },
  { path: "/contact", priority: 0.5, changefreq: "yearly" },
  { path: "/privacy-policy", priority: 0.3, changefreq: "yearly" },
  { path: "/terms", priority: 0.3, changefreq: "yearly" },
];

export function buildPageMetadata({
  title,
  description,
  pathname,
}: {
  title: string;
  description: string;
  pathname: string;
}): Metadata {
  const url = canonicalUrl(pathname);
  const ogImage = `${SITE_URL}/og-image.svg`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} — US Last Frost Date & 2027 Seed Starting Schedule Calculator`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}
