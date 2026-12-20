import { ArrowDownIcon } from "./Icons";

interface HeroSplashProps {
  totalItems: number;
  snippetCount: number;
  playbookCount: number;
  dispatchCount: number;
}

export function HeroSplash({
  totalItems,
  snippetCount,
  playbookCount,
  dispatchCount,
}: HeroSplashProps) {
  return (
    <header
      id="top"
      className="relative flex min-h-[100svh] flex-col items-center justify-center px-5 text-center"
    >
      <h1 className="sr-only">artyfartybob — the pit</h1>

      {/* Keeps exact vertical relationship with the fixed centered BrandDock */}
      <p
        className="pit-hero-tagline absolute left-0 right-0 top-[calc(50%+2.6rem)] mx-auto max-w-4xl px-5 font-normal text-[var(--yellow-soft)]"
        style={{
          fontFamily: "var(--font-bai), system-ui, sans-serif",
          fontSize: "clamp(1.45rem, 3.1vw, 2.65rem)",
          lineHeight: 1.24,
          letterSpacing: "-0.015em",
        }}
      >
        I’m collecting AI repos, .mds and junk overall
        <br />
        You’re free to take it.
      </p>

      <div className="pit-hero-cue absolute bottom-7 left-0 right-0 flex flex-col items-center gap-3 px-5">
        <a
          href="#ledger"
          className="pit-press group inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--yellow)]/85 no-underline hover:bg-[var(--yellow-tint)] hover:text-[var(--yellow)]"
        >
          <span>Scroll or click to enter the pit</span>
          <ArrowDownIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-0.5" />
        </a>
        <p className="m-0 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] tabular-nums">
          <span className="whitespace-nowrap">{totalItems} items</span>
          <span aria-hidden="true">·</span>
          <span className="whitespace-nowrap">{snippetCount} snippets</span>
          <span aria-hidden="true">·</span>
          <span className="whitespace-nowrap">{playbookCount} playbook</span>
          <span aria-hidden="true">·</span>
          <span className="whitespace-nowrap">
            {dispatchCount} {dispatchCount === 1 ? "dispatch" : "dispatches"}
          </span>
        </p>
      </div>
    </header>
  );
}
