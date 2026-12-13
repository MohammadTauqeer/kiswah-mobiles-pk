import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { SHOP_ADDRESS, SHOP_NAME } from "@/lib/karachi-zones";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SHOP_NAME} | 100% Original Electronics & Mobile Accessories in Karachi`,
    template: `%s | ${SHOP_NAME}`,
  },
  description: `Shop 100% genuine smartphones, earbuds, fast chargers, power banks, smartwatches, and mobile accessories in Karachi. Flat Rs. 500 Karachi delivery or Rs. 0 Store Pickup at ${SHOP_ADDRESS}.`,
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: SHOP_NAME,
    title: `${SHOP_NAME} | Genuine Electronics & Mobile Accessories`,
    description: `Authentic tech gear with official warranty, PKR pricing, Karachi local delivery, and Store Pickup at ${SHOP_ADDRESS}.`,
  },
};

const themeInitScript = `(function(){try{var t=localStorage.getItem('kiswah-theme');var r=document.documentElement;if(t==='light'){r.classList.remove('dark');r.style.colorScheme='light';}else{r.classList.add('dark');r.style.colorScheme='dark';}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>): React.ReactElement {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
