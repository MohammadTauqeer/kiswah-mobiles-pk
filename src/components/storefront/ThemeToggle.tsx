"use client";

import { Moon, Sun } from "lucide-react";
import * as React from "react";

type ThemeMode = "light" | "dark";

const STORAGE_KEY = "kiswah-theme";

interface ThemeToggleProps {
  variant?: "icon" | "drawer";
  className?: string;
}

export function ThemeToggle({
  variant = "icon",
  className = "",
}: ThemeToggleProps): React.ReactElement {
  const [theme, setTheme] = React.useState<ThemeMode>("dark");
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    const syncFromDom = (): void => {
      setTheme(
        document.documentElement.classList.contains("dark") ? "dark" : "light",
      );
    };

    syncFromDom();
    setMounted(true);

    const observer = new MutationObserver(syncFromDom);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const handleStorage = (event: StorageEvent): void => {
      if (event.key === STORAGE_KEY) {
        const next: ThemeMode = event.newValue === "light" ? "light" : "dark";
        const root = document.documentElement;
        if (next === "light") {
          root.classList.remove("dark");
          root.style.colorScheme = "light";
        } else {
          root.classList.add("dark");
          root.style.colorScheme = "dark";
        }
        setTheme(next);
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => {
      observer.disconnect();
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  function toggleTheme(): void {
    const nextTheme: ThemeMode = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;
    if (nextTheme === "light") {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
    } else {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage quota/privacy mode errors
    }
    setTheme(nextTheme);
  }

  const isDark = !mounted || theme === "dark";
  const label = isDark ? "Switch to Light Mode" : "Switch to Dark Mode";

  if (variant === "drawer") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={label}
        aria-pressed={!isDark}
        className={`flex w-full cursor-pointer items-center justify-between rounded-lg border border-border bg-card px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-[#10B981] hover:text-[#059669] dark:hover:text-[#10B981] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${className}`}
      >
        <span className="flex items-center gap-2.5">
          {isDark ? (
            <Sun className="size-4 text-[#10B981]" aria-hidden="true" />
          ) : (
            <Moon className="size-4 text-[#6D28D9]" aria-hidden="true" />
          )}
          <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
        </span>
        <span className="rounded-full border border-border bg-secondary px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
          {isDark ? "Currently Dark" : "Currently Light"}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={!isDark}
      title={label}
      className={`inline-flex size-10 cursor-pointer items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors duration-200 hover:border-[#10B981] hover:bg-[#10B981]/10 hover:text-[#059669] dark:hover:text-[#10B981] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${className}`}
    >
      {isDark ? (
        <Sun className="size-4 text-[#10B981]" aria-hidden="true" />
      ) : (
        <Moon className="size-4 text-[#6D28D9]" aria-hidden="true" />
      )}
    </button>
  );
}
