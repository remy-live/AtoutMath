# Le livre plus facile : ce qui change

Rémy : « j'adore le bouquin une page un monde, peux tu me refaire le même mais un peu plus facile avec d'autres énigmes mais en t'inspirant quand même ».

**Lis d'abord `CONSIGNE.md` en entier : tout y reste vrai** (l'énigme prouvée, le monde, les cotes, la photocopie, le crayon). Puis ceci, qui l'emporte quand les deux se contredisent. Ton plan est `PLAN2.md`, tes pages vont dans `pages2/NNN.mjs`, et les commandes prennent `--facile` :

```sh
node tools/enigmes/mondes/reserver.mjs --facile 12 PANIER     # le mot est-il libre dans tous nos livres ?
node tools/enigmes/mondes/faire.mjs --facile 12               # → tools/tmp/enigmes/mondes2/012.png, 012-page.png, et ce qui cloche
```
Un modèle qui plaît à Rémy : `pages/042.mjs` et son image `tools/tmp/enigmes/mondes/042-page.png`. Regarde aussi `024`, `047`, `111` : c'est ce niveau de dessin qu'il adore, il ne baisse pas parce que l'énigme est plus simple.

## Pour un enfant de sept ans, seul
1. **Une seule idée par page.** On comprend en regardant, avant de lire. `consigne` : 140 signes au plus, phrases de dix mots, mots de tous les jours, verbes simples (suis, compte, barre, relie, range, écris). Corps 30 au moins.
2. **Un exemple déjà fait** dès que la règle demande plus qu'un regard, dessiné avec les objets de la page, et qui ne donne pas une lettre du mot (ou alors la première, clairement offerte).
3. **De cinq à sept étapes**, une par lettre. Chaque étape est courte, et l'on sait où l'on en est (un numéro, une case).
4. **Le mot** : 5 à 7 lettres (8 si l'énigme est très facile), un mot que sept ans connaissent et savent lire. Pas de pluriel, pas de verbe conjugué, pas de mot rare.
5. **Les nombres** : jusqu'à 30 (jusqu'à 100 pour les tables de 2, 5, 10). Additions et soustractions simples ; multiplications seulement là où le plan le dit.
6. **Grand.** Ce qu'on compare, compte ou nomme fait 90 au moins ; une lettre à lire, 34 au moins ; une case à remplir, 60. Les lettres-données sont dans une écriture bien lisible, jamais dans la police de fantaisie du titre.
7. **Pas de déception** : une erreur se voit tout de suite (elle donne une lettre qui ne va pas), et il n'y a aucun piège de vocabulaire. Aucun fait discutable.
8. `pouce` : une vraie aide pour un petit, une phrase simple. `etapes` : deux ou trois phrases, 300 signes au plus, avec le sourire.
9. `dur` : 1, 2 ou 3, celui du plan. `source: 'facile NN'`.

## Ce que les lecteurs du premier livre ont trouvé, et qu'on ne veut pas revoir
Des cases trop petites pour un crayon ou posées sur du sombre ; une lettre qui se lit de deux façons ; un objet que deux enfants nomment autrement ; un dé ou une main dessinés en miroir ; une seconde solution permise par la phrase telle qu'elle est écrite ; un coup de pouce qui parle d'autre chose ;
des textes collés au bord d'une étiquette. Avant de rendre une page, joue-la toi-même avec la seule image, la consigne et rien d'autre.

## Ce que les lecteurs de CE livre ont trouvé (28 décembre)
Soixante pages, soixante mots trouvés à l'aveugle, et ces défauts-là revenaient :
- **La consigne s'arrête une étape trop tôt.** « Lis leurs lettres », « Range-les » : neuf pages oubliaient de dire OÙ écrire. Le dernier verbe est toujours « écris ».
- **Deux numéros pour deux choses.** Des feuilles numérotées 1 à 5 à côté d'un tableau où 1 = A : l'enfant écrit A B C D E. Les numéros d'ordre s'écrivent autrement (1er, 2e), ou restent sur les cases.
- **L'exemple qui apprend de travers.** La poule barrée alors qu'il faut la garder ; la lettre croquée qui est la première du mot (« j'écris donc la première lettre ») ; deux yeux comptés là où l'on compte des animaux ; les flèches de l'exemple restées plantées dans la cible.
- **Le décor qui répond à la place de l'énigme.** Une course dessinée dans un ordre que les phrases contredisent, un personnage posé pile dans la colonne d'un tableau.
- **Le coup de pouce vrai une seule fois.** « Pose ton doigt sur le drapeau » ne valait que pour le premier ticket.
- **Les mots du dictionnaire des grands** : faisceau, vanne, compartiment, frise, espèce.
