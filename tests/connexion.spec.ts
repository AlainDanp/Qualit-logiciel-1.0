import { test, expect, identifiants } from '../fixtures';

test.describe('Connexion', () => {
    test.beforeEach(async ({ loginPage }) => {
        await loginPage.ouvrir();
    });

    test('un utilisateur valide accede a la liste des produits', async ({ loginPage, inventoryPage, page }) => {
        await loginPage.seConnecter(identifiants.utilisateur, identifiants.motDePasse);

        await expect(page).toHaveURL(/inventory\.html/);
        await expect(inventoryPage.titre).toHaveText('Products');
        await expect(inventoryPage.produits).not.toHaveCount(0);
    });

    test('un mot de passe incorrect est refuse avec un message explicite', async ({ loginPage, page }) => {
        await loginPage.seConnecter(identifiants.utilisateur, 'mauvais_mot_de_passe');

        await expect(loginPage.messageErreur).toContainText(
            'Username and password do not match any user in this service',
        );
        await expect(page).not.toHaveURL(/inventory\.html/);
    });

    test('des champs vides sont refuses avant toute connexion', async ({ loginPage }) => {
        await loginPage.seConnecter('', '');

        await expect(loginPage.messageErreur).toContainText('Username is required');
    });
});

// Hors du describe : ce test ne doit pas passer par la page de connexion.
test('la page produits est inaccessible sans connexion', async ({ inventoryPage, loginPage }) => {
    await inventoryPage.ouvrir();

    await expect(loginPage.messageErreur).toContainText(
        "You can only access '/inventory.html' when you are logged in",
    );
});
