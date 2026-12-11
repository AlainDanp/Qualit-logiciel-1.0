import { Locator, Page } from '@playwright/test';

/**
 * Page de la demo Playwright « api-mocking » : une liste de fruits chargee
 * depuis l'API GET api/v1/fruits.
 *
 * Utilisee pour le bonus « mock d'API » : SauceDemo ne fait aucun appel d'API
 * metier cote navigateur (voir README).
 *
 * Aucun mock ici : la page decrit l'ecran, pas ce que repond le serveur.
 */
export const URL_DEMO_FRUITS = 'https://demo.playwright.dev/api-mocking/';

export class FruitsPage {
    readonly titre: Locator;
    readonly fruits: Locator;
    readonly chargement: Locator;

    constructor(private readonly page: Page) {
        this.titre = page.getByRole('heading', { name: 'Render a List of Fruits' });
        this.fruits = page.getByRole('listitem');
        this.chargement = page.getByText('Loading...');
    }

    /** URL absolue : le World a SauceDemo comme baseURL. */
    async ouvrir(): Promise<void> {
        await this.page.goto(URL_DEMO_FRUITS);
    }
}
