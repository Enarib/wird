import type { Viewport } from "next";
import { Accueil } from "@/composants/accueil";

export const viewport: Viewport = { themeColor: "#0b7a4b" };

export default function PageAccueil() {
  return <Accueil />;
}
