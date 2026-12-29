# Le livre de cinquième : dix énigmes par chapitre

Rémy, professeur de maths au collège : « **Tu pourrais m'en faire 10 par chapitre de 5ème , angle/priorité/etc.. en un seul bouquin** ». Même format que les pages de classe, qu'il adore : une page, un monde, un mot à trouver, sur des feuilles A4 à photocopier.

**Lis d'abord `CONSIGNE.md`, `CONSIGNE2.md` et `CONSIGNE4.md` en entier : tout y reste vrai.** Puis ceci, qui l'emporte. Ton chapitre est dans `PLAN5.md`, tes pages vont dans `pages5/NNN.mjs` :

```sh
node tools/enigmes/mondes/reserver.mjs --cinquieme 12 PANIER     # le mot est-il libre ? (un code de chiffres aussi se réserve)
node tools/enigmes/mondes/faire.mjs --cinquieme 12               # → tools/tmp/enigmes/mondes5/012.png, 012-page.png en grand, et ce qui cloche
```

## 1. Trois feuilles par chapitre, deux tailles de page
- **Les énigmes 1 à 8 du chapitre** : quatre par feuille A4, donc une carte de 9,6 × 13,5 cm. Les cotes sont celles de `CONSIGNE4.md` : consigne 42, tout autre texte 36, cases 100. Consigne : 170 signes au plus. Une à cinq minutes.
- **Les énigmes 9 et 10 (numéros en 9 et en 0) sont « les deux défis »** : deux par feuille, chacune sur une demi-feuille (13,4 × 18,8 cm). On y met plus de choses : consigne 32 au moins (260 signes), autre texte 28, cases 76. Cinq à quinze minutes, à plusieurs étapes, avec de quoi écrire ses calculs (une place claire et vide, en bas ou sur le côté : « brouillon », jamais obligatoire).
- `dur` sur 3 : énigmes 1 à 3 → 1 ; 4 à 8 → 2 ; 9 et 10 → 3.

## 2. C'est du vrai travail de 5e, caché dans un jeu
Les élèves ont douze ans : le dessin peut être drôle, jamais bébé.
1. **On ne trouve pas le mot sans faire les maths du chapitre.** Pas d'autre raccourci : ni la forme des objets, ni le mot qui se devine avec trois lettres, ni un décor qui montre la réponse. Et pas d'exercice déguisé (« calcule, puis écris la lettre ») dix fois de suite : chaque page a SON geste (relier, traverser, barrer, ranger, peser, tracer à la règle, reconnaître l'intrus, remonter un chemin…). `PLAN5.md` te le donne.
2. **Les fausses lettres sont les vraies erreurs des élèves** : 3 + 4 × 2 = 14 est écrit quelque part, et porte une lettre. Fais en sorte que ces fausses lettres ne forment aucun mot : l'élève voit qu'il s'est trompé.
3. **Les nombres sont choisis** : calculables de tête ou sur trois lignes de brouillon, sans calculatrice. Aucun résultat laid par accident.
4. **Le vocabulaire du collège français, exact** : abscisse, ordonnée, opposé, facteur, terme, côtés opposés, angles correspondants, effectif, fréquence, issue… et les notations : (AB) la droite, [AB] le segment, AB la longueur, l'angle avec son chapeau. Multiplier : « × », jamais « x ». Diviser : « : » ou une fraction. Virgule décimale. Vrai signe « − ». L'inconnue en italique.
5. **Aucune fraction à plat, nulle part**, pas même dans `etapes` : `FR(3, 4)` (consigne, étapes) et `frac(K, …)` (dessin), dans `maths.mjs`. Rémy l'a demandé quatre fois. `faire.mjs` refuse un « 3/4 ». Avec `FR` dans un paragraphe, interligne 2.1. Seule exception, `pouce` : il s'écrit dans un dessin, sans balise ; une fraction s'y dit en toutes lettres (« un quart »). Les limites de longueur se comptent sans les balises.
6. **Une figure dit vrai** : si elle porte des mesures, elle est tracée à ces mesures (calcule les coordonnées), et `verifier()` les relit sur le dessin (`mesure(A, S, B)`). Sinon, elle le dit : « Les figures ne sont pas en vraie grandeur. » Le codage (angle droit, longueurs égales, parallèles) est toujours là quand l'énigme en a besoin ; rien ne se « voit à l'œil ».
7. **La ligne rouge de Rémy** : « Rien ne remplace le geste. » Sur le papier, au contraire, on trace pour de bon, à la règle, à l'équerre, au compas : quand le plan le dit, prévois un fond clair, des points francs, des écarts d'au moins 5 mm sur la carte (55 unités) entre deux réponses possibles. La feuille est réduite et photocopiée : jamais de longueur en centimètres à mesurer, seulement des longueurs égales, des carreaux, ou des angles (qui, eux, ne changent pas).
8. Tableaux, axes, repères : `axe` et `repere` de `maths.mjs`. Un axe a son nom et son unité.
9. **La réponse** : un mot de 4 à 8 lettres, connu à douze ans ; ou, pour trois pages du chapitre AU PLUS, un code de 3 à 5 chiffres (un cadenas, un coffre), quand la lettre serait un détour. Un code doit pouvoir se contrôler : donne la somme de ses chiffres, dessinée dans la page.
10. `maths` : l'objectif du programme que la page travaille, en une ligne courte (le professeur choisit sa carte d'après elle). `etapes` : la solution expliquée comme au tableau, avec les calculs, 440 signes au plus. `pouce` : la question que Rémy poserait pour débloquer (96 signes), pas la réponse.

## 3. Dix mondes, un chapitre
Les dix pages d'un chapitre se côtoient. Dix décors, dix palettes, dix compositions ; le monde sert l'idée (l'accordéon s'ouvre comme on développe). `source: '5e, chapitre N'`.

## 4. Ce que les premiers lecteurs ont trouvé (28 décembre), et qu'on ne veut pas revoir
- **Un livre pour le collège** : ni bière, ni cigarette, même par hasard (un thermomètre blanc au bout rouge dans la gueule d'un dragon), ni arme, ni pari d'argent.
- **Un nombre, un trait, une lettre dessous** : cela se lit comme une fraction. La lettre va dans une pastille.
- **Un signe « − » collé au bord** d'une étiquette passe pour un tiret d'attache : de l'air autour.
- **Des boîtes-réponses de couleur** qui reprennent les couleurs des objets, dans un autre ordre : un faux indice. Boîtes neutres, et l'ordre dit dans la phrase.
- **La consigne nomme les choses par leur nom** : « le fil » quand l'élève a tracé un trait, « cadran » pour un tableau.
- **Une lettre à mi-chemin entre deux objets**, une étiquette qui frôle l'objet voisin.
- **En noir et blanc**, les petits signes de difficulté qui deviennent tous noirs, un trou blanc de grille qui passe pour une case.
- **Une lettre n'est jamais l'initiale de la chose qu'elle compte.** « p » pour les poules se lit « 2p, deux poules » : c'est l'erreur que le chapitre combat. Prendre x, y, n, a, b.
- **Une figure tracée à la règle n'est pas « à main levée ».** Écrire « Les longueurs ne sont pas respectées. »
- **« Son », « sa », « l'angle entre… » : un seul sens.** « Le carré d'un nombre est égal à son double » : le double de quoi ? « L'angle entre la droite et l'eau » : lequel des deux ? Nommer (« ce nombre », « l'angle marqué »).
- **Rien ne passe par-dessus une figure** : un secteur d'angle blanc efface la droite, une pastille cache un codage ou un angle droit. On dessine les droites et les codages EN DERNIER.
- **La lettre à recopier est SUR sa pièce**, ou plus près d'elle que de toute autre.
- **Le coup de pouce n'est PAS sur la carte de l'élève** (il est chez le professeur). Par où commencer, « pour la première fois », « le premier colis » : tout ce qui décide de la réponse est écrit ou dessiné dans la page.
- **Relis à voix haute toute suite de lettres** (bande, axe, tableau) : P et D côte à côte, et une classe de cinquième ne parle plus que de ça.
- **Les solutions restent au programme** : en 5e on résout ax = c et x + b = c. Un problème à deux étapes commence par un calcul (50 − 22 = 28), puis 4x = 28.
- **Dans une solution, « : » est une division.** « On ajoute 5³ = 125 : 225 petits cubes » se lit 125 divisé par 225. Vu trente fois. Entre deux nombres, écrire « donc », « soit », « c'est ». « Bloc 1 : », « 2 : », « B : » au début d'une phrase sont permis : l'imprimé les met en gras.
- **La solution se relit APRÈS chaque retouche de la page**, à côté de l'image résolue. Deux solutions du livre des 120 parlaient d'une page qui avait changé.
- **L'image résolue porte TOUT ce que la consigne demande d'écrire**, pas seulement le mot : résultats intermédiaires, tableaux, points placés.

À la fin : une ligne par page (numéro, titre, réponse, ✓), et ce qui te paraît fragile, surtout en maths. Rien de plus.
