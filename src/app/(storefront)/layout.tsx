import * as React from "react";
import { AiChatWidget } from "@/components/storefront/AiChatWidget";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { CartProvider } from "@/components/storefront/CartProvider";
import { Footer } from "@/components/storefront/Footer";
import { Navbar } from "@/components/storefront/Navbar";
import { getCurrentUser } from "@/lib/auth";
import type { SessionUserRole } from "@/lib/jwt";
import { CategoryService } from "@/services/category.service";

export const dynamic = "force-dynamic";

export default async function StorefrontLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): Promise<React.ReactElement> {
  const [categories, currentUser] = await Promise.all([
    CategoryService.listActiveCategories(),
    getCurrentUser(),
  ]);

  const navUser = currentUser
    ? {
        name: currentUser.name,
        email: currentUser.email,
        role: currentUser.role as SessionUserRole,
      }
    : null;

  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[#10B981] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white dark:focus:text-[#09090B]"
        >
          Skip to main content
        </a>
        <Navbar categories={categories} user={navUser} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer categories={categories} />
        <CartDrawer />
        <AiChatWidget />
      </div>
    </CartProvider>
  );
}
