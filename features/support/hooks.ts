import { Before, After, BeforeAll, AfterAll, Status } from '@cucumber/cucumber';
import { chromium, selectors, Browser } from '@playwright/test';
import { CustomWorld, BASE_URL } from './world';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { CartPage } from '../../pages/CartPage';
import { FruitsPage } from '../../pages/FruitsPage';

let browser: Browser;

// Un seul navigateur (Chromium) pour toute l'execution.
BeforeAll(async function () {
    // Cucumber ne lit pas playwright.config.ts : on redonne ici a getByTestId
    // l'attribut data-test utilise par SauceDemo (sinon il cherche data-testid).
    selectors.setTestIdAttribute('data-test');
    browser = await chromium.launch();
});

AfterAll(async function () {
    await browser.close();
});

// Avant chaque scenario : contexte vierge, trace demarree, Page Objects neufs.
Before(async function (this: CustomWorld) {
    this.context = await browser.newContext({ baseURL: BASE_URL });
    await this.context.tracing.start({ screenshots: true, snapshots: true });
    this.page = await this.context.newPage();
    this.loginPage = new LoginPage(this.page);
    this.inventoryPage = new InventoryPage(this.page);
    this.cartPage = new CartPage(this.page);
    this.fruitsPage = new FruitsPage(this.page);
});

// Apres chaque scenario : en cas d'echec, trace dans traces/ et capture jointe au rapport.
After(async function (this: CustomWorld, { result, pickle }) {
    const echec = result?.status === Status.FAILED;
    const nom = pickle.name.replace(/\W+/g, '-');
    await this.context.tracing.stop(echec ? { path: `traces/${nom}.zip` } : undefined);
    if (echec) {
        this.attach(await this.page.screenshot(), 'image/png');
    }
    await this.context.close();
});
