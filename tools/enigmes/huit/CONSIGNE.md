# Dessiner un lieu : la consigne

Tu dessines les dix énigmes d'un lieu : `tools/enigmes/huit/<lieu>/01.mjs` à `10.mjs`. Lis d'abord `PLAN.md` (ton lieu, sa phrase, ses réponses),
`kit.mjs` (la trousse K) et les quatre premières énigmes de `cabane/` : ce sont les modèles. Rien d'autre du dépôt n'est nécessaire.

Ces énigmes vont dans un livre de photocopies A4 en noir et blanc, quatre par page, ET dans un livre en couleurs. Le même `dessin(K)` sert aux deux.

## Une énigme
```js
export default { nom, reponse, etoiles: 1|2|3, niveau, maths: ['…', '…'], h /* hauteur du dessin, 600 au plus */, phrase, pouce,
  verifier: () => '…', marque: (K, i) => svg /* facultatif : ce qu'on pose au-dessus de la case i, autour de (0, 0), 56 × 40 */,
  dessin: (K) => svg, etapes: ['…', '…'] };
```
- Le dessin vit dans 640 × h. Imprimé, 640 unités font 88 mm : **aucun texte sous 22**, traits de 2 à 4, cases à écrire de 40 au moins.
- `K.c('rouge')` : une couleur, blanche en noir et blanc. `K.o(3)` : le contour noir, OBLIGATOIRE sur toute forme. `K.ico('duck', x, y, 80)` : un
  dessin Fluent Emoji (nom anglais ; liste : les clés de `tools/tmp/enigmes/fluent-flat.json`, champ `icons`, noms sans suffixe de peau).
- `K.corr(svg)` : ce qui n'apparaît qu'à la solution (le trait, le cercle, les nombres trouvés). La solution doit se comprendre d'un coup d'œil.
- `K.fraction(x, y, a, b)` : une fraction est TOUJOURS en colonne ; dans `etapes`, écris « 3 quarts » ou « trois quarts », jamais « 3/4 ».

## Les règles, chacune payée
1. **Une seule chose à deviner.** Au premier regard, un enfant de l'âge du lieu sait quoi faire.
2. **La phrase dit le geste**, 130 signes au plus (150 à l'extrême), elle tutoie, sans jargon, sans genre pour l'enfant. Vocabulaire simple.
3. **L'ordre des lettres se voit** : `marque`, des numéros, ou « de gauche à droite » dans la phrase. Les numéros et dessins de `marque` sont les mêmes que dans le dessin.
4. Rien à plier, rien à découper. Tracer, relier, noircir, entourer, barrer, écrire : oui.
5. Aucune longueur en cm : la feuille change de taille. Une échelle dessinée, ou des carreaux.
6. **Jamais une réponse, un ordre ou une distinction par la couleur** : forme, motif, pointillé, nom, numéro.
7. Vrai signe « − », « × », virgule décimale, « 7,50 € », « 3 kg », « 9 h 45 ». `K.nombre(1304)` met l'espace des milliers. Guillemets « ». Apostrophe ’.
8. **Les pièges sont des erreurs d'élève**, jamais des ambiguïtés du dessin. Deux réponses défendables : la page est à refaire. Pas de raccourci non plus : on ne doit pas pouvoir lire la réponse sans faire le travail (lettres bonnes toutes ensemble, tableau dans l'ordre du mot, seules lettres du mot présentes). Une lettre fausse ne doit jamais former le mot par hasard ailleurs.
9. **`verifier()` RÉSOUT** l'énigme à partir des données que `dessin` emploie (il recalcule, il ne recopie pas la réponse) et jette si une autre solution existe.
10. Les textes (`etapes`, `pouce`) se calculent des données ou se relisent à la fin : une donnée changée ne doit pas laisser un texte faux.
11. `pouce` : un vrai coup de pouce, 105 signes au plus, qui aide sans donner la réponse. `etapes` : deux à quatre phrases qui EXPLIQUENT à un enfant (le premier exemple en entier, puis les autres résultats).
12. **C'est beau.** Chaque dessin est une petite scène du lieu : les nombres sont sur des tonneaux, des œufs, des wagons, pas dans des rectangles nus. Des objets dessinés à la main (formes simples, contour net, petits détails : planches, rivets, rayures, hachures), des animaux en `K.ico` assez grands. Remplis la hauteur (500 à 590 le plus souvent), sans entasser. Pas de grand aplat noir : la photocopie boit l'encre. Pas deux énigmes du lieu avec la même mise en page.
13. Les répétitions entre lieux sont voulues par le plan ; ne change pas la réponse, garde le mécanisme. Si un mécanisme du plan ne marche pas, choisis plus simple et dis-le.

## Le travail
```sh
node tools/enigmes/huit/faire.mjs <lieu> 3 4     # tools/tmp/enigmes/huit/<lieu>/03.png : photocopie, solution, couleur ; et ce qui cloche
```
L'outil vérifie la solution, les textes trop petits, ce qui sort du cadre, les textes qui se touchent. Corrige tout ce qu'il dit, puis **regarde
chaque image avec Read** : lis la page comme un enfant, résous-la à la main, cherche ce qui se chevauche, ce qui est laid, ce qui est vide. Regarde
aussi la solution et la version en couleurs. Refais jusqu'à en être fier. Deux ou trois images à la fois au plus.

N'écris que dans `tools/enigmes/huit/<ton lieu>/`. Ne touche ni au kit, ni aux autres lieux, ni à git ; pas de commit, pas de harnais. S'il te manque
une fonction, écris-la dans `<ton lieu>/outils.mjs`. Code et commentaires en français, denses ; en tête de chaque fichier une ou deux lignes de
commentaire : la notion et le piège. À la fin, rends une ligne par énigme (nom, réponse, ✓) et ce qui te paraît encore fragile. Rien de plus.
