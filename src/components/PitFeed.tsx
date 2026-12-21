"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { dispatchPetReact } from "@/lib/petAudio";
import type {
  DispatchItem,
  PitData,
  PlaybookEffect,
  SnippetItem,
} from "@/lib/types";
import { FeedBrandLockup, PillAvatar } from "./BrandMark";
import { type DrawerPayload, FeedDrawer } from "./FeedDrawer";
import {
  ArticleIcon,
  ArrowUpIcon,
  BookmarkIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  ExpandIcon,
  HeartIcon,
  HomeIcon,
  PinIcon,
  PlaybookIcon,
  SearchIcon,
  ShuffleIcon,
  SparkIcon,
} from "./Icons";
import { PitPet } from "./PitPet";
import { ToastStack, type ToastMessage } from "./ToastStack";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

type FeedTab = "for-you" | "snippets" | "playbook" | "catch-ups" | "saved";

type FeedEntry =
  | {
      id: string;
      kind: "snippet";
      tag: string;
      code: string;
      title: string;
      hook: string;
      preview: string;
      hasExtraCode: boolean;
      copyText: string;
      searchHay: string;
      item: SnippetItem;
    }
  | {
      id: string;
      kind: "effect";
      tag: string;
      code: string;
      title: string;
      hook: string;
      preview: string;
      hasExtraCode: boolean;
      copyText: string;
      searchHay: string;
      item: PlaybookEffect;
    }
  | {
      id: string;
      kind: "dispatch";
      tag: string;
      code: string;
      title: string;
      hook: string;
      preview: string;
      hasExtraCode: boolean;
      copyText: string;
      searchHay: string;
      item: DispatchItem;
    };

const SAVED_KEY = "pit_saved_v1";
const LIKED_KEY = "pit_liked_v1";

function getLatestUpdatedDate(
  latestDispatchFormatted: string | undefined,
  playbookUpdated: string
): string {
  if (!latestDispatchFormatted) return playbookUpdated;
  const dTime = Date.parse(latestDispatchFormatted);
  const pTime = Date.parse(playbookUpdated);
  if (Number.isNaN(dTime)) return playbookUpdated;
  if (Number.isNaN(pTime)) return latestDispatchFormatted;
  return dTime >= pTime ? latestDispatchFormatted : playbookUpdated;
}

export function PitFeed({ data }: { data: PitData }) {
  const { snippets, playbook, dispatches, totalItems } = data;

  const [tab, setTab] = useState<FeedTab>("for-you");
  const [vibeFilter, setVibeFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [justLikedId, setJustLikedId] = useState<string | null>(null);
  const [drawerPayload, setDrawerPayload] = useState<DrawerPayload | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchRef = useRef<HTMLInputElement>(null);
  const lastShuffleIdRef = useRef<string | null>(null);
  const toastCounterRef = useRef(0);

  // Hydrate Saved / Liked from localStorage cleanly
  useEffect(() => {
    try {
      const s = window.localStorage.getItem(SAVED_KEY);
      if (s) setSavedIds(JSON.parse(s));
      const l = window.localStorage.getItem(LIKED_KEY);
      if (l) setLikedIds(JSON.parse(l));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const pushToast = useCallback((label: string) => {
    toastCounterRef.current += 1;
    const id = toastCounterRef.current;
    setToasts((prev) => [...prev.slice(-2), { id, label }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2400);
  }, []);

  const handleCopy = useCallback(
    (text: string, toastLabel: string, id?: string) => {
      const done = () => {
        pushToast(toastLabel);
        dispatchPetReact("copy");
        if (id) {
          setCopiedId(id);
          window.setTimeout(() => {
            setCopiedId((curr) => (curr === id ? null : curr));
          }, 1500);
        }
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(done)
          .catch(() => {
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

  const toggleSave = useCallback(
    (id: string) => {
      setSavedIds((prev) => {
        const exists = prev.includes(id);
        const next = exists ? prev.filter((x) => x !== id) : [id, ...prev];
        try {
          window.localStorage.setItem(SAVED_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        pushToast(exists ? "Removed from saved" : "Saved for later");
        return next;
      });
    },
    [pushToast]
  );

  const toggleLike = useCallback((id: string) => {
    setLikedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem(LIKED_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      if (!exists) {
        setJustLikedId(id);
        dispatchPetReact("like");
        window.setTimeout(() => {
          setJustLikedId((curr) => (curr === id ? null : curr));
        }, 320);
      }
      return next;
    });
  }, []);

  // Build unified interleaved social stream
  const allEntries = useMemo<FeedEntry[]>(() => {
    const snippetEntries: FeedEntry[] = snippets.pools.flatMap((pool) =>
      pool.items.map((item) => ({
        id: item.id,
        kind: "snippet" as const,
        tag: pool.name,
        code: item.code,
        title: item.title,
        hook: `Feels like ${item.feelsLike.charAt(0).toLowerCase()}${item.feelsLike.slice(1)}`,
        preview: item.prompt,
        hasExtraCode: Boolean(item.codeSnippet),
        copyText: item.prompt,
        searchHay: [
          item.code,
          item.title,
          item.feelsLike,
          pool.name,
          item.prompt,
          item.codeSnippet,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase(),
        item,
      }))
    );

    const effectEntries: FeedEntry[] = playbook.effects.map((effect) => ({
      id: effect.id,
      kind: "effect" as const,
      tag: effect.category,
      code: `#${effect.number}`,
      title: effect.title,
      hook: effect.looksLike,
      preview: effect.prompt,
      hasExtraCode: Boolean(effect.whenItGoesWrong),
      copyText: effect.prompt,
      searchHay: [
        effect.number,
        effect.title,
        effect.looksLike,
        effect.useItFor,
        effect.category,
        effect.prompt,
        effect.whenItGoesWrong,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
      item: effect,
    }));

    const dispatchEntries: FeedEntry[] = dispatches.map((post) => ({
      id: post.slug,
      kind: "dispatch" as const,
      tag: post.kind,
      code: post.formattedDate,
      title: post.title,
      hook: post.summary,
      preview: post.html.replace(/<[^>]+>/g, " "),
      hasExtraCode: false,
      copyText: `${post.title} — https://pit.artyfartybob.com/#${post.slug}`,
      searchHay: [
        post.title,
        post.kind,
        post.summary,
        post.formattedDate,
        post.html.replace(/<[^>]+>/g, " "),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
      item: post,
    }));

    // Interleave Snippets & Playbook drops with Dispatches spaced evenly across the feed
    const mixed: FeedEntry[] = [];
    const maxLen = Math.max(snippetEntries.length, effectEntries.length);
    let dispatchIdx = 0;
    for (let i = 0; i < maxLen; i++) {
      if (snippetEntries[i]) mixed.push(snippetEntries[i]);
      if (effectEntries[i]) mixed.push(effectEntries[i]);
      // Drop newest dispatch right after the first pair, then space remaining ones out
      if (dispatchIdx < dispatchEntries.length && (i === 0 || (i > 0 && i % 4 === 0))) {
        mixed.push(dispatchEntries[dispatchIdx]);
        dispatchIdx += 1;
      }
    }
    while (dispatchIdx < dispatchEntries.length) {
      mixed.push(dispatchEntries[dispatchIdx]);
      dispatchIdx += 1;
    }
    return mixed;
  }, [snippets.pools, playbook.effects, dispatches]);

  // Distinct vibe filters for the right sidebar
  const vibeOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of allEntries) {
      counts.set(entry.tag, (counts.get(entry.tag) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([label, count]) => ({
      label,
      count,
    }));
  }, [allEntries]);

  const filteredEntries = useMemo(() => {
    const terms = query
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    return allEntries.filter((entry) => {
      if (tab === "snippets" && entry.kind !== "snippet") return false;
      if (tab === "playbook" && entry.kind !== "effect") return false;
      if (tab === "catch-ups" && entry.kind !== "dispatch") return false;
      if (tab === "saved" && !savedIds.includes(entry.id)) return false;
      if (vibeFilter !== "all" && entry.tag !== vibeFilter) return false;
      if (terms.length > 0 && !terms.every((t) => entry.searchHay.includes(t))) {
        return false;
      }
      return true;
    });
  }, [allEntries, query, savedIds, tab, vibeFilter]);

  // Keyboard shortcut "/" focuses search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (drawerPayload) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      const inInput =
        tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (e.key === "/" && !inInput && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        if (window.innerWidth < 1280) {
          setShowMobileSearch(true);
          window.setTimeout(() => mobileSearchRef.current?.focus(), 40);
        } else {
          searchInputRef.current?.focus();
        }
      } else if (e.key === "Escape" && inInput && query) {
        setQuery("");
        (e.target as HTMLInputElement).blur();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerPayload, query]);

  // Hash deep-linking straight into the right drawer item
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      if (hash === "snippets") {
        setTab("snippets");
        return;
      }
      if (hash === "playbook") {
        setTab("playbook");
        return;
      }
      if (hash === "dispatches" || hash === "catch-ups") {
        setTab("catch-ups");
        return;
      }
      const matched = allEntries.find((entry) => entry.id === hash);
      if (matched) {
        openEntryDrawer(matched);
      }
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [allEntries]);

  const openEntryDrawer = (entry: FeedEntry) => {
    if (entry.kind === "snippet") {
      setDrawerPayload({ kind: "snippet", item: entry.item });
    } else if (entry.kind === "effect") {
      setDrawerPayload({ kind: "effect", item: entry.item });
    } else {
      setDrawerPayload({ kind: "dispatch", item: entry.item });
    }
  };

  const handleSurpriseMe = useCallback(() => {
    const pool = allEntries.filter((e) => e.kind !== "dispatch");
    if (pool.length === 0) return;
    const candidates =
      pool.length > 1
        ? pool.filter((e) => e.id !== lastShuffleIdRef.current)
        : pool;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    lastShuffleIdRef.current = pick.id;
    openEntryDrawer(pick);
    dispatchPetReact("shuffle");
  }, [allEntries]);

  const currentDrawerIndex = useMemo(() => {
    if (!drawerPayload) return -1;
    if (
      drawerPayload.kind !== "snippet" &&
      drawerPayload.kind !== "effect" &&
      drawerPayload.kind !== "dispatch"
    ) {
      return -1;
    }
    const targetId =
      drawerPayload.kind === "dispatch"
        ? drawerPayload.item.slug
        : drawerPayload.item.id;
    return filteredEntries.findIndex((e) => e.id === targetId);
  }, [drawerPayload, filteredEntries]);

  const drawerItemId =
    drawerPayload?.kind === "snippet" || drawerPayload?.kind === "effect"
      ? drawerPayload.item.id
      : drawerPayload?.kind === "dispatch"
      ? drawerPayload.item.slug
      : drawerPayload?.kind === "motion-rules"
      ? "base-motion-rules"
      : null;

  const navItems: {
    id: FeedTab;
    label: string;
    shortLabel: string;
    count: number;
    icon: (active: boolean) => React.ReactNode;
  }[] = [
    {
      id: "for-you",
      label: "For you",
      shortLabel: "For you",
      count: totalItems,
      icon: () => <HomeIcon className="h-[19px] w-[19px]" />,
    },
    {
      id: "snippets",
      label: "Snippets",
      shortLabel: "Snippets",
      count: snippets.totalCount,
      icon: () => <SparkIcon className="h-[19px] w-[19px]" />,
    },
    {
      id: "playbook",
      label: "Playbook",
      shortLabel: "Playbook",
      count: playbook.totalCount,
      icon: () => <PlaybookIcon className="h-[19px] w-[19px]" />,
    },
    {
      id: "catch-ups",
      label: "Catch-ups",
      shortLabel: "Catch-ups",
      count: dispatches.length,
      icon: () => <ArticleIcon className="h-[19px] w-[19px]" />,
    },
    {
      id: "saved",
      label: "Saved",
      shortLabel: "Saved",
      count: savedIds.length,
      icon: (active) => (
        <BookmarkIcon className="h-[19px] w-[19px]" filled={active} />
      ),
    },
  ];

  const selectTab = (next: FeedTab) => {
    setTab(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetFilters = () => {
    setQuery("");
    setVibeFilter("all");
    setTab("for-you");
  };

  const latestUpdatedDate = getLatestUpdatedDate(
    dispatches[0]?.formattedDate,
    playbook.updatedDate
  );

  const showPinnedRules =
    tab === "for-you" && vibeFilter === "all" && query.trim().length === 0;

  return (
    <div className="mx-auto grid min-h-[100dvh] w-full max-w-[1220px] grid-cols-1 lg:grid-cols-[256px_minmax(0,636px)] xl:grid-cols-[256px_minmax(0,636px)_300px] lg:justify-center">
      {/* ---------- Left Sticky Navigation (Desktop lg+) ---------- */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-[100dvh] lg:flex-col lg:justify-between lg:py-6 lg:pr-5 lg:pl-4">
        <div className="flex flex-col gap-6">
          <div>
            <FeedBrandLockup onClick={() => selectTab("for-you")} />
            <p className="mt-3 mb-0 max-w-[20ch] text-[14px] leading-[1.45] text-[var(--ink-secondary)]">
              Collecting AI repos, .mds and junk. Free to take.
            </p>
          </div>

          <nav aria-label="Feed navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`pit-press flex cursor-pointer items-center justify-between rounded-full px-3.5 py-2.5 text-left text-[15px] transition-colors ${
                    active
                      ? "bg-[var(--surface-card)] font-semibold text-[var(--ink-primary)]"
                      : "font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={
                        active
                          ? "text-[var(--vermilion-ink)]"
                          : "text-[var(--ink-muted)]"
                      }
                    >
                      {item.icon(active)}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.count > 0 && (
                    <span className="font-mono text-[12px] text-[var(--ink-muted)] tabular-nums">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleSurpriseMe}
            className="pit-press inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--vermilion-fill)] px-5 text-[14px] font-semibold text-[var(--ink-inverse)] hover:brightness-95"
          >
            <ShuffleIcon className="h-4 w-4" />
            <span>Surprise me</span>
          </button>
        </div>

        <div className="flex flex-col gap-2.5 px-3 text-[13px] text-[var(--ink-muted)]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <a
              href="https://artyfartybob.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--ink-secondary)] no-underline hover:text-[var(--vermilion-ink)]"
            >
              artyfartybob.com
            </a>
            <a
              href="https://misnomer.artyfartybob.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--ink-secondary)] no-underline hover:text-[var(--vermilion-ink)]"
            >
              misnomer
            </a>
            <a
              href={`${basePath}/feed.xml`}
              className="text-[var(--vermilion-ink)] no-underline hover:underline"
            >
              RSS
            </a>
          </div>
          <p className="m-0 text-[12px]">Updated {latestUpdatedDate}</p>
        </div>
      </aside>

      {/* ---------- Center Social Feed Stream ---------- */}
      <main
        id="feed"
        className="min-h-[100dvh] w-full border-[var(--hairline-subtle)] bg-[var(--paper)] pb-20 lg:border-x lg:pb-14"
      >
        {/* Mobile Header (< lg) */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[var(--hairline-subtle)] bg-[var(--surface-dock)] px-4 py-2.5 backdrop-blur-md lg:hidden">
          <FeedBrandLockup compact onClick={() => selectTab("for-you")} />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShowMobileSearch((v) => !v);
                window.setTimeout(() => mobileSearchRef.current?.focus(), 40);
              }}
              aria-label="Toggle search"
              aria-expanded={showMobileSearch}
              className="pit-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--hairline-subtle)] bg-[var(--surface-card)] text-[var(--ink-primary)]"
            >
              <SearchIcon className="h-4 w-4" />
            </button>
            <PitPet variant="mobile" />
          </div>
        </header>

        {/* Mobile collapsible search input */}
        {showMobileSearch && (
          <div className="border-b border-[var(--hairline-subtle)] bg-[var(--surface-card)] px-4 py-2.5 xl:hidden">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                ref={mobileSearchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search prompts, effects..."
                aria-label="Search feed"
                className="w-full rounded-full border border-[var(--hairline-subtle)] bg-[var(--paper)] py-2 pl-9 pr-14 text-[14px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--vermilion-ink)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[12px] font-medium text-[var(--vermilion-ink)]"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        )}

        {/* Sticky Feed Tabs */}
        <div
          role="tablist"
          aria-label="Feed streams"
          className="no-scrollbar sticky top-[57px] z-20 flex overflow-x-auto border-b border-[var(--hairline-subtle)] bg-[var(--surface-dock)] backdrop-blur-md lg:top-0"
        >
          {navItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => selectTab(item.id)}
                className={`relative shrink-0 flex-1 cursor-pointer whitespace-nowrap px-3 py-3.5 text-center text-[13.5px] transition-colors sm:px-4 sm:text-[14px] ${
                  active
                    ? "font-semibold text-[var(--ink-primary)]"
                    : "font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-hover)]/60 hover:text-[var(--ink-primary)]"
                }`}
              >
                <span>{item.shortLabel}</span>
                {active && (
                  <span
                    className="absolute bottom-0 left-1/2 h-[2.5px] w-10 -translate-x-1/2 rounded-full bg-[var(--vermilion)]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Filter Pill Strip (only shown when filtered) */}
        {(vibeFilter !== "all" || query.trim().length > 0) && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline-subtle)] bg-[var(--vermilion-tint)] px-4 py-2.5 text-[13px] sm:px-5">
            <span className="text-[var(--ink-primary)]">
              Showing{" "}
              <strong className="font-semibold tabular-nums">
                {filteredEntries.length}
              </strong>{" "}
              {filteredEntries.length === 1 ? "post" : "posts"}
              {vibeFilter !== "all" ? ` in ${vibeFilter}` : ""}
              {query.trim() ? ` matching “${query.trim()}”` : ""}
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex cursor-pointer items-center gap-1 font-medium text-[var(--vermilion-ink)] hover:underline"
            >
              <CloseIcon className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          </div>
        )}

        {/* Mobile/Tablet vibe pills strip (hidden on xl where right sidebar shows them) */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-[var(--hairline-subtle)] px-4 py-2.5 xl:hidden">
          <button
            type="button"
            onClick={() => setVibeFilter("all")}
            className={`pit-press shrink-0 cursor-pointer rounded-full border px-3 py-1 text-[12px] font-medium ${
              vibeFilter === "all"
                ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--ink-inverse)]"
                : "border-[var(--hairline-subtle)] bg-[var(--surface-card)] text-[var(--ink-secondary)]"
            }`}
          >
            All vibes
          </button>
          {vibeOptions.map((vibe) => (
            <button
              key={vibe.label}
              type="button"
              onClick={() =>
                setVibeFilter((curr) => (curr === vibe.label ? "all" : vibe.label))
              }
              className={`pit-press shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3 py-1 text-[12px] font-medium ${
                vibeFilter === vibe.label
                  ? "border-[var(--vermilion)] bg-[var(--vermilion-fill)] text-[var(--ink-inverse)]"
                  : "border-[var(--hairline-subtle)] bg-[var(--surface-card)] text-[var(--ink-secondary)]"
              }`}
            >
              {vibe.label}
            </button>
          ))}
        </div>

        {/* Tablet/Desktop (lg-only) inline pet bar when right sidebar is hidden */}
        <div className="hidden items-center justify-between gap-3 border-b border-[var(--hairline-subtle)] px-5 py-2.5 lg:flex xl:hidden">
          <span className="text-[13px] text-[var(--ink-muted)]">
            Search or meet the blob pet
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShowMobileSearch((v) => !v);
                window.setTimeout(() => mobileSearchRef.current?.focus(), 40);
              }}
              className="pit-press inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--hairline-subtle)] bg-[var(--surface-card)] px-3 text-[13px] font-medium text-[var(--ink-primary)]"
            >
              <SearchIcon className="h-3.5 w-3.5" />
              <span>Search</span>
            </button>
            <PitPet variant="mobile" />
          </div>
        </div>

        {/* ---------- Pinned Post: Base Motion Rules ---------- */}
        {showPinnedRules && (
          <article className="border-b border-[var(--hairline-subtle)] px-4 py-5 transition-colors hover:bg-[var(--surface-hover)]/45 sm:px-5">
            <div className="mb-2.5 flex items-center gap-1.5 pl-12 text-[12px] font-medium text-[var(--ink-muted)]">
              <PinIcon className="h-3.5 w-3.5 text-[var(--vermilion-ink)]" />
              <span>Pinned</span>
            </div>

            <div className="flex gap-3">
              <PillAvatar />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-1.5 text-[14px]">
                  <span className="font-semibold text-[var(--ink-primary)]">
                    artyfartybob
                  </span>
                  <span className="text-[var(--ink-muted)]">@thepit</span>
                  <span className="text-[var(--ink-muted)]">·</span>
                  <span className="text-[var(--ink-muted)]">Start here</span>
                </div>

                <h2
                  className="mt-1 mb-0 text-[18px] font-semibold leading-[1.3] tracking-[-0.015em] text-[var(--ink-primary)]"
                  style={{ fontFamily: "var(--font-space), sans-serif" }}
                >
                  Base motion rules
                </h2>
                <p className="mt-1 mb-0 text-[15px] leading-[1.52] text-[var(--ink-secondary)]">
                  Paste these once at the start of any AI project so every later
                  prompt uses consistent timing, easing, and reduced motion.
                </p>

                {/* Attachment card */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setDrawerPayload({ kind: "motion-rules" })}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setDrawerPayload({ kind: "motion-rules" });
                    }
                  }}
                  className="mt-3 cursor-pointer overflow-hidden rounded-xl border border-[var(--hairline-subtle)] bg-[var(--surface-card)] transition-colors hover:border-[var(--hairline-strong)]"
                >
                  <div className="flex items-center justify-between border-b border-[var(--hairline-subtle)] px-3.5 py-2 text-[12px] font-medium text-[var(--ink-muted)]">
                    <span>Prompt · Paste once per project</span>
                    <span>6 habits inside</span>
                  </div>
                  <div className="bg-[var(--surface-well)] px-3.5 py-3">
                    <pre className="m-0 overflow-hidden font-mono text-[12.5px] leading-[1.6] text-[var(--ink-primary)] whitespace-pre-wrap break-words line-clamp-3">
                      {playbook.baseMotionRules}
                    </pre>
                  </div>
                </div>

                {/* Action bar */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        playbook.baseMotionRules,
                        "Copied base motion rules",
                        "base-motion-rules"
                      )
                    }
                    className={`pit-press inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium ${
                      copiedId === "base-motion-rules"
                        ? "bg-[var(--vermilion-fill)] text-[var(--ink-inverse)]"
                        : "bg-[var(--ink-primary)] text-[var(--ink-inverse)] hover:bg-[var(--vermilion-fill)]"
                    }`}
                  >
                    {copiedId === "base-motion-rules" ? (
                      <>
                        <CheckIcon className="h-3.5 w-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <CopyIcon className="h-3.5 w-3.5" />
                        <span>Copy rules</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setDrawerPayload({ kind: "motion-rules" })}
                    className="pit-press inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
                  >
                    <ExpandIcon className="h-3.5 w-3.5" />
                    <span>Open</span>
                  </button>
                </div>
              </div>
            </div>
          </article>
        )}

        {/* ---------- Empty State ---------- */}
        {filteredEntries.length === 0 && (
          <div className="px-6 py-16 text-center">
            <h2
              className="m-0 text-[20px] font-semibold text-[var(--ink-primary)]"
              style={{ fontFamily: "var(--font-space), sans-serif" }}
            >
              {tab === "saved" ? "Nothing saved yet" : "No matching posts"}
            </h2>
            <p className="mx-auto mt-2 mb-5 max-w-[38ch] text-[15px] text-[var(--ink-secondary)]">
              {tab === "saved"
                ? "Tap the bookmark icon on any prompt or catch-up to keep it here."
                : "Try a shorter word like scroll, grain, cursor, or head."}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="pit-press cursor-pointer rounded-full bg-[var(--ink-primary)] px-5 py-2.5 text-[14px] font-medium text-[var(--ink-inverse)] hover:bg-[var(--vermilion-fill)]"
            >
              {tab === "saved" ? "Browse For you" : "Reset filters"}
            </button>
          </div>
        )}

        {/* ---------- Main Feed Stream Posts ---------- */}
        <div>
          {filteredEntries.map((entry) => {
            const isSaved = savedIds.includes(entry.id);
            const isLiked = likedIds.includes(entry.id);
            const isCopied = copiedId === entry.id;

            return (
              <article
                key={entry.id}
                id={entry.id}
                className="scroll-mt-28 border-b border-[var(--hairline-subtle)] px-4 py-5 transition-colors hover:bg-[var(--surface-hover)]/45 sm:px-5"
              >
                <div className="flex gap-3">
                  <PillAvatar />

                  <div className="min-w-0 flex-1">
                    {/* Social author header */}
                    <div className="flex flex-wrap items-baseline gap-x-1.5 text-[14px]">
                      <span className="font-semibold text-[var(--ink-primary)]">
                        artyfartybob
                      </span>
                      <span className="text-[var(--ink-muted)]">@thepit</span>
                      <span className="text-[var(--ink-muted)]">·</span>
                      <button
                        type="button"
                        onClick={() =>
                          setVibeFilter((curr) =>
                            curr === entry.tag ? "all" : entry.tag
                          )
                        }
                        className="cursor-pointer bg-transparent p-0 text-[14px] text-[var(--ink-muted)] hover:text-[var(--vermilion-ink)] hover:underline"
                      >
                        {entry.tag}
                      </button>
                    </div>

                    {/* Title + crisp 1-line hook */}
                    <h2
                      className="mt-1 mb-0 text-[18px] font-semibold leading-[1.3] tracking-[-0.015em] text-[var(--ink-primary)]"
                      style={{ fontFamily: "var(--font-space), sans-serif" }}
                    >
                      <button
                        type="button"
                        onClick={() => openEntryDrawer(entry)}
                        className="cursor-pointer bg-transparent p-0 text-left text-inherit hover:text-[var(--vermilion-ink)]"
                      >
                        {entry.title}
                      </button>
                    </h2>

                    <p className="mt-1 mb-0 text-[15px] leading-[1.52] text-[var(--ink-secondary)]">
                      {entry.hook}
                    </p>

                    {/* Embedded Attachment Card */}
                    {entry.kind === "dispatch" ? (
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => openEntryDrawer(entry)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            openEntryDrawer(entry);
                          }
                        }}
                        className="mt-3 cursor-pointer overflow-hidden rounded-xl border border-[var(--hairline-subtle)] bg-[var(--surface-card)] p-4 transition-colors hover:border-[var(--hairline-strong)]"
                      >
                        <p className="m-0 text-[13px] font-medium text-[var(--ink-muted)] tabular-nums">
                          {entry.item.formattedDate} · {entry.item.readingMinutes} min read
                        </p>
                        {entry.item.highlights.length > 0 && (
                          <ul className="mt-2.5 mb-0 flex list-disc flex-col gap-1.5 pl-4 text-[14px] leading-[1.48] text-[var(--ink-primary)]">
                            {entry.item.highlights.map((bullet) => (
                              <li key={bullet} className="marker:text-[var(--vermilion)]">
                                {bullet}
                              </li>
                            ))}
                          </ul>
                        )}
                        <p className="mt-3 mb-0 text-[13px] font-semibold text-[var(--vermilion-ink)]">
                          Read full post
                        </p>
                      </div>
                    ) : (
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => openEntryDrawer(entry)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            openEntryDrawer(entry);
                          }
                        }}
                        className="mt-3 cursor-pointer overflow-hidden rounded-xl border border-[var(--hairline-subtle)] bg-[var(--surface-card)] transition-colors hover:border-[var(--hairline-strong)]"
                      >
                        <div className="flex items-center justify-between gap-2 border-b border-[var(--hairline-subtle)] px-3.5 py-2 text-[12px] text-[var(--ink-muted)]">
                          <span className="font-medium text-[var(--ink-secondary)]">
                            {entry.kind === "snippet"
                              ? entry.hasExtraCode
                                ? "Prompt + CSS"
                                : "Prompt"
                              : "Motion prompt + fix"}
                          </span>
                          <span className="font-mono tabular-nums">{entry.code}</span>
                        </div>
                        <div className="bg-[var(--surface-well)] px-3.5 py-3">
                          <pre className="m-0 overflow-hidden font-mono text-[12.5px] leading-[1.6] text-[var(--ink-primary)] whitespace-pre-wrap break-words line-clamp-3">
                            {entry.preview}
                          </pre>
                        </div>
                      </div>
                    )}

                    {/* Social Action Bar */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              entry.copyText,
                              entry.kind === "dispatch"
                                ? "Copied dispatch link"
                                : `Copied: ${entry.title}`,
                              entry.id
                            )
                          }
                          className={`pit-press inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors ${
                            isCopied
                              ? "bg-[var(--vermilion-fill)] text-[var(--ink-inverse)]"
                              : "bg-[var(--ink-primary)] text-[var(--ink-inverse)] hover:bg-[var(--vermilion-fill)]"
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <CheckIcon className="h-3.5 w-3.5" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <CopyIcon className="h-3.5 w-3.5" />
                              <span>
                                {entry.kind === "dispatch" ? "Copy link" : "Copy"}
                              </span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEntryDrawer(entry)}
                          className="pit-press inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
                        >
                          <ExpandIcon className="h-3.5 w-3.5" />
                          <span>
                            {entry.kind === "dispatch" ? "Read" : "Open"}
                          </span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => toggleLike(entry.id)}
                          aria-pressed={isLiked}
                          aria-label={isLiked ? `Unlike ${entry.title}` : `Like ${entry.title}`}
                          className={`pit-press inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[13px] font-medium transition-colors ${
                            isLiked
                              ? "text-[var(--vermilion-ink)] hover:bg-[var(--vermilion-tint)]"
                              : "text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
                          }`}
                        >
                          <HeartIcon
                            className={`h-4 w-4 ${
                              justLikedId === entry.id ? "pit-pop" : ""
                            }`}
                            filled={isLiked}
                          />
                          {isLiked && <span className="tabular-nums">1</span>}
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleSave(entry.id)}
                          aria-pressed={isSaved}
                          aria-label={isSaved ? `Unsave ${entry.title}` : `Save ${entry.title}`}
                          className={`pit-press inline-flex h-8 cursor-pointer items-center justify-center rounded-full px-2.5 transition-colors ${
                            isSaved
                              ? "text-[var(--vermilion-ink)] hover:bg-[var(--vermilion-tint)]"
                              : "text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
                          }`}
                        >
                          <BookmarkIcon className="h-4 w-4" filled={isSaved} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Feed End Footer */}
        <footer className="px-5 py-10 text-center text-[13px] text-[var(--ink-muted)]">
          <p className="m-0">You’re all caught up. New finds land most Mondays.</p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setDrawerPayload({ kind: "studio-guide" })}
              className="cursor-pointer bg-transparent p-0 text-[13px] text-[var(--ink-secondary)] hover:text-[var(--vermilion-ink)] hover:underline"
            >
              How to work this way
            </button>
            <button
              type="button"
              onClick={() => setDrawerPayload({ kind: "changelog" })}
              className="cursor-pointer bg-transparent p-0 text-[13px] text-[var(--ink-secondary)] hover:text-[var(--vermilion-ink)] hover:underline"
            >
              Changelog & sources
            </button>
            <a
              href={`${basePath}/feed.xml`}
              className="text-[var(--vermilion-ink)] no-underline hover:underline"
            >
              RSS
            </a>
          </div>
        </footer>
      </main>

      {/* ---------- Right Sticky Sidebar (Desktop xl+) ---------- */}
      <aside className="hidden xl:sticky xl:top-0 xl:flex xl:h-[100dvh] xl:flex-col xl:gap-5 xl:overflow-y-auto xl:py-6 xl:pl-6 xl:pr-4">
        {/* Search */}
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            ref={searchInputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search prompts..."
            aria-label="Search prompts, effects, and catch-ups"
            className={`w-full rounded-full border border-[var(--hairline-subtle)] bg-[var(--surface-card)] py-2.5 pl-10 text-[14px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors hover:border-[var(--hairline-strong)] focus:border-[var(--vermilion-ink)] focus:outline-none ${
              query ? "pr-14" : "pr-10"
            }`}
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-[12px] font-medium text-[var(--vermilion-ink)]"
            >
              Clear
            </button>
          ) : (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 rounded border border-[var(--hairline-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-muted)]"
            >
              /
            </span>
          )}
        </div>

        {/* Interactive Vermilion 3D Blob Pet Habitat */}
        <PitPet variant="sidebar" />

        {/* Filter by vibe */}
        <div className="rounded-2xl border border-[var(--hairline-subtle)] bg-[var(--surface-card)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2
              className="m-0 text-[15px] font-semibold text-[var(--ink-primary)]"
              style={{ fontFamily: "var(--font-space), sans-serif" }}
            >
              Filter by vibe
            </h2>
            {vibeFilter !== "all" && (
              <button
                type="button"
                onClick={() => setVibeFilter("all")}
                className="cursor-pointer bg-transparent p-0 text-[12px] font-medium text-[var(--vermilion-ink)] hover:underline"
              >
                Reset
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {vibeOptions.map((vibe) => {
              const active = vibeFilter === vibe.label;
              return (
                <button
                  key={vibe.label}
                  type="button"
                  onClick={() =>
                    setVibeFilter((curr) => (curr === vibe.label ? "all" : vibe.label))
                  }
                  className={`pit-press cursor-pointer rounded-full border px-2.5 py-1 text-[12.5px] font-medium transition-colors ${
                    active
                      ? "border-[var(--vermilion)] bg-[var(--vermilion-fill)] text-[var(--ink-inverse)]"
                      : "border-[var(--hairline-subtle)] bg-[var(--paper)] text-[var(--ink-secondary)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {vibe.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick references */}
        <div className="flex flex-col gap-1.5 px-2 text-[13px]">
          <button
            type="button"
            onClick={() => setDrawerPayload({ kind: "studio-guide" })}
            className="cursor-pointer bg-transparent py-1 text-left font-medium text-[var(--ink-secondary)] hover:text-[var(--vermilion-ink)]"
          >
            How to work this way
          </button>
          <button
            type="button"
            onClick={() => setDrawerPayload({ kind: "changelog" })}
            className="cursor-pointer bg-transparent py-1 text-left font-medium text-[var(--ink-secondary)] hover:text-[var(--vermilion-ink)]"
          >
            Changelog and sources ({playbook.sources.length})
          </button>
        </div>
      </aside>

      {/* ---------- Mobile Bottom Navigation Bar (< lg) ---------- */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-30 grid h-14 grid-cols-4 border-t border-[var(--hairline-subtle)] bg-[var(--surface-dock)] backdrop-blur-md lg:hidden"
      >
        <button
          type="button"
          onClick={() => selectTab("for-you")}
          className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            tab === "for-you"
              ? "text-[var(--vermilion-ink)]"
              : "text-[var(--ink-muted)]"
          }`}
        >
          <HomeIcon className="h-[18px] w-[18px]" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={handleSurpriseMe}
          className="flex cursor-pointer flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[var(--ink-muted)] hover:text-[var(--vermilion-ink)]"
        >
          <ShuffleIcon className="h-[18px] w-[18px]" />
          <span>Surprise</span>
        </button>

        <button
          type="button"
          onClick={() => selectTab("saved")}
          className={`relative flex cursor-pointer flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            tab === "saved"
              ? "text-[var(--vermilion-ink)]"
              : "text-[var(--ink-muted)]"
          }`}
        >
          <BookmarkIcon className="h-[18px] w-[18px]" filled={tab === "saved"} />
          <span>Saved{savedIds.length > 0 ? ` (${savedIds.length})` : ""}</span>
        </button>

        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex cursor-pointer flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[var(--ink-muted)]"
        >
          <ArrowUpIcon className="h-[18px] w-[18px]" />
          <span>Top</span>
        </button>
      </nav>

      {/* ---------- Slide-Over Dossier & Reader Drawer ---------- */}
      <FeedDrawer
        payload={drawerPayload}
        snippets={snippets}
        playbook={playbook}
        isSaved={drawerItemId ? savedIds.includes(drawerItemId) : false}
        isCopied={drawerItemId ? copiedId === drawerItemId : false}
        hasPrev={currentDrawerIndex > 0}
        hasNext={
          currentDrawerIndex >= 0 &&
          currentDrawerIndex < filteredEntries.length - 1
        }
        onClose={() => setDrawerPayload(null)}
        onPrev={() => {
          if (currentDrawerIndex > 0) {
            openEntryDrawer(filteredEntries[currentDrawerIndex - 1]);
          }
        }}
        onNext={() => {
          if (
            currentDrawerIndex >= 0 &&
            currentDrawerIndex < filteredEntries.length - 1
          ) {
            openEntryDrawer(filteredEntries[currentDrawerIndex + 1]);
          }
        }}
        onCopy={handleCopy}
        onToggleSave={toggleSave}
      />

      <ToastStack toasts={toasts} />
    </div>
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
