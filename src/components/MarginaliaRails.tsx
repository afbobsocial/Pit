const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function MarginaliaRails() {
  return (
    <>
      <aside
        aria-label="Related site"
        className="fixed left-5 top-1/2 z-30 hidden -translate-y-1/2 xl:flex"
      >
        <a
          href="https://artyfartybob.com"
          target="_blank"
          rel="noopener noreferrer"
          className="pit-rail pit-rail-left font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)] no-underline transition-colors hover:text-[var(--yellow)]"
        >
          artyfartybob.com
        </a>
      </aside>

      <aside
        aria-label="Pit links"
        className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-5 xl:flex"
      >
        <span className="pit-rail font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
          pit // free to take
        </span>
        <a
          href={`${basePath}/feed.xml`}
          className="pit-rail font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--yellow)]/80 no-underline transition-colors hover:text-[var(--yellow)]"
        >
          rss
        </a>
      </aside>
    </>
  );
}
