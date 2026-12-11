import * as dotenv from 'dotenv';
import { World, setWorldConstructor, setDefaultTimeout } from '@cucumber/cucumber';
import { BrowserContext, Page } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { CartPage } from '../../pages/CartPage';

// Cucumber ne lit pas playwright.config.ts : identifiants et URL viennent d'ici.
// En local, .env (ignore par git) ; en CI, les secrets GitHub.
dotenv.config({ quiet: true });

// 5 s par step par defaut : trop court pour un navigateur.
setDefaultTimeout(30_000);

export const BASE_URL = process.env.BASE_URL ?? 'https://www.saucedemo.com/';

/**
 * Un World neuf par scenario : il porte le contexte, la page
 * et les Page Objects, crees dans le hook Before et nulle part ailleurs.
 */
export class CustomWorld extends World {
    context!: BrowserContext;
    page!: Page;
    loginPage!: LoginPage;
    inventoryPage!: InventoryPage;
    cartPage!: CartPage;
}

setWorldConstructor(CustomWorld);
