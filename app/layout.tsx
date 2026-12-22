import type { Metadata, Viewport } from "next";
import { Amiri, Manrope } from "next/font/google";
import { HorsLigne } from "@/composants/hors-ligne";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });

// Chargée seulement quand un texte arabe s'affiche.
const amiri = Amiri({ variable: "--font-amiri", weight: "400", subsets: ["arabic"], preload: false });

const description = "Créez un zikr, partagez le lien et comptez ensemble. Sans compte.";

const hote = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? (hote ? `https://${hote}` : "http://localhost:3000"),
  ),
  title: "Wird, le zikr à plusieurs",
  description,
  appleWebApp: { capable: true, title: "Wird", statusBarStyle: "default" },
  openGraph: { siteName: "Wird", locale: "fr_SN", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${manrope.variable} ${amiri.variable} antialiased`}>
      <body>
        {children}
        <HorsLigne />
      </body>
    </html>
  );
}
