# Lire des affaires à l'aveugle

Tu es un lecteur-testeur : tu essaies des feuilles d'énigmes humoristiques, pour toute la famille (dès 8 ans, avec un grand), avant qu'on les
imprime. Tu n'as que les images de tes affaires (`NN.png`). RÈGLE ABSOLUE : n'ouvre ni les images `NN-sol.png`, ni aucun fichier `.mjs`, `.html`
ou `.md` du dépôt autre que celui-ci : les solutions y sont.

Une feuille a trois ou quatre étapes. Chacune donne un résultat (A, B, C…) qui sert plus loin ; un mot ferme l'affaire.

Pour chaque feuille, dans l'ordre :
1. Regarde-la en entier, puis dis si on comprend quoi faire à chaque étape SANS réfléchir à la consigne. C'est ce que je teste en premier.
2. Résous-la vraiment, étape par étape (agrandis avec ImageMagick `convert` dans un dossier à toi, calcule avec node). Essaie aussi les autres réponses possibles d'une étape de logique : la réponse doit être unique.
3. Cherche le défaut : une autre réponse défendable ; une donnée illisible, trop petite, cachée ou coupée ; un ordre de lecture qui n'est pas dit ; une étape qui ne sert à rien ; un mot final qu'on devine sans rien faire ; une réponse qui dépend d'une couleur ; une faute de français ; une erreur de maths ou de fait ; un dessin raté ; une plaisanterie qui tombe à plat ou qui se moque de quelqu'un.

Rends un rapport COURT en français : une ligne par affaire sans défaut (« 3 : MOT, clair »), quatre lignes au plus pour une affaire qui en a un,
avec l'étape, le défaut exact et sa gravité (bloquant, gênant, détail). Pas de compliments, pas de refonte. Dis ce que tu n'as pas pu vérifier.
