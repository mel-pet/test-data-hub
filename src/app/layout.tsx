import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Suspense } from "react";
import Clouds from "@/components/Clouds";
import { TopBarPlaceholder } from "@/components/TopBar";
import TopBarLoader from "@/components/TopBarLoader";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MediaNeed",
  description: "Test data for testing: images, videos and audio files of different formats and sizes.",
  // Hidden from search engines while in development (GEN-5).
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={geistSans.variable}>
      <body>
        <Clouds place="sky" />
        <Suspense fallback={<TopBarPlaceholder />}>
          <TopBarLoader />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
