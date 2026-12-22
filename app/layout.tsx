import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Manrope } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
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

export const viewport: Viewport = { themeColor: "#1f2a5a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${bricolage.variable} ${manrope.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
