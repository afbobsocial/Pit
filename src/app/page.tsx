import { BrandDock } from "@/components/BrandMark";
import { HeroSplash } from "@/components/HeroSplash";
import { MarginaliaRails } from "@/components/MarginaliaRails";
import { PitLedger } from "@/components/PitLedger";
import { PitPet } from "@/components/PitPet";
import { getPitData } from "@/lib/content";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function HomePage() {
  const data = getPitData();

  return (
    <>
      <BrandDock />
      <MarginaliaRails />

      <HeroSplash
        totalItems={data.totalItems}
        snippetCount={data.snippets.totalCount}
        playbookCount={data.playbook.totalCount}
        dispatchCount={data.dispatches.length}
      />

      <PitLedger data={data} />
      <PitPet />

      <footer className="pit-container border-t border-[var(--hairline-subtle)] px-5 pb-24 pt-8 sm:px-8 sm:pb-16 xl:px-12">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="m-0 font-mono text-[11px] uppercase tracking-[0.09em] text-[var(--ink-muted)]">
            New finds land here most Mondays · free to take
          </p>
          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] uppercase tracking-[0.09em]">
            <a
              href="https://artyfartybob.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--ink-secondary)] no-underline hover:text-[var(--yellow)]"
            >
              artyfartybob.com
            </a>
            <a
              href="https://misnomer.artyfartybob.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--ink-secondary)] no-underline hover:text-[var(--yellow)]"
            >
              misnomer
            </a>
            <a
              href={`${basePath}/feed.xml`}
              className="text-[var(--yellow)] no-underline hover:underline"
            >
              RSS
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
