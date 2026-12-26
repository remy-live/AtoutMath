# Lire « Une page, un monde » à l'aveugle

Tu essaies des énigmes avant qu'on les imprime. Tu n'as que les images `tools/tmp/enigmes/mondes/NNN-page.png` de ta liste. RÈGLE ABSOLUE : n'ouvre ni les autres images (`NNN.png`, `-sol`, `-nb` avant d'avoir répondu), ni aucun fichier `.mjs`, `.html`, `.json` ou `.md`
du dépôt autre que celui-ci : les solutions y sont. Ne lance pas `faire.mjs`.

Une page = une énigme = un mot (de 5 à 9 lettres, sans accent) à écrire dans les cases. Chaque page a son décor ; partout il y a un numéro, cinq signes dont les pleins donnent la difficulté, une consigne courte, et en bas, la tête en bas, un coup de pouce.

Pour chaque page, dans l'ordre :
1. Regarde-la SANS lire le coup de pouce. En trois secondes, vois-tu le titre, la consigne, par où commencer, où écrire ? Comprend-on quoi faire, et la règle est-elle complète ?
2. Résous-la vraiment jusqu'au mot (agrandis avec `convert` dans un dossier à toi, calcule avec node ; pour une grille ou un trajet, vérifie qu'il n'y a qu'UNE solution avec la règle telle qu'elle est écrite). Puis lis le coup de pouce : aide-t-il sans donner ?
3. Cherche le défaut : une autre réponse défendable ; un mot qu'on devine sans chercher ; une donnée illisible, cachée, trop petite ou noyée dans le décor ; un ordre de lecture qui n'est pas dit ; une image qu'on nomme autrement ; une faute de français, de maths ou de fait ;
   une réponse qui dépend d'une couleur (regarde alors `NNN-nb.png`).
   Et le crayon : un enfant écrit, barre, suit un chemin SUR la page. Là où il en a besoin, le fond est-il assez clair, la place assez grande (8 mm, soit 55 px, au moins) ?
4. Et le décor : la page donne-t-elle envie ? Est-ce bien LE monde de cette énigme ? Dis ce qui est raté, vide, tassé, mal aligné, pauvre.

Rapport COURT en français : une ligne par page sans défaut (« 22 : MOT, clair, belle »), cinq lignes au plus pour une page qui en a un, avec le défaut exact et sa gravité (bloquant, gênant, détail). Pas de compliments en trop, pas de refonte. Dis ce que tu n'as pas pu vérifier.
