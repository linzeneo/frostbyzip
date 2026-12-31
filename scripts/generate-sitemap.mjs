#!/usr/bin/env node
/**
 * Generate `public/sitemap.xml` listing all 18 canonical FrostByZip pages.
 */

import fs from "node:fs";
import nextEnv from "@next/env";
nextEnv.loadEnvConfig(process.cwd());
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://frostbyzip.com").replace(/\/+$/, "");
const LASTMOD = new Date().toISOString().slice(0, 10);

const ROUTES = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/seed-starting-calculator", priority: "0.9", changefreq: "monthly" },
  { path: "/planting-calendar", priority: "0.9", changefreq: "monthly" },
  { path: "/raised-bed-soil-calculator", priority: "0.85", changefreq: "monthly" },
  { path: "/crops/tomatoes", priority: "0.8", changefreq: "monthly" },
  { path: "/crops/peppers", priority: "0.8", changefreq: "monthly" },
  { path: "/crops/lettuce", priority: "0.8", changefreq: "monthly" },
  { path: "/crops/cucumbers", priority: "0.8", changefreq: "monthly" },
  { path: "/crops/basil", priority: "0.8", changefreq: "monthly" },
  { path: "/crops/broccoli", priority: "0.8", changefreq: "monthly" },
  { path: "/crops/carrots", priority: "0.8", changefreq: "monthly" },
  { path: "/crops/zucchini", priority: "0.8", changefreq: "monthly" },
  { path: "/crops/beans", priority: "0.8", changefreq: "monthly" },
  { path: "/crops/peas", priority: "0.8", changefreq: "monthly" },
  { path: "/about", priority: "0.5", changefreq: "yearly" },
  { path: "/contact", priority: "0.5", changefreq: "yearly" },
  { path: "/privacy-policy", priority: "0.3", changefreq: "yearly" },
  { path: "/terms", priority: "0.3", changefreq: "yearly" },
];

const entries = ROUTES.map((route) => {
  const loc = route.path === "/" ? SITE_URL : `${SITE_URL}${route.path}`;
  return [
    "  <url>",
    `    <loc>${loc}</loc>`,
    `    <lastmod>${LASTMOD}</lastmod>`,
    `    <changefreq>${route.changefreq}</changefreq>`,
    `    <priority>${route.priority}</priority>`,
    "  </url>",
  ].join("\n");
}).join("\n");

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;

const outPath = path.join(ROOT, "public", "sitemap.xml");
fs.writeFileSync(outPath, xml, "utf8");
console.log(`Generated ${outPath} with ${ROUTES.length} canonical URLs.`);

fs.writeFileSync(path.join(ROOT, "public", "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
