import { Given, When, Then, DataTable } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';

// Steps du bonus « mock d'API » (TC7 a TC10), sur la demo Playwright api-mocking.
// Toujours `async function`, jamais `=>` : sinon `this` (le World) est perdu.

/** URL exacte de l'appel, relevee dans l'onglet Reseau du vrai site. */
const API_FRUITS = '**/api-mocking/api/v1/fruits';
const estAppelFruits = (url: string) => url.endsWith('/api-mocking/api/v1/fruits');

// ---------- Given : l'etat de l'API (le mock), toujours avant l'ouverture ----------

Given(
    'le magasin propose uniquement les fruits suivants :',
    async function (this: CustomWorld, table: DataTable) {
        const noms = table.raw().map((ligne) => ligne[0]);
        // Meme format que la vraie reponse : [{ name, id }, ...]
        await this.page.route(API_FRUITS, (route) =>
            route.fulfill({ json: noms.map((name, i) => ({ name, id: i + 1 })) }),
        );
    },
);

Given('le magasin ne propose aucun fruit', async function (this: CustomWorld) {
    await this.page.route(API_FRUITS, (route) => route.fulfill({ json: [] }));
});

Given('le service des fruits est indisponible', async function (this: CustomWorld) {
    await this.page.route(API_FRUITS, (route) =>
        route.fulfill({ status: 500, json: { error: 'Service indisponible' } }),
    );
});

// ---------- When : l'action testee ----------

When("j'ouvre la liste des fruits", async function (this: CustomWorld) {
    // Guetter la requete et la reponse AVANT de naviguer : sinon elles peuvent
    // partir avant que l'attente soit en place.
    this.requeteFruits = this.page.waitForRequest((r) => estAppelFruits(r.url()));
    const reponse = this.page.waitForResponse((r) => estAppelFruits(r.url()));

    await this.fruitsPage.ouvrir();

    // La page a recu la reponse (vraie ou simulee) : les Then observent un etat final,
    // pas l'ecran « Loading... » d'avant l'appel.
    await reponse;
});

// ---------- Then : le resultat observable ----------

Then(
    'la liste affiche exactement les fruits suivants :',
    async function (this: CustomWorld, table: DataTable) {
        const noms = table.raw().map((ligne) => ligne[0]);
        await expect(this.fruitsPage.fruits).toHaveText(noms);
    },
);

Then("aucun fruit n'est affiché", async function (this: CustomWorld) {
    await expect(this.fruitsPage.chargement).toBeHidden();
    await expect(this.fruitsPage.fruits).toHaveCount(0);
});

Then('la liste affiche au moins un fruit', async function (this: CustomWorld) {
    await expect(this.fruitsPage.fruits.first()).toBeVisible();
});

Then('la liste des fruits est demandée au service', async function (this: CustomWorld) {
    expect(this.requeteFruits, "le When « j'ouvre la liste des fruits » guette la requete").toBeDefined();
    const requete = await this.requeteFruits!;
    expect(requete.method()).toBe('GET');
    expect(estAppelFruits(requete.url())).toBe(true);
    expect(requete.postData()).toBeNull();
});
