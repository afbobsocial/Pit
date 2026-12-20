import { StaticBrandMark } from "@/components/BrandMark";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function NotFound() {
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center gap-7 px-5 text-center">
      <StaticBrandMark />
      <p
        className="m-0 text-[var(--yellow)]"
        style={{ fontSize: "clamp(1.5rem, 3vw, 2.25rem)", lineHeight: 1.25 }}
      >
        Nothing lives at this address.
      </p>
      <a
        href={`${basePath}/`}
        className="pit-press inline-flex items-center rounded-full bg-[var(--yellow)] px-5 py-2.5 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--ink-inverse)] no-underline hover:opacity-90"
      >
        Back to the pit
      </a>
    </main>
  );
}
