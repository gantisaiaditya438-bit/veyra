import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { MotionConfig } from "motion/react";
import "./globals.css";

const inter = localFont({
  src: "./fonts/Inter-Variable.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

const spaceGrotesk = localFont({
  src: "./fonts/SpaceGrotesk-Variable.woff2",
  variable: "--font-space-grotesk",
  weight: "300 700",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "VEYRA — Experience Never Retires.",
    template: "%s · VEYRA",
  },
  description:
    "Connect with experienced professionals, discover opportunities, and turn expertise into meaningful collaborations. Where experience continues.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  openGraph: {
    title: "VEYRA — Experience Never Retires.",
    description:
      "A professional experience network connecting seasoned experts, founders, students, and businesses.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#080B16",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${spaceGrotesk.variable} dark`}
    >
      <body className="min-h-screen bg-[#080B16] text-[#F5F7FF] antialiased">
        <MotionConfig reducedMotion="user">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-[#54E5FF] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#080B16]"
          >
            Skip to main content
          </a>
          {children}
        </MotionConfig>
      </body>
    </html>
  );
}
