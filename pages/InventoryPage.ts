import { Locator, Page } from '@playwright/test';

/** Page de la liste des produits (inventory.html). */
export class InventoryPage {
    readonly titre: Locator;
    readonly produits: Locator;
    readonly compteurPanier: Locator;
    readonly lienPanier: Locator;

    constructor(private readonly page: Page) {
        this.titre = page.getByTestId('title');
        this.produits = page.getByTestId('inventory-item');
        this.compteurPanier = page.getByTestId('shopping-cart-badge');
        this.lienPanier = page.getByTestId('shopping-cart-link');
    }

    async ouvrir(): Promise<void> {
        await this.page.goto('inventory.html');
    }

    /** La fiche d'un produit, retrouvee par son nom affiche. */
    produit(nom: string): Locator {
        return this.produits.filter({ hasText: nom });
    }

    async ajouterAuPanier(nom: string): Promise<void> {
        await this.produit(nom).getByRole('button', { name: 'Add to cart' }).click();
    }

    async retirerDuPanier(nom: string): Promise<void> {
        await this.produit(nom).getByRole('button', { name: 'Remove' }).click();
    }

    async ouvrirPanier(): Promise<void> {
        await this.lienPanier.click();
    }
}
