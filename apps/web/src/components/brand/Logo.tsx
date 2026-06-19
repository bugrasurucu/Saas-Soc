import { cn } from "@/lib/utils";

type LogoMarkProps = {
  className?: string;
  size?: number;
};

/** Shield + pipeline nodes — SOC investigation mark */
export function LogoMark({ className, size = 32 }: LogoMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      aria-hidden
    >
      <rect width="32" height="32" rx="8" fill="#111827" />
      <path
        d="M16 5.5 8 9v7.2c0 4.8 3.4 9.3 8 10.3 4.6-1 8-5.5 8-10.3V9L16 5.5Z"
        fill="none"
        stroke="#F26522"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M16 5.5 8 9v7.2c0 4.8 3.4 9.3 8 10.3 4.6-1 8-5.5 8-10.3V9L16 5.5Z"
        fill="#F26522"
        fillOpacity="0.12"
      />
      <circle cx="11" cy="14" r="1.75" fill="#fff" fillOpacity="0.9" />
      <circle cx="16" cy="17.5" r="2" fill="#F26522" />
      <circle cx="21" cy="14" r="1.75" fill="#fff" fillOpacity="0.9" />
      <path
        d="M11 14h2.5l2.5 3.5 2.5-3.5H21"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.45"
        strokeWidth="0.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type LogoProps = {
  className?: string;
  markSize?: number;
  showTagline?: boolean;
  variant?: "default" | "light" | "dark";
  wordmarkClassName?: string;
};

export function Logo({
  className,
  markSize = 32,
  showTagline = false,
  variant = "default",
  wordmarkClassName,
}: LogoProps) {
  const titleClass =
    variant === "light"
      ? "text-white"
      : variant === "dark"
        ? "text-gray-900"
        : "text-foreground";

  const taglineClass =
    variant === "light" ? "text-white/60" : "text-muted-foreground";

  return (
    <div className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <LogoMark size={markSize} />
      <div className="min-w-0 leading-none">
        <p className={cn("truncate text-sm font-semibold tracking-tight", titleClass, wordmarkClassName)}>
          Saas
          <span className="text-[#F26522]">-</span>
          Soc
        </p>
        {showTagline && (
          <p className={cn("mt-0.5 truncate text-[11px]", taglineClass)}>Autonomous SOC</p>
        )}
      </div>
    </div>
  );
}
