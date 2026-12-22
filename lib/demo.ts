import { readFile } from "node:fs/promises";
import path from "node:path";
import type { PGlite } from "@electric-sql/pglite";
import type { Fonction, Zikr } from "./types";

// Mode démo : un vrai Postgres en mémoire qui exécute la vraie migration.
// Les données disparaissent quand le serveur s'arrête.
const PARAMS: Record<Fonction, string[]> = {
  wird_lire: ["p_id"],
  wird_creer: ["p_nom", "p_objectif"],
  wird_ajouter: ["p_id", "p_ajout", "p_n"],
  wird_annuler: ["p_id", "p_ajout"],
};

export const estFonction = (fn: string): fn is Fonction => Object.hasOwn(PARAMS, fn);

export async function ouvrirBase(): Promise<PGlite> {
  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite();
  await db.exec("create role anon; create role authenticated;");
  await db.exec(
    await readFile(path.join(process.cwd(), "supabase/migrations/20261222000000_wird.sql"), "utf8"),
  );
  await db.exec("set role anon;");
  return db;
}

export async function executer(
  db: PGlite,
  fn: Fonction,
  args: Record<string, unknown>,
): Promise<Zikr | null> {
  const noms = PARAMS[fn];
  const appel = noms.map((nom, i) => `${nom} => $${i + 1}`).join(", ");
  const { rows } = await db.query<{ r: Zikr | null }>(
    `select public.${fn}(${appel}) as r`,
    noms.map((nom) => args[nom] ?? null),
  );
  return rows[0]?.r ?? null;
}

const partage = globalThis as typeof globalThis & { __wirdDemo?: Promise<PGlite> };

export async function appelerDemo(fn: Fonction, args: Record<string, unknown>) {
  partage.__wirdDemo ??= ouvrirBase();
  return executer(await partage.__wirdDemo, fn, args);
}
