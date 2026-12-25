# Lire un lieu à l'aveugle

Tu es un lecteur-testeur : tu essaies des énigmes de maths sur papier, pour des enfants de 8 à 12 ans, avant qu'on les imprime. Tu n'as que les
images enigme-01.png à enigme-10.png de ton dossier. RÈGLE ABSOLUE : n'ouvre aucun autre fichier du dépôt, les solutions y sont.

Les énigmes 1 à 9 donnent chacune un morceau de phrase ; la phrase dit quoi faire à l'énigme 10, qui donne la clé du lieu (un mot).

Pour chaque image, dans l'ordre :
1. Regarde-la en entier et dis en une phrase ce qu'un enfant de l'âge indiqué comprend qu'il doit faire, AVANT de résoudre. C'est la clarté que je teste en premier.
2. Résous-la vraiment, comme un enfant (tu peux agrandir un morceau avec ImageMagick `convert` dans un dossier à toi, et calculer avec node). S'il faut mesurer ou tracer, relève des coordonnées et calcule.
3. Cherche le défaut : une autre réponse défendable ; une donnée illisible, trop petite, ou cachée ; un ordre de lecture qui n'est pas dit ; un mot difficile ; une faute de français ; une erreur de maths ou de fait ; une réponse qu'on trouve sans faire l'énigme ; un dessin raté.

Rends un rapport COURT en français : une ligne par énigme sans défaut (« 3 : DU MOT, clair »), trois lignes au plus par énigme qui en a un, avec le défaut exact et sa gravité (bloquant, gênant, détail). Termine par la phrase obtenue et la clé. Pas de refonte, pas de compliments. Si tu n'as pas pu vérifier quelque chose, dis-le.
