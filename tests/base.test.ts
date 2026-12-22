import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, expect, test } from "vitest";
import { executer, ouvrirBase } from "../lib/demo";
import type { Zikr } from "../lib/types";

let db: PGlite;
beforeAll(async () => { db = await ouvrirBase(); }, 30_000);

const creer = async (nom = "Astaghfirullah", objectif: number | null = 1000) =>
  (await executer(db, "wird_creer", { p_nom: nom, p_objectif: objectif })) as Zikr;
const ajouter = (id: string, n: number, ajout: string = crypto.randomUUID()) =>
  executer(db, "wird_ajouter", { p_id: id, p_ajout: ajout, p_n: n });

test("les ajouts de plusieurs personnes s'additionnent", async () => {
  const z = await creer();
  await Promise.all(Array.from({ length: 50 }, () => ajouter(z.id, 33)));
  expect(await executer(db, "wird_lire", { p_id: z.id })).toEqual({ ...z, total: 1650 });
});

test("un paquet renvoyé n'est compté qu'une fois", async () => {
  const z = await creer();
  const a = crypto.randomUUID();
  await ajouter(z.id, 100, a);
  expect((await ajouter(z.id, 100, a))?.total).toBe(100);
});

test("annuler retire le lot, une seule fois, et seulement sur son zikr", async () => {
  const [z, autre] = [await creer(), await creer()];
  const a = crypto.randomUUID();
  await ajouter(z.id, 100, a);
  await ajouter(z.id, 5);
  await executer(db, "wird_annuler", { p_id: autre.id, p_ajout: a });
  await executer(db, "wird_annuler", { p_id: z.id, p_ajout: a });
  const fin = await executer(db, "wird_annuler", { p_id: z.id, p_ajout: a });
  expect(fin?.total).toBe(5);
  expect((await executer(db, "wird_lire", { p_id: autre.id }))?.total).toBe(0);
});

test("les valeurs invalides sont refusées", async () => {
  const z = await creer("Salatoul Fatiha", null);
  expect(z.objectif).toBeNull();
  await expect(ajouter(z.id, -5)).rejects.toThrow();
  await expect(ajouter(z.id, 10_001)).rejects.toThrow();
  await expect(ajouter("inconnu", 1)).rejects.toThrow();
  await expect(creer("   ")).rejects.toThrow();
  expect(await executer(db, "wird_lire", { p_id: "inconnu" })).toBeNull();
});

test("les tables sont fermées au public", async () => {
  await expect(db.query("select * from public.wird_zikrs")).rejects.toThrow(/permission denied/);
  await expect(db.query("update public.wird_zikrs set total = 0")).rejects.toThrow(/permission denied/);
});
