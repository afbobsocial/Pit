"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { dispatchPetReact } from "@/lib/petAudio";
import type {
  PitData,
  PlaybookCategory,
  PlaybookEffect,
  SnippetItem,
} from "@/lib/types";
import { FloatingNavPill, type LedgerSectionId } from "./FloatingNavPill";
import {
  CheckIcon,
  CloseIcon,
  CopyIcon,
  ExternalArrowIcon,
  MinusIcon,
  PlusIcon,
  SearchIcon,
  ShuffleIcon,
} from "./Icons";
import { SpecimenBox } from "./SpecimenBox";
import { ToastStack, type ToastMessage } from "./ToastStack";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

type TabId = "all" | "snippets" | "playbook" | "dispatches";

const PLAYBOOK_CATEGORIES: ("all" | PlaybookCategory)[] = [
  "all",
  "Page & scroll",
  "Micro-interactions",
  "Overlays & feedback",
  "Head tracking",
];

function matchesQuery(fields: (string | undefined)[], q: string): boolean {
  if (!q) return true;
  const hay = fields.filter(Boolean).join(" ").toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => hay.includes(term));
}

export function PitLedger({ data }: { data: PitData }) {
  const { snippets, playbook, dispatches, totalItems } = data;

  const [tab, setTab] = useState<TabId>("snippets");
  const [query, setQuery] = useState("");
  const [poolFilter, setPoolFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | PlaybookCategory>("all");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [openDispatchSlugs, setOpenDispatchSlugs] = useState<Set<string>>(() => new Set());
  const [showMotionRules, setShowMotionRules] = useState(false);
  const [showStudioGuide, setShowStudioGuide] = useState(false);
  const [showChangelog, setShowChangelog] = useState(false);
  const [copiedRowId, setCopiedRowId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [activeSection, setActiveSection] = useState<LedgerSectionId>("snippets");

  const searchInputRef = useRef<HTMLInputElement>(null);
  const toastCounterRef = useRef(0);
  const lastShuffleIdRef = useRef<string | null>(null);

  const pushToast = useCallback((label: string) => {
    toastCounterRef.current += 1;
    const id = toastCounterRef.current;
    setToasts((prev) => [...prev.slice(-2), { id, label }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  const copyText = useCallback(
    (text: string, toastLabel: string, rowId?: string) => {
      const done = () => {
        pushToast(toastLabel);
        dispatchPetReact("copy");
        if (rowId) {
          setCopiedRowId(rowId);
          window.setTimeout(() => {
            setCopiedRowId((curr) => (curr === rowId ? null : curr));
          }, 1500);
        }
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(() => {
          fallbackCopy(text);
          done();
        });
      } else {
        fallbackCopy(text);
        done();
      }
    },
    [pushToast]
  );

  const toggleExpanded = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleDispatch = useCallback((slug: string) => {
    setOpenDispatchSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }, []);

  const handleSurpriseMe = useCallback(() => {
    const allSnippets = snippets.pools.flatMap((p) =>
      p.items.map((item) => ({ id: item.id, title: item.title, targetTab: "snippets" as TabId }))
    );
    const allEffects = playbook.effects.map((ef) => ({
      id: ef.id,
      title: ef.title,
      targetTab: "playbook" as TabId,
    }));
    const pool = [...allSnippets, ...allEffects];
    if (pool.length === 0) return;

    const candidates =
      pool.length > 1
        ? pool.filter((item) => item.id !== lastShuffleIdRef.current)
        : pool;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    lastShuffleIdRef.current = pick.id;

    setQuery("");
    setPoolFilter("all");
    setCategoryFilter("all");
    setTab(pick.targetTab);
    setExpandedIds((prev) => new Set(prev).add(pick.id));
    dispatchPetReact("shuffle");
    pushToast(`Picked: ${pick.title}`);

    window.setTimeout(() => {
      document.getElementById(pick.id)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 90);
  }, [playbook.effects, pushToast, snippets.pools]);

  // Keyboard shortcuts: "/" focuses search, "Escape" clears query
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const inInput =
        tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (e.key === "/" && !inInput && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape" && inInput && query) {
        setQuery("");
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [query]);

  // Track active section while scrolling
  useEffect(() => {
    if (tab !== "all") {
      setActiveSection(tab);
      return;
    }
    const ids: LedgerSectionId[] = ["snippets", "playbook", "dispatches"];
    const onScroll = () => {
      const probe = window.scrollY + window.innerHeight * 0.35;
      let current: LedgerSectionId = "snippets";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= probe) {
          current = id;
        }
      }
      setActiveSection(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [tab]);

  // Sync URL hash to tab / expand item
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      if (hash === "snippets" || hash === "playbook" || hash === "dispatches") {
        setTab(hash);
        window.setTimeout(() => {
          document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
        }, 60);
        return;
      }
      if (dispatches.some((d) => d.slug === hash)) {
        setTab("dispatches");
        setOpenDispatchSlugs((prev) => new Set(prev).add(hash));
        window.setTimeout(() => {
          document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
        }, 90);
        return;
      }
      const matchedSnippet = snippets.pools
        .flatMap((p) => p.items)
        .find((i) => i.id === hash);
      if (matchedSnippet) {
        setTab("snippets");
        setExpandedIds((prev) => new Set(prev).add(matchedSnippet.id));
        window.setTimeout(() => {
          document.getElementById(matchedSnippet.id)?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 90);
        return;
      }
      const matchedEffect = playbook.effects.find((ef) => ef.id === hash);
      if (matchedEffect) {
        setTab("playbook");
        setExpandedIds((prev) => new Set(prev).add(matchedEffect.id));
        window.setTimeout(() => {
          document.getElementById(matchedEffect.id)?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 90);
      }
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [dispatches, playbook.effects, snippets.pools]);

  const filteredPools = useMemo(() => {
    return snippets.pools
      .filter((pool) => poolFilter === "all" || pool.id === poolFilter)
      .map((pool) => ({
        ...pool,
        items: pool.items.filter((item) =>
          matchesQuery(
            [item.code, item.title, item.feelsLike, item.poolName, item.prompt, item.codeSnippet],
            query
          )
        ),
      }))
      .filter((pool) => pool.items.length > 0);
  }, [snippets.pools, poolFilter, query]);

  const filteredEffects = useMemo(() => {
    return playbook.effects.filter((effect) => {
      if (categoryFilter !== "all" && effect.category !== categoryFilter) {
        return false;
      }
      return matchesQuery(
        [
          effect.number,
          effect.title,
          effect.looksLike,
          effect.useItFor,
          effect.category,
          effect.section,
          effect.prompt,
          effect.whenItGoesWrong,
        ],
        query
      );
    });
  }, [playbook.effects, categoryFilter, query]);

  const filteredDispatches = useMemo(() => {
    return dispatches.filter((d) =>
      matchesQuery([d.title, d.kind, d.summary, d.formattedDate, d.html.replace(/<[^>]+>/g, " ")], query)
    );
  }, [dispatches, query]);

  const effectiveShowAllForSearch = query.trim().length > 0;
  const showSnippets =
    effectiveShowAllForSearch || tab === "all" || tab === "snippets";
  const showPlaybook =
    effectiveShowAllForSearch || tab === "all" || tab === "playbook";
  const showDispatches =
    effectiveShowAllForSearch || tab === "all" || tab === "dispatches";

  const visibleSnippetCount = filteredPools.reduce((sum, p) => sum + p.items.length, 0);
  const visibleCount =
    (showSnippets ? visibleSnippetCount : 0) +
    (showPlaybook ? filteredEffects.length : 0) +
    (showDispatches ? filteredDispatches.length : 0);

  const visibleExpandableIds = useMemo(() => {
    const ids: string[] = [];
    if (showSnippets) {
      for (const p of filteredPools) {
        for (const i of p.items) ids.push(i.id);
      }
    }
    if (showPlaybook) {
      for (const ef of filteredEffects) ids.push(ef.id);
    }
    return ids;
  }, [showSnippets, showPlaybook, filteredPools, filteredEffects]);

  const allExpanded =
    visibleExpandableIds.length > 0 &&
    visibleExpandableIds.every((id) => expandedIds.has(id));

  const toggleAllVisible = () => {
    if (allExpanded) {
      setExpandedIds((prev) => {
        const next = new Set(prev);
        for (const id of visibleExpandableIds) next.delete(id);
        return next;
      });
    } else {
      setExpandedIds((prev) => {
        const next = new Set(prev);
        for (const id of visibleExpandableIds) next.add(id);
        return next;
      });
    }
  };

  const resetFilters = () => {
    setQuery("");
    setPoolFilter("all");
    setCategoryFilter("all");
    setTab("snippets");
  };

  const jumpToSection = (section: LedgerSectionId) => {
    if (tab !== "all" && tab !== section) {
      setTab(section);
    }
    window.setTimeout(() => {
      document.getElementById(section)?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  };

  const tabs: { id: TabId; label: string; count: number }[] = [
    { id: "snippets", label: "Snippets & pools", count: snippets.totalCount },
    { id: "playbook", label: "Prompt playbook", count: playbook.totalCount },
    { id: "dispatches", label: "Dispatches", count: dispatches.length },
    { id: "all", label: "All", count: totalItems },
  ];

  const renderSnippetRow = (item: SnippetItem) => {
    const isOpen = expandedIds.has(item.id);
    const isCopied = copiedRowId === item.id;
    return (
      <div
        key={item.id}
        id={item.id}
        className={`scroll-mt-20 border-b border-[var(--hairline-subtle)] transition-colors ${
          isOpen ? "bg-[var(--surface-raised)]/55" : "hover:bg-[var(--surface-hover)]/45"
        }`}
      >
        <div className="flex items-start gap-3 px-2 py-4 sm:items-center sm:gap-4 sm:px-3">
          <button
            type="button"
            onClick={() => toggleExpanded(item.id)}
            aria-expanded={isOpen}
            aria-controls={`${item.id}-panel`}
            className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 text-left sm:items-baseline sm:gap-5"
          >
            <span className="mt-0.5 shrink-0 font-mono text-[11px] text-[var(--ink-muted)] tabular-nums sm:mt-0 sm:w-12">
              {item.code}
            </span>
            <span className="min-w-0 flex-1">
              <span
                className="block text-[var(--yellow)] sm:inline"
                style={{
                  fontFamily: "var(--font-space), sans-serif",
                  fontSize: "1.0625rem",
                  fontWeight: 500,
                  letterSpacing: "-0.015em",
                }}
              >
                {item.title}
              </span>
              <span className="mt-0.5 block truncate text-[0.9rem] leading-[1.4] text-[var(--ink-secondary)] sm:mt-0 sm:ml-3 sm:inline">
                — {item.feelsLike}
              </span>
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() =>
                copyText(item.prompt, `Copied prompt: ${item.title}`, item.id)
              }
              aria-label={`Copy prompt for ${item.title}`}
              className={`pit-press inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
                isCopied
                  ? "border-[var(--yellow)] bg-[var(--yellow)] font-medium text-[var(--ink-inverse)]"
                  : "border-[var(--hairline-strong)] bg-transparent text-[var(--yellow)] hover:border-[var(--yellow)] hover:bg-[var(--yellow-tint)]"
              }`}
            >
              {isCopied ? (
                <>
                  <CheckIcon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Copied</span>
                </>
              ) : (
                <>
                  <CopyIcon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Copy</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleExpanded(item.id)}
              aria-expanded={isOpen}
              aria-label={isOpen ? `Collapse ${item.title}` : `Expand ${item.title}`}
              className="pit-press flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full text-[var(--ink-secondary)] hover:bg-[var(--yellow-tint)] hover:text-[var(--yellow)]"
            >
              {isOpen ? (
                <MinusIcon className="h-3.5 w-3.5" />
              ) : (
                <PlusIcon className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        <div
          id={`${item.id}-panel`}
          data-open={isOpen}
          className="pit-accordion-body"
          aria-hidden={!isOpen}
        >
          <div className="pit-accordion-inner">
            <div className="flex flex-col gap-4 px-3 pb-5 pt-1 sm:pl-[4.75rem] sm:pr-4">
              <p className="m-0 max-w-[66ch] text-[0.95rem] leading-[1.6] text-[var(--ink-secondary)]">
                <strong className="font-medium text-[var(--ink-primary)]">
                  Feels like:
                </strong>{" "}
                {item.feelsLike}
              </p>

              <SpecimenBox
                label="Prompt · Paste into AI"
                actionLabel="Copy prompt"
                code={item.prompt}
                onCopy={copyText}
                toastLabel={`Copied prompt: ${item.title}`}
              />

              {item.codeSnippet && (
                <SpecimenBox
                  label={`${(item.codeLang || "code").toUpperCase()} · Drop-in snippet`}
                  actionLabel={`Copy ${(item.codeLang || "code").toUpperCase()}`}
                  code={item.codeSnippet}
                  onCopy={copyText}
                  toastLabel={`Copied ${(item.codeLang || "code").toUpperCase()}: ${item.title}`}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderEffectRow = (effect: PlaybookEffect) => {
    const isOpen = expandedIds.has(effect.id);
    const isCopied = copiedRowId === effect.id;
    return (
      <div
        key={effect.id}
        id={effect.id}
        className={`scroll-mt-20 border-b border-[var(--hairline-subtle)] transition-colors ${
          isOpen ? "bg-[var(--surface-raised)]/55" : "hover:bg-[var(--surface-hover)]/45"
        }`}
      >
        <div className="flex items-start gap-3 px-2 py-4 sm:items-center sm:gap-4 sm:px-3">
          <button
            type="button"
            onClick={() => toggleExpanded(effect.id)}
            aria-expanded={isOpen}
            aria-controls={`${effect.id}-panel`}
            className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 text-left sm:items-baseline sm:gap-5"
          >
            <span className="mt-0.5 shrink-0 font-mono text-[11px] text-[var(--ink-muted)] tabular-nums sm:mt-0 sm:w-8">
              #{effect.number}
            </span>
            <span className="min-w-0 flex-1">
              <span
                className="text-[var(--yellow)]"
                style={{
                  fontFamily: "var(--font-space), sans-serif",
                  fontSize: "1.0625rem",
                  fontWeight: 500,
                  letterSpacing: "-0.015em",
                }}
              >
                {effect.title}
              </span>
              <span className="ml-2.5 hidden rounded border border-[var(--hairline-subtle)] px-1.5 py-0.5 align-middle font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--ink-muted)] md:inline-block">
                {effect.category}
              </span>
              <span className="mt-0.5 block truncate text-[0.9rem] leading-[1.4] text-[var(--ink-secondary)]">
                {effect.looksLike}
              </span>
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() =>
                copyText(effect.prompt, `Copied prompt: ${effect.title}`, effect.id)
              }
              aria-label={`Copy prompt for ${effect.title}`}
              className={`pit-press inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
                isCopied
                  ? "border-[var(--yellow)] bg-[var(--yellow)] font-medium text-[var(--ink-inverse)]"
                  : "border-[var(--hairline-strong)] bg-transparent text-[var(--yellow)] hover:border-[var(--yellow)] hover:bg-[var(--yellow-tint)]"
              }`}
            >
              {isCopied ? (
                <>
                  <CheckIcon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Copied</span>
                </>
              ) : (
                <>
                  <CopyIcon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Copy</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleExpanded(effect.id)}
              aria-expanded={isOpen}
              aria-label={isOpen ? `Collapse ${effect.title}` : `Expand ${effect.title}`}
              className="pit-press flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full text-[var(--ink-secondary)] hover:bg-[var(--yellow-tint)] hover:text-[var(--yellow)]"
            >
              {isOpen ? (
                <MinusIcon className="h-3.5 w-3.5" />
              ) : (
                <PlusIcon className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        <div
          id={`${effect.id}-panel`}
          data-open={isOpen}
          className="pit-accordion-body"
          aria-hidden={!isOpen}
        >
          <div className="pit-accordion-inner">
            <div className="flex flex-col gap-4 px-3 pb-5 pt-1 sm:pl-[3.95rem] sm:pr-4">
              <div className="grid gap-4 border-t border-[var(--hairline-subtle)] pt-3 sm:grid-cols-2">
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                    Looks like
                  </span>
                  <p className="mt-1 mb-0 text-[0.94rem] leading-[1.55] text-[var(--ink-primary)]">
                    {effect.looksLike}
                  </p>
                </div>
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                    Use it for
                  </span>
                  <p className="mt-1 mb-0 text-[0.94rem] leading-[1.55] text-[var(--ink-primary)]">
                    {effect.useItFor}
                  </p>
                </div>
              </div>

              <SpecimenBox
                label={`Effect #${effect.number} · ${effect.section}`}
                actionLabel="Copy prompt"
                code={effect.prompt}
                onCopy={copyText}
                toastLabel={`Copied prompt: ${effect.title}`}
              />

              {effect.whenItGoesWrong && (
                <div className="flex flex-col gap-3 rounded-lg border border-[var(--hairline-strong)] bg-[var(--yellow-tint)] p-3.5 sm:flex-row sm:items-start sm:justify-between">
                  <p className="m-0 max-w-[66ch] text-[0.9rem] leading-[1.55] text-[var(--ink-primary)]">
                    <span className="mr-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--yellow)]">
                      When it goes wrong
                    </span>
                    {effect.whenItGoesWrong}
                  </p>
                  {effect.followUpPrompt && (
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          effect.followUpPrompt!,
                          `Copied follow-up: ${effect.title}`
                        )
                      }
                      className="pit-press inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 self-start whitespace-nowrap rounded-full border border-[var(--yellow)]/60 bg-[var(--surface-deep)] px-3.5 py-1.5 font-mono text-[11px] text-[var(--yellow)] hover:bg-[var(--yellow)] hover:text-[var(--ink-inverse)]"
                    >
                      <CopyIcon className="h-3 w-3" />
                      <span>Copy reply</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <main
      id="ledger"
      className="pit-container scroll-mt-16 px-5 pb-28 pt-10 sm:px-8 xl:px-12"
    >
      {/* ---------- Ledger Masthead (2px solid rule echoing localhost:3000) ---------- */}
      <div className="flex flex-col gap-3 border-t-2 border-[var(--hairline-solid)] pb-6 pt-6 sm:flex-row sm:items-end sm:justify-between">
        <h2
          className="m-0 text-[var(--yellow)]"
          style={{
            fontFamily: "var(--font-space), sans-serif",
            fontSize: "clamp(1.9rem, 3.8vw, 2.75rem)",
            fontWeight: 600,
            lineHeight: 1.04,
            letterSpacing: "-0.03em",
          }}
        >
          What’s in the pit
        </h2>
        <p className="m-0 font-mono text-[11px] uppercase tracking-[0.09em] text-[var(--ink-muted)] tabular-nums">
          {snippets.totalCount} snippets · {playbook.totalCount} playbook ·{" "}
          {dispatches.length} {dispatches.length === 1 ? "dispatch" : "dispatches"} · updated{" "}
          {playbook.updatedDate}
        </p>
      </div>

      {/* ---------- Universal Motion Rules Bar ---------- */}
      <section
        aria-label="Base motion rules"
        className="mb-8 overflow-hidden rounded-lg border border-[var(--hairline-strong)] bg-[var(--surface-raised)]/70"
      >
        <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="min-w-0">
            <p className="m-0 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--yellow)]">
              Base motion rules
            </p>
            <p className="mt-0.5 mb-0 text-[0.9rem] text-[var(--ink-secondary)]">
              Paste once per project for consistent timing & reduced motion.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowMotionRules((v) => !v)}
              aria-expanded={showMotionRules}
              className="pit-press cursor-pointer rounded-full border border-[var(--hairline-strong)] px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-primary)] hover:border-[var(--yellow)] hover:text-[var(--yellow)]"
            >
              {showMotionRules ? "Hide" : "Preview"}
            </button>
            <button
              type="button"
              onClick={() =>
                copyText(playbook.baseMotionRules, "Copied base motion rules")
              }
              className="pit-press inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--yellow)] px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-inverse)] hover:opacity-90"
            >
              <CopyIcon className="h-3.5 w-3.5" />
              <span>Copy rules</span>
            </button>
          </div>
        </div>

        <div
          data-open={showMotionRules}
          className="pit-accordion-body"
          aria-hidden={!showMotionRules}
        >
          <div className="pit-accordion-inner">
            <div className="flex flex-col gap-5 border-t border-[var(--hairline-subtle)] px-4 pb-5 pt-4 sm:px-5">
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {playbook.habits.map((habit) => (
                  <div key={habit.title}>
                    <p className="m-0 text-[0.9rem] font-semibold text-[var(--ink-primary)]">
                      {habit.title}
                    </p>
                    <p className="mt-1 mb-0 text-[0.86rem] leading-[1.52] text-[var(--ink-secondary)]">
                      {renderInlineCode(habit.body)}
                    </p>
                  </div>
                ))}
              </div>

              <SpecimenBox
                label="Base prompt · Paste once per project"
                actionLabel="Copy rules"
                code={playbook.baseMotionRules}
                onCopy={copyText}
                toastLabel="Copied base motion rules"
              />

              {playbook.habitsSources.length > 0 && (
                <p className="m-0 font-mono text-[11px] leading-[1.6] text-[var(--ink-muted)]">
                  Sources:{" "}
                  {playbook.habitsSources.map((src, i) => (
                    <span key={src.url}>
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--ink-secondary)] hover:text-[var(--yellow)]"
                      >
                        {src.label}
                      </a>
                      {i < playbook.habitsSources.length - 1 ? " · " : ""}
                    </span>
                  ))}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Controls: Segmented Tabs + Search + Contextual Filter Chips ---------- */}
      <div className="mb-10 flex flex-col gap-4">
        {/* Segmented tabs (grid cell style from localhost:3000) */}
        <div
          role="tablist"
          aria-label="Filter pit sections"
          className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`pit-press relative flex cursor-pointer items-center justify-between gap-2 rounded-md border px-3.5 py-2.5 text-left transition-colors ${
                  active
                    ? "border-[var(--yellow)] bg-[var(--yellow)] text-[var(--ink-inverse)]"
                    : "border-[var(--hairline-subtle)] bg-transparent text-[var(--ink-primary)] hover:border-[var(--hairline-strong)] hover:bg-[var(--yellow-tint)]"
                }`}
              >
                <span
                  className="text-[0.86rem] font-medium"
                  style={{ fontFamily: "var(--font-space), sans-serif" }}
                >
                  {t.label}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums ${
                    active ? "text-[var(--ink-inverse)]/80" : "text-[var(--ink-muted)]"
                  }`}
                >
                  {t.count}
                  {active && (
                    <span
                      className="h-1.5 w-1.5 rounded-[1px] bg-[var(--ink-inverse)]"
                      aria-hidden="true"
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search + Expand utility */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search prompts, effects..."
              aria-label="Search prompts, effects, and dispatches"
              className={`w-full rounded-md border border-[var(--hairline-subtle)] bg-[var(--surface-deep)] py-2.5 pl-10 font-mono text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors hover:border-[var(--hairline-strong)] focus:border-[var(--yellow)] focus:outline-none ${
                query ? "pr-20" : "pr-3 sm:pr-10"
              }`}
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="pit-press absolute right-2.5 top-1/2 inline-flex -translate-y-1/2 cursor-pointer items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--yellow)] hover:bg-[var(--yellow-tint)]"
              >
                <CloseIcon className="h-3 w-3" />
                <span>Clear</span>
              </button>
            ) : (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-[var(--hairline-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-muted)] sm:inline-block"
              >
                /
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
            <button
              type="button"
              onClick={handleSurpriseMe}
              className="pit-press inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--yellow)]/70 bg-[var(--yellow-tint)] px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--yellow)] hover:bg-[var(--yellow)] hover:text-[var(--ink-inverse)]"
            >
              <ShuffleIcon className="h-3.5 w-3.5" />
              <span>Surprise me</span>
            </button>
            <span className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
              {visibleCount} {visibleCount === 1 ? "match" : "matches"}
            </span>
            {visibleExpandableIds.length > 0 && (
              <button
                type="button"
                onClick={toggleAllVisible}
                className="pit-press min-h-[34px] cursor-pointer whitespace-nowrap rounded-full border border-[var(--hairline-subtle)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--yellow)]"
              >
                {allExpanded ? "Collapse all" : "Expand all"}
              </button>
            )}
          </div>
        </div>

        {/* Sub-filter chips */}
        {showSnippets && tab === "snippets" && (
          <div className="flex flex-wrap gap-2" aria-label="Filter by pool">
            <button
              type="button"
              onClick={() => setPoolFilter("all")}
              className={`pit-press cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] ${
                poolFilter === "all"
                  ? "border-[var(--yellow)] bg-[var(--yellow-tint-strong)] text-[var(--yellow)]"
                  : "border-[var(--hairline-subtle)] text-[var(--ink-muted)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]"
              }`}
            >
              All pools
            </button>
            {snippets.pools.map((pool) => (
              <button
                key={pool.id}
                type="button"
                onClick={() => setPoolFilter(pool.id)}
                className={`pit-press cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] ${
                  poolFilter === pool.id
                    ? "border-[var(--yellow)] bg-[var(--yellow-tint-strong)] text-[var(--yellow)]"
                    : "border-[var(--hairline-subtle)] text-[var(--ink-muted)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {pool.code} · {pool.name}
              </button>
            ))}
          </div>
        )}

        {showPlaybook && tab === "playbook" && (
          <div className="flex flex-wrap gap-2" aria-label="Filter by effect category">
            {PLAYBOOK_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`pit-press cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] ${
                  categoryFilter === cat
                    ? "border-[var(--yellow)] bg-[var(--yellow-tint-strong)] text-[var(--yellow)]"
                    : "border-[var(--hairline-subtle)] text-[var(--ink-muted)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {cat === "all" ? "All effects" : cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ---------- Empty State ---------- */}
      {visibleCount === 0 && (
        <div className="my-12 rounded-lg border border-[var(--hairline-subtle)] bg-[var(--surface-raised)]/40 px-6 py-12 text-center">
          <p className="m-0 text-[1.05rem] text-[var(--ink-primary)]">
            Nothing matched “{query}”.
          </p>
          <p className="mt-1.5 mb-5 text-[0.9rem] text-[var(--ink-muted)]">
            Try a broader keyword like “scroll”, “grain”, “cursor”, or “head”.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="pit-press cursor-pointer rounded-full bg-[var(--yellow)] px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--ink-inverse)]"
          >
            Reset search & filters
          </button>
        </div>
      )}

      {/* ---------- SECTION: SNIPPETS & POOLS ---------- */}
      {showSnippets && filteredPools.length > 0 && (
        <section
          id="snippets"
          aria-labelledby="snippets-heading"
          className="scroll-mt-20 pt-2 pb-16"
        >
          <div className="flex flex-col gap-3 border-t border-[var(--hairline-strong)] pb-4 pt-6 sm:flex-row sm:items-baseline sm:justify-between">
            <h3
              id="snippets-heading"
              className="m-0 text-[var(--yellow)]"
              style={{
                fontFamily: "var(--font-space), sans-serif",
                fontSize: "clamp(1.5rem, 2.8vw, 2rem)",
                fontWeight: 500,
                letterSpacing: "-0.025em",
              }}
            >
              Snippets and pools
            </h3>
            <button
              type="button"
              onClick={() => setShowStudioGuide((v) => !v)}
              aria-expanded={showStudioGuide}
              className="pit-press cursor-pointer self-start font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-secondary)] underline decoration-[var(--hairline-strong)] underline-offset-4 hover:text-[var(--yellow)] sm:self-auto"
            >
              {showStudioGuide ? "Hide method" : "How to work this way"}
            </button>
          </div>

          <p className="mt-0 mb-6 max-w-[66ch] text-[0.95rem] text-[var(--ink-secondary)]">
            Strange effects by mood. Copy a prompt, paste, bend.
          </p>

          {/* Expandable 6-rule studio guide */}
          <div
            data-open={showStudioGuide}
            className="pit-accordion-body mb-6"
            aria-hidden={!showStudioGuide}
          >
            <div className="pit-accordion-inner">
              <div className="rounded-lg border border-[var(--hairline-subtle)] bg-[var(--surface-deep)] p-5">
                <p className="m-0 mb-4 max-w-[68ch] text-[0.92rem] text-[var(--ink-secondary)]">
                  {snippets.intro}
                </p>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {snippets.principles.map((p) => (
                    <div
                      key={p.number}
                      className="border-t border-[var(--hairline-subtle)] pt-3"
                    >
                      <span className="font-mono text-[10px] text-[var(--yellow)] tabular-nums">
                        {p.number}
                      </span>
                      <p className="mt-1 mb-0 text-[0.9rem] font-semibold text-[var(--ink-primary)]">
                        {p.title}
                      </p>
                      <p className="mt-1 mb-0 text-[0.84rem] leading-[1.52] text-[var(--ink-secondary)]">
                        {p.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Inline Pool Jump Pills (only when on "All" tab) */}
          {tab === "all" && (
            <div className="mb-8 flex flex-wrap gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setPoolFilter("all")}
                className={`pit-press cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1.5 font-mono text-[11px] ${
                  poolFilter === "all"
                    ? "border-[var(--yellow)] bg-[var(--yellow-tint-strong)] text-[var(--yellow)]"
                    : "border-[var(--hairline-subtle)] text-[var(--ink-muted)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]"
                }`}
              >
                All ({snippets.totalCount})
              </button>
              {snippets.pools.map((pool) => (
                <button
                  key={pool.id}
                  type="button"
                  onClick={() =>
                    setPoolFilter((curr) => (curr === pool.id ? "all" : pool.id))
                  }
                  className={`pit-press cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1.5 font-mono text-[11px] ${
                    poolFilter === pool.id
                      ? "border-[var(--yellow)] bg-[var(--yellow-tint-strong)] text-[var(--yellow)]"
                      : "border-[var(--hairline-subtle)] text-[var(--ink-muted)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {pool.code} · {pool.name}
                </button>
              ))}
            </div>
          )}

          {/* Pool groups */}
          <div className="flex flex-col gap-10">
            {filteredPools.map((pool) => (
              <div key={pool.id} id={pool.id} className="scroll-mt-20">
                <div className="flex flex-col gap-1 border-b border-[var(--hairline-solid)]/60 pb-2.5 sm:flex-row sm:items-baseline sm:justify-between">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-[11px] font-medium text-[var(--yellow)] tabular-nums">
                      {pool.code}
                    </span>
                    <h4
                      className="m-0 text-[var(--ink-primary)]"
                      style={{
                        fontFamily: "var(--font-space), sans-serif",
                        fontSize: "1.1875rem",
                        fontWeight: 500,
                        letterSpacing: "-0.015em",
                      }}
                    >
                      {pool.name}
                    </h4>
                  </div>
                  <p className="m-0 text-[0.86rem] text-[var(--ink-muted)]">
                    {pool.mood}
                  </p>
                </div>

                <div>{pool.items.map(renderSnippetRow)}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ---------- SECTION: PROMPT PLAYBOOK ---------- */}
      {showPlaybook && filteredEffects.length > 0 && (
        <section
          id="playbook"
          aria-labelledby="playbook-heading"
          className="scroll-mt-20 border-t-2 border-[var(--hairline-solid)] pb-16 pt-8"
        >
          <div className="flex flex-col gap-2 pb-3 sm:flex-row sm:items-baseline sm:justify-between">
            <h3
              id="playbook-heading"
              className="m-0 text-[var(--yellow)]"
              style={{
                fontFamily: "var(--font-space), sans-serif",
                fontSize: "clamp(1.5rem, 2.8vw, 2rem)",
                fontWeight: 500,
                letterSpacing: "-0.025em",
              }}
            >
              Prompt playbook
            </h3>
            <span className="font-mono text-[11px] uppercase tracking-[0.09em] text-[var(--ink-muted)] tabular-nums">
              {filteredEffects.length} of {playbook.totalCount} effects · updated{" "}
              {playbook.updatedDate}
            </span>
          </div>

          <p className="mt-0 mb-6 max-w-[66ch] text-[0.95rem] text-[var(--ink-secondary)]">
            15 motion prompts. Swap{" "}
            <code className="rounded bg-[var(--surface-raised)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--yellow)]">
              [brackets]
            </code>
            , paste, ship.
          </p>

          {/* Category filter chips when viewing "All" tab */}
          {tab === "all" && (
            <div className="mb-6 flex flex-wrap gap-2">
              {PLAYBOOK_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() =>
                    setCategoryFilter((curr) => (curr === cat ? "all" : cat))
                  }
                  className={`pit-press cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] ${
                    categoryFilter === cat
                      ? "border-[var(--yellow)] bg-[var(--yellow-tint-strong)] text-[var(--yellow)]"
                      : "border-[var(--hairline-subtle)] text-[var(--ink-muted)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {cat === "all" ? "All effects" : cat}
                </button>
              ))}
            </div>
          )}

          {/* Effects ledger */}
          <div className="border-t border-[var(--hairline-strong)]">
            {filteredEffects.map(renderEffectRow)}
          </div>

          {/* Changelog & Sources footer */}
          <div className="mt-10 flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowChangelog((v) => !v)}
                aria-expanded={showChangelog}
                className="pit-press inline-flex cursor-pointer items-center gap-2 font-mono text-[11px] uppercase tracking-[0.09em] text-[var(--ink-secondary)] hover:text-[var(--yellow)]"
              >
                {showChangelog ? (
                  <MinusIcon className="h-3.5 w-3.5 text-[var(--yellow)]" />
                ) : (
                  <PlusIcon className="h-3.5 w-3.5 text-[var(--yellow)]" />
                )}
                <span>Changelog & sources ({playbook.sources.length})</span>
              </button>
            </div>

            <div
              data-open={showChangelog}
              className="pit-accordion-body"
              aria-hidden={!showChangelog}
            >
              <div className="pit-accordion-inner">
                <div className="flex flex-col gap-6 pt-2">
                  {playbook.changelogRows.length > 0 && (
                    <div className="pit-table-wrap !my-0">
                      <table>
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>What was added</th>
                            <th>Notes</th>
                          </tr>
                        </thead>
                        <tbody>
                          {playbook.changelogRows.map((row) => (
                            <tr key={`${row.date}-${row.added}`}>
                              <td className="font-mono text-[12px] whitespace-nowrap">
                                {row.date}
                              </td>
                              <td>{row.added}</td>
                              <td>{row.notes}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {playbook.sources.length > 0 && (
                    <div>
                      <p className="m-0 mb-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                        Reference sources
                      </p>
                      <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
                        {playbook.sources.map((src) => (
                          <li key={src.url}>
                            <a
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-baseline gap-1.5 text-[0.88rem] text-[var(--ink-secondary)] no-underline hover:text-[var(--yellow)] hover:underline"
                            >
                              <span>{src.label}</span>
                              <ExternalArrowIcon className="h-3 w-3 shrink-0 opacity-70" />
                            </a>
                            {src.note && (
                              <span className="ml-1.5 text-[0.8rem] text-[var(--ink-muted)]">
                                ({src.note})
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ---------- SECTION: DISPATCHES ---------- */}
      {showDispatches && filteredDispatches.length > 0 && (
        <section
          id="dispatches"
          aria-labelledby="dispatches-heading"
          className="scroll-mt-20 border-t-2 border-[var(--hairline-solid)] pt-8"
        >
          <div className="flex flex-col gap-2 pb-6 sm:flex-row sm:items-baseline sm:justify-between">
            <h3
              id="dispatches-heading"
              className="m-0 text-[var(--yellow)]"
              style={{
                fontFamily: "var(--font-space), sans-serif",
                fontSize: "clamp(1.5rem, 2.8vw, 2rem)",
                fontWeight: 500,
                letterSpacing: "-0.025em",
              }}
            >
              Dispatches
            </h3>
            <span className="font-mono text-[11px] uppercase tracking-[0.09em] text-[var(--ink-muted)] tabular-nums">
              {filteredDispatches.length} published ·{" "}
              <a
                href={`${basePath}/feed.xml`}
                className="text-[var(--yellow)] hover:underline"
              >
                Atom feed
              </a>
            </span>
          </div>

          <p className="mt-0 mb-6 max-w-[66ch] text-[0.95rem] text-[var(--ink-secondary)]">
            Plain-English catch-ups on animation & UI craft.
          </p>

          <div className="flex flex-col gap-5">
            {filteredDispatches.map((post) => {
              const isDispatchOpen =
                openDispatchSlugs.has(post.slug) || query.trim().length > 0;
              return (
                <article
                  key={post.slug}
                  id={post.slug}
                  className="scroll-mt-20 overflow-hidden rounded-lg border border-[var(--hairline-subtle)] bg-[var(--surface-raised)]/40"
                >
                  <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <h4
                        className="m-0 text-[var(--yellow)]"
                        style={{
                          fontFamily: "var(--font-space), sans-serif",
                          fontSize: "clamp(1.25rem, 2.5vw, 1.65rem)",
                          fontWeight: 500,
                          lineHeight: 1.2,
                          letterSpacing: "-0.02em",
                          textWrap: "balance",
                        }}
                      >
                        {post.title}
                      </h4>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] uppercase tracking-[0.09em] text-[var(--ink-muted)] tabular-nums">
                        <span className="text-[var(--yellow)]">{post.kind}</span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={post.date}>{post.formattedDate}</time>
                        <span aria-hidden="true">·</span>
                        <span>{post.readingMinutes} min read</span>
                      </div>

                      {post.summary && (
                        <p className="mt-2.5 mb-0 max-w-[62ch] text-[0.96rem] leading-[1.52] text-[var(--ink-secondary)]">
                          {post.summary}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleDispatch(post.slug)}
                      aria-expanded={isDispatchOpen}
                      aria-controls={`${post.slug}-body`}
                      className={`pit-press inline-flex min-h-[38px] shrink-0 cursor-pointer items-center justify-center gap-1.5 self-start whitespace-nowrap rounded-full px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] sm:self-center ${
                        isDispatchOpen
                          ? "border border-[var(--hairline-strong)] bg-transparent text-[var(--yellow)] hover:bg-[var(--yellow-tint)]"
                          : "bg-[var(--yellow)] text-[var(--ink-inverse)] hover:opacity-90"
                      }`}
                    >
                      {isDispatchOpen ? "Close" : "Read"}
                    </button>
                  </div>

                  <div
                    id={`${post.slug}-body`}
                    data-open={isDispatchOpen}
                    className="pit-accordion-body"
                    aria-hidden={!isDispatchOpen}
                  >
                    <div className="pit-accordion-inner">
                      <div className="border-t border-[var(--hairline-subtle)] px-5 pb-7 pt-6">
                        <div
                          className="pit-prose"
                          dangerouslySetInnerHTML={{ __html: post.html }}
                        />
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <FloatingNavPill activeSection={activeSection} onJump={jumpToSection} />
      <ToastStack toasts={toasts} />
    </main>
  );
}

function renderInlineCode(text: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) =>
    part.startsWith("`") && part.endsWith("`") ? (
      <code
        key={idx}
        className="rounded border border-[var(--hairline-subtle)] bg-[var(--surface-deep)] px-1 py-0.5 font-mono text-[0.85em] text-[var(--yellow)]"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    )
  );
}

function fallbackCopy(text: string) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.left = "-9999px";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
  } finally {
    document.body.removeChild(ta);
  }
}
