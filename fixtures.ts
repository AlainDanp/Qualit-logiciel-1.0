import { test as base } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { InventoryPage } from './pages/InventoryPage';
import { CartPage } from './pages/CartPage';

type PagesSauceDemo = {
    loginPage: LoginPage;
    inventoryPage: InventoryPage;
    cartPage: CartPage;
};

/**
 * Fournit a chaque test des Page Objects neufs, construits ici et nulle part
 * ailleurs : un test ne fait jamais `new LoginPage(page)`.
 */
export const test = base.extend<PagesSauceDemo>({
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },
    inventoryPage: async ({ page }, use) => {
        await use(new InventoryPage(page));
    },
    cartPage: async ({ page }, use) => {
        await use(new CartPage(page));
    },
});

export { expect } from '@playwright/test';
export { identifiants } from './utils/identifiants';
