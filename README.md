# FrostByZip

Fast, zero-backend US Last Frost Date & 2027 Seed Starting Schedule Calculator (`https://frostbyzip.com`) built with Next.js App Router (`output: 'export'`), TypeScript, and Tailwind CSS for Cloudflare Pages.

## Local Preview

```bash
npm run dev
```

Or preview the static export (`out/`):

```bash
npm run build && npx serve out
```

## Data Pipeline & Verification

- **Rebuild sharded USDA 2023 ZIP JSON data (`public/data/zips/0..9.json`)**:
  ```bash
  npm run build:data
  ```
  Sources the 2023 USDA Plant Hardiness Zone Map (PRISM Climate Group / Oregon State University) via `https://phzmapi.org/all.csv` (`waldoj/frostline`), covering 40,283 US 5-digit ZIP codes.
- **Regenerate `public/sitemap.xml` (18 canonical pages)**:
  ```bash
  npm run build:sitemap
  ```
- **Run TypeScript check, unit tests, static build, and full export audit**:
  ```bash
  npm run lint && npm test && npm run build && npm run verify:export
  ```

## Environment Variables

Copy `.env.example` to `.env.local` when enabling optional analytics or AdSense:

- `NEXT_PUBLIC_SITE_URL` (default `https://frostbyzip.com`)
- `NEXT_PUBLIC_GA_MEASUREMENT_ID` (optional GA4; gated by cookie consent)
- `NEXT_PUBLIC_CLARITY_PROJECT_ID` (optional Microsoft Clarity; gated by cookie consent)
- `NEXT_PUBLIC_ADSENSE_CLIENT` (optional Google AdSense; `<AdSlot />` renders nothing when unset)
