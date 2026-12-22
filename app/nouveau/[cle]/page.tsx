import type { Metadata } from "next";
import { Creer } from "@/composants/creer";
import { MODELES } from "@/lib/zikrs";

const LIBRE = "mon-zikr";

export const dynamicParams = false;
export const generateStaticParams = () => [...MODELES.map(({ cle }) => ({ cle })), { cle: LIBRE }];

type Props = { params: Promise<{ cle: string }> };
const trouver = async ({ params }: Props) => {
  const { cle } = await params;
  return MODELES.find((m) => m.cle === cle) ?? null;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: `${(await trouver(props))?.nom ?? "Mon zikr"}, nouveau zikr` };
}

export default async function PageNouveau(props: Props) {
  return <Creer modele={await trouver(props)} />;
}
