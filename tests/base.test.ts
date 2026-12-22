import { beforeEach, expect, test, vi } from "vitest";
import { creer, ecrirePart, inscrire, lirePart, lireParticipants, lireZikr, Refus } from "../lib/base";
import { hexa } from "../lib/hasard";
import { ajouterLot, annulerLot, choisirNom, lire, modifier, taper } from "../lib/local";
import { avancement, cible } from "../lib/nombre";
import { envoyer } from "../lib/synchro";
import { MODELES, texteDe } from "../lib/zikrs";

// Contre l'émulateur officiel, avec les vraies règles de database.rules.json.
const brute = (chemin: string, method = "GET", corps?: unknown) =>
  fetch(`http://127.0.0.1:9000/${chemin}.json?ns=demo-wird-default-rtdb`, {
    method,
    body: corps === undefined ? undefined : JSON.stringify(corps),
  }).then((r) => r.status);
const personne = async (id: string, nom = "Awa Diop") => {
  const moi = { pub: hexa(8), cle: hexa(16) };
  await inscrire(id, moi, nom);
  return moi;
};
const total = async (id: string) => (await lireZikr(id))?.total;

beforeEach(() => {
  const m = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  });
});

test("50 téléphones en même temps : aucun ajout perdu", async () => {
  const id = await creer({ nom: "Astaghfirullah", objectif: 1000 });
  await Promise.all(Array.from({ length: 50 }, async () => ecrirePart(id, await personne(id), 0, 33)));
  expect(await lireZikr(id)).toMatchObject({ id, nom: "Astaghfirullah", objectif: 1000, total: 1650 });
});

test("compter, envoyer, annuler", async () => {
  const id = await creer({ nom: "Salatul Fatihi" });
  choisirNom(id, "Modou Fall");
  taper(id);
  taper(id);
  ajouterLot(id, 33);
  await envoyer(id);
  expect(lire(id)).toMatchObject({ part: 35, envoye: 35, total: 35 });
  annulerLot(id);
  await envoyer(id);
  expect(lire(id)).toMatchObject({ part: 2, envoye: 2, total: 2, dernierLot: null });
  choisirNom(id, "Modou F.");
  await envoyer(id);
  expect(await lireParticipants(id)).toEqual([{ pub: lire(id).pub, nom: "Modou F.", n: 2 }]);
});

test("réponse perdue : le même envoi n'est compté qu'une fois", async () => {
  const id = await creer({ nom: "Astaghfirullah" });
  choisirNom(id, "Awa Diop");
  ajouterLot(id, 100);
  await inscrire(id, lire(id), "Awa Diop");
  await ecrirePart(id, lire(id), 0, 100); // enregistré, mais le téléphone ne le sait pas
  taper(id);
  await envoyer(id);
  expect(await total(id)).toBe(101);
  expect(await lirePart(id, lire(id).pub)).toBe(101);
});

test("un gros retard part en plusieurs fois", async () => {
  const id = await creer({ nom: "Astaghfirullah" });
  choisirNom(id, "Awa Diop");
  modifier(id, { part: 25_000 });
  await envoyer(id);
  expect(await total(id)).toBe(25_000);
});

test("chaque modèle s'enregistre avec son texte, et un zikr libre avec le sien", async () => {
  for (const m of MODELES) {
    const { arabe, phonetique, francais } = m;
    expect(await lireZikr(await creer(m))).toMatchObject({ nom: m.nom, arabe, phonetique, francais });
  }
  const libre = await lireZikr(await creer({ nom: "Hasbounallah", arabe: "حسبنا الله", francais: "" }));
  expect(libre).toMatchObject({ arabe: "حسبنا الله", francais: null });
  await expect(creer({ nom: "X", arabe: "x".repeat(1001) })).rejects.toThrow(Refus);
});

test("un zikr créé avant les textes reprend celui du modèle du même nom", () => {
  const vide = { arabe: null, phonetique: null, francais: null };
  expect(texteDe({ nom: "Astaghfirullah", ...vide })?.francais).toBe("Je demande pardon à Allah.");
  expect(texteDe({ nom: "Autre", ...vide })).toBeNull();
});

test("les règles refusent la triche", async () => {
  const id = await creer({ nom: "Astaghfirullah", objectif: 1000 });
  const [awa, modou] = [await personne(id), await personne(id, "Modou Fall")];
  await ecrirePart(id, awa, 0, 10);
  const inc = (n: number) => ({ ".sv": { increment: n } });
  const A = `participants/${id}/${awa.pub}`;
  const B = `participants/${id}/${modou.pub}`;
  const T = `zikrs/${id}/total`;
  const M = `marques/${id}`;
  const cree = { ".sv": "timestamp" };
  const parAwa = { p: awa.pub, c: awa.cle, t: cree };
  const parModou = { p: modou.pub, c: modou.cle, t: cree };
  const refus: [string, string, unknown][] = [
    [T, "PUT", 0], // total seul
    [T, "PUT", 999],
    [`zikrs/${id}/nom`, "PUT", "Autre"],
    [`zikrs/${id}/arabe`, "PUT", "Autre texte"],
    [`zikrs/${id}`, "DELETE", undefined],
    [`${A}/n`, "PUT", 500], // part seule
    [A, "DELETE", undefined],
    ["", "PATCH", { [`${A}/n`]: 20, [T]: inc(500), [M]: parAwa }],
    ["", "PATCH", { [`${A}/n`]: 20, [`${B}/n`]: 10, [T]: inc(10), [M]: parAwa }],
    // Modou se fait passer pour Awa
    ["", "PATCH", { [`${A}/n`]: 20, [T]: inc(10), [M]: parModou }],
    ["", "PATCH", { [`${A}/n`]: 20, [T]: inc(10), [M]: { p: awa.pub, c: modou.cle, t: cree } }],
    ["", "PATCH", { [`${A}/nom`]: "Volé", [M]: { p: awa.pub, c: modou.cle, t: cree } }],
    ["", "PATCH", { [`${A}/nom`]: "Volé", [`cles/${id}/${awa.pub}`]: modou.cle, [M]: { p: awa.pub, c: modou.cle, t: cree } }],
    // La preuve laissée par la dernière écriture d'Awa ne sert à personne
    [`${A}/nom`, "PUT", "Volé"],
    ["", "PATCH", { [`${A}/n`]: 20, [T]: inc(10) }],
    ["", "PATCH", { [`${A}/n`]: 20, [T]: inc(10), [M]: { ...parAwa, t: 1 } }],
    [`cles/${id}/${awa.pub}`, "DELETE", undefined],
    // Sans clé enregistrée, ou sans nom
    ["", "PATCH", { [`participants/${id}/${hexa(8)}/nom`]: "X", [M]: parAwa }],
    ["", "PATCH", { [M]: "x" }],
    [`zikrs/${hexa(6)}`, "PUT", { nom: "X", total: 500, cree }],
    [`zikrs/${hexa(6)}`, "PUT", { nom: "X", total: 0, cree, pub: "spam" }],
  ];
  for (const [chemin, methode, corps] of refus) {
    expect(await brute(chemin, methode, corps), `${methode} ${chemin} ${JSON.stringify(corps)}`).toBe(401);
  }
  for (const n of [10_001, -5, 1.5]) await expect(ecrirePart(id, modou, 0, n)).rejects.toThrow(Refus);
  await expect(ecrirePart(id, { pub: hexa(8), cle: hexa(16) }, 0, 5)).rejects.toThrow(Refus);
  await expect(personne(hexa(6))).rejects.toThrow(Refus);
  await expect(personne(id, "  ")).rejects.toThrow(Refus);
  await expect(personne(id, "x".repeat(41))).rejects.toThrow(Refus);
  await expect(creer({ nom: "   " })).rejects.toThrow(Refus);
  await expect(creer({ nom: "x".repeat(81) })).rejects.toThrow(Refus);
  expect(await lireZikr(id)).toMatchObject({ nom: "Astaghfirullah", total: 10 });
  expect(await lirePart(id, awa.pub)).toBe(10);
  expect((await lireParticipants(id)).map((p) => p.nom).sort()).toEqual(["Awa Diop", "Modou Fall"]);
});

test("ni les zikr ni les clés ne sont lisibles en liste", async () => {
  const id = await creer({ nom: "Astaghfirullah" });
  const { pub } = await personne(id);
  for (const c of ["", "zikrs", "participants", "cles", `cles/${id}`, `cles/${id}/${pub}`, `marques/${id}`]) {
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
