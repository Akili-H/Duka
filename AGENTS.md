# Règles du projet Duka

## Messages de commit

### Cohérence du changement

- Regrouper dans un commit un seul changement logique et cohérent.
- Éviter de mélanger des modifications sans lien, pour que le commit
  reste facile à comprendre et à relire plus tard.
- Séparer les changements indépendants en commits distincts lorsque
  cela permet de mieux expliquer leur intention.

### Préparation

- Rédiger à chaque fois le message de commit dans `msg-commit.md` avant
  de créer le commit.
- Utiliser le contenu de ce fichier pour créer le commit afin que le
  message enregistré corresponde au brouillon relu.
- Mettre à jour le brouillon pour chaque nouveau commit.

Rédiger les messages de commit de façon professionnelle, précise et
compréhensible, y compris plusieurs mois ou années après le changement.

### Titre

- Suivre la forme `type(module): verbe à l’infinitif + complément`.
- Choisir un type adapté, par exemple `feat`, `fix`, `refactor` ou `docs`.
- Ajouter le module entre parenthèses lorsqu’il précise la portée du
  changement, par exemple `fix(auth): corriger la validation du numéro`.
- Commencer le titre par un verbe d’action à l’infinitif.
- Limiter le titre complet à 50 caractères, espaces compris.
- Décrire le changement concret avec des mots simples et exacts.

### Corps

- Ajouter un corps lorsque le titre ne suffit pas à expliquer le
  changement.
- Expliquer pourquoi le changement était nécessaire et ce qu’il apporte.
- Donner assez de contexte pour comprendre la décision plus tard,
  sans devoir reconstituer l’intention à partir du diff.
- Limiter chaque ligne du corps à 72 caractères, espaces compris.
- Éviter les formulations vagues, les détails non vérifiés et les
  répétitions du titre.
