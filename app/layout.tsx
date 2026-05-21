import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { LoadingScreen } from "@/components/layout/LoadingScreen";
import { ScrollProgress } from "@/components/shared/ScrollProgress";
import { CursorGlow } from "@/components/shared/CursorGlow";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ElevateCS — Bangladesh's Student Tech Community",
    template: "%s | ElevateCS",
  },
  description:
    "ElevateCS empowers Bangladeshi students to master modern technology, build world-class portfolios, and break into the global tech industry. Join 3,000+ students today.",
  keywords: [
    "ElevateCS",
    "Bangladesh tech community",
    "student programming",
    "coding workshops Bangladesh",
    "tech career Bangladesh",
    "software engineering students",
    "Dhaka tech",
    "BUET students",
    "open source Bangladesh",
  ],
  authors: [{ name: "ElevateCS Team" }],
  creator: "ElevateCS",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://elevatecs.dev",
    siteName: "ElevateCS",
    title: "ElevateCS — Bangladesh's Student Tech Community",
    description:
      "Empowering Bangladeshi students to master modern technology and build careers they're proud of.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ElevateCS — Bangladesh's Student Tech Community",
    description: "Empowering Bangladeshi students to master modern tech.",
    creator: "@elevatecs",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#030305",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased bg-[#030305] text-zinc-100`}>
        <LoadingScreen />
        <ScrollProgress />
        <CursorGlow />
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
