# Projet Qualité logiciel — Tests automatisés Playwright

___
> Membres du groupe :
- DATOUO Alain Paul
- NJIKE Hélène Ivana
- MOSSAND Thomas

**Site testé :** [SauceDemo](https://www.saucedemo.com/), boutique de démonstration conçue pour l'automatisation de tests.
**Outil :** Playwright (TypeScript), navigateur Chromium uniquement.
**Intégration continue :** GitHub Actions, la suite est exécutée à chaque push sur `main`.

---

## Lancer la suite

```bash
npm ci
npx playwright install chromium
cp .env.example .env        # puis renseigner USER_NAME et USER_PASSWORD
npx playwright test --project=chromium
```

Ouvrir le rapport HTML après une exécution :

```bash
npx playwright show-report
```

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
.github/workflows/playwright.yml   Workflow CI : installe Chromium, lance la suite, publie le rapport
playwright.config.ts               Configuration : baseURL SauceDemo, reporter CI, trace au 1er retry
tests/helpers/saucedemo.ts         Fonctions partagées : lecture des identifiants, connexion
tests/connexion.spec.ts            Cas de test de la connexion
tests/panier.spec.ts               Cas de test du panier
.env.example                       Modèle du fichier .env local
```

---

## Intégration continue

Le fichier `.github/workflows/playwright.yml` lance la suite sur une machine Ubuntu neuve à chaque push sur `main`. Il peut aussi être relancé à la main depuis l'onglet Actions (`workflow_dispatch`).

- La suite tourne sur Chromium uniquement.
- En CI, un test en échec est relancé jusqu'à deux fois. S'il passe au retry, le rapport le signale comme **flaky** : c'est un défaut à corriger.
- Le rapport HTML est publié en artefact `playwright-report`, téléchargeable pendant 30 jours. Pour l'ouvrir en local : dézipper, puis `npx playwright show-report ./playwright-report`.

---

## Cas de test issus de JIRA / Xray

| Ticket | Résumé | Technique | Automatisé | Fichier |
|---|---|---|---|---|
| SCRUM-xx | [TC][Login] Connexion réussie avec un utilisateur valide | Partitions d'équivalence | Oui | `connexion.spec.ts` |
| SCRUM-xx | [TC][Login] Connexion refusée avec un mot de passe incorrect | Partitions d'équivalence | Oui | `connexion.spec.ts` |
| SCRUM-xx | [TC][Login] Connexion refusée avec des champs vides | Error guessing | Oui | `connexion.spec.ts` |
| SCRUM-xx | [TC][Login] Accès à la page produits sans être connecté | Error guessing | Oui | `connexion.spec.ts` |
| SCRUM-xx | [TC][Cart] Un produit ajouté apparaît dans le panier | Transitions d'états | Oui | `panier.spec.ts` |
| SCRUM-xx | [TC][Cart] Un produit retiré fait disparaître le compteur du panier | Transitions d'états | Oui | `panier.spec.ts` |

> Remplacer `SCRUM-xx` par les numéros des tickets créés dans JIRA / Xray, ici et en commentaire au-dessus de chaque test.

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

| Ticket | Résumé | Raison |
|---|---|---|
| SCRUM-xx | *(à compléter)* | *(raison pour laquelle le cas reste manuel)* |

> Lister ici les cas JIRA / Xray jugés non automatisables, avec la raison (par exemple : vérification visuelle subjective, captcha, double authentification). Un cas écarté et justifié vaut mieux qu'un cas contourné.

---

## Historique : suite ParaBank (désactivée)

Le plan de test initial portait sur la fonctionnalité « Request Loan » de [ParaBank](https://parabank.parasoft.com/parabank/) (tickets SCRUM-37, 40, 43 à 48).

Les tests correspondants (`tests/demand pret.spec.ts`) sont **désactivés** avec `test.skip`, car le site ParaBank est hors service :
- l'inscription d'un client avec un identifiant unique est refusée (« This username already exists ») ;
- le service de prêt renvoie « An internal error has occurred and has been logged ».

Ils apparaissent comme « skipped » dans les rapports. Pour les réactiver quand le site sera rétabli, retirer la ligne `test.skip`.
