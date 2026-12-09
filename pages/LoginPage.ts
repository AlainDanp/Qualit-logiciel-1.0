import { Locator, Page } from '@playwright/test';

/** Page de connexion de SauceDemo. */
export class LoginPage {
    readonly identifiant: Locator;
    readonly motDePasse: Locator;
    readonly boutonConnexion: Locator;
    readonly messageErreur: Locator;

    constructor(private readonly page: Page) {
        this.identifiant = page.getByPlaceholder('Username');
        this.motDePasse = page.getByPlaceholder('Password');
        this.boutonConnexion = page.getByRole('button', { name: 'Login' });
        this.messageErreur = page.getByTestId('error');
    }

    async ouvrir(): Promise<void> {
        await this.page.goto('');
    }

    async seConnecter(identifiant: string, motDePasse: string): Promise<void> {
        await this.identifiant.fill(identifiant);
        await this.motDePasse.fill(motDePasse);
        await this.boutonConnexion.click();
    }
}
