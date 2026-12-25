# Dessiner une énigme muette : la consigne

Tu dessines dix pages : `tools/enigmes/muet/pages/NNN.mjs`. Lis d'abord en entier : ce fichier, tes lignes de `PLAN.md`, `kit.mjs`,
`tools/enigmes/huit/kit.mjs` (la trousse K), les trois modèles `pages/001.mjs`, `041.mjs`, `052.mjs`, et regarde leurs images
(`node tools/enigmes/muet/faire.mjs 1 41 52`, puis `tools/tmp/enigmes/muet/001.png`…). Pour chaque page, lis la source de l'idée indiquée au plan.

```js
export default { nom, reponse, dur /* 1 à 5, du plan */, maths: ['…'], h /* hauteur du dessin, 590 au plus */, source: 'enfants 2',
  intro, pouce, verifier: () => '…', marque: (K, i) => svg /* facultatif : au-dessus de la case i, autour de (0, 0), 56 × 40 */,
  decor: (K) => svg /* la vignette du haut */, dessin: (K) => svg /* l'énigme, dans 640 × h */, etapes: ['…', '…'] };
```

## Le style (c'est l'image envoyée par Rémy : il se respecte au millimètre)
- **Du trait bleu nuit sur du blanc.** Contours `K.o(3)` à `K.o(4)`, détails `K.o(1.6)` à `K.o(2.4)`. Les surfaces sont BLANCHES.
- **Deux accents, corail et jaune**, par petites touches : un dixième de la page au plus. `K.c('rouge')`, `K.c('jaune')` ; `K.c('rose')`, `K.c('paille')` : leurs versions pâles.
- **L'ombre, ce sont des hachures** : `K.hach([hautG, hautD, basD, basG], n)` sur la face de droite d'un volume, sous une étagère, au bord d'une tour.
- **Une tache pâle sous l'objet** : `K.tache(x, y, a, i)`. Pas de dégradé, pas d'ombre portée, pas de fond coloré, pas de grand aplat bleu nuit.
- Numéros d'objet : `K.gros(x, y, n)`, gras, sans rond. Au-dessus des cases : `K.mq(i + 1)`, en corail. Tableau nombre-lettre : `K.tableau(x, y, w, haut, bas)`.
- `K.ico('duck', x, y, 80)` : un petit dessin (noms : clés de `tools/tmp/enigmes/fluent-flat.json`, champ `icons`), passé au trait tout seul ; `{ accent: false }` le laisse
  tout blanc. Il est bon de 60 à 130. **Ce qui compte dans la page, dessine-le à la main** (formes simples, belles, avec deux ou trois vrais détails), comme les poupées et le
  château des modèles. Regarde le résultat : une icône qui devient un pâté se remplace.
- **De l'air.** Une grille nette, des alignements, des marges. Pas d'objets décoratifs semés au hasard dans l'énigme : on croirait à des indices.
- `decor(K)` : (0, 0) est au sol, au milieu de la vignette ; 320 de large (−160 à 160), 300 de haut (vers le haut, y négatifs). Un seul bel objet du thème, un disque jaune
  ou corail derrière quand cela l'aide. Il ne montre pas la réponse. Il n'est jamais le même que sur une autre de tes pages.

## Les règles, chacune payée
1. **Muet** : aucun mot dans le dessin (ni « départ », ni « exemple », ni « ou »). Lettres seules, nombres, unités et signes : oui. `intro` : une petite histoire de deux phrases
   courtes (110 signes au plus) qui met sur la voie sans jamais dire quoi faire ; ni impératif, ni question sur la méthode. Elle ne contient pas la réponse, ni ne la fait deviner.
2. **On comprend en regardant.** Quand la règle ne saute pas aux yeux, un petit cas résolu la montre : `K.exemple(x, y, w, h, svg)`, avec d'AUTRES données que l'énigme. Un adulte
   qui voit la page pour la première fois doit savoir quoi faire en une minute (dur 1 : en dix secondes ; dur 5 : cela peut se chercher, mais tout est sur la page).
3. **L'ordre des lettres se voit** : `marque`, des numéros, ou le sens naturel de lecture (une file, un chemin). Les marques sont les mêmes que dans le dessin.
4. **Une seule réponse défendable.** Pas de raccourci : les lettres ne sont pas dessinées dans l'ordre du mot, le tableau a deux à quatre lettres de trop, une erreur classique
   d'élève tombe sur une mauvaise lettre. Rien à plier, rien à découper. Tracer, relier, noircir, barrer : oui. Aucune mesure en cm.
5. **Jamais une information portée par la seule couleur** (la photocopie, à droite dans l'image de contrôle, doit se résoudre pareil).
6. **`verifier()` RÉSOUT** l'énigme à partir des données que `dessin` emploie et jette si une autre solution existe. Il ne recopie pas la réponse.
7. `K.corr(svg)` : ce qui n'apparaît qu'à la solution, en rouge (`K.ROUGE`, `K.rouge`, `K.entoure`). Elle se comprend d'un coup d'œil.
8. `pouce` : le coup de pouce écrit à l'envers en bas, 95 signes au plus ; il aide vraiment sans donner la réponse. `etapes` : deux à quatre phrases qui expliquent à un enfant ;
   calcule lettres et nombres depuis les données. Fractions TOUJOURS en colonne (`K.fraction`), en toutes lettres dans les textes. Vrai signe « − », « × », virgule décimale,
   guillemets « », apostrophe ’. Réponse en majuscules sans accent. Tutoiement, mots simples, aucun genre supposé pour l'enfant.
9. Lettres et nombres à lire : 24 au moins dans le dessin (l'outil refuse plus petit que 19).

## Le travail
```sh
node tools/enigmes/muet/faire.mjs 2 3        # tools/tmp/enigmes/muet/002.png : la page | la solution | la photocopie ; et ce qui cloche. 002-page.png : la page seule
```
Corrige tout ce que l'outil dit, puis **regarde chaque image avec Read** : lis la page comme un enfant qui la découvre, résous-la à la main, cherche ce qui se chevauche, ce qui est
laid, ce qui est vide, ce qu'on pourrait comprendre de travers. Refais jusqu'à en être fier : ce livre doit être le plus beau des quatre. Deux ou trois images à la fois au plus.

N'écris que tes fichiers de `pages/`, et au besoin `tools/enigmes/muet/outils-<ton premier numéro>.mjs`. Ne touche ni aux kits, ni aux autres pages, ni à git ; pas de commit, pas de
harnais. D'autres dessinent en même temps que toi : lance l'outil sur TES numéros seulement. Code et commentaires en français ; en tête de chaque fichier, une ou deux lignes : l'idée
et le piège. À la fin, rends une ligne par énigme (nom, réponse, ✓) et ce qui te paraît encore fragile. Rien de plus.
