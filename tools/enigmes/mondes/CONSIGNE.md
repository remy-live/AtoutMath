# Une page, un monde : la consigne

Rémy, professeur de maths au collège, a reçu une liste de 120 idées d'énigmes et a répondu : « et bien tu me fais un livret avec les 120 idées d'énigmes
avec des design différents poru chaque qui s'adapte le mieux ». Une page = une énigme = **UN mot à trouver**, pour des 8-14 ans qui jouent seuls, au crayon.
Tu en fais dix. Ses goûts, avec ses mots : « il faut qu'ils soient magnifiques », « Fais des choses jolies quand même », « Tout est malin », peu de texte, un peu d'humour.

## Lis d'abord
`PLAN.md` (tes numéros : la règle, le monde, les écritures, la difficulté), `kit.mjs` **en entier** (la trousse : elle est commentée), `pages/103.mjs` (le modèle) et son image
`tools/tmp/enigmes/mondes/103.png`. La règle de ton idée est redite plus en détail, avec la page de revue où on l'a vue, dans `/tmp/claude-0/mag/releves/lot*.md` : cherche-la par son nom ou son numéro.
On n'en prend que la règle : **aucune grille, aucun mot, aucun texte, aucun dessin de la revue**.

```sh
node tools/enigmes/mondes/reserver.mjs 48 VAGUES       # AVANT de construire : le mot est-il libre ? (fais-le une page à la fois)
node tools/enigmes/mondes/faire.mjs 48                 # → tools/tmp/enigmes/mondes/048.png (page | solution | photocopie), 048-page.png en grand ; et ce qui cloche
```
Une page est finie quand `faire.mjs` dit ✓ ET que tu l'as regardée en grand (Read sur `NNN-page.png`) sans rien trouver à redire.

## 1. L'énigme
1. **Elle se résout vraiment.** `verifier()` part des données DESSINÉES (les mêmes constantes) et cherche toutes les solutions : il en exige une seule, et rend le mot. Pas de `return 'MOT'`. Ce qui est trop lourd
   (dictionnaire, recherche de grilles) se fait dans un script à toi sous `/tmp/claude-0/mondes-<ton lot>/`, `timeout 60`, résultat noté en commentaire. Dictionnaire de 323 000 mots sans dépendance :
   `/tmp/claude-0/-home-user-AtoutMath/c6f13149-d2cf-58fc-b989-0fe8ce4406d6/scratchpad/node_modules/an-array-of-french-words/index.json`.
2. **Tout ce que l'unicité suppose est dit ou montré** dans la page. Une règle qui ne se devine pas est écrite dans `consigne` (200 signes au plus, français simple, tutoiement) et montrée par un petit exemple résolu, dessiné dans le monde de la page.
   Si la découverte de la règle EST l'énigme, deux ou trois exemples la rendent certaine.
3. **On sait quoi écrire et dans quel ordre** : les cases portent des repères (`marque`) qu'on retrouve dans le dessin. On sait aussi quelles lettres garder.
4. **Le mot** : de 5 à 9 lettres, un mot d'enfant, sans accent dans les cases, en clin d'œil avec le monde si possible, mais qu'on ne devine ni par le titre ni avec trois lettres. Les lettres offertes contiennent trois ou quatre leurres, et
   les fausses pistes sont de vraies erreurs d'enfant (elles donnent des lettres fausses, ou rien, jamais un autre vrai mot).
5. **Une image, un nom** : une image qui se dit de deux façons montre son nombre de lettres en petites cases, ou se remplace. Pas de mot familier ni grossier, même par hasard dans une grille.
6. **La couleur n'est jamais une donnée** : la photocopie (colonne de droite) se résout pareil. Rien à découper ni à plier. Aucun nom de marque, de personnage ou de jeu du commerce ; personne de réel. Des dés, des cartes, oui ; des paris, de l'argent joué, non.
7. Difficulté : celle du plan (● un enfant de 8 ans seul en deux minutes ; ●●●● un bon quart d'heure pour un 4e). Si l'idée est trop dure ou bancale telle quelle, simplifie-la sans la trahir.

## 2. Le monde (la moitié de ton travail)
Cent vingt pages, cent vingt mondes. **Quelqu'un qui feuillette doit s'arrêter à chaque page.** Un monde n'est pas un fond avec une énigme posée dessus : l'énigme est FAITE de ce monde. Les données sont des objets du lieu, les cases de la réponse aussi
(étiquettes, tuiles, tickets, tesselles, hublots…), le numéro et la difficulté aussi (`K.points` accepte ton propre signe : clés, étoiles, bougies…), le titre est l'enseigne de l'endroit.

- **Compose** : une grande forme dominante, un contraste d'échelles franc, un vide voulu. Le titre est GRAND et a du caractère. Évite la pile « titre, paragraphe, dessin, cases » toujours pareille : le titre peut courir en diagonale, en bandeau, sur une enseigne, en colonne ;
  la consigne peut tenir dans une bulle, un écriteau, une étiquette, une page. Mais l'œil trouve en trois secondes : le titre, la consigne, par où commencer, où écrire.
- **Une palette serrée** : quatre à six couleurs choisies pour CE monde, déclarées dans `C` (avec `encre`, et `corr` : la couleur de la solution, bien visible sur ta page). Pas d'arc-en-ciel, pas de gris par défaut, pas le blanc cassé avec du corail des autres livres.
- **De la matière** : `K.grain`, `K.fx.rugueux/craie/tampon/aquarelle/relief/ombre/lueur`, `K.hachures`, `K.trame`, `K.vichy`, `K.motif`, `K.degrade`. Une gravure a des hachures, une linogravure des bords qui bavent, une broderie des points. Peu d'effets, mais les bons ; jamais de filtre sur un texte qu'on doit lire petit.
- **Des dessins justes** : dessine à la main (tracés, symétries, boucles) ce qui fait le lieu. Les petits dessins tout faits (`K.ico` : Fluent en couleurs, « noir: » au pochoir, « ph: », « tabler: ») servent aux objets à nommer, **repeints dans ta palette**
  (`teintes`, `f`, `ombre`, `cerne`). Un émoji brut au milieu d'une estampe ruine la page. Tout ce qu'un enfant doit reconnaître est grand (70 au moins) et sans ambiguïté.
- **Des écritures qui ont du sens** : celles du plan (tu peux en changer : `polices.json` en a cent), deux ou trois par page. Le titre dans la plus marquée ; la consigne dans une qui se lit bien, 28 à 34 de corps, jamais une police de fantaisie en long.
- **La photocopie** : `NB` donne les couleurs du noir et blanc. Fond blanc, encre noire, peu d'aplats sombres (`faire.mjs` mesure le blanc). Sur un monde de nuit, c'est à toi d'inverser : `NB: { nuit: '#fff', craie: '#111' }`.
- **Le crayon** : sur un fond sombre il ne marque pas. Partout où l'enfant doit écrire, barrer ou suivre un chemin, il lui faut du clair, et 8 mm (55 de large) pour une lettre ou un nombre.
- `monde` : le nom du lieu en dix mots.

Ne copie la composition ni du modèle 103, ni de tes propres pages : tes dix doivent sembler faites par dix personnes. Regarde de temps en temps `ls -t tools/tmp/enigmes/mondes/*-page.png` : si une page voisine ressemble à la tienne, éloigne-toi.

## 3. Les cotes
La page : 1050 × 1575 ; `K.fond(...)` la couvre et déborde. Rien d'utile hors de 66…984 en largeur, 50…1540 en hauteur. Textes utiles : 24 de corps au moins (28 et plus pour la consigne). `K.cases(y, …)` : le bas des cases au-dessus de 1490. `K.pied(...)` toujours, en dernier (il lui faut un fond calme
sous 1500…1540 : un bandeau, au besoin). `pouce` : 96 signes au plus, il aide sans donner. `etapes` : deux à quatre phrases, 440 signes au plus en tout, qui disent COMMENT on trouve ; la page de solution (`K.sol`) montre le chemin à la couleur `corr` (`K.corr(svg)`, `K.entoure`).
Titre : 30 signes au plus, à toi si tu trouves mieux que celui du plan ; il ne dit pas le mot. `maths` : une à trois notions. `mecanisme` : 40 signes au plus. `source: 'idée NN'`.
En tête de fichier, un commentaire de deux à quatre lignes : la règle, le piège, et comment l'unicité est prouvée. Tout en français.

## 4. Travailler à douze
D'autres dessinent en même temps : une page à la fois, un seul navigateur, pas de boucle sur toutes les pages. N'écris que `pages/NNN.mjs` (les tiennes) et, si tu veux partager des tracés entre tes pages, `outils-<ton lot>.mjs`. Pas touche à `kit.mjs`, à `PLAN.md`, aux pages des autres, à git, au harnais, à un serveur ;
n'installe rien. S'il te manque un outil dans le kit, écris-le chez toi. Finis chaque page avant la suivante, et enregistre-la dès qu'elle tient debout.
À la fin, rends une ligne par page (numéro, titre, mot, ✓) et ce qui te paraît encore fragile. Rien de plus.
