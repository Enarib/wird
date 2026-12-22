"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Garde la page courante et ses fichiers, pour la rouvrir sans réseau (voir public/sw.js). */
export function HorsLigne() {
  const page = usePathname();
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const minuteur = setTimeout(async () => {
      try {
        await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
        const { active } = await navigator.serviceWorker.ready;
        const fichiers = performance
          .getEntriesByType("resource")
          .map((r) => r.name)
          .filter((u) => u.startsWith(`${location.origin}/_next/static/`));
        active?.postMessage({ page, fichiers });
      } catch (e) {
        console.warn("Mode hors connexion indisponible", e);
      }
    }, 1500);
    return () => clearTimeout(minuteur);
  }, [page]);
  return null;
}
