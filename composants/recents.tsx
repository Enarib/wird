"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { brutRecents, type Recent } from "@/lib/recents";

const rien = () => () => {};

export function Recents() {
  const liste = JSON.parse(useSyncExternalStore(rien, brutRecents, () => "[]")) as Recent[];
  if (!liste.length) return null;
  return (
    <section className="mt-12">
      <h2 className="font-titre text-xl font-bold">Vos zikr sur ce téléphone</h2>
      <ul className="mt-2 divide-y divide-voile">
        {liste.map((r) => (
          <li key={r.id}>
            <Link href={`/z/${r.id}`} dir="auto" className="flex min-h-14 items-center text-lg font-semibold break-words">
              {r.nom}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
