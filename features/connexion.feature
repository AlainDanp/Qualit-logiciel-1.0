Feature: Connexion au site
  En tant que client de la boutique
  Je veux me connecter avec mon compte
  Afin d'accéder au catalogue des produits

  @TC1 @SCRUM-xx
  Scenario: Un utilisateur valide accède à la liste des produits
    Given je suis sur la page de connexion
    When je me connecte avec un identifiant et un mot de passe valides
    Then la liste des produits s'affiche

  @TC2 @SCRUM-xx
  Scenario: Un mot de passe incorrect est refusé avec un message explicite
    Given je suis sur la page de connexion
    When je me connecte avec un identifiant valide et un mot de passe incorrect
    Then un message m'informe que mes identifiants sont incorrects
    And je reste sur la page de connexion

  @TC3
  Scenario Outline: Connexion refusée quand un champ obligatoire est vide
    Given je suis sur la page de connexion
    When je me connecte avec l'identifiant "<identifiant>" et le mot de passe "<motdepasse>"
    Then le message "<message>" s'affiche
    And je reste sur la page de connexion

    Examples:
      | identifiant   | motdepasse           | message              |
      |               |                      | Username is required |
      |               | mauvais_mot_de_passe | Username is required |
      | standard_user |                      | Password is required |

  @TC4
  Scenario: Le catalogue est réservé aux clients connectés
    Given je ne suis pas connecté
    When j'essaie d'ouvrir le catalogue des produits
    Then un message m'indique que je dois être connecté
