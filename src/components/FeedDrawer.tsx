"use client";

import { useEffect } from "react";
import type {
  DispatchItem,
  PlaybookData,
  PlaybookEffect,
  SnippetItem,
  SnippetsData,
} from "@/lib/types";
import { PillAvatar } from "./BrandMark";
import {
  BookmarkIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  CopyIcon,
  ExternalArrowIcon,
} from "./Icons";
import { SpecimenBox } from "./SpecimenBox";

export type DrawerPayload =
  | { kind: "snippet"; item: SnippetItem }
  | { kind: "effect"; item: PlaybookEffect }
  | { kind: "dispatch"; item: DispatchItem }
  | { kind: "motion-rules" }
  | { kind: "studio-guide" }
  | { kind: "changelog" };

interface FeedDrawerProps {
  payload: DrawerPayload | null;
  snippets: SnippetsData;
  playbook: PlaybookData;
  isSaved: boolean;
  isCopied: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onCopy: (text: string, toastLabel: string, id?: string) => void;
  onToggleSave: (id: string) => void;
}

function renderInlineCode(text: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) =>
    part.startsWith("`") && part.endsWith("`") ? (
      <code
        key={idx}
        className="rounded border border-[var(--hairline-subtle)] bg-[var(--surface-well)] px-1 py-0.5 font-mono text-[0.85em] text-[var(--vermilion-ink)]"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    )
  );
}

export function FeedDrawer({
  payload,
  snippets,
  playbook,
  isSaved,
  isCopied,
  hasPrev,
  hasNext,
  onClose,
  onPrev,
  onNext,
  onCopy,
  onToggleSave,
}: FeedDrawerProps) {
  useEffect(() => {
    if (!payload) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft" && hasPrev) onPrev();
      else if (e.key === "ArrowRight" && hasNext) onNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [payload, onClose, hasPrev, hasNext, onPrev, onNext]);

  if (!payload) return null;

  const itemId =
    payload.kind === "snippet"
      ? payload.item.id
      : payload.kind === "effect"
      ? payload.item.id
      : payload.kind === "dispatch"
      ? payload.item.slug
      : payload.kind === "motion-rules"
      ? "base-motion-rules"
      : null;

  const copyPayload =
    payload.kind === "snippet"
      ? { text: payload.item.prompt, label: `Copied: ${payload.item.title}` }
      : payload.kind === "effect"
      ? { text: payload.item.prompt, label: `Copied: ${payload.item.title}` }
      : payload.kind === "motion-rules"
      ? { text: playbook.baseMotionRules, label: "Copied base motion rules" }
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Post details"
      className="fixed inset-0 z-[70] flex items-end justify-end md:items-stretch"
    >
      <div
        className="pit-drawer-backdrop fixed inset-0 bg-[#111113]/30 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="pit-drawer-panel relative z-10 flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border-t border-[var(--hairline-subtle)] bg-[var(--surface-card)] md:h-full md:max-h-none md:max-w-[660px] md:rounded-none md:border-l md:border-t-0">
        {/* Sticky Drawer Toolbar */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--hairline-subtle)] bg-[var(--surface-card)] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-1.5">
            {(hasPrev || hasNext) && (
              <>
                <button
                  type="button"
                  onClick={onPrev}
                  disabled={!hasPrev}
                  aria-label="Previous post"
                  className="pit-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--hairline-subtle)] text-[var(--ink-primary)] hover:bg-[var(--surface-well)] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronLeftIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  disabled={!hasNext}
                  aria-label="Next post"
                  className="pit-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--hairline-subtle)] text-[var(--ink-primary)] hover:bg-[var(--surface-well)] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronRightIcon className="h-4 w-4" />
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {itemId && copyPayload && (
              <button
                type="button"
                onClick={() => onCopy(copyPayload.text, copyPayload.label, itemId)}
                className={`pit-press inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-4 text-[13px] font-medium ${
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
                    <span>Copy prompt</span>
                  </>
                )}
              </button>
            )}

            {itemId && payload.kind !== "motion-rules" && (
              <button
                type="button"
                onClick={() => onToggleSave(itemId)}
                aria-pressed={isSaved}
                aria-label={isSaved ? "Remove from saved" : "Save post"}
                className={`pit-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                  isSaved
                    ? "border-[var(--vermilion)] bg-[var(--vermilion-tint)] text-[var(--vermilion-ink)]"
                    : "border-[var(--hairline-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--surface-well)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <BookmarkIcon className="h-4 w-4" filled={isSaved} />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close panel"
              className="pit-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--hairline-subtle)] text-[var(--ink-primary)] hover:bg-[var(--surface-well)]"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {payload.kind === "snippet" && (
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <PillAvatar />
                <div className="min-w-0 text-[14px]">
                  <span className="font-semibold text-[var(--ink-primary)]">
                    artyfartybob
                  </span>
                  <span className="ml-1.5 text-[var(--ink-muted)]">
                    @thepit · {payload.item.poolName}
                  </span>
                </div>
              </div>

              <div>
                <h2
                  className="m-0 text-[var(--ink-primary)]"
                  style={{
                    fontFamily: "var(--font-space), sans-serif",
                    fontSize: "clamp(1.4rem, 3vw, 1.85rem)",
                    fontWeight: 600,
                    lineHeight: 1.18,
                    letterSpacing: "-0.025em",
                  }}
                >
                  {payload.item.title}
                </h2>
                <p className="mt-2 mb-0 text-[1rem] leading-[1.6] text-[var(--ink-secondary)]">
                  Feels like: {payload.item.feelsLike}
                </p>
              </div>

              <SpecimenBox
                label={`Prompt · ${payload.item.code}`}
                actionLabel="Copy prompt"
                code={payload.item.prompt}
                onCopy={(txt, lbl) => onCopy(txt, lbl, payload.item.id)}
                toastLabel={`Copied: ${payload.item.title}`}
              />

              {payload.item.codeSnippet && (
                <SpecimenBox
                  label={`${(payload.item.codeLang || "code").toUpperCase()} drop-in snippet`}
                  actionLabel={`Copy ${(payload.item.codeLang || "code").toUpperCase()}`}
                  code={payload.item.codeSnippet}
                  onCopy={(txt, lbl) => onCopy(txt, lbl, payload.item.id)}
                  toastLabel={`Copied ${(payload.item.codeLang || "code").toUpperCase()}: ${payload.item.title}`}
                />
              )}
            </div>
          )}

          {payload.kind === "effect" && (
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <PillAvatar />
                <div className="min-w-0 text-[14px]">
                  <span className="font-semibold text-[var(--ink-primary)]">
                    artyfartybob
                  </span>
                  <span className="ml-1.5 text-[var(--ink-muted)]">
                    @thepit · {payload.item.category}
                  </span>
                </div>
              </div>

              <div>
                <h2
                  className="m-0 text-[var(--ink-primary)]"
                  style={{
                    fontFamily: "var(--font-space), sans-serif",
                    fontSize: "clamp(1.4rem, 3vw, 1.85rem)",
                    fontWeight: 600,
                    lineHeight: 1.18,
                    letterSpacing: "-0.025em",
                  }}
                >
                  {payload.item.title}
                </h2>
                <div className="mt-4 grid gap-4 rounded-xl border border-[var(--hairline-subtle)] bg-[var(--paper)] p-4 sm:grid-cols-2">
                  <div>
                    <p className="m-0 text-[12px] font-semibold text-[var(--ink-muted)]">
                      Looks like
                    </p>
                    <p className="mt-1 mb-0 text-[14px] leading-[1.55] text-[var(--ink-primary)]">
                      {payload.item.looksLike}
                    </p>
                  </div>
                  <div>
                    <p className="m-0 text-[12px] font-semibold text-[var(--ink-muted)]">
                      Use it for
                    </p>
                    <p className="mt-1 mb-0 text-[14px] leading-[1.55] text-[var(--ink-primary)]">
                      {payload.item.useItFor}
                    </p>
                  </div>
                </div>
              </div>

              <SpecimenBox
                label={`Prompt · Effect #${payload.item.number}`}
                actionLabel="Copy prompt"
                code={payload.item.prompt}
                onCopy={(txt, lbl) => onCopy(txt, lbl, payload.item.id)}
                toastLabel={`Copied: ${payload.item.title}`}
              />

              {payload.item.whenItGoesWrong && (
                <div className="flex flex-col gap-3 rounded-xl border border-[var(--vermilion)]/30 bg-[var(--vermilion-tint)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-[var(--vermilion-ink)]">
                      When it goes wrong
                    </span>
                    {payload.item.followUpPrompt && (
                      <button
                        type="button"
                        onClick={() =>
                          onCopy(
                            payload.item.followUpPrompt!,
                            `Copied follow-up: ${payload.item.title}`
                          )
                        }
                        className="pit-press inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--vermilion)]/40 bg-[var(--surface-card)] px-3 py-1 text-[12px] font-medium text-[var(--vermilion-ink)] hover:bg-[var(--vermilion-fill)] hover:text-[var(--ink-inverse)]"
                      >
                        <CopyIcon className="h-3 w-3" />
                        <span>Copy reply</span>
                      </button>
                    )}
                  </div>
                  <p className="m-0 text-[14px] leading-[1.58] text-[var(--ink-primary)]">
                    {payload.item.whenItGoesWrong}
                  </p>
                </div>
              )}
            </div>
          )}

          {payload.kind === "dispatch" && (
            <article className="flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <PillAvatar />
                <div className="min-w-0 text-[14px]">
                  <span className="font-semibold text-[var(--ink-primary)]">
                    artyfartybob
                  </span>
                  <span className="ml-1.5 text-[var(--ink-muted)]">
                    @thepit · {payload.item.formattedDate}
                  </span>
                </div>
              </div>

              <div>
                <h2
                  className="m-0 text-[var(--ink-primary)]"
                  style={{
                    fontFamily: "var(--font-space), sans-serif",
                    fontSize: "clamp(1.5rem, 3vw, 2rem)",
                    fontWeight: 600,
                    lineHeight: 1.15,
                    letterSpacing: "-0.025em",
                    textWrap: "balance",
                  }}
                >
                  {payload.item.title}
                </h2>
                <p className="mt-2 mb-0 text-[14px] text-[var(--ink-muted)] tabular-nums">
                  {payload.item.kind} · {payload.item.readingMinutes} min read
                </p>
                {payload.item.summary && (
                  <p className="mt-3 mb-0 text-[1.05rem] leading-[1.55] text-[var(--ink-secondary)]">
                    {payload.item.summary}
                  </p>
                )}
              </div>

              <div
                className="pit-prose border-t border-[var(--hairline-subtle)] pt-6"
                dangerouslySetInnerHTML={{ __html: payload.item.html }}
              />
            </article>
          )}

          {payload.kind === "motion-rules" && (
            <div className="flex flex-col gap-6">
              <div>
                <h2
                  className="m-0 text-[var(--ink-primary)]"
                  style={{
                    fontFamily: "var(--font-space), sans-serif",
                    fontSize: "clamp(1.4rem, 3vw, 1.85rem)",
                    fontWeight: 600,
                    letterSpacing: "-0.025em",
                  }}
                >
                  Base motion rules
                </h2>
                <p className="mt-2 mb-0 text-[15px] leading-[1.58] text-[var(--ink-secondary)]">
                  Paste once at the start of any project so every later prompt inherits
                  consistent timing, easing, and reduced-motion fallbacks.
                </p>
              </div>

              <SpecimenBox
                label="Paste once per project"
                actionLabel="Copy rules"
                code={playbook.baseMotionRules}
                onCopy={(txt, lbl) => onCopy(txt, lbl, "base-motion-rules")}
                toastLabel="Copied base motion rules"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                {playbook.habits.map((habit) => (
                  <div
                    key={habit.title}
                    className="rounded-xl border border-[var(--hairline-subtle)] bg-[var(--paper)] p-4"
                  >
                    <p className="m-0 text-[14px] font-semibold text-[var(--ink-primary)]">
                      {habit.title}
                    </p>
                    <p className="mt-1.5 mb-0 text-[13.5px] leading-[1.55] text-[var(--ink-secondary)]">
                      {renderInlineCode(habit.body)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {payload.kind === "studio-guide" && (
            <div className="flex flex-col gap-5">
              <div>
                <h2
                  className="m-0 text-[var(--ink-primary)]"
                  style={{
                    fontFamily: "var(--font-space), sans-serif",
                    fontSize: "clamp(1.4rem, 3vw, 1.85rem)",
                    fontWeight: 600,
                    letterSpacing: "-0.025em",
                  }}
                >
                  How to work this way
                </h2>
                <p className="mt-2 mb-0 text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
                  {snippets.intro}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {snippets.principles.map((p) => (
                  <div
                    key={p.number}
                    className="rounded-xl border border-[var(--hairline-subtle)] bg-[var(--paper)] p-4"
                  >
                    <p className="m-0 text-[14px] font-semibold text-[var(--ink-primary)]">
                      {p.title}
                    </p>
                    <p className="mt-1.5 mb-0 text-[13.5px] leading-[1.55] text-[var(--ink-secondary)]">
                      {p.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {payload.kind === "changelog" && (
            <div className="flex flex-col gap-6">
              <div>
                <h2
                  className="m-0 text-[var(--ink-primary)]"
                  style={{
                    fontFamily: "var(--font-space), sans-serif",
                    fontSize: "clamp(1.4rem, 3vw, 1.85rem)",
                    fontWeight: 600,
                    letterSpacing: "-0.025em",
                  }}
                >
                  Changelog and sources
                </h2>
                <p className="mt-2 mb-0 text-[15px] text-[var(--ink-secondary)]">
                  Updated {playbook.updatedDate}. Everything here is free to copy.
                </p>
              </div>

              {playbook.changelogRows.length > 0 && (
                <div className="pit-table-wrap !my-0">
                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Added</th>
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

              <div>
                <p className="m-0 mb-3 text-[13px] font-semibold text-[var(--ink-primary)]">
                  Reference sources
                </p>
                <ul className="m-0 grid list-none gap-2.5 p-0">
                  {playbook.sources.map((src) => (
                    <li key={src.url} className="text-[14px]">
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-baseline gap-1.5 text-[var(--vermilion-ink)] hover:underline"
                      >
                        <span>{src.label}</span>
                        <ExternalArrowIcon className="h-3 w-3 shrink-0" />
                      </a>
                      {src.note && (
                        <span className="ml-1.5 text-[13px] text-[var(--ink-muted)]">
                          ({src.note})
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
