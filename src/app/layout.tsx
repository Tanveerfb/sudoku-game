import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter, Shippori_Mincho } from "next/font/google";
import Link from "next/link";
import { ServiceWorkerRegistration } from "@/components/service-worker-registration";
import { Toaster } from "@/components/ui/sonner";
import { ActivityLog } from "@/games/sudoku/components/activity-log";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import "@/styles/globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Title, headings and board digits (design-system.md). Not a variable font: weights listed.
const shipporiMincho = Shippori_Mincho({
  variable: "--font-shippori-mincho",
  weight: ["500", "600", "700"],
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sudoku",
  description: "A classic Sudoku puzzle game",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Sudoku",
  },
};

export const viewport: Viewport = {
  // The app opens dark whatever the system says, so the browser chrome matches dark (--ground).
  themeColor: "#121412",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${shipporiMincho.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ground text-ink">
        {/* Dark first (owner, 2026-12-04); the toggle still switches, and the choice is kept. */}
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          {/* Navigation header */}
          <header className="w-full border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
            <nav className="mx-auto flex items-center justify-between px-4 py-3 max-w-lg">
              <Link
                href="/"
                className="text-lg font-bold text-gray-900 tracking-tight hover:text-gray-700 transition-colors dark:text-gray-100 dark:hover:text-gray-300"
              >
                Sudoku
              </Link>
              <div className="flex items-center gap-4">
                <ActivityLog />
                <Link
                  href="/leaderboard"
                  className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors dark:text-gray-400 dark:hover:text-gray-100"
                >
                  Leaderboard
                </Link>
                <ThemeToggle />
              </div>
            </nav>
          </header>

          {children}
          <Toaster position="top-center" richColors />
          <ServiceWorkerRegistration />
        </ThemeProvider>
      </body>
    </html>
  );
}
