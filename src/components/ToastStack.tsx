"use client";

import { CheckIcon } from "./Icons";

export interface ToastMessage {
  id: number;
  label: string;
}

export function ToastStack({ toasts }: { toasts: ToastMessage[] }) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed left-1/2 top-[68px] z-50 flex w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 flex-col items-center gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pit-toast inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--hairline-solid)] bg-[var(--surface-raised)] px-4 py-2 font-mono text-[11px] text-[var(--yellow)]"
          style={{
            boxShadow: "0 12px 28px -8px rgba(0, 0, 0, 0.78)",
          }}
        >
          <CheckIcon className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{toast.label}</span>
        </div>
      ))}
    </div>
  );
}
