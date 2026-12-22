import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Suspense } from "react";
import CloudBackground from "@/components/CloudBackground";
import TopBarLoader from "@/components/TopBarLoader";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Test Data Hub",
  description: "Test data for testing: images, videos and audio files of different formats and sizes.",
  // Hidden from search engines while in development (GEN-5).
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={geistSans.variable}>
      <body>
        <CloudBackground />
        <Suspense fallback={null}>
          <TopBarLoader />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
