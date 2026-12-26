# À demi-mot : la consigne

La suite de « De fil en aiguille », soixante pages. Tu dessines les tiennes : `tools/enigmes/fil/pages2/NNN.mjs`. Lis d'abord **en entier** : `tools/enigmes/muet/CONSIGNE.md` (le style,
la forme du fichier, les règles), `tools/enigmes/fil/CONSIGNE.md` (ce que ce livre-ci change), puis tes lignes de `tools/enigmes/fil/PLAN2.md`, puis les trousses `fil/kit.mjs`, `muet/kit.mjs`,
`huit/kit.mjs`. Trois modèles, du premier livre : `fil/pages/001.mjs`, `019.mjs` (des phrases et des images), `065.mjs` (des mots et des cases). Regarde leurs images :
`tools/tmp/enigmes/fil/001-page.png`, `019-page.png`, `065-page.png`.

```sh
node tools/enigmes/fil/faire.mjs --tome2 12 13     # tools/tmp/enigmes/fil2/012.png (page | solution | photocopie) et 012-page.png
```

## Ce que la langue demande en plus
1. **Des mots d'enfant de dix ans**, bien orthographiés, accents compris dans les textes ; capitales sans accent dans les grilles et les cases. Pas un mot familier, pas un mot d'adulte.
2. **Une image, un nom.** Une image qui peut se dire de deux façons (bateau ou voilier, bottes ou chaussures) se remplace, ou montre son nombre de lettres en petites cases sous elle. Demande-toi
   ce que dirait un enfant qui ne connaît pas ta liste. Une image abstraite (« partie », « agile ») ne se dessine pas : prends-en une autre.
3. **`verifier()` résout** avec les mots écrits dans la page : l'appariement, le démêlage, le partage n'a qu'une issue. Quand l'unicité dépend du dictionnaire, prouve-la dans ton scratchpad
   (323 000 mots : `/tmp/claude-0/-home-user-AtoutMath/c6f13149-d2cf-58fc-b989-0fe8ce4406d6/scratchpad/node_modules/an-array-of-french-words/index.json`, sans accents à ôter toi-même) et écris le résultat en commentaire ; la page n'importe pas le dictionnaire.
4. **Aucun mot malheureux** par hasard dans une grille ou un tableau de lettres, ni en rangée, ni en colonne, ni à l'envers : relis tes lettres de remplissage.
5. **Le mot ne se devine pas** avec trois lettres trouvées et le titre ; les lettres offertes (cartes, tableaux) en contiennent toujours trois ou quatre de trop, et les fausses pistes sont de vraies erreurs d'enfant.
6. **Ce qui est corail ne porte jamais seul une information** : la photocopie (colonne de droite) se résout pareil.

## Ce que les lecteurs à l'aveugle ont reproché au premier livre, et qu'on ne refait pas
- une règle que la page ne disait pas, alors que la preuve d'unicité s'appuyait dessus : tout ce que `verifier()` suppose est DIT ou MONTRÉ ;
- un exemple qui montrait autre chose que la règle ; un exemple trop petit pour être lu ;
- deux images voisines qu'on prenait l'une pour l'autre ; une image qu'on ne reconnaissait pas (redessine-la à la main, simple et grande) ;
- un ordre de lecture des lettres qu'il fallait deviner ;
- une page à moitié vide, ou un dessin tassé en haut : remplis la hauteur (h jusqu'à 590).

`etapes` : deux à quatre phrases, **430 signes au plus en tout** (au-delà, la solution s'imprime trop petit). `intro` : 170 au plus. `pouce` : 95 au plus. `mecanisme` : le nom du plan, 40 signes au plus.
Difficulté (`dur`) : celle du plan. Titre : le tien s'il est meilleur, mais il ne contient ni le mot ni un indice trop fort.

D'autres dessinent en même temps que toi : une ou deux pages à la fois, un seul navigateur, `timeout 60` sur tes recherches. N'écris que tes fichiers de `pages2/` et, au besoin,
`fil/outils2-<famille>.mjs`. Ni les kits, ni les pages des autres, ni git, ni harnais, ni serveur. À la fin : une ligne par page (numéro, titre, mot, ✓) et ce qui te paraît encore fragile. Rien de plus.
