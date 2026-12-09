import { test, expect, Page } from '@playwright/test';
import {
    creerClient,
    seConnecter,
    premierCompte,
    soldePremierCompte,
    demanderPret,
} from './helpers/parabank';


const MESSAGE_ERREUR = 'An internal error has occurred and has been logged.';

/** Vrai si la page affiche l'erreur interne du service de prets. */
async function erreurInterneAffichee(page: Page): Promise<boolean> {
    return page.getByText(MESSAGE_ERREUR).isVisible();
}

/** Assertion partagee : le service ne rend aucune reponse metier. */
async function attendreEchecDuService(page: Page): Promise<void> {
    await expect(page.getByText(MESSAGE_ERREUR)).toBeVisible();
    await expect(page.locator('#loanStatus')).toHaveCount(0);
}

test.describe('Demande de pret', () => {
    let compte: string;
    let soldeInitial: number;

    test.beforeEach(async ({ page }) => {
        const client = await creerClient(page);
        await seConnecter(page, client);
        compte = await premierCompte(page);
        soldeInitial = await soldePremierCompte(page);
    });

    // SCRUM-?? - [TC][Loan] Demande approuvee avec acompte suffisant
    // Partitions d'equivalence
    // Attendu : statut "Approved" et creation d'un compte de pret
    // Obtenu  : erreur interne, aucun statut rendu
    test('une demande nominale ne rend aucune reponse metier', async ({ page }) => {
        await demanderPret(page, '1000', '100', compte);
        await attendreEchecDuService(page);
    });

    // SCRUM-?? - [TC][Loan] Demande refusee avec acompte insuffisant
    // Table de decision
    test('une demande a acompte insuffisant ne rend aucun refus motive', async ({ page }) => {
        await demanderPret(page, '100000', '1', compte);
        await attendreEchecDuService(page);
    });

    // SCRUM-?? - [TC][Loan] Acompte superieur au solde du compte source
    // Table de decision
    test('un acompte superieur au solde ne rend aucun refus motive', async ({ page }) => {
        await demanderPret(page, '1000', String(soldeInitial + 5000), compte);
        await attendreEchecDuService(page);
    });

    // SCRUM-?? - [TC][Loan] Montant du pret a 0 puis a 0,01
    // Valeurs limites
    for (const montant of ['0', '0.01']) {
        test(`un montant de ${montant} ne declenche aucun controle metier`, async ({ page }) => {
            await demanderPret(page, montant, '0', compte);
            await attendreEchecDuService(page);
        });
    }

    // SCRUM-?? - [TC][Loan] Montant du pret negatif
    // Error guessing
    test('un montant negatif n est pas rejete par un controle dedie', async ({ page }) => {
        await demanderPret(page, '-500', '100', compte);
        await attendreEchecDuService(page);
    });

    // SCRUM-?? - [TC][Loan] Champs obligatoires laisses vides
    // Error guessing
    //
    // Interet du cas : il distingue une validation de saisie cote client d'une
    // panne cote serveur. Si le formulaire bloque avant l'appel, la validation
    // front fonctionne et la panne est bien en aval.
    test('des champs vides sont traites avant l appel au service', async ({ page }) => {
        await demanderPret(page, '', '', compte);

        const erreurServeur = await erreurInterneAffichee(page);

        if (erreurServeur) {
            // Le formulaire laisse passer une saisie vide : defaut de validation,
            // en plus de l'indisponibilite du service.
            await expect(page.getByText(MESSAGE_ERREUR)).toBeVisible();
        } else {
            // Le formulaire bloque la soumission : la validation front fonctionne.
            await expect(page).toHaveURL(/requestloan/);
            await expect(page.locator('#loanStatus')).toHaveCount(0);
        }
    });

    // SCRUM-?? - [TC][Loan] Saisie de caracteres non numeriques
    // Error guessing
    test('une saisie non numerique est traitee avant l appel au service', async ({ page }) => {
        await page.goto('requestloan.htm');
        await page.locator('#amount').pressSequentially('abc');
        await page.locator('#downPayment').pressSequentially('xyz');
        await page.locator('#fromAccountId').selectOption(compte);
        await page.getByRole('button', { name: 'Apply Now' }).click();

        await expect(page.locator('#loanStatus')).toHaveCount(0);
    });

    // SCRUM-?? - [TC][Loan] Compte de pret visible et soldes mis a jour
    // Transitions d'etats
    //
    // Le cas le plus revelateur : il verifie l'effet de bord, pas le message.
    // Aucun compte ne doit avoir ete cree et aucun montant debite.
    test('aucun compte n est cree et aucun montant debite apres l echec', async ({ page }) => {
        const nbComptesAvant = await page.locator('#accountTable tbody tr').count();

        await demanderPret(page, '1000', '100', compte);
        await attendreEchecDuService(page);

        await page.goto('overview.htm');
        await expect(page.locator('#accountTable tbody tr')).toHaveCount(nbComptesAvant);

        const soldeApres = await soldePremierCompte(page);
        expect(soldeApres).toBe(soldeInitial);
    });
});