import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Tabs } from "@/components/ui/Tabs";
import { SessionManager } from "@/components/widgets/SessionManager/SessionManager";
import { UserMenu } from "@/components/widgets/UserMenu/UserMenu";
import { Suspense } from "react";
import { ToastProvider } from "@/components/widgets/ToastProvider/ToastProvider";
import { ThemeInitScript } from "@/components/widgets/ThemeInitScript/ThemeInitScript";
import { MobileMenu } from "@/components/widgets/MobileMenu/MobileMenu";
import { DesktopMenu } from "@/components/widgets/DesktopMenu/DesktopMenu";
import { CompareCountBadge } from "@/components/widgets/Compare/CompareCountBadge";
import { CompareCountSync } from "@/components/widgets/Compare/CompareCountSync";
import { CompareHeaderLink } from "@/components/widgets/Compare/CompareHeaderLink";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "App Grabber",
  description:
    "Search any app and compare the results from different app stores",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const NAV_ITEMS = [
  { href: "/", label: "Поиск" },
  { href: "/compare", label: "Сравнение", badge: <CompareCountBadge /> },
  { href: "/statuses", label: "Состояния", disabled: true },
];

const themeScript = `(function(){try{
  var s=localStorage.getItem('theme');
  var d=window.matchMedia('(prefers-color-scheme: dark)').matches;
  var dark=s==='dark'||((s==='system'||!s)&&d);
  document.documentElement.classList.toggle('dark',dark);
}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <ThemeInitScript script={themeScript} />
        <header className="sticky top-0 z-10 h-[calc(4rem+env(safe-area-inset-top))] border-b border-border bg-surface pt-[env(safe-area-inset-top)]">
          <div className="mx-auto flex h-full w-full max-w-7xl items-center gap-3 px-4 sm:gap-4 sm:px-8 lg:gap-10 lg:px-16">
            <div className="flex min-w-0 items-center gap-2 sm:gap-4">
              <Image
                src="/icon.svg"
                width={32}
                height={32}
                alt="App Grabber Icon"
                className="shrink-0"
              />
              <Link
                href="/"
                className="hidden self-center whitespace-nowrap text-[20px] font-medium text-foreground hover:text-accent transition-colors sm:inline"
              >
                App Grabber
              </Link>
            </div>
            <Suspense fallback={null}>
              <Tabs items={NAV_ITEMS} className="hidden lg:flex" />
            </Suspense>
            <div className="ml-auto flex items-center gap-3 sm:gap-4">
              <CompareHeaderLink className="lg:hidden" />
              <UserMenu />
              <MobileMenu items={NAV_ITEMS} />
              <DesktopMenu items={NAV_ITEMS} />
            </div>
          </div>
        </header>
        <ToastProvider>{children}</ToastProvider>

        <SessionManager />
        <CompareCountSync />

        <footer></footer>
      </body>
    </html>
  );
}
