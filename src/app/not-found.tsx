import { StaticBrandMark } from "@/components/BrandMark";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function NotFound() {
  return (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center gap-6 px-5 text-center">
      <StaticBrandMark />
      <p
        className="m-0 font-semibold text-[var(--ink-primary)]"
        style={{
          fontFamily: "var(--font-space), sans-serif",
          fontSize: "clamp(1.5rem, 3vw, 2.1rem)",
          lineHeight: 1.25,
          letterSpacing: "-0.02em",
        }}
      >
        Nothing lives at this address.
      </p>
      <a
        href={`${basePath}/`}
        className="pit-press inline-flex items-center rounded-full bg-[var(--ink-primary)] px-5 py-2.5 text-[14px] font-medium text-[var(--ink-inverse)] no-underline hover:bg-[var(--vermilion-fill)]"
      >
        Back to the feed
      </a>
    </main>
  );
}
