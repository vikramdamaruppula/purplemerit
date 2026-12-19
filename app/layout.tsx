import type { Metadata } from "next";
import { DM_Sans, Figtree, Geist, Geist_Mono, Urbanist } from "next/font/google";
import { RouteGuard } from "@/components/auth/RouteGuard";
import "../styles/colors.css";
import "../styles/tokens.css";
import "../styles/typography.css";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const urbanist = Urbanist({
  variable: "--font-urbanist",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Creators.app — Creator Bookings & Website Studio",
  description:
    "Manage 1:1 bookings, availability, and customize your creator website.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-accent="purple"
      data-font="geist"
      className={`${geistSans.variable} ${geistMono.variable} ${figtree.variable} ${dmSans.variable} ${urbanist.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <RouteGuard>{children}</RouteGuard>
      </body>
    </html>
  );
}
