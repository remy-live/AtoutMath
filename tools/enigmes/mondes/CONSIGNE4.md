# Les pages de classe : quatre énigmes par feuille A4

Rémy, professeur de maths au collège : « j'adore un monde - premiers voyages. on pourrait en refaire un mais du coup avec un format A4 avec 4 énigmes par feuilles et le prof peut photocopier car là ca va hyper vite de faire une énigme ». Puis : « **oui fais m'en 120 nouvelles pour ce format A4. Honnêtement c'est génial** ».

**Lis d'abord `CONSIGNE.md`, puis `CONSIGNE2.md` en entier : tout y reste vrai** (l'énigme prouvée, le monde, la photocopie, le crayon, les défauts trouvés par les lecteurs). Puis ceci, qui l'emporte. Ton plan est `PLAN4.md`, tes pages vont dans `pages4/NNN.mjs` :

```sh
node tools/enigmes/mondes/reserver.mjs --classe 12 PANIER     # le mot est-il libre ? AVANT de construire
node tools/enigmes/mondes/faire.mjs --classe 12               # → tools/tmp/enigmes/mondes4/012.png (page | solution | photocopie), 012-page.png en grand, et ce qui cloche
```
Trois modèles qui plaisent à Rémy, à regarder avant de commencer : `tools/tmp/enigmes/mondes2/` pages `006`, `040`, `015` (`-page.png`), et leurs fichiers dans `pages2/`. **Même niveau de dessin.** Aucune règle ni aucun décor des livres déjà faits : la liste des 240 décors pris est dans `tools/tmp/mondes-pris.txt`.

## 1. La page devient une carte de 9,6 cm sur 13,5 : tout est GRAND
La feuille porte quatre pages. Chacune est réduite à 63 % de sa taille de livre : ce qui était juste devient illisible sur la photocopieuse du collège. Donc :
- **la consigne : 42 de corps au moins** (44 si tu peux), 140 signes au plus, deux ou trois lignes ;
- **tout autre texte utile : 36 au moins** (nombres, lettres, étiquettes) ; les lettres-réponses 44 et plus ;
- **les cases de la réponse : 100 de côté au moins** ; une case à remplir ailleurs : 90 ;
- ce qu'on compare, compte ou nomme : 110 au moins ;
- **zone utile : x de 66 à 984, y de 50 à 1480.** Le décor déborde partout ; la carte montre la page de y = 26 à y = 1500. Sous 1500, un fond calme, avec `K.pied(…)` comme toujours : il ne paraît pas sur la carte (le coup de pouce va chez le professeur) mais il servira le jour où ces pages deviendront un livre ;
- donc MOINS de choses : une idée, cinq à sept objets, un titre, une phrase, les cases. `faire.mjs` refuse ce qui est trop petit.
Aucune page ne renvoie à une autre : le professeur coupe la feuille et donne une carte à la fois.

## 2. Une énigme = une à quatre minutes
- **Le mot** : 5 à 8 lettres (6 est l'idéal), un nom que sept ans connaissent, sans pluriel ni verbe conjugué.
- **La difficulté** (`dur`, sur 3) : feuilles 1 à 10 : 1 ; feuilles 11 à 22 : 2 ; feuilles 23 à 30 : 3. Du CE1 à la 6e : un élève de 6e en difficulté doit réussir les vertes et avoir envie de continuer.
- Les quatre pages d'une feuille sont toujours un **calcul**, un **regard dans l'espace**, une **logique**, un **jeu de lettres**, dans cet ordre. Elles se côtoient sur le même papier : quatre couleurs dominantes franchement différentes, quatre compositions différentes, quatre façons de poser le titre.
- `maths` : une à trois notions, en mots de programme (« compléments à 10 », « angle droit »), pour que le professeur sache ce qu'on y travaille.

## 3. Le noir et blanc est une vraie version, pas une photocopie ratée
Rémy tire surtout en noir et blanc. La colonne de droite doit être belle à colorier : traits nets (3 à 6), aplats blancs, quelques gris clairs, jamais de demi-teinte sous un texte. Regarde `NNN-nb.png` en grand aussi, à chaque page.

## 4. Les nombres et les fractions
Moins : « − » (U+2212). Virgule. « × » et « : ». **Une fraction ne s'écrit jamais à plat** : `FR(1, 2)` dans un paragraphe, `frac(K, …)` dans un dessin ; ils sont dans `maths.mjs`, avec les angles, les codages, les axes, les repères et les cubes. Lis ce fichier avant de redessiner un angle droit.

## 5. Ce que rend chaque page
`export default { nom, reponse, dur, maths: […], mecanisme, monde, source: 'classe NN', police, polices, C, NB, consigne, pouce, verifier(), marque, feuille(K), etapes: […] }`. `pouce` : 96 signes, une vraie aide. `etapes` : deux ou trois phrases, 300 signes, avec le sourire. `mecanisme` : 40 signes, différent des autres.
Tu travailles à côté de dix autres dessinateurs : une page à la fois, un seul navigateur ; tu n'écris que TES pages et `outils-<ton lot>.mjs`. Pas touche au kit, aux plans, à git, au harnais ; n'installe rien. N'importe pas les outils d'un autre lot en cours (`outils-4…`, `outils-5-…`) : ils changent sous tes pieds et font tomber tes pages. Recopie chez toi la fonction qu'il te faut.
Avant de rendre une page, joue-la avec la seule image. À la fin, une ligne par page (numéro, titre, mot, ✓) et ce qui te paraît fragile. Rien de plus.
