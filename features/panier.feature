# language: en

Feature: Panier
  En tant que client connecté
  Je veux gérer les articles de mon panier
  Afin de préparer ma commande

  Background:
    Given je suis connecté avec un compte valide

  @TC5 @panier
  Scenario: Un produit ajouté apparaît dans le panier
    When j'ajoute le produit "Sauce Labs Backpack" au panier
    Then mon panier contient 1 article
    And mon panier contient uniquement le produit "Sauce Labs Backpack"

  @TC6 @panier
  Scenario: Un produit retiré du panier le laisse vide
    Given j'ai ajouté le produit "Sauce Labs Backpack" au panier
    When je retire le produit "Sauce Labs Backpack" du panier
    Then mon panier est vide
