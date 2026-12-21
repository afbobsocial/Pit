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
      className="pointer-events-none fixed bottom-[72px] left-1/2 z-[80] flex w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 flex-col items-center gap-2 lg:bottom-6"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pit-toast inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--ink-primary)] bg-[var(--ink-primary)] px-4 py-2 text-[13px] font-medium text-[var(--ink-inverse)]"
          style={{
            boxShadow: "0 12px 28px -8px rgba(17, 17, 19, 0.28)",
          }}
        >
          <CheckIcon className="h-3.5 w-3.5 shrink-0 text-[#ff6f3c]" />
          <span className="truncate">{toast.label}</span>
        </div>
      ))}
    </div>
  );
}
