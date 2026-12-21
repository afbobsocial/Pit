"use client";

import { useId } from "react";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function PillGlyph({ className = "w-6 h-6" }: { className?: string }) {
  const gradId = useId();
  return (
    <svg
      className={`pit-brand-pill ${className}`}
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M4.29034 23.7098C1.92085 21.3403 1.92085 17.4986 4.29034 15.1291L7.75254 11.6669C10.122 9.2974 13.9637 9.2974 16.3332 11.6669V11.6669C18.7027 14.0364 18.7027 17.8781 16.3332 20.2476L12.871 23.7098C10.5015 26.0793 6.65984 26.0793 4.29034 23.7098V23.7098Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M9.37948 13.2938L5.91728 16.756C4.44633 18.227 4.44633 20.6119 5.91728 22.0828C7.38824 23.5538 9.77314 23.5538 11.2441 22.0828L14.7063 18.6206C16.1772 17.1497 16.1772 14.7648 14.7063 13.2938C13.2353 11.8229 10.8504 11.8229 9.37948 13.2938ZM4.29034 15.1291C1.92085 17.4986 1.92085 21.3403 4.29034 23.7098C6.65984 26.0793 10.5015 26.0793 12.871 23.7098L16.3332 20.2476C18.7027 17.8781 18.7027 14.0364 16.3332 11.6669C13.9637 9.2974 10.122 9.2974 7.75254 11.6669L4.29034 15.1291Z"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="#111113"
      />
      <path
        d="M16.7559 5.91741L5.91728 16.756C4.44633 18.227 4.44633 20.6119 5.91728 22.0828C7.38824 23.5538 9.77314 23.5538 11.2441 22.0828L22.0827 11.2442C23.5537 9.77326 23.5537 7.38836 22.0827 5.9174C20.6118 4.44645 18.2269 4.44645 16.7559 5.91741ZM4.29034 15.1291C1.92085 17.4986 1.92085 21.3403 4.29034 23.7098C6.65984 26.0793 10.5015 26.0793 12.871 23.7098L23.7097 12.8712C26.0792 10.5017 26.0791 6.65996 23.7097 4.29047C21.3402 1.92097 17.4985 1.92098 15.129 4.29047L4.29034 15.1291Z"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="#111113"
      />
      <defs>
        <linearGradient
          id={gradId}
          x1="4.69755"
          y1="22.9127"
          x2="15.2111"
          y2="12.3991"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#E84200" stopOpacity="0.95" />
          <stop offset="1" stopColor="#E84200" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function RingGlyph({
  className = "w-[26px] h-[17px]",
}: {
  className?: string;
}) {
  const strokeMaskId = useId();
  const alphaMaskId = useId();
  const gradId = useId();
  return (
    <svg
      className={`pit-brand-ring ${className}`}
      width="30"
      height="20"
      viewBox="0 0 30 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <mask id={strokeMaskId} fill="white">
        <path d="M30 10C30 15.5228 23.2843 20 15 20C6.71573 20 0 15.5228 0 10C0 4.47715 6.71573 0 15 0C23.2843 0 30 4.47715 30 10Z" />
      </mask>
      <ellipse
        cx="15"
        cy="10"
        rx="15"
        ry="10"
        strokeWidth="6"
        stroke="#111113"
        mask={`url(#${strokeMaskId})`}
      />
      <mask
        id={alphaMaskId}
        style={{ maskType: "alpha" }}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="30"
        height="20"
      >
        <ellipse cx="15" cy="10" rx="15" ry="10" fill="#D9D9D9" />
      </mask>
      <g mask={`url(#${alphaMaskId})`}>
        <ellipse
          cx="15"
          cy="18.3335"
          rx="15"
          ry="10"
          fill={`url(#${gradId})`}
        />
      </g>
      <defs>
        <linearGradient
          id={gradId}
          x1="15"
          y1="8.3335"
          x2="15"
          y2="28.3335"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#E84200" stopOpacity="0" />
          <stop offset="1" stopColor="#E84200" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function FeedBrandLockup({
  compact = false,
  onClick,
}: {
  compact?: boolean;
  onClick?: () => void;
}) {
  return (
    <a
      href={`${basePath}/`}
      onClick={(e) => {
        if (onClick) {
          e.preventDefault();
          onClick();
        }
      }}
      className="pit-brand"
      aria-label="artyfartybob, the pit: home"
    >
      <PillGlyph className={compact ? "h-[22px] w-[22px]" : "h-[24px] w-[24px]"} />
      {!compact && <span aria-hidden="true">artyfartybob</span>}
      {!compact && (
        <span className="pit-brand-bar" aria-hidden="true">
          |
        </span>
      )}
      <span aria-hidden="true">the pit</span>
      {!compact && <RingGlyph className="h-[16px] w-[24px] shrink-0" />}
    </a>
  );
}

export function PillAvatar() {
  return (
    <div
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--hairline-subtle)] bg-[var(--surface-card)]"
      aria-hidden="true"
    >
      <PillGlyph className="h-[20px] w-[20px]" />
    </div>
  );
}

export function StaticBrandMark() {
  return <FeedBrandLockup />;
}
