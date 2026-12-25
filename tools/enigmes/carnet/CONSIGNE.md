# Dessiner une affaire du carnet : la consigne

Lis `PLAN.md`, `kit.mjs`, `affaires/01.mjs` (le modèle) et son image (`node tools/enigmes/carnet/faire.mjs 1`, puis Read sur
`tools/tmp/enigmes/carnet/01.png` et `01-sol.png`). La trousse K est celle de `tools/enigmes/huit/kit.mjs` (lis-le aussi : `K.ico`, `K.tableau`, `K.fraction`…).

## Une affaire = `affaires/NN.mjs`
`{ titre, intro (170 signes au plus, drôle), reponse, final (la consigne du dernier mot), pouce (110 au plus, écrit à l'envers), chute (celle du plan, retouchable),
wi (largeur de l'intro), decor: (K) => svg (Lapatate ou une scène, en haut à droite, x 760 à 1010, y 30 à 245), etapes: [3 ou 4], liens: (K) => svg (Cornichon, notes en marge, flèches),
marque: (K, i) => svg facultatif au-dessus des cases, verifier: () => 'MOT' }`
Une étape : `{ x, y, w, h, papier: 'blanc'|'jaune'|'rose'|'bleu'|'vert'|'kraft', titre, texte, th (hauteur du texte : 30 par ligne), dessin: (K, w, h) => svg, explique }`.
Les papiers vivent entre x 100 et 1000, y 258 et 1270, sans se chevaucher (10 à 25 d'écart). Change la mise en page d'une affaire à l'autre.

## Les règles
1. **Les étapes s'enchaînent** : chaque résultat (`K.resultat(x, y, 'A', valeur)` : des cases pointillées à remplir) sert plus loin. Une erreur se voit : le mot final est un vrai mot.
2. **Une étape se comprend en la lisant une fois.** Deux phrases courtes au plus. Une seule chose à faire par étape.
3. **Pour tous les âges** : sur chaque feuille, une étape pour un enfant de 7 ans (regarder, compter, suivre), une qui calcule un peu, une qui raisonne. Pas de vocabulaire scolaire. Aucune connaissance à avoir : tout est sur la feuille.
4. **De l'humour** dans l'intro, les titres, les notes en marge (`K.note`), les bulles, les objets dessinés. Humour gentil, absurde, jamais aux dépens de quelqu'un, pas de blague d'adulte. Deux ou trois touches par feuille, pas quinze. L'humour ne donne jamais de fausse information utile à l'énigme.
5. **`verifier()` RÉSOUT** l'affaire à partir des données dessinées (il recalcule chaque étape et le mot) et jette si une étape a deux solutions.
6. Rien à plier, rien à découper. Jamais une distinction par la seule couleur (motif, forme, nom). Fractions en colonne (`K.fraction`), signe « − », virgule décimale.
7. Pas de raccourci : on ne lit pas le mot final sans faire les étapes ; les lettres fausses sont crédibles.
8. Aucun texte sous 21. Dessins à la main (formes simples, contour `K.o`), petits détails drôles, `K.ico` assez grands. Remplis la feuille sans l'entasser : on doit pouvoir écrire dessus.
9. Les personnages : `K.lapatate(x, y, k, 'content'|'surpris'|'penaud'|'fier')`, `K.cornichon(x, y, k, 'content'|'dodo'|'fache')`. Une fois chacun par feuille, au plus deux.
10. `explique` : une à trois phrases claires, avec le vrai calcul. Une donnée changée ne laisse pas un texte faux.

## Le travail
`node tools/enigmes/carnet/faire.mjs NN` vérifie et rend `tools/tmp/enigmes/carnet/NN.png` et `NN-sol.png`. Corrige ce qu'il dit, puis **regarde l'image avec Read** et résous
la feuille à la main, comme quelqu'un qui la découvre. Refais jusqu'à sourire. N'écris que tes fichiers `affaires/NN.mjs` (et `affaires/outils-<premier numéro>.mjs` au besoin) ; ni le
kit, ni git. Code et commentaires en français, denses. À la fin, rends une ligne par affaire (titre, mot, ✓) et ce qui reste fragile. Rien de plus.
