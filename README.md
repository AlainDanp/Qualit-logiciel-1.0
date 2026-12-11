# Projet Qualité logiciel — Tests automatisés Playwright

___
> Membres du groupe :
- DATOUO Alain Paul
- NJIKE Hélène Ivana
- MOSSAND Thomas

**Site testé :** [SauceDemo](https://www.saucedemo.com/), boutique de démonstration conçue pour l'automatisation de tests.
**Approche :** BDD — scénarios Gherkin (`.feature`) exécutés par Cucumber, qui pilote Playwright (TypeScript, Chromium) à travers des Page Objects.
**Intégration continue :** GitHub Actions, les scénarios sont exécutés à chaque push sur `main`.

---

## Lancer la suite

```bash
npm ci
npx playwright install chromium
cp .env.example .env        # puis renseigner USER_NAME et USER_PASSWORD
npm test                    # = npx cucumber-js : tous les scénarios
```

Commandes utiles :

```bash
npx cucumber-js --dry-run                    # vérifie que chaque ligne Gherkin a son step, sans navigateur
npx cucumber-js features/panier.feature      # une seule fonctionnalité
npx cucumber-js --tags "@panier"             # une campagne (tag)
npx cucumber-js --tags "@TC3"                # un seul cas de test
```

Après une exécution :

- **Rapport** : `reports/cucumber-report.html`, à ouvrir dans un navigateur (chaque scénario, chaque step, capture jointe en cas d'échec).
- **Traces** des scénarios en échec : `traces/<scenario>.zip`, à ouvrir avec `npx playwright show-trace traces/<scenario>.zip`.

### Identifiants

Les identifiants ne sont jamais écrits dans le dépôt :

| Environnement | Source des identifiants |
|---|---|
| Local | Fichier `.env` (ignoré par git), créé à partir de `.env.example` |
| CI | Secrets GitHub `USER_NAME` et `USER_PASSWORD` (Settings → Secrets and variables → Actions) |

Pour SauceDemo, le compte utilisé est l'utilisateur standard public du site.

---

## Organisation du projet

```
features/connexion.feature         Scénarios Gherkin de la connexion (TC1 à TC4, dont un Scenario Outline)
features/panier.feature            Scénarios Gherkin du panier (TC5, TC6)
features/steps/connexion.steps.ts  Step definitions de la connexion
features/steps/panier.steps.ts     Step definitions du panier
features/support/world.ts          World : contexte, page et Page Objects de chaque scénario ; timeout, BASE_URL, .env
features/support/hooks.ts          Hooks : navigateur, contexte neuf par scénario, trace et capture des échecs
cucumber.js                        Configuration Cucumber (chargement TypeScript, rapport HTML)
pages/LoginPage.ts                 Page Object : page de connexion
pages/InventoryPage.ts             Page Object : liste des produits
pages/CartPage.ts                  Page Object : panier
utils/identifiants.ts              Lecture des identifiants depuis l'environnement (.env ou secrets CI)
.github/workflows/playwright.yml   Workflow CI : installe Chromium, lance Cucumber, publie rapport et traces
.env.example                       Modèle du fichier .env local
playwright.config.ts               Configuration Playwright Test, utilisée seulement par la suite ParaBank désactivée
tests/demand pret.spec.ts          Suite ParaBank (désactivée, voir plus bas)
```

Chaque couche ignore les détails de la suivante :

| Couche | Rôle |
|---|---|
| `.feature` | Le métier : ce qui est attendu, en langage courant, sans aucun détail d'interface |
| Step definitions | La traduction : chaque ligne Gherkin appelle un Page Object ; les assertions sont dans les `Then` ; aucun sélecteur |
| World + hooks | Un contexte de navigateur et des Page Objects neufs pour chaque scénario : aucun état ne fuit d'un scénario à l'autre |
| Page Objects | La mécanique : locators déclarés dans le constructeur, actions aux noms métier, aucune assertion |

### Cas non convertis en Gherkin

| Fichier | Raison |
|---|---|
| `tests/demand pret.spec.ts` (ParaBank) | Suite désactivée : le site ParaBank est hors service (voir plus bas). Elle ne peut être ni exécutée ni vérifiée par la CI ; elle sera convertie en scénarios Gherkin lorsque le site sera rétabli. |

---

## Intégration continue

Le fichier `.github/workflows/playwright.yml` exécute `npx cucumber-js` sur une machine Ubuntu neuve à chaque push sur `main`. Il peut aussi être relancé à la main depuis l'onglet Actions (`workflow_dispatch`).

- Le log du job affiche le nom de chaque scénario exécuté et son résultat.
- L'artefact `rapport-cucumber`, téléchargeable pendant 30 jours, contient le rapport HTML (`reports/`) et les traces des scénarios en échec (`traces/`).
- Secrets à déclarer dans le dépôt (Settings → Secrets and variables → Actions) : `USER_NAME` et `USER_PASSWORD`.

---

## Cas de test issus de JIRA / Xray

| Cas | Résumé | Technique | Automatisé |
|---|---|---|---|
| TC1 | [TC][Login] Connexion réussie avec un utilisateur valide | Partitions d'équivalence | Oui |
| TC2 | [TC][Login] Connexion refusée avec un mot de passe incorrect | Partitions d'équivalence | Oui |
| TC3 | [TC][Login] Connexion refusée avec des champs vides | Error guessing | Oui |
| TC4 | [TC][Login] Accès à la page produits sans être connecté | Error guessing | Oui |
| TC5 | [TC][Cart] Un produit ajouté apparaît dans le panier | Transitions d'états | Oui |
| TC6 | [TC][Cart] Un produit retiré fait disparaître le compteur du panier | Transitions d'états | Oui |

> JIRA / Xray n'est plus accessible au groupe : ces cas n'ont pas de numéro de ticket. Ils sont identifiés par `TC1` à `TC6`, repris en tag dans les fichiers `.feature`.

### Correspondance cas de test ↔ scénario Gherkin

| Cas | Fichier | Tag | Scénario |
|---|---|---|---|
| TC1 | `features/connexion.feature` | `@TC1` | Un utilisateur valide accède à la liste des produits |
| TC2 | `features/connexion.feature` | `@TC2` | Un mot de passe incorrect est refusé avec un message explicite |
| TC3 | `features/connexion.feature` | `@TC3` | Connexion refusée quand un champ obligatoire est vide *(Scenario Outline, 3 jeux de données)* |
| TC4 | `features/connexion.feature` | `@TC4` | Le catalogue est réservé aux clients connectés |
| TC5 | `features/panier.feature` | `@TC5` | Un produit ajouté apparaît dans le panier |
| TC6 | `features/panier.feature` | `@TC6` | Un produit retiré du panier le laisse vide |

Pour rejouer un cas : `npx cucumber-js --tags "@TC5"`.

### TC1 - [TC][Login] Connexion réussie avec un utilisateur valide
**Technique : Partitions d'équivalence** (classe valide)

1. **Action** : Ouvrir la page d'accueil de SauceDemo.
   - Données : Aucune
   - Résultat attendu : Le formulaire de connexion est affiché avec les champs Username et Password.
2. **Action** : Saisir un identifiant et un mot de passe valides, puis cliquer sur « Login ».
   - Données : Username = utilisateur standard ; Password = mot de passe valide
   - Résultat attendu : La page « Products » s'affiche (URL `inventory.html`) et la liste contient au moins un produit.

---

### TC2 - [TC][Login] Connexion refusée avec un mot de passe incorrect
**Technique : Partitions d'équivalence** (classe invalide)

1. **Action** : Saisir un identifiant valide et un mot de passe incorrect, puis cliquer sur « Login ».
   - Données : Username = utilisateur standard ; Password = `mauvais_mot_de_passe`
   - Résultat attendu : Le message « Username and password do not match any user in this service » s'affiche et l'utilisateur reste sur la page de connexion.

---

### TC3 - [TC][Login] Connexion refusée avec des champs vides
**Technique : Error guessing**

1. **Action** : Laisser les champs Username et Password vides, puis cliquer sur « Login ».
   - Données : Username = (vide) ; Password = (vide)
   - Résultat attendu : Le message « Username is required » s'affiche et aucune connexion n'a lieu.

---

### TC4 - [TC][Login] Accès à la page produits sans être connecté
**Technique : Error guessing**

1. **Action** : Sans être connecté, ouvrir directement l'adresse `inventory.html`.
   - Données : Aucune
   - Résultat attendu : L'accès est refusé avec le message « You can only access '/inventory.html' when you are logged in ».

---

### TC5 - [TC][Cart] Un produit ajouté apparaît dans le panier
**Technique : Transitions d'états** (panier vide → panier avec un article)

**Précondition** : l'utilisateur est connecté et le panier est vide.

1. **Action** : Cliquer sur « Add to cart » pour le produit « Sauce Labs Backpack ».
   - Données : Produit = Sauce Labs Backpack
   - Résultat attendu : Le compteur du panier affiche 1.
2. **Action** : Ouvrir le panier.
   - Données : Aucune
   - Résultat attendu : La page du panier (`cart.html`) contient exactement un article : « Sauce Labs Backpack ».

---

### TC6 - [TC][Cart] Un produit retiré fait disparaître le compteur du panier
**Technique : Transitions d'états** (panier avec un article → panier vide)

**Précondition** : l'utilisateur est connecté et le panier est vide.

1. **Action** : Ajouter le produit « Sauce Labs Backpack » au panier.
   - Données : Produit = Sauce Labs Backpack
   - Résultat attendu : Le compteur du panier affiche 1.
2. **Action** : Cliquer sur « Remove » pour ce même produit.
   - Données : Produit = Sauce Labs Backpack
   - Résultat attendu : Le compteur du panier disparaît.

---

## Cas de test non automatisés

Aucun : les 6 cas du plan de test SauceDemo sont automatisés.

---

## Historique : suite ParaBank (désactivée)

Le plan de test initial portait sur la fonctionnalité « Request Loan » de [ParaBank](https://parabank.parasoft.com/parabank/) (tickets SCRUM-37, 40, 43 à 48).

Les tests correspondants (`tests/demand pret.spec.ts`) sont **désactivés** avec `test.skip`, car le site ParaBank est hors service :
- l'inscription d'un client avec un identifiant unique est refusée (« This username already exists ») ;
- le service de prêt renvoie « An internal error has occurred and has been logged ».

Ces tests ne sont pas exécutés par la CI, qui lance uniquement Cucumber. Pour les lancer à la main : `npx playwright test --project=chromium` (ils apparaissent comme « skipped »).
Quand le site sera rétabli : retirer la ligne `test.skip`, vérifier qu'ils passent, puis les convertir en scénarios Gherkin comme la suite SauceDemo.
