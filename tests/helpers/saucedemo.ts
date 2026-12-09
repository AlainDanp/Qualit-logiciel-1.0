import { Page, expect } from '@playwright/test';

/**
 * Lit une variable d'environnement obligatoire.
 * Echoue avec un message clair plutot que de remplir un champ avec "undefined".
 */
function variableRequise(nom: string): string {
    const valeur = process.env[nom];
    if (!valeur) {
        throw new Error(
            `Variable ${nom} absente : renseignez-la dans .env (local) ` +
            `ou dans les secrets GitHub Actions (CI).`,
        );
    }
    return valeur;
}

export const identifiants = {
    get utilisateur() { return variableRequise('USER_NAME'); },
    get motDePasse() { return variableRequise('USER_PASSWORD'); },
};

/** Remplit et soumet le formulaire de connexion. */
export async function soumettreConnexion(
    page: Page,
    utilisateur: string,
    motDePasse: string,
): Promise<void> {
    await page.goto('');
    await page.getByPlaceholder('Username').fill(utilisateur);
    await page.getByPlaceholder('Password').fill(motDePasse);
    await page.getByRole('button', { name: 'Login' }).click();
}

/** Connecte l'utilisateur standard et attend la page des produits. */
export async function seConnecter(page: Page): Promise<void> {
    await soumettreConnexion(page, identifiants.utilisateur, identifiants.motDePasse);
    await expect(page.getByTestId('title')).toHaveText('Products');
}
