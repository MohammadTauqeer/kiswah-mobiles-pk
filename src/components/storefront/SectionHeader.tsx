import { ChevronRight } from "lucide-react";
import Link from "next/link";
import * as React from "react";

interface SectionHeaderProps {
  prefix: string;
  highlight: string;
  highlightTone?: "emerald" | "purple";
  badgeLabel?: string;
  href?: string;
  linkLabel?: string;
  headingId?: string;
}

export function SectionHeader({
  prefix,
  highlight,
  highlightTone = "emerald",
  badgeLabel,
  href,
  linkLabel = "View All",
  headingId,
}: SectionHeaderProps): React.ReactElement {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 border-b border-border">
      <h2
        id={headingId}
        className="relative -mb-px inline-flex flex-wrap items-center gap-2 border-b-2 border-[#10B981] pb-3 text-lg font-bold tracking-tight text-foreground sm:text-xl"
      >
        {badgeLabel && (
          <span className="inline-flex items-center rounded-full border border-[#6D28D9]/30 bg-[#6D28D9]/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase text-[#6D28D9] dark:border-[#6D28D9]/50 dark:bg-[#6D28D9]/20 dark:text-[#C4B5FD]">
            {badgeLabel}
          </span>
        )}
        <span>
          {prefix}{" "}
          <span
            className={
              highlightTone === "purple"
                ? "text-[#6D28D9] dark:text-[#A78BFA]"
                : "text-[#059669] dark:text-[#10B981]"
            }
          >
            {highlight}
          </span>
        </span>
      </h2>

      {href && (
        <Link
          href={href}
          className="emerald-hover-link mb-3 inline-flex shrink-0 items-center gap-1 text-sm font-medium text-text-secondary"
        >
          <span>{linkLabel}</span>
          <ChevronRight
            className="size-4 text-[#059669] dark:text-[#10B981]"
            aria-hidden="true"
          />
        </Link>
      )}
    </div>
  );
}
