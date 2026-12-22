import { beforeEach, expect, test, vi } from "vitest";
import { creer, ecrirePart, lirePart, lireZikr, Refus } from "../lib/base";
import { hexa } from "../lib/hasard";
import { ajouterLot, annulerLot, lire, modifier, taper } from "../lib/local";
import { avancement, cible } from "../lib/nombre";
import { envoyer } from "../lib/synchro";

// Contre l'émulateur officiel, avec les vraies règles de database.rules.json.
const brute = (chemin: string, method = "GET", corps?: unknown) =>
  fetch(`http://127.0.0.1:9000/${chemin}.json?ns=demo-wird-default-rtdb`, {
    method,
    body: corps === undefined ? undefined : JSON.stringify(corps),
  }).then((r) => r.status);
const total = async (id: string) => (await lireZikr(id))?.total;

beforeEach(() => {
  const m = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  });
});

test("50 téléphones en même temps : aucun ajout perdu", async () => {
  const id = await creer("Astaghfirullah", 1000);
  await Promise.all(Array.from({ length: 50 }, () => ecrirePart(id, hexa(16), 0, 33)));
  expect(await lireZikr(id)).toEqual({ id, nom: "Astaghfirullah", objectif: 1000, total: 1650 });
});

test("compter, envoyer, annuler", async () => {
  const id = await creer("Salatoul Fatiha", null);
  taper(id);
  taper(id);
  ajouterLot(id, 33);
  await envoyer(id);
  expect(lire(id)).toMatchObject({ part: 35, envoye: 35, total: 35 });
  annulerLot(id);
  await envoyer(id);
  expect(lire(id)).toMatchObject({ part: 2, envoye: 2, total: 2, dernierLot: null });
});

test("réponse perdue : le même envoi n'est compté qu'une fois", async () => {
  const id = await creer("Astaghfirullah", null);
  ajouterLot(id, 100);
  await ecrirePart(id, lire(id).tel, 0, 100); // enregistré, mais le téléphone ne le sait pas
  taper(id);
  await envoyer(id);
  expect(await total(id)).toBe(101);
  expect(await lirePart(id, lire(id).tel)).toBe(101);
});

test("un gros retard part en plusieurs fois", async () => {
  const id = await creer("Astaghfirullah", null);
  modifier(id, { part: 25_000 });
  await envoyer(id);
  expect(await total(id)).toBe(25_000);
});

test("les règles refusent la triche", async () => {
  const id = await creer("Astaghfirullah", 1000);
  const [tel, autre] = [hexa(16), hexa(16)];
  await ecrirePart(id, tel, 0, 10);
  const inc = (n: number) => ({ ".sv": { increment: n } });
  const P = `parts/${id}`;
  const T = `zikrs/${id}/total`;
  const M = `marques/${id}`;
  const cree = { ".sv": "timestamp" };
  const refus: [string, string, unknown][] = [
    [T, "PUT", 0], // total seul
    [T, "PUT", 999],
    [`zikrs/${id}/nom`, "PUT", "Autre"],
    [`zikrs/${id}`, "DELETE", undefined],
    [`${P}/${tel}`, "PUT", 500], // part seule
    [`${P}/${tel}`, "DELETE", undefined],
    ["", "PATCH", { [`${P}/${tel}`]: 20, [T]: inc(500), [M]: tel }],
    ["", "PATCH", { [`${P}/${tel}`]: 20, [T]: inc(10), [M]: autre }],
    ["", "PATCH", { [`${P}/${tel}`]: 20, [`${P}/${autre}`]: 10, [T]: inc(10), [M]: tel }],
    [`zikrs/${hexa(6)}`, "PUT", { nom: "X", total: 500, cree }],
    [`zikrs/${hexa(6)}`, "PUT", { nom: "X", total: 0, cree, pub: "spam" }],
  ];
  for (const [chemin, methode, corps] of refus) {
    expect(await brute(chemin, methode, corps), `${methode} ${chemin} ${JSON.stringify(corps)}`).toBe(401);
  }
  await expect(ecrirePart(id, autre, 0, 10_001)).rejects.toThrow(Refus);
  await expect(ecrirePart(id, autre, 0, -5)).rejects.toThrow(Refus);
  await expect(ecrirePart(id, autre, 0, 1.5)).rejects.toThrow(Refus);
  await expect(ecrirePart(hexa(6), autre, 0, 5)).rejects.toThrow(Refus);
  await expect(creer("   ", null)).rejects.toThrow(Refus);
  await expect(creer("x".repeat(81), null)).rejects.toThrow(Refus);
  expect(await total(id)).toBe(10);
});

test("rien n'est listable", async () => {
  const id = await creer("Astaghfirullah", null);
  for (const c of ["", "zikrs", "parts", "marques", `parts/${id}`, `marques/${id}`]) {
    expect(await brute(c), c).toBe(401);
  }
});

test("le cercle n'est plein qu'à l'objectif", () => {
  expect(avancement(0, 100_000)).toBe(0);
  expect(avancement(1, 100_000)).toBeGreaterThan(0);
  expect(avancement(50_000, 100_000)).toBe(0.5);
  expect(avancement(99_999, 100_000)).toBeLessThan(1);
  expect(avancement(150_000, 100_000)).toBe(1);
  expect([cible(0, null), cible(100, null), cible(5, 33)]).toEqual([100, 1000, 33]);
});
