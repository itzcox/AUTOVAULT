import type { Metadata } from "next";
import Link from "next/link";
import { OfflineSupport } from "@/components/offline-support";
import Image from "next/image";
import { ShoppingCart, UserRound } from "lucide-react";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/space-grotesk/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "AUTOVAULT | Automotive Parts",
    template: "%s | AUTOVAULT",
  },
  description: "Browse the AUTOVAULT automotive parts catalogue in Ghana.",
  icons: {
    icon: [
      { url: "/brand/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
  },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GH">
      <body>
        <OfflineSupport />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <header className="site-header">
          <div className="shell header-inner">
            <Link href="/" className="brand" aria-label="AUTOVAULT home">
              <Image
                src="/brand/horizontal.webp"
                width={1000}
                height={225}
                alt=""
                unoptimized
                preload
              />
            </Link>
            <nav aria-label="Main navigation">
              <Link href="/#catalogue">Browse parts</Link>
              <Link href="/vehicles" className="vehicle-nav">
                Vehicle search
              </Link>
              <Link href="/cart">
                <ShoppingCart size={17} aria-hidden /> Cart
              </Link>
              <Link href="/account">
                <UserRound size={17} aria-hidden /> Account
              </Link>
            </nav>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="shell footer-inner">
            <div className="footer-brand">
              <Image
                src="/brand/mono-dark.webp"
                width={640}
                height={148}
                alt="AUTOVAULT Automotive Parts"
                unoptimized
              />
              <span>Greater Accra, Ghana</span>
            </div>
            <Link href="/staff">Staff area</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
