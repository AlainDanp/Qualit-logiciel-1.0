import { Locator, Page } from '@playwright/test';

/** Page du panier (cart.html). */
export class CartPage {
    readonly titre: Locator;
    readonly articles: Locator;
    readonly nomsArticles: Locator;
    readonly boutonContinuerAchats: Locator;
    readonly boutonCommander: Locator;

    constructor(private readonly page: Page) {
        this.titre = page.getByTestId('title');
        this.articles = page.getByTestId('inventory-item');
        this.nomsArticles = page.getByTestId('inventory-item-name');
        this.boutonContinuerAchats = page.getByRole('button', { name: 'Continue Shopping' });
        this.boutonCommander = page.getByRole('button', { name: 'Checkout' });
    }

    async ouvrir(): Promise<void> {
        await this.page.goto('cart.html');
    }

    async retirerArticle(nom: string): Promise<void> {
        await this.articles
            .filter({ hasText: nom })
            .getByRole('button', { name: 'Remove' })
            .click();
    }

    async continuerAchats(): Promise<void> {
        await this.boutonContinuerAchats.click();
    }

    async passerCommande(): Promise<void> {
        await this.boutonCommander.click();
    }
}
