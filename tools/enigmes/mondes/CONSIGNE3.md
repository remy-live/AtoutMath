# Le livre dès 5 ans : ce qui change

Rémy : « Pourrais tu en faire un encore plus simple avec 60 énigmes, j'adore ce que tu fais ».

**Lis d'abord `CONSIGNE.md` : les parties 2 (le monde), 3 (les cotes) et 4 (travailler à plusieurs) restent vraies**, ainsi que la preuve de l'énigme. Puis ceci, qui l'emporte. Ton plan est `PLAN3.md` : le mot de chaque page y est déjà choisi, on ne le change pas. Tes pages vont dans `pages3/NNN.mjs` :

```sh
node tools/enigmes/mondes/faire.mjs --petits 12       # → tools/tmp/enigmes/mondes3/012.png (page | solution | photocopie), 012-page.png en grand, et ce qui cloche
```
**Le modèle : `pages3/001.mjs`** et son image `tools/tmp/enigmes/mondes3/001-page.png`. Pour le niveau de dessin qu'il adore, regarde aussi `tools/tmp/enigmes/mondes2/008-page.png`, `015`, `021`, `032` : **il ne baisse pas parce que l'énigme est simple**, au contraire, l'image fait tout.
Le kit est `kit.mjs`, commenté : lis-le. Les pages d'avant sont des mines d'outils (personnages, eau, tissus) : tu peux en reprendre un tracé, jamais une composition.

## Pour un enfant de cinq ans
Il connaît ses lettres en CAPITALES et compte jusqu'à dix. Il ne lit pas : un grand lui lit la phrase une fois. Tout le reste se voit.
1. **Une phrase.** `consigne` : 70 signes au plus, espaces comprises, des mots de maternelle, et le dernier verbe est « écris » (« Suis le fil. Écris ses lettres. »). Corps 34 au moins.
2. **On comprend sans la phrase.** Une flèche, un début de chemin tracé, un premier exemple déjà fait, le même petit dessin au-dessus de la case : l'image dit la règle. L'exemple ne donne aucune lettre du mot.
3. **Une case, une étape.** De trois à cinq cases, et au-dessus de chacune ce qu'il faut chercher (`marque`) : un dessin, un nombre de points, un chiffre. Rien d'autre à retenir.
4. **Peu de choses, et grandes.** Ce qu'on regarde ou qu'on compte fait 120 au moins ; une lettre à trouver 60 au moins, en capitale, grasse, dans une écriture ronde et nette (jamais la fantaisie du titre) ; une case 88 au moins, claire.
5. **Une ou deux fausses pistes, pas plus**, et elles se voient fausses quand on regarde bien. Aucun piège de vocabulaire, aucun fait discutable, rien qui dépende de la couleur.
6. **Pas de lettre qui en imite une autre** : pas de Q près d'un O, le I a l'air d'un I, le L n'est pas un l.
7. **« Et c'est quoi ? »** : `K.quoi(x, y, o)` dessine trois ronds avec `P.quoi` (trois noms de dessins « Fluent », en couleurs) ; l'enfant entoure celui de son mot (`P.quoiBon`), et sait ainsi qu'il a gagné. Obligatoire sur chaque page, près des cases, le plus souvent à leur droite. Le mot a son dessin dans la liste plus bas.
   Les deux autres : des mots de trois à six lettres que cinq ans connaissent, dont un commence par la même lettre ou a la même longueur. On ne voit nulle part ailleurs dans la page le dessin du mot.
8. `pouce` : 80 signes au plus, une vraie aide, que le grand lira. `etapes` : une ou deux phrases, 240 signes au plus, avec le sourire. `dur` : 1, 2 ou 3, celui du plan. `source: 'petits NN'`. Le titre : 30 signes, il n'écrit pas le mot.
9. **De la gaieté.** Les personnages ont des yeux et une humeur ; il se passe quelque chose de drôle dans un coin. Rien qui fasse peur, rien de triste.

Les dessins des mots : VELO bicycle, PAIN baguette-bread, DENT tooth, LION lion, ROBE dress, SEAU bucket, ROUE wheel, LOUP wolf, NID nest-with-eggs, ILE desert-island, COQ rooster, MIEL honey-pot, ARC bow-and-arrow, LAIT glass-of-milk, KIWI kiwi-fruit, CANOE canoe, TRAIN locomotive, MOTO motorcycle, SCIE carpentry-saw, VACHE cow-face, CRABE crab,
OURS bear, ROBOT robot, SAC handbag, NEZ nose, LIT bed, BUS bus, LIVRE open-book, YOYO yo-yo, GRUE building-construction, MAIN hand-with-fingers-splayed, OLIVE olive, ROSE rose, BEBE baby, PLUME feather, TRAM tram-car, CLE key, TENTE tent, TAXI taxi, DINDE turkey, STYLO pen, GLACE soft-ice-cream, CERF deer, PECHE peach, BALAI broom, POIRE pear, NUAGE cloud,
CHIEN dog-face, CHAT cat-face, LAMA llama, SINGE monkey-face, ARBRE deciduous-tree, POULE chicken, FEU fire, PILE battery, REGLE straight-ruler, VER worm, AVION airplane, FEE woman-fairy, SAVON soap. Les noms des autres : les clés de `tools/tmp/enigmes/fluent-flat.json`.

## Ce que les lecteurs des livres d'avant ont trouvé, et qu'on ne veut pas revoir
Une phrase qui oublie de dire d'écrire ; deux numéros pour deux choses différentes ; un exemple qui apprend de travers ; un décor qui répond à la place de l'énigme ; un objet que deux enfants nomment autrement ; une lettre qui se lit de deux façons ; une case trop petite ou posée sur du sombre ; un texte collé au bord de son étiquette ; un dé, une main ou une ombre dessinés à l'envers.
Avant de rendre une page, joue-la avec la seule image, comme si tu ne savais pas lire.

**Une page à la fois** : écris-la, lance `faire.mjs --petits NN`, regarde `NNN-page.png` en grand (Read), corrige, et ne passe à la suivante que quand elle est belle et que l'outil dit ✓. Regarde aussi une fois la photocopie (`NNN-nb.png`). N'écris que tes pages et, si tu veux, `outils-3<ton lot>.mjs`. Ne touche à rien d'autre, ni git, ni épreuves, ni `reserver.mjs`.
