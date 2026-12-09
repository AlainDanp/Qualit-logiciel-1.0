import { test, expect, identifiants } from '../fixtures';

const SAC_A_DOS = 'Sauce Labs Backpack';

test.describe('Panier', () => {
    test.beforeEach(async ({ loginPage, inventoryPage }) => {
        await loginPage.ouvrir();
        await loginPage.seConnecter(identifiants.utilisateur, identifiants.motDePasse);
        await expect(inventoryPage.titre).toHaveText('Products');
    });

    test('un produit ajoute apparait dans le panier', async ({ inventoryPage, cartPage, page }) => {
        await inventoryPage.ajouterAuPanier(SAC_A_DOS);
        await expect(inventoryPage.compteurPanier).toHaveText('1');

        await inventoryPage.ouvrirPanier();

        await expect(page).toHaveURL(/cart\.html/);
        await expect(cartPage.nomsArticles).toHaveText([SAC_A_DOS]);
    });

    test('un produit retire du panier fait disparaitre le compteur', async ({ inventoryPage }) => {
        await inventoryPage.ajouterAuPanier(SAC_A_DOS);
        await expect(inventoryPage.compteurPanier).toHaveText('1');

        await inventoryPage.retirerDuPanier(SAC_A_DOS);

        await expect(inventoryPage.compteurPanier).toHaveCount(0);
    });
});
