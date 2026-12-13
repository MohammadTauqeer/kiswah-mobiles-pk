"use client";

import {
  ChevronDown,
  LogOut,
  MapPin,
  Menu,
  PackageSearch,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import { useCart } from "@/components/storefront/CartProvider";
import { KiswahLogoMark } from "@/components/brand/KiswahLogoMark";
import { ThemeToggle } from "@/components/storefront/ThemeToggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { formatPkr } from "@/lib/currency";
import { isAdminRole, type SessionUserRole } from "@/lib/jwt";
import { SHOP_ADDRESS, SHOP_NAME } from "@/lib/karachi-zones";
import type { CategoryDTO } from "@/services/category.service";
import type { ProductSummaryDTO } from "@/services/product.service";

export interface NavbarUser {
  name: string;
  email: string;
  role: SessionUserRole;
}

interface NavbarProps {
  categories: CategoryDTO[];
  user?: NavbarUser | null;
}

export function Navbar({
  categories,
  user = null,
}: NavbarProps): React.ReactElement {
  const router = useRouter();
  const pathname = usePathname();
  const { itemCount, setDrawerOpen } = useCart();
  const [searchTerm, setSearchTerm] = React.useState("");
  const [liveResults, setLiveResults] = React.useState<ProductSummaryDTO[]>([]);
  const [isSearching, setIsSearching] = React.useState(false);
  const [showDropdown, setShowDropdown] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = React.useState(false);
  const searchContainerRef = React.useRef<HTMLDivElement | null>(null);
  const accountMenuRef = React.useRef<HTMLDivElement | null>(null);

  const canAccessAdmin = user !== null && isAdminRole(user.role);

  React.useEffect(() => {
    function handleOutsideClick(event: MouseEvent): void {
      const target = event.target as Node;
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(target)
      ) {
        setShowDropdown(false);
      }
      if (accountMenuRef.current && !accountMenuRef.current.contains(target)) {
        setAccountMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        setShowDropdown(false);
        setAccountMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  async function handleLogout(): Promise<void> {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Signed out.");
    router.refresh();
  }

  React.useEffect(() => {
    const trimmed = searchTerm.trim();
    if (trimmed.length < 2) {
      setLiveResults([]);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(trimmed)}&limit=5`,
          { signal: controller.signal },
        );
        if (res.ok) {
          const data = (await res.json()) as { items?: ProductSummaryDTO[] };
          setLiveResults(data.items ?? []);
        }
      } catch {
        // Ignore aborted live search requests
      } finally {
        setIsSearching(false);
      }
    }, 220);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [searchTerm]);

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    setShowDropdown(false);
    setMobileMenuOpen(false);
    if (trimmed) {
      router.push(`/products?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/products");
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
      {/* Top Karachi Trust Strip */}
      <div className="border-b border-border bg-secondary px-4 py-1.5 text-xs text-muted-foreground">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="hidden lg:block lg:flex-1" aria-hidden="true" />

          <div className="marquee-container relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] lg:w-[460px] lg:flex-none xl:w-[560px]">
            <div className="marquee-track items-center motion-reduce:w-full motion-reduce:justify-center">
              {[0, 1].map((copyIndex) => (
                <p
                  key={copyIndex}
                  aria-hidden={copyIndex === 1 ? true : undefined}
                  className={`flex shrink-0 items-center gap-1.5 pr-10 whitespace-nowrap ${
                    copyIndex === 1
                      ? "motion-reduce:hidden"
                      : "motion-reduce:max-w-full motion-reduce:pr-0"
                  }`}
                >
                  <MapPin
                    className="size-3.5 shrink-0 text-[#059669] dark:text-[#10B981]"
                    aria-hidden="true"
                  />
                  <span
                    className={
                      copyIndex === 0 ? "motion-reduce:truncate" : undefined
                    }
                  >
                    Karachi Delivery (Flat Rs. 500) &bull; Rs. 0 Pickup:{" "}
                    <strong className="font-medium text-foreground">
                      {SHOP_ADDRESS}
                    </strong>
                  </span>
                </p>
              ))}
            </div>
          </div>

          <div className="hidden shrink-0 items-center gap-4 sm:flex lg:flex-1 lg:justify-end">
            <Link
              href="/track-order"
              className="emerald-hover-link inline-flex items-center gap-1 whitespace-nowrap text-text-secondary"
            >
              <PackageSearch
                className="size-3.5 text-[#059669] dark:text-[#10B981]"
                aria-hidden="true"
              />
              Track Order
            </Link>
            <Link
              href="/faqs"
              className="emerald-hover-link whitespace-nowrap text-text-secondary"
            >
              FAQs
            </Link>
            <Link
              href="/contact"
              className="emerald-hover-link whitespace-nowrap text-text-secondary"
            >
              Shop Location
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-2">
          {/* Mobile Menu Trigger */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="size-5" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="overflow-y-auto bg-background">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2 text-left">
                  <KiswahLogoMark size={28} />
                  <span>{SHOP_NAME}</span>
                </SheetTitle>
                <SheetDescription>
                  100% Original Electronics &bull; Karachi
                </SheetDescription>
              </SheetHeader>

              <div className="mt-4">
                <ThemeToggle variant="drawer" />
              </div>

              <nav className="mt-5 flex flex-col gap-1" aria-label="Mobile menu">
                <p className="px-2 pb-1 text-xs font-semibold tracking-wider uppercase text-muted-foreground">
                  Shop Categories
                </p>
                <Link
                  href="/products"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    pathname === "/products"
                      ? "bg-[#10B981] font-semibold text-white dark:text-[#09090B]"
                      : "text-foreground hover:bg-[#10B981]/10 hover:text-[#059669] dark:hover:text-[#10B981]"
                  }`}
                >
                  All Products (216+)
                </Link>
                <Link
                  href="/products?flashDeal=true"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium text-[#059669] transition-colors hover:bg-[#10B981]/10 dark:text-[#34D399]"
                >
                  Flash Deals
                </Link>
                {categories.map((cat) => {
                  const isActiveCat = pathname === `/category/${cat.slug}`;
                  return (
                    <Link
                      key={cat.id}
                      href={`/category/${cat.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between rounded-md px-3 py-2 text-sm transition-colors ${
                        isActiveCat
                          ? "bg-[#10B981] font-semibold text-white dark:text-[#09090B]"
                          : "text-text-secondary hover:bg-[#10B981]/10 hover:text-[#059669] dark:hover:text-[#10B981]"
                      }`}
                    >
                      <span>{cat.name}</span>
                      <span
                        className={`text-xs ${
                          isActiveCat
                            ? "text-white/85 dark:text-[#09090B]/80"
                            : "text-text-tertiary"
                        }`}
                      >
                        {cat.productCount}
                      </span>
                    </Link>
                  );
                })}

                <div className="my-3 h-px bg-border" />

                <Link
                  href="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md px-3 py-2 text-sm text-text-secondary hover:bg-[#10B981]/10 hover:text-[#059669] dark:hover:text-[#10B981]"
                >
                  Track Your Order
                </Link>
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md px-3 py-2 text-sm text-text-secondary hover:bg-[#10B981]/10 hover:text-[#059669] dark:hover:text-[#10B981]"
                >
                  Customer Account
                </Link>
                <Link
                  href="/faqs"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md px-3 py-2 text-sm text-text-secondary hover:bg-[#10B981]/10 hover:text-[#059669] dark:hover:text-[#10B981]"
                >
                  Store FAQs
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md px-3 py-2 text-sm text-text-secondary hover:bg-[#10B981]/10 hover:text-[#059669] dark:hover:text-[#10B981]"
                >
                  Shop Location & Contact
                </Link>
                {canAccessAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-[#10B981]/10 hover:text-[#059669] dark:hover:text-[#10B981]"
                  >
                    <ShieldCheck className="size-3.5 text-text-tertiary" aria-hidden="true" />
                    <span>Admin CMS</span>
                  </Link>
                )}
              </nav>
            </SheetContent>
          </Sheet>

          {/* Brand Logo */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] rounded-md"
          >
            <KiswahLogoMark
              size={38}
              className="transition-transform duration-200 group-hover:scale-105"
            />
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-foreground transition-colors group-hover:text-[#059669] dark:group-hover:text-[#10B981] sm:text-lg">
                Kiswah-Mobiles
                <span className="text-[#059669] dark:text-[#10B981]">.PK</span>
              </span>
              <span className="hidden text-[10px] tracking-wider uppercase text-muted-foreground sm:block">
                Genuine Tech &bull; Karachi
              </span>
            </div>
          </Link>
        </div>

        {/* Live Search Bar */}
        <div
          ref={searchContainerRef}
          className="relative hidden flex-1 max-w-xl md:block"
        >
          <form onSubmit={handleSearchSubmit} role="search">
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
                placeholder="Search PTA smartphones, Anker GaN, earbuds, SKU..."
                aria-label="Search products"
                className="bg-secondary/70 dark:bg-card pr-20 pl-9"
              />
              {searchTerm.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setLiveResults([]);
                  }}
                  aria-label="Clear search"
                  className="absolute right-14 text-muted-foreground hover:text-[#10B981] cursor-pointer"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
              <Button
                type="submit"
                size="sm"
                className="absolute right-1 h-8 px-3 text-xs"
              >
                Search
              </Button>
            </div>
          </form>

          {showDropdown && searchTerm.trim().length >= 2 && (
            <div className="absolute right-0 left-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-border bg-popover shadow-2xl">
              {isSearching ? (
                <div className="p-4 text-sm text-muted-foreground">
                  Searching genuine catalog...
                </div>
              ) : liveResults.length === 0 ? (
                <div className="p-4 text-sm text-muted-foreground">
                  No products matched &ldquo;{searchTerm}&rdquo;. Press Enter to
                  browse all filters.
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {liveResults.map((item) => (
                    <Link
                      key={item.id}
                      href={`/products/${item.slug}`}
                      onClick={() => setShowDropdown(false)}
                      className="flex items-center gap-3 p-3 transition-colors hover:bg-secondary"
                    >
                      <Image
                        src={item.primaryImageUrl}
                        alt={item.primaryImageAlt}
                        width={44}
                        height={44}
                        className="size-11 rounded-md border border-border bg-stage object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">
                          {item.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.brand.name} &bull; {item.category.name}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-semibold text-[#059669] dark:text-[#10B981]">
                        {formatPkr(item.pricePkr)}
                      </span>
                    </Link>
                  ))}
                  <Link
                    href={`/products?q=${encodeURIComponent(searchTerm.trim())}`}
                    onClick={() => setShowDropdown(false)}
                    className="block bg-secondary px-4 py-2.5 text-center text-xs font-medium text-[#059669] hover:bg-[#10B981]/10 dark:text-[#10B981]"
                  >
                    View all results for &ldquo;{searchTerm.trim()}&rdquo; &rarr;
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          {user ? (
            <div ref={accountMenuRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={accountMenuOpen}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-transparent px-2.5 py-2 text-sm text-text-secondary transition-colors hover:border-[#10B981] hover:text-[#059669] dark:hover:text-[#10B981]"
              >
                <User className="size-4" aria-hidden="true" />
                <span className="max-w-28 truncate">
                  {user.name.split(" ")[0] || "Account"}
                </span>
                <ChevronDown
                  className={`size-3.5 transition-transform ${accountMenuOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>

              {accountMenuOpen && (
                <div
                  role="menu"
                  aria-label="User account menu"
                  className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-popover p-1.5 shadow-2xl"
                >
                  <div className="border-b border-border px-3 py-2">
                    <p className="truncate text-sm font-medium text-foreground">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-text-tertiary">
                      {user.email}
                    </p>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/account"
                      role="menuitem"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-secondary hover:text-[#059669] dark:hover:text-[#10B981]"
                    >
                      <User className="size-4 text-text-tertiary" aria-hidden="true" />
                      <span>My Account</span>
                    </Link>
                    <Link
                      href="/track-order"
                      role="menuitem"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-secondary hover:text-[#059669] dark:hover:text-[#10B981]"
                    >
                      <PackageSearch className="size-4 text-text-tertiary" aria-hidden="true" />
                      <span>Track Order</span>
                    </Link>
                    {canAccessAdmin && (
                      <Link
                        href="/admin"
                        role="menuitem"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-[#059669] dark:hover:text-[#10B981]"
                      >
                        <ShieldCheck
                          className="size-3.5 text-text-tertiary"
                          aria-hidden="true"
                        />
                        <span>Admin CMS</span>
                      </Link>
                    )}
                  </div>

                  <div className="border-t border-border pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-text-secondary transition-colors hover:bg-secondary hover:text-[#DC2626] dark:hover:text-[#FCA5A5]"
                    >
                      <LogOut className="size-4 text-text-tertiary" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/account"
              className="hidden items-center gap-1.5 rounded-md border border-transparent px-2.5 py-2 text-sm text-text-secondary transition-colors hover:border-[#10B981] hover:text-[#059669] dark:hover:text-[#10B981] sm:inline-flex"
            >
              <User className="size-4" aria-hidden="true" />
              <span>Account</span>
            </Link>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Open shopping cart with ${itemCount} items`}
            className="relative gap-2 border-border bg-card hover:border-[#10B981] hover:text-[#059669] dark:hover:text-[#10B981]"
          >
            <ShoppingBag
              className="size-4 text-[#059669] dark:text-[#10B981]"
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Cart</span>
            <Badge variant="emerald" className="px-1.5 py-0 text-[11px]">
              {itemCount}
            </Badge>
          </Button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="border-t border-border/60 px-4 py-2 md:hidden">
        <form onSubmit={handleSearchSubmit} role="search" className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search smartphones, chargers, earbuds..."
            aria-label="Search products on mobile"
            className="h-9 bg-secondary/70 dark:bg-card pr-16 pl-9 text-xs"
          />
          <Button
            type="submit"
            size="sm"
            className="absolute top-1 right-1 h-7 px-2.5 text-xs"
          >
            Go
          </Button>
        </form>
      </div>

      {/* Desktop Category Navigation Bar */}
      <nav
        aria-label="Primary categories"
        className="hidden border-t border-border bg-background lg:block"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-sm">
          <div className="flex items-center gap-1.5">
            <div className="group relative">
              <Link
                href="/products"
                className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-medium transition-colors ${
                  pathname === "/products"
                    ? "bg-[#10B981] font-semibold text-white shadow-sm dark:text-[#09090B]"
                    : "bg-secondary/70 text-foreground hover:bg-[#10B981]/12 hover:text-[#059669] dark:bg-transparent dark:hover:text-[#10B981]"
                }`}
              >
                <span>All Categories</span>
                <ChevronDown className="size-3.5" aria-hidden="true" />
              </Link>
              <div className="invisible absolute top-full left-0 z-40 mt-1 w-64 rounded-xl border border-border bg-popover p-2 opacity-0 shadow-2xl transition-all group-hover:visible group-hover:opacity-100">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}`}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-[#10B981]/10 hover:text-[#059669] dark:hover:text-[#10B981]"
                  >
                    <span>{cat.name}</span>
                    <span className="text-xs text-text-tertiary">
                      {cat.productCount}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {categories.map((cat) => {
              const isActiveCat = pathname === `/category/${cat.slug}`;
              return (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className={`rounded-full px-3.5 py-1.5 transition-colors ${
                    isActiveCat
                      ? "bg-[#10B981] font-semibold text-white shadow-sm dark:text-[#09090B]"
                      : "text-text-secondary hover:bg-[#10B981]/12 hover:text-[#059669] dark:hover:text-[#10B981]"
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>

          <Link
            href="/products?flashDeal=true"
            className="rounded-full border border-[#6D28D9]/30 bg-[#6D28D9]/10 px-3.5 py-1 text-xs font-semibold text-[#6D28D9] transition-colors hover:border-[#10B981] hover:bg-[#10B981] hover:text-white dark:border-[#6D28D9]/50 dark:bg-[#6D28D9]/20 dark:text-[#DDD6FE] dark:hover:bg-[#10B981]/15 dark:hover:text-[#10B981]"
          >
            Flash Deals
          </Link>
        </div>
      </nav>
    </header>
  );
}
