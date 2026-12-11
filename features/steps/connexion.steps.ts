import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';
import { identifiants } from '../../utils/identifiants';

// Steps de la fonctionnalite Connexion (TC3, TC4).
// Toujours `async function`, jamais `=>` : sinon `this` (le World) est perdu.

Given('je suis sur la page de connexion', async function (this: CustomWorld) {
    await this.loginPage.ouvrir();
});

When(
    'je me connecte avec un identifiant et un mot de passe valides',
    async function (this: CustomWorld) {
        await this.loginPage.seConnecter(identifiants.utilisateur, identifiants.motDePasse);
    },
);

When(
    'je me connecte avec un identifiant valide et un mot de passe incorrect',
    async function (this: CustomWorld) {
        await this.loginPage.seConnecter(identifiants.utilisateur, 'mauvais_mot_de_passe');
    },
);

Then("la liste des produits s'affiche", async function (this: CustomWorld) {
    await expect(this.page).toHaveURL(/inventory\.html/);
    await expect(this.inventoryPage.titre).toHaveText('Products');
    await expect(this.inventoryPage.produits).not.toHaveCount(0);
});

Then("un message m'informe que mes identifiants sont incorrects", async function (this: CustomWorld) {
    await expect(this.loginPage.messageErreur).toContainText(
        'Username and password do not match any user in this service',
    );
});

Given('je ne suis pas connecté', async function (this: CustomWorld) {
    // Contexte neuf a chaque scenario : aucun cookie de session.
    expect(await this.context.cookies()).toHaveLength(0);
});

When(
    "je me connecte avec l'identifiant {string} et le mot de passe {string}",
    async function (this: CustomWorld, identifiant: string, motDePasse: string) {
        await this.loginPage.seConnecter(identifiant, motDePasse);
    },
);

When("j'essaie d'ouvrir le catalogue des produits", async function (this: CustomWorld) {
    await this.inventoryPage.ouvrir();
});

Then("le message {string} s'affiche", async function (this: CustomWorld, message: string) {
    await expect(this.loginPage.messageErreur).toContainText(message);
});

Then('je reste sur la page de connexion', async function (this: CustomWorld) {
    await expect(this.page).not.toHaveURL(/inventory\.html/);
    await expect(this.loginPage.boutonConnexion).toBeVisible();
});

Then("un message m'indique que je dois être connecté", async function (this: CustomWorld) {
    await expect(this.loginPage.messageErreur).toContainText(
        "You can only access '/inventory.html' when you are logged in",
    );
});