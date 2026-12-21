interface IconProps {
  className?: string;
}

interface ToggleIconProps extends IconProps {
  filled?: boolean;
}

export function ArrowDownIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 2.5v10.5M3.75 8.75 8 13l4.25-4.25" />
    </svg>
  );
}

export function ArrowUpIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 13.5V3M3.75 7.25 8 3l4.25 4.25" />
    </svg>
  );
}

export function PlusIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M8 3.25v9.5M3.25 8h9.5" />
    </svg>
  );
}

export function MinusIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M3.25 8h9.5" />
    </svg>
  );
}

export function CopyIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
      <path d="M10.5 5.5V3.75A1.25 1.25 0 0 0 9.25 2.5h-5.5A1.25 1.25 0 0 0 2.5 3.75v5.5a1.25 1.25 0 0 0 1.25 1.25H5.5" />
    </svg>
  );
}

export function CheckIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3 8.5 3.25 3.25L13 4.75" />
    </svg>
  );
}

export function SearchIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <circle cx="7.25" cy="7.25" r="4.5" />
      <path d="m10.75 10.75 3 3" />
    </svg>
  );
}

export function CloseIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  );
}

export function ExternalArrowIcon({ className = "w-3.5 h-3.5" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5.5 3.5h7v7M12.5 3.5 4 12" />
    </svg>
  );
}

export function ShuffleIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 2.75h2.25V5M11 13.25h2.25V11" />
      <path d="M2.75 4.75h2.1c1.1 0 1.9.55 2.65 1.5l1.9 2.5c.75.95 1.55 1.5 2.65 1.5h1.2" />
      <path d="M13.25 4.75h-1.2c-1.1 0-1.9.55-2.65 1.5l-.4.53M6.9 9.72l-.4.53c-.75.95-1.55 1.5-2.65 1.5H2.75" />
    </svg>
  );
}

export function SoundOnIcon({ className = "w-3.5 h-3.5" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6.25h2.25L8.5 3.5v9L5.25 9.75H3z" />
      <path d="M11 5.75a3.2 3.2 0 0 1 0 4.5M12.75 4a5.6 5.6 0 0 1 0 8" />
    </svg>
  );
}

export function SoundOffIcon({ className = "w-3.5 h-3.5" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6.25h2.25L8.5 3.5v9L5.25 9.75H3z" />
      <path d="m11 6 3 4m0-4-3 4" />
    </svg>
  );
}

export function HomeIcon({ className = "w-[18px] h-[18px]" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 9.2 10 3.5l7 5.7V16a1.5 1.5 0 0 1-1.5 1.5H4.5A1.5 1.5 0 0 1 3 16V9.2Z" />
      <path d="M7.75 17.5V12h4.5v5.5" />
    </svg>
  );
}

export function SparkIcon({ className = "w-[18px] h-[18px]" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 2.75 11.9 7.9 17.25 10l-5.35 2.1L10 17.25 8.1 12.1 2.75 10 8.1 7.9Z" />
    </svg>
  );
}

export function PlaybookIcon({ className = "w-[18px] h-[18px]" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="3" width="13" height="14" rx="2" />
      <path d="M7 7.25h6M7 10.5h6M7 13.75h3.5" />
    </svg>
  );
}

export function ArticleIcon({ className = "w-[18px] h-[18px]" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 4.5h10v11a1.5 1.5 0 0 0 1.5 1.5h-10A1.5 1.5 0 0 1 3.5 15.5V4.5Z" />
      <path d="M13.5 8h3v7.5A1.5 1.5 0 0 1 15 17" />
      <path d="M6.5 8h4M6.5 11h4M6.5 14h2.5" />
    </svg>
  );
}

export function BookmarkIcon({ className = "w-4 h-4", filled = false }: ToggleIconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.75 2.75h8.5v10.5L8 10.5l-4.25 2.75V2.75Z" />
    </svg>
  );
}

export function HeartIcon({ className = "w-4 h-4", filled = false }: ToggleIconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 13.1S2.5 9.8 2.5 5.95A2.95 2.95 0 0 1 8 4.4a2.95 2.95 0 0 1 5.5 1.55C13.5 9.8 8 13.1 8 13.1Z" />
    </svg>
  );
}

export function PinIcon({ className = "w-3.5 h-3.5" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5.5 2.75h5l-.75 4 2.25 2.25H4L6.25 6.75l-.75-4Z" />
      <path d="M8 9v4.25" />
    </svg>
  );
}

export function ChevronLeftIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 3.25 5.25 8 10 12.75" />
    </svg>
  );
}

export function ChevronRightIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3.25 10.75 8 6 12.75" />
    </svg>
  );
}

export function ExpandIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.5 2.75h3.75V6.5M6.5 13.25H2.75V9.5M13.25 2.75 9 7M2.75 13.25 7 9" />
    </svg>
  );
}
