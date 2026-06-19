"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type TextRollButtonProps = {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: "dark" | "orange";
  className?: string;
  iconClassName?: string;
  circleClassName?: string;
};

export function TextRollButton({
  label,
  href,
  onClick,
  variant = "dark",
  className,
  iconClassName,
  circleClassName,
}: TextRollButtonProps) {
  const isDark = variant === "dark";

  const content = (
    <>
      <span className="overflow-hidden h-[20px] flex flex-col">
        <span className="group-hover:-translate-y-1/2 transition-transform duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)]">
          <span className="block leading-[20px]">{label}</span>
          <span className="block leading-[20px]">{label}</span>
        </span>
      </span>
      <span
        className={cn(
          "flex items-center justify-center rounded-full shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] group-hover:-rotate-45",
          isDark ? "w-6 h-6 bg-white" : "w-7 h-7 sm:w-8 sm:h-8 bg-white",
          circleClassName,
        )}
      >
        <ArrowRight
          size={14}
          className={cn(isDark ? "text-gray-900" : "text-[#F26522]", iconClassName)}
        />
      </span>
    </>
  );

  const baseClass = cn(
    "group inline-flex items-center gap-2 rounded-full font-medium transition-colors duration-300",
    isDark
      ? "bg-gray-900 text-white text-[13px] pl-5 pr-2 py-2 hover:bg-gray-800"
      : "bg-[#F26522] hover:bg-[#e05a1a] text-white text-[13px] sm:text-[14px] pl-5 sm:pl-6 pr-2 py-2",
    className,
  );

  if (href) {
    return (
      <Link href={href} className={baseClass}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={baseClass}>
      {content}
    </button>
  );
}
