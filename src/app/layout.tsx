import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Suspense } from "react";
import TopBarLoader from "@/components/TopBarLoader";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Test Data Hub",
  description: "Test data for testing: images, videos and audio files of different formats and sizes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={geistSans.variable}>
      <body>
        <Suspense fallback={null}>
          <TopBarLoader />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
