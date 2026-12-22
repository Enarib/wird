import { beforeEach, expect, test, vi } from "vitest";
import { ajouterLot, annulerLot, enAttente, lire, prendre, retirer, taper } from "../lib/file";
import { BRINS, brinsTisses, cible } from "../lib/natte";

beforeEach(() => {
  const m = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  });
});

test("les taps se regroupent, sauf dans un paquet déjà parti", () => {
  taper("z"); taper("z");
  const op = prendre("z")!;
  expect(op).toMatchObject({ type: "ajout", n: 2 });
  taper("z");
  expect(lire("z").file.map((o) => o.n)).toEqual([2, 1]);
  retirer("z", op);
  expect(enAttente(lire("z"))).toBe(1);
  expect(lire("z").part).toBe(3);
});

test("annuler un lot pas encore envoyé ne laisse aucune trace", () => {
  taper("z"); ajouterLot("z", 33);
  annulerLot("z");
  expect(lire("z")).toMatchObject({ part: 1, dernierLot: null });
  expect(enAttente(lire("z"))).toBe(1);
});

test("annuler un lot déjà envoyé demande son retrait au serveur", () => {
  ajouterLot("z", 33);
  retirer("z", prendre("z")!);
  annulerLot("z");
  expect(enAttente(lire("z"))).toBe(-33);
  expect(prendre("z")).toMatchObject({ type: "annulation", n: 33 });
});

test("annuler un lot en cours d'envoi garde les 2 opérations dans l'ordre", () => {
  ajouterLot("z", 33);
  prendre("z");
  annulerLot("z");
  expect(lire("z").file.map((o) => o.type)).toEqual(["ajout", "annulation"]);
  expect(enAttente(lire("z"))).toBe(0);
});

test("la natte n'est pleine qu'à l'objectif", () => {
  expect(brinsTisses(0, 100_000)).toBe(0);
  expect(brinsTisses(1, 100_000)).toBe(1);
  expect(brinsTisses(99_999, 100_000)).toBe(BRINS - 1);
  expect(brinsTisses(100_000, 100_000)).toBe(BRINS);
  expect([cible(0, null), cible(100, null), cible(5, 33)]).toEqual([100, 1000, 33]);
});
