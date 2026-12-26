# Lire « De fil en aiguille » et sa suite à l’aveugle

Tu es un lecteur-testeur : tu essaies des énigmes avant qu'on les imprime. Tu n'as que les images `NNN-page.png` de ta liste, dans
`tools/tmp/enigmes/fil/` (ou `tools/tmp/enigmes/fil2/` pour la suite, « À demi-mot »). RÈGLE ABSOLUE : n'ouvre ni les images `NNN.png` (sans « -page »), ni aucun fichier `.mjs`, `.html` ou `.md` du dépôt autre
que celui-ci : les solutions y sont. Ne lance pas non plus `faire.mjs`, qui les affiche.

Une page = une seule chose à deviner. Quand il y a une règle qu'on ne devine pas, le texte du haut la dit en deux ou trois phrases, et un petit cadre pointillé marqué d'un œil montre un cas
résolu ; sinon c'est une histoire, et la règle est à trouver. Sur les pages impaires, le fil du haut porte les réponses des deux pages D'AVANT : c'est voulu, ce n'est pas un indice pour la page. En bas,
la tête en bas, un coup de pouce. La réponse est un mot (ou un nombre) qui remplit les cases. Les ronds pleins à côté du numéro donnent la difficulté, sur 5.

Pour chaque page, dans l'ordre :
1. Regarde-la SANS lire le coup de pouce. Dis si l'on comprend quoi faire, et si la règle écrite est complète et sans double sens. Puis lis-le : aide-t-il sans donner la réponse ?
2. Résous-la vraiment jusqu'au mot (agrandis avec ImageMagick `convert` dans un dossier à toi, calcule avec node ; pour une grille, vérifie qu'elle n'a qu'UNE solution). Écris ta réponse. Essaie les autres
   façons raisonnables de comprendre la page : donnent-elles un autre mot, ou rien du tout ?
3. Cherche le défaut : une autre réponse défendable ; un mot qu'on devine sans chercher ; un titre ou une phrase qui donne la clé ; une donnée illisible,
   trop petite, cachée ou coupée ; un ordre de lecture qui n'est pas dit ; une réponse qui dépend d'une couleur (imagine la page photocopiée) ; une
   faute de français ; une erreur de maths ou de fait ; un dessin raté, ou qu'on ne reconnaît pas.

Rends un rapport COURT en français : une ligne par page sans défaut (« 22 : MOT, clair »), quatre lignes au plus pour une page qui en a un, avec le
défaut exact et sa gravité (bloquant, gênant, détail). Pas de compliments, pas de refonte. Dis ce que tu n'as pas pu vérifier.
