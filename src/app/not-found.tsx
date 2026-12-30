import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#1e4d3b]">
        404 — Page Not Found
      </p>
      <h1 className="mt-2 font-display text-4xl font-bold text-[#1a241e]">
        We couldn&apos;t find that garden bed.
      </h1>
      <p className="mt-3 text-base text-[#4b5850]">
        Return to the main ZIP frost calculator or browse our 2027 seed starting tools below.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-xl bg-[#1e4d3b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163b2d]"
        >
          Last Frost Calculator
        </Link>
        <Link
          href="/planting-calendar"
          className="rounded-xl border border-[#cfc6b4] bg-white px-5 py-2.5 text-sm font-semibold text-[#1a241e] hover:border-[#1e4d3b]"
        >
          Planting Calendar
        </Link>
      </div>
    </div>
  );
}
