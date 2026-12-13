"use client";

import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import {
  AI_CONCIERGE_QUICK_PROMPTS,
  CONCIERGE_WELCOME_MESSAGE,
  isProductDetailPath,
  type ConciergeChatMessage,
  type ConciergeChatResponse,
  type ConciergeProductCard,
} from "@/lib/ai-concierge";
import { formatPkr } from "@/lib/currency";
import { cn } from "@/lib/utils";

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
      <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
      <rect x="2.5" y="12.5" width="3.5" height="5.5" rx="1.6" />
      <rect x="18" y="12.5" width="3.5" height="5.5" rx="1.6" />
      <path d="M19.5 18a3.5 3.5 0 0 1-3.5 3.5h-2.5" />
      <path
        d="M12 8.2 L12.9 10.6 L15.3 11.5 L12.9 12.4 L12 14.8 L11.1 12.4 L8.7 11.5 L11.1 10.6 Z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

function createWelcomeMessage(): ConciergeChatMessage {
  return {
    id: "welcome-msg",
    role: "assistant",
    content: CONCIERGE_WELCOME_MESSAGE,
    createdAt: new Date().toISOString(),
  };
}

function createMessageId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Safely renders lightweight markdown (**bold**, `code`, and /track-order or /products links)
 * without using raw HTML injection.
 */
function FormattedMessageText({
  text,
  onNavigate,
}: {
  text: string;
  onNavigate: () => void;
}): React.ReactElement {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\/track-order|\/products)/g;
  const parts = text.split(tokenRegex);

  return (
    <p className="whitespace-pre-wrap break-words">
      {parts.map((part, idx) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return (
            <strong
              key={idx}
              className="font-semibold text-[#09090B] dark:text-[#FAFAFA]"
            >
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
          return (
            <code
              key={idx}
              className="rounded bg-[#E4E4E7]/80 px-1 py-0.5 font-mono text-[11px] text-[#09090B] dark:bg-[#27272A] dark:text-[#FAFAFA]"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part === "/track-order" || part === "/products") {
          return (
            <Link
              key={idx}
              href={part}
              onClick={onNavigate}
              className="font-semibold text-[#6D28D9] underline decoration-[#6D28D9]/40 underline-offset-2 hover:text-[#059669] dark:text-[#A78BFA] dark:hover:text-[#34D399]"
            >
              {part}
            </Link>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </p>
  );
}

function InlineProductCard({
  product,
  onNavigate,
}: {
  product: ConciergeProductCard;
  onNavigate: () => void;
}): React.ReactElement {
  const inStock = product.totalStock > 0;
  const hasCompareAt =
    product.compareAtPricePkr !== null &&
    product.compareAtPricePkr > product.pricePkr;

  return (
    <Link
      href={`/products/${product.slug}`}
      onClick={onNavigate}
      className="group flex items-center gap-2.5 rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-2.5 text-left transition-all duration-150 hover:border-[#10B981] hover:bg-[#10B981]/6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] dark:border-[#27272A] dark:bg-[#18181F] dark:hover:border-[#10B981] dark:hover:bg-[#10B981]/10"
    >
      <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#F4F5F7] dark:border-[#27272A] dark:bg-[#09090B]">
        <Image
          src={product.primaryImageUrl}
          alt={product.title}
          fill
          sizes="48px"
          className="object-contain p-1 transition-transform duration-200 group-hover:scale-105"
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-[10px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
          <span className="truncate">{product.brandName}</span>
          {product.isPtaApproved && (
            <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#10B981]/12 px-1.5 py-0.2 text-[9px] font-semibold text-[#047857] dark:text-[#34D399]">
              <CheckCircle2 className="size-2.5" aria-hidden="true" />
              PTA
            </span>
          )}
        </div>

        <p className="truncate text-xs font-semibold text-[#09090B] group-hover:text-[#059669] dark:text-[#FAFAFA] dark:group-hover:text-[#10B981]">
          {product.title}
        </p>

        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-xs font-bold text-[#059669] dark:text-[#10B981]">
            {formatPkr(product.pricePkr)}
          </span>
          {hasCompareAt && (
            <span className="font-mono text-[10px] text-[#71717A] line-through dark:text-[#A1A1AA]">
              {formatPkr(product.compareAtPricePkr ?? product.pricePkr)}
            </span>
          )}
          <span
            className={cn(
              "rounded-full px-1.5 py-0.5 text-[9px] font-semibold",
              inStock
                ? "bg-[#10B981]/12 text-[#047857] dark:text-[#34D399]"
                : "bg-[#EF4444]/12 text-[#B91C1C] dark:text-[#FCA5A5]",
            )}
          >
            {inStock ? `${product.totalStock} in stock` : "Out of stock"}
          </span>
        </div>
      </div>

      <ArrowUpRight
        className="size-4 shrink-0 text-[#71717A] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#059669] dark:text-[#A1A1AA] dark:group-hover:text-[#10B981]"
        aria-hidden="true"
      />
    </Link>
  );
}

export function AiChatWidget(): React.ReactElement {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<ConciergeChatMessage[]>(() => [
    createWelcomeMessage(),
  ]);
  const [input, setInput] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const widgetId = React.useId().replace(/:/g, "");
  const drawerId = `kiswah-ai-drawer-${widgetId}`;
  const headingId = `kiswah-ai-heading-${widgetId}`;
  const tooltipId = `kiswah-ai-tooltip-${widgetId}`;

  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const launcherRef = React.useRef<HTMLButtonElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const messagesEndRef = React.useRef<HTMLDivElement | null>(null);
  const wasOpenRef = React.useRef(false);

  const isPdp = isProductDetailPath(pathname);
  const hasUserTurns = messages.some((m) => m.role === "user");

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
      window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  React.useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isOpen, messages, isLoading]);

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

  const sendPrompt = React.useCallback(
    async (rawText: string): Promise<void> => {
      const trimmed = rawText.trim();
      if (!trimmed || isLoading) {
        return;
      }

      const userMessage: ConciergeChatMessage = {
        id: createMessageId("user"),
        role: "user",
        content: trimmed,
        createdAt: new Date().toISOString(),
      };

      const nextHistory = [...messages, userMessage];
      setMessages(nextHistory);
      setInput("");
      setError(null);
      setIsLoading(true);

      // Build conversation window excluding the static welcome greeting unless there are prior turns
      const apiMessages = nextHistory
        .filter((m) => m.id !== "welcome-msg")
        .slice(-16)
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: apiMessages }),
        });

        const payload = (await res.json()) as Partial<ConciergeChatResponse> & {
          message?: string;
        };

        if (!res.ok || !payload.reply) {
          setError(
            payload.message ??
              "Kiswah AI Concierge could not respond right now. Please try again.",
          );
          return;
        }

        const assistantMessage: ConciergeChatMessage = {
          id: createMessageId("assistant"),
          role: "assistant",
          content: payload.reply,
          products: Array.isArray(payload.products) ? payload.products : [],
          createdAt: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, assistantMessage]);
      } catch {
        setError(
          "Network error reaching Kiswah AI Concierge. Please check your connection and try again.",
        );
      } finally {
        setIsLoading(false);
        window.requestAnimationFrame(() => {
          inputRef.current?.focus();
        });
      }
    },
    [isLoading, messages],
  );

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    void sendPrompt(input);
  }

  function handleClearChat(): void {
    if (isLoading) {
      return;
    }
    setMessages([createWelcomeMessage()]);
    setError(null);
    setInput("");
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }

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
          className="pointer-events-auto flex w-[calc(100vw-2.5rem)] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF]/95 text-[#09090B] shadow-[0_24px_60px_rgba(9,9,11,0.18)] backdrop-blur-xl dark:border-[#27272A] dark:bg-[#09090B]/95 dark:text-[#FAFAFA] dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
        >
          {/* Top Brand Gradient Accent */}
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-[#6D28D9] via-[#8B5CF6] to-[#10B981]"
          />

          {/* Drawer Header */}
          <header className="flex items-start justify-between gap-2 border-b border-[#E4E4E7] px-4 py-3 dark:border-[#27272A]">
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
                <span className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#047857] dark:border-[#10B981]/35 dark:bg-[#10B981]/12 dark:text-[#34D399]">
                  <Sparkles
                    className="size-3 shrink-0 text-[#6D28D9] dark:text-[#10B981]"
                    aria-hidden="true"
                  />
                  <span>Live AI &bull; English &amp; Roman Urdu</span>
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {hasUserTurns && (
                <button
                  type="button"
                  onClick={handleClearChat}
                  disabled={isLoading}
                  aria-label="Clear chat history"
                  title="Clear chat"
                  className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#52525B] transition-colors hover:border-[#E4E4E7] hover:bg-[#F4F5F7] hover:text-[#09090B] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] dark:text-[#A1A1AA] dark:hover:border-[#27272A] dark:hover:bg-[#18181F] dark:hover:text-[#FAFAFA]"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => closeDrawer(true)}
                aria-label="Close Kiswah AI Concierge"
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#52525B] transition-colors hover:border-[#E4E4E7] hover:bg-[#F4F5F7] hover:text-[#09090B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] dark:text-[#A1A1AA] dark:hover:border-[#27272A] dark:hover:bg-[#18181F] dark:hover:text-[#FAFAFA]"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Conversation History + Quick Prompts */}
          <div
            aria-live="polite"
            className="max-h-[54vh] min-h-[260px] space-y-3 overflow-y-auto px-4 py-3.5"
          >
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={cn(
                    "flex flex-col gap-2",
                    isUser ? "items-end" : "items-start",
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed",
                      isUser
                        ? "rounded-tr-sm bg-gradient-to-br from-[#6D28D9] to-[#10B981] text-white shadow-sm"
                        : "rounded-tl-sm border border-[#E4E4E7] bg-[#F4F5F7]/90 text-[#3F3F46] dark:border-[#27272A] dark:bg-[#111116]/95 dark:text-[#D4D4D8]",
                    )}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap break-words">
                        {msg.content}
                      </p>
                    ) : (
                      <FormattedMessageText
                        text={msg.content}
                        onNavigate={() => setIsOpen(false)}
                      />
                    )}
                  </div>

                  {msg.products && msg.products.length > 0 && (
                    <div className="w-full space-y-2">
                      {msg.products.map((product) => (
                        <InlineProductCard
                          key={product.id}
                          product={product}
                          onNavigate={() => setIsOpen(false)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div
                role="status"
                aria-label="Kiswah AI is typing"
                className="flex items-start"
              >
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-[#E4E4E7] bg-[#F4F5F7]/90 px-3.5 py-2.5 text-xs text-[#52525B] dark:border-[#27272A] dark:bg-[#111116]/95 dark:text-[#A1A1AA]">
                  <span className="flex items-center gap-1" aria-hidden="true">
                    <span className="size-1.5 rounded-full bg-[#6D28D9] motion-safe:animate-bounce [animation-delay:-0.2s] dark:bg-[#A78BFA]" />
                    <span className="size-1.5 rounded-full bg-[#8B5CF6] motion-safe:animate-bounce [animation-delay:-0.1s]" />
                    <span className="size-1.5 rounded-full bg-[#10B981] motion-safe:animate-bounce" />
                  </span>
                  <span>Checking live inventory &amp; orders...</span>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#B91C1C] dark:text-[#FCA5A5]"
              >
                <AlertCircle
                  className="mt-0.5 size-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{error}</span>
              </div>
            )}

            {/* Quick-Prompt Chips */}
            <div className="space-y-1.5 pt-1">
              <p className="text-[10px] font-semibold tracking-wider uppercase text-[#71717A] dark:text-[#A1A1AA]">
                Quick Prompts
              </p>
              <div className="flex flex-wrap gap-1.5">
                {AI_CONCIERGE_QUICK_PROMPTS.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    disabled={isLoading}
                    onClick={() => void sendPrompt(chip.prompt)}
                    className="cursor-pointer rounded-full border border-[#E4E4E7] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-medium text-[#3F3F46] transition-colors hover:border-[#10B981] hover:bg-[#10B981]/10 hover:text-[#047857] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] dark:border-[#27272A] dark:bg-[#18181F] dark:text-[#D4D4D8] dark:hover:border-[#10B981] dark:hover:text-[#34D399]"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            <div ref={messagesEndRef} />
          </div>

          {/* Live Message Composer */}
          <footer className="border-t border-[#E4E4E7] bg-[#F4F5F7]/75 px-3.5 py-3 dark:border-[#27272A] dark:bg-[#111116]/85">
            <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                disabled={isLoading}
                maxLength={1000}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask in English or Roman Urdu..."
                aria-label="Ask Kiswah AI Concierge"
                className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] px-3 text-xs text-[#09090B] placeholder:text-[#71717A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA] dark:placeholder:text-[#71717A]"
              />
              <button
                type="submit"
                disabled={isLoading || input.trim().length === 0}
                aria-label="Send message"
                className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-gradient-to-br from-[#6D28D9] to-[#10B981] text-white shadow-sm transition-all hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
              >
                <Send className="size-3.5" aria-hidden="true" />
              </button>
            </form>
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
