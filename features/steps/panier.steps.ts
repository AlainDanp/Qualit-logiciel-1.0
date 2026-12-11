import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';
import { identifiants } from '../../utils/identifiants';

// Steps de la fonctionnalite Panier (TC5, TC6).
// Toujours `async function`, jamais `=>` : sinon `this` (le World) est perdu.
// Aucun selecteur ici : tout passe par les Page Objects fournis par le World.

// ---------- Given : l'etat de depart ----------

Given('je suis connecté avec un compte valide', async function (this: CustomWorld) {
    await this.loginPage.ouvrir();
    await this.loginPage.seConnecter(identifiants.utilisateur, identifiants.motDePasse);
    // Precondition verifiee : sans elle, un echec plus loin serait trompeur.
    await expect(this.inventoryPage.titre).toHaveText('Products');
});

Given(
    "j'ai ajouté le produit {string} au panier",
    async function (this: CustomWorld, produit: string) {
        await this.inventoryPage.ajouterAuPanier(produit);
        await expect(this.inventoryPage.compteurPanier).toHaveText('1');
    },
);

// ---------- When : l'action testee ----------

When(
    "j'ajoute le produit {string} au panier",
    async function (this: CustomWorld, produit: string) {
        await this.inventoryPage.ajouterAuPanier(produit);
    },
);

When(
    'je retire le produit {string} du panier',
    async function (this: CustomWorld, produit: string) {
        await this.inventoryPage.retirerDuPanier(produit);
    },
);

// ---------- Then : le resultat observable ----------

Then('mon panier contient {int} article', async function (this: CustomWorld, nombre: number) {
    await expect(this.inventoryPage.compteurPanier).toHaveText(String(nombre));
});

Then(
    'mon panier contient uniquement le produit {string}',
    async function (this: CustomWorld, produit: string) {
        // Consulter le panier pour observer son contenu reel.
        await this.inventoryPage.ouvrirPanier();
        await expect(this.page).toHaveURL(/cart\.html/);
        await expect(this.cartPage.nomsArticles).toHaveText([produit]);
    },
);

Then('mon panier est vide', async function (this: CustomWorld) {
    await expect(this.inventoryPage.compteurPanier).toHaveCount(0);
    // Consulter le panier : aucun article ne doit y rester.
    await this.cartPage.ouvrir();
    await expect(this.cartPage.articles).toHaveCount(0);
});
