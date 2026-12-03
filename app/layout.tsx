import type React from "react";
import { Suspense } from "react";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { ReferralCaptureClient } from "./ReferralCaptureClient";

const beVietnamPro = localFont({
  src: [
    { path: "../public/fonts/be-vietnam-pro-400.woff2", weight: "400" },
    { path: "../public/fonts/be-vietnam-pro-500.woff2", weight: "500" },
    { path: "../public/fonts/be-vietnam-pro-600.woff2", weight: "600" },
    { path: "../public/fonts/be-vietnam-pro-700.woff2", weight: "700" },
    { path: "../public/fonts/be-vietnam-pro-800.woff2", weight: "800" },
  ],
  variable: "--font-be-vietnam",
  display: "swap",
  preload: false,
});

const lora = localFont({
  src: [
    {
      path: "../public/fonts/lora-italic.woff2",
      weight: "400 700",
      style: "italic",
    },
  ],
  variable: "--font-recap-display",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Xuân Tình Nguyện 2026",
  description: "Chiến dịch tình nguyện mùa xuân 2026",
  icons: {
    icon: "/final_main_logo.png",
  },
  generator: "v0.app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body
        className={`${beVietnamPro.className} ${beVietnamPro.variable} ${lora.variable} antialiased`}
      >
        <Suspense fallback={null}>
          <ReferralCaptureClient />
        </Suspense>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
