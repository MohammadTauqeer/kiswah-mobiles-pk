"use client";

import {
  ArrowUpRight,
  CreditCard,
  Lock,
  MapPin,
  PackageSearch,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import {
  AI_CONCIERGE_QUICK_ACTIONS,
  isProductDetailPath,
  type ConciergeActionIcon,
} from "@/lib/ai-concierge";
import {
  DEFAULT_KARACHI_DELIVERY_FEE_PKR,
  STORE_PICKUP_FEE_PKR,
} from "@/lib/karachi-zones";
import { cn } from "@/lib/utils";

const QUICK_ACTION_ICONS: Record<
  ConciergeActionIcon,
  React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
> = {
  "map-pin": MapPin,
  "credit-card": CreditCard,
  "package-search": PackageSearch,
};

function AiSparkleHeadsetIcon({
  className,
}: {
  className?: string;
}): React.ReactElement {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {/* Headset headband */}
      <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
      {/* Left & right earcups */}
      <rect x="2.5" y="12.5" width="3.5" height="5.5" rx="1.6" />
      <rect x="18" y="12.5" width="3.5" height="5.5" rx="1.6" />
      {/* Concierge mic boom */}
      <path d="M19.5 18a3.5 3.5 0 0 1-3.5 3.5h-2.5" />
      {/* Center AI 4-point sparkle */}
      <path
        d="M12 8.2 L12.9 10.6 L15.3 11.5 L12.9 12.4 L12 14.8 L11.1 12.4 L8.7 11.5 L11.1 10.6 Z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

export function AiChatWidget(): React.ReactElement {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = React.useState(false);

  const widgetId = React.useId().replace(/:/g, "");
  const drawerId = `kiswah-ai-drawer-${widgetId}`;
  const headingId = `kiswah-ai-heading-${widgetId}`;
  const tooltipId = `kiswah-ai-tooltip-${widgetId}`;

  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const launcherRef = React.useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = React.useRef(false);

  const isPdp = isProductDetailPath(pathname);

  const closeDrawer = React.useCallback((restoreFocus: boolean): void => {
    setIsOpen(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => {
        launcherRef.current?.focus();
      });
    }
  }, []);

  React.useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      closeButtonRef.current?.focus();
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  React.useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer(true);
      }
    }

    function handlePointerDown(event: MouseEvent): void {
      const target = event.target as Node | null;
      if (
        target &&
        containerRef.current &&
        !containerRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [isOpen, closeDrawer]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "fixed right-5 z-40 flex flex-col items-end gap-3 pointer-events-none",
        isPdp ? "bottom-20 md:bottom-5" : "bottom-5",
      )}
    >
      {isOpen && (
        <section
          id={drawerId}
          role="dialog"
          aria-modal="false"
          aria-labelledby={headingId}
          className="pointer-events-auto w-[calc(100vw-2.5rem)] max-w-[380px] overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF]/90 text-[#09090B] shadow-[0_24px_60px_rgba(9,9,11,0.18)] backdrop-blur-xl dark:border-[#27272A] dark:bg-[#09090B]/90 dark:text-[#FAFAFA] dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
        >
          {/* Top Brand Gradient Accent */}
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-[#6D28D9] via-[#8B5CF6] to-[#10B981]"
          />

          {/* Drawer Header */}
          <header className="flex items-start justify-between gap-3 border-b border-[#E4E4E7] px-4 py-3.5 dark:border-[#27272A]">
            <div className="flex min-w-0 items-start gap-2.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6D28D9] to-[#10B981] text-white shadow-sm">
                <AiSparkleHeadsetIcon className="size-5" />
              </div>
              <div className="min-w-0">
                <h2
                  id={headingId}
                  className="truncate text-sm font-bold tracking-tight text-[#09090B] dark:text-[#FAFAFA]"
                >
                  Kiswah-Mobiles.PK AI Concierge
                </h2>
                <span className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-[#6D28D9]/25 bg-[#6D28D9]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#5B21B6] dark:border-[#10B981]/35 dark:bg-[#10B981]/12 dark:text-[#34D399]">
                  <Sparkles
                    className="size-3 shrink-0 text-[#6D28D9] dark:text-[#10B981]"
                    aria-hidden="true"
                  />
                  <span>AI Assistant &bull; Live Search Coming Soon</span>
                </span>
              </div>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => closeDrawer(true)}
              aria-label="Close Kiswah AI Concierge"
              className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#52525B] transition-colors hover:border-[#E4E4E7] hover:bg-[#F4F5F7] hover:text-[#09090B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] dark:text-[#A1A1AA] dark:hover:border-[#27272A] dark:hover:bg-[#18181F] dark:hover:text-[#FAFAFA]"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </header>

          {/* Greeting & Quick-Action Chips */}
          <div className="max-h-[60vh] space-y-3.5 overflow-y-auto px-4 py-4">
            <div className="rounded-2xl rounded-tl-sm border border-[#E4E4E7] bg-[#F4F5F7]/85 p-3.5 text-xs leading-relaxed text-[#3F3F46] dark:border-[#27272A] dark:bg-[#111116]/90 dark:text-[#D4D4D8]">
              <p>
                Assalam-o-Alaikum! Welcome to{" "}
                <strong className="font-semibold text-[#09090B] dark:text-[#FAFAFA]">
                  Kiswah-Mobiles.PK
                </strong>
                . Explore 100% original PTA-approved smartphones &amp;
                accessories with flat Rs. {DEFAULT_KARACHI_DELIVERY_FEE_PKR}{" "}
                Karachi delivery or Rs. {STORE_PICKUP_FEE_PKR} Store Pickup at
                Bhittai Colony, Korangi Crossing.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-semibold tracking-wider uppercase text-[#71717A] dark:text-[#A1A1AA]">
                Instant Quick Actions
              </p>
              <nav aria-label="AI Concierge quick actions" className="space-y-2">
                {AI_CONCIERGE_QUICK_ACTIONS.map((action) => {
                  const Icon = QUICK_ACTION_ICONS[action.icon];
                  return (
                    <Link
                      key={action.id}
                      href={action.href}
                      onClick={() => setIsOpen(false)}
                      className="group flex items-center justify-between gap-2.5 rounded-xl border border-[#E4E4E7] bg-[#FFFFFF]/80 px-3 py-2.5 transition-all duration-150 hover:border-[#10B981] hover:bg-[#10B981]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] dark:border-[#27272A] dark:bg-[#18181F]/80 dark:hover:border-[#10B981] dark:hover:bg-[#10B981]/12"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#6D28D9]/20 bg-[#6D28D9]/10 text-[#6D28D9] transition-colors group-hover:border-[#10B981]/40 group-hover:bg-[#10B981]/15 group-hover:text-[#059669] dark:border-[#6D28D9]/35 dark:bg-[#6D28D9]/20 dark:text-[#A78BFA] dark:group-hover:text-[#10B981]">
                          <Icon className="size-4" aria-hidden={true} />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-semibold text-[#09090B] group-hover:text-[#059669] dark:text-[#FAFAFA] dark:group-hover:text-[#10B981]">
                            {action.label}
                          </span>
                          <span className="block truncate text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                            {action.summary}
                          </span>
                        </span>
                      </span>
                      <ArrowUpRight
                        className="size-4 shrink-0 text-[#71717A] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#059669] dark:text-[#A1A1AA] dark:group-hover:text-[#10B981]"
                        aria-hidden="true"
                      />
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Preview / Disabled Message Composer Bar */}
          <footer className="border-t border-[#E4E4E7] bg-[#F4F5F7]/75 px-3.5 py-3 dark:border-[#27272A] dark:bg-[#111116]/85">
            <div className="flex items-center gap-2">
              <input
                type="text"
                disabled
                readOnly
                value=""
                placeholder="Ask about phones, stock, or orders..."
                aria-label="Message composer preview (live AI chat launching next)"
                className="h-9 w-full cursor-not-allowed rounded-lg border border-[#E4E4E7] bg-[#FFFFFF]/80 px-3 text-xs text-[#71717A] placeholder:text-[#71717A] opacity-85 dark:border-[#27272A] dark:bg-[#09090B]/80 dark:text-[#A1A1AA] dark:placeholder:text-[#71717A]"
              />
              <button
                type="button"
                disabled
                aria-label="Send message (live AI chat launching next)"
                className="inline-flex size-9 shrink-0 cursor-not-allowed items-center justify-center rounded-lg bg-gradient-to-br from-[#6D28D9]/55 to-[#10B981]/55 text-white opacity-75"
              >
                <Send className="size-3.5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
              <Lock
                className="size-3 shrink-0 text-[#6D28D9] dark:text-[#10B981]"
                aria-hidden="true"
              />
              <span>Live AI product &amp; order chat is launching next.</span>
            </p>
          </footer>
        </section>
      )}

      {/* Floating Launcher Button + Hover/Focus Tooltip + Subtle Pulse Ring */}
      <div className="group pointer-events-auto relative flex items-center">
        {!isOpen && (
          <>
            <span
              id={tooltipId}
              role="tooltip"
              className="pointer-events-none absolute top-1/2 right-full mr-3 -translate-y-1/2 translate-x-1 rounded-full border border-[#E4E4E7] bg-[#FFFFFF]/95 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-[#09090B] opacity-0 shadow-lg backdrop-blur-md transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100 dark:border-[#27272A] dark:bg-[#09090B]/95 dark:text-[#FAFAFA]"
            >
              Kiswah AI Assistant
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-br from-[#6D28D9] to-[#10B981] opacity-30 motion-safe:animate-ping [animation-duration:2.6s]"
            />
          </>
        )}

        <button
          ref={launcherRef}
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls={drawerId}
          aria-describedby={!isOpen ? tooltipId : undefined}
          aria-label={
            isOpen ? "Close Kiswah AI Assistant" : "Open Kiswah AI Assistant"
          }
          title="Kiswah AI Assistant"
          className="relative flex size-14 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-[#6D28D9] via-[#7C3AED] to-[#10B981] text-white shadow-[0_10px_28px_rgba(109,40,217,0.35)] ring-1 ring-white/25 transition-all duration-200 hover:scale-105 hover:shadow-[0_12px_32px_rgba(16,185,129,0.42)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {isOpen ? (
            <X className="size-6" aria-hidden="true" />
          ) : (
            <AiSparkleHeadsetIcon className="size-7" />
          )}
        </button>
      </div>
    </div>
  );
}
