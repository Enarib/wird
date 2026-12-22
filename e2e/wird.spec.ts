import { expect, test, type Browser, type Page } from "@playwright/test";

const total = (p: Page) => p.getByTestId("total");
const cercle = (p: Page) => p.getByRole("button", { name: /Compter 1/ });

async function seNommer(page: Page, nom: string) {
  await cercle(page).tap(); // le premier tap demande le nom, sans compter
  await page.getByLabel(/Pour que le groupe/).fill(nom);
  await page.getByRole("button", { name: "Commencer à compter" }).click();
  await expect(page.getByRole("button", { name: `${nom} : 0` })).toBeVisible();
}

/** Rien ne doit dépasser de l'écran en largeur. */
const sansDebordement = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

async function choisir(page: Page, nom: string) {
  await page.goto("/");
  await sansDebordement(page);
  await page.getByRole("region", { name: "Commencer un zikr" }).getByRole("link", { name: nom }).click();
}

async function creer(page: Page, objectif: string, nom = "Awa Diop") {
  await choisir(page, "Astaghfirullah");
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

test("Salatul Fatihi vient avec son texte, et on compte en le lisant", async ({ page }) => {
  await choisir(page, "Salatul Fatihi");
  await expect(page.getByText(/^اللَّهُمَّ صَلِّ/)).toBeVisible();
  await expect(page.getByText(/^Allahoumma salli/)).toBeVisible();
  await page.screenshot({ path: "test-results/7-nouveau-modele.png" });
  await page.getByRole("button", { name: "Créer et partager" }).click();
  await page.getByRole("button", { name: "Fermer" }).click();
  await seNommer(page, "Awa Diop");
  await page.getByRole("button", { name: "Lire le texte" }).click();
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: /^Compter 1 \d/ }).tap();
  await page.screenshot({ path: "test-results/8-lire.png" });
  await page.getByRole("button", { name: "Fermer" }).click();
  await expect(total(page)).toHaveText("3");
});

test("lire puis compter sans nom mène à la question du nom", async ({ page }) => {
  await choisir(page, "Salatul Fatihi");
  await page.getByRole("button", { name: "Créer et partager" }).click();
  await page.getByRole("button", { name: "Fermer" }).click();
  await page.getByRole("button", { name: "Lire le texte" }).click();
  await page.getByRole("button", { name: /^Compter 1 \d/ }).tap();
  await expect(page.getByLabel(/Pour que le groupe/)).toBeVisible();
  await page.waitForTimeout(300);
  await expect(page.getByLabel(/Pour que le groupe/)).toBeVisible();
});

test("on écrit son propre zikr, l'autre téléphone voit le texte", async ({ page, browser }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Écrire mon propre zikr" }).click();
  await page.getByRole("button", { name: "Créer et partager" }).click();
  await expect(page.getByText("Donnez un nom à votre zikr.")).toBeVisible();
  await page.getByLabel("Nom du zikr").fill("Hasbounallah");
  await page.getByLabel(/Texte en arabe/).fill("حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ");
  await page.getByLabel(/Texte en français/).fill("Allah nous suffit, Il est le meilleur garant.");
  await page.getByRole("button", { name: "1 000", exact: true }).click();
  await sansDebordement(page);
  await page.screenshot({ path: "test-results/9-mon-zikr.png" });
  await page.getByRole("button", { name: "Créer et partager" }).click();
  await page.getByRole("button", { name: "Fermer" }).click();
  await expect(page.getByText("sur 1 000")).toBeVisible();

  const b = await (await browser.newContext()).newPage();
  await b.goto("/");
  await b.getByRole("button", { name: "J'ai reçu un lien" }).click();
  await b.getByLabel(/Collez le lien/).fill("bonjour");
  await b.getByRole("button", { name: "Rejoindre", exact: true }).click();
  await expect(b.getByText(/Aucun lien Wird/)).toBeVisible();
  await b.getByLabel(/Collez le lien/).fill(`Ouvre le lien et compte avec nous : ${page.url()}`);
  await b.getByRole("button", { name: "Rejoindre", exact: true }).click();
  await b.getByRole("button", { name: /Lire le texte/ }).click();
  await expect(b.getByText("Allah nous suffit, Il est le meilleur garant.")).toBeVisible();
});

test("l'app se rouvre et compte sans réseau", async ({ page, browser }) => {
  const url = await creer(page, "1000");
  await expect
    .poll(() => page.evaluate(async () => {
      const gardee = await (await caches.open("wird-1")).match(location.pathname);
      return Boolean(gardee && navigator.serviceWorker.controller);
    }), { timeout: 15_000 })
    .toBe(true);
  await page.context().setOffline(true);
  await page.reload();
  await cercle(page).tap();
  await cercle(page).tap();
  await expect(total(page)).toHaveText("2");
  await page.goto("/");
  await expect(page.getByRole("link", { name: /Continuer/ })).toContainText("2 sur 1 000");
  await page.goto("/z/abcdefabcdef");
  await expect(page.getByRole("heading", { name: "Pas de connexion" })).toBeVisible();
  await page.context().setOffline(false);
  await page.goto(url);
  const b = await autreTelephone(browser, url);
  await expect(total(b)).toHaveText("2", { timeout: 15_000 });
});

test("l'app est installable", async ({ request }) => {
  const m = await (await request.get("/manifest.webmanifest")).json();
  expect(m).toMatchObject({ display: "standalone", short_name: "Wird" });
  for (const { src } of m.icons) expect((await request.get(src)).headers()["content-type"]).toBe("image/png");
  expect((await request.get("/sw.js")).ok()).toBe(true);
});

test("le nom est retenu pour le zikr suivant et peut être changé", async ({ page }) => {
  await creer(page, "1000");
  await choisir(page, "Alhamdoulillah");
  await page.getByRole("button", { name: "Créer et partager" }).click();
  await page.getByRole("button", { name: "Fermer" }).click();
  await cercle(page).tap();
  await page.getByRole("button", { name: "Awa Diop : 1" }).click();
  await page.getByLabel(/Pour que le groupe/).fill("Awa D.");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await page.getByRole("button", { name: "Voir qui a compté" }).click();
  await expect(page.getByRole("listitem")).toHaveText(["Awa D. (vous)1"]);
});

test("lien inconnu", async ({ page }) => {
  expect((await page.goto("/z/000000000000"))?.status()).toBe(404);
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
  await sansDebordement(page);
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
  await choisir(page, "Alhamdoulillah");
  await page.getByRole("button", { name: "Créer et partager" }).click();
  await page.getByRole("button", { name: "Fermer" }).click();
  await page.goto("/");
  await expect(page.getByText("59 200 sur 100 000")).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "test-results/10-accueil-habitue.png", fullPage: true });
});
