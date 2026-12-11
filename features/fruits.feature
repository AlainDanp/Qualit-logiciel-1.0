# Bonus TP3 : mock d'API.
# SauceDemo ne fait aucun appel d'API metier cote navigateur : ces scenarios portent
# sur la demo Playwright « api-mocking », qui charge sa liste depuis GET api/v1/fruits.
# Le mock est toujours pose dans un Given, AVANT le When qui ouvre la page.

@mock
Feature: Liste des fruits
  En tant que visiteur du magasin
  Je veux voir la liste des fruits disponibles
  Afin de choisir ce que j'achète

  @TC7
  Scenario: La liste affiche les fruits proposés par le magasin
    Given le magasin propose uniquement les fruits suivants :
      | Fraise |
      | Mangue |
    When j'ouvre la liste des fruits
    Then la liste affiche exactement les fruits suivants :
      | Fraise |
      | Mangue |

  @TC8
  Scenario: Aucun fruit n'est affiché quand le magasin n'en propose aucun
    Given le magasin ne propose aucun fruit
    When j'ouvre la liste des fruits
    Then aucun fruit n'est affiché

  # Constat : le site ne previent pas l'utilisateur (voir README).
  @TC9
  Scenario: Aucun fruit n'est affiché quand le service des fruits est indisponible
    Given le service des fruits est indisponible
    When j'ouvre la liste des fruits
    Then aucun fruit n'est affiché

  # Contre le vrai serveur, sans mock : le mock complete le bout en bout, il ne le remplace pas.
  @TC10
  Scenario: La liste des fruits est demandée au service à l'ouverture de la page
    When j'ouvre la liste des fruits
    Then la liste des fruits est demandée au service
    And la liste affiche au moins un fruit
