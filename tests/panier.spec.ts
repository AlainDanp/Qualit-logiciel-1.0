import { test, expect } from '@playwright/test';
import { seConnecter } from './helpers/saucedemo';

test.describe('Panier', () => {
    test.beforeEach(async ({ page }) => {
        await seConnecter(page);
    });

    test('un produit ajoute apparait dans le panier', async ({ page }) => {
        await page.getByTestId('add-to-cart-sauce-labs-backpack').click();

        await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');

        await page.getByTestId('shopping-cart-link').click();

        // Attendre la page du panier : juste apres le clic, la page produits
        // (6 articles) peut encore etre affichee.
        await expect(page).toHaveURL(/cart\.html/);
        // Forme tableau : verifie que le panier contient exactement cet article,
        // et reessaie jusqu'a ce que ce soit vrai.
        await expect(page.getByTestId('inventory-item-name')).toHaveText(['Sauce Labs Backpack']);
    });

    test('un produit retire du panier fait disparaitre le compteur', async ({ page }) => {
        await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
        await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');

        await page.getByTestId('remove-sauce-labs-backpack').click();

        await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
    });
});
