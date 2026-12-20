"use client";

import { useEffect, useState } from "react";
import { ArrowUpIcon } from "./Icons";

export type LedgerSectionId = "snippets" | "playbook" | "dispatches";

interface FloatingNavPillProps {
  activeSection: LedgerSectionId;
  onJump: (section: LedgerSectionId) => void;
}

export function FloatingNavPill({
  activeSection,
  onJump,
}: FloatingNavPillProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > window.innerHeight * 0.65);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  const links: { id: LedgerSectionId; label: string }[] = [
    { id: "snippets", label: "Snippets" },
    { id: "playbook", label: "Playbook" },
    { id: "dispatches", label: "Dispatches" },
  ];

  return (
    <nav
      aria-label="Quick section jump"
      className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[var(--hairline-strong)] bg-[var(--surface-dock)] p-1.5 backdrop-blur-md"
      style={{
        boxShadow: "0 14px 36px -10px rgba(0, 0, 0, 0.72)",
      }}
    >
      <span
        className="ml-2 mr-1 hidden h-1.5 w-1.5 rounded-full bg-[var(--yellow)] sm:inline-block"
        aria-hidden="true"
      />
      {links.map((item) => {
        const isActive = activeSection === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onJump(item.id)}
            className={`pit-press min-h-[34px] cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors ${
              isActive
                ? "bg-[var(--yellow)] font-medium text-[var(--ink-inverse)]"
                : "text-[var(--ink-primary)] hover:bg-[var(--yellow-tint)] hover:text-[var(--yellow)]"
            }`}
          >
            {item.label}
          </button>
        );
      })}
      <span
        className="mx-0.5 h-4 w-px bg-[var(--hairline-subtle)]"
        aria-hidden="true"
      />
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
        className="pit-press flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full text-[var(--yellow)] hover:bg-[var(--yellow-tint)]"
      >
        <ArrowUpIcon className="h-3.5 w-3.5" />
      </button>
    </nav>
  );
}
