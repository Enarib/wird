import { expect, test, type Browser, type Page } from "@playwright/test";

const total = (p: Page) => p.getByTestId("total");
const cercle = (p: Page) => p.getByRole("button", { name: /Compter 1/ });

async function seNommer(page: Page, nom: string) {
  await cercle(page).tap(); // le premier tap demande le nom, sans compter
  await page.getByLabel(/Pour que le groupe/).fill(nom);
  await page.getByRole("button", { name: "Commencer à compter" }).click();
  await expect(page.getByRole("button", { name: `${nom} : 0` })).toBeVisible();
}

async function creer(page: Page, objectif: string, nom = "Awa Diop") {
  await page.goto("/");
  await page.getByRole("button", { name: "Astaghfirullah" }).click();
  await page.getByLabel(/Objectif/).fill(objectif);
  await page.getByRole("button", { name: "Créer et partager" }).click();
  await expect(page.getByRole("link", { name: "Envoyer sur WhatsApp" })).toHaveAttribute("href", /z%2F[0-9a-f]{12}$/);
  await page.getByRole("button", { name: "Fermer" }).click();
  await seNommer(page, nom);
  return page.url();
}
const autreTelephone = async (browser: Browser, url: string) => {
  const page = await (await browser.newContext()).newPage();
  await page.goto(url);
  return page;
};

test("2 téléphones alimentent le même compteur jusqu'à l'objectif", async ({ page, browser }) => {
  const url = await creer(page, "150");
  const b = await autreTelephone(browser, url);
  await seNommer(b, "Modou Fall");
  for (let i = 0; i < 7; i++) await cercle(page).tap();
  await b.getByRole("button", { name: "+100" }).click();
  for (const p of [page, b]) await expect(total(p)).toHaveText("107", { timeout: 10_000 });
  await expect(page.getByRole("button", { name: "Awa Diop : 7" })).toBeVisible();

  await page.getByRole("button", { name: "Voir qui a compté" }).click();
  await expect(page.getByRole("listitem")).toHaveText(["Awa Diop (vous)7", "Modou Fall100"]);
  await page.getByRole("button", { name: "Fermer" }).click();

  await b.getByRole("button", { name: "Autre nombre" }).click();
  await b.getByLabel(/Combien/).fill("50");
  await b.getByRole("button", { name: "Ajouter au total" }).click();
  await expect(page.getByText(/Objectif atteint/)).toBeVisible({ timeout: 10_000 });
  await b.getByRole("button", { name: "Annuler +50" }).click();
  for (const p of [page, b]) await expect(total(p)).toHaveText("107", { timeout: 10_000 });
});

test("les taps faits sans réseau sont gardés puis envoyés une seule fois", async ({ page, browser }) => {
  const url = await creer(page, "1000");
  await page.context().setOffline(true);
  for (let i = 0; i < 5; i++) await cercle(page).tap();
  await expect(page.getByText(/Connexion perdue\. 5 gardés/)).toBeVisible({ timeout: 10_000 });
  await page.context().setOffline(false);
  await page.reload();
  await expect(total(page)).toHaveText("5");
  const b = await autreTelephone(browser, url);
  await expect(total(b)).toHaveText("5", { timeout: 10_000 });
});

test("réponse perdue : le paquet renvoyé n'est pas compté deux fois", async ({ page, browser }) => {
  const url = await creer(page, "1000");
  let perdues = 0;
  await page.route(/9000\/\.json/, async (route) => {
    if (route.request().method() !== "PATCH") return route.continue();
    if (perdues++ > 0) return route.continue();
    await route.fetch();
    await route.abort();
  });
  await page.getByRole("button", { name: "+33" }).click();
  await expect.poll(() => perdues, { timeout: 15_000 }).toBeGreaterThan(1);
  const b = await autreTelephone(browser, url);
  await expect(total(b)).toHaveText("33");
  await expect(total(page)).toHaveText("33");
});

test("on peut choisir Salatul Fatihi, sans objectif", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Salatul Fatihi" }).click();
  await page.getByRole("button", { name: "Créer et partager" }).click();
  await page.getByRole("button", { name: "Fermer" }).click();
  await expect(page.getByRole("heading", { name: "Salatul Fatihi" })).toBeVisible();
  await seNommer(page, "Awa Diop");
  await cercle(page).tap();
  await expect(total(page)).toHaveText("1");
});

test("le nom est retenu pour le zikr suivant et peut être changé", async ({ page }) => {
  await creer(page, "1000");
  await page.goto("/");
  await page.getByRole("button", { name: "Alhamdoulillah" }).click();
  await page.getByRole("button", { name: "Créer et partager" }).click();
  await page.getByRole("button", { name: "Fermer" }).click();
  await cercle(page).tap();
  await page.getByRole("button", { name: "Awa Diop : 1" }).click();
  await page.getByLabel(/Pour que le groupe/).fill("Awa D.");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await page.getByRole("button", { name: "Voir qui a compté" }).click();
  await expect(page.getByRole("listitem")).toHaveText(["Awa D. (vous)1"]);
});

test("lien inconnu et formulaire vide", async ({ page }) => {
  expect((await page.goto("/z/000000000000"))?.status()).toBe(404);
  await page.goto("/");
  await page.getByRole("button", { name: "Créer et partager" }).click();
  await expect(page.getByText("Écrivez le nom du zikr")).toBeVisible();
});

test("l'aperçu WhatsApp porte le nom du zikr et une image", async ({ page, request }) => {
  const html = await (await request.get(await creer(page, "1000"))).text();
  expect(html).toContain('property="og:title" content="Astaghfirullah, à plusieurs"');
  const image = html.match(/property="og:image" content="[^"]*?(\/opengraph-image[^"]*)"/)?.[1];
  expect((await request.get(image!)).headers()["content-type"]).toBe("image/png");
});

test("captures", async ({ page, browser }) => {
  await page.goto("/");
  await page.waitForTimeout(400);
  await page.screenshot({ path: "test-results/1-accueil.png" });
  await creer(page, "100000");
  await page.getByRole("button", { name: "Autre nombre" }).click();
  for (let i = 0; i < 6; i++) {
    if (i) await page.getByRole("button", { name: "Autre nombre" }).click();
    await page.getByLabel(/Combien/).fill("9850");
    await page.getByRole("button", { name: "Ajouter au total" }).click();
  }
  await page.waitForTimeout(500);
  await page.screenshot({ path: "test-results/2-compter.png" });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: "test-results/4-petit.png" });
  await expect(page.getByRole("button", { name: "Autre nombre" })).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 412, height: 839 });
  await page.getByRole("button", { name: "Partager" }).click();
  await page.screenshot({ path: "test-results/3-partage.png" });
  await page.getByRole("button", { name: "Fermer" }).click();
  await page.getByRole("button", { name: /Awa Diop :/ }).click();
  await page.screenshot({ path: "test-results/5-nom.png" });
  await page.getByRole("button", { name: "Fermer" }).click();
  const b = await autreTelephone(browser, page.url());
  await seNommer(b, "Modou Fall");
  await b.getByRole("button", { name: "+100" }).click();
  await expect(total(page)).toHaveText(/200$/, { timeout: 15_000 });
  await page.getByRole("button", { name: "Voir qui a compté" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(2);
  await page.screenshot({ path: "test-results/6-qui.png" });
});
