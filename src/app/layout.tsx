import type { Metadata, Viewport } from "next";
import { Inter, Shippori_Mincho } from "next/font/google";
import { ServiceWorkerRegistration } from "@/components/service-worker-registration";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteHeader } from "@/games/sudoku/components/site-header";
import "@/styles/globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Title, headings, digits and times (design-system.md). Not a variable font: weights listed.
const shipporiMincho = Shippori_Mincho({
  variable: "--font-shippori-mincho",
  weight: ["500", "600", "700"],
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
      className={`${inter.variable} ${shipporiMincho.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-ground text-ink">
        {/* Dark first (owner, 2026-12-04); the toggle still switches, and the choice is kept. */}
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <SiteHeader />
          {children}
          <footer className="flex justify-center px-5 pt-4 pb-6">
            <a
              href="https://tinkertogether.studio"
              className="flex h-touch items-center text-xs tracking-wider text-ink-muted outline-none hover:text-ink focus-visible:outline-2 focus-visible:outline-moss"
            >
              Built by Tinker Together
            </a>
          </footer>
          <Toaster />
          <ServiceWorkerRegistration />
        </ThemeProvider>
      </body>
    </html>
  );
}
