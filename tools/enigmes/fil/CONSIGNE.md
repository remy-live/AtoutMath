# De fil en aiguille : la consigne

Cent pages, cent mécanismes. Tu dessines les tiennes : `tools/enigmes/fil/pages/NNN.mjs`. Lis d'abord **en entier** : `tools/enigmes/muet/CONSIGNE.md` (le style, la forme du
fichier, les règles, chacune payée), puis ce qui suit, qui la complète ou la corrige, puis tes lignes de `tools/enigmes/fil/PLAN.md`, `fil/kit.mjs`, `muet/kit.mjs`,
`huit/kit.mjs` (la trousse K), et les deux modèles de ce livre : `fil/pages/001.mjs` (une histoire,
une règle à trouver) et `fil/pages/037.mjs` (une grille à règle dite, avec son petit cas résolu). Regarde leurs images : `tools/tmp/enigmes/fil/001-page.png`, `037.png`.

## Ce qui change
- **Peu de texte, mais la règle se dit.** Rémy : « qqch de très ludique et logique qui tient sur une page avec peu de texte ou il faut chercher les liens ». Quand le mécanisme a une
  règle qu'on ne devine pas (akari, masyu, takuzu…), `intro` la dit, en deux ou trois phrases claires et vives, 170 signes au plus, et un petit cas résolu la montre
  (`K.exemple(x, y, w, h, svg)`, où `svg` se place par rapport à (x, y)). Quand le plaisir est de trouver la règle, `intro` est une petite histoire qui ne la dit pas. Toujours rien d'autre à lire, sauf si le plan le demande.
- **Deux champs de plus** : `mecanisme: 'le slitherlink'` (son nom, celui du plan) et `image: (K) => svg`, le dessin de la RÉPONSE, centré en (0, 0), dans 100 × 100, reconnaissable
  à 40 px de haut (un dessin à toi, ou `K.ico('nom', 0, 0, 96)`). Il sera pendu au fil de la page suivante : c'est ainsi que l'enfant sait s'il a juste.
- `source: 'nouveau'`. `decor` : 260 de haut au plus (le fil passe au-dessus). Imports : `from '../kit.mjs'` et `'../../huit/kit.mjs'`, `'../../huit/dessins.mjs'`.
- **Rien de copié.** Les mécanismes appartiennent à tout le monde ; les grilles, les personnages et les textes, non. Tout est de toi. Aucun nom de marque ou de livre du commerce.

## Ce qui fait une bonne page ici
1. **Le mécanisme est à l'honneur** : c'est l'exemplaire qu'on retiendra de ce genre de casse-tête. Une vraie petite découverte en route, pas un remplissage.
2. **Solution unique, prouvée** : `verifier()` RÉSOUT (recherche complète) à partir des données dessinées, compte les solutions, jette s'il y en a deux, puis en tire le mot.
   Il répond en moins de deux secondes. Pour fabriquer une grille, écris ton générateur dans ton dossier de travail (le scratchpad), pas dans le dépôt ; la page ne garde que les données.
3. **Résoluble sans pari** par un collégien, à la difficulté du plan (1 à 5). Une grille trop vide est une mauvaise grille : ajoute des indices.
4. **L'extraction est immédiate** : une fois résolu, le mot se lit en dix secondes, et la page le dit (`marque`, numéros, exemple).
5. **On ne devine pas le mot.** Le titre, le décor et l'histoire n'y mènent pas ; les lettres visibles en contiennent d'autres. Si le mot du plan se devine avec ton décor, change le décor.
6. **Belle** : une grille est un objet (un carrelage, un jardin, une vitrine), pas un tableau. Les cases font 44 au moins, les nombres et lettres 24 au moins.
7. Si l'idée du plan ne tient pas, garde le mécanisme et le mot, change le reste, et dis-le à la fin.

## Le travail
```sh
node tools/enigmes/fil/faire.mjs 12 13       # tools/tmp/enigmes/fil/012.png (page | solution | photocopie) et 012-page.png
```
Corrige tout ce que l'outil dit, puis **regarde chaque image** (Read, deux ou trois à la fois) et résous-la à la main comme un enfant qui la découvre. La colonne de droite est la photocopie :
elle doit se résoudre pareil. D'autres dessinent en même temps que toi, la machine n'a que quatre cœurs : lance l'outil sur UNE ou DEUX pages à la fois, un seul navigateur, et borne tes
recherches (`timeout 60`). N'écris que tes fichiers de `fil/pages/` et, au besoin, `fil/outils-<famille>.mjs`. Ni les kits, ni les pages des autres, ni git, ni harnais, ni serveur.
À la fin : une ligne par page (numéro, titre, mot, ✓), et ce qui te paraît encore fragile. Rien de plus.
