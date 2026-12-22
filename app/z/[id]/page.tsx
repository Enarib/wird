import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Compteur } from "@/composants/compteur";
import { lireZikr as lireBase } from "@/lib/base";
import { nombre } from "@/lib/nombre";

export const dynamic = "force-dynamic";

const lireZikr = cache(lireBase);

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const zikr = await lireZikr((await params).id);
  if (!zikr) return { title: "Zikr introuvable" };
  const description = zikr.objectif
    ? `Objectif : ${nombre(zikr.objectif)}. Ouvrez le lien et comptez avec nous.`
    : "Ouvrez le lien et comptez avec nous.";
  return {
    title: `${zikr.nom}, à plusieurs`,
    description,
    openGraph: { title: `${zikr.nom}, à plusieurs`, description, siteName: "Wird", locale: "fr_SN", type: "website", images: ["/opengraph-image"] },
    robots: { index: false },
  };
}

export default async function PageZikr({ params, searchParams }: Props) {
  const zikr = await lireZikr((await params).id);
  if (!zikr) notFound();
  return <Compteur zikr={zikr} nouveau={"nouveau" in (await searchParams)} />;
}
