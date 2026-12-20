"use client";

import { useEffect, useId, useRef, useState } from "react";

export function PillGlyph({ className = "w-7 h-7" }: { className?: string }) {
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
        fill="#FCFF48"
      />
      <path
        d="M16.7559 5.91741L5.91728 16.756C4.44633 18.227 4.44633 20.6119 5.91728 22.0828C7.38824 23.5538 9.77314 23.5538 11.2441 22.0828L22.0827 11.2442C23.5537 9.77326 23.5537 7.38836 22.0827 5.9174C20.6118 4.44645 18.2269 4.44645 16.7559 5.91741ZM4.29034 15.1291C1.92085 17.4986 1.92085 21.3403 4.29034 23.7098C6.65984 26.0793 10.5015 26.0793 12.871 23.7098L23.7097 12.8712C26.0792 10.5017 26.0791 6.65996 23.7097 4.29047C21.3402 1.92097 17.4985 1.92098 15.129 4.29047L4.29034 15.1291Z"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="#FCFF48"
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
          <stop stopColor="#FCFF40" stopOpacity="0.956863" />
          <stop offset="1" stopColor="#FCFF40" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function RingGlyph({ className = "w-[30px] h-[20px]" }: { className?: string }) {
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
        stroke="#FCFF40"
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
        <ellipse cx="15" cy="18.3335" rx="15" ry="10" fill={`url(#${gradId})`} />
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
          <stop stopColor="#FCFF40" stopOpacity="0" />
          <stop offset="1" stopColor="#FCFF40" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function BrandDock() {
  const brandRef = useRef<HTMLAnchorElement>(null);
  const leftWordRef = useRef<HTMLSpanElement>(null);
  const rightWordRef = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState(false);
  const [docked, setDocked] = useState(false);

  useEffect(() => {
    const gap = 11;
    const measure = () => {
      const el = brandRef.current;
      const l = leftWordRef.current;
      const r = rightWordRef.current;
      if (!el || !l || !r) return;
      el.style.setProperty("--shift-l", `${l.offsetWidth + gap}px`);
      el.style.setProperty("--shift-r", `-${r.offsetWidth + gap}px`);
    };

    const onScroll = () => {
      setDocked(window.scrollY > 60);
    };

    const prefersReduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    measure();
    onScroll();

    const timer = window.setTimeout(
      () => setReady(true),
      prefersReduce ? 0 : 120
    );

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <>
      <div
        className={`pit-hero-dock${docked ? " is-docked" : ""}`}
        aria-hidden={!docked}
      />
      <a
        ref={brandRef}
        href="#top"
        onClick={(e) => {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        className={`pit-brand pit-brand-intro pit-brand-stage${
          ready ? " is-ready" : ""
        }${docked ? " is-docked is-collapsed" : ""}`}
        aria-label="artyfartybob, the pit: back to top"
      >
        <PillGlyph className="h-[26px] w-[26px] shrink-0" />
        <span
          ref={leftWordRef}
          className="pit-brand-word"
          aria-hidden="true"
        >
          artyfartybob
        </span>
        <span className="pit-brand-bar" aria-hidden="true">
          |
        </span>
        <span
          ref={rightWordRef}
          className="pit-brand-word"
          aria-hidden="true"
        >
          the pit
        </span>
        <RingGlyph className="h-[19px] w-[29px] shrink-0" />
      </a>
    </>
  );
}

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function StaticBrandMark() {
  return (
    <a
      href={`${basePath}/`}
      className="pit-brand"
      aria-label="artyfartybob, the pit: home"
    >
      <PillGlyph className="h-[26px] w-[26px] shrink-0" />
      <span aria-hidden="true">artyfartybob</span>
      <span className="pit-brand-bar" aria-hidden="true">
        |
      </span>
      <span aria-hidden="true">the pit</span>
      <RingGlyph className="h-[19px] w-[29px] shrink-0" />
    </a>
  );
}
