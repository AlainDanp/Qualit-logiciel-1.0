import { test, expect } from '@playwright/test';
import { identifiants, seConnecter, soumettreConnexion } from './helpers/saucedemo';

test.describe('Connexion', () => {
    test('un utilisateur valide accede a la liste des produits', async ({ page }) => {
        await seConnecter(page);

        await expect(page).toHaveURL(/inventory\.html/);
        await expect(page.getByTestId('inventory-item')).not.toHaveCount(0);
    });

    test('un mot de passe incorrect est refuse avec un message explicite', async ({ page }) => {
        await soumettreConnexion(page, identifiants.utilisateur, 'mauvais_mot_de_passe');

        await expect(page.getByTestId('error')).toContainText(
            'Username and password do not match any user in this service',
        );
        await expect(page).not.toHaveURL(/inventory\.html/);
    });

    test('des champs vides sont refuses avant toute connexion', async ({ page }) => {
        await soumettreConnexion(page, '', '');

        await expect(page.getByTestId('error')).toContainText('Username is required');
    });

    test('la page produits est inaccessible sans connexion', async ({ page }) => {
        await page.goto('inventory.html');

        await expect(page.getByTestId('error')).toContainText(
            "You can only access '/inventory.html' when you are logged in",
        );
    });
});
