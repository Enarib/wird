import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });

const description = "Créez un zikr, partagez le lien et comptez ensemble. Sans compte.";

const hote = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? (hote ? `https://${hote}` : "http://localhost:3000"),
  ),
  title: "Wird, le zikr à plusieurs",
  description,
  openGraph: { siteName: "Wird", locale: "fr_SN", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${manrope.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
