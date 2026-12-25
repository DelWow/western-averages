import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import localFont from "next/font/local";
import Script from "next/script";
import { headers } from "next/headers";
import "./globals.css";
import Footer from "./components/Footer";
import { siteDescription, siteUrl } from "@/lib/site";
import MicrosoftClarity from "./components/MicrosoftClarity";

const sourceSans = localFont({
  src: "./fonts/source-sans-3/latin.woff2",
  variable: "--font-source-sans",
  weight: "300 700",
});

const sourceSerif = localFont({
  src: "./fonts/source-serif-4/latin.woff2",
  variable: "--font-source-serif",
  weight: "400 700",
  adjustFontFallback: "Times New Roman",
});

const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const clarityProjectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;
const isProduction = process.env.NODE_ENV === "production";
const validGaMeasurementId =
  isProduction && gaMeasurementId && /^G-[A-Z0-9]+$/.test(gaMeasurementId)
    ? gaMeasurementId
    : null;
const validClarityProjectId =
  isProduction && clarityProjectId && /^[a-z0-9]+$/.test(clarityProjectId)
    ? clarityProjectId
    : null;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Western Averages | Western University course averages",
  description: siteDescription,
  openGraph: {
    siteName: "Western Averages",
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang="en">
      <body
        className={`${sourceSans.variable} ${sourceSerif.variable} flex flex-col antialiased`}
      >
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          strategy="lazyOnload"
          nonce={nonce}
        />
        {children}
        <Footer />
        {validGaMeasurementId && (
          <GoogleAnalytics gaId={validGaMeasurementId} nonce={nonce} />
        )}
        {validClarityProjectId && (
          <MicrosoftClarity projectId={validClarityProjectId} nonce={nonce} />
        )}
      </body>
    </html>
  );
}
