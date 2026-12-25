# Fabriquer un lieu : la consigne donnée à qui dessine

Elle a servi aux neuf lieux de décembre. On la donne telle quelle, avec le nom du lieu et ce qui lui est propre.

CONTEXTE. Rémy, professeur de maths au collège, a adoré le premier « monde » d'un livre d'énigmes sur papier (l'île). Il en veut neuf autres du même niveau de beauté et de clarté. Tu en fabriques UN, en entier : l'ouverture et les pages 1 à 10.

À LIRE D'ABORD, dans /home/user/AtoutMath/tools/enigmes/lieux/ : PLAN.md (les règles et ton lieu, ligne par ligne), lieux.mjs (réponses, phrase, clé : tu n'y touches pas), kit.mjs (les outils de dessin), puis tout ile/ (le modèle : 00.mjs à 10.mjs). Regarde aussi le rendu du modèle : /home/user/AtoutMath/tools/tmp/enigmes/lieux/ile/ (génère ce qui manque avec `node tools/enigmes/lieux/faire.mjs ile --planche`, puis regarde planche.png avec l'outil Read). C'est ce niveau de finition qu'il faut tenir, ou dépasser : de vraies scènes peintes, en volume, pleines de détails du lieu.

CE QUE TU ÉCRIS. Uniquement dans tools/enigmes/lieux/<ton dossier>/ : 00.mjs … 10.mjs (même forme d'export que l'île), et decor.mjs pour les objets et textures propres à ton lieu (réemployés d'une page à l'autre). Tu ne modifies NI kit.mjs, NI faire.mjs, NI livret.mjs, NI lieux.mjs, NI les autres lieux, NI le reste du dépôt ; si le kit a un défaut qui te bloque, contourne-le dans decor.mjs et signale-le dans ton rapport. Aucun commit, aucun git.
- 00.mjs : `export default { ...K.pageOuverture(lieu('<dossier>'), paysage, { f, fh, halo… }), conseils: ['*Matériel…* …'] }` où paysage() rend { fond }. Seul le haut (y < 860) est à toi ; le titre et l'histoire se posent en haut à gauche (l'histoire de y=214 à 320 sur 560 px de large) : laisse-y du calme et règle les couleurs pour qu'ils se lisent (`halo` pose une ombre douce derrière).
- Chaque page : n, cle ('p01'…), nom, reponse (exactement celle de lieux.mjs), teinte, dur (1 à 5, difficulté), niveau, geste (un verbe), materiel, maths (1 ou 2 notions, la première courte), phrase, verifier(), dessin() → { fond, trait }, voir (2 ou 3 constats pour le professeur), solution, pouces (trois coups de pouce, du plus léger au plus fort). La page 10 porte en plus `finale` (deux à quatre phrases pour le professeur : comment la phrase s'emploie) et `cadre: [x, y, l, h]` (le morceau de page à montrer dans le livret).
- `fond` est peint une fois en image (il a droit aux filtres, aux flous, aux textures, aux dessins `K.ico`) ; `trait` reste en vecteurs : textes, lettres, nombres, traits de mesure, points rouges `K.pt`, et tout ce qui est `K.rouge(...)` (la solution). Un texte ne va JAMAIS dans `fond` sauf décor sans importance.
- Les dessins `K.ico('nom', x, y, taille, { m, a, ombre })` : 1591 noms possibles, liste dans /home/user/AtoutMath/tools/tmp/relief/_noms.txt (Fluent Emoji). Écris toujours leurs noms entre apostrophes. Pour ce qui n'existe pas, dessine-le en SVG avec dégradés, dans decor.mjs. Pas de personnage réel, pas de marque.
- La langue : français, tutoiement, phrases simples. Les commentaires du code disent POURQUOI, en français, sobrement. Pas d'accent grave dans un commentaire à l'intérieur d'un gabarit.

LES PIÈGES CONNUS DU KIT. `K.texture(chemin, filtre, opacité)` recalcule un filtre plein page à chaque appel : une trentaine par page au plus (pour beaucoup de planches, `K.bois(…, { nu: true })` puis UNE texture sur l'ensemble). Sur fond sombre, emploie `K.textureM` avec 'soft-light'. `K.billet` occupe le haut (y 24 à 125 environ, deux lignes de phrase au plus), `K.planche` le bas (de y ≈ 1290 à 1461 avec des marques, 1340 sans) : garde le jeu entre 135 et 1280. Un hasard se fait avec `hasard(graine)`, jamais Math.random. Une recherche de position qui échoue doit jeter une erreur, pas rendre une page bancale.

COMMENT TU TRAVAILLES. Une page après l'autre : écris-la, `node tools/enigmes/lieux/faire.mjs <dossier> <n>` (dit si le solveur se trompe, si un texte sort, se croise ou est trop petit), REGARDE l'image avec Read (tools/tmp/enigmes/lieux/<dossier>/pNN.png), corrige jusqu'à ce qu'elle soit belle ET claire, puis la solution avec `--c`. Demande-toi à chaque fois : un élève de 12 ans qui découvre la page sait-il en cinq secondes quoi faire ? Une image floue de détail, des objets qui flottent, un texte sur un fond chargé, un vide au milieu : ça se corrige. Varie les compositions et les lumières d'une page à l'autre (jour, soir, gros plan, vue de dessus, intérieur…) : onze pages qui se ressemblent, c'est raté. Au plus UN navigateur à la fois (d'autres travaillent en même temps sur la machine), pas de tâche de fond. `node --test tests/enigmesLieux.test.mjs` doit passer pour ton lieu, et `node tools/enigmes/lieux/livret.mjs <dossier>` doit fabriquer les deux PDF sans « ✗ ».

À LA FIN. Relis ta planche entière (`--planche`, et `--c --planche`), puis une fois en gris (`--gris`). Rends un rapport court : ce que tu as changé par rapport au plan et pourquoi, les pages dont tu es le moins sûr (clarté, beauté, difficulté), les défauts du kit. Pas de description page par page. Dis honnêtement ce qui n'est pas vérifié.

APPRIS SUR LES PREMIERS MONDES (gare, marché, grenier).
- `K.rogne` et `K.halo` numérotent leurs identifiants à la suite : dans `fond` seulement, jamais dans `trait` (l'épreuve compare la feuille avant et après).
- `K.texture(…, 'multiply')` ne se mélange pas (le découpage isole le groupe) : c'est `K.textureM` qui fusionne.
- Les ombres du kit (`ombre`, `ombreP`) et `K.clair`/`K.sombre` tirent vers le bleu : sur un fond sombre et chaud, regarde `D.brun` et `D.ombre` dans grenier/decor.mjs (tu peux recopier l'idée dans TON decor.mjs, sans importer celui d'un autre lieu).
- Un trait parfaitement vertical ou horizontal colorié avec `K.lin` ne s'affiche pas : prends un rectangle fin.
- Un dessin ne se reconnaît, pour le fichier définitif, que si son nom est écrit entre apostrophes, y compris comme clé d'objet.
- Une page très sombre coûte cher en encre : deux ou trois au plus par monde, avec des zones claires là où l'on écrit.
- Les réponses se protègent : si l'on trouve le mot en alignant les lettres sans faire l'énigme (sept lettres utiles sur huit), ajoute des fausses lettres.
- Une réponse à calculer se cherche dans une table où l'erreur classique mène à une autre lettre présente.

APPRIS SUR LES DERNIERS MONDES (cirque, forêt, sous-marin).
- Les filtres `ombre` et `ombreP` rognent ou suppriment l'ombre d'un tracé parfaitement droit ou très étroit : ombre tout le groupe. Leurs ombres sont bleutées : sur du cuivre ou du laiton, prends une ombre brune (idée `D.chaud` dans sousmarin/decor.mjs, à recopier dans TON decor).
- La police n'a pas la flèche « → » (sa largeur compte pour zéro) : dessine les flèches, ou écris « puis ».
- `faire.mjs` ne voit pas un dessin qui passe derrière la planche du bas ou derrière le billet : regarde l'image.
- Un nom d'énigme de plus de 22 lettres touche les étoiles dans le tableau du professeur.
- UNE seule chose à deviner par page. La phrase en haut (deux lignes) dit TOUT ce qu'il faut faire, avec les mots de l'image : ce qu'on cherche, ce qu'on en fait, dans quel ordre on lit. Les lecteurs d'essai butent toujours au même endroit : « j'ai le nombre, et maintenant ? ».
- Un mot de lettres toutes différentes et toutes utiles se devine sans calculer : ajoute des lettres en trop, et place les pièges sur les vraies erreurs d'élèves.
- Jamais de fraction écrite à plat (3/4) : `K.fraction`, en colonne. Rien à plier, rien à découper.
