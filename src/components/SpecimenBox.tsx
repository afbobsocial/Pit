"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "./Icons";

interface SpecimenBoxProps {
  label: string;
  actionLabel?: string;
  code: string;
  onCopy: (text: string, toastLabel: string) => void;
  toastLabel: string;
}

export function SpecimenBox({
  label,
  actionLabel = "Copy",
  code,
  onCopy,
  toastLabel,
}: SpecimenBoxProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopy(code, toastLabel);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--hairline-subtle)] bg-[var(--surface-well)]">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--hairline-subtle)] bg-[var(--surface-card)] px-3.5 py-2.5 sm:px-4">
        <span className="min-w-0 truncate text-[13px] font-medium text-[var(--ink-secondary)]">
          {label}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className={`pit-press inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
            copied
              ? "bg-[var(--vermilion-fill)] text-[var(--ink-inverse)]"
              : "bg-[var(--ink-primary)] text-[var(--ink-inverse)] hover:bg-[var(--vermilion-fill)]"
          }`}
        >
          {copied ? (
            <>
              <CheckIcon className="h-3.5 w-3.5" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <CopyIcon className="h-3.5 w-3.5" />
              <span>{actionLabel}</span>
            </>
          )}
        </button>
      </div>
      <pre className="m-0 overflow-x-auto p-4 font-mono text-[13px] leading-[1.68] text-[var(--ink-primary)] whitespace-pre-wrap break-words">
        <code>{code}</code>
      </pre>
    </div>
  );
}
