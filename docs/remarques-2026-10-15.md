# Les deux méthodes de soustraction, vues par Rémy — 15 octobre 2026

Deux remarques, arrivées coup sur coup pendant qu'il essayait la fenêtre
« ⇄ Méthode » posée la veille.

## 1. « présente le en colonne, pas en ligne »

> « pour les méthodes, présente le en colonne, pas en ligne, c'est
> incompréhensible »

Les deux cartes de la fenêtre étaient DÉJÀ l'une sous l'autre : ce n'est pas des
cartes qu'il parle, c'est de **l'exemple** écrit dedans. Il était en prose :

> `13 − 7 = 6, puis le 1 de 17 devient 2 : 5 − 2 = 3`

C'est-à-dire la seule forme sous laquelle on n'écrit JAMAIS une soustraction
posée. Un élève qui ouvre cette fenêtre y cherche son cahier ; il y trouvait une
phrase à déchiffrer, où le `1` de `13` et le `1` de `17` sont deux choses
différentes sans que rien ne le dise.

**Ce qui a été fait.** Chaque carte porte maintenant 53 − 17 **posée**, avec ses
marques à leur place. La figure n'est pas dessinée à la main : `figureMethode()`
appelle `poser('-', [53, 17], { methode })`, lit les colonnes que le noyau rend
et les habille des classes de la **vraie** grille (`po-case`, `po-marque--devant`,
`po-case--barree`). La fenêtre ne peut donc pas montrer autre chose que ce que
l'élève va construire — une figure écrite à part aurait menti dès le premier
réglage changé, et personne ne l'aurait su.

### Et, en la photographiant, un défaut de la grille elle-même

Sur la photo, le petit 1 de la dizaine empruntée se lisait comme un indice du
chiffre de **gauche**. Mesuré sur une opération à quatre colonnes, 7106 − 4709 :

> `9 ₁2 ₁0 ₁3` se lisait `9₁ 2₁ 0₁ 3`

À `left: -9px`, la marque était à cheval sur la frontière, et son fond opaque
creusait une encoche blanche dans la case d'à côté — ce qui achevait de l'y
rattacher. Elle est rentrée dans sa propre colonne (`left: -2px`, l'écart entre
deux cases étant de 2 px) et légèrement relevée, comme au crayon. Une épreuve
garde la valeur.

## 2. « le cassage casse tous les nombres du haut »

> « et si on fait 1000 - 3 par exemple, le cassage, casse tous les nombres du
> haut »

**C'est juste, et le logiciel a raison.** Mesuré, noyau en main : `1000 − 3` par
cassage écrit quatre marques, une par colonne — `1` devant le 0 des unités, `9`
sur le 0 des dizaines, `9` sur le 0 des centaines, `0` sur le 1 des mille. C'est
exactement ce que la méthode fait au crayon ; le zéro qui devient neuf est même
le cas que tout élève rencontre un jour.

Mais la remarque a mis au jour **deux vrais défauts**.

### a) 1000 − 3 ne pouvait pas sortir

Mesuré par le chemin du jeu, sur 400 tirages d'entiers à quatre chiffres :
**0 opération** dont les deux nombres n'avaient pas la même longueur. Les deux
étaient tirés dans le même intervalle.

Or l'en-tête du fichier annonce l'erreur que l'exercice existe pour corriger :
« il cale 12,4 sous 324,5 en collant à droite ». **Entre deux nombres de même
forme, aligner revient à coller à droite** : le geste faux donnait la bonne
réponse, et l'exercice ne mesurait plus rien. (Les décimaux y échappaient par
accident — 3,70 s'écrit 3,7 et 16,0 s'écrit 16 : 84 tirages sur 400.)

Le second nombre est maintenant plus court une fois sur deux, de un à trois
chiffres. Remesuré : **206 sur 400**, dont **63** avec un nombre à un seul
chiffre — `9600 − 6`, `2530 − 8`. Poser le 8 redevient une décision.

### b) Le zéro de tête du résultat se réclamait

`1004 − 626 = 378`, posé sur quatre colonnes : le logiciel demandait encore le
chiffre des milliers, c'est-à-dire **0**, et l'élève devait écrire `0378`. Aucun
cahier n'écrit cela. On s'arrête désormais à la dernière colonne que le résultat
occupe vraiment (`dernierRangDemande`, dans le noyau) — mesuré après : la
dernière case reste vide, l'opération se compte comme finie.

Jamais sous les unités, en revanche : `7,2 − 6,7 = 0,5` s'écrit **avec** son
zéro.

### c) Et l'aide disait l'autre méthode

En passant : le bouton « 💡 Aide » servait la compensation à tout le monde. Un
élève qui casse lisait « on ajoute un au chiffre du BAS » — l'autre méthode, sur
une grille qui ne lui offrait même pas l'endroit où l'écrire. L'aide et le robot
de démonstration suivent maintenant la méthode choisie.

---

# Deuxième passe, le même jour

> « le changement de méthode fait recommencer l'exercice, au départ par cassage
> quand on clique sur le 1, ca casse automatiquement le suivant au début »

## 3. Changer de méthode ne doit pas changer d'opération

C'était vrai, et c'était ma faute : le clic sur une carte appelait `poser()`,
qui **tire une opération neuve**. Un élève qui ouvre la fenêtre *pour
comprendre* perdait donc le calcul en cours — et ne voyait jamais SA
soustraction dans l'autre méthode, ce qui est tout l'intérêt du bouton.

`changerMethode()` recalcule les colonnes avec les **mêmes nombres**.
L'alignement déjà fait et les chiffres déjà écrits sous le trait restent en
place ; seules les marques partent, parce qu'un « +1 » en bas ne veut rien dire
dans le cassage. Mesuré : `152 − 53`, un 9 déjà écrit — après le changement,
même opération, même 9.

## 4. « ça casse automatiquement le suivant au début »

Mesuré avant de corriger, sur `224 − 157` par cassage, **avant le moindre
clic** : les deux colonnes qui seront réécrites portaient déjà leur marque en
pointillé, à la place du chiffre barré.

> L'écran annonçait donc QUELLES colonnes empruntent — c'est-à-dire la question
> même que la méthode pose à l'élève.

Une marque ne se montre plus que sur la colonne où il travaille ; celles qu'il a
déjà écrites restent. (L'addition garde ses ronds partout : ils sont sur
*chaque* colonne, retenue ou pas, et n'apprennent donc rien à personne.)

Et le geste est devenu **un seul clic dans les deux méthodes**, comme il
l'avait décrit dès le premier jour — « la retenue indique 1 en haut et le
chiffre d'après est décrémenté de 1 ». La compensation écrivait déjà le `+1` du
bas ; le cassage barre maintenant le chiffre suivant et écrit celui qui reste.

**Mais seulement le premier pas.** Sur `815 − 269`, le 1 des dizaines *finit* à
10 — il a prêté une dizaine et emprunté une centaine. L'écrire au moment où l'on
casse les unités, ce serait faire d'avance un emprunt que l'élève n'a pas
décidé. On pose donc `h − 1` (le 2 de 821 devient 1), et c'est un second clic,
arrivé sur la colonne, qui le fera passer à `h + 9`.

---

# Deux bogues du tiroir des parcours — même jour

> « un petit bug, quand je suis sur un parcours, je mets envoyé pour l'adresser
> à mes classes si je charge un nouveau parcours et bien les classes à qui
> j'envoie le nouveau parcours ne sont pas actualisées »

> « le double clic pour renommer un dossier ne fonctionne pas »

(à mesurer avant de corriger — le journal de ce qui a été trouvé suit)

> « quand je mets une nonvelle séance en cours, pour le direct, ce sont les
> progressions de la séance d'avant qui apparaissent, toutes les élèves
> devraient être à 0. »

> « Pour le défi de la classe, on ne voit pas le temps (il est tronqué), ce
> serait cool d'avoir un apercu du jeu pour ne pas se tromper. »

## 5. Le panneau des classes restait accroché au parcours précédent

**Mesuré par le chemin du professeur** : parcours B donné à la 6e B, puis
parcours A chargé dans le tiroir, panneau resté ouvert — il affichait encore
« Donné à 1 classe — 6 élèves », case cochée, **pour un parcours que personne
n'avait reçu**. Cocher là-dedans aurait donné B, pas A.

C'est le prix du panneau, et il fallait le payer : une boîte de dialogue se
referme quand on fait autre chose, un panneau reste — c'est tout son intérêt.
Il se rouvre maintenant sur le parcours qu'on vient de charger (et se ferme si
celui-ci est vide). Remesuré : « Pas encore donné », zéro case cochée.

## 6. Le double-clic pour renommer un dossier

**Mesuré** : après un double-clic, `contentEditable` valait `inherit`, le nom
n'avait pas le foyer, et le dossier s'était replié **puis** déplié.

La cause tient en une ligne : un double-clic commence par deux clics simples.
Chacun repliait le dossier et appelait `renderPathBrowser()`, qui refait la
liste entière — le `dblclick` arrivait donc sur un nœud détruit entre-temps. Le
geste ne pouvait pas marcher, jamais.

On ne diffère le pli **que sur le nom** (un quart de seconde, le temps de voir
si un second clic arrive) ; partout ailleurs sur la tête du dossier il reste
immédiat. Remesuré : `contentEditable: true`, le foyer, « Sixièmes » conservé
après un redessin complet, et le clic simple replie toujours.

## 7. Le direct montrait la séance d'hier

Voir le commit : `derniereActivite` prenait le run **le plus récent** sans
regarder à quel travail il appartient. L'élève qui n'avait pas encore ouvert la
séance du jour montrait son devoir d'hier, barre pleine. On compare désormais
l'identité de contenu du parcours — la même que le bilan de séance — portée par
`assignments.path_identity`.

## 8. La barre de pilotage, repliée

**Mesuré à la sonde** : six rangées de cadres, une vingtaine de contrôles
dépliés en permanence au-dessus de la liste des élèves. Après : **134 px**, deux
lignes — la pause et le mot à la classe restent sous la main, les six autres
outils sont des pastilles qu'on déplie une par une. Une pastille repliée **dit
ce qu'elle fait** : le compte à rebours montre son temps dessus, le bac ouvert,
la calculatrice accordée, la classe fermée hors séance.

Et le temps du défi se lit en entier (« 1 min » et non « 1 mi » : la largeur
fixe du champ des minutes du chrono avait été posée sur un déroulant), avec un
bouton **👁 Aperçu** qui pose trois vraies questions du défi, dans le mode
choisi, en marquant la bonne réponse — et qui prévient quand l'exercice ne peut
pas se jouer en QCM.

## 9. « tjs un bug pour la séance en cours il me montre l'ancienne »

Deuxième passe, capture à l'appui. Le filtre posé le matin marchait — les barres
disaient bien « Pas commencé » — mais **la colonne d'à côté montrait encore
l'exercice et le score d'hier** : « Nova · 2 / 6 » pour un élève vu « hier ».

J'avais laissé cette moitié **exprès**, en me disant que l'exercice en cours est
ce que l'élève fait vraiment, séance ou pas. C'était une erreur de lecture :
devant trente lignes, l'œil lit la ligne entière comme un seul état, et deux
séances mêlées sur une ligne mentent. L'exercice, le score et l'heure de la
dernière réponse sont maintenant ceux de la séance en cours, eux aussi.

### Et un second défaut trouvé en le corrigeant

**« + un exercice » change l'empreinte du parcours.** L'identité est calculée
sur le CONTENU ; celle rangée dans `assignments` est figée exprès (le bilan doit
continuer de compter le même travail). L'élève qui ouvre la séance **après**
l'ajout en calcule donc une autre, et serait passé pour n'ayant rien commencé —
alors qu'il travaille sous les yeux du professeur.

Le **nom** de la séance sert donc de seconde clef : il ne bouge pas quand on
complète. Deux séances homonymes se confondraient ; c'est le seul faux positif,
et il rend alors le comportement d'avant.

---

# Troisième passe — l'écran de la classe (15 octobre, soir)

> « pour une séance nouvelle, il faut réinitialister les exercices que j'ai
> autorisé à passer et aussi mieux aligner verticalmeent les input et puis mets
> des onglets c'est pas terrible et un onglet aussi avec la liste de classe.
> J'ai du mal à voir la différence avec les murs et le direct.
> Et aussi la séance en cours, mets le fond d'une autre couleur.
> Et pour les bilans, propose des onglets, fais le au parcours, de manière
> globale, une conseil pour chaque élève. »

Six demandes :

1. une séance neuve **réinitialise** les sauts autorisés et les dispenses ;
2. **aligner verticalement** les champs des outils de l'heure ;
3. des **onglets** plutôt que les pastilles dépliantes, plus un onglet **liste
   de classe** ;
4. la différence entre **Le mur** et **Le direct** ne se voit pas ;
5. la séance **en cours** doit avoir un fond d'une autre couleur ;
6. **Les bilans** : des onglets — au parcours, global, et un conseil par élève.

## Ce qui a été fait

**1. Une séance neuve réinitialise les permissions.** Mesuré sur sa capture :
trois vignettes se suivaient — deux calculatrices « pour toute la séance »
accordées un autre jour, et un saut déjà mort. La règle « cela s'éteint avec la
séance » n'était posée **que sur le saut**, et la liste du professeur montrait
**tout**, vivant ou mort. Les trois gestes passent maintenant par la même porte
(`reglageEnVigueur`), et l'écran du professeur y passe aussi. « Retirer » reste
hors de la règle, et c'est voulu : c'est le geste de celui qui a constaté que
l'exercice plante.

**2. Les champs alignés, un seul outil à la fois.** Les titres étaient écrits
deux fois (sur la pastille et dans le cadre) ; le cadre intérieur a perdu son
second bord et sa marge, et les champs de tous les outils commencent désormais
au même pixel — mesuré : 52 px pour le défi comme pour le chrono. Et ouvrir un
outil referme les autres, sur tous les navigateurs (l'attribut `name` des
`details` ne vaut que depuis Chrome 120).

**3. La liste de classe sous la main.** Une septième pastille, « 👥 La liste » :
le code de la classe, puis chaque élève avec son identifiant, son code et un
point vert s'il est en ligne. Ce qu'on y cherche en plein cours n'est pas la
liste pour elle-même — elle a son écran — mais **le code d'un élève qui n'arrive
pas à entrer**, sans perdre les vingt-neuf autres de vue.

**4. La différence entre Le mur et Le direct, écrite sous l'onglet.** Ce sont
deux **postures** : « Assis : une ligne par élève, et les commandes de l'heure
sous la main » contre « Debout : les mêmes élèves en tuiles de couleur, lisibles
du fond de la salle. On regarde, on ne règle rien. » Les cinq onglets ont leur
phrase.

**5. La séance en cours sur fond coloré.** Mesuré sur les pixels : elle peint
vraiment (un `color-mix` dont un jeton n'existe pas ne peint rien, en silence —
ce dépôt a payé cette leçon trois fois).

**6. Les bilans en trois onglets.** « D'ensemble » (ce qu'il y avait), « Par
séance » — le tableau croisé élèves × exercices, qui existait mais vivait
replié en bas d'une page de deux écrans — et **« Conseils »** : une phrase par
élève, rangée par urgence, qui nomme la notion et jamais l'élève. La phrase et
son rang viennent du noyau (`conseilDuRapport`), parce que deux échelles
divergent : la première fois, « 4 questions seulement » s'affichait en vert.

---

# Quatrième passe — le conseil, les onglets, et le mur

> « voilà le conseil... il faut plutôt préciser en quoi ca doit être
> retravaillé. Et dans le direct, je voulais des onglets aussi et la liste fait
> parti d'un onglet, là ce sont des boutons qui ouvrent ou ferment pas terrible
> ca fait un peu désorganié. Et j'ai l'impression le direct et le mur font la
> même chose mais présenté différement »

## 1. Le conseil nommait un nombre, pas une notion

Sa capture : sept élèves d'affilée portaient « 67 erreurs jamais reprises : les
revoir avec lui ou elle ». Sept fois la même phrase, qui ne nomme rien et ne se
recopie nulle part.

**La cause est dans l'ordre des cas.** Le compte d'erreurs ouvertes passait
AVANT les notions fragiles : dès qu'un élève avait une erreur en souffrance —
c'est-à-dire tout le monde —, on n'allait jamais jusqu'à la notion. Le compte
est maintenant un **détail entre parenthèses**, derrière le nom de la notion :

> Doit réviser : Additionner des entiers (67 erreurs à reprendre).

Et quand aucune compétence n'est fragile, **on nomme les notions des erreurs
elles-mêmes** — le serveur les envoie désormais avec le compte :

> À reprendre : Soustraire des entiers et Sens de la multiplication (52 erreurs).

## 2. De vrais onglets, et non des boutons qui ouvrent

Les pastilles dépliantes avaient un défaut que je n'avais pas vu : **celle qu'on
ouvrait prenait toute la largeur et poussait les six autres sur la ligne
suivante**. La rangée changeait de forme à chaque clic, et l'on cherchait des
yeux l'outil qu'on venait d'ouvrir.

Mesuré après : la rangée d'onglets reste au **même pixel** (437, hauteur 53)
qu'on ouvre le défi, le chrono ou rien du tout ; les champs de chaque panneau
commencent au même endroit (52 px) ; la barre fait 123 px au repos.

## 3. Le mur n'est plus un écran

> « j'ai l'impression le direct et le mur font la même chose mais présenté
> différement »

Il a raison, et ma réponse précédente — une phrase sous chaque onglet — revenait
à **expliquer** une distinction plutôt qu'à la supprimer. C'est la même classe,
la même seconde, les mêmes données : seule la forme change.

« Le mur » a donc quitté la rangée d'onglets. Le direct porte un interrupteur
**≡ en lignes · ▦ en tuiles**, au bout de la rangée « Ranger ». Les tuiles
gardent leur tri par urgence — c'est le seul affichage qu'on lit debout, de
loin, et l'ordre y est l'information.

---

# Cinquième passe — « la partie classe est fouillis »

> « Je trouve que la partie classe avec direct séance et autre est fouillis
> qu en penses tu » — puis, après mon diagnostic : « oui fais les 3 ».

**Ce que la mesure a dit**, les quatre onglets ouverts et comptés :

| écran | hauteur | boutons visibles | champs |
| --- | --- | --- | --- |
| Le direct | 725 px | 27 (pour **6** élèves) | 7 |
| Les séances | 217 px | 0 (site d'essai vide) | 0 |
| Les élèves | 596 px | **40** (pour 6 élèves) | 0 |
| Les bilans | 686 px | 6 | 0 |

Rapporté à sa classe de trente : **190 boutons** sur « Les élèves », 75 sur « Le
direct ». Et avant le premier élève du direct, **quatre bandeaux empilés** qui
disent la même chose sous trois formes.

Trois corrections, qu'il a validées d'un mot :

**A.** L'en-tête du direct : quatre étages → **une ligne**. La jauge et les
trois pastilles n'apparaissent que s'il y a une séance en cours.

**B.** « Les élèves » : six boutons par ligne → **un seul**, qui déplie la fiche
de l'élève sous sa ligne — le geste que le direct emploie déjà. Et les sept
boutons du haut rangés en trois familles nommées : la liste, les codes, la salle.

**C.** Les onglets rangés par **moment** — pendant l'heure, avant, après — et
« Les élèves » détaché à droite, puisqu'on y va trois fois par an.

## Ce qui a été fait, et ce que la mesure dit

| | avant | après |
| --- | --- | --- |
| bandeaux dans l'en-tête du direct | 3 | **1** |
| pixels avant le premier élève | 333 | **225** |
| jauge de classe quand personne ne travaille | affichée, vide | **cachée** |
| boutons dans « Les élèves » (6 élèves) | 40 | **15** |
| boutons par ligne d'élève | 6 | **1** |
| familles nommées en haut | 0 | **3** (la liste, les codes, la salle) |

Les onglets disent maintenant leur moment — **PENDANT L'HEURE**, **AVANT
L'HEURE**, **APRÈS** — et « Les élèves », qu'on ouvre trois fois par an, part à
droite en plus petit.

Une épreuve ancienne a dû être rebraquée (« L'ONGLET QUI CONTIENT DES ÉLÈVES
S'APPELLE LES ÉLÈVES ») : elle épinglait l'appel à `onglet('liste', …)` à deux
arguments. Le nom qu'elle garde n'a pas changé ; sa forme, si.

# Sixième passe — « temps écoulé » en travers d'une séance neuve

> « petit bug. Les élèves on tfait une nouvelle séance. Certains étaient déjà
> connecté et mlagré la nouvelle séance c'était donné temps écoulé »

**« Temps écoulé · On s'arrête là » ne vient pas de la séance, il vient du
compte à rebours** (`js/ui/leMoment.js`). Et le compte à rebours est une donnée
de **classe** : `classes.chrono_fin`. Rien ne l'effaçait quand il tombait à
zéro — et c'était **délibéré**, pour une raison déjà écrite dans
`tempsRestant` (`js/core/seanceDistante.js`) :

> « Trente élèves interrogent la classe toutes les dix secondes : le premier à
> constater zéro effacerait le chrono des vingt-neuf autres, qui le
> regardaient. »

La règle posée à l'époque — **« on ne l'annonce qu'à ceux qui l'ont vu
courir »** — répondait à la plainte précédente de Rémy (le second groupe qui se
connecte et trouve « temps écoulé »). Mais cette mémoire-là vit dans l'onglet :
elle protège celui qui **arrive après**, et pas du tout celui qui **ne s'est
jamais déconnecté**. C'est exactement le cas que Rémy décrit : « certains
étaient déjà connectés ». Pour eux, la séance neuve s'ouvrait sous un bandeau
rouge qui disait de s'arrêter — et `terminerLeTravail()` clôturait le parcours
qu'ils venaient d'ouvrir.

## Pourquoi pas un délai de grâce

La tentation était d'effacer le chrono passé un quart d'heure. Le commentaire
d'origine dit déjà pourquoi c'est faux : « ce n'est pas une question de DURÉE,
c'est une question de QUI ». Entre deux groupes il y a cinq minutes
d'interclasse, moins que n'importe quel délai qu'on oserait écrire.

**C'est devenu une question de QUELLE SÉANCE** — la même règle que pour les
permissions (`reglageEnVigueur`, cinquième passe) : ce qui a été réglé pour
l'heure d'avant ne vaut plus pour celle-ci. Changer la séance imposée éteint le
compte à rebours de la précédente, **une seule fois, pour toute la classe à la
fois**, à l'endroit où le professeur agit — et non trente fois, depuis trente
ardoises qui se marcheraient dessus.

## Ce que la correction a failli casser

La case **« plein écran »** repasse par la même action `imposer`, **avec la même
séance** (`js/ui/espaceClasses.js`, branche `d.ecranSeance`). Effacer le chrono
à chaque appel l'aurait fait disparaître parce qu'on a coché une case au milieu
de l'heure. On n'éteint donc que si la séance **change vraiment**, et une
vérification garde ce point (« COCHER LE PLEIN ÉCRAN NE L'EFFACE PAS »).

## Vu échouer avant d'être cru

`php tools/testApi.php`, avant la correction :

```
✗ MAIS UNE SÉANCE NEUVE L'EFFACE — {"finAt":1792131666,"aZero":"terminer"}
✗ ET RETIRER LA SÉANCE L'EFFACE AUSSI — {"finAt":1792132566,"aZero":"terminer"}
```

Les deux autres vérifications du même bloc — celle qui exige qu'un chrono
écoulé **continue** d'être envoyé tant que c'est la même heure, et celle du
plein écran — étaient vertes avant comme après : ce sont elles qui empêchent la
correction d'être trop large. Après : **506 vérifications, tout passe.**

# Septième passe — « à l'ordi le parcours ne prend pas tout l'écran »

> « et aussi pourquoi à 'lordi le parcours ne prend pas tout l'écran et juste
> une fenêtre, tu pourrais améliorer un peu le design du parcours ? »

Deux demandes : **pourquoi** (une question), et **le design du parcours** (un
travail). La première se mesure avant de répondre quoi que ce soit.

# Huitième passe — « l'explication pour les pizzas des fractions est une horreur »

> « l'explication pour les pizzas des fractions est une horreur »

À mesurer avant de toucher : quelle explication, à quel moment de l'exercice,
et qu'est-ce qu'un élève de sixième en lit.

# Neuvième passe — la question « combien d'égalités donne le codage »

> « retire aussi dans l'exercice que donne le codage, la question, comment
> d'égalités donne le codage, car ce n'est pas clair et je pense que c'est
> faux »

Deux reproches dans la même phrase, et le second est le plus grave : **une
question qui compte faux apprend du faux**. On vérifie donc le compte avant de
retirer quoi que ce soit — si elle est fausse, elle l'est peut-être ailleurs.

# Dixième passe — « le carnet d'erreur code la figure ne veut rien dire »

> « le carnet d'erreur code la figure ne veut rien dire »

L'exercice « Code la figure » rend une GRILLE de marques, pas un nombre ni un
mot. Ce que le carnet d'erreurs en écrit est donc à regarder avant tout
raisonnement.

## Ce qui a été fait, pour les cinq remarques de la journée

**6. Le compte à rebours.** `imposer` éteint le compte à rebours quand la
séance CHANGE — et seulement alors, parce que la case « plein écran » repasse
par la même action avec la même séance. Deux vérifications d'API vues rouges
avant la correction ; une sonde qui suit l'élève de bout en bout, et qui a
trouvé en chemin que mes deux séances d'essai, de contenu identique, étaient
pour le logiciel la MÊME séance.

**7. « À l'ordi, juste une fenêtre ».** Le réglage d'aperçu valait « mobile »
au démarrage : le parcours s'ouvrait dans un cadre de **400 px** au milieu d'un
écran de 1440. Le cadre reste — il sert à voir la présentation du téléphone —
mais il se demande maintenant. Le bouton allumé et le réglage sont tenus
ensemble par une épreuve : deux vérités qui se contredisent seraient pires
qu'une seule fausse.

**8. L'explication des pizzas.** Mesurée : 90 mots d'un bloc, ouverts sur une
négation à propos de l'addition — que cet exercice ne demande pas —, « PPCM »
crié en pastille (hors programme de sixième), « 2/3 = (2×4)/(3×4) = 8/12 » sur
une ligne, et la pizza citée en DERNIER. Réécrite en trois temps nommés — le
découpage, le compte, la règle —, 406 px dans une zone de 406 : elle ne défile
plus. La bulle de correction du jeu disait « 2 × 4 = 8 » sans dire d'où venait
le 4 ; elle écrit maintenant la division d'abord, comme le robot avait déjà
appris à le faire.

**9. « Combien d'égalités ».** Retirée. Le compte était celui des PAIRES —
trois segments de même marque en donnaient trois —, alors que le codage
n'apporte que DEUX informations : la troisième se déduit. L'élève qui répondait
2 avait la meilleure des deux idées et était compté faux.

**10. Le carnet d'erreurs du codage.** Il écrivait la forme CANONIQUE :
« ta réponse : 11223300/ABD, attendu : 11223344/ABCD ». Elle reste pour juger ;
une seconde forme, lisible, part au journal — « [AB] = [CD] ; [BC] = [DA] ;
sans marque : [BO], [OD] — angles droits en A, B ». Dans l'organigramme des
quadrilatères, « attendu » répondait en plus à une autre question : il citait
les PROPRIÉTÉS de la figure, pas son codage.

# Onzième passe — « tu n'as pas participé à ce défi », dit à ceux qui ont joué

> « pour le défi, on l'a fait avec les élèves une fois fini, on a eu le
> classement des 3 premiers mais les autres c'était noté, tu n'a pas participé
> à ce défi »

En classe, en vrai, avec ses élèves. Le podium s'affichait ; tous ceux qui
n'étaient pas dessus lisaient qu'ils n'avaient pas joué — alors qu'ils
venaient de jouer.

# Douzième passe — modifier un parcours EN SÉANCE remet les élèves à zéro

> « j'ai modifié un parcours pendant une séance avec mes élèves et ils
> travaillaient sur le parcours en modifiant le parcours (juste une option),
> ça a remis à zéro tous les élèves »

**C'est la plus grave de la journée** : du travail d'élève perdu, en classe,
pendant l'heure. Et c'est la même mécanique que celle qui m'a piégé ce matin
en écrivant la sonde du compte à rebours — `identiteDeParcours` est une
empreinte du CONTENU. Changer une option change le contenu, donc l'empreinte,
donc — pour le logiciel — la séance.

# Treizième passe — un cran plus lent pour les exercices chronométrés

> « il faudrait aussi pour les exercices a chrono rajouter encore un option qui
> est plus lente que le plus bas »

Le réglage le plus lent n'est pas assez lent pour une partie de ses élèves. On
regarde d'abord où vit ce réglage, et combien d'exercices le portent.

# Quatorzième passe — « je n'ai pas réussi à mettre toute la classe en pause »

> « je n'ai pas réussi à mettre toute la classe en pause »

Le geste existe — `mettreEnPause` / `action: 'lock'` — et `boutEnBout` le garde.
Ce n'est donc probablement pas qu'il ne marche pas : c'est qu'il ne se trouve
pas. On le cherche comme lui, depuis l'écran de la classe.

## Ce qui a été fait, pour les quatre dernières

**11. Le défi.** Le tableau est une PHOTO prise par le serveur à l'instant où
l'ardoise interroge, et il ne s'affichait qu'une fois. Le score, lui, part dans
une requête séparée à la seconde où le défi tombe : qui recevait sa photo
avant que son score ne soit rangé lisait, définitivement, qu'il n'avait pas
joué. MESURÉ, trois élèves dans trois navigateurs : les trois scores en base,
et l'un des trois démenti dix-huit secondes après la fin. Trois corrections :
on redemande l'état dès que le score est parti ; on n'affiche pas une photo qui
nous oublie quand on sait avoir joué ; et le tableau ouvert suit les scores qui
arrivent, au lieu de figer un podium d'un prénom.

**12. Le parcours modifié en séance.** L'identité d'un parcours est une
empreinte de son CONTENU : une option changée la change. `fautIlOuvrir` ne
reconnaissait donc plus le parcours chargé, rouvrait la séance, émettait un
nouveau `PATH_ASSIGNED` — et les étapes faites, qui se recomptent en filtrant le
journal sur cette identité, disparaissaient toutes. On compare désormais
l'identifiant STABLE de la séance (`paths.id`), qui ne bouge pas quand on
retouche le contenu. L'élève qui a déjà ouvert garde sa version ; celui qui
ouvre après reçoit la nouvelle.

**13. Un cran plus lent.** « Au ralenti », ×2,5 — l'écart avec « Tranquille »
est du même ordre que celui entre « Tranquille » et « Normale ». Posé dans la
table commune ET dans les trois listes écrites à part, qui sont le vrai piège :
une option absente de leur menu est inatteignable là où il la demande. Pour le
duel, les trois nombres bougent ensemble — départ, plancher et pente —, parce
qu'« un départ lent suivi d'une accélération brutale redonne exactement le même
sentiment ».

**14. La pause de classe.** Elle n'existait pas : le voile ne pouvait être
déclenché que par un compte à rebours arrivé à zéro, et le bouton qui disait
« Mettre en pause » fermait le CATALOGUE — ce qui ne se voit pas chez l'élève
qui travaille. Chacun reprend son nom, et la pause est un geste à part entière.
MESURÉ de bout en bout : l'élève travaillait sur « 3 + 6 = ? », son écran s'est
couvert du mot du professeur, sa question est restée dessous, et il l'a
retrouvée à l'identique quand Rémy a rendu la main.

# Quinzième passe — dispenser d'un exercice qui bugge

> « il faut que des exercices dispensé sur un parcours soient dispensé dans un
> autre parcours. Parfois un exercice bugge et je ne peux pas le retrire dans
> dispenser toute la classe d'un exercice car il n'apparait pas dans la liste
> déroulante »

**Deux choses, et la seconde corrige un arbitrage que j'avais pris sans lui.**

La liste déroulante ne propose que les exercices de la séance EN COURS : un
exercice qui bugge ailleurs est donc hors d'atteinte. Et le retrait, lui,
expire avec la séance — c'est moi qui l'avais étendu aux trois réglages le
15 octobre, en lisant « pour une séance nouvelle, il faut réinitialiser les
exercices que j'ai autorisé à passer ». Il parlait du SAUT. Un exercice retiré
parce qu'il bugge n'est pas un geste de l'heure : il bugge aussi la semaine
prochaine.

# Seizième passe — « placer un point » bloque après une erreur

> « pour l'exercice placer un point. Si l'élève se trompe, on ne peut plus
> cliquer, en fait l'exercice bloque »

**Un blocage en classe, donc prioritaire.** C'est la deuxième fois que ce genre
de panne apparaît — « dans ce genre d'exercice on peut se retrouver bloqué »,
sur le codage. Là-bas, la cause était un retour anticipé qui n'appelait pas
`submit`, et tous les filets pendent à `submit`.

# Dix-septième passe — la mosaïque : centre de rotation, et sens direct

> « sur la mosaique des transformations quand tu fais une rotation fais le sur
> un point qui colle la figure sinon c'est hyper dur et aussi je pense que tu
> fais une erreur sur le sens direct et indirect »

**Deux choses, et la seconde est une faute de mathématiques** si elle est
avérée : le sens DIRECT est le sens inverse des aiguilles d'une montre. On la
vérifie par le calcul avant de toucher à quoi que ce soit — et on la vérifie
dans le sens qui compte : ce que l'élève VOIT à l'écran.

# Dix-huitième passe — « pas commencé » pour celui qui a FINI

> « j'ai l'impression que quand un élève a fini et qu'il joue à autre chose cela
> marque pas commencé sur le direct »

**C'est le revers de la correction du 15 octobre** — « tjs un bug pour la séance
en cours il me montre l'ancienne ». On a scopé le direct sur la séance en
cours ; l'élève qui a FINI et qui joue à autre chose a son dernier travail
ailleurs, et la barre retombe donc à « Pas commencé ». Un élève qui a tout fait
est le dernier qu'on doit afficher comme n'ayant rien fait.

## Ce qui a été fait, pour les quatre dernières

**15. Dispenser d'un exercice qui bugge.** La règle qu'il demandait existait
déjà — « retirer » n'a ni séance ni échéance, contrairement au saut et à la
calculatrice. Ce qui manquait était le MOYEN DE L'ATTEINDRE : la liste
déroulante ne proposait que les exercices de la séance en cours. Elle va
maintenant jusqu'au catalogue entier, en trois groupes — sous la main, dans
vos autres parcours, tout le catalogue —, le geste court reste en tête, et
cinq vérifications d'API gardent la règle (vues rouges avec le défaut remis).

**16. « Placer un point » bloquait.** MESURÉ : après un clic faux, 36 cibles,
ZÉRO cliquable, et cela ne changeait plus. La grille se fige à la réponse —
c'est voulu — et trois chemins sortaient de là : juste, plus d'essai… et le
troisième, « faux mais il reste un essai », n'était écrit nulle part. C'est le
plus fréquent des trois en entraînement. L'épreuve regarde les TROIS activités
qui figent leur plateau, pas seulement celle qu'on vient de corriger.

**17. La mosaïque.** Le sens annoncé était l'inverse de celui qu'on voit :
**douze questions sur douze**. La cause n'est pas une erreur de signe, c'est
une convention partagée à tort — le quadrillage dessine avec l'ordonnée qui
DESCEND, la mosaïque la retourne, et les deux lisaient la même table. La
question « de quel côté est-ce que je regarde ? » se pose maintenant à un seul
endroit. Et le centre de rotation : sur 126 rotations, 14 seulement touchaient
la pièce ; l'élève reçoit désormais un centre à 0,5 ou 1,5 carreau, jamais
plus.

**18. « Pas commencé » pour celui qui a fini.** MESURÉ, et c'était bien le
revers de la correction de la veille : le direct cherche le travail de la
séance dans les deux cents derniers événements, et celui qui a terminé puis
joue en produit davantage. On n'élargit pas la fenêtre — trente élèves toutes
les cinq secondes —, on ajoute les ÉVÉNEMENTS QUI DÉLIMITENT un travail, qui
sont deux par parcours plus un par étape.

# Dix-neuvième passe — « M'améliorer » au bout du parcours

> « on va rester ainsi, à la fin d'un parcours, lors du bilan envoyé à l'élève,
> il faut qu'il ait sur son écran un bouton M'améliorer où tu crées un parcours
> de révision »

L'écran de parcours ne bouge pas : il a regardé les quatre maquettes et garde
ce qu'il a. Ce qu'il veut, c'est **la suite** — le bilan de fin de parcours ne
dit que ce qui s'est passé, et il doit proposer quoi faire ensuite.

La machinerie existe déjà pour l'écran « Mon profil » (`core/remediation.js` :
`startErrorReview`, `startSkillSession`, `startRecommendedSession`). Ce qui
manque est le bouton **là où l'élève est**, au moment où il vient de voir ses
erreurs.

# Vingtième passe — la liste de « Dispenser », et l'ajout en pleine séance

> « pour le mot au tableau - dispenses, dans la liste déroulante, il faut
> simplement les exercices du parcours en cours (même ceux que les élèves n'ont
> pas fait) »
>
> « et si je rajoute un exercice dans le parcours qui est en cours (donc hors
> classe dans la rubrique préparer) ca le rajoute au parcours en cours sans tout
> écraser ? »

**J'avais élargi la liste à tout le catalogue, et c'était la mauvaise
correction.** Il ne voulait pas le catalogue : il voulait les exercices DU
PARCOURS EN COURS, y compris ceux que personne n'a encore ouverts. Ce qui veut
dire que ceux-là n'y étaient pas — et il faut comprendre pourquoi avant de
remettre le bon périmètre.

La seconde est une question, et elle touche exactement ce qu'on a corrigé ce
matin (« ça a remis à zéro tous les élèves »).

## Ce qui a été fait — la liste de « Dispenser », et l'ajout en pleine séance

**20a. La liste.** Ma première correction était à côté : j'avais élargi au
catalogue entier (236 entrées) en croyant que le périmètre était le problème.
Il ne l'était pas — la SOURCE l'était. On cherchait la séance imposée dans
`state.teacherPaths`, c'est-à-dire dans le tiroir LOCAL du navigateur : un
parcours préparé sur un autre poste ne s'y trouve pas, `imposee` valait `null`,
et il ne restait dans le menu que les exercices qu'un élève avait ouverts à cet
instant. D'où sa phrase exacte : « même ceux que les élèves n'ont pas fait ».
On lit désormais `vue.seances`, que le serveur remplit (`exercices` par séance,
ajouté exprès pour cet écran), avec le tiroir local en secours seulement.

**20b. L'ajout en pleine séance.** Mesuré avec `tools/seanceQuiChange.mjs` :
pour une séance **donnée**, le complément arrive déjà (Tom 2 étapes → 3, Emma
3, et la MÊME identité de travail). Pour une séance **imposée**, non : hier
elle écrasait tout, ce matin elle ne bougeait plus du tout. Elle suit
maintenant la même règle que `majDeSeance` — ce qui est protégé n'est pas le
début du parcours, c'est **ce que l'élève a déjà fait**.

Et j'avais recopié `memeEtape` au lieu de l'importer. Ma copie ne triait pas
les clés : deux étapes identiques écrites dans un ordre différent — ce qui
arrive à chaque aller-retour JSON, donc à chaque synchronisation — passaient
pour différentes, et l'ajout n'arrivait jamais. Trois épreuves l'ont dit d'un
coup. Une règle écrite deux fois finit toujours par diverger ; celle-ci a
divergé avant d'être relue.

# Vingt-et-unième passe — la barre d'étape pleine à mi-chemin

> « dans l'épreuve multiplier des relatifs pas à pas, quand on a fait 12/24 et
> bien la barre de progression qui est dans les barres en haut est pleine alors
> qu'elle devrait être à la moitié »

Capture à l'appui : le fil du haut montre treize segments, « Étape 1 sur 13 »,
et le PREMIER segment est déjà plein alors que la ligne du dessous dit
« 0 / 10 questions ». Le segment de l'étape EN COURS ne suit donc pas les
questions : il est plein dès qu'on y entre.

**Ce que la mesure a dit, et ce n'était pas ma première idée.**
`tools/barreDeLEtape.mjs` relit les deux compteurs du haut à CHAQUE réponse —
celui du meneur (`itemsResolved / nbItems`) et celui du fil, qui recompte le
journal. Traversé **tout droit**, le parcours les donne d'accord, question par
question : 4 %, 8 %, 13 %… C'est pour cela que le défaut a vécu des mois, et
c'est aussi pourquoi aucune épreuve ne le voyait.

Il suffit de **refaire une étape** pour qu'ils divergent. « Refaire pour
m'améliorer » est proposé à qui a validé sans être parfait, c'est-à-dire à la
moitié d'une classe ; l'étape écrit alors une **seconde clôture**. `faites`
passait à deux pour une seule étape faite, et tout ce qui se repérait au
COMPTE — `plan[faites]` — désignait l'étape d'après. Relevé : l'élève travaille
la deuxième étape, le fil éclaire la troisième case et compte ses vingt-quatre
questions sur les six de celle-là. **Pleine au quart.**

La correction tient en une phrase : **l'étape en cours se nomme, elle ne se
compte pas.** La dernière tentative porte son `stepId` ; on la cherche dans le
plan, et l'on ne compte que ses questions à elle, depuis sa dernière clôture.
Les clôtures, elles, se dédoublonnent par étape. Quatre épreuves vues tomber
d'un côté, trois de l'autre — le serveur fait le même calcul, et il fallait
corriger les deux sous peine que le professeur et l'élève lisent deux choses du
même travail.

# Vingt-deuxième passe — le bouton « M'améliorer »

> « on va rester ainsi, à la fin d'un parcours, lors du bilan envoyé à l'élève,
> il faut qu'il ait sur son écran un bouton M'améliorer où tu crées un parcours
> de révision, est ce clair ? »

Oui. Il y avait déjà un bouton, et il ne répondait pas : « Rejouer ces
questions » vivait au BAS de la liste « À retravailler » — donc après huit
encadrés rouges, donc sous la ligne de flottaison d'un téléphone — et il ne
paraissait que s'il restait des questions **définitivement** ratées. Un élève
qui a tout rattrapé au second essai et qui sort avec une compétence à 50 %
n'avait aucun bouton du tout, alors que c'est exactement celui qui vient
demander.

Le nouveau se range **avec « Terminer »**, dit combien d'exercices il propose
(« M'améliorer — 3 exercices »), et se tait sous un bilan parfait : « M'améliorer »
là où il n'y a rien à améliorer ne dit pas « bravo », il dit « ce n'était pas
encore assez ».

Le parcours qu'il ouvre vient de **deux sources** : les questions ratées,
rejouées à l'identique grâce à leur graine puis en variante ; puis les
compétences qui n'ont pas tenu, qu'aucune question ratée ne signalait. Et il ne
sort pas des exercices de la séance — la sonde avait trouvé une révision de
« la règle du signe » qui ouvrait « Priorités et relatifs », un exercice que
Rémy n'avait pas choisi. Mesuré sur trois scènes (il s'est trompé, il a tout
réussi, et le même bilan sur un téléphone de 390 px).

**L'arbitrage sur l'interrogation.** Je lui avais signalé que « M'améliorer »
paraît aussi à la fin d'une évaluation, alors qu'il avait demandé le contraire
pour le bouton du bilan d'ÉTAPE. Sa réponse :

> « oui mais en interrogation ça ne changera pas la note »

Donc on garde. Les deux règles ne portent pas sur le même bouton : « Refaire
pour m'améliorer » rejoue l'étape NOTÉE, « M'améliorer » ouvre un parcours
d'entraînement à part, après la note. C'est écrit dans `startAmelioration`, et
une épreuve garde l'absence de condition — c'est exactement le genre de ligne
qu'une main pressée « corrigerait » en croyant appliquer l'autre règle.

# Vingt-troisième passe — les bilans vides, le « APRÈS » collé, le code, et la maison

Quatre remarques, dans l'ordre où il les a écrites, avec deux captures : l'onglet
« Les bilans » → « Par séance » de sa 4C, et un gros plan sur la ligne de
présentation.

> « aucun retour sur cette page. »

Le tableau « Par séance » est **entièrement vide** : trente élèves en lignes,
huit exercices en colonnes, pas une seule case remplie, et l'avertissement
« 12 exercices n'ont été atteints par personne » — alors que sa classe a
travaillé « Avant les vacances - 4ème » toute l'heure.

> « Le après est collé à gauche, ce n'est pas beau. »

La ligne « APRÈS — ce que la classe a travaillé, et ce qu'il faudrait
reprendre. » commence au bord gauche de la fenêtre, hors de l'alignement des
onglets juste au-dessus. Sur sa capture, le A est même rogné.

> « Pour les classes, le code ne me sert pas, ne le rend pas cliquables »

Le code de classe (QVSWPZ) sous le titre « 4C » a l'air d'un lien — couleur
d'accent, et il réagit au clic. Il ne lui sert pas.

> « je ne sais pas comment on fait pour que les élèves ne se connectent pas à la
> maison avec leur compte car pour l'instant on est en debug, et je veux des
> retours de ce que l'on fait en classe »

Il veut pouvoir **fermer l'accès hors de la classe**. Deux raisons, et la
seconde est celle qui presse : le logiciel est encore en rodage, et les
remontées qu'il regarde doivent être celles de l'heure de cours, pas d'un
travail du soir.

**Ce que la mesure a dit.** `tools/bilanParSeance.mjs` monte une classe, donne
une séance, l'IMPOSE, fait travailler un élève, puis compare les deux noms :

```
   les séances que l'écran propose : path_1792150030223_UWJ9  « La séance imposée »
   les clés que le serveur a rangées : path_cCLAVVV
```

L'écran cherchait l'identifiant du parcours du professeur
(`assignments.path_id`), le serveur avait rangé le travail sous l'empreinte du
CONTENU que l'élève calcule en ouvrant une séance imposée. **Les deux ne
pouvaient pas se rencontrer** — et imposer est exactement la façon dont il
travaille en classe. Pour une séance *donnée*, les deux coïncidaient : c'est
pourquoi la fonction paraissait marcher quand on l'a construite.

Deux corrections, et il fallait les deux. L'identité **voyage maintenant avec la
séance imposée** au lieu d'être recalculée par chaque élève — le même défaut que
celui déjà corrigé sur les séances données (« Tom path_cDPF7NX, Emma
path_cK8LZGE, même séance, même contenu »). Et le serveur **traduit à
l'écriture**, par `assignments.path_identity`, qui était déjà le pont. On n'a
touché à aucune des deux identités : changer celle de l'élève aurait remis la
classe à zéro, le défaut d'avant-hier.

**La ligne « APRÈS ».** L'en-tête, les onglets et le corps portent tous 26 px de
marge ; cette phrase-là n'en avait aucune. Mesuré après correction : 26 px
contre 26 sur l'ordinateur, 15 contre 15 sur un téléphone
(`tools/alignementDeLaClasse.mjs`).

**Le code de classe** n'est plus un bouton. C'était un bouton de COPIE posé au
milieu d'une carte qui s'ouvre au clic : viser la classe et tomber sur le code
ne faisait rien d'utile. Il reste affiché — on le dicte encore, et il porte
l'état de la porte d'inscription.

**La maison : elle existait, et il ne l'a pas trouvée.** C'est le réglage qu'il
avait lui-même demandé il y a quelques jours (« Je peux choisir qu'il ne puisse
avoir accès à rien à la maison pour la simple raison que pour le moment je veux
suivre ce qu'ils font et voir le debug »), et il s'appelait « Hors séance » —
le nom du drapeau en base, pas celui du geste. Il cherchait « la maison ».

L'onglet s'appelle maintenant **« 🏠 À la maison »** et dit son état DANS LES
DEUX SENS (« · ouverte » / « · fermée ») : ici, « ouvert » est la réponse qui le
gêne, et c'était le défaut. La case se lit « Rien à la maison : ils ne
travaillent que pendant la séance », et « maison fermée » paraît sous le nom de
la classe. Le mécanisme, lui, marche : mesuré de bout en bout
(`tools/fermeHorsSeance.mjs`) — l'élève qui se connecte hors séance ne lit que
son message, et la porte s'ouvre toute seule dès qu'il met une séance en cours,
sans que l'élève recharge quoi que ce soit.

# Vingt-quatrième passe — la porte de la maison au bon endroit, et la sortie de l'élève

> « mais pour l'instant je me connecte avec un compte élève, il a accès à son
> compte chez lui mais pour le moment j'aimerai bloquer son accès chez lui, on
> peut le mettre dans l'onglet mes classes, là où tu affiches la liste de
> classe. »

Le réglage existe et il marche — c'est celui qu'on vient de renommer « 🏠 À la
maison ». Il est dans **Le direct**, c'est-à-dire DANS une classe, derrière un
onglet replié. Or le geste qu'il décrit se fait **avant** l'heure, et sur
plusieurs classes à la fois : il le veut donc sur l'écran qui les montre
toutes.

> « Dans la partie élève il n'y a pas d'endroit pour se déconnecter »

Il essaie le logiciel avec un vrai compte d'élève, et il ne peut pas en
ressortir.

**La porte, sur la carte de chaque classe.** Un bouton `🏠 Maison ouverte` /
`🏠 Maison fermée` au bout de la ligne du bas, qui porte l'ÉTAT et non l'action :
sur six cartes, on lit d'un coup d'œil lesquelles sont fermées. C'est le MÊME
réglage que celui du direct — les deux écrivent `hors_seance` — et non un
second, parce que deux gestes portant le même nom et faisant deux choses
différentes, ce dépôt l'a déjà payé. Il part à droite pour ne pas voler le clic
qui ouvre la classe : mesuré, il couvre 7 % de la carte et s'arrête avant elle.

**Et il a fallu deux mesures pour qu'il marche.** Ma première version écrivait
`c.hors_seance` dans la liste qu'on a en mémoire puis redessinait. Le serveur
enregistrait — vérifié — et la carte disait toujours « Maison ouverte » :
`mesClasses()` rend le TABLEAU des classes, pas un objet qui le contient, et
l'écriture tombait à côté sans un mot. On relit donc la liste au serveur après
avoir fermé. Un écran qui ment sur un réglage qu'on vient de poser est pire que
pas de réglage : on reclique, et l'on rouvre ce qu'on venait de fermer.

**La sortie de l'élève.** Elle existait, dans le menu « ⋯ » de la barre du
haut — c'est-à-dire derrière le bouton dont le commentaire d'`index.html` dit
qu'il existe POUR CACHER les outils aux élèves (« quand l'élève arrive là, ça
fait peur »). Mesuré avant d'y toucher : sur l'écran de l'élève, le bouton
existe, n'est pas caché, et reste invisible — son menu l'est.

Elle se pose maintenant dans **« Qui travaille ? »**, la ligne de l'identité de
« Mon profil », avec le même libellé qu'ailleurs : « Se déconnecter de 6e B ».
Le geste est écrit une seule fois pour les deux boutons. Mesuré : visible,
cliquable, et la demande de confirmation s'ouvre — « Tu vas te déconnecter de la
classe « 6e B ». Tout ton travail est enregistré. »

# Vingt-cinquième passe — la porte entrouverte, et le journal des connexions

> « mais par contre si il est bloqué chez lui car j'empêche l'accès, je peux
> laisser libre qqs exercices que j'aurais défini mais attention c'est la seule
> chose qu'il peut faire, il ne peut pas aller sur son profil ou autre. »
>
> « donc si j'empêche l'accès pour une classe, je peux autoriser des exercices
> spécifiquement pour cette classe »

Oui, et les deux phrases disent la même chose : la liste est **par classe**, et
elle est **exclusive**. Porte fermée ne devient pas porte entrouverte sur tout
le logiciel : le voile reste, et il ne laisse passer que ce qu'il a nommé. Pas
de profil, pas de catalogue, pas de bac à sable.

> « J'aimerai aussi que tu enregistres les connexions que je puisse suivre ce
> qu'ils font »

Il veut un journal des connexions — qui s'est connecté, quand — et il le veut
maintenant pour la même raison que la porte : « pour le moment je veux suivre
ce qu'ils font et voir le debug ». Ce qui l'intéresse n'est donc pas seulement
l'heure : c'est **où** — pendant la séance, ou chez eux.

**Ce qui a été construit.** Une colonne `hors_seance_exos` par classe, des
identifiants séparés par des virgules comme `bac_jeux`. Le professeur les
choisit dans l'onglet « 🏠 À la maison », un par un dans un menu natif — deux
cent trente-six entrées dans une liste à cocher se perdent au premier clic
maladruit —, et ce qui est choisi reste sous les yeux en pastilles qu'on retire
d'une croix.

**Les boutons sont SUR le voile, et c'est la décision qui porte tout.** Rouvrir
l'application en n'autorisant que quelques exercices demanderait de fermer une à
une toutes les autres portes — le profil, le catalogue, la carte, le bac à
sable, le menu — et il suffirait d'en oublier une. Le voile, lui, est déjà la
fermeture de TOUT : on y perce exactement les trous nommés. Mesuré en demandant
au navigateur qui est sous le doigt : profil, parcours et catalogue restent
inatteignables pendant que l'exercice, lui, s'ouvre.

**Et il revient quand l'exercice se termine, par n'importe quelle porte.** Ma
première version s'appuyait sur `onExit` du meneur. Mesuré : la croix rouge
n'appelle pas `exit()` — elle abandonne le meneur et cache la couche elle-même —
et l'élève se retrouvait dans l'application entière, porte fermée. La boîte à
jeux avait déjà payé ce piège. On écoute donc le FAIT (la couche de jeu a
disparu) et non le chemin.

**Le journal des connexions** écrit une ligne à chaque identification — jamais
au battement, qui frappe toutes les dix secondes — avec le CONTEXTE décidé par
le serveur : « en classe » (séance imposée), « à la maison » (porte fermée, et
il est quand même venu), « hors séance ». Aucune adresse réseau : elle ne dirait
pas « chez lui » — un téléphone dans la cour sort par la 4G, le collège entier
par une seule adresse — et serait une donnée personnelle de plus sur des
mineurs. Il se lit dans **Les bilans → Connexions**, rangé par jour.

# Vingt-sixième passe — le professeur enfermé dans le compte de son élève

> « je suis désolé, je me suis mis sur un compte élève mais je ne trouve pas où
> me déconnecter »

Il n'y avait pas à être désolé : **la porte n'existait pas**. Reproduit
(`tools/deuxIdentites.mjs`) : sur SA machine, les deux rattachements coexistent
— il est professeur, et il vient d'entrer avec le billet d'un élève pour
essayer. `quiEstLa()` rendait UNE identité et rendait celle du professeur dès
qu'un jeton de professeur existait ; les deux boutons de sortie proposaient donc
« Quitter le mode professeur », qui ne défait pas le rattachement de l'élève.
Deux jetons, zéro geste.

Il s'en est sorti en changeant de navigateur — c'était la bonne réaction.

**La correction** lit les DEUX rattachements. La sortie de « Mon profil » nomme
l'élève quand il y en a un — « Qui travaille ? » est sa ligne d'identité, y
proposer de quitter le mode professeur, c'est répondre à côté — et une seconde
entrée paraît dans le menu « ⋯ », **uniquement dans le cas double** : une classe
entière d'élèves n'a qu'une identité et ne verra jamais deux boutons. Mesuré
jusqu'au bout : l'élève est détaché, le professeur reste connecté, et la fenêtre
nomme la classe qu'on quitte.

**Le chemin de secours sur la version déjà déployée**, vérifié aussi : quitter
d'abord le mode professeur fait réapparaître « Se déconnecter de 6e B » dans le
même menu.

# Vingt-septième passe — après la déconnexion, on reste l'élève

> « par contre, sur le même navigateur, je quitte le mode professeur. Je mets
> sur un compte d'élève. Quand je déconnecte du compte d'élèves, je garde car ça
> doit être sur le navigateur le profil de l'élève alors que j'aimerai revenir
> à l'écran d'identification »

Se déconnecter détache bien le compte du serveur, mais le PROFIL LOCAL reste —
il porte le prénom de l'élève, son travail, son score — et l'application
continue donc de s'ouvrir sous son nom. Ce qu'il attend : retomber sur l'écran
d'identification, celui où l'on entre son billet.

**Ce que la mesure a dit.** `tools/retourAuPortail.mjs` monte son chemin mot
pour mot : il quitte son mode, entre comme élève, se déconnecte. Résultat avant
correction, **avec une séance en cours** :

```
   {"profil":"Bernard Tom","rattache":false,"aUneSeance":true,
    "porteNecessaire":false,"porteVisible":false}
```

Le jeton est bien parti — la déconnexion « marchait ». Mais le profil local
reste, son journal avec, et `portailNecessaire()` refuse d'ouvrir la porte
quand `aUneSeance()` répond oui. L'application se rouvrait donc sous le nom de
l'élève, avec sa séance, comme s'il n'était jamais parti. **Et la première
version de la sonde, sans séance, donnait tout vert** : c'est le journal local
qui tient la porte fermée, et il faut une séance pour qu'il y ait quelque chose
dedans.

**La correction** bascule sur un profil neuf en partant : espace de rangement
neuf, donc journal vide, donc plus de séance, donc la porte s'ouvre — et le nom
affiché n'est plus celui de l'élève. Son profil reste dans la liste : se
déconnecter n'est pas s'effacer, et c'est la case « Effacer aussi mon travail »
qui tranche. Cochée, le profil part **en entier**, et non en coquille vide
portant son prénom.

**Deux défauts trouvés en vérifiant ce que je n'avais pas le droit de
supposer.** L'élève qui se reconnecte retrouve-t-il son travail ? Oui — mais il
se créait un SECOND profil à son nom à chaque aller-retour. On le reconnaît
maintenant à son identifiant de connexion, que la déconnexion laisse exprès sur
le profil. Et les profils vierges s'empilaient de la même façon : on réutilise
celui qui existe.

## 4. « deux explications compliqués et fausses » — le carnet d'erreurs

> « deux explications compliqués et fausses. C'est dans le "Mes erreurs" »

Deux captures d'écran, prises sur le carnet d'un élève. Transcrites ici : une
capture ne se retrouve pas dans un historique, et c'est le texte qui est en
cause.

**« Reconnaître la transformation »** — avec la mosaïque, ses pièces A, B, C, D
et ses droites candidates (d₁), (d₂), (d₄) et le point O₃ :

> Par rapport à quoi la pièce B est-elle le symétrique de la pièce C ? —
> ta réponse : **axe:v:8.5**, attendu : **axe:v:5.5**
>
> La bonne espèce, mais pas la bonne droite. Prends un point et son image : la
> droite cherchée passe exactement au milieu des deux.

**« Tracer l'image par une translation »** — avec le quadrillage, la figure
bleue et la flèche rouge :

> Colorie l'image de la figure bleue par la translation que montre la flèche
> rouge. — ta réponse : **7|3/8|3/7|4/8|4/8|5**,
> attendu : **8|2/9|2/8|3/9|3/9|4**
>
> 1 case juste, 4 oubliées, 4 en trop. Reprends case par case.

**Les deux griefs sont justes, et le second ne se voyait pas.** Ces chaînes sont
les formes CANONIQUES, celles qui jugent. Illisibles, d'accord — mais surtout,
**leurs nombres ne sont pas ceux de l'élève**. Mesuré sur six tirages
(`tools/carnetDesTransformations.mjs`) :

| la carte écrivait | la figure portait |
| --- | --- |
| `axe:v:7.5` | `(d₁) x = 8` |
| `point:5.5:3.5` | `O₁ (6 ; 6)` |

La droite est décalée d'un demi-carreau ; pour le point, l'ordonnée n'est même
pas décalée, elle est **retournée** — le repère de l'élève monte, les lignes du
quadrillage se comptent de haut en bas. `core/elementSymetrie.js` prévient en
tête de fichier qu'une droite « écrite x = 4 par la question et lue x = 4,5 par
la correction serait un exercice qui donne tort à qui a raison ». Le carnet le
faisait.

**Et le compte de cases décrit une erreur qui n'a pas eu lieu.** Son élève avait
colorié LA BONNE FIGURE, un carreau trop à gauche et un carreau trop bas : les
deux listes de la carte sont exactement dans ce rapport, vérifié case par case.
La phrase « 1 case juste, 4 oubliées, 4 en trop » est vraie, et elle décrit un
élève qui colorie au hasard. Sur d'autres tirages du même décalage, elle dit
même « 5 oubliées, 5 en trop » — c'est-à-dire « rien de juste » — à quelqu'un
qui avait tout compris sauf la place.

**Ce qui a été fait.** La forme qui juge ne change pas d'un caractère : on en
fabrique une seconde, destinée à être LUE, et c'est elle qui part au journal
(`opts.dire`, le même chemin que le codage des figures en septembre). La carte
dit maintenant :

> ta réponse : **O₁ (2 ; 4)**, attendu : **O₄ (5 ; 4)**
>
> ta réponse : **(5 ; 6), (4 ; 7), (5 ; 7), (4 ; 8), (5 ; 8)**,
> attendu : **(6 ; 5), (5 ; 6), (6 ; 6), (5 ; 7), (6 ; 7)**
>
> Ta figure a la bonne forme : elle est seulement posée 1 carreau trop à gauche
> et 1 trop bas. Reprends UNE case, place-la juste, et reporte les autres autour
> d'elle.

Les cases sont comptées en colonne et ligne À PARTIR DE 1, comme la correction
les donnait déjà et comme le quadrillage les annonce aux lecteurs d'écran
(« Colonne 8, ligne 4 ») : une seule vérité, et une épreuve garde que les deux
ne divergent pas. Le diagnostic, lui, regarde la FORME avant de compter : la
bonne figure mal posée se dit comme telle, et la figure glissée au lieu d'être
retournée — l'erreur de fond de la symétrie — a sa propre phrase.

**Une réserve, et elle se voit à l'écran.** Les cartes déjà enregistrées gardent
leurs codes : le journal stocke le texte, pas la recette. Celles de ses captures
ne changeront donc qu'à la prochaine réponse sur la même question — ou en les
retirant du carnet par la petite corbeille.

## 5. « il faut toujours pouvoir se déconnecter »

> « Quand c'est noté sur l'écran, c'est fermé pour le moment. Je ne peux
> déconnecter. En fait, il faut toujours pouvoir se déconnecter, j'ai besoin de
> tester avec un élève puis revenir à mon compte prof. Par contre si l'élève ne
> se déconnecte pas chez lui, il peut travailler. La référence est ce qui est
> sur la base de données prioritairement (on garde de côté le local storage pour
> une future application hors ligne) est ce clair »

Trois choses dans ce message, et la première est un blocage immédiat.

**La porte close n'a pas de sortie.** Le voile « C'est fermé pour le moment »
couvre tout l'écran — c'était la demande, mot pour mot : « ATTENTION C'EST LA
SEULE CHOSE QU'IL PEUT FAIRE, il ne peut pas aller sur son profil ou autre ».
Or la sortie de l'élève vit justement dans « Mon profil », c'est-à-dire derrière
le voile. En fermant la maison de sa classe, il s'est enfermé lui-même dans le
compte de son élève. Le voile doit donc porter sa propre sortie.

**Et se déconnecter n'est pas une obligation.** « si l'élève ne se déconnecte pas
chez lui, il peut travailler » : le bouton s'ajoute, il n'impose rien. L'élève
qui reste connecté garde ce que la porte lui laisse.

**La référence, c'est la base de données.** Le stockage local est mis de côté
« pour une future application hors ligne » : quand les deux se contredisent,
c'est le serveur qui a raison. Écrit en §9 de `docs/architecture.md`, avec ce
qui en découle — une conclusion ne se recalcule pas sur l'ardoise, un état local
ne tient pas une porte fermée tout seul, et le travail de l'élève, lui, n'est
pas un cache : on l'envoie avant de partir.

**Et le logout de la porte close n'est pas le logout ordinaire** — « oui mais
attention c'est le mode porte fermé donc ça doit être différent pour le logout ».
La sortie ordinaire négocie : finis d'abord ta question, voilà ce qui n'est pas
parti, veux-tu effacer ton travail. Toutes ces questions supposent qu'on puisse
RESTER et continuer ; derrière un voile, il n'y a rien à continuer, et le retenir
pour lui demander de finir une question qui n'existe pas EST l'enfermement dont
il se plaint. Celle-ci ne se refuse donc jamais, n'efface rien, et dit où l'on
atterrit.

**Ce que la mesure a trouvé** (`tools/sortieDuVoile.mjs`), et qui ne se lisait
pas dans le code : la fenêtre de confirmation s'ouvrait **derrière le voile**.
`.modal-overlay` est à `z-index: 100000` dans la feuille de style — mais
`showModal` repose son étage EN LIGNE, à 9999, et un style en ligne l'emporte
sur la classe. On lisait le texte à travers le voile, et le bouton n'était pas
celui qu'on touchait : un bouton visible et mort, livré à quelqu'un qui est déjà
bloqué. C'est `document.elementFromPoint` au centre du bouton qui a nommé le
coupable, et non la lecture des deux feuilles de style.

Et l'on vérifie aussi l'autre bout : se déconnecter n'ouvre **rien de plus** que
le voile. Le portail n'a que deux portes — rejoindre sa classe, saisir un code —
et le mode libre est éteint. La sortie ne peut donc pas devenir la porte que le
professeur venait de fermer.

## 6. « sur portable la zone direct est moche »

> « Sur portable la zone direct est moche quand même que faudrait il faire ? »

Capture d'écran à l'appui, sur son iPhone, en v1041 : le pilote de la classe,
ouvert sur « La classe », en 5G, à 15 h 01.

**Rien ne déborde, et c'est bien le problème** : on cherche un défaut d'espace
là où il y a un défaut de FORME. Les sept commandes de l'heure sont des
ONGLETS, et un onglet suppose une RANGÉE, posée au bord de son panneau.
Mesuré à 390 px (`tools/piloteAuDoigt.mjs`) :

```
7 commandes sur 5 lignes · 4 bords gauches différents
6 des 7 sans cadre ni fond
l'onglet ouvert finit à 689 px, son panneau commence à 802 px
```

Trois conséquences, et aucune n'est une affaire de goût :

- **plus rien ne s'aligne.** Quatre bords gauches, c'est-à-dire aucune colonne à
  suivre des yeux. C'est ce qui se lit « en vrac » ;
- **six commandes sur sept ne ressemblent pas à des boutons.** Un onglet inactif
  n'a ni fond ni bordure : sur un ordinateur le survol le révèle, sur un
  téléphone il n'y a pas de survol, donc rien ;
- **l'onglet ouvert n'est plus attaché à rien.** Son débordement d'un pixel sur
  le filet du panneau ne mord que s'il est sur la DERNIÈRE ligne. Au milieu du
  tas, c'est une boîte posée au hasard, 113 px au-dessus de son contenu et
  159 px à côté.

**Ce qui a été fait.** Sous 560 px, ce ne sont plus des onglets : une COLONNE,
un cadre pour les sept, le nom à gauche et l'état à droite — les sept états
tombent ainsi l'un sous l'autre, ce qui est exactement ce qu'un professeur vient
lire d'un coup d'oeil (maison fermée ? bac ouvert ? chrono ?). La ligne ouverte
se marque d'un trait bleu à gauche au lieu de prétendre toucher un panneau qui
est six lignes plus bas, et l'on fait défiler jusqu'au panneau qu'on vient
d'ouvrir. La rangée du haut suit la même colonne : les deux boutons prennent
toute la largeur. Mesuré après : **1 bord gauche, 0 commande sans cadre, une
ligne par commande.**

Et l'ordre ne bouge jamais, ce qui était son arbitrage contre les pastilles
dépliantes — « la rangée changeait de forme à chaque clic ». Une colonne ne se
replie pas.

**Ce qui reste, et qu'il doit trancher.** La rangée d'onglets est bancale à
TOUTES les largeurs, pas seulement au téléphone : mesurée à 1024 px, elle fait
encore trois lignes, et l'onglet ouvert reste à 63 px de son panneau. Deux
sorties possibles — étendre la colonne jusqu'aux tablettes, ou garder des
pastilles encadrées de même hauteur sur ordinateur, où la forme « onglet »
serait abandonnée partout. Non fait : il n'a rien demandé pour l'ordinateur.

**Et la pastille `v1041` qui recouvre « Préparer » sur sa capture** n'est pas un
défaut du logiciel : c'est sa palette d'auteur repliée (`#debug-toolbar`), qui
se déplace par sa poignée.

## 7. Un mode brouillon, à côté du robot

> « NE CODE RIEN, je veux un avis et une maquette :
> Dans le menu à côté du robot, avoir un mode brouillon pour poser son calcul.
> On peut poser une opération (tu as déjà des modules, il faut t'en servir),
> mettre des notes
> Dessiner en suivant les carreaux au crayon libre (et une grille aimanté) »

Rien n'a été codé : un avis, et une maquette à regarder (canevas de quatre
plans, publié à part).

**Oui, et c'est la pièce qui manque.** Devant une soustraction posée, l'élève
n'a aujourd'hui aucune surface pour chercher : il calcule de tête — et l'on
mesure alors un calcul mental qu'on n'avait pas l'intention d'évaluer — ou il
prend une feuille à côté du clavier, ce qui va en classe et ne va pas chez lui,
sur un téléphone.

**La ligne rouge tient, à une condition, et elle n'est pas technique.** Une
grille aimantée est à un pas de l'outil de construction virtuel qu'on s'est
interdit. Ce qui nous garde du bon côté est une règle sur la SURFACE : rien de
ce qui est tracé dans le brouillon n'est envoyé, corrigé ni noté. C'est une
surface pour PENSER, jamais pour RÉPONDRE. Conséquence directe : **pas de bouton
« Valider » sur le brouillon**, jamais, et aucun exercice n'accepte un tracé du
brouillon comme réponse.

**Un réglage par exercice, comme la calculatrice.** Le précédent est déjà dans
`index.html`, avec son raisonnement : « sur un exercice de tables de
multiplication, elle rendrait l'exercice inutile. C'est donc un réglage de
l'exercice (`calculatrice: true`), cochable dans la revue du catalogue ». Dans
« Calcul mental », poser l'opération est précisément ce qu'on demande de ne pas
faire : c'est donc l'outil « Poser » qui s'éteint par exercice. La note et le
crayon, eux, ne trichent jamais — ils restent toujours là.

**Où il vit.** Au téléphone, une feuille qui monte du bas et laisse l'énoncé
lisible ; sur ordinateur, un volet à droite. **Jamais un plein écran** : un
brouillon qui cache la question oblige à le fermer pour relire, et l'on perd ce
qu'on était en train d'y écrire.

**Ce qu'il garde.** Par question, avec un bouton « garder pour la suivante ».
Rien ne part au serveur : le brouillon n'a pas de référence, il est éphémère —
c'est la réponse la plus simple à « la base de données est la référence ».

**Ce que je n'y mettrais pas** : ni couleurs, ni palette de formes, ni règle, ni
compas (ligne rouge), ni historique d'annulation. Et **le professeur ne le voit
pas** : le jour où un brouillon est regardé, il cesse d'être un brouillon. C'est
le seul point où je vais contre son habitude de vouloir suivre ce qu'ils font,
et il doit trancher.

**Les modules sont tous là** — il a raison. `core/poser.js` (`poser()` et ses
quatre `colonnes*`, les deux méthodes de retenue, la grille `po-case` avec ses
marques), `core/quadrillageSvg.js` (les carreaux), `activities/glisser.js`
(`peindreAuGlisse`, le balayage du doigt, déjà employé dans « Tracer l'image »),
`core/calculatrice.js`. Le brouillon n'ajoute aucun moteur : il les pose côte à
côte sur une feuille. Reste à écrire la feuille, la bascule des trois outils, et
le trait du crayon libre.

**Quatre questions pour lui** : la persistance (par question ? par exercice ?) ;
le brouillon est-il visible du professeur (je dis non) ; « Poser » éteint par
exercice (je dis oui) ; et le crayon libre reste-t-il, ou s'en tient-on à
l'aimanté, qui est plus loin de la ligne rouge ?

### Son arbitrage, dans l'ordre

> « magnifique. 1/ pas de persistance. 2/ Non, 3/ ok, 4 oui »

1. **Pas de persistance.** La page blanche revient à chaque question. Ce qui
   est fermé puis rouvert SUR LA MÊME question se retrouve — fermer n'est pas
   effacer —, mais passer à la question suivante efface.
2. **Le professeur ne le voit pas.** Il va contre son habitude de vouloir
   suivre ce qu'ils font, et c'est ce qui fait du brouillon un brouillon.
3. **« Poser » s'éteint par exercice**, comme la calculatrice et pour la raison
   déjà écrite dans `index.html`.
4. **Le crayon libre reste.**

**Les trois décisions se renforcent, et elles simplifient tout** : rien n'est
gardé, rien n'est regardé, rien n'est envoyé. Le brouillon ne touche donc NI le
journal, NI le serveur, NI le stockage local — il vit en mémoire, le temps
d'une question. C'est la seule pièce du logiciel dont on puisse dire cela, et
c'est ce qui la met hors de portée de la ligne rouge.

**Une garde en découlera**, parce que c'est précisément ce qui se défait en
silence : aucune activité ne doit pouvoir LIRE le contenu du brouillon. Le jour
où une seule le fait, un tracé devient une réponse.

### Ce qui a été construit, et les trois défauts que la sonde a trouvés

**La maquette montrait la soustraction posée ET FAITE** — résultat et retenues
compris. C'était un défaut de la maquette, pas une option : une grille qui
calcule n'est pas un brouillon, c'est une calculatrice, et celle-ci existe déjà
derrière son propre réglage. Rémy a écrit « poser SON calcul ». Le logiciel
donne donc le cadre aux bonnes colonnes — les rangs viennent de `etendue()`,
qui range des colonnes et ne calcule rien — et laisse TOUTES les cases vides.
Une épreuve garde que `poser()` et ses quatre `colonnes*` ne sont même pas
importés : les avoir sous la main, c'est un jour les afficher.

**Trois défauts trouvés par `tools/leBrouillon.mjs`**, et aucun ne se lisait
dans le code :

1. **la feuille restait ouverte par-dessus l'exercice suivant**, lui couvrant
   les deux tiers de l'écran — l'élève arrivait sur une page blanche avant
   d'avoir lu la question. On ouvre son brouillon quand on en a besoin ; ce
   n'est pas un état dans lequel on entre ;
2. **« Reprendre les nombres » ne reprenait rien** sur « Le Tour du
   Rectangle » : la question dit « quel est le périmètre ? » et les deux
   longueurs sont ÉCRITES SUR LA FIGURE. On lit donc aussi les textes du
   dessin — mais pas tout le plateau, car les propositions d'un exercice à
   bulles sont des nombres elles aussi, et en reprendre une serait souffler ;
3. **le trait du résultat faisait 344 px de large et ZÉRO de haut.** Une
   colonne flexible rétrécit ses éléments quand le contenu déborde, et un
   trait de 2 px est le premier à disparaître — sans un mot.

**Mesuré, par le chemin de l'élève** : le bouton est dans la barre et se touche
au doigt ; l'énoncé reste lisible au-dessus de la feuille ; le cadre se pose aux
bonnes colonnes et aucune case libre n'est remplie ; le crayon aimanté tombe sur
les nœuds (tous multiples du carreau) et le crayon libre, lui, n'y tombe pas ;
**zéro événement parti au journal, zéro clef posée dans le stockage** avant et
après avoir rempli les trois outils ; la page blanche revient ; et sur
« Additions Mystères », l'outil « Poser » n'est pas là tandis que les deux
autres restent.

**Ce qui n'est pas fait, faute de demande** : la case à cocher dans la revue du
catalogue, qui laisserait Rémy éteindre « Poser » exercice par exercice de sa
propre main. Le tag « Calcul mental » couvre les trente exercices concernés, et
`poserAuBrouillon` tranche le reste.

## 8. Le brouillon, deuxième passe : taper, les retenues, le glissé

> « pour les chiffres des opérations du brouillon, il faudrait pouvoir les
> taper, tu oublies les retenues et il y a deux méthodes pour les soustractions
> et les chiffres je préfère du drag drop en supplément du clic pour le nombres.
> Pour le calcul, l'élève tape son calcul (une addition peut avoir plusieurs
> membres) et on peut avoir plusieurs calculs dans le brouillon »

Cinq demandes dans trois phrases, et la dernière renverse la table de « Poser ».

> « et pour le dessiner autorise le undo redo, et lisse le trait libre »

**« Poser » change de forme.** On n'écrit plus dans deux champs avec un menu
d'opérations : on écrit une LIGNE — « 12 + 34 + 5 » — et le cadre se pose
dessous. Plusieurs calculs tiennent sur la feuille, chacun avec ses retenues et
sa croix pour l'ôter. La lecture est large sur la forme (`x` et `*`, `:` et `/`,
la virgule comme le point) et stricte sur le fond : on ne mélange pas les signes
— « 3 + 4 × 5 » est un calcul à priorités, le poser inventerait un ordre que
l'élève n'a pas écrit —, et seule l'addition accepte plus de deux membres.

**Les retenues étaient là, mais invisibles** : bordure transparente tant qu'on
n'avait rien écrit dedans. Une case qu'on ne voit pas est une case qui n'existe
pas. Elles sont maintenant en pointillé ambre, sur toutes les colonnes qui
PEUVENT en porter — jamais celle des unités, qui n'a rien à sa droite, la règle
étant celle du noyau et celle que Rémy avait signalée sur 554 + 448.

**Les deux méthodes de soustraction**, celles qu'il décrivait en septembre : par
compensation, deux petites marques DEVANT les chiffres, l'une en haut l'autre en
bas ; par emprunt, une case au-dessus du chiffre du haut — et y écrire BARRE le
chiffre, ce qui est le geste même. Changer de méthode retire les marques déjà
posées : elles ne sont pas aux mêmes endroits et ne diraient plus rien.

**Trois gestes pour le même chiffre** : on touche une case puis un chiffre, on
TAPE au clavier (la case a le foyer — l'écouteur est sur la feuille et non sur
le document, sans quoi il volerait les touches à l'exercice), ou l'on GLISSE une
touche du pavé dans une case, par `rendreGlissable`, le même geste que partout
ailleurs dans le logiciel.

**Le dessin se défait.** On garde des ÉTATS et non des gestes : une pile de
traits saurait défaire un trait, mais pas un « Gommer » — et c'est précisément
l'effacement qu'on regrette. Défaire, refaire, et l'effacement se défait aussi.

**Le trait libre est lissé**, par une quadratique dont les extrémités sont les
milieux des segments ; il part et arrive aux mêmes points, on lisse le
tremblement sans déplacer le trait. **L'aimanté, lui, ne l'est pas** : une
courbe le ferait passer À CÔTÉ des nœuds, c'est-à-dire défaire exactement ce que
l'aimantation vient de faire. Chaque trait retient donc le crayon qui l'a tracé,
et changer de crayon ne redessine pas ce qui est déjà sur la feuille.

**Mesuré** (`tools/leBrouillon.mjs`, 26 vérifications) : les trois membres
alignés, les retenues visibles (bord « dashed »), les trois gestes du chiffre,
deux calculs qui coexistent, les deux méthodes et le chiffre barré, le trait
aimanté sur les nœuds et sans courbe, le trait libre courbé et hors des nœuds,
défaire/refaire/gommer — et toujours **zéro événement au journal, zéro clef dans
le stockage**.

> « fais un vrai pavé numérique plutôt que prendre les chiffre de l'énoncé (qui
> peut s'activer ou se désactiver avec un bouton) et, de replier les opérations
> (tu peux rajouter un option vérifier ausi mais qui ne donne jamais la réponse
> et indique l'erreur) »

**Un vrai pavé, et un seul.** Les nombres de l'énoncé s'en vont : c'était
commode et devinatoire — sur un exercice à propositions, un nombre offert
pouvait être une réponse. À la place, un pavé de seize touches — dix chiffres,
la virgule, l'effacement et les quatre signes, que le clavier d'un téléphone ne
porte pas sur sa première planche. Il écrit dans la case choisie s'il y en a
une, dans la ligne de calcul sinon, **et une phrase dit laquelle** : un pavé qui
écrit ailleurs qu'on ne croit est pire que pas de pavé. Un bouton le masque.

**Les signes n'ont pas de touche morte.** Mesuré : éteints tant qu'une case
était choisie, on appuyait et rien ne se passait, sans que rien ne dise qu'il
fallait d'abord toucher la ligne. Un signe rend donc toujours le pavé à la ligne
— c'est ce que « j'écris une opération » veut dire.

**Replier une opération** retire sa grille et garde sa ligne : avec trois
calculs sur la feuille, celui qu'on a fini n'a plus besoin de ses colonnes, mais
on doit savoir qu'il est là.

**Vérifier, sans jamais donner la réponse.** La règle change de forme, pas de
sens : on disait « le brouillon ne calcule pas », la règle exacte était qu'il ne
calcule pas À LA PLACE DE L'ÉLÈVE. Vérifier demande évidemment de calculer ; ce
qui reste interdit est d'en DIRE le résultat. Ce qui sort de la vérification est
donc une phrase sans aucun chiffre — « Reprends la colonne des unités. » — et
des CLÉS DE CASES, jamais des valeurs. Une épreuve garde cette sortie, et la
sonde vérifie qu'après avoir appuyé, la grille contient exactement ce qu'elle
contenait avant.

**On ne montre que la première colonne fautive**, en partant de la droite.
Trois raisons : c'est ce qu'un professeur dit ; une erreur de retenue FABRIQUE
les erreurs des colonnes suivantes, et toutes les signaler ferait croire à cinq
fautes là où il y en a une ; et cela limite ce qu'on peut tirer du bouton —
marquer d'un coup toutes les cases fausses inviterait à essayer les dix chiffres
jusqu'au vert. Ce n'est pas une serrure, c'est le choix du tableau : on montre
OÙ, on ne dit pas QUOI.

**Et il ne gronde pas un travail en cours** : une case vide — ou vidée — n'est
pas une faute. « Tout ce que tu as écrit est juste. Il reste des cases à
remplir. »

**Deux fausses assurances attrapées en chemin.** Mon épreuve du glissé passait
au vert sur `if (false) rendreGlissable(…)`, le texte cherché s'y retrouvant
tel quel. Et la sonde cherchait les marques de la compensation avec un
`.br-case` de trop : m0 et b1 n'étaient jamais écrites, et le verdict « Tout ce
que tu as écrit est juste » contenait le mot « juste » — l'épreuve passait donc
sur un travail inachevé.

## 9. Une rafale de huit — 19 octobre

> « j'aimerai bien ce genre d'exercices (tu peux mettre des couleurs) »
> *(capture : « Dénombrer des cubes par tranche », un empilement de cubes en
> perspective, « Quel est le nombre de cubes ? », avec un bouton 90° pour
> tourner)*
>
> « problème »
> *(capture d'une fiche imprimée : « Exercice 1 — Virgule ou Fraction ? », où
> l'on lit `= \ldots` et `441/\ldots` en toutes lettres)*
>
> « dans l'atelier, il faut que l'on voit l'apercu pour l'impression à chaque
> fois c'est replié »
>
> « Pour Lis la fraction, n'hésite pas à changer de couleur. Et pour l'indice,
> dessine les traits de séparation »
>
> « pour les calculs sur les impressions, n'hésite à proposer une option tableau
> ou c'est présenté sous forme de tableau (dans les options d'impression) avec
> alternances des couleurs ou non. »
>
> « pour le strimko, quand on choisit les coulerus pour l'impression, ca ne met
> pas les couleurs. Vérifie aussi les autres pour les couleurs »
>
> « pour les trèfles, tu peux rendre le parterre plus dense »
>
> « pour le mode apprentissage pour les exercices, c'est tellement long, même
> pour moi, je n'ai pas envie de lire cela. Il faut faire plus court, plus
> simple, un exemple, pas si sérré, proposer un exemple facultatif animé (avec
> le robot par exemple) »
> *(capture du mode apprentissage du « Détour par le Nombre Rond » : un pavé de
> douze lignes justifiées, puis un encadré de huit lignes de plus)*

Puis : « Go ».

**L'ordre choisi** : ce qui est CASSÉ d'abord — le `\ldots` qui fuit dans les
PDF, les couleurs du Strimko qui ne sortent pas, l'aperçu replié —, puis les
réglages, puis les deux gros chantiers (le ton du mode apprentissage, et
l'exercice des cubes).

## 10. Trois fiches qui n'existent pas — 19 octobre, en cours de rafale

Arrivé pendant le travail sur le Strimko :

> « Faire le pdf pour
>
> Lis la fraction
> Virgule ou fractions
> Ding Bats
>
> Pour Lis la fraction, n'hésite pas à changer de couleur. Et pour l'indice,
> dessine les traits de séparation »

La seconde phrase est le point n° 4 de la rafale, répété — donc il y tient, et
il le place là où il doit l'être : SUR LA FICHE. Le premier point est neuf : ces
trois exercices n'ont pas de version imprimée du tout.

**Vérifié avant de commencer** : `logi-dingbats`, et les deux exercices de
fractions, n'ont pas de champ `printable` ; ils ne figurent donc dans aucune
liste de l'atelier d'impression.

**Ce qui a été fait** — les trois fiches existent, et la seconde phrase a reçu
les deux réponses qu'elle pouvait appeler :

- **Lis la Fraction** : fiche neuf figures par page, camemberts et pavages
  redessinés en jsPDF. La part coloriée prend une des SIX teintes tirée avec la
  question (elle était `var(--primary)` partout) ; la page des solutions trace
  toujours les coupes manquantes en pointillés, et une option « Montrer les
  traits de séparation » les met sur la feuille d'exercice quand le professeur
  le veut — sur le papier, l'élève ne peut pas demander d'indice.
- **À L'ÉCRAN AUSSI**, le second indice dessine maintenant toujours : les
  coupes quand il y a à redécouper, les parts NUMÉROTÉES sinon. Mesuré avant :
  sur les trois premières marches — celles qu'on voit en ouvrant l'exercice —
  il ne montrait rien du tout.
- **Virgule ou Fraction ?** : fiche douze égalités, avec un VRAI trait de
  fraction et la case à remplir à la place exacte du nombre qui manque.
  L'exercice s'imprimait déjà, mais en ligne de texte — « 441/100 = … » écrit à
  plat demande précisément ce que l'exercice existe pour empêcher.
- **Dingbats** : fiche six énigmes par page. La mise en page vit dans
  `js/core/dingbatPlan.js` et sert aux DEUX rendus, aperçu et PDF.

## 11. Les classes oubliées, et les thèmes de présentation — 20 octobre

> « dans mes parcours, quand j'ai donné un parcours à des classes, et que je
> recharge le parcours, je ne vois plus les classes à qui j'ai donné les
> parcours. »
> *(capture : le volet « À qui ce parcours est donné », six classes, AUCUNE
> cochée, et la phrase « Pas encore donné. Cochez une classe, ou dépliez-la
> pour choisir des élèves. » sur un parcours « Avant les vacances - 4ème » qui
> porte pourtant « Enregistré 08:08 »)*
>
> « Pour la présentation du parcours, serait-il possible d'avoir d'autres
> thèmes ? et on pourrait avoir l'apercu, ce serait cool »
> *(capture : la fenêtre « Mode et barème », réglage « Présentation : Chemin
> d'étapes (une étape après l'autre) »)*

Le premier est un DÉFAUT : ce qui a été donné doit se relire. Le second est une
demande. On commence par le défaut.

**Ce qui a été fait** :

- **Les classes retrouvées.** MESURÉ avant : l'identité d'une séance est celle
  du CONTENU du parcours, donc toute retouche la perd — cinq gestes sur six, et
  le sélecteur de mode qui la perd est DANS le panneau qui affiche les classes.
  La séance retient désormais aussi l'identité de son ATELIER, qui ne bouge
  pas ; et la case suit ce que le SERVEUR sert, qui n'avait jamais rien perdu —
  ce qui rattrape aussi les séances données d'un autre poste. Une classe que
  seul le serveur connaissait pouvait d'ailleurs se cocher sans jamais pouvoir
  se décocher : c'est réparé par la même occasion.
- **Deux habillages de plus, et leur aperçu.** Le DAMIER — tout le parcours sur
  un écran : mesuré sur huit étapes au téléphone, 394 px de haut contre 1013 au
  chemin serpentin. Et le RUBAN — une seule ligne qui défile de côté, pour un
  tableau numérique, qui se ramène tout seul sur l'étape en cours. L'aperçu est
  dessiné par le VRAI rendu, réduit : une vignette peinte à part aurait vieilli
  à la première retouche d'un habillage.

## 12. « fais tout le reste » — et quatre décors de saison — 20 octobre

> « ah mais oui fais tout le reste et mets aussi des thèmes (Noël, Halloween,
> Paques, Robot) »

« Tout le reste », ce sont les quatre points de la rafale du 19 qui attendaient
encore :

- **#5** — « pour les calculs sur les impressions, n'hésite à proposer une
  option tableau ou c'est présenté sous forme de tableau (dans les options
  d'impression) avec alternances des couleurs ou non. »
- **#7** — « pour les trèfles, tu peux rendre le parterre plus dense »
- **#8** — « pour le mode apprentissage pour les exercices, c'est tellement
  long, même pour moi, je n'ai pas envie de lire cela. Il faut faire plus
  court, plus simple, un exemple, pas si serré, proposer un exemple facultatif
  animé (avec le robot par exemple) »
- **#1** — « j'aimerai bien ce genre d'exercices (tu peux mettre des
  couleurs) » *(capture : un empilement de cubes à dénombrer)*

Et la demande neuve : quatre thèmes nommés.

**UN DÉCOR N'EST PAS UN HABILLAGE, et ce n'est pas un détail de rangement.**
Mis dans la même liste que « Chemin d'étapes » et « Damier », « Noël »
remplacerait la mise en page : l'élève qui a besoin du damier — le parcours de
quatorze étapes qui ne tient pas sur un écran — perdrait Noël, et le professeur
qui veut Noël perdrait le damier. Les deux choix ne répondent pas à la même
question : l'habillage dit COMMENT on lit le parcours, le décor dit de quoi il
a l'air. On en fait donc deux axes, et les vingt combinaisons existent.

**ET LE DÉCOR NE TOUCHE PAS AU PICTOGRAMME.** Remplacer 🍕 par un flocon ferait
joli et coûterait l'information : le picto dit la notion travaillée, et c'est à
ça qu'il sert — « on reconnaît les angles ou l'heure d'un coup d'œil ». Un
décor change les couleurs, le sol, le sentier et les ornements qui ne portent
rien.

**Ce qui a été fait** :

- **Quatre décors, sur un AXE À PART.** `damier` et `ruban` sont des mises en
  page ; Noël, Halloween, Pâques et Robot sont des DÉCORS, et les vingt
  combinaisons existent. Un décor ne touche pas au pictogramme de l'étape — il
  dit la notion travaillée —, ni à l'or d'une étape réussie : un élève qui
  change de décor ne doit pas réapprendre à lire sa propre carte. Les quatre
  teintes sont MESURÉES sur les pixels rendus (le blanc du numéro d'étape
  dessus) : 6,66 · 6,91 · 4,91 · 5,66 pour un seuil de 4,5. La liste classique
  garde les couleurs et refuse les ornements : six emoji derrière un
  paragraphe se paient en lisibilité. Imposable par la séance comme
  l'habillage, « Sans décor » compris pour une interrogation, et visible dans
  l'aperçu du professeur.
- **#7, le parterre de trèfles.** La cause était dans un nom : `densite`
  comptait les DISQUES, pas la page — et les trèfles se chevauchent. Mesuré en
  comptant des points sur le champ rendu : le « pré » annoncé à 62 % n'en
  couvrait que 52. Et le champ était de rapport 4/3 dans un cadre de 1,84,
  donc 530 px de blanc de chaque côté sur 1900 : il flotte au lieu d'occuper
  ses bords. Après : 51 / 70 / 84 / 88 % de vert, et le champ prend la forme
  de sa place.
- **#5, les calculs en tableau.** Un filet autour de ce qui était déjà posé —
  les questions se rangeaient déjà en rangées et en colonnes, le tableau
  existait sans être dessiné. Les cases se TOUCHENT (une gouttière de 9 mm en
  aurait fait un damier), l'alternance compte les RANGÉES et non les questions
  (sinon c'est un damier, par l'autre bout), et le réglage est aux DEUX
  panneaux d'impression — celui d'un exercice et celui d'un parcours.
- **#1, les cubes.** L'exercice existait (« Combien de cubes ? ») ; ce qui
  manquait, c'est ce que Rémy a mis entre parenthèses. Les étages sont
  maintenant colorés DÈS L'ÉNONCÉ — cela défait son choix d'août (« couleurs
  par étage via l'indice »), et c'est sa demande la plus récente qui compte.
  Et le bouton 90° de sa capture existe : un outil montre le solide vu des
  quatre coins, **décoché par défaut** — qui peut tourner voit les cubes
  cachés et n'a plus rien à déduire, c'est un exercice plus facile, et c'est
  au professeur de décider lequel il donne.
- **#8, le mode apprentissage.** MESURÉ sur l'exercice qu'il a photographié,
  par le chemin de l'élève : **239 mots à l'écran, contre 76 après**. On ne
  montre plus que la première phrase de la consigne ; le reste et les leçons
  passent sous « Tout ce qu'il faut savoir », replié. Un EXEMPLE est engendré
  comme l'exercice l'engendrerait, et se dévoile étape par étape — un exemple
  entièrement affiché est une correction, on la lit, on ne la cherche pas. Le
  bouton du robot existait déjà mais SOUS le mur : il est maintenant dans la
  boîte de l'exemple, là où l'on se pose justement la question. Et « pas si
  serré » tient en trois nombres : colonne de 34 em, interligne 1,75, et
  surtout plus de justification — c'est elle qui creusait des rivières de
  blanc au milieu des lignes.

**Puis, l'écran refait sous ses yeux** :

> « tu vois tu écris dix marches, etc, on s'en fiche en tant qu'élève »
>
> « il faut vraiment vraiment être court voire même mettre des schémas qui
> bougent »

Il avait raison deux fois, et la première est une erreur de DESTINATAIRE. Le
champ `instruction` du catalogue est écrit POUR LUI : il dit comment
l'exercice est bâti, par où il monte, ce qu'il travaille — exactement ce qu'il
faut pour CHOISIR un exercice, et exactement ce dont un enfant de onze ans n'a
rien à faire au moment de commencer. MESURÉ sur les 236 exercices : 21
consignes ouvrent sur une phrase de cinq mots ou moins, et huit d'entre elles
ne font qu'annoncer la structure.

- **La phrase vient maintenant de la CONSIGNE DE PAPIER** quand elle existe —
  celle qui s'imprime déjà en tête de la feuille d'un élève, donc déjà écrite
  pour lui. 134 exercices en ont une, 8 mots en médiane. Sans elle, la
  première phrase de la consigne du professeur, le rangement écarté. MESURÉ
  après : **10 mots en médiane pour les 236 exercices**, aucun muet.
  « Dix marches. » est devenu « Passe par le nombre rond, puis fais le petit
  pas qui reste. »
- **Et l'exemple se joue tout seul** : la question, puis chaque étape, puis la
  réponse, une ligne toutes les 1,6 seconde — le temps de LIRE celle qui vient
  d'arriver, pas seulement de la voir arriver. Un clic rend la main,
  `prefers-reduced-motion` l'arrête, et le robot reste à côté pour qui veut
  voir faire en vrai.

MESURÉ par le chemin de l'élève, sur l'exercice qu'il avait photographié :
**239 mots à l'écran avant, 12 au repos après** — plus un exemple qui s'écrit.

## 13. Les dossiers de parcours qui ne restent pas — 20 octobre

> « j'ai créé des dossiers pour y mettre des parcours à ma session précédente,
> il ne sont pas restés »

Un DÉFAUT, et de la même famille que celui des classes oubliées : ce qu'on a
rangé doit se retrouver. Un rangement qui disparaît est pire qu'une absence de
rangement — on refait le travail, et la deuxième fois on n'y croit plus.

« À ma session précédente » est le mot important : les dossiers ont survécu
assez longtemps pour qu'il les remplisse, et ils n'ont pas survécu à la
fermeture. C'est donc l'ENREGISTREMENT qu'on va regarder, pas l'affichage.

## 14. Deux demandes pendant le travail sur les dossiers — 20 octobre

> « j'aimerai bien que ce soit moi qui choissisent le thème »

Réponse à la question posée : **« Les deux : un réglage global, et l'élève peut
encore jouer. »** Donc un décor du moment, rangé dans son compte, qui s'applique
à toutes ses séances sans qu'il ait à ouvrir chacune — et l'élève garde ses
boutons, sauf là où une séance impose vraiment.

> « J'aimerai bien des exercices pour décomposer un nombre et pgcd et ppcm
> niveau 3ème. Des exercices d'application direct et des petits problèmes »

Trois notions, deux formes chacune. « Application directe » et « petits
problèmes » ne sont pas deux difficultés du même exercice : ce sont deux
compétences. Décomposer 360 est une technique ; savoir que « des paquets
identiques, le plus gros possible » appelle le PGCD et que « deux cars qui
repartent ensemble » appelle le PPCM est le vrai travail de troisième — et
c'est celui qui manque au contrôle.

**Ce qui a été fait** :

- **MESURÉ AVANT** (`tools/dossiersDeParcours.mjs`, le chemin complet : créer,
  ranger, vider le navigateur, recharger) : le serveur ne rendait que
  `["id","name","data","updated_at","donne"]`. Ni le dossier d'un parcours, ni
  la liste des dossiers. Après vidage : `dossiers: []`, et TOUS les parcours
  revenus à la racine. Le rangement n'avait jamais quitté le navigateur.
- **Et c'était écrit noir sur blanc dans le code** : « le `folderId` et le
  `timestamp` ne partent pas — ce sont des choix de rangement propres à chaque
  machine ». Une décision prise, assumée, et fausse. Rémy l'avait déjà
  tranchée pour les classes : « la référence est ce qui est sur la base de
  données prioritairement ».
- **La colonne `paths.folder_id`** porte le dossier d'un parcours, à CÔTÉ du
  parcours et non dedans : `data` est ce que l'élève reçoit, un rangement n'y
  a rien à faire. **La liste des dossiers** voyage dans `reglages`, sous
  l'identifiant du professeur — pas de table à elle : un dossier porte un nom,
  un rang et un pli, rien qu'on interroge, rien qu'on joigne.
- **Deux pièges fermés en route.** L'empreinte d'un parcours ne comptait pas
  son dossier : déplacer un parcours ne changeait donc rien, `monterUnParcours`
  répondait « déjà monté », et le déplacement ne partait jamais. Et la descente
  AJOUTE les dossiers au lieu de les remplacer : la montée est différée de deux
  secondes, donc un dossier qu'on vient de créer disparaîtrait au premier
  rafraîchissement — c'est-à-dire pendant qu'on le remplit.
- **MESURÉ APRÈS**, même trajet : le serveur rend `folder_id` et la liste ;
  après vidage, `dossiers: ["Sixièmes"]` et « Révisions » est dans son dossier.

**Et le décor du moment** — sa réponse : « Les deux : un réglage global, et
l'élève peut encore jouer. » C'est un réglage de SITE, posé dans sa zone
professeur, donc il s'applique aux séances **déjà données** sans en rouvrir
aucune. L'ordre est : ce qu'une séance IMPOSE, puis ce que l'élève a choisi sur
son écran, puis le décor du moment. La différence qui porte tout : « je n'ai
rien choisi » n'est plus « j'ai choisi sans décor » — sinon le réglage du
professeur restait invisible pour tout élève n'ayant jamais touché aux boutons,
c'est-à-dire presque tous. MESURÉ de bout en bout : le professeur pose
« Noël », et la carte d'un élève qui n'a rien imposé ni rien choisi sort en
`decor--noel` avec ses six ornements.

**Ce qui a été fait pour les exercices de troisième** :

- **Un module d'arithmétique nommé** (`js/core/arithmetique.js`). `pgcd` était
  écrit SEPT fois dans le dépôt — ce qui ne coûtait rien tant qu'il n'était
  qu'un outil pour simplifier une fraction au passage. Il devient le SUJET :
  il a donc un endroit, pur, éprouvé pour lui-même, et `core/pizza.js`
  réexporte d'ici plutôt que d'en garder une copie.
- **Dix marches, trois temps.** A : reconnaître un premier, décomposer, relire
  une décomposition. B : PGCD, PPCM, « premiers entre eux ? », fraction
  irréductible. C : les trois petits problèmes.
- **Et le temps C MÉLANGE les deux notions, exprès.** C'est la décision qui
  commande tout le fichier : calculer PGCD(84 ; 120) est une technique qui
  s'automatise ; savoir que « le plus grand nombre de bouquets identiques »
  appelle le PGCD et que « dans combien de minutes repartiront-ils ensemble »
  appelle le PPCM est une AUTRE compétence, et c'est celle qui manque au
  contrôle. Ranger les problèmes de PGCD ensemble puis ceux de PPCM ensemble
  apprendrait à lire le titre du paragraphe, pas l'énoncé.
- **Deux compétences au bilan**, et non une. Un élève qui calcule très bien les
  deux et se trompe de notion a zéro : son bilan doit le DIRE, sinon le
  professeur relit « n'a pas acquis le PGCD » pour quelqu'un qui le calcule
  parfaitement.
- **Les couples sont écrits, pas tirés.** Deux nombres au hasard sont premiers
  entre eux six fois sur dix : PGCD égal à 1, PPCM égal au produit, et le
  problème des bouquets devient « un bouquet par fleur ».

**Cinq défauts trouvés en REGARDANT — la feuille imprimée et l'écran** :

1. « en utilisant **toutes ses** stylos », « des trousses **TOUS**
   IDENTIQUES », « des carreaux **toutes posées** […] sans en couper
   **aucune** ». Chaque nom porte son genre maintenant.
2. « 110 = 2 × 5 × 11 **·** 132 = 2² × 3 × 11 » — sur une feuille de
   mathématiques, le point médian est un signe de MULTIPLICATION.
3. « … = 2⁴ × 3 **Quel est le PGCD** » — l'énoncé collait à la question, faute
   d'un point final. Invisible à l'écran, où ils sont dans deux blocs.
4. Des briques de **91 cm sur 143 cm**, et un car qui part **toutes les 132
   minutes**. Le calcul est juste, l'objet n'existe pas, et l'élève décroche.
5. **Le plus grave, et le plus silencieux** : une réponse à deux nombres ne
   fabrique PAS deux cases. Le pavé compte les trous que l'ÉNONCÉ déclare —
   sans eux, l'élève n'avait qu'un champ et aurait dû y taper « 3|4 ». Rien ne
   plantait, rien ne prévenait : la question était simplement impossible. Les
   exposants et la fraction se remplissent maintenant EN PLACE.

Et deux gardes du dépôt ont rattrapé deux autres fautes avant moi : un exercice
daté du lendemain, et une fraction écrite « 96/144 » sur le papier — où elle
doit s'empiler, numérateur sur dénominateur.

## 15. « bien trop difficile », et la progression de sixième — 20 octobre

**Deux messages, dans cet ordre.** Le premier donne sa progression de sixième
— dix-huit blocs, dans l'ordre de l'année — et demande explicitement :
« Ne fais rien mais que devrait-on faire ? ». Le second, pendant que je
regardais le catalogue :

> « le décomposer pgcd et ppcm est bien trop difficile ! »

### Ce que la mesure dit — les dix marches, relues une par une

Les questions ont été ENGENDRÉES et LUES, pas devinées. Verdict :
**l'exercice n'a pas de petit bain.** Chaque marche est au niveau d'un exercice
de fin de chapitre, et la première est la plus dure de toutes.

| Marche | Ce qu'elle demande vraiment |
| --- | --- |
| `premier` | « **91** est-il premier ? » — LE piège du chapitre (7 × 13), en première question. Puis 101, qui demande d'essayer 2, 3, 5, 7 et de savoir qu'on s'arrête à 10. |
| `decomposer` | « Complète la décomposition de **198** » — et les premiers 2, 3, 11 sont DÉJÀ dans l'écriture à remplir. Il ne reste que les exposants, c'est-à-dire la moitié facile ; le vrai travail, trouver QUELS premiers interviennent, n'est demandé nulle part. (J'avais d'abord écrit ici que l'énoncé portait un squelette `2ᵃ × 3ᵇ × 11ᶜ` : c'était mon brouillon, pas le fichier livré — les lettres en avaient déjà été retirées.) |
| `recomposer` | 2 × 3 × 5 × 7 = 210, de tête, sans brouillon. |
| `pgcd` · `ppcm` | PPCM(91 ; 143) = **1001** : trois facteurs premiers à multiplier de tête. PPCM(63 ; 84) = 252. Les décompositions sont données — c'est bien —, mais le produit final reste lourd. |
| `entre-eux` | 132 et 198. |
| `irreductible` | 63/84. |
| `paquets` · `ensemble` · `carre` | 78 et 117 (PGCD 39 : il faut voir 39 = 3 × 13). Et trois difficultés empilées : lire, CHOISIR la notion, calculer. |

**Il manque tout ce qui est en dessous de la méthode.** Pas une marche ne
demande « 12 est-il divisible par 3 ? », « cite un diviseur de 20 », « 2 × 2 × 3
= ? ». Une progression qui commence par la fin n'est pas une progression —
et c'est exactement ce que Rémy a vu en une phrase.

### Ce qu'il faudrait faire (à arbitrer avec lui)

1. **Un temps 0, de quatre marches**, où la réponse s'atteint SANS méthode :
   divisibilité par 2, 5, 10 ; « cite un diviseur de 20 » ; les diviseurs d'un
   petit nombre ; « 7 est-il premier ? » sous 30.
2. **Décomposer en DEUX gestes**, pas un : « par quel premier peut-on commencer
   à diviser 84 ? », puis « 84 ÷ 2 = ? ». L'escalier, marche par marche. La
   décomposition entière seulement sur 12, 18, 20, 24, 36.
3. **Enlever les lettres `ᵃ ᵇ ᶜ`** : « Complète : 198 = 2^□ × 3^□ × 11^□ »,
   les trous déjà en place, sans « donne a, b, c ».
4. **PGCD et PPCM d'abord sur de petits couples** — (8 ; 12), (6 ; 9),
   (10 ; 15) — qu'on trouve en LISTANT, avant toute décomposition. Le sens
   avant la technique.
5. **Lire la règle avant de l'appliquer** : « Dans 2²×3 et 2×3², quels facteurs
   sont communs ? » avant de demander le produit.
6. **Les problèmes du temps C sur de petits nombres** : la notion EST la
   difficulté, l'arithmétique n'a pas à s'y ajouter.

Et une question qui reste la sienne : faut-il garder les marches dures **après**
les faciles dans le même exercice, ou les sortir dans un second exercice
« pour aller plus loin » ?

### La progression de sixième — gardée telle quelle

Dix-huit blocs, dans son ordre. Elle n'est PAS une demande d'exercices : il
demande ce qu'on devrait faire. Elle est relue bloc par bloc contre le
catalogue (158 exercices tagués sixième) dans la réponse qui suit ce message ;
ce qui en sortira de décidé reviendra ici.

### Ses deux réponses — 20 octobre, dans la minute

> « oui pour le 1 »

Le petit bain du PGCD/PPCM est validé : les six gestes du §15 sont à faire.
La question qui restait — garder les marches dures après les faciles, ou les
sortir ailleurs — est tranchée par le silence et par la mécanique du dépôt :
**un seul exercice, dix-sept marches en trois temps**. `decoupeMarches` partage
les questions DANS L'ORDRE de la progression, et `partageEgal` donne une
question chacune aux premières quand il y en a moins que de marches : un
parcours de dix questions sur dix-sept marches joue donc les dix premières,
c'est-à-dire le petit bain. Le professeur qui veut le haut de l'escalier coche
le temps C, d'un geste. Deux exercices auraient demandé deux entrées au
catalogue pour la même progression, coupée en deux au milieu.

> « fais le bloc 1,11,18,10,5,3,8, »

Sept blocs de sa progression de sixième, et **dans son ordre** — qui n'est pas
celui de l'année : c'est un ordre de priorité, et on le suit.

| Bloc | Ce qu'il faut faire |
| --- | --- |
| **1** | Les milliards. « Dictée de Grands Nombres » plafonne à 9 999 999 ; son premier chapitre va aux centaines de milliards. Deux paliers, et vérifier le même plafond sur « Chasse au Chiffre » et « Décomposer, Recomposer ». |
| **11** | Les angles. « La Valeur Manquante » (somme des angles d'un triangle) et « Le Nom des Angles » (adjacents, supplémentaires) existent et sont tagués 5ème/4ème : **un tag à ouvrir**, pas un exercice à écrire. Manquent la bissectrice et les angles opposés par le sommet. |
| **18** | Multiplier une fraction par un nombre : « Multiplier des Fractions » multiplie DEUX fractions. Le cas de sixième est un réglage. |
| **10** | Placer une fraction sur une droite graduée : « La Loupe sur la Droite » ne place que des décimaux. Un réglage. |
| **5** | Les conversions d'aires et de volumes. Il l'avait repéré lui-même : « ← À voir 1 m = 100 cm, 1 m² = 100 dm² ». Le tableau ne connaît que l'échelon DIX. |
| **3** | Inégalité large ou stricte : ⩽ ou <, et encadrer. Rien n'existe. |
| **8** | Critères de divisibilité (2-5-10), division euclidienne (quotient ET reste), calcul de durées. Rien n'existe. |

**Et le bloc 8 recoupe le petit bain du PGCD.** Les quatre marches d'entrée
écrites pour la troisième — divisibilité par 2, 5, 10 ; « lequel divise 24 ? » ;
la liste des diviseurs ; « 13 est-il premier ? » — sont EXACTEMENT du programme
de sixième. Elles seront donc écrites une fois et servies deux fois.

### Ce qui a été fait pour le petit bain

**Dix-sept marches au lieu de sept, en quatre temps.**

| Temps | Marches | Ce qu'on y répond |
| --- | --- | --- |
| **A — pour commencer** | divisible · lequel divise · la liste des diviseurs · premier sous trente | par les TABLES, sans aucune méthode |
| **B — décomposer** | par quel premier · la première division · décomposer un petit nombre · premier (91, 101…) · décomposer · lire une décomposition | l'escalier, marche par marche avant d'être demandé en entier |
| **C — PGCD et PPCM** | le PGCD en listant · le PPCM en listant · quel exposant · PGCD · PPCM · premiers entre eux · fraction irréductible | le SENS d'abord (les deux listes sont écrites), la règle ensuite |
| **D — les problèmes** | lequel des deux ? · paquets · rythmes · carré | la notion, sur de petits nombres |

**Et c'est la mécanique du dépôt qui fait le reste.** `decoupeMarches` partage
les questions DANS L'ORDRE de la progression, et `partageEgal` en donne une
chacune aux PREMIÈRES quand il y en a moins que de marches. MESURÉ : un
parcours de dix questions joue les dix premières marches, dans l'ordre, et ne
sort pas des temps A et B. Rien à régler ; et le professeur qui veut le haut de
l'escalier coche le temps C d'un geste.

**Trois défauts trouvés en REGARDANT, et aucun ne se lisait dans le code :**

1. **« Lequel de ces nombres divise 50 ? » — et aucun nombre sur la feuille.**
   Les quatre propositions sont des BOUTONS, et une feuille imprimée n'a pas de
   boutons. La question n'était pas difficile, elle était sans réponse possible.
   Vu sur le PDF, invisible à l'écran.
2. **Une feuille de vingt questions ne visitait que les DIX PREMIÈRES marches.**
   `tirerQuestions` n'annonçait pas sa longueur au générateur : celui-ci
   retombait sur son compte d'avant les réglages — deux par marche — et la
   feuille était pleine avant d'arriver au PGCD. **Le titre promettait ce que la
   feuille ne contenait pas**, et cela valait pour les treize exercices à
   progression, pas seulement celui-ci.
3. **Les problèmes n'étaient pas mélangés** — six « paquets » à la file, puis
   sept « rythmes », puis sept « carrés ». L'instruction du catalogue promettait
   pourtant « ils sont MÉLANGÉS exprès ». Après deux énoncés de paquets, le
   troisième se reconnaît sans être lu : c'est exactement ce que l'exercice
   existe pour empêcher. Une marche « lequel des deux ? » tire désormais au sort
   parmi les trois, et c'est elle que l'exercice coche par défaut ; les trois
   restent cochables à part pour qui veut en faire travailler une seule.

Et un quatrième, de ma main, attrapé par une épreuve : écrit
`ETAPES.find(e => e.id === choisir([…], rng))`, **le tirage se refait à chaque
élément parcouru**. La comparaison portait sur un nom différent à chaque tour et
ne tombait presque jamais juste.

### « les fractions en colonne » et le texte trop petit — 20 octobre

> « ecris toujours les fractions en colonne, attention aux textex pour le pgdc
> qui est petit au vue de l'espace »

**Deux remarques, et la première est une règle générale** — « TOUJOURS », pas
« dans cet exercice ». Sur le papier elle était déjà tenue : le drapeau
`fractions: true` dit au rendu d'empiler, et la feuille écrit bien 24 sur 36,
trait au milieu. **À l'écran, non** : l'énoncé de la marche « fraction
irréductible » affiche « Rends la fraction 91/143 irréductible. » — barre
oblique —, pendant que la réponse juste en dessous, elle, s'empile. Le même
écran enseigne donc les deux écritures à la fois, et celle qu'on lit en premier
est la mauvaise.

**La seconde est une mesure à faire, pas une supposition.** Sur la photo de
l'écran prise pendant le travail, la question occupe une bande mince au milieu
d'un grand vide, et l'énoncé — « 96 = 2⁵ × 3 et 144 = 2⁴ × 3². » — est
nettement plus petit que la question qui le suit. Il reste de la place partout
autour. À vérifier sur les pixels, et à corriger là où le texte peut grandir
sans que la plus longue question déborde.

**Ce qui a été fait pour les deux remarques.**

**Les fractions en colonne, partout.** Mesuré sur les 238 exercices du
catalogue, **marche par marche** — et c'est ce détail qui fait la différence
entre une mesure et une illusion : douze questions tirées d'un exercice à
dix-sept marches ne montrent que les douze premières, et la fraction était à la
dix-septième. La première mesure rendait « un seul exercice coupable », et elle
avait tort. **Deux** l'étaient : « Poser un Produit de Fractions », dont
l'énoncé n'avait aucun `html` et retombait donc sur le texte nu — « 2/3 × 6/5 =
? » —, et la marche « fraction irréductible ». Les deux sont corrigés, et une
épreuve du catalogue garde désormais la règle pour tout le monde, à côté de
celle qui garde déjà la feuille imprimée. Zéro sur 238.

**Le texte trop petit — et le défaut n'était pas dans le PGCD.** Mesuré sur les
pixels : un problème était réduit **deux fois**. Une première par sa classe de
longueur (`ui/enonce.js` compte les caractères ; un problème dépasse toujours
le palier, donc `game-question--tres-long`, plafonnée à 1,4 rem). Une seconde
par les rapports de `.ap-situation` et `.ap-question`, qui reprenaient la
moitié par-dessus. Sur un écran de 1280 × 900 : **énoncé 15 px, question
19 px**, dans une colonne de 560 px dont 800 px de haut restaient vides.

La classe de longueur a déjà fait le travail ; reprendre encore la moitié,
c'est punir deux fois la même phrase. Les rapports passent à `.72em` et
`.95em` : **énoncé 22 px, question 28 px**. Et `.pp-reponse`, qui était à
`1.5rem` en dur, suit maintenant la question — l'écriture à trous était devenue
plus petite que l'énoncé juste au-dessus.

Vérifié au téléphone (390 × 844), sur le plus long problème de chaque famille :
bloc de 378 px de large dans 390, 520 px au-dessus de la ligne de flottaison,
aucun défilement latéral. « Histoires d'Argent » en profite autant que le PGCD :
les deux familles d'exercices à problème étaient logées à la même enseigne.

## 16. La progression de quatrième — 20 octobre

> « et voici mon programme de 4ème : […] »

Dix-sept blocs, relus un par un contre les **81 exercices tagués quatrième**
(sur 238). Comme pour la sixième, rien n'est codé : c'est une lecture.

**Ce qui est déjà servi, et bien.** Les priorités et les relatifs (sept
exercices de priorités, neuf de relatifs) ; les puissances, écriture
scientifique et préfixes compris, cinq exercices ; le développement simple et
double avec sa version pas à pas ; Thalès et sa rédaction ; les fonctions
(image, antécédent, programme, tableau) ; les quatre transformations —
**la rotation y est vraiment**, en quart de tour, dans « Tracer l'Image d'une
Figure » et « La Mosaïque des Transformations ».

**Et un bloc qui n'est pas un trou, contrairement à ce que la liste suggère.**
Le bloc 6, « additions et soustractions de fractions » : « Poser une Addition
de Fractions » porte déjà un réglage « L'opération » — additions, soustractions
ou les deux — et il monte des dénominateurs multiples jusqu'au PPCM. C'est lui
qui dit « d'abord des dénominateurs multiples puis après trouver le PPCM », mot
pour mot ce que Rémy avait demandé. Il n'y a qu'à le régler.

**Les trous réels :**

| Bloc | Ce qui manque |
| --- | --- |
| **5** | Le **cercle circonscrit au triangle rectangle**. Rien. |
| **7** | La **réciproque de Pythagore**. Les six niveaux de l'exercice vont de « montrer l'hypoténuse » à « rédiger en entier », et **tous sont du calcul** : « ce triangle est-il rectangle ? » n'y est pas. C'est un chapitre entier. |
| **9** | **Longitude et latitude** : rien. Les patrons et le dénombrement sur un solide existent mais s'arrêtent à la cinquième — un tag à ouvrir pour le rappel. |
| **10** | **Diviser par une fraction** : n'existe qu'en seconde. |
| **11** | La proportionnalité **autrement que par un tableau** : ni graphique, ni « est-ce proportionnel ? ». |
| **12** | Le **tracé** d'une fonction dans un repère. Et « Placer un Point » / « Lire des Coordonnées » s'arrêtent à la cinquième. |
| **13** | **Cône et pyramide** : ni la nature, ni les patrons, ni les volumes. Rien sur les volumes tout court. |
| **15** | **Tester** si un nombre est solution, et les **programmes de calcul type brevet**. « La Balance des Équations » résout, elle ne teste pas. |
| **17** | **Statistiques** — moyenne, médiane, étendue, fréquence. Rien du tout. |
| **18** | **Probabilités**. Rien du tout. |

**Et quatre trous se recoupent avec ceux de la sixième** — c'est l'information
la plus utile de cette lecture, parce qu'elle dit quoi écrire UNE fois pour
servir DEUX niveaux :

- le **cercle circonscrit** (sixième bloc 16, quatrième bloc 5) ;
- les **volumes et les solides** (le pavé en sixième, le cône et la pyramide en
  quatrième) ;
- la **proportionnalité sans tableau** — la flèche, le passage par l'unité, le
  graphique (sixième bloc 15, quatrième bloc 11) ;
- le **repérage**, qui s'arrête à la cinquième et dont la quatrième a besoin
  pour tracer une fonction.

Les deux plus gros morceaux sont les **statistiques** et les **probabilités** :
deux chapitres sans une seule ligne dans le catalogue.

### Son ordre de travail — 20 octobre

> « bloc 17-18-10-12-7-15 »

**Ce sont les blocs de QUATRIÈME**, et non de sixième : les six numéros sont un
sous-ensemble exact de la table des trous que je venais de lui donner, et ils
s'ouvrent sur 17 et 18 — les deux que j'avais nommés « les plus gros ». La
sixième attendra donc son tour ; son ordre à elle (1, 11, 18, 10, 5, 3, 8)
reste noté au §15.

| Dans l'ordre | Ce qu'il faut écrire |
| --- | --- |
| **17** | **Statistiques** — moyenne, médiane, étendue, fréquence, sur des listes. Rien n'existe. |
| **18** | **Probabilités**. Rien n'existe. |
| **10** | **Diviser par une fraction** : n'existe qu'en seconde. |
| **12** | Le **tracé** d'une fonction dans un repère — l'image et l'antécédent sont déjà là. |
| **7** | La **réciproque de Pythagore** : « ce triangle est-il rectangle ? ». |
| **15** | **Tester** si un nombre est solution, et les **programmes de calcul** type brevet. |

Livré par lots : 17 et 18 ensemble (même domaine, et ce sont les deux
chapitres entiers), puis 10 et 12, puis 7 et 15.

### Ce qui a été fait pour les blocs 17 et 18

**Deux chapitres entiers, et un module de noyau pour les porter.**
`js/core/statistiques.js` — moyenne, médiane, étendue, effectif, fréquence,
tableau d'effectifs — pur, éprouvé sous Node, et réutilisable : le tableur sait
déjà écrire `=MOYENNE(A1:A4)`, et la fiche voudra les mêmes nombres.

**Les statistiques : neuf marches, dont TROIS médianes.** Ce n'est pas un
excès. Les trois autres notions se CALCULENT ; la médiane se CHERCHE, et on la
cherche mal de deux façons — en oubliant de ranger la série (la médiane de
7 ; 2 ; 9 vaut 7, pas 2), et quand la série est paire (deux valeurs au milieu,
médiane entre les deux, absente de la série). Une marche par piège, pour que le
bilan nomme celui qui coince.

**Les probabilités : sept marches, et une décision qui commande tout le
fichier.** La probabilité d'obtenir un nombre pair avec un dé vaut 3/6, et vaut
aussi 1/2. Les deux sont justes, un professeur accepte les deux, et un logiciel
doit en choisir UN — quel que soit son choix, la moitié des élèves qui ont
raison seraient comptés faux. **On fabrique donc les situations pour que la
fraction soit DÉJÀ irréductible.** Le prix est assumé et écrit : l'élève ne
rencontre pas ici le moment où l'on simplifie une probabilité ; ce moment
appartient au chapitre des fractions, et il y a ses exercices.

**Quatre séries de défauts, tous trouvés en LISANT la sortie ou en REGARDANT
le PDF :**

1. **Les accords et les élisions.** « Combien de élèves », « 10 zones TOUS DE
   MÊME TAILLE », « c'est tirer l'boule jaune », « Élèves : ils sont 5 » devant
   des joueuses.
2. **Une note de 26 sur 20.** La série se construit à partir de sa moyenne — on
   part de la réponse pour qu'elle tombe juste — et le DERNIER écart rattrapait
   toute la somme : six écarts dans [−4 ; 4] peuvent faire −14. Tous les
   calculs étaient justes, et la série était impossible. La somme courante est
   maintenant bornée à chaque tirage, ce qui tient toutes les valeurs dans
   l'écart demandé, la dernière comprise. **Attrapé par une épreuve écrite pour
   autre chose.**
3. **« Laquelle de ces valeurs ne peut PAS être une probabilité ? » — et aucune
   valeur sur la feuille**, trois fois sur la même page. Exactement le défaut
   de « Lequel de ces nombres divise 50 ? », deux heures plus tôt.
4. **« … 171 ; 159 ; 165 Quelle est l'étendue ? »** — la série collée à la
   question. Exactement le défaut de « … = 2⁴ × 3 Quel est le PGCD », le matin.

Les deux derniers se répétaient : ils ont donc **deux gardes du catalogue**, qui
valent pour les 240 exercices. Et comme aucune garde ne fermera le prochain
défaut de papier qu'on n'a pas encore rencontré, `tools/nouvelExercice.mjs`
rappelle désormais, à l'endroit et au moment où l'on ajoute un exercice, le
seul geste qui le fermerait : imprimer la fiche et la regarder.

### Les quatre critères — 20 octobre

> « Oui fais tout il faut que ce soit simple beau progressif et qu on puisse
> imprimer »

Quatre mots, et ce sont des conditions de recette, pas des souhaits. Ils valent
pour les quatre blocs qui restent — 10, 12, 7, 15 — et pour ce qui viendra
après.

- **SIMPLE** : une question pose UNE chose. Si deux difficultés arrivent
  ensemble, elles font deux marches.
- **BEAU** : l'énoncé respire, la fraction s'empile, les accords tiennent. Le
  texte est à la taille de la place disponible — c'est la remarque de ce matin,
  et elle reste vraie pour tout ce qu'on ajoute.
- **PROGRESSIF** : un petit bain, et il est EN TÊTE. C'est la leçon du PGCD :
  « bien trop difficile » venait d'une progression qui commençait par la fin.
  Un parcours court doit jouer les marches faciles sans qu'on règle rien.
- **QU'ON PUISSE IMPRIMER** : il le dit juste après que je lui ai signalé
  quatre défauts de papier dans la même journée. **Ce n'est donc pas une
  option : une question qui ne se répond pas sur la feuille est une question
  cassée.** Les deux gardes du catalogue le tiennent pour les cas connus ; pour
  les autres, on imprime et on REGARDE, à chaque exercice neuf.

### Ce qui a été fait pour les blocs 10 et 7

**Diviser par une fraction** (`frac-division`, code dicté `FD`) — sept marches,
et **les trois premières ne divisent pas une seule fois**. Diviser demande deux
gestes, retourner puis multiplier, et l'élève qui se trompe rate presque
toujours le premier : il retourne la mauvaise fraction, ou les deux. Le temps A
ne fait donc que retourner. « L'inverse d'un entier » y a sa marche : on sait
retourner 3/5 et l'on bloque devant 4, faute de voir la fraction — il faut
d'abord lire 4 comme 4/1, et c'est une idée, pas une technique.

**La réciproque de Pythagore** (`geo-pythagore-reciproque`, code dicté `VS`) —
six marches, et **la première ne calcule rien**. Les six niveaux de l'exercice
voisin sont tous du calcul : « ce triangle est-il rectangle ? » n'y était nulle
part. La marche d'ouverture repère le PLUS LONG côté, sans rien calculer, parce
que c'est là que tout se joue — celui qui prend les côtés dans l'ordre de
l'énoncé compare n'importe quoi et conclut faux sans qu'aucun de ses calculs
soit faux.

**Six défauts trouvés en lisant la sortie ou en regardant le PDF :**

1. « vérifier que **une** dalle », « Une jardinière […] **Il** mesure »,
   « Cette dalle est-**il** bien rectangulaire ? » — deux genres dans la même
   phrase, celui de la personne et celui de l'objet, et je les avais confondus.
2. « la longueur : **80** cm, la largeur : **150** cm » — les triplets sont
   écrits dans l'ordre croissant, et rien ne disait que le premier fût la
   longueur.
3. Un **point médian** entre deux carrés, qui sur un écran de mathématiques se
   lit comme une multiplication. Troisième fois dans la journée.
4. « 6 ÷ 3/4 = 8 **parts** » sous un énoncé qui parlait de **sachets**.
5. **L'énoncé écrit DEUX FOIS sur la feuille.** La feuille compose son texte
   comme « énoncé + question » ; un générateur qui écrit un champ `papier`
   contenant déjà l'énoncé se le voit ajouter une seconde fois. Invisible à
   l'écran, qui lit les deux champs séparément.
6. « des bouteilles de **2/3** de litre » — une fraction à la barre oblique
   dans un énoncé, donc contre la règle de Rémy. **Attrapée par la garde du
   catalogue écrite ce matin**, et non par moi.

Le cinquième se reproduira, parce qu'il est dans la forme même des générateurs.
Il a donc sa garde : « un énoncé de papier ne se répète pas ». Trois gardes du
catalogue en tout, maintenant, pour les trois façons dont une feuille peut
mentir.

### « les deux » — l'écran place, et la feuille trace — 20 octobre

> « oui fais le reste, les deux pour ta question »

La question portait sur le bloc 12 et sur la LIGNE ROUGE : l'écran a-t-il le
droit de faire PLACER un point dans un repère, ou le tracé doit-il rester sur
la feuille ? Sa réponse est **les deux**, et elle se tient :

- **à l'écran**, l'élève lit une courbe et place un point. Ce n'est pas de la
  construction géométrique — il n'y a ni règle ni compas, et « Placer un
  Point » fait déjà ce geste depuis la sixième ;
- **sur la feuille**, le repère est imprimé avec son quadrillage, et l'élève
  trace à la main. **C'est là que le geste reste entier**, et c'est pour cela
  que la feuille n'est pas une consolation : elle est l'autre moitié.

« Le reste » veut dire : les blocs 15 et 12 de quatrième, PUIS la progression
de sixième — 1, 11, 18, 10, 5, 3, 8 — qui attend depuis ce matin.

### Ce que « les deux » a donné — 20 octobre

Deux exercices là où j'en attendais un, et ils ne se recouvrent pas :

- **à l'écran**, « Tracer une Fonction » pose SIX marches et un seul geste —
  cliquer un nœud du repère. Ce qui monte est le chemin : on calcule une image,
  puis on LIT ce que l'écriture montre sur le dessin (le nombre tout seul est
  l'endroit où la droite coupe l'axe vertical ; le nombre devant le x est un
  PAS), puis on REMONTE de l'ordonnée vers l'abscisse ;
- **sur la feuille**, le repère est imprimé avec son quadrillage, le tableau de
  valeurs est vide, et l'élève TIRE LA DROITE À LA RÈGLE. Le logiciel n'en
  trace aucune.

### Ce que la sixième a montré, en l'ouvrant — 20 octobre

La table des trous du §15 annonçait, pour les blocs 11, 18 et 10, « un tag à
ouvrir » et « un réglage ». **Deux de ces trois estimations étaient fausses**,
et il a fallu lire le code pour s'en apercevoir :

- **bloc 11, les angles — l'estimation tenait**, mais pas pour la raison
  écrite. Les deux exercices tirent SIX relations, mesuré sur quarante
  tirages, et deux d'entre elles — correspondants, alternes-internes —
  demandent deux parallèles et une sécante, qui arrivent en cinquième. Le tag
  seul aurait servi de la cinquième à des sixièmes. Ce qui sauve, c'est que le
  réglage « Les relations travaillées » existe depuis le premier jour : on
  ouvre le tag ET l'instruction dit lesquelles décocher. Et « les angles
  opposés par le sommet » ne manquaient pas — ils sont là depuis le début ;
  c'est ma lecture d'hier qui était fausse.
- **bloc 18, la fraction par un entier — ce n'était PAS un réglage.** Les
  leurres, les indices et le corrigé supposent tous deux fractions :
  « multiplier en croix » n'a aucun sens face à un entier, tandis que
  « multiplier aussi le dénominateur » est L'erreur du chapitre et n'existe
  pas entre deux fractions. Le cas de sixième a donc son chemin à lui.
- **bloc 10, la fraction sur une droite graduée — ce n'est pas un réglage non
  plus.** L'axe écrit ses graduations en décimaux ; les écrire en fractions
  demande de les EMPILER, à l'écran comme sur la feuille imprimée. C'est un lot
  à lui seul, et il reste à faire.

Et **le repérage va désormais jusqu'à la quatrième** — « Placer un Point »,
« Lire des Coordonnées » et « Coordonnées Négatives » s'arrêtaient à la
cinquième. Ce n'est pas un rappel : on ne trace pas une fonction dans un repère
qu'on ne sait pas lire.

**Un défaut trouvé par ricochet, et il touchait trois exercices déjà en ligne.**
À l'écran : « On donne f(x) = 2x − 2. On part du point (0 ; -2)… » Deux signes
moins différents dans la même phrase — le vrai, et le trait d'union. En
mesurant le dépôt entier : QUATRE exercices sur 244, dont « Réduire une
expression » et les deux « Calculer avec des puissances ». Les trois anciens
avaient la même cause : le fichier possédait DÉJÀ sa fonction d'écriture,
employée pour la démonstration et oubliée dans l'explication juste à côté. La
règle vit maintenant dans `js/core/signeMoins.js`, et une garde du catalogue
la tient pour tout le dépôt.

## 17. Sa revue du catalogue — v1060, le 21 octobre

> « @revue-2026-10-21.md » — six remarques, deux images.

**C'EST LE PREMIER RETOUR TERRAIN SUR CE QUE J'AI ÉCRIT HIER.** Cinq des six
exercices commentés datent du 20 octobre ; il les a ouverts, joués, et dit ce
qui n'allait pas. Chaque remarque est recopiée telle quelle avant d'être
travaillée.

### 17.1 — « Décomposer, PGCD et PPCM » : trop dur, et la potence

> « Quel est le plus petit nombre premier qui divise 91 ? <- c'est pas facile,
> Quel est le plus petit nombre premier qui divise 198 ? idem.
> Complète la décomposition de 24 en facteurs premiers
> Il faudrait plutôt le faire en colonne »

**ET IL JOINT LA PHOTO DE SON CAHIER** : la potence, telle qu'on l'écrit au
tableau — le nombre à gauche, le diviseur à droite d'un trait vertical, et l'on
descend.

```
120 | 2
 60 | 2
 30 | 2
 15 |
```

C'est la DEUXIÈME fois qu'il demande la même chose sous une autre forme : hier
c'était « bien trop difficile » pour tout le chapitre, aujourd'hui c'est le
geste d'écriture lui-même. La décomposition ne se « complète » pas dans un
trou au milieu d'une ligne : elle SE POSE, et la colonne est ce qui fait voir
qu'on divise encore et encore par le même nombre tant qu'on peut.

Et 91 (= 7 × 13) comme 198 (= 2 × 9 × 11) demandent de chercher au-delà des
tables : 91 n'est divisible ni par 2, ni par 3, ni par 5, et le 7 ne se voit
pas. Ce n'est pas la marche d'entrée qu'on croyait.

### 17.2 — « Tester, Programmes et Équations » : cinq demandes

> « On considère l'équation 4x + 3 = 11. Le nombre 3 est-il solution ?
> Ce serait bien que l'élève calcule à gauche et à droite avec le membre de
> gauche et le membre de droite. »

> « Programme de calcul : « Choisis un nombre. Multiplie-le par 4. Ajoute 8. »
> Écris le programme de calcul ligne à ligne. »

> « Parmi 4x + 5 ; 4(x + 5) ; 4x − 5 et 4(x − 5), quelle expression traduit ce
> programme ? Pour la question comme c'est un qcm, ne mets pas les propositions
> dans la question. Je te joins un screenshot, je trouve que niveau design de
> texte, c'est pas terrible. »

**LA CAPTURE MONTRE EXACTEMENT LE DÉFAUT** : les quatre expressions sont
écrites DEUX FOIS sur le même écran — dans la question, en bleu, sur deux
lignes ; et dans les quatre boutons, à droite. Le texte de la question prend
alors toute la place et l'œil ne sait plus où lire.

C'est moi qui les avais mises dans la question, et pour une raison qui était
bonne : une feuille imprimée n'a pas de boutons, donc les propositions doivent
être écrites. Mais j'ai écrit UN SEUL texte pour les deux supports. **L'écran
et la feuille ne demandent pas la même phrase.**

> « Résous l'équation 2x + 1 = 9.
> Tu peux mettre un mode assisté propre et beau où on enlève des x ou des
> valeurs à gauche et à droite. »

> « Un loueur de vélos demande 6 € de frais de dossier, puis 4 € par heure. La
> location a coûté 18 €. Combien d'heures le vélo a-t-il été loué ?
> Présentation de texte à revoir.
> Il faudrait juste pouvoir écrire l'équation qui correspond à un problème. »

Le problème demande la RÉPONSE ; il dit que le travail est d'écrire
l'ÉQUATION. C'est exactement ce que le brevet demande, et ce que l'exercice
escamotait en passant directement au nombre.

### 17.3 — « Tracer une Fonction » : une marche à retirer

> « On donne f(x) = −x + 1. On part du point (0 ; 1), où la droite coupe l'axe
> vertical, et l'on avance de 1 vers la droite. Place le point de la droite où
> l'on arrive. <- incompréhensible. ne le fait pas »

Sans appel, et il a raison : la phrase fait trois lignes pour dire un geste
qui se MONTRE en une seconde au tableau. J'avais écrit la marche parce que le
coefficient directeur est un PAS — l'idée est juste, la question ne l'est pas.

> « On donne f(x) = −3x − 1. Place le point de la droite dont l'ordonnée est 5.
> <- il faut résoudre une équation, c'est dur quand même. »

> « On pourrait faire dessiner la courbe, on on complète un tableau de valeur »

Et **c'est la feuille imprimée qu'il décrit** — celle qui existe déjà, avec son
tableau de valeurs à compléter et sa droite à tracer à la règle. Soit il ne l'a
pas vue, soit il la veut aussi à l'écran. À lui demander.

### 17.4 — « Diviser par une Fraction » : la ligne intermédiaire

> « Il faudrait forcer l'élève quand on fait 3/4 : 5/6 à aller à la ligne et que
> l'on puisse écrire 3/4 * 6/5 »

LE GESTE DU CHAPITRE EST LA TRANSFORMATION, pas le résultat. Un élève qui écrit
directement 18/20 a peut-être retourné la bonne fraction — ou pas, et on ne le
saura jamais. Écrire la ligne « 3/4 × 6/5 » EST la réponse qu'on évalue.

### 17.5 — « La Réciproque de Pythagore » : les trois étapes de la rédaction

> « Je pense que pour prouver qu'un triangle est rectangle ou non, il faut 3
> étapes, je sais que : ABC est un triangle
> Or
> On calcule d'un côté et de l'autre en séparant
> AB^2 = BC^2 + CA^2 (ou pas égal)
> Donc, le triangle est rectangle en ... (ou pas rectangle) »

C'est la rédaction du cahier, et elle a un nom : JE SAIS QUE / OR / DONC. Le
dépôt sait déjà la faire — « Thalès : la Rédaction » et « Le Théorème de
Pythagore » ont leurs amorces. La réciproque n'en avait pas.

**ET « ON CALCULE D'UN CÔTÉ ET DE L'AUTRE EN SÉPARANT »** est la phrase la plus
importante des six : on ne calcule pas « AB² = BC² + CA² », on calcule AB²
D'UN CÔTÉ, BC² + CA² DE L'AUTRE, et l'on COMPARE. Écrire l'égalité avant de
l'avoir vérifiée, c'est supposer ce qu'on démontre.

### 17.6 — « Moyenne, Médiane, Étendue » : le brouillon et la calculatrice

> « Il faut pouvoir encourager le brouillon et autoriser la calculatrice par
> défaut. Pour la médiane, il faut expliquer qu'il faut ranger dans l'ordre
> croissant pour la médiane »

Une moyenne de sept notes ne se fait pas de tête, et la lui faire faire de tête
mesure le calcul mental, pas la statistique. La calculatrice existe dans le
dépôt (`mes-vitesse`, `geo-pythagore`, `mes-disque` l'ont) : il suffit de la
déclarer.

## 18. « les lettres se superposent » — la fiche du milieu, le 21 octobre

> « pour l'impression du milieu d'un segment, les lettres se superposent »

Capture à l'appui, sur une **fiche de parcours** — 600 questions, 517 grilles,
130 pages. Ce ne sont pas les étiquettes des POINTS qui se chevauchent : D, S,
K, Z, C, V, M, R et B sont à leur place sur les deux figures. Ce sont **les
propositions à cocher, sous la figure** :

```
☐ D n'est pas le milieu de        ☐ C est le milieu de [DZ]
[CS]
☐ S n'est pas le milieu de        ☐ V est le milieu de [DS]
[DK]
```

La deuxième ligne de la première proposition tombe SUR la première ligne de la
proposition d'en dessous. Deux textes se recouvrent lettre pour lettre, et
l'élève ne peut plus lire ni l'un ni l'autre.

**CE QUI SE VOIT DÈS LA CAPTURE** : les propositions sont posées à une hauteur
FIXE — rang 0, rang 1 —, et leur texte, lui, prend une ou deux lignes selon sa
longueur. « C est le milieu de [DZ] » tient sur une ligne ; « D n'est pas le
milieu de [CS] » n'y tient pas. La mise en page compte des rangs, le texte
compte des lignes, et les deux ne se parlent pas.

## 19. La barre d'outils du parcours — le 21 octobre

> « le que font les icones est toujours ouvert de base et ce serait cool
> d'avoir la barre fixe et la partie des exercices scroallable »

Capture à l'appui : la barre d'un parcours de **197 exercices**, titre « Tout
sur papier (197 exerc… » tronqué, un pastille « 197 », un chevron, puis seize
boutons — loupe, bulle, fiche, aide, dossier, retour, les trois largeurs
d'aperçu, la toque, la grille, la carte, jouer, envoyer, lien, imprimer.

**DEUX DEMANDES, ET ELLES VONT ENSEMBLE** :

1. Le panneau qui explique **ce que font les icônes** s'ouvre tout seul. Il
   rend service une fois ; ensuite il prend la place et il faut le replier à
   chaque visite.
2. La barre doit **rester** quand on descend dans la liste, et c'est la liste
   des exercices — pas la page entière — qui défile. Sur 197 exercices, la
   barre est à huit écrans de hauteur du bas de la liste : pour imprimer, il
   faut remonter.

## 20. Les cases à cocher d'une fiche remplissable — le 21 octobre

> « quand je clique sur un champ checkbox, les autres se remplissent de
> caractères spéciaux »

Capture à l'appui, sur une fiche **remplissable** d'« Éléments de géométrie » :
les quatre cases des affirmations. Au lieu de quatre carrés vides, on voit
quatre dessins différents — une coche dans un carré à bordure pointillée (celle
qu'il vient de cliquer), une coche dans un carré gris, une **étoile à six
branches**, et un carré rempli de **petits cercles**.

```
☑ N ∉ (RD)        ☑ S ∉ (LR)
✡ A ∈ (RL)        ⁛ D ∈ [RN]
```

**CE QUE CES DESSINS SONT** : les glyphes de ZapfDingbats, la police que les
PDF emploient pour les cases à cocher. Un seul clic les a tous fait paraître à
la fois — donc le clic n'a pas seulement coché UNE case : il a réveillé
l'apparence des quatre.

## 21. La sélection du Tasuko — le 21 octobre

> « pour le tasuko, la selection n'est pas terrible je trouve »

MESURÉ AVANT DE TOUCHER À QUOI QUE CE SOIT (`tools/tmp/sonde-tasuko2.mjs`), et
ce n'est pas une question de goût :

```
au départ          rien de choisi, la consigne s'affiche
après UN clic      rien de choisi, et la consigne a DISPARU
après DEUX clics   rien de choisi
après un GLISSÉ    « 4 + 3 = 7 ✓ », une capsule posée
```

**ON NE PEUT PAS JOUER EN CLIQUANT.** Le clic-clic — appuyer sur une case, puis
sur sa voisine — ne pose jamais rien : la première case se choisit et se
déchoisit dans le même clic. Seul le glissé fonctionne, et c'est celui-là que
Rémy a dû trouver tout seul. « Pas terrible » est un euphémisme de professeur.

**ET LA MARQUE DE LA CASE CHOISIE** est un fond violet à 18 % d'opacité sur du
blanc — quand elle tient, on la voit à peine.

## 22. AtoutMath hors ligne, pour sa sœur institutrice — le 21 octobre

> « ma soeur qui est instit aimerait avoir atout math mais sur des ordinateurs
> en hors ligne, comment on pourrait faire, elle a des tablettes. L'idéal, elle
> fait la séance sur son ordi, elle projette le qr code et les élèves qui ont
> des tablettes sans internet mais qui peuvent prendre en photo pour avoir le
> parcours. On en parle d'abord »

**« ON EN PARLE D'ABORD »** : rien n'est construit. Ce qui suit est mesuré.

MESURÉ (`tools/tmp/sonde-horsligne2.mjs`), réseau coupé pour de vrai avec
`context.setOffline(true)` :

```
service worker   actif, 257 fichiers en cache (atoutmath-v1004)
hors ligne       navigator.onLine = false
on ouvre ?code=  « Séance du jour — Étape 1 sur 2 », la couche de jeu s'ouvre
erreurs de page  0        fenêtres natives  0
```

**LE PARCOURS VOYAGE DANS LE CODE, PAS DANS LE SERVEUR.** C'est la décision de
`shortcodes.js` — « le parcours est sérialisé en JSON compact puis encodé en
base64url » — et c'est elle qui rend tout le reste possible : rien à aller
chercher, donc rien à aller chercher EN LIGNE.

TAILLE DU LIEN (`tools/tmp/mesure-code.mjs`), exercices pris tels quels :

```
 8 exercices   lien  58 caractères
15 exercices   lien  86 caractères
30 exercices   lien 146 caractères
```

Un QR de version 10 suffit pour les trente. Projeté au tableau, il se scanne
de loin.

**CE QUI NE PASSE PAS** : les résultats. L'API est explicitement exclue du
cache (« des données de classe périmées sont pires que pas de données »). Sans
réseau, chaque tablette garde son bilan pour elle.

### 22 bis. « Qqch qui s'installe tout seul », et la caméra

> « Et on peut pas faire qqch qui s installe tout seul sur la tablette. Et
> après elle peut bien scanner avec la caméra ? »

**CE QUI EST DÉJÀ EN PLACE** (vérifié dans le dépôt) : `manifest.webmanifest`
complet — nom, `start_url`, `scope: "./"`, `display: standalone`, trois icônes
qui existent sur le disque — et un service worker actif qui garde 257 fichiers.
L'application est donc **installable** telle quelle.

**CE QUI MANQUE** : aucun `beforeinstallprompt` dans le dépôt, donc **aucun
bouton « Installer »**. Sur Android, le navigateur propose la chose de
lui-même, quand il veut ; sur iPad, c'est « Partager → Sur l'écran d'accueil »,
à la main. `fullscreen.js` écrit déjà cette phrase-là pour le plein écran.

**POUR LA CAMÉRA** : `js/core/qrcode.js` n'exporte que `qrcode` et `qrcodeSVG`
— il FABRIQUE des QR, il n'en LIT pas. Scanner depuis l'application demanderait
un décodeur, c'est-à-dire une dépendance : à peser.

Le `scope: "./"` couvre bien `?code=…`, donc le lien scanné tombe dans
l'application installée (capture de lien sur Android ; sur iPad la caméra ouvre
Safari, et c'est donc dans Safari qu'il faut l'avoir installée).

**FAIT** (v1068), sur son « Oui ». `js/ui/installer.js`, et la capture de
l'offre écrite dans l'en-tête de la page — `beforeinstallprompt` ne se
redemande pas, et les modules se chargent trop tard pour l'attraper.

Le bouton est à DEUX endroits : l'écran vide du parcours — là où tombe une
tablette neuve — et la fenêtre « J'ai un code », le seul écran toujours
atteignable. Il ne paraît que s'il peut servir.

MESURÉ, l'offre du navigateur fabriquée avec la forme exacte qu'il lui donne :

```
au chargement        la capture est en place, rien à proposer, pas de bouton
l'offre arrive       le bouton paraît, « Installer sur cet appareil »
au clic              `prompt()` appelé une fois, l'offre jetée, bouton parti
au doigt (390 px)    44 px de haut, 209 de large, ne déborde pas
la notice d'Apple    ses deux pas, à l'étage 999 999, au premier plan
erreurs de page 0    fenêtres natives 0
```

IL RESTE DEUX CHOSES À LUI DEMANDER : si les tablettes de sa sœur sont pilotées
par un outil d'école (alors un raccourci poussé sur les vingt-cinq règle tout
sans code), et ce que valent pour sa classe les 95 exercices sur 244 qui
portent l'étiquette CM2.

### 22 ter. « Une fenêtre intégrée dans l'appli » — le scanner

> « Mais du coup on ne peut pas ne pas passer par l application du qr code et
> avoir une fenêtre intégré dans l appli ce serait le mieux »

Il a raison, et pour une raison plus forte que le confort : **passer par
l'application caméra, c'est passer par le NAVIGATEUR PAR DÉFAUT**, et rien ne
garantit que ce soit celui où l'application a été mise en cache. L'élève
tombe alors sur une page blanche, hors ligne, sans un mot d'explication. Un
scanner dans l'application supprime la question : l'élève ouvre AtoutMath —
qui est déjà sur son écran d'accueil —, vise le tableau, et c'est fini.

**ET LE QR PEUT ALORS PORTER LE CODE NU**, plus une adresse : aucune
navigation, aucun chargement de page, rien qui puisse échouer hors ligne. En
pratique on garde l'adresse — le même QR sert alors au téléphone de la maison
et à la tablette de la classe —, et c'est `codeDansLeTexte` qui en tire le
code.

**FAIT** (v1067). `js/ui/scannerQr.js`, et `vendor/jsqr/` pour le décodeur.

MESURÉ DE BOUT EN BOUT, caméra remplacée par un fichier montrant un QR
fabriqué par le dépôt lui-même :

```
le bouton paraît              « Scanner le QR code »
la fenêtre s'ouvre            vidéo 640 × 480, viseur, décodeur chargé
le QR est lu, ça s'ouvre      « Séance du jour », couche de jeu
du doigt au parcours          561 ms
à la fermeture                le flux est COUPÉ
un QR étranger                « Ce QR code ne vient pas d'AtoutMath », et la
                              fenêtre RESTE ouverte
erreurs de page 0             fenêtres natives 0
```

### 22 quater. « Chaque tablette est indépendante »

> « Non chaque tablette est indépendante »

Pas de gestionnaire d'école, donc **aucun raccourci à pousser sur les
vingt-cinq**. La préparation se fait tablette par tablette, une fois : ouvrir
l'adresse, appuyer sur « Installer ». Vingt secondes chacune avec du wifi, dix
minutes pour une classe.

CE QUE CELA DÉPLACE : le seul moment où tout peut rater devient cette
préparation-là, et elle est SILENCIEUSE. Une tablette où l'on a ouvert la page
sans rien faire d'autre a l'air prête — et ne l'est pas forcément.

**MESURÉ** (`tools/tmp/sonde-prepa3.mjs` et `sonde-prepa4.mjs`), sur le vrai
chemin — on ouvre la page, on ne fait rien d'autre, on coupe le réseau :

```
cache du service worker   258 fichiers, dont 124 générateurs
de js/games/              DEUX fichiers : engine.js et configUI.js
et il ne grossit pas      même compte à 2, 5, 10, 20, 35 et 60 secondes
hors ligne, un parcours   s'ouvre et se joue, JEU COMPRIS, 0 erreur
```

**LES DEUX LIGNES SE CONTREDISENT, ET C'EST LA DÉCOUVERTE.** `js/games/` pèse
3,4 Mo en 91 fichiers et n'est PAS dans le noyau ; le jeu tourne pourtant hors
ligne. Il ne vient donc pas de notre cache à nous, mais du cache du
NAVIGATEUR — celui que personne ne contrôle, et le premier qu'un système vide
quand la place manque.

D'ailleurs une sonde plus pressée (`sonde-horsligne-vrai.mjs`, coupure au bout
de six secondes) a vu `import('./js/games/tasuko.js')` ÉCHOUER hors ligne. Le
même geste, deux résultats, selon ce que le navigateur avait eu le temps de
ranger.

**CE QUI MARCHE AUJOURD'HUI MARCHE DONC PAR CHANCE**, et la chance se retire
sans prévenir — exactement le genre de panne qu'on ne peut pas déboguer dans
une salle de classe.

**FAIT** (v1069), sur son « Oui » : l'adresse `?preparer`.

MESURÉ sur une tablette remise à NEUF — ni service worker, ni cache — qui
ouvre directement cette adresse :

```
« 126 exercices gardés — 0 puis 407 fichiers en mémoire. »
407 fichiers, dont 91 de js/games/ (il y en avait DEUX)
« Cette tablette est prête à travailler sans internet. »
puis, réseau coupé : le Tasuko tourne. 0 erreur, 0 fenêtre native.
```

**ET LE PIÈGE QU'ELLE A FAIT APPARAÎTRE** : charger les modules ne suffit PAS
à les garder. Un service worker ne voit pas les requêtes faites avant son
activation — au premier passage, toutes. La page affichait fidèlement « 126
exercices chargés, mais rien n'est gardé ». `index.html` connaissait déjà ce
piège et envoie la liste au worker au bout de huit secondes ; la préparation
le fait elle-même, puis ATTEND que le rangement cesse de grossir avant de
rendre son verdict.

### 22 quinquies. Un tuto PDF pour les tablettes

> « Tu me fais un petit tuto pdf pour l installation sur plusieurs tablettes »

Pour sa sœur, qui fera la préparation vingt-cinq fois sans personne à côté
d'elle. Donc : court, imprimable, et **avec le QR code dedans** — une feuille
qu'on pose sur la table se scanne aussi bien qu'un vidéoprojecteur, et elle
n'a pas toujours un vidéoprojecteur quand elle prépare.

Fabriqué par `node tools/tutoTablettes.mjs [adresse]`, pour qu'il se refasse
le jour où l'application change.

### 22 sexies. « Si je mets à jour et que je réinstalle, ça se met bien à jour ? »

> « Si je mets à jour atout math et que je réinstalle ça se met bien à jour »

**Oui pour la mise à jour, NON pour la préparation — et c'est mesuré**, sur le
chemin exact : une tablette préparée, un dépôt, un rechargement.

```
tablette préparée          cache atoutmath-v1009, 581 fichiers, 91 de js/games/
                           verdict « prête à travailler sans internet »

node tools/version.mjs     ?v=1070 → 1071, CACHE v1009 → v1010

elle recharge, à  2 s      v1009, 588 fichiers   (l'ancien worker tient encore)
                 10 s      v1010,  19 fichiers   ← le NOYAU, et RIEN d'autre
                 15 s      v1010, 257 fichiers, 2 de js/games/
                 25 s      v1010, 257 fichiers, 2 de js/games/
                 40 s      v1010, 257 fichiers, 2 de js/games/
```

**LA MISE À JOUR ELLE-MÊME EST PROPRE** : le nouveau worker s'installe, prend
la main, et `activate` efface l'ancien cache en entier. Pas de mélange de
versions, pas de « v49 ». C'est exactement ce que le rituel de version est là
pour garantir, et il le garantit.

**MAIS LA PRÉPARATION EST PERDUE.** 91 modules de jeu avant, DEUX après — et les deux sont `engine.js` et
`configUI.js`, c'est-à-dire PAS UN SEUL JEU (mesuré : sans leurs noms, la
phrase d'après ne serait qu'une déduction). La
tablette n'a plus en mémoire que ce que la page d'accueil vient de recharger —
le rattrapage de huit secondes d'`index.html` remonte de 19 à 257 fichiers,
puis s'arrête, parce qu'il ne range que ce que la page a demandé, et la page
d'accueil ne demande pas les jeux.

**ET ELLE N'EN A PAS L'AIR.** Mesuré deux fois de suite, réseau coupé après la
mise à jour :

- dix secondes après le rechargement : « L'application n'a pas démarré » ;
- quarante secondes après : le Tasuko tourne — **par chance**, depuis le cache
  du navigateur, celui que personne ne contrôle. `tasuko.js` n'est pas dans le
  nôtre : les deux seuls fichiers de `js/games/` qui y restent sont le moteur
  et l'écran de réglages. C'est le piège déjà écrit en
  22 quater, revenu par une autre porte.

**RÉINSTALLER N'Y CHANGE RIEN**, et c'est le point contre-intuitif : l'icône
n'est qu'un raccourci ; le contenu vit dans le cache du service worker, qui
appartient au site et survit à la désinstallation comme à la réinstallation.
Supprimer puis remettre l'icône ne vide rien et ne remplit rien.

**CE QUI REMET EN ÉTAT** : rouvrir `?preparer`. Mesuré — 586 fichiers, 91 de
js/games/, verdict « prête », et le Tasuko tourne réseau coupé.

**CE QU'IL A CHOISI** : « Les deux ». Fait, et mesuré (commit 73983a0) — une
tablette préparée garde ses 582 fichiers et ses 91 jeux dix secondes après le
dépôt, au lieu de 257 et deux.

**ET LE TOUT PREMIER DÉPÔT REPREND DÉJÀ.** J'avais averti le contraire en
livrant le paquet — « les tablettes déjà préparées sont à repasser une fois » —
par déduction, et c'était FAUX. Mesuré sur le montage exact : tablette
préparée par le worker d'AVANT la correction, puis la correction déposée.

```
préparée par l'ancien worker   v1009, 582 fichiers, 91 jeux
la correction est déposée
elle recharge,  à  3 s         v1010,  58 fichiers  (le nouveau s'active)
                  10 s         v1010, 582 fichiers, 91 jeux
                  60 s         v1010, 582 fichiers, 91 jeux
puis réseau coupé              l'application démarre
```

C'est le NOUVEAU worker qui exécute `activate` : il porte donc déjà le code qui
reprend. Vingt-cinq préparations épargnées à sa sœur, pour avoir mesuré ce que
je croyais savoir.

**LES DEUX RÉPARATIONS, TELLES QU'ELLES ÉTAIENT POSÉES :**

1. *Le worker réapprovisionne tout seul.* À `activate`, avant d'effacer
   l'ancien cache, on relit la liste de ses adresses et on garnit le nouveau
   avec. Une tablette préparée reste préparée, sans geste. Coût : 580 requêtes
   à chaque dépôt, sur vingt-cinq tablettes. `garnir` demande déjà avec
   `cache: 'no-cache'`, c'est-à-dire en REVALIDANT : chez un hébergeur Apache,
   les fichiers inchangés répondent 304 et ne descendent pas — seuls ceux que
   le dépôt a modifiés coûtent leurs octets. CE POINT-LÀ N'EST PAS MESURÉ : le
   serveur d'essai de PHP n'envoie pas de `Last-Modified` et répond 200 à un
   `If-Modified-Since` (mesuré, lui), donc ici la revalidation ne se voit pas.
   Au pire, c'est l'application entière, dont `js/` pèse 16 Mo.
2. *La tablette le DIT.* Au chargement, si le cache contient moins de jeux
   qu'une tablette préparée, un bandeau « cette tablette a été préparée avec
   une version précédente — refaire la préparation » avec le bouton. Coût : un
   geste par tablette et par mise à jour, mais rien ne se télécharge sans
   qu'on l'ait voulu.

### 22 septies. « Un apk ou un zip que la tablette pourrait télécharger ? »

> « Ne le fais pas mais est ce que le logiciel serait capable de produire soit
> un apk soit un zip que l tablette pourrait télécharger quand elle est en
> ligne ? »

Puis, la recommandation faite : **« Oui je suis tes recommandations »**.

**L'APK : techniquement possible, mauvaise porte.** Un TWA n'embarque rien (il
ouvre le site dans Chrome) ; un emballage Capacitor embarque bien les fichiers,
mais demande la chaîne Android complète (ici `java` et `gradle` sont là,
`sdkmanager` et `adb` sont absents), une clé de signature à garder des années,
l'adresse de l'API à retravailler, « sources inconnues » à activer sur chacune
des vingt-cinq tablettes — souvent verrouillé sur du matériel d'école — et un
APK à RÉINSTALLER à chaque mise à jour. Et si sa sœur a des iPad, la question
est close.

**LE ZIP DÉCOMPRESSÉ SUR LA TABLETTE : impasse.** Un dossier ouvert en `file://`
ne démarre pas — l'application est faite de modules natifs, que tous les
navigateurs refusent sous ce schéma, et il n'y a pas de service worker.

**LE ZIP QUE LA PAGE AVALE : fait.** `api/horslige.php` fabrique le paquet,
`js/ui/paquetHorsLigne.js` le lit avec `DecompressionStream('deflate-raw')` —
mesuré présent dans le navigateur, donc aucune bibliothèque nouvelle — et pose
chaque fichier dans le cache du service worker.

```
tablette neuve qui ouvre ?preparer   sans le paquet      avec
requêtes servies                          599             38
fichiers en mémoire                       584            686
modules de jeu                             91             91
durée                                       5 s            6 s
```

**LE GAIN EST EN ALLERS-RETOURS, PAS EN OCTETS**, et je l'avais annoncé de
travers. Le `.htaccess` active `mod_deflate` sur le JavaScript : servis un par
un, les fichiers arrivent compressés eux aussi, et le ZIP pèse à peu près leur
somme. Sur le wifi d'une école, ce sont les allers-retours qui coûtent.

**ET LE PAQUET DOIT ARRIVER AVANT L'APPLICATION**, ce que le premier montage ne
faisait pas. Mesuré : monter la page de préparation coûte **520 requêtes à elle
seule** — `js/core` compte 415 fichiers, et `app.js` importe le catalogue tout
en haut. Le paquet renvoyait ensuite les mêmes fichiers : chez Rémy, où Apache
compresse déjà, il COÛTAIT des octets. `index.html` le demande maintenant avant
de charger `js/app.js`.

**CE QUE CE DÉPLACEMENT A CASSÉ, ET QUI NE SE VOYAIT PAS** : `app.js` posait son
écouteur `DOMContentLoaded`, qui est déjà passé quand un `import()` dynamique le
charge. Symptôme : `__atoutmathDemarre` à `true` — le module s'est bien chargé —
et `__atoutmathPret` jamais posé. Une page qui a tout téléchargé et qui ne monte
rien, sans une ligne rouge. Il regarde maintenant `document.readyState`.

**ET LA MÉMOIRE QU'ON NE VIDE PAS** : `navigator.storage.persist()` est demandé
à la fin de la préparation. C'est la parade au seul vrai avantage d'un APK — les
fichiers d'une application installée ne s'effacent pas quand la place manque, un
cache de navigateur si. MESURÉ : refusé (`false`) dans un navigateur sans
engagement ni installation, ce qui est normal et attendu ; Chrome l'accorde
d'autant plus volontiers que l'application est sur l'écran d'accueil — raison de
plus pour que la préparation demande l'installation EN PREMIER.

### 23. L'essai sur tablette, hors ligne — quatre remarques

> « nous avons testé la hors ligne sur tablette, si c'est hors ligne, il faut
> que la caméra se lance directement. Si c'est en ligne, il faut sur l'écran
> d'ailleurs un bouton pour scanner directement le qr code, car là il faut
> passer par le code puis le qr code c'est trop long. Quand on rescanne à
> nouveau, si le parcours est identique au précédente, l'élève choisit ou non
> de redémarrer à zéro. Est il possible que les élèves aient accès à tout les
> exercices du parcours sans réussir les précédents. »

Un vrai essai, sur de vraies tablettes. Quatre points :

1. **HORS LIGNE, LA CAMÉRA SE LANCE DIRECTEMENT.** Une tablette sans réseau
   n'a qu'une chose à faire : scanner le QR de la maîtresse. Lui demander de
   traverser un écran d'accueil avant est du temps de classe perdu.
2. **EN LIGNE, UN BOUTON QUI SCANNE DIRECTEMENT**, sur l'écran d'entrée. « il
   faut passer par le code puis le qr code c'est trop long » : le scanner est
   aujourd'hui DANS la fenêtre du code, donc à deux gestes.
3. **RESCANNER LE MÊME PARCOURS NE DOIT PAS TOUT EFFACER.** Si le code scanné
   est celui du parcours en cours, on demande : reprendre où l'on en était, ou
   recommencer à zéro. Aujourd'hui, c'est recommencé sans rien demander.
4. **ET UNE QUESTION** : « est-il possible que les élèves aient accès à tous
   les exercices du parcours sans réussir les précédents ». C'est le
   déverrouillage du parcours ; à vérifier si un réglage existe déjà.

#### Fait — et deux choses que la mesure a corrigées

`node tools/sondeTablette.mjs` : une tablette de 390 × 844, hors ligne, dont la
caméra est un fichier qui montre le QR du tableau.

| Ce qu'on a vu | Avant | Après |
| --- | --- | --- |
| La caméra sur la porte d'entrée, hors ligne | il fallait la demander | elle s'ouvre seule |
| De l'ouverture de l'application au parcours | — | **366 ms**, sans un geste |
| Le bouton qui scanne, sur l'écran d'entrée | absent | 46 px de haut, sous « Ouvrir le parcours » |
| Depuis l'écran du parcours | deux gestes | **un** — la caméra s'ouvre en 67 ms |
| Rescanner le même parcours | reprenait en silence | « Reprendre où j'en étais » / « Recommencer à zéro » |

**1. CE QUE JE CROYAIS DE LA REMARQUE 3 ÉTAIT FAUX.** J'avais écrit ci-dessus
« aujourd'hui, c'est recommencé sans rien demander ». Mesuré avant d'écrire la
correction — deux `path_assigned` autour de deux `step_completed` — c'est
l'inverse : rescanner REPREND, et garde tout. C'est d'ailleurs le bon défaut.
Ce qui manquait, c'était le CHOIX de repartir de zéro, qui n'existait nulle
part : il fallait demander au professeur une remise à zéro depuis son poste.

**2. ET LA REMARQUE 2 ÉTAIT PLUS LARGE QU'ELLE N'EN AVAIT L'AIR.** La porte
d'entrée disparaît dès qu'un élève a une séance (`portailNecessaire`) : un
bouton posé là ne sert donc que le premier jour. Pour la classe de sa sœur, où
le QR code est le SEUL chemin par lequel du travail arrive, la deuxième séance
était à deux gestes — exactement ce dont il se plaint. Le bouton est donc aussi
sous le parcours en cours, sur l'écran où l'élève arrive.

**La remise à zéro de l'élève n'efface rien** : elle pose une borne de temps
dans le journal (`path_reset`). Le premier passage reste dans le bilan du
professeur, qui voit que l'élève a REFAIT sa séance — c'est toute la différence
avec la remise à zéro qu'il ordonne lui-même, qui retire des événements pour
que la séance n'ait jamais été commencée.

**Et la remarque 4 n'a rien à corriger : le réglage existe déjà.** Dans les
options de la séance, la case « Laisser l'élève choisir l'ordre des étapes »
(`ordreLibre`) ouvre tout le parcours d'un coup. Elle est décochée par défaut —
l'ordre est imposé — et il suffit de la cocher, séance par séance.

### 24. Hors ligne, l'icône du QR code dans la barre du bas

> « en hors ligne, ce serait cool de rajouter l'icone qr code à côté de code,
> parcours, profil »

La suite immédiate de la remarque 23, et il nomme exactement ce que voit un
élève : avec le mode libre éteint — le défaut —, la barre du bas ne porte que
**Code, Parcours, Profil** (`#mob-btn-grid` et `#mob-btn-drill-acc` sont
masqués par `body.sans-mode-libre`). C'est la seule barre présente sur tous les
écrans ; un bouton posé là est atteignable où que l'élève se trouve, y compris
depuis un exercice fermé ou son profil.

**Hors ligne**, comme il le demande : sans réseau, aucune séance n'arrive par
la synchronisation, et le QR code est le seul chemin par lequel du travail
entre. En ligne, la barre ne bouge pas — le bouton « Scanner le QR code » est
déjà sous le parcours (remarque 23).

#### Fait — et un piège que seule la mesure a vu

`node tools/sondeTablette.mjs`, section F — la barre du bas d'une tablette de
390 × 844, hors ligne :

| | Boutons | Largeur | Tronqué |
| --- | --- | --- | --- |
| Hors ligne | Code · **Scanner** · Parcours · Profil | 98 px | rien |
| En ligne | Code · Parcours · Profil | 130 px | rien |
| À 360 px | les quatre | 90 px | rien |
| À 320 px | les quatre | 80 px | rien |

La caméra s'ouvre **en 85 ms** depuis la barre, et le bouton part et revient
quand le réseau change **sans recharger la page** — une tablette qui perd le
Wi-Fi au milieu de l'heure n'a pas à être relancée.

**LE PIÈGE** : `hidden` ne cachait rien. `.bottom-nav-btn` impose
`display: flex`, et la règle du navigateur — `[hidden] { display: none }` —
pèse moins qu'une classe : réseau revenu, l'attribut posé, le bouton occupait
toujours ses 98 px. C'est exactement le défaut déjà payé sur la calculatrice
des exercices (`.game-icon-btn`, css/games.css), au même endroit du même
raisonnement. Le code faisait ce qu'il annonçait, et l'écran disait le
contraire ; il a fallu compter les boutons à l'écran pour le voir.

### 25. On ne revient pas à l'écran d'accueil, et il n'y lit pas de QR code

> « mais on ne peut revenir à l'écran d'accueil. et sur l'écran d'accueil, il
> faudrait qu'il y ait lecture de qr code »

Deux choses, et la première est la plus grave : **l'élève entré par un QR code
reste dans son parcours**. La couche de jeu est plein écran — elle recouvre la
barre du bas, donc l'icône « Scanner » qu'on vient d'y poser. Sans chemin de
retour, tout ce qui est en dehors du parcours est hors d'atteinte.

La seconde : sur l'écran où il revient, il veut pouvoir **lire un QR code**.
Le bouton y est depuis la remarque 23 (« Une autre séance ? », sous le
parcours) — reste à savoir s'il se VOIT : une carte de parcours est haute, et
ce qui vit sous elle peut demander de défiler.

À mesurer avant de corriger, dans cet ordre.

#### Fait — l'accueil revient, et il revient avec sa caméra

**Mesuré d'abord** (`node tools/sondeTablette.mjs`, bloc G) : l'écran d'accueil
ne revenait jamais. `portailNecessaire()` s'éteint dès que l'élève a une
séance — ce qui est juste au CHARGEMENT, et faux ensuite. Et dans le parcours,
la couche de jeu est en plein écran : elle recouvre la barre du bas, donc
l'icône « Scanner » qu'on venait d'y poser. Le bloc « Une autre séance ? » de
la remarque 23, lui, est à **y = 917** sur une vitre de 844 — hors de l'écran.

**Après :**

| | |
| --- | --- |
| La barre du bas, hors ligne | **Accueil** · Code · Scanner · Parcours · Profil — 78 px à 390, 72 à 360, 64 à 320, rien de tronqué |
| Toucher « Accueil » | l'écran du début revient en 1,3 s, **et sa caméra s'ouvre toute seule** |
| En tête de cet écran | « Revenir à ma séance », à y = 120, visible sans défiler |
| Ce retour | la séance est intacte, avec tout ce qui a été fait |
| En ligne | la barre ne bouge pas : Code · Parcours · Profil |

**La caméra se réarme à chaque retour** : revenir à l'accueil hors ligne, c'est
venir scanner. Et le clavier ne monte plus devant elle — le foyer n'est plus
posé sur « Identifiant » quand le scanner s'ouvre.

**Le piège, pour la troisième fois :** la sonde a d'abord conclu que rien ne
marchait. Avec le QR devant l'objectif, on touche « Accueil », l'écran revient,
sa caméra s'ouvre, relit le QR — toujours projeté — et rouvre le parcours. En
1,3 s, la sonde ne voyait qu'une couche de jeu. **Pour mesurer un écran, il
faut une entrée qui ne le fasse pas changer.**

### 26. La fenêtre « Mode & barème » est trop étroite sur ordinateur

> « pourquoi cette fenetre sur l'écran prof sur ordi est si étroite »

Capture à l'appui : les trois cartes — Apprentissage, Entraînement, Évaluation
— se serrent en colonnes de quelques mots, « Montre-moi » se coupe en deux, et
le réglage suivant passe sous le pied collant. Sur un écran d'ordinateur, la
place est là et on ne s'en sert pas.

À mesurer : la largeur réelle du panneau, celle des cartes, et ce qui est
coupé — avant de toucher à quoi que ce soit.

#### Fait — 500 px de marbre dans un écran de 1440

`node tools/largeurDUneFenetre.mjs` ouvre la fenêtre par le chemin du
professeur, sur trois écrans à la fois :

| | Avant | Après |
| --- | --- | --- |
| Le panneau, à 1440 px | 500 px, **940 px de vide** sur les côtés | 900 px |
| Les trois cartes | 138 px | **271 px** |
| La description d'« Apprentissage » | **7 lignes**, « Montre-moi » coupé au tiret | 3 lignes |
| La hauteur d'une carte | 217 px | 143 px |
| Sur un téléphone de 390 px | 267 px par carte | inchangé |

La fenêtre du professeur était donc **deux fois plus serrée que celle de
l'élève** : `.modal-panel-md` pose 500 px en dur, et rien ne les rendait à
l'écran qui les avait.

**Ce qui a été borné, en revanche** : à 900 px, « Essais autorisés par
question » et sa case se retrouvaient séparés de plus de mille pixels. C'est la
leçon déjà écrite au-dessus de `#student-config-modal` — « l'œil devait
traverser le panneau pour relier les deux ». Là-bas on avait borné le panneau ;
ici on ne peut pas, ce sont les cartes qui réclament la largeur. On borne donc
la LIGNE, et chacun garde ce dont il a besoin.

La liste « Présentation » est épargnée : ses options sont des phrases entières,
et elle affiche enfin « Chemin d'étapes — Une étape après l'autre, qui serpente.
On voit où l'on va. » au lieu de « … qui serp ».

### 27. L'espace élève : les explications doivent être VISUELLES

> « ca c'est ce que je retrouve sur un profil élève, c'est pas clair pour les
> transformations, il faut montrer la figure de base et la solutions. Et tracer
> l'image par quart de tour ce n'est pas clair. Il faut que tant que faire se
> peut que ce soit visuel pour les explications. Dans ce que tu dois réviser,
> tu peux mettre un bouton Tout réviser.
>
> Que penses tu de l'espace élève, y a-t-il trop de rubrique ? Est-ce trop ou
> pas assez détaillé ? »

Quatre demandes et une question, sur cinq captures du profil d'un vrai élève
(Kais, 4C — 86 erreurs au carnet, 8 compétences à réviser).

1. **LE CARNET D'ERREURS DES TRANSFORMATIONS NE MONTRE PAS LA RÉPONSE.** La
   carte porte la figure de l'énoncé, « ta réponse : point:0.5:4.5 » et
   « attendu : point:4.5:4.5 ». L'élève doit décoder des coordonnées écrites en
   langage de machine pour comprendre ce qu'il a raté, alors que la figure est
   là, sous ses yeux. Il faut **montrer la figure de base ET la solution**.
2. **« Tracer l'image par un quart de tour » n'est pas clair.** Son explication
   est un paragraphe de trois phrases, sans un dessin.
3. **LA RÈGLE GÉNÉRALE, et c'est elle qui compte** : « il faut que tant que
   faire se peut que ce soit visuel pour les explications ».
4. **Un bouton « Tout réviser »** dans l'onglet « À réviser ». Le carnet
   d'erreurs en a un (« Réviser mes 79 erreurs ») ; la liste des compétences à
   revoir, non — il faut lancer les huit l'une après l'autre.

Et la question, à laquelle on répond par des chiffres avant d'avoir un avis :
quatre onglets (À réviser 8 · Mes progrès 24 · Mes erreurs 86 · Badges 16),
est-ce trop ? Est-ce assez détaillé ?

#### Fait — la carte dessine la correction, et elle répare le passé

**MESURÉ D'ABORD, et c'est ce qui a changé le travail** : le défaut était déjà
corrigé. Depuis le 17 octobre, l'activité envoie au journal la version qui se
lit (`direElement`). Mais **le carnet rejoue ce qui a été écrit LE JOUR de
l'erreur** : les 86 erreurs de Kais portent la forme canonique, et la
porteraient toujours — même après le dépôt de la dernière version.

On relit donc la clé À LA LECTURE. Deux fonctions neuves, `elementDepuisLaCle`
et `figureDepuisLaCle`, et les cartes d'hier se lisent comme celles de demain.

| | Avant | Après |
| --- | --- | --- |
| « Par rapport à quoi ? » | `point:0.5:4.5` / `axe:v:8.5` | « (d₁) y = 8 » / « O₃ (4 ; 6) » |
| « Colorie l'image » | `7\|3/8\|3/7\|4/8\|4/8\|5` | « (7 ; 9), (6 ; 10), (7 ; 10)… » |
| La figure | celle de la question, muette | **la correction dessinée** |

**La correction est un dessin, pas une phrase.** Sur le pavage : la bonne
droite en vert plein et plus épaisse, celle qu'il a désignée en rouge
pointillé, les autres candidats effacés. Sur le tracé : l'image attendue en
vert cerclé, et **seules les cases en trop** en rouge hachuré — une case juste
n'est jamais peinte en rouge, sans quoi la figure contredirait le diagnostic
(« 3 cases justes ») écrit juste en dessous.

**Le générateur dessine sa propre correction**, par deux fonctions
facultatives (`figureCorrigee`, `lireUneReponse`) : le carnet n'a pas à
connaître les pavages, et le prochain exercice qui en voudra une n'aura pas à
toucher à l'interface.

### 28. Le brouillon : les retenues cachent les chiffres, et la division n'a pas de ligne

> « Dans le brouillon, les retenues sur les soustraction cachent les nombres,
> utilise la même chose que poser une opération.
> Pour les divisions dans le brouillons, il n'y a aucun ligne en dessous du 567,
> Pour poser une division, on a déjà un exercice qui le fait bien.
> et enfin dans la zone de création de parcours, la zone ou on dragge pourrait
> aller jusqu'en bas mais le cadre autour des exercices restent tel quel, est
> ce clair, c'est juste que sous le cadre qui a les exercices du parcours, ca
> ne réagit pas quand on glisse un exercice »

Trois captures, trois défauts, et une demande d'ergonomie.

1. **LES RETENUES DU BROUILLON RECOUVRENT LES CHIFFRES.** Sa capture : sous
   « 123, » et « −  12,7 », chaque case porte une pastille en pointillés
   POSÉE SUR le chiffre. Dans « Poser une opération » — troisième capture —
   la retenue est un petit « +1 » rouge accroché AU COIN de la case, qui ne
   couvre rien. C'est celle-là qu'il veut.
2. **LA DIVISION DU BROUILLON N'A PAS DE TRAIT SOUS LE DIVIDENDE.** Sa
   capture : « 567 │ 7 », le trait vertical est là, le trait horizontal sous
   le quotient aussi, et sous 567 il n'y a rien — les cases de la soustraction
   flottent sous un nombre qu'aucune ligne ne ferme.
3. **ET L'EXERCICE, LUI, LE FAIT BIEN** : « Poser une division » existe et pose
   la division correctement. Le brouillon doit emprunter son rendu plutôt
   qu'en tenir un second.
4. **LA ZONE DE DÉPÔT DU PARCOURS S'ARRÊTE AU CADRE.** Sous le cadre qui porte
   les exercices, la page ne réagit plus : il faut viser le cadre. La zone qui
   ACCEPTE devrait descendre jusqu'en bas — le cadre, lui, ne bouge pas.

### 29. « Complète la décomposition de 12 » : rien à taper, et pas progressif

> « Ce n'est pas très progressif et aussi on ne peut rien taper »

Capture d'un iPhone, sur **atout-math.fr en v1083** — c'est donc la version
déployée, chez lui, en vrai.

Ce que la capture montre, mot pour mot :

```
Complète la décomposition de 12 en facteurs premiers.

                 12 = 2 ?  ×  3 ?

        [💡 Un indice]   [🤝 Montre-moi]
```

1. **AUCUN CHAMP, AUCUN PAVÉ.** Sous la question il n'y a que les deux boutons
   d'aide. Les deux « ? » en exposant ne sont pas des cases où l'on écrit, et
   rien d'autre n'attend une réponse : l'élève ne peut pas répondre. Un
   exercice où l'on ne peut rien taper n'est pas « difficile », il est cassé —
   et il est en ligne.
2. **DEUX TROUS DANS UNE QUESTION QUI N'EN ACCEPTE QU'UN.** La marche demande
   les DEUX exposants à la fois ; l'activité `numpad` prend une réponse.
   À vérifier : c'est l'hypothèse la plus probable, pas une mesure.
3. **« PAS TRÈS PROGRESSIF ».** `num-pgcd-ppcm` porte dix-sept marches et
   l'escalier était censé commencer en bas (le petit bain du 20 octobre).
   Tomber sur la décomposition entière de 12 — avec exposants — dès l'écran
   qu'il photographie veut dire que l'ordre ou le partage des marches ne fait
   pas ce qu'on croit. À MESURER avant de toucher quoi que ce soit : quelles
   marches tombent réellement, dans quel ordre, pour un parcours court.

#### Ce que la mesure dit — 22 octobre

**L'ESCALIER : UNE QUESTION PAR MARCHE, ET C'EST TOUT.** `decoupeMarches`
partage les questions à ÉGALITÉ entre les marches, dans l'ordre. Mesuré sur
`num-pgcd-ppcm` (17 marches) :

| questions | marches jouées | ce que l'élève fait |
| --- | --- | --- |
| 8  | 8  | une question sur chacune des 8 premières |
| 10 | 10 | une question sur chacune des 10 premières |
| 17 | 17 | une question sur chacune des 17 |

Sa capture est donc la **septième** question : `divisible`, `qui-divise`,
`liste-diviseurs`, `premier-petit`, `par-quoi`, `le-quotient`, puis
`decomposer-petit`. Six notions différentes en six questions, jamais deux fois
la même, et la septième demande deux exposants d'un coup. **Ce n'est pas un
escalier, c'est une visite** : rien ne se répète, rien ne se consolide. Le
réglage existe pourtant — `repartitionMarches`, lu par `decoupeMarches` — et
personne ne s'en sert.

**« ON NE PEUT RIEN TAPER » : NON REPRODUIT, en douze configurations.**
Chemin élève et chemin professeur (par l'œil du catalogue), hauteurs de vitre
de 540 à 844 px, palette d'auteur demandée, et surtout LE GESTE : on appuie sur
la touche « 2 » et le chiffre tombe dans le premier trou, qui est déjà choisi
(`np-trou--vise`). Douze touches, toutes atteignables, partout.

Trois pistes écartées, chacune par une mesure :

- *la hauteur* — le pavé rétrécit avec la vitre et reste entier jusqu'à 540 px ;
- *le mode d'aperçu* — `cadreDApercu` rend `none` dès que la présentation est
  celle du doigt, et la mesure le confirme ;
- *un module qui ne se charge pas sur son Safari* — cinq expressions à
  lookbehind existent dans `js/core/` (Safari les refuse avant iOS 16.4), mais
  AUCUN chemin d'import statique ne mène du pavé jusqu'à elles ; et `lecon.js`
  en porte une, or le meneur en dépend : si son Safari les refusait, l'énoncé
  ne se serait pas affiché non plus.

**CE QUE JE N'AI PAS SU MESURER** : sa palette d'auteur réellement ouverte.
`?auteur=1` ne la monte pas dans la sonde, et une sonde qui mesure une palette
absente rend exactement la même réponse qu'une palette sans effet. C'est la
seule case non cochée, et c'est celle de sa capture.

### 30. L'Atelier : le relevé, et les options de la feuille

> « dans l'atelier, le téléchargement pour les erreurs est exercice par
> exercice ou pour tous ? »
>
> « et pour l'apercu de la feuille, il faudrait que je puisse choisir les
> options (couleur/colonne) pour vérifier »

**LA PREMIÈRE EST UNE QUESTION, ET LA RÉPONSE EST : EXERCICE PAR EXERCICE.**
`texteReleve()` décrit `exoCourant` — un seul : son rangement, ses trois volets
(jeu, feuille, robot), le bilan de « Contrôler » qui ne tourne que sur lui, le
carnet et les vingt-cinq dernières lignes de console. « ⤓ Télécharger (avec les
images) » emporte ce relevé-là plus les photos de ses volets, dans un seul
`.html`. Rien n'y parle des 198 autres exercices.

**LA SECONDE EST À MESURER AVANT DE CODER.** Les deux réglages EXISTENT :
`#fq-couleur` (« Impression ») et `#fq-colonnes` (auto, 1 à 6) sur la fiche
d'exercices, `#fp-couleur` sur la fiche de grilles. Mais `replierOptionsFiche`
range `#fq-plus` — lui-même un `<details>` nommé « Papier et corrigé » — DANS
le tiroir « Les options de la feuille ». Un repli dans un repli : à vérifier au
navigateur, mais s'il faut deux clics et que le nom du premier ne dit ni
couleur ni colonnes, Rémy ne peut pas les trouver — et c'est exactement ce
qu'il vient de dire.

### 31. L'Atelier : tout contrôler d'un coup, et glisser une photo

> « oui j'aimerai bien faire tous les tests et exporter en un fichier, tu me
> rajoutes une zone ou je peux glisser une image (c'est cool avec le mac, je
> prends une photo et je peux glisser) aussi pour l'exercice en cours »

Deux demandes, et la seconde explique la première : il veut m'envoyer UN
fichier qui dise tout.

1. **TOUT CONTRÔLER, ET UN SEUL FICHIER.** « Contrôler » ne tourne aujourd'hui
   que sur `exoCourant`, et le relevé ne décrit que lui. Il veut la tournée sur
   TOUT le catalogue, et un seul fichier à m'envoyer. À MESURER avant d'écrire
   quoi que ce soit : combien de temps prend UNE tournée, et donc combien en
   prendraient 199. Un bouton qui promet « tous les tests » et qui gèle son
   navigateur une heure serait pire que pas de bouton.
2. **UNE ZONE OÙ GLISSER UNE PHOTO.** « c'est cool avec le mac, je prends une
   photo et je peux glisser ». Son geste : capture d'écran (⇧⌘4), puis glisser
   la vignette du bureau dans la page. L'image doit rejoindre le relevé de
   L'EXERCICE EN COURS, et donc ressortir dans le `.html` téléchargé, à côté
   des photos des volets.

   À NOTER : `js/ui/deposerFichier.js` existe déjà, écrit pour un autre dépôt
   — Rémy, à l'époque : « j'ai passé 3 plombes à chercher le bouton d'import et
   les zones de drop n'ont pas semblé fonctionner. » On emprunte ce chemin-là
   plutôt que d'en écrire un second.

#### Suite : le fichier doit porter TOUS les bilans — 23 octobre

> « oui mais du coup si je balaye tout je ne peux pas télécharger un seul
> fichier de tous les bilans ; clairement plein d'exercices fonctionnent »

**CE QUE LE FICHIER FAISAIT** : la section du catalogue comptait les exercices
contrôlés, puis ne détaillait QUE les fautifs. Les exercices sains étaient
comptés, jamais nommés. À l'écran c'est juste — « deux cent quarante-neuf
lignes *rien à signaler* noieraient les douze qui comptent » —, mais le
FICHIER n'a pas le même métier : il est le compte rendu, pas le tableau de
bord. Rémy balaie tout, et veut pouvoir me dire « regarde, tout ça marche ».

**LA DISTINCTION À TENIR** : l'écran montre ce sur quoi il faut agir ; le
fichier porte la trace entière. Les deux lisent les mêmes mesures.

**ET LE NOM DU FICHIER** : il reste `atelier-<exercice>-<date>.html` même
quand il porte le catalogue entier. Le titre à l'intérieur le dit, le nom non
— et c'est le nom qu'on voit dans ses téléchargements.

---

### 32. Son relevé du 23 octobre, et « comment effacer tout le compte rendu »

> « j'ai ca et aussi dans l'atelier, comment effacer tout le compte rendu »

Fichier reçu : `atelier-num-divisibilite-2026-10-23-12-20.html`, 877 Ko, deux
captures glissées, deux volets photographiés, le contrôle des trois formats —
**le carnet de l'Atelier a servi en vrai, et il a rapporté quelque chose que
trois sondes n'avaient pas trouvé.**

#### a) LA DÉCOMPOSITION N'A PAS DE CLAVIER — et ce n'était JAMAIS l'iPhone

Son carnet, mot pour mot : « Et pour la décompoisiton, il ny' a pas de
clavier ».

Et les deux captures le montrent, **sur son Mac, dans un volet de 1120 px, en
v1087** :

```
Complète la décomposition de 63 en facteurs premiers.
            63 = 3 ?   × 7 ?
     [💡 Un indice]  [🤝 Montre-moi]          ← et RIEN d'autre

Pose la décomposition de 56 en colonne.
            56 │ ?
             ? │ ?
             ? │ ?
             ? │ ?
             1 │
     [💡 Un indice]  [🤝 Montre-moi]          ← et RIEN d'autre
```

**CELA FERME LA REMARQUE 29, ET DANS L'AUTRE SENS QUE CELUI QU'ON CHERCHAIT.**
On a passé la journée du 22 à chercher pourquoi « on ne peut rien taper » sur
SON iPhone : douze configurations sondées, la piste des unités `cqh`/`cqw` que
Safari ne sert qu'à partir de la 16, et une question sur sa version d'iOS
restée sans réponse. Ce n'était pas l'appareil. **Les marches `exposant` et
`potence` de `num.pgcd-ppcm` ne montent aucun pavé, nulle part** — sur un Mac
de 1120 px comme sur un iPhone. Les réglages du relevé disent pourtant
`"clavier":true`.

La leçon est plus large que le défaut : *on a cherché la cause du côté de ce
qui était INHABITUEL dans le signalement — un téléphone — alors que ce qui
était inhabituel dans la QUESTION suffisait.* Les deux marches qui n'ont pas
de clavier sont justement les deux qui demandent PLUSIEURS réponses à la fois.

À MESURER d'abord, pas à déduire : quelle activité ces deux marches montent,
et ce que cette activité fait d'une question à plusieurs trous.

#### b) La fiche de « Divisible, oui ou non ? » sur deux colonnes

Son carnet : « met l'impression sur deux colonnes ». Quarante-quatre questions
courtes (« 56 est-il divisible par 5 ? ») sur une colonne, c'est trois pages
de papier pour ce qui en tient une.

#### c) EFFACER LE COMPTE RENDU — sa question

Il n'y a aucun moyen de le faire. Ce qui s'accumule dans l'Atelier et ne part
jamais, sauf à recharger la page : les bilans du contrôle, le bilan du pilote,
les bilans de tout le catalogue, les captures glissées, le texte du carnet, et
le journal de console. Changer d'exercice ne vide que les captures.

**Pourquoi ça compte** : un relevé est une PREUVE, et une preuve qui traîne des
mesures faites il y a une heure sur un autre réglage ne prouve rien. On veut
pouvoir dire « je repars de zéro sur celui-ci » sans perdre la page.

#### d) L'Atelier ne montre pas l'écran d'AVANT l'exercice

> « et pour l'atelier, je n'ai pas accès à l'explication avant l'écran ce que
> l'élève a avant l'exercice »

Les trois volets montrent le JEU, la FICHE et le ROBOT. L'élève, lui, voit
d'abord autre chose : l'écran d'accueil de l'exercice, avec son titre, sa
consigne et le bouton pour commencer. C'est le premier écran qu'il lit, et
c'est le seul que l'Atelier ne sait pas montrer — donc le seul que Rémy ne
peut ni relire ni photographier ni m'envoyer.

#### LA MESURE QUI TRANCHE (a) — ce n'est PAS l'iPhone, c'est l'activité

`node tools/tmp/clavierDesMarches.mjs` : les 22 marches de `num.pgcd-ppcm`,
montées une par une sur les DEUX exercices qui l'emploient, dans un vrai
navigateur de 1120 px.

| marche | `num-pgcd-ppcm` (numpad) | `num-divisibilite` (bulles) |
| --- | --- | --- |
| `decomposer-petit` | pavé, 2 trous | **RIEN** — 2 trous, 0 choix, 0 pavé |
| `potence` | pavé, 7 trous | **RIEN** — 5 trous, 0 choix, 0 pavé |
| `decomposer` | pavé, 2 trous | **RIEN** — 3 trous, 0 choix, 0 pavé |
| `irreductible` | pavé, 2 trous | **RIEN** — 2 trous, 0 choix, 0 pavé |
| les 18 autres | pavé ou propositions | pavé ou propositions |

**LA RÈGLE QUE CELA DÉGAGE** : une question dont la réponse tient en PLUSIEURS
cases ne peut se poser qu'au pavé. L'activité « Bulles » sait servir une
question `numeric` — elle en fait des propositions — mais elle ne sait pas
faire des propositions pour une réponse à deux ou cinq morceaux ; elle n'en
fabrique donc aucune, et il ne reste rien à l'écran. Zéro erreur de page :
**le logiciel ne se plaint pas, il se tait.** C'est exactement la forme de
panne la plus chère — elle ne ressemble pas à une panne.

Ce n'était donc ni Safari, ni les unités `cqh`/`cqw`, ni la version d'iOS.
C'est une combinaison exercice × marche, et elle est en ligne.

---

### 33. Le carnet, la barre de passage, et la fiche de « Plus Petit, Plus Grand »

Trois remarques en une, capture de l'Atelier v1089 à l'appui.

#### a) LE CARNET DOIT ÊTRE PROPRE À L'EXERCICE

> « dans l'atelier, le carnet doit être propre à l'exercice »

Les captures glissées s'en vont avec l'exercice depuis le 23 octobre — « une
photo du Sudoku rangée sous *Additions Mystères* décrirait un défaut qui n'y
est pas ». Le TEXTE du carnet, lui, est resté commun à tous : une seule clef
`mathbox-atelier-notes` dans le navigateur. On écrit une note sur
l'encadrement, on passe à l'exercice suivant pour vérifier autre chose, et la
note est encore là — collée sous le mauvais titre dans le relevé suivant.

C'est exactement le défaut qu'on avait corrigé pour les photos, resté sur le
texte parce qu'il était rangé ailleurs.

#### b) LA BARRE DE PASSAGE : LE ✓ ET LE ✗ DOIVENT RESTER ARMÉS

> « Dans ce qui permet de passer la question, tu as un check vert et une
> croix. il faudrait qu'il soit persistant d'une question sur l'autre. Comme
> cela je peux passer rapidement en voyant ce que ça fait d'être bon. »

La barre `« 1/12 ✓ ✗ »` répond juste ou faux à la question courante, puis
rend la main. Pour voir DOUZE bonnes réponses d'affilée — ce que l'élève verra
—, il faut douze clics, et l'on regarde son doigt au lieu de l'écran.

Ce qu'il veut : **un état qui reste**. On clique ✓ une fois, et chaque
question suivante se répond juste toute seule ; on reclique pour désarmer.
C'est la différence entre « déclencher » et « armer », et c'est la seconde qui
sert à REGARDER.

#### c) LA FICHE DE « PLUS PETIT, PLUS GRAND… OU ÉGAL » EST CURIEUSE

> « Mets juste plutôt le signe inégalité à compléter sur les exercices à
> imprimers. Et un énoncé du genre encadre à l'unité »

Ce que la fiche imprime aujourd'hui :

```
1.  Vrai ou faux : 30 < 21   ..................
6.  Encadre 31,6 entre deux entiers qui se suivent : ...... < 31,6 < ......
```

DEUX CHOSES CLOCHENT, et ce sont deux choses différentes :

1. **« Vrai ou faux : 30 < 21 » n'est pas un exercice de papier.** À l'écran,
   deux bulles VRAI/FAUX font le travail ; sur papier, l'élève écrit « vrai »
   ou « faux » sur une ligne de points, ce qui ne lui fait écrire AUCUN signe.
   Rémy veut ce qu'un cahier demande : `30 ⬚ 21`, et l'on complète le signe.
   C'est le geste du chapitre.
2. **L'énoncé de l'encadrement est trop long, et répété dix fois.** « Encadre
   31,6 entre deux entiers qui se suivent » prend deux lignes, pousse les
   pointillés à la ligne suivante, et dit à chaque question ce que la consigne
   de l'exercice devrait dire une fois : « Encadre à l'unité ».

#### e) SUITE : armé, mais ça n'avance pas tout seul — 23 octobre

> « oui enfin il est armé mais ca n'avance pas tout seul qd même pour le check
> vert ! »

Ma sonde demandait « le rang a-t-il avancé d'au moins DEUX ? ». Elle a répondu
« 1 → 3 » et je l'ai crue. **Un seuil n'est pas une mesure** : deux questions
sur douze satisfont « au moins deux » exactement comme douze, et c'est la
différence entre « ça marche » et « ça démarre puis ça cale ».

À MESURER avant de toucher quoi que ce soit : le rang, relevé seconde par
seconde sur une minute, pour voir OÙ il s'arrête.

> « en fait ca avance tout seul des que je clique sur le vert »

Il se corrige lui-même, et la mesure lui donne raison : relevé seconde par
seconde sur « Décomposer, PGCD et PPCM », le rang passe de 1/34 à 32/34 sans
qu'on y retouche, à peu près une question et demie par seconde.

**CE QUI RESTE À CORRIGER EST DONC MA SONDE, PAS LE CODE.** Elle demandait
« le rang a-t-il avancé d'au moins DEUX ? » et répondait « 1 → 3 : ok ». Deux
questions sur douze satisfont ce seuil exactement comme douze — c'est-à-dire
qu'une série qui démarre puis cale serait passée au vert. Un seuil n'est pas
une mesure : la promesse est « ça défile jusqu'au bout », donc c'est le BOUT
qu'il faut mesurer.

**ET UNE CHOSE À LUI DIRE** : la barre ✓/✗ n'existe pas sur les jeux autonomes
(« Additions Mystères », les transformations…). Ils ne posent pas une suite de
questions au meneur, ils mènent une partie : il n'y a pas de « question
suivante » à armer. Mesuré sur les cinq exercices essayés : trois ont la barre,
deux ne l'ont pas.

#### f) SUITE : c'était une SÉLECTION, pas un défilement — 24 octobre

> « oui ca s'arme mais en fait je voulais juste que ce soit sélectionné et que
> quand on appuie suivant, ca passe à la question suivante en ayant bon (si on
> a coché vert) ou en ayant faux (si on a coché rouge) »

**J'ai lu « persistant » et j'ai entendu « automatique ».** Ce n'est pas la
même chose, et la différence est entière : il veut garder la MAIN sur
l'avancement — un appui sur ❯ par question — et seulement dire d'avance
COMMENT la question sera comptée. Ce que j'ai fait répondait tout seul, ce qui
lui retire précisément ce qu'il demandait : le contrôle du rythme.

C'est d'ailleurs le réglage que la palette d'auteur offre déjà pour son propre
« suivant » (`db-saut-mode`, trois positions : neutre, juste, faux). Il
demande le même geste sur la barre du professeur, à côté du compteur.

**À CORRIGER** : le ✓ et le ✗ ne répondent plus et ne lancent plus rien — ils
se cochent. C'est le ❯ qui applique le régime coché.

---

### 34. Sa revue du 24 octobre — douze relevés, et un export qui manque

> « je ne peux toujours pas TOUT télécharger comme rapport d'erreur dans
> l'atelier, je t'ai fait un par un »

Archive reçue : **douze relevés**, tous datés du 24 octobre entre 06:43 et
06:44. Il a ouvert douze exercices, écrit une note dans le carnet de chacun,
et téléchargé douze fichiers — un par exercice.

#### a) LE DÉFAUT D'OUTIL, ET IL EST DE MA MAIN

C'est la conséquence directe de ce que je venais de faire. Le carnet est
devenu propre à l'exercice le 23 octobre — c'est ce qu'il demandait, et c'est
juste. Mais le relevé, lui, ne porte que l'exercice COURANT : il n'y a aucun
moyen de redescendre les douze carnets en un fichier. J'ai rangé les notes
par exercice sans donner la porte de sortie qui va avec.

**CE QU'IL FAUT** : un seul fichier qui porte TOUS les carnets écrits — et
leurs captures —, pas seulement celui qu'on regarde. C'est la même phrase que
le 23 octobre pour le catalogue : « si je balaye tout je ne peux pas
télécharger un seul fichier de tous les bilans ».

#### b) LES ONZE REMARQUES DES CARNETS, VERBATIM

**Le Détour par le Nombre Rond** (`calc-detour-rond`)
> « en impression, 3 colonnes de base »

**Réflexe des Signes** (`num-relatifs-melange-sprint`)
> « en impression , 3 colonnes de base »

**Les Probabilités** (`don-probabilites`)
> « Je trouve que tu pourrais faire des illustrations avec des roues de
> couleurs, des urnes etc. »

**Moyenne, Médiane, Étendue** (`don-statistiques`)
> « Quand on demande la médiane, en indice, il faut dire qu'il faut ranger les
> nombres dans l'ordre croissant, le robot doit aussi montrer comment on
> calcule la moyenne et montrer comment on trouve une médiane.
>
> Quand tu écris :
>
> La moyenne des 4 notes de la classe est de 12. On en connaît 3 : 12 ; 9 ; 11.
>
> On a l'impresion que le 3 fait partie de la série. Aide davantage pour
> calculer la valeur manquante. »

**Diviser par une Fraction** (`frac-division`)
> « Pour la feuille à imrpimer écris juste inverse de 7/3 : ..../....
> Pas deux lignes en dessous.
> Pour une division simple tu écris :
> 3/2 : 6/7 = .../... * .../.... = »

**La Fraction sur la Droite** (`frac-graduation`)
> « comme c'est sous forme de fraction écris plutôt qu'un long A(...........)
> Ecris A(.../...) mais tu écris la fraction en colonne. »

**Lis la Fraction** (`frac-lire`)
> « dans le montre moi, la figure n'est pas divisée avec ses parts »

**La Réciproque de Pythagore** (`geo-pythagore-reciproque`)
> « Quand tu demandes quel est le côté le plus long, une seule ligne suffit
> pour répondre. Quand on demande si le triangle est rectangle (et qu'il faut
> calculer), tu peux laisser un peu plus de ligne (6 de pointillé), et par
> défaut, mets 2 colonnes dans l'impression »

**Heures et Minutes** (`mes-duree`)
> « Moi j'aimerai bien que si on calcule 3:17-1:48
>
> On ait le schéma suiavt,
>
> `1:48 --> 2:00 --> 3:17` avec `+....` au-dessus de chaque flèche
>
> Avec flèche et bulle, qqch de propre pour bien montrer. Et aussi en indice
> une table de 60 pour trouver le nombre d'heure »

**Problèmes de PGCD et de PPCM** (`num-pgcd-ppcm-problemes`)
> « Il faudrait pour les problèmes pouvoir choisir entre problème de PPCM ou
> problème de PGCD (ou les deux), on ne peut le faire pour l'impression. »

**Somme ou Produit ?** (`num-relatifs-melange`)
> « il faudrait pouvoir choisir de manière globale pour les exercices à
> tableau la présentation en tableau (bordure, épaisseur, couleur bordure,
> couleur alternance / bords extérieurs ou non). on peut faire un réglage
> globale et affiner selon l'exercice »

**La Mosaïque des Transformations** (`geo-mosaique`) — relevé sans note.

#### c) CE QUE LE CONTRÔLE A DIT

Rien. Les douze relevés portent « rien à signaler » sur tous leurs sondages :
ce qu'il remonte ici n'est pas de la panne, c'est du MÉTIER — la présentation
du papier, ce qu'un indice doit dire, ce qu'une figure doit montrer. Le
contrôle automatique ne sait pas voir ça, et c'est exactement pourquoi ces
douze relevés valent plus que les deux cent quarante-neuf sondages.

#### d) CE QUI SE REGROUPE

Les onze remarques ne sont pas onze chantiers :

* **TROIS COLONNES PAR DÉFAUT** sur deux exercices de calcul mental
  (`calc-detour-rond`, `num-relatifs-melange-sprint`), **DEUX** sur Pythagore :
  c'est un réglage de catalogue, une ligne chacun.
* **LA PLACE POUR RÉPONDRE** : une ligne pour « quel est le côté le plus
  long », six pointillés pour un calcul, une fraction en colonne au lieu d'une
  longue ligne de points (`frac-graduation`, `frac-division`,
  `geo-pythagore-reciproque`). C'est la même question posée trois fois : la
  feuille doit donner la place de CE qu'on demande d'écrire.
* **CE QU'UN INDICE DOIT DIRE** (`don-statistiques`) et **ce qu'une figure
  doit montrer** (`frac-lire`, `don-probabilites`, `mes-duree`).
* **DEUX RÉGLAGES QUI MANQUENT** : choisir PGCD ou PPCM dans les problèmes, et
  régler la présentation des tableaux globalement.


---

## 23. La fraction sous la droite graduée, telle qu'elle sort — 24 octobre

Capture de la feuille `frac-graduation` imprimée, celle que je venais de lui
livrer en v1090 :

> « très mal centrée et trop de pointillé pour les points, les parenthèses
> doivent être plus haute du coup, pour couvrir la fraction »

Trois défauts dans la même case `A ( …/… )`, et ils se tiennent :

1. **mal centrée** — le numérateur et le dénominateur n'ont ni la même largeur
   ni le même centre ;
2. **trop de pointillé** — les deux traits sont bien plus longs que le nombre
   d'un ou deux chiffres qu'on y écrit ;
3. **les parenthèses sont trop basses** — elles font la hauteur d'un caractère
   et la fraction en fait deux : elles n'entourent que l'étage du bas.

C'est la SUITE de sa remarque du carnet : « comme c'est sous forme de fraction
écris plutôt qu'un long A(...........) Ecris A(.../...) mais tu écris la
fraction en colonne. » J'ai empilé la fraction sans redimensionner ce qui
l'entoure.



---

## 24. Le schéma qu'on ne voit pas, et les fractions à pointillés — 24 octobre

Deux captures, à une heure d'écart, sur ce que je venais de livrer.

**« je ne vois pas les schémas pour les heures et minutes »** puis, en v1096,
**« je ne vois pas le shéma »**.

Il avait raison DEUX fois, et la seconde était la vraie.

1. Le dessin attendait le DEUXIÈME indice (la table de 60, le TROISIÈME).
   Corrigé en v1096 : les deux arrivent dès le premier.
2. **Et même au premier, il repart avec la carte.** La carte d'indice est
   MODALE : on la lit, on appuie sur « Merci ! », et le dessin disparaît. Il
   reste une question, deux boutons, et plus rien à regarder — c'est-à-dire
   exactement ce qu'il décrit. MESURÉ : le dessin ÉTAIT bien dans la carte,
   300 × 80 px, propre.

   **UN TEXTE SE RETIENT, UN DESSIN SE REGARDE PENDANT QU'ON CALCULE.** Sa
   demande était « qqch de propre pour bien montrer » : montrer deux secondes,
   ce n'est pas montrer.

**« pour les fractions tu écris ...../..... avec des drole de pointillé et mets
moins de pointillés »**

Sur la feuille de « Diviser par une Fraction ». Deux défauts :

1. **le trait double** — le pointillé du numérateur tombe à 0,22 corps
   au-dessus de la barre de fraction, moins d'un millimètre. On imprimait donc
   un pointillé contre un plein. Au tableau, le numérateur s'écrit SUR la
   barre : elle lui sert de ligne.
2. **des pointillés trop longs** — un étage vide prenait la largeur de son
   vis-à-vis, et quand le vis-à-vis est vide LUI AUSSI, cette largeur est
   celle de ses espaces. Sur « …/… », les deux étages se gonflaient
   mutuellement : onze tirets de part et d'autre pour un chiffre à écrire.



---

## 25. Un bouton « schéma », et des pointillés qu'on remplit — 24 octobre

> « mets un bouton shéma sous le calcul de soustraction et on pourra compléter
> les pointillés et aussi avant de te lancer propose moi plusieurs design pour
> ce schéma avec des résultat entouré »

Trois demandes, et la troisième est une CONSIGNE DE MÉTHODE :

1. **un bouton « schéma »**, sous le calcul — le schéma ne dépend plus du
   bouton « Un indice ». C'est un OUTIL, pas une aide : on l'ouvre quand on
   veut s'en servir, et le demander ne doit pas coûter un indice.
2. **on remplit les pointillés** — les « + …… » deviennent des cases où l'on
   tape. Le schéma cesse d'être une image : il devient le brouillon.
3. **le résultat entouré** — la réponse se détache, comme on l'entoure au
   crayon.

ET « avant de te lancer propose moi plusieurs design ». C'est la première fois
qu'il le demande explicitement, et c'est à retenir : sur ce qui se REGARDE, il
veut choisir avant que ce soit écrit. Les maquettes coûtent une heure ; une
mise en page refaite trois fois en coûte six.



---

## 26. Le choix du dessin, et la pointe qui touche — 24 octobre

> « le C très bien, par contre l'extrémité de la pointe de la flèche arrive sur
> le cercle, tu me fera aussi une version imprimé pour les schémas »

Trois choses dans une phrase :

1. **le C** — « Les bulles », parmi les quatre maquettes. Chaque bond dans une
   bulle colorée au-dessus de sa flèche, et le total dans une pastille entourée
   au bout.
2. **la pointe touche le cercle.** Elle le touchait pour deux raisons qui
   s'ajoutent, et la seconde ne se lit pas dans le code : une pointe SVG
   DÉBORDE du bout de sa courbe. `tools/pointeDuBond.mjs` est né de là.
3. **« une version imprimé pour les schémas ».** Le dessin sur la feuille, cases
   vides, sous chaque soustraction.

Puis, le même jour :

> « et il faut pouvoir écrire dans les bulles »

C'est la demande du 25 relue à l'écran : ses « + …… » étaient restés du texte
mort. Mesuré avant la correction : un `……` écrit en dur, aucun champ. Les
bulles portent maintenant une case où l'on tape une DURÉE — « 40 min »,
« 1 h 25 » —, et non un chiffre : le filtre des cases d'outils, né pour le
tableau de numération, n'en gardait qu'un seul et effaçait la frappe.


---

## 27. Deux schémas à l'écran, et le bouton qu'on retire — 24 octobre

> « petit bug quand on demande l'incide, enlève le bouton shéma finalement »

LA CAPTURE MONTRE LE DÉFAUT ENTIER : sur « 2 h 25 − 20 min », le schéma est
posé DEUX FOIS. Une fois sous l'énoncé — c'est l'indice, qui dépose son dessin
et le laisse —, une fois dans le panneau du bouton « Schéma ». Et les deux ne se
ressemblent pas : celui du haut porte des pointillés morts, celui du bas des
cases où il a tapé « 40 ». Deux dessins de la même chose, dont un seul répond
quand on écrit dedans.

SON ARBITRAGE EST LE BON, ET IL EST PLUS SIMPLE QUE LE MIEN : un seul schéma,
celui que l'indice dépose. Le bouton partait d'une idée juste — ne pas faire
payer un indice pour voir le dessin — mais il a créé un doublon, et un doublon
coûte plus cher qu'un indice.

CE QUI DOIT SURVIVRE DU BOUTON : les cases. « il faut pouvoir écrire dans les
bulles », hier. C'est donc le schéma POSÉ qui devient remplissable.


---

## 28. Les modales étroites sur ordinateur — 25 octobre

> « sur le réglages des exercices c'est écrasé d'ailleurs pourquoi sur ordi la
> fenetre des réglages et si étroite et sur ordi, parfois certains modales sont
> étroites, c'est dommage »

SA CAPTURE MONTRE LE GÂCHIS : la fenêtre fait près de neuf cents pixels de
large, et le contenu tient dans une colonne de trois cents. « COMMENT L'ÉLÈVE
RÉPONDRA, SUR 7 QUESTIONS » s'écrit sur cinq lignes, « QUESTIONS 1 À 3 » sur
deux, et la moitié droite de la fenêtre est vide.

DEUX DEMANDES, PAS UNE. La seconde est la plus importante : « parfois certains
modales sont étroites » — ce n'est pas un défaut d'un panneau, c'est une
habitude du logiciel. Il faut donc MESURER TOUTES les modales sur un écran
d'ordinateur, pas réparer celle de sa capture.


---

## 29. « Heures et Minutes » ne se tape pas — 25 octobre

> « pour les heures et minutes, onne peut taper au clavier, ca semble forcément
> un qcm, »

L'exercice ne déclare qu'une façon de répondre (`answerKinds: ['choice']`), et
le catalogue le monte en bulles. On choisit donc toujours parmi quatre durées.

CE QUE ÇA COÛTE : sur quatre propositions, l'élève qui a mal posé sa retenue
RECONNAÎT la bonne réponse sans jamais l'écrire — et c'est précisément écrire
« 4 h 15 » et non « 3 h 75 » que ce chapitre existe pour apprendre. Le QCM
enseigne à éliminer ; la frappe enseigne à écrire une durée.


---

## 30. « Comment tu réponds » écrasé, et des interrupteurs à dessiner — 25 octobre

> « pour quoi le comment tu réponds est encore écrasé, plutôt que des oui non,
> mets des jolies switch stylisés mais fais moi des propositions d'abord »

DEUX CHOSES, ET LA SECONDE EST UNE CONSIGNE DE MÉTHODE QU'IL RÉPÈTE : « fais
moi des propositions d'abord ». C'est la deuxième fois en deux jours — il l'a
déjà demandé pour le schéma des bonds. Sur ce qui se REGARDE, il veut choisir
avant que ce soit écrit.

1. **le bloc « Comment tu réponds » reste une colonne** alors que le panneau
   s'est élargi : les deux cartes tiennent dans six cents pixels et la moitié
   droite est vide. Élargir le panneau n'a donc pas suffi — quelque chose à
   l'intérieur garde sa propre borne.
2. **les « Oui / Non » deviennent des interrupteurs.** Deux boutons côte à côte
   disent « choisis entre deux valeurs » ; un interrupteur dit « c'est allumé
   ou éteint », ce qui est exactement ce que ces réglages-là sont.


---

## 31. Son choix d'interrupteur — 25 octobre

> « j'aime bien le C »

LE C, C'EST « LE MOT DANS LA PISTE » : « OUI » et « NON » écrits DANS
l'interrupteur, et le mot visible est celui de l'état. Une seule commande à la
place de deux boutons — on garde les deux mots d'aujourd'hui sans garder les
deux boutons.

CE QUE ÇA TOUCHE : un seul endroit du code (`games/configUI.js`), et
43 réglages du catalogue d'un coup.


---

## 32. Le clavier qui ne vient jamais — 25 octobre

> « pour les fractions sur la droite, l'option clavier ne fonctionne jamais,
> est ce le cas pour beaucoup d'exercices. »

DEUX DEMANDES, ET LA SECONDE EST UN RECENSEMENT. Il ne demande pas de réparer
un exercice : il demande COMBIEN sont dans ce cas. C'est la troisième fois en
deux jours qu'il pose la question sous cette forme — les modales étroites, les
réglages écrasés, et maintenant le clavier. Il faut donc mesurer TOUT le
catalogue avant de corriger quoi que ce soit.

CE QU'ON SAIT DÉJÀ : le passage au clavier exige
`Number.isFinite(Number(item.answer))`, ou bien une réponse à plusieurs cases.
Toute réponse qui n'est ni l'un ni l'autre — un mot, une écriture, « 3/4 » —
reste en propositions pour toujours, et le réglage « Autoriser le clavier »
devient un bouton qui ne fait rien.


> « du coup, tu le mets pour tous (attention certains exercices ont parfois
> besoin de la virgule) ? »

PAS POUR TOUS, ET LA LISTE DIT POURQUOI. Sur les 70 où le clavier ne vient
jamais, l'immense majorité ne DOIT pas se taper : une grille de sudoku se
remplit case par case, « pair ou impair » se choisit, un programme Scratch
s'assemble, « [AB) » se trace. Les seuls qui sont dans le même cas que la
droite graduée sont ceux dont la réponse est une FRACTION — deux nombres, donc
deux cases : « Addition de Fractions » et « Multiplier des Fractions ». Les
trois « posées » ont déjà leur propre clavier.

ET LA VIRGULE : elle est déjà décidée par la réponse elle-même
(`numeric.js` : `decimal` vaut vrai dès qu'un morceau n'est pas entier), ou
par l'exercice qui la demande. Sur une fraction, les deux cases sont entières
et la touche ne doit PAS paraître — une virgule sous un dénominateur est une
porte vers une réponse qui n'existe pas. On le mesure plutôt que de le croire.


---

## 33. Quatre demandes et un relevé d'atelier — 26 octobre

Il envoie d'abord un relevé de l'atelier (`atelier-tous-2026-10-26-07-30.html`,
exercice « Plus Petit, Plus Grand… ou Égal »), puis quatre phrases.


### a. « le tout effacer de l'atelier ne fonctionne pas »

UN DÉFAUT, ET IL EST DANS L'OUTIL QUI SERT À MESURER LES AUTRES. Le relevé
qu'il vient d'envoyer porte justement les carnets de treize autres exercices :
il a donc essayé de les effacer, et ils sont toujours là. À MESURER AVANT DE
TOUCHER AU CODE — le bouton existe, sa fenêtre énumère ce qu'elle va retirer,
et le code retire bien les clefs : le défaut est ailleurs que là où on le
croit.


### b. « pour tracer une fonction, ce serait bien de pouvoir aussi avoir des
### questions avec remplissage de tableau »

LE TABLEAU DE VALEURS EST L'ÉTAPE QU'ON SAUTE. Pour tracer, on calcule
d'abord f(−2), f(−1), f(0)… et c'est ce calcul-là qui se travaille. Aujourd'hui
l'exercice demande le tracé (ou la lecture) ; il manque la question d'avant.

### c. « pour diviser par 2 fractions, par défaut mets 2 colonnes pour
### l'impression »

« Diviser par une Fraction » (`frac-division`) : `colonnes` par défaut à 2.
Même demande que pour « La Réciproque de Pythagore », « Le Détour par le
Nombre Rond » et « Réflexe des Signes » — c'est la quatrième fois, et cela
dit quelque chose : un calcul court tient à deux par ligne, et une fiche à une
colonne gâche la moitié de la page.

### d. « de manière générale, les énoncés doivent être plus court, vraiment
### sans exception. On n'a pas à expliquer qu'il faut ranger dans l'ordre
### croissant pour calculer une médiane »

CELLE-LÀ VAUT POUR TOUT LE CATALOGUE, et « vraiment sans exception » est la
partie qui compte. Un énoncé long n'est pas un énoncé généreux : il DONNE la
méthode, et l'exercice ne mesure alors plus rien. « Range les nombres dans
l'ordre croissant, puis trouve la médiane » n'est pas une question, c'est la
correction.

ET LA LIGNE DE PARTAGE EST CLAIRE, ELLE : la méthode appartient à l'INDICE et
au ROBOT, pas à la question. Son propre carnet sur « Moyenne, Médiane,
Étendue » le disait déjà — « quand on demande la médiane, EN INDICE, il faut
dire qu'il faut ranger les nombres dans l'ordre croissant ». Même jour, deux
phrases, aucune contradiction : l'aide se déplie, l'énoncé ne se déplie pas.

À MESURER SUR TOUT LE CATALOGUE, pas à l'œil sur trois exercices.


### Et son carnet, sur l'écran qu'il photographiait

> « Pour les couleurs des lignes dans les tableaux, affiche des pastilles de
> couleur et la possibilité de choisir dans une palette (un select color) »

Suite de sa demande de réglages globaux de tableau (carnet de « Somme ou
Produit ? »). Noté, pas encore fait.


---

## 34. Le Shikaku — 26 octobre

> « Tu pourrais me créer ce jeu là » — avec une capture d'une publicité
> Instagram (« The Almanac »), grille 7 × 6, chronomètre à 02:19.

CE QUE MONTRE LA CAPTURE : une grille où certaines cases portent un nombre.
On y a déjà posé cinq rectangles de couleur — un 5 vertical de 5 × 1, un 9 de
3 × 3, un autre 9 de 3 × 3, un 8 de 4 × 2, un 3 vertical de 3 × 1 — et il
reste des cases grises, dont un 12 et un 3 non encore entourés.

LA RÈGLE, qui ne se lit pas sur l'image mais se déduit : découper TOUTE la
grille en rectangles, chacun contenant exactement UN nombre, et ce nombre est
l'AIRE du rectangle. Aucun chevauchement, aucune case laissée dehors.

POURQUOI C'EST UN BON EXERCICE DE MATHS, et pas seulement un jeu : pour poser
le rectangle d'un 12, il faut connaître les décompositions de 12 en produit de
deux facteurs — 1 × 12, 2 × 6, 3 × 4 — c'est-à-dire ses DIVISEURS. Et l'on
vérifie à chaque coup que longueur × largeur = aire. Division euclidienne,
diviseurs, aire du rectangle : trois notions de sixième et de cinquième dans
un seul geste.

CE QU'IL FAUDRA TRANCHER (pas dans la capture) :
- comment on pose un rectangle au doigt — glisser d'un coin à l'autre, ou
  taper deux coins ;
- la taille des grilles et leur progression ;
- s'il s'imprime (il s'imprime très bien : c'est un jeu de papier à l'origine).

ET LA LIGNE ROUGE NE S'Y OPPOSE PAS : on ne trace rien à la règle ni au
compas, on découpe une grille de cases — le même geste que le Sudoku ou le
Strimko, qui vivent déjà dans le logiciel.


---

## 35. Les six jeux de la nuit — 26 octobre

> « Ah oui tout est une excellente idée, tu me les fais tous, avec des grilles
> faciles, que ca fonctionne sur ordi, tablette et téléphone. Tu peux faire
> les 6 cette nuit, je regarde demain matin. »

LES SIX, dans l'ordre où je les propose et où il les accepte : le Kakuro, le
Yohaku, le Suguru, les Gratte-ciel, le Chemin des Nombres, le Jeu des
Allumettes.

TROIS CONSIGNES DANS SA PHRASE, et les trois comptent :

- « AVEC DES GRILLES FACILES ». Le réglage par défaut de chacun doit être le
  plus accessible, pas le moyen. Un élève qui ouvre un jeu neuf doit le
  RÉUSSIR la première fois, sinon il ne l'ouvre pas une seconde.
- « SUR ORDI, TABLETTE ET TÉLÉPHONE ». Donc mesuré dans les trois largeurs,
  pas seulement sur l'écran où je travaille. 390 × 844 est le plus dur : la
  grille, la palette, les boutons et l'avis doivent tenir sans défilement.
- « CETTE NUIT ». Donc une seule activité partagée plutôt que cinq copies :
  cinq de ces jeux sont la même chose — une grille de cases où l'on écrit des
  nombres — et ne diffèrent que par ce qui est dessiné AUTOUR. Le sixième,
  les allumettes, n'est pas une grille du tout.


---

## 36. Deux jeux de plus — 27 octobre

> « tu penses à d'autres jeux de logique et mathématique ? »
>
> puis, sur six propositions : « fais allumettes, la traversée »

IL EN CHOISIT DEUX SUR SIX, et le choix est intéressant : ce sont les deux
qui ne sont PAS des grilles. Le catalogue en comptait déjà dix-neuf.

**LES ALLUMETTES À DÉPLACER.** « Déplace UNE allumette pour que l'égalité
devienne vraie. » Rien à voir avec Le Jeu des Allumettes du 26, qui est un
Nim : ici on lit une égalité fausse écrite en chiffres à sept segments, et on
la répare. Ça travaille la lecture d'une égalité et le calcul mental.

**LA TRAVERSÉE.** Le loup, la chèvre et le chou. Planifier une suite de
coups, revenir en arrière quand on s'enferme. Je l'avais classé « plus proche
du jeu que des mathématiques » ; il le prend quand même, et il a sans doute
raison — c'est un parcours dans un graphe d'états, et c'est ce qu'on fait
sans le dire chaque fois qu'on cherche.

CE QUE LES DEUX PARTAGENT, et ce qui décidera de leur qualité : **la solution
n'est pas unique de la même façon.**

- Pour les allumettes, elle DOIT l'être. Deux réparations possibles, et
  l'élève qui trouve l'autre est compté faux — le même défaut que la grille
  de kakuro à deux solutions, corrigé la veille.
- Pour la traversée, elle ne doit PAS l'être. Plusieurs chemins mènent à
  l'autre rive, et les compter faux serait absurde. Ce qui se garde ici, ce
  n'est pas l'unicité mais l'EXISTENCE : un scénario sans solution est un
  piège, et le minimum de traversées doit être su pour pouvoir le dire.

TROIS CONSIGNES REPRISES DE LA VEILLE, qu'il n'a pas eu à répéter : réglage
par défaut le plus facile, mesuré en 390 × 844 comme sur ordinateur, et ça
s'imprime.


---

## 37. Un pendu mathématique — 27 octobre

> « J aimerai bien aussi un pendu mathématiques avec des mots mathématiques »

LE JEU EST CONNU DE TOUS, donc rien à expliquer à un élève — c'est son plus
grand avantage et il ne faut pas le gâcher en compliquant la règle.

CE QU'IL FAUT DÉCIDER, ET QUI NE VA PAS DE SOI :

- **D'OÙ VIENNENT LES MOTS.** Le logiciel a déjà un vocabulaire
  mathématique — les Anagrammes, les Mots Croisés, le Mot Juste en vivent.
  S'il est classé par niveau et porte des définitions, le pendu doit s'en
  servir : un deuxième vocabulaire qui dérive du premier, c'est deux endroits
  à corriger quand un mot est mal défini.
- **CE QU'ON DESSINE QUAND ON SE TROMPE.** « Pendu » dit une potence et un
  pendu. Dans un logiciel pour des élèves de onze ans, cela se discute — et
  c'est un choix de dessin, donc exactement ce sur quoi il demande des
  propositions d'abord. On lui montre plusieurs décors et c'est lui qui
  tranche.
- **LA DÉFINITION EST-ELLE DONNÉE ?** Sans elle, le pendu ne travaille que
  l'orthographe. Avec elle, il travaille le VOCABULAIRE — « quadrilatère dont
  les diagonales se coupent en leur milieu » —, et c'est là qu'il devient un
  exercice de mathématiques plutôt qu'un jeu de lettres.

ET IL DOIT S'IMPRIMER, comme tout le reste : le mot en tirets, la définition,
et l'alphabet à rayer.


---

## 38. « je préfère la deuxième image » — le Kakuro, 27 octobre

> Deux captures côte à côte : la grille d'AtoutMath, et une grille téléchargée.
> « ca ce sont les tiens, ca c'est une que j'ai téléchargé, je préfère la
> deuxième images »

IL NE DIT PAS CE QU'IL PRÉFÈRE, IL MONTRE. C'est à moi de lire les deux
images et de nommer les différences — et il y en a quatre, dont une qui
explique presque tout.

1. **TOUTE CASE NOIRE PORTE UNE DIAGONALE** dans la grille téléchargée, même
   celles qui ne portent aucune somme. Chez moi, seules les cases à somme en
   ont une : les autres restent des carrés noirs pleins, et comme elles sont
   nombreuses, la grille se lit comme une tache noire avec quelques cases
   blanches dedans. C'est LA différence qui saute aux yeux.

2. **LA GRILLE EST BEAUCOUP PLUS DENSE.** Onze cases blanches sur vingt-cinq
   chez eux, sept sur vingt-cinq chez moi. Je l'avais d'ailleurs signalé moi-
   même la veille — « le plateau trop noir du Kakuro facile » — et il n'avait
   pas répondu ; la capture répond.

3. **LES SOMMES SONT PLUS PETITES ET PLUS SERRÉES DANS LEUR COIN.** Chez moi
   elles occupent presque la moitié de la case.

4. **LE NOIR EST PLUS FRANC ET LE QUADRILLAGE PLUS FIN.**

CE QUI NE CHANGE PAS, et c'est bon à vérifier : la somme de la LIGNE s'écrit
au-dessus de la diagonale (en haut à droite), celle de la COLONNE en dessous
(en bas à gauche). Les deux grilles sont d'accord — la correction de la veille
était la bonne.


---

## 39. Glisser-déposer les chiffres — 27 octobre

> « il faudrait dans les deniers jeux que tu as fait pouvoir aussi drag
> dropper les chiffrres et nombres »

« LES DERNIERS JEUX » : les cinq grilles du 26 octobre — Kakuro, Yohaku,
Suguru, Gratte-ciel, Chemin des Nombres — qui partagent toutes l'activité
`grilleNombres`. Ce sont elles qui ont des chiffres à poser. Une seule
activité à corriger, donc, et c'est pour cela qu'elle avait été écrite une
seule fois.

LE MOT QUI COMPTE DANS SA PHRASE EST « AUSSI ». Il ne demande pas de
remplacer la saisie existante — toucher une case puis taper, ou toucher un
jeton — mais d'AJOUTER une troisième façon de faire. On garde donc tout, et
le glisser vient en plus.

CE QUE J'AI ÉCRIT NOIR SUR BLANC IL Y A DEUX JOURS, et qu'il faut relire
avant de se lancer : « glisser sur un téléphone demande de viser pendant
qu'on bouge, ce qu'un élève de sixième rate une fois sur trois ». Je le
pensais, et je le pense encore pour un glisser qui REMPLACE le toucher. Comme
troisième chemin, à côté des deux autres, l'objection tombe : celui qui rate
son glisser touche, et celui qui préfère glisser glisse. C'est d'ailleurs le
geste des jeux auxquels les élèves jouent sur leur téléphone.

À MESURER AVANT DE CROIRE QUE ÇA MARCHE :
- au doigt, en 390 px, où la cible est petite ;
- qu'un glisser raté ne CASSE rien — la case doit rester comme elle était ;
- que le toucher et le clavier marchent encore exactement comme avant.


---

## 40. Les Dessins Gradués — 27 octobre

> Quatre captures d'une publication « Profs de maths » : des « Dessins
> Gradués ». « Tu pourrais créer ce genre d exercice pour vec des dessins
> simplifiées pour téléphone portable et évidemment on peut relier les
> points etc… »

CE QU'EST L'EXERCICE, lu sur la capture qui porte la consigne :

> « Pour découvrir le dessin gradué, vous devez placer les points A, B, C…
> selon les indications du tableau. Par exemple, le point A est sur la
> première ligne et son abscisse est 2. Quand vous aurez placé tous les
> points : tracez les segments […]. Tracez puis coloriez l'intérieur des
> polygones : ACGHSJIFEBD en rouge ; GMN en jaune ; […] »

Une dizaine de droites graduées empilées, CHACUNE AVEC SON ÉCHELLE — 0 à 10,
0 à 1, 0 à 100, 1 à 2, 10 à 30, 100 à 150, 19 à 20, 3 à 33, 7,1 à 7,2. On
place une quarantaine de points, on relie, on colorie, et un coq, une
citrouille ou une fleur apparaît.

CE QUE ÇA TRAVAILLE, ET POURQUOI C'EST EXCELLENT : la même abscisse est
demandée de six façons différentes — « 0,23 », « trente centièmes »,
« 4/10 », « 17 + 13 », « quatre dizaines », « le double de 10 ». L'élève ne
lit pas une droite graduée, il lit NEUF droites graduées d'échelles
différentes, et c'est là que tout se joue : placer 0,4 sur une droite de 0 à 1
et 40 sur une droite de 0 à 100, c'est le même geste et deux nombres
différents.

SES DEUX CONSIGNES, et elles commandent tout le reste :

- **« DES DESSINS SIMPLIFIÉS POUR TÉLÉPHONE PORTABLE ».** Les modèles de la
  publication ont neuf à douze droites et quarante points. Sur 390 px, une
  droite touchable demande ses 44 px de haut et ses graduations ne peuvent
  pas être à trente pixels l'une de l'autre. Donc : moins de droites, moins
  de graduations, moins de points — et des dessins pensés pour ça, pas des
  dessins de feuille rétrécis.
- **« ON PEUT RELIER LES POINTS ».** Relier, oui. Mais la LIGNE ROUGE dit :
  « je ne veux pas de construction géométrique avec des outils virtuels ».
  Relier des points nommés dans un ordre donné n'est pas une construction à
  la règle et au compas — c'est suivre une liste, comme « Relie les points »
  et « Le Point à Point » qui sont déjà au catalogue. ET LE PARTAGE EST
  CLAIR : l'élève PLACE les points, c'est là qu'est la mathématique ; le
  dessin, lui, se trace tout seul au fur et à mesure. C'est la récompense,
  pas le travail.


## 41. Les arbres de calculs — 27 octobre

Rémy envoie une capture d'un fil du « coin boulot des profs de mathématiques ».
Une collègue y demande :

> « Savez-vous où je peux trouver ces types d'arbres de calculs "éditables"
> (avant que je ne me lance sur leur fabrication chronophage ….) ? »

Une seule réponse sous le fil, et elle dit tout du besoin : « Latex… Le super
package ProfCollege de Christophe Poulain ». Autrement dit : **pour obtenir
un arbre de calculs à ses nombres, il faut aujourd'hui écrire du LaTeX.**

Et Rémy, en une ligne :

> « Et ce genre d exercice »

CE QU'EST L'EXERCICE, lu sur la capture (exercice 57 d'un manuel) :

> **1. Recopier et compléter.** — deux arbres, a. et b.
>
> **2. Pour chacun des arbres ci-dessus, écrire l'expression « en ligne »
> correspondante.**

L'arbre a. : −0,6 et −5 entrent dans un ×, le résultat et −0,4 dans un +,
tandis que −8 et 2 entrent dans un − ; les deux résultats entrent enfin dans
un ×, et la dernière case est ROUGE. L'arbre b. fait de même avec −7 et −3,
puis −0,8, puis −5,5 et −10,5, et finit sur une division.

Cinq nombres, quatre opérations, quatre étages. Les cases bleues du haut
portent les nombres donnés ; toutes les autres sont VIDES, et c'est ce que
l'élève remplit, du haut vers le bas.

CE QUE ÇA TRAVAILLE, ET CE N'EST PAS LE CALCUL. Un élève de cinquième sait
faire −0,6 × (−5). Ce qu'il ne sait pas faire, c'est écrire en UNE ligne un
calcul qui a une forme d'arbre : il oublie les parenthèses, et
`(−0,6 × −5 + −0,4) × (−8 − 2)` devient `−0,6 × −5 + −0,4 × −8 − 2`, qui ne
vaut pas la même chose. L'arbre rend visible ce que les parenthèses disent —
c'est le même objet vu de deux façons, et la question 2 demande exactement
de passer de l'une à l'autre.

CE QUI COMMANDE LA RÉALISATION :

- **LE PAPIER D'ABORD.** « Recopier et compléter » est une consigne de
  photocopie, et la demande d'origine est celle d'un arbre ÉDITABLE — c'est-
  à-dire d'une fiche qu'on règle et qu'on imprime. Le rendu imprimé n'est
  pas un supplément ici : c'est la moitié de la demande.
- **LES DEUX QUESTIONS, PAS UNE.** Compléter l'arbre, puis écrire
  l'expression en ligne. La seconde est celle qui apprend quelque chose, et
  c'est aussi la plus dure à corriger : une expression juste s'écrit de
  plusieurs façons.
- **ET SUR UN TÉLÉPHONE.** Cinq cases en haut, quatre étages : il faut que
  cela tienne dans 390 px, et qu'on puisse taper un nombre négatif à
  virgule dans une case.


## 42. La Traversée : « ça fait vieillot de fou » — 27 octobre

Rémy, capture de l'écran de La Traversée à l'appui :

> « ca fait vieillot de fou ! et il faudrait pouvoir dragdropper »

DEUX DEMANDES, ET LA PREMIÈRE EST LA PLUS DURE. Le glisser-déposer se
fabrique ; « vieillot », non — il faut d'abord comprendre ce qui fait
vieillot, sinon on refait la même chose en d'autres couleurs.

CE QUE LA CAPTURE MONTRE, en regardant froidement :

- **Tout a le même poids.** Un cadre blanc à filet gris clair pour la
  scène, des cartes blanches à filet gris clair pour les personnages, un
  carré en pointillés pour la barque. Trois objets de natures différentes,
  dessinés de la même façon. L'œil n'a aucune prise.
- **La rivière n'est pas de l'eau**, c'est une bande lavande. Rien ne
  coule, rien ne sépare vraiment — on dirait une colonne de tableau.
- **La barque n'est pas une barque**, c'est un carré en pointillés, qui est
  le dessin universel de « zone de dépôt vide » dans un formulaire. Et
  c'est bien le problème : l'écran ressemble à un formulaire.
- **Les personnages sont des étiquettes.** Emoji de 24 px + texte gras à
  gauche : c'est la ligne d'une liste, pas un pion qu'on déplace.
- **Rien ne dit qu'on peut agir.** Pas d'ombre, pas de relief, pas de
  poignée — donc rien n'appelle le doigt, et c'est exactement ce que la
  seconde demande vient corriger.

CE QUE LE GLISSER-DÉPOSER CHANGE, AU-DELÀ DU CONFORT : embarquer devient un
GESTE, et c'est le geste qui raconte l'énigme. Cliquer une étiquette puis
un bouton « Traverser », c'est remplir un formulaire ; prendre la chèvre et
la poser dans la barque, c'est jouer. Le dépôt existe déjà dans le dépôt —
les jetons de la Grille de Nombres ont été faits le matin même (v1111) — et
la règle qui s'y est payée vaut ici aussi : **tout élément qui porte un
glisser doit avaler le clic qui suit**.

ON NE SE LANCE PAS : Rémy a dit une fois pour toutes, à propos des schémas
puis des interrupteurs, « fais moi des propositions d'abord ». Trois
maquettes, donc, avant une ligne de code définitif.

## 43. Les allumettes : « fais des vraies allumettes » — 27 octobre

Rémy, capture de l'écran des Allumettes à l'appui, envoyée deux fois :

> « fais des vraies allumettre et les horizontals en haut et en bas sont un
> peu décales. Il fuadrait pourvoir les prendre et les glisser »

TROIS DEMANDES DANS UNE PHRASE, et la deuxième explique la première.

**Les horizontaux décalés.** Il a raison, et la cause est plus profonde que
les marges. Les bâtons étaient dessinés en POURCENTAGES DE LEUR ZONE : les
horizontaux occupaient de 12 % à 88 % de la largeur de la case, les
verticaux débordaient de 34 % en haut et en bas de la leur. Deux familles,
deux repères, donc des coins qui ne se ferment pas. Aucun réglage de marge
n'y pouvait rien : **la vraie cause est le FORMAT de la case**. Un chiffre
à sept segments fait d'allumettes toutes de la même longueur est exactement
deux fois plus haut que large — un horizontal mesure la largeur, un
vertical la demi-hauteur. La case était en 1 / 2,5.

**De vraies allumettes.** Un segment gris à bouts ronds n'est pas une
allumette : il lui manque le bois, le reflet et surtout la TÊTE. Et la tête
n'est pas un ornement — c'est elle qui dit que l'objet a un sens, donc
qu'on peut le retourner, donc qu'il est posé et non dessiné.

**Les prendre et les glisser.** Même demande que sur La Traversée, le même
jour : le jeu est un jeu de GESTES. Toucher un segment pour l'allumer, cela
coche une case ; prendre une allumette et la poser ailleurs, cela joue.

CE QUE LA MESURE A AJOUTÉ, et que la capture ne montrait pas : les sept
zones de toucher se recouvraient de treize pixels — la feuille de style
impose 44 px de haut à tout bouton de l'aire de jeu —, si bien qu'un doigt
qui visait le segment du milieu enlevait celui du haut. Vingt-quatre paires
fautives, comptées par la sonde. Il n'en avait rien dit ; il aurait fini
par le dire.

## 44. Le Pendu : « les dessins ne sont vraiment pas beaux » — 27 octobre

> « les dessins pour le pendu ne sont vraiment pas beaux »

C'EST VRAI, ET C'ÉTAIT PRÉVISIBLE. Les trois décors étaient écrits au trait
noir — `currentColor`, 3,5 d'épaisseur, bouts ronds — parce que le fichier
leur demandait d'être « lisibles en noir, puisqu'ils s'impriment aussi ».
Or **ils ne s'impriment pas** : la fiche du Pendu laisse un CADRE VIDE, et
c'est l'élève qui dessine — « Rien ne remplace le geste ». La contrainte
qui a appauvri les trois dessins ne correspondait à rien. Un décor qui ne
vit qu'à l'écran peut être en couleur, comme la rivière de La Traversée est
bleue et son herbe verte.

TROIS MAQUETTES lui ont été soumises, les sept états de chacune côte à
côte, avec un défaut dit franchement sur la troisième : la fusée ne change
pas entre une et cinq erreurs, seuls ses voyants changent. Sa réponse :

> « Les 3, et on peut choisir »

DONC LES TROIS SONT CONSTRUITES, et le réglage « Le dessin des erreurs »
qui existait déjà les offre. La potence reste au catalogue, redessinée avec
le même soin : la refuser d'autorité serait décider à la place du
professeur. Et le défaut annoncé sur la fusée est corrigé au passage — sa
flamme décroît à chaque erreur, de sorte que **deux états voisins diffèrent
toujours en deux endroits**, pas seulement par un voyant.

## 45. La Traversée, deuxième passe — 27 octobre

> « pour la riviève, fais un ba[t]eau plus petit et une rivière plus large
> et qu'on voit le transport et que ceux qui sont restés ensemble et qui
> sont incompa[t]ibles soit "clignotant" en rouge et que le texte en
> dessous reste plus longtemps »

CINQ DEMANDES, ET LA TROISIÈME EST UN DÉFAUT, PAS UN GOÛT.

**« qu'on voit le transport ».** La barque ne transportait personne. Dans
`traverser()`, `dansBarque` était vidé AVANT que l'animation ne commence :
la coque glissait d'une rive à l'autre **vide**, pendant que les passagers
réapparaissaient d'un coup sur la rive d'arrivée. Les quatre dixièmes de
seconde de transition existaient, le voyage non. C'est le genre de défaut
qu'aucune épreuve ne voit — l'état final est juste — et qu'on ne trouve
qu'en REGARDANT l'écran pendant qu'il bouge.

**« un bateau plus petit et une rivière plus large ».** La barque occupait
80 % de la largeur de la rivière : ce n'est pas une barque sur une rivière,
c'est un bac qui touche les deux berges. Ce qui limite la réduction est
connu et se calcule : deux passagers dans la coque, chacun devant rester
atteignable au doigt.

**« clignotant en rouge ».** Quand ça tourne mal, on écrivait le nom des
deux coupables dans une phrase, sous la scène. Il faut quatre secondes pour
lire une phrase et retrouver les deux pastilles ; il en faut zéro pour voir
clignoter. Et c'est le moment où l'élève apprend le plus : on lui montre la
conséquence, pas un bouton gris.

**« que le texte en dessous reste plus longtemps ».** Deux cas, et les deux
étaient fautifs. Le message d'échec disparaissait au bout de 2,2 s, soit
moins que le temps de le lire. Et surtout, TOUT message était effacé au
repeint suivant : « La barque ne porte pas un adulte avec quelqu'un »
s'affichait, on touchait ailleurs, et il n'avait jamais existé.

## 46. L'Enquête « fait vraiment vieux » — 28 octobre

Rémy, capture d'un jeu du commerce à l'appui — « La citrouille cachée »,
une maison dessinée où l'on pose des personnages d'après des indices :

> « Ce jeu ressemble à l'enquête mais l'enquête fait vraiment vieux. On
> pourrait avoir cette présentation ou la présentation avec tous les
> indices il faudrait qqch de plus visuel »

IL A RAISON, ET CETTE FOIS LA COMPARAISON EST SOUS LES YEUX. Les deux
écrans font la même chose ; en les regardant côte à côte, quatre
différences se nomment, et aucune n'est une question de goût.

**1. Rien n'est dessiné.** Notre plan est fait de rectangles pastel unis
avec le nom du lieu écrit en petit dans le coin. Le sien dessine le SOL —
des lames de parquet, un carrelage à quatre points, de la pierre — et pose
le nom du lieu sur une étiquette blanche. Un rectangle de couleur avec du
texte dans le coin, c'est un tableur ; un sol qui change de matière, c'est
une maison.

**2. Les personnages n'ont pas de visage.** Chez nous, cinq pastilles de
texte — « Ismaël », « Jade », « Chloé ». Chez lui, cinq PORTRAITS, et le
choisi porte un cadre orange. Une pastille de texte est un champ de
formulaire ; un portrait est quelqu'un. Et c'est l'élève qui doit dire
« Jade est au nord de Noé » : il faut qu'il les voie.

**3. Les repères sont du texte dans un coin.** « 📌 le distributeur d'eau »
tient sur trois lignes dans une case de 95 px, en gris de 9 px. Chez lui,
c'est une pierre tombale, un fauteuil, un pot de fleurs — dessinés. Or
l'indice dit « à côté d'une pierre tombale » : l'objet est un ACTEUR de
l'énigme, pas une légende.

**4. Les indices sont une liste numérotée.** Sept phrases longues, en
colonne, toutes de la même couleur. Son jeu n'en montre qu'un, en grand, et
l'on tourne les pages. C'est la deuxième branche de sa phrase : « cette
présentation OU la présentation avec tous les indices » — autrement dit,
les deux l'intéressent, à condition que l'indice soit VU et pas seulement lu.

ET UNE CINQUIÈME, qu'il n'a pas demandée mais que sa capture montre : son
jeu a un outil **Croix**. On peut marquer « ce n'est pas ici », ce qui est
exactement le geste de la déduction. Nous n'avons que « Placer » : l'élève
ne peut écrire que ce qu'il a conclu, jamais ce qu'il a éliminé — alors que
l'on résout cette énigme en éliminant. Sur le papier, il RATURE ; à
l'écran, non.

ON NE SE LANCE PAS : « fais moi des propositions d'abord ».

## 47. Quatre jeux qu'on manipule — 29 octobre

Rémy, après avoir demandé « penses tu à d'autres jeux, d'autres énigmes que
l'on manipule ? » et reçu sept propositions :

> « j'aime bien les transvasements, le pliage, les pentaminos, le puzzle,
> il faut que ce soit beau, facile »

QUATRE RETENUS SUR SEPT, et deux mots de cahier des charges qui valent le
reste de la phrase : **beau** et **facile**.

« BEAU » N'EST PAS UNE POLITESSE, c'est la leçon des trois derniers jours.
« ca fait vieillot de fou » pour La Traversée, « les dessins ne sont
vraiment pas beaux » pour le Pendu, « l'enquête fait vraiment vieux » pour
L'Enquête : trois fois le même retour sur trois écrans écrits sans qu'on
lui montre rien d'abord. Les quatre jeux qui suivent sont NEUFS et donc
entièrement visuels — on fait donc la maquette AVANT, pas après.

« FACILE » EST UNE CONTRAINTE MATHÉMATIQUE, pas d'interface. Les
pentaminos complets, c'est douze pièces et soixante cases : un élève de
sixième n'y arrive pas, et un jeu qu'on ne réussit pas la première fois ne
se rouvre pas — c'est sa consigne du 26 octobre. Chacun des quatre doit
donc avoir un premier niveau qu'on gagne du premier coup.

CE QUE CHACUN TRAVAILLE, et c'est à cela qu'ils se jugent :

- **Le puzzle des aires** — on recouvre une figure avec les morceaux d'une
  autre. Pythagore se DÉMONTRE avec les doigts, et la même mécanique sert
  pour (a + b)², pour l'aire du parallélogramme, pour celle du triangle.
- **Les transvasements** — mesurer 4 L avec un bidon de 5 et un de 3. Ce
  qui est atteignable est exactement ce que le PGCD autorise, et l'élève le
  découvre en versant, pas en l'apprenant.
- **Le pliage et les trous** — on plie, on perce, on prévoit le dépliage.
  C'est la symétrie axiale, en prévision plutôt qu'en constatation.
- **Les pentaminos** — faire tenir des pièces dans un rectangle. Aire,
  symétrie, et l'art d'éliminer.

AUCUN NE TOUCHE LA LIGNE ROUGE : on déplace des pièces données, on ne trace
rien à la règle ni au compas.

### Son arbitrage, devant les quatre maquettes — 29 octobre

> « enlève les aires, pour les transvasement, il faudra faire du drag drop
> plutôt, le pliage enlève, les penamios, ca me va »

DEUX JEUX SUR QUATRE, et une correction d'interface.

**Les aires et le pliage sont retirés.** Il ne dit pas pourquoi et ce n'est
pas à deviner : ce sont les deux qui demandaient à l'élève de PRÉVOIR avant
de manipuler — recouvrir une figure qu'on ne voit pas encore, placer des
trous qu'on n'a pas encore dépliés. Les deux qu'il garde se jouent en
manipulant d'abord et en comprenant après. C'est peut-être la vraie ligne,
et on la note sans la lui faire dire.

**Les transvasements se joueront au GLISSER.** La maquette proposait un
mode « Verser » puis deux touchers — c'est-à-dire un formulaire à trois
temps. Prendre un bidon et le pencher sur l'autre, c'est UN geste, et c'est
le geste qu'on fait vraiment. Même leçon que La Traversée le 27 : « il
faudrait pouvoir dragdropper ».

**Les pentaminos sont validés tels quels** : « ca me va » sur la maquette,
donc quatre pièces dans un 4 × 5 pour commencer, le biseau sur la
silhouette, Tourner et Retourner dans la barre du bas.

ET UNE DISSECTION QUI N'EXISTAIT PAS, trouvée avant lui. La première
maquette des aires montrait cinq morceaux dont l'aire tombait juste —
9 + 4 + 6 + 4 + 2 = 25 — et qui ne pavaient RIEN. Un solveur de dix lignes
l'a dit en deux cents millisecondes. Le jeu est retiré, mais la leçon
reste : **une figure dont on n'a pas posé les morceaux n'est pas une
figure, c'est un espoir.**

## 48. « 4 litres avec un seau de 3 et un de 5 » — 29 octobre

> « Tu as mis aussi l'énigme comment faire 4 litres avec un seau de 3 et un
> seau de 5 litres »

OUI, ET C'EST MESURÉ — mais pas assez souvent. La paire 5 / 3 est bien au
niveau 1, et 4 L en est une cible servable (six gestes, donc au-dessus du
seuil de trois). Sur soixante tirages, « 5/3 → 4 » sort CINQ fois : une
fois sur douze.

POUR N'IMPORTE QUELLE AUTRE ÉNIGME, UNE FOIS SUR DOUZE SERAIT BIEN. Pour
celle-là, non : c'est la plus racontée de toutes, celle que l'élève a
peut-être déjà entendue, et surtout celle qui fait le mieux comprendre la
règle du jeu — remplir le 5, le verser dans le 3, il reste 2 ; vider le 3,
y mettre les 2 ; remplir le 5, compléter le 3 avec 1, il reste 4. Six
gestes qui montrent les trois gestes possibles.

ELLE DEVIENT DONC L'ÉNIGME D'OUVERTURE : le premier tirage du niveau 1 est
toujours celui-là, et la rotation habituelle reprend ensuite. Un élève qui
ouvre le jeu rencontre la célèbre, puis découvre les autres.

ON NE CODE PAS SA SOLUTION EN DUR pour autant : le nombre de gestes reste
calculé par le parcours en largeur, comme pour toutes les autres. Une
énigme dont on écrirait la réponse à la main serait la seule du fichier
que rien ne vérifie.

### Et en la posant, deux défauts qu'elle a révélés

L'ÉNIGME D'OUVERTURE A SERVI DE RÉVÉLATEUR. Une fois 5 / 3 → 4 L fixée au
premier bloc, la fiche imprimée a montré « il faut 4 L » DEUX FOIS de
suite. On a donc mesuré la feuille entière, par le chemin qu'elle emprunte
vraiment — une graine par bloc, et non une seule pour toute la page :

```
200 feuilles de quatre énigmes, niveau 1
   au moins deux fois la même quantité : 163  (82 %)
   et « 5/3 → 4 » DEUX FOIS sur la même page
```

**Premier défaut : une épreuve verte qui ne gardait rien.** « Deux énigmes
de suite ne se ressemblent pas » tirait les deux énigmes AVEC LA MÊME
GRAINE et ne changeait que le rang. Elle restait verte pendant que la vraie
feuille répétait. Elle a été réécrite pour passer par le générateur, une
graine par bloc, et par le canal `themesExclus` que les fiches tiennent
ouvert depuis les logigrammes.

**Second défaut, trouvé en réparant le premier : deux familles de bidons
mortes.** Le niveau 2 annonçait six familles ; 9 L / 6 L et 12 L / 8 L n'en
portaient AUCUNE. Avec 9 et 6 on ne mesure que des multiples de 3, donc la
seule cible est 3 L — et elle s'obtient en deux gestes, sous le seuil de
trois. Elles n'étaient jamais servies : le niveau tournait sur quatre
familles, et une feuille de six blocs devait forcément en répéter une. Le
niveau 3 avait le même manque, avec cinq triplets pour six blocs.

Les deux niveaux portent maintenant huit familles chacun, et une garde
COMPTE les énigmes de chaque ligne — une liste trop courte ne se voit pas
en la lisant.

```
feuilles de 4 blocs    deux fois la même énigme   les mêmes bidons   la même cible
   avant                      82 %                     fréquent          67 %
   après                       0 %                        0 %            10 %
```

## 49. Les Pentaminos — trois remarques — 30 octobre

> « pour les pentaminos, il faut les icones sur les figures et il laisse des
> traces sur le plateau, j'aimerai que la pièce bouge librement sur
> l'espace. suis je clair ? »

Trois choses, dans l'ordre où il les dit :

1. **« les icones sur les figures »** — à éclaircir. Les commandes de
   rotation et de retournement sont aujourd'hui dans une barre à part ;
   il les veut vraisemblablement SUR la pièce elle-même.
2. **« il laisse des traces sur le plateau »** — un défaut d'affichage : la
   pièce déposée, prise, ou traînée laisse quelque chose derrière elle.
   À mesurer, pas à supposer.
3. **« la pièce bouge librement sur l'espace »** — elle doit suivre le
   doigt partout, et non sauter de case en case.

**Arbitrage, 30 octobre.** « Les icônes sur les figures » = **les commandes
sur la pièce** : tourner et retourner collés à la pièce choisie, au lieu de
la barre en bas. « Bouge librement » = **elle ne doit pas sauter** — elle
suit le doigt depuis l'endroit exact où on l'a prise, et continue de se
poser sur les cases au lâcher, le puzzle ayant besoin de la grille.

**Les traces, mesurées et photographiées** (`tools/tmp/pn-traces.png`) :
pendant qu'on promène une pièce, **douze des vingt cases** du plateau
restaient roses à bord rouge derrière elle. La cause tient en une ligne :
`viser()` enlevait la classe `pn-visee` à chaque mouvement, mais jamais
`pn-visee--non`, qui est stylée toute seule dans le CSS. Chaque position
refusée laissait donc sa marque, et elles s'accumulaient. Au lâcher, le
plateau se repeint et tout disparaît — c'est pourquoi ni la sonde ni les
épreuves ne l'avaient vu : **elles ne regardaient que l'état d'arrivée**.

### Précision du 30 octobre : le plan de travail

> « en fait je voyais vraiment des pièces libres qui peuvent aller n'importe
> tout mais qui reste magnétique sur la grille à remplir et quand on clique
> sur un bouton ca ne tourne inverse que la pièce qu'on manipule »

J'AVAIS CHOISI LA MAUVAISE MOITIÉ. À la question « elle se pose où je
veux ? », j'avais mis en garde — « le rectangle ne peut alors plus se
vérifier tout seul » —, et c'était FAUX : une pièce aimantée est posée sur
des cases comme avant, et une pièce laissée dehors n'est simplement pas
comptée. Le rectangle se vérifie exactement pareil. La mise en garde a
coûté un aller-retour.

**Ce qu'il voit** : un plan de travail, la grille au milieu. Les pièces y
vivent où on les laisse — à côté, en dessous, en attente — et **elles
s'aimantent dès qu'elles arrivent sur la grille**. Il n'y a plus un bac
d'un côté et un plateau de l'autre : il y a une table, et un cadre dessus.

**Et le bouton n'agit que sur la pièce qu'on manipule** — c'est le cas
depuis que les commandes sont portées par la pièce choisie. On le garde, et
on le mesure.

## 50. L'énigme des cavaliers — 31 octobre

> « j'aimeri bien aussi cette enigme » *(avec la photo d'un livre d'énigmes :
> seize petits échiquiers 3 × 3, cavaliers rouges et bleus, et la légende
> « Sixteen moves is the minimum. Note that the knights have to move around
> in a cycle in the same direction. »)*

C'est le **problème de Guarini**, posé en 1512 : quatre cavaliers aux quatre
coins d'un damier 3 × 3, deux d'une couleur et deux de l'autre, et il faut
les échanger. La case du milieu ne sert à rien — aucun saut de cavalier n'y
mène ni n'en part.

CE QU'IL Y A DERRIÈRE, et c'est pour cela que l'énigme vaut la peine : les
huit cases du pourtour, reliées par les sauts du cavalier, forment **un seul
cycle**. Les cavaliers y tournent comme des perles sur un collier et ne
peuvent jamais se dépasser. Échanger les deux paires, c'est donc faire un
quart de tour à tout le monde : quatre cavaliers × quatre pas = seize coups,
et c'est le minimum. C'est un raisonnement de graphe, fait avec les mains.

## 51. Deux défauts dans l'espace professeur — 31 octobre

> « quand on met role de l'étape jeu de récompense et que je mets l'apercu
> (en mode professeur), il me montre le monde avec tous les exercices et non
> le jeu »

> « Quand je change le nom d'une épreuve ca le duplique et surtout le nom de
> la séance dans l'onglet la classe, le nom ne change pas tout de suite »

Trois choses à mesurer, pas à supposer :
1. l'aperçu d'une étape dont le rôle est « jeu de récompense » montre le
   monde et non le jeu ;
2. renommer une épreuve la **duplique** — c'est le plus grave des trois,
   parce qu'il salit ses données ;
3. et le nom de la séance ne se rafraîchit pas tout de suite dans l'onglet
   « La classe ».

**Vu en corrigeant, et laissé exprès.** L'aperçu d'une étape affiche en haut
« Étape 1 sur 3 » alors qu'il montre la troisième. Ce n'est pas nouveau : le
fil de séance compte les étapes FAITES (`filSeance.js`, « Étape faites + 1 »),
ce qui est juste pour l'élève — il en est à sa première — et trompeur dans un
aperçu, où rien n'est fait. Le défaut existait déjà pour toute étape regardée
au-delà de la première ; il devient seulement VISIBLE maintenant que l'aperçu
d'une récompense ouvre l'étape au lieu du monde. À trancher par Rémy : soit le
fil dit le rang réel en aperçu, soit il se tait quand c'est le professeur qui
regarde.

## 52. « Lis la fraction » — l'indice et la réponse — 3 novembre

> « our l'exercice lis la fraction, l'indice devrait dessiner les lignes
> manquantes quand les parts ne sont pas égales, ca aiderait, ca ne le fait
> pas. et aussi dans la réponse montre moi donner la fraction sous forme de
> fraction colonne »

Deux choses :

1. **L'indice doit DESSINER les traits manquants** quand la figure est
   partagée en parts inégales. Une fraction ne se lit que sur des parts
   égales : tant que l'élève ne voit pas le découpage complet, il compte des
   morceaux et non des parts. Rémy dit que l'indice ne le fait pas — à
   mesurer, pas à supposer.
2. **La réponse se montre en fraction COLONNE** — numérateur au-dessus du
   trait, dénominateur en dessous —, et non « 3/8 » sur une ligne. C'est
   l'écriture du cahier.

**Mesuré, 3 novembre.** L'indice DESSINE bien les coupes manquantes — mais il
le fait au DEUXIÈME indice, et il les trace en gris fin : sur la capture, une
seule ligne pointillée claire au milieu d'un camembert de dix parts, qu'on ne
voit qu'en la cherchant. Vu aussi : sur une figure aux parts ÉGALES, le
deuxième indice NUMÉROTE les parts au lieu de couper — c'est voulu, il n'y a
rien à couper, mais l'énoncé de l'exercice promet « le deuxième indice
redessine la figure AVEC toutes ses coupes » sans dire que cela ne vaut que
pour les marches inégales. Trois choses à reprendre : rendre les coupes
VISIBLES, le dire dès le premier indice, et corriger la promesse de l'énoncé.

## 53. Un mode démonstration sur l'accueil — 3 novembre

> « j'aimerai bien un mode démo dans l'accueil avec un apercu des exercices et
> aussi un mode qui montre et explique les possibilités »

Deux choses, et ce ne sont pas les mêmes :

1. **Un aperçu des exercices** — une vitrine : on voit à quoi ressemblent les
   exercices sans avoir à en ouvrir un, et sans compte.
2. **Un mode qui MONTRE ET EXPLIQUE les possibilités** — une visite guidée du
   logiciel : à quoi sert l'espace professeur, les parcours, les fiches, les
   codes dictés, le direct. C'est une présentation, pas un catalogue.

À lui demander avant de construire : c'est du visuel, et il a dit « fais moi
des propositions d'abord ».

## 54. L'écran à projeter : une ligne sur deux se distingue mal — 3 novembre

> « pour l'écran ton idenfiant ton code, le contraste une ligne sur deux n'est
> pas fort, que pourrait-on faire ? »

Il demande une PROPOSITION, pas une correction d'office.

## 55. « Multiplie les relatifs, pas à pas » : l'ordre des deux signes — 3 novembre

> « Pour multiplie les relatifs pas à pas, laisse le bouton négatif à gauche et
> le positif à droite. »

Le négatif à GAUCHE, le positif à DROITE — l'ordre de la droite graduée, et
l'ordre dans lequel on les lit.

**Arbitrage et mesure, 3 novembre.** Rémy a choisi les TROIS repères à la
fois. Mesuré sur les pixels (`tools/contrasteDesBillets.mjs`) : la zébrure
passe de **1,07 à 1,36**, le code reste à 8,08 de contraste sur son fond — il
faut qu'il se recopie sans hésiter —, et le trait franc tombe bien sous la
cinquième ligne. La teinte n'est pas choisie à l'œil : c'est la PLUS CLAIRE
qui atteigne 1,35, calculée. « Un peu plus foncé » choisi à l'œil est
exactement ce qui avait produit le 1,07.

**Arbitrage, 3 novembre.** « les deux et pouvoir faire qqs exercices. » Donc
trois choses dans le même mode : la vitrine, la visite guidée, ET de quoi
jouer pour de vrai à quelques exercices — sans compte, sans rien casser.

**Arbitrage, 3 novembre, sur maquette.** Deux choix tranchés :

1. **La visite ouvre les VRAIS écrans**, avec une bulle qui explique et un
   bouton « suite ». Pas une capture — « on voit le logiciel, pas une image de
   lui ». Cela oblige à de fausses données crédibles : une classe, des élèves,
   des résultats. Elles existent déjà (`generateSampleData`), il faudra les
   poser dans un profil à part pour ne jamais toucher aux vraies.
2. **La vitrine est une sélection que je compose** — un exercice par domaine et
   par niveau, du calcul, une figure, une énigme, un jeu — et que je tiens à
   jour quand le catalogue grandit. Rien à régler de son côté.

ON CONSTRUIT EN DEUX TEMPS : d'abord la porte, l'écran et la vitrine jouable
(c'est ce qui répond à « un aperçu des exercices » et « pouvoir faire qqs
exercices ») ; la visite guidée ensuite, parce qu'elle demande le profil de
démonstration.

## 56. « D'autres idées » — 3 novembre

Une fois la visite guidée livrée, il demande la suite. Je lui ai proposé six
pistes, rangées par le moment de la journée où elles serviraient, et vérifiées
contre le dépôt : la reprise n'existe **qu'à l'écran** (`core/remediation.js`,
`aRattraper`), jamais sur papier ; la page parents n'existe pas ; le mode
projection n'existe pas ; l'aération du texte pour les élèves dyslexiques,
elle, est déjà faite et bien faite (`css/base.css`, `data-aere`).

**Son arbitrage, 3 novembre.** Trois choses, dans cet ordre :

1. **LA FICHE DE REPRISE, UNE PAR ÉLÈVE, TOUTES DIFFÉRENTES.** Depuis le bilan
   de la classe : vingt-six feuilles en un clic, chacune fabriquée depuis les
   erreurs de CET élève-là, avec le corrigé du professeur à part. C'est le
   geste que le logiciel sait déjà faire en morceaux — il sait qui a raté quoi,
   il sait fabriquer une feuille — et qu'il ne sait pas faire d'un bout à
   l'autre.
2. **LA PAGE PARENTS, UNE PAR ÉLÈVE.** Une A4 qui se donne en main à la
   rencontre : ce qu'il sait, ce qui progresse, deux erreurs nommées. Les
   briques du PDF existent (`ui/bilanPdf.js`), la mise en page non.
3. **LES DETTES DÉJÀ REPÉRÉES** : le `⩽` de la fiche d'inégalités, les
   probabilités sur papier, les pastilles de couleur pour les lignes de
   tableau, Kakuro « Moyen » par défaut, La Traversée et ses deux structures,
   et l'aperçu qui annonce « Étape 1 sur 3 » en montrant la troisième.

**Les deux premières sont des feuilles imprimées, donc du visuel** : maquettes
d'abord, comme il l'a demandé une fois pour toutes — « fais moi des
propositions d'abord ».

## 57. La case proposée prend la couleur de l'autre camp — 4 novembre

> « petit détail pour le cavalier quand je clique sur le cavalier rouge, il
> faut que la case proposée soit en rouge pas en bleu »

Dans l'énigme des cavaliers, toucher un cavalier allume ses deux cases
d'arrivée — un liseré et un point. Les deux étaient **bleus en dur**
(`#2563eb`), c'est-à-dire la couleur du camp ADVERSE : on touche un cavalier
rouge, et le damier répond en bleu. L'élève lit alors que c'est l'autre
cavalier qui peut y aller.

Ce n'est pas une préférence de goût : sur ce damier, la couleur est la seule
chose qui distingue les deux camps, et la seule chose qui dit QUI est en train
de jouer.

## 58. « Dans mes progrès, elle n'a rien » — 4 novembre

> « j'ai aussi fait une séance avec les élèves et en allant dans le profil d'une
> élève je vois que dans mes progès, elle n'a rien »
>
> « en fait ca n'apparait pas tout de suite »

Une séance faite en classe, et l'écran « Mes progrès » de l'élève est vide juste
après — puis il se remplit plus tard. **Le défaut n'est donc pas que rien
n'arrive : c'est le DÉLAI, et le vide qu'on montre pendant ce délai.**

Un professeur qui ouvre le profil devant l'élève lit « rien », et c'est faux. Ce
qu'il faudrait savoir, dans l'ordre :

1. d'où vient l'attente — la remontée du journal depuis le poste de l'élève, la
   redescente vers le profil, ou un bilan calculé une fois puis gardé ;
2. et, quoi qu'il arrive, **ne plus jamais montrer un écran vide pour un écran
   pas encore arrivé** : « rien à afficher » et « pas encore reçu » sont deux
   nouvelles différentes, exactement comme « rien à reprendre » et « n'a rien
   déposé » sur les fiches de reprise.

## 59. La flèche qui glisse : la liste de coordonnées ne sert à rien — 4 novembre

> « et pour la flèche qui glisse (mais pour les transformations) tu mets cela :
> *Colorie l'image de la figure bleue par la translation que montre la flèche
> rouge. — ta réponse : (6 ; 2), (6 ; 3), (7 ; 3), (6 ; 4), (7 ; 4), attendu :
> (6 ; 3), (6 ; 4), (7 ; 4), (6 ; 5), (7 ; 5) »
>
> « Aucun intérêt, le dessin suffit »

L'élève colorie des cases ; la correction lui rend deux listes de couples. Pour
comparer, il doit lire dix coordonnées et les reporter mentalement sur la
grille — c'est-à-dire refaire à la main le travail que le dessin fait tout seul.

**La correction d'un exercice qui se joue sur une figure doit se montrer SUR la
figure** : les cases attendues, celles qu'il a coloriées, et la différence. La
liste n'est pas une correction, c'est la donnée brute de la réponse.

### Ce que la mesure a dit, 4 novembre

**§58 n'était pas un délai.** `tools/mesProgresApresLaSeance.mjs` monte une
vraie séance, la fait faire à un élève, puis ouvre son profil sur un appareil
qui n'a rien vu. Résultat : les **trente-cinq tentatives étaient dans le
journal** de cet appareil, et « Mes progrès » affichait encore « Joue à quelques
exercices » quinze secondes plus tard. Il l'aurait affiché toute la soirée —
seul un rechargement remettait la vérité, et personne n'y pense puisque rien ne
le dit.

La cause tient à une ligne manquante : les écrans se redessinent sur quatre
événements que **seule une action locale** émettait. Un journal qui redescend du
serveur vidait le cache et ne prévenait personne. On émet donc les quatre à
l'endroit qui sait, plutôt que d'apprendre à chaque écran un cinquième
événement.

**§59 cachait un second défaut, trouvé en retirant la liste.** Le corrigé
dessiné du quadrillage ne montrait **jamais** les cases de l'élève en rouge :
le journal garde la version lisible « (6 ; 2), (6 ; 3) », et `lireUneReponse`
ne comprenait que la clé canonique. Invisible tant que les deux listes étaient
écrites à côté ; critique dès que le dessin devient la seule chose qui dit ce
que l'élève avait posé.

## 60. « Fais tout ce qui manque TOUT ! » — 4 novembre

Les dettes de la liste du 3 novembre, une par une, et ce que chacune est
devenue.

**Les pastilles de couleur pour les lignes de tableau — FAIT.** « affiche des
pastilles de couleur et la possibilité de choisir dans une palette (un select
color) ». Les deux menus déroulants deviennent deux rangées de pastilles, plus
une dernière qui ouvre le sélecteur du système. Chaque pastille montre la
teinte de SON rôle : le filet en franc, l'alternance en pâli — sinon on
choisirait l'orange vif et il sortirait beige.

**Le `⩽` de la fiche d'inégalités — FAIT, et il restait un défaut.** Le signe
était déjà à compléter et l'énoncé déjà raccourci (« Encadre à l'unité »).
Mais « ……… < 26,6 < ……… » ne sortait qu'avec UN pointillé : la mise en page ne
savait poser qu'une réponse par question, et un encadrement en demande deux.
Il n'y avait pas d'autre question à deux réponses dans le catalogue, et c'est
pour cela que la limite a tenu si longtemps sans se voir.

**Kakuro « Moyen » par défaut — MESURÉ, ET NON.** La question venait de sa
capture du 27 octobre : sa grille téléchargée était plus dense que la nôtre.
Douze grilles par croisement, part de cases non noires :

| | facile | moyen | difficile |
| --- | --- | --- | --- |
| petit (5×5) | **68 %** | 67 % | 67 % |
| moyen (6×6) | 66 % | 66 % | 67 % |
| grand | 49 % | 54 % | 41 % |

« Facile » est déjà à 68 % — plus blanche que celle qu'il préférait (48 %). La
densité ne venait pas de la longueur des suites mais du choix de la meilleure
découpe, corrigé le même jour. Passer à « Moyen » rendrait l'exercice plus
difficile pour un point de blanc en moins. On reste sur « Facile », et le
chiffre est écrit dans `kakuro.js` pour que la question ne revienne pas.

**La Traversée et ses deux structures** et **l'aperçu « Étape 1 sur 3 »** :
faits le 3 novembre (v1130). **Les probabilités sur papier** : v1130 aussi.

### Ce qui reste, et que je ne fais pas sans lui

- **« Le pont et la lampe »**, proposé comme nouvelle énigme d'optimisation :
  il n'a jamais répondu. Un exercice de plus au catalogue est un choix
  pédagogique, et c'est le sien.
- **« L'élève qui répète et l'élève qui est arrêté »**, une idée de signal
  pour le direct que j'avais notée sans qu'il la valide. Inventer un signal
  que le professeur lira comme un diagnostic est exactement ce qu'il arbitre.

## 61. « Le pont et la lampe » — accepté le 4 novembre

> « Oui super et il faut que ce soit joli »

L'énigme : quatre personnes traversent un pont la nuit, une seule lampe, deux
au plus à la fois, et qui traverse doit porter la lampe — donc quelqu'un la
rapporte. Vitesses 1, 2, 5 et 10 minutes ; deux qui traversent ensemble vont au
rythme du plus lent. Tout le monde de l'autre côté en **17 minutes**.

CE QUE ÇA TRAVAILLE, et qui n'existe nulle part ailleurs dans le logiciel :

- **le coût d'un groupe est le MAXIMUM, pas la somme** ;
- **la bonne idée est contre-intuitive** — faire traverser les deux lents
  ENSEMBLE pour ne payer leur lenteur qu'une fois. La stratégie spontanée (le
  plus rapide fait la navette) donne 19, pas 17 ;
- **on compare deux stratégies avec des nombres**, 19 contre 17 : ce n'est plus
  « juste ou faux », c'est « mieux ou moins bien » ;
- et **le minimum se démontre** : parcours en largeur, comme pour La Traversée.

LA DIFFÉRENCE AVEC LA TRAVERSÉE, qui est la raison de l'ajouter : celle-ci
demande « un chemin existe-t-il ? », celui-là « quel est le chemin le moins
CHER ? ». Même famille — on explore des états —, une marche de plus.

**« Il faut que ce soit joli »** : c'est la nuit, un pont, une lampe. Le noir,
la lumière qui se déplace, les silhouettes qui attendent de l'autre côté. Les
propositions visuelles lui partent avant que je ne fige quoi que ce soit —
« fais moi des propositions d'abord ».

### Son choix, 4 novembre : « le A »

Décor **A · Nuit et lanterne**, personnages **A · Randonneurs** — manteau,
écharpe, bottes, et la vitesse qui se lit sur le dessin. Les ombres chinoises
sont écartées : seule la lampe détourait le personnage, et l'on ne distinguait
plus qui traversait.

## 62. « Bumpy » — 5 novembre

> « quand j'étais jeune, je jouais à un jeu Bumpy, je l'adorai, c'est un chouette
> jeu pour ceux qui vont vite et ca fait les réflexes »

Une idée, pas encore une demande. Elle porte deux choses qu'il faut séparer
avant de proposer quoi que ce soit :

1. **CEUX QUI VONT VITE.** C'est un besoin réel et jamais traité : l'élève qui
   finit sa séance en dix minutes et attend. Aujourd'hui le logiciel n'a rien à
   lui donner qui ne soit « encore des questions ».
2. **LES RÉFLEXES.** Là, prudence : un jeu de réflexe pur n'est pas un exercice
   de mathématiques, et ce dépôt n'ajoute pas un exercice sans savoir ce qu'il
   enseigne. Mais le logiciel A DÉJÀ des jeux de récompense, et c'en serait un.

À trancher avec lui : récompense pure, ou arcade qui porte du calcul.

### Son choix, 5 novembre : « le A seulement, le 3 j'aimais tout »

Bumpy sera une **récréation**, comme Les Petites Ailes : rangé dans
« Défis → Adresse et réflexes », sans compétence, hors progression, hors
révision. Pas de nombres sur les plateformes. Et fidèle : la balle qui rebondit
toute seule, les objets à ramasser pour ouvrir la sortie, les plateformes qui
se cassent, celles qui brûlent et la goutte d'eau.

### Ce qu'il a fallu mesurer, et que l'écran ne disait pas

Les deux défauts qui rendaient le jeu injouable se ressemblaient à l'écran :
une balle qui rebondit et des compteurs qui ne bougent pas.

- **La balle passait sous le sol.** À cheval sur deux cases — ce qui arrive aux
  deux tiers des abscisses, le disque mesurant 22 px dans une case de 32 — elle
  était résolue deux fois, et la seconde fois la repoussait vers le bas.
  MESURÉ : sol à y = 128, balle oscillant entre 149 et 171.
- **Aucun tableau n'était gravissable.** Le rebond élevait la balle de 1,84
  case quand les tableaux demandaient d'en monter trois. Les quatre tableaux
  ont été redessinés par marches de deux cases, et le rebond porté à 3,27.

Les deux ont été trouvés sous Node, en rejouant la physique. `npm test` garde
désormais les deux, et `tools/bumpyJouable.mjs` cherche, pour chaque tableau,
un chemin qui le finit — c'est la seule épreuve qui dit que le jeu se joue.

### Sa correction, 5 novembre, après avoir vu l'écran

> « bumpy ca cassait des blocs et ca sautait en colonnes »
>
> « et il y avait des pics des bonus »

**CE QUE J'AI LIVRÉ N'EST PAS BUMPY.** J'ai écrit une balle à physique
continue qui ramasse des pastilles — c'est-à-dire un jeu de plateforme, pas
celui dont il se souvient. Trois corrections, et elles touchent le cœur :

1. **ON CASSE LES BLOCS.** Le but n'est pas de ramasser : c'est de DÉTRUIRE,
   et chaque atterrissage casse le bloc sur lequel on retombe. C'est le geste
   du jeu, et je l'avais rangé en décor (« les plateformes claires se cassent »).
2. **ÇA SAUTE EN COLONNES.** La balle ne glisse pas d'un pixel à l'autre : un
   rebond la pose sur la colonne d'à côté, une et une seule. C'est ce qui rend
   le jeu LISIBLE — on sait exactement où l'on va retomber, donc on peut
   décider. Ma physique continue rendait l'arrivée imprévisible, et c'est
   précisément ce qu'il fallait éviter.
3. **DES PICS ET DES BONUS.** Les pics tuent, les bonus se ramassent. J'avais
   le feu et la goutte d'eau ; ce n'est pas la même chose.

Et il faut le noter : **la correction vient de SA MÉMOIRE, pas d'une mesure.**
Aucune de mes épreuves ne pouvait la trouver — elles gardent que le jeu que
j'ai écrit fonctionne, pas qu'il soit le bon jeu. La seule parade est celle-ci :
montrer une image AVANT d'écrire, pas après.

### Ce qu'il a tranché sur la maquette, 5 novembre

Maquette envoyée (`tools/tmp/bumpyMaquette.html`), trois questions, trois
réponses :

- **« Oui, c'est ça »** — un rebond pose la balle sur la colonne de gauche, la
  même, ou celle de droite, et le bloc sous elle casse.
- **ON GAGNE EN ATTEIGNANT LA SORTIE.** Pas en cassant tout, pas en ramassant
  tout : les blocs et les bonus sont des MOYENS. La sortie est visible dès le
  début, enfouie dans la masse — on la voit, et il faut creuser jusqu'à elle.
- Les pics tuent, les bonus comptent des points.

**CE QUE CELA DONNE COMME JEU, ET POURQUOI C'EST BIEN.** Chaque atterrissage
casse le bloc du dessous : on ne peut donc pas se déplacer sans détruire, et le
sol se dérobe derrière soi. Comme un rebond ne monte que de deux cases,
DESCENDRE EST UN ENGAGEMENT : à trois cases de fond, les parois du puits
interdisent de changer de colonne. Le jeu se joue donc AVANT de creuser — on lit
la masse, on repère les pics, et l'on choisit sa colonne.

### Sa seconde correction, 5 novembre — avec les captures du vrai jeu

> « pour le bumpy, tu peux pas faire comme le jeu original mais avec un design
> moderne, ce que tu proposes ne va pas »

Il envoie quatre captures : deux de la version Amstrad CPC de Loriciels, deux
du portage moderne de M.C.A. **ET ELLES DISENT QUE J'AI SUR-INTERPRÉTÉ SA
PHRASE.** « ça sautait en colonnes » ne décrivait pas la mécanique du rebond :
cela décrivait UN NIVEAU, celui dont le plateau est fait de barres verticales
entre lesquelles la balle monte. Le saut case par case que j'ai écrit n'existe
nulle part dans le jeu.

**MA PREMIÈRE VERSION ÉTAIT PLUS PROCHE QUE LA SECONDE**, et c'est une leçon
coûteuse : une correction de Rémy se lit comme un INDICE, pas comme une
spécification. J'ai pris « en colonnes » pour une règle et j'ai jeté la
physique continue, qui était juste.

### Ce que les captures montrent, et qu'aucune de mes versions n'avait

- **UN PANNEAU LATÉRAL**, à droite, qui tient tout le compte : les vies, le
  score, puis QUATRE OBJETS avec « combien il en faut : l'icône : combien on
  en a » — une goutte, une clé, une flèche, un éclair. C'est lui qui donne
  son but au tableau, et je n'en avais aucun.
- **DES PLATEFORMES COURTES**, de trois ou quatre cases, posées à toutes les
  hauteurs — et non les longues dalles que j'avais dessinées.
- **DES BARRES VERTICALES**, grises ou de couleur, qui ferment des couloirs.
  Les colorées (rouge, jaune, vert) sont celles qui se cassent.
- **DES FRUITS PARTOUT** : pastèque, banane, fraise, cerise, citron, poire.
  Ce sont les points, et c'est eux qui remplissent l'écran.
- **DES PICS** posés sur une plateforme, et **DES BOMBES**.

Le fond du portage moderne est une trame qui répète le mot « BUMPY ». Le
plateau est encadré d'un cadre épais, et le logo occupe le bas du panneau.

### Boulder Dash : « B — la partie »

Grand tableau, chronomètre, trois vies, rien de noté. C'est la récréation de
1984, pas l'énigme. À faire après Bumpy.

### Fait le 5 novembre — et ce que la mine a appris

Trois tableaux : *La mine* (on apprend à creuser), *Les rochers* (des diamants
posés sous des pierres), *Le couloir* (on pousse). Chronomètre, trois vies,
rien de noté.

**TOUT LE JEU TIENT DANS UNE RÈGLE À TROIS FACES**, et c'est elle qu'on garde :
on passe SOUS un rocher sans rien risquer — c'est nous qui le retenons ; on
s'écarte SUR LE CÔTÉ et il tombe derrière nous ; on descend DE SOUS LUI et il
suit, et il écrase. Le danger n'est jamais la pierre : c'est le moment où on
lui retire son appui.

Deux défauts trouvés en écrivant les épreuves, pas en jouant :

- **Le joueur n'est pas dans la grille.** Sa case y est vide, donc une pierre
  POSÉE au-dessus de lui y tombait, et il se retrouvait à l'intérieur du
  rocher — vivant, et dans la pierre. Mesuré : la grille rendait `#..o...#`
  sur la ligne du joueur.
- **Deux épreuves ne gardaient rien** (`tools/epreuveTombe.mjs`). Celle du
  roulement laissait de la terre à côté de la pierre témoin, qui ne pouvait
  donc pas rouler de toute façon : on mesurait le décor au lieu de la règle.
  Celle de la poussée ne couvrait pas « pousser dans la terre ».

Et le robot qui dit si un tableau se finit n'est pas exhaustif, cette fois :
l'état d'un tableau de Boulder Dash est TOUTE la grille. On a donc renversé la
question — « un joueur simple y arrive-t-il ? » —, et la réponse est une
condition suffisante, ce qui est la bonne exigence pour une récréation. Il lui
a fallu apprendre une seule prudence : ne jamais descendre de sous une pierre.

## 63. « et j'adorai aussi boulder dash » — 5 novembre

Deuxième souvenir, cinq minutes après Bumpy. Et il faut le dire parce que ce
n'est PAS la même famille, même si les deux jeux datent du même monde :

- **Bumpy est un jeu de RÉFLEXE.** On ne peut pas s'arrêter, la balle retombe,
  il faut avoir décidé avant. Rien à planifier — tout à sentir.
- **Boulder Dash est un jeu d'ANTICIPATION.** On creuse, les rochers tombent,
  et un rocher qu'on libère sans y penser nous écrase trois secondes plus tard.
  Il faut se représenter ce qui va arriver AVANT de le déclencher, et ne pas
  s'enfermer dans un couloir qu'on vient de creuser.

Le second est donc beaucoup plus proche des mathématiques que le premier : il
travaille exactement ce que travaillent les Pentaminos et La Traversée — se
représenter un état futur et choisir l'ordre des coups. Et il compte : il faut
N diamants pour que la sortie s'ouvre.

À proposer séparément, et pas comme une récréation.

## 64. « On a du mal à comprendre comment il faut faire » — 5 novembre

> « pour le pont et la lampe on a du mal à comprendre comment il faut faire il
> faudrait peut être voir les animations, et comprendre si on annule le
> personnage et peut être faire un exemple »

Trois défauts, et ils se tiennent :

1. **LES MARCHEURS SE TÉLÉPORTENT.** Il n'y a AUCUNE animation : on touche
   quelqu'un, il est sur le pont ; on appuie sur « Traverser », il est de
   l'autre côté. L'élève ne voit donc jamais la traversée — il voit deux
   images sans lien, et doit reconstruire ce qui s'est passé. « Il faudrait
   voir les animations » n'est pas une demande de joli : c'est la cause.
2. **ON NE SAIT PAS QU'ON PEUT ANNULER.** Retoucher un marcheur le fait
   redescendre, et rien ne le dit. Un élève qui se trompe de personne croit
   avoir joué un coup qu'il ne peut plus reprendre.
3. **IL N'Y A PAS D'EXEMPLE.** « Montre-moi » existe mais il faut le chercher :
   rien ne propose de voir d'abord une traversée faite.

MESURÉ CONTRE MOI-MÊME : ma sonde `tools/pontAuDoigt.mjs` jouait la solution
entière et disait TOUT PASSE. Elle vérifiait que les minutes s'additionnent —
pas qu'on comprenne quoi faire. Une sonde qui connaît déjà la solution ne peut
pas mesurer si l'écran l'enseigne.

## 65. « Deviner la mesure d'un angle » — 5 novembre

> « j'aimerai bien un exercice où l'élève doit deviner la mesure d'un angle et
> plus il est proche, plus il a de points et après si c'est une classe en
> séance, on peut récupérer les high score, c'est motivant. Il faut que ce soit
> joli et fun »

Quatre demandes dans une phrase, et il faut les séparer parce qu'elles ne
coûtent pas la même chose :

1. **ESTIMER UN ANGLE À L'ŒIL.** C'est un vrai exercice de sixième-cinquième,
   et il n'existe pas dans le catalogue : on y mesure des angles au rapporteur
   (`geo-mesurer-angle`), on les nomme, on les construit — jamais on ne les
   ESTIME. Or estimer, c'est se construire les repères 30°, 45°, 90°, 120°,
   180°, et c'est ce qui permet ensuite de voir qu'une mesure au rapporteur
   est fausse.

2. **PLUS ON EST PROCHE, PLUS ON A DE POINTS.** C'est nouveau ici : tout le
   reste du logiciel est juste ou faux. Il faut donc trancher ce que « proche »
   vaut, et surtout ce qui va dans le BILAN du professeur — un barème continu
   n'est pas une maîtrise. À proposer : les points pour le jeu, et une
   réussite franche (±5° par exemple) pour la compétence.

3. **LES HIGH SCORES DE LA CLASSE.** Le serveur sait déjà ce que chaque élève
   a fait dans une séance (`/teacher/report`). Il manque un classement, et
   surtout il manque de décider s'il est NOMMÉ ou non — un classement nommé
   dans une classe peut humilier autant qu'il motive. À lui de trancher.

4. **« JOLI ET FUN ».** Ses quatre critères habituels sont « simple beau
   progressif et qu'on puisse imprimer » : il en rajoute un ici, et il faut
   l'entendre comme une consigne de forme, pas de décoration — l'écran doit
   donner envie de réessayer.

**ON MONTRE UNE MAQUETTE AVANT D'ÉCRIRE.** C'est la leçon de Bumpy, payée deux
fois le même jour : une correction de Rémy se lit comme un indice, pas comme
une spécification.

### Sa précision sur la maquette, 5 novembre

> « le premier trait peut ne pas être horizontal (ca peut être un réglage) »

Et il a raison sur le fond : **un angle dont un côté est horizontal se lit sur
les repères du monde** — on le compare au bord de la table, au bas de l'écran.
Dès que les deux côtés sont obliques, il n'y a plus de repère extérieur, et
c'est l'angle LUI-MÊME qu'on estime. C'est deux exercices différents, et le
second est le vrai.

C'EST DONC UN RÉGLAGE, comme il le dit, et non un niveau : le professeur
choisit « premier côté horizontal » ou « à n'importe quelle direction ».
Par défaut, horizontal au premier niveau — on apprend d'abord à se donner des
repères — et libre ensuite.

### Ce que je n'ai pas tranché, et comment je m'en suis sorti

Il n'a pas répondu sur le classement (prénoms ou anonyme, séance ou record de
l'année). **J'en fais donc un réglage lui aussi**, avec un défaut raisonnable :
le tableau de la séance avec les prénoms, et le record de la classe au-dessus.
Un professeur qui ne veut pas exposer ses élèves le passe en anonyme d'un
clic ; c'est la seule décision qui ne m'appartient pas, et un réglage est la
façon honnête de la lui laisser.

### Ses trois corrections sur la maquette, 5 novembre

> « les parois cassable de bumpy sont grosses en hauteur, il faut bien voir le
> rebond, tu pense aussi au porte »

C'est le feu vert sur la direction, et trois précisions qui comptent :

1. **LES PAROIS CASSABLES SONT HAUTES.** Sur ses captures ce sont des BARRES
   VERTICALES de trois ou quatre cases, rouges, jaunes ou vertes — et non les
   petits cubes empilés que j'avais dessinés. Une barre haute se lit comme un
   mur qu'on doit abattre ; des cubes se lisent comme un sol.
2. **IL FAUT BIEN VOIR LE REBOND.** La hauteur du saut doit être ample et
   lisible : c'est la seule information sur laquelle l'élève décide. Mesuré
   précédemment : 560 px/s sous 1500 px/s² donnent 104,5 px, soit 3,27 cases.
3. **LES PORTES.** Je les avais oubliées, et le panneau de ses captures compte
   justement des CLÉS. Les clés ouvrent la porte : c'est elle, le but du
   tableau, et c'est ce qui donne un sens au comptage du panneau.

## Le high score des angles : « ah ok c'est un défi pas un exercice » — 5 novembre

Après la livraison de v1144, et après lui avoir décrit le déroulé :

> « ah ok c'est un défi pas un exercice »

**C'est une remarque, pas une question**, et elle dit que j'ai tranché une
ambiguïté sans le lui demander. Sa phrase du 5 novembre était :

> « plus il est proche, plus il a de points et après si c'est une classe en
> séance, on peut récupérer les high score, c'est motivant »

« SI C'EST UNE CLASSE EN SÉANCE » SE LIT DE DEUX FAÇONS, et j'ai pris la
première sans remarquer qu'il y en avait une seconde :

1. **le défi** — une minute, tout le monde en même temps, classement à la fin.
   C'est ce que j'ai livré, et c'est la lecture qui collait au mécanisme qui
   existait déjà ;
2. **l'exercice dans son parcours** — les élèves travaillent normalement, leurs
   points s'accumulent pendant l'heure, et le professeur a un tableau des
   meilleurs scores de SA séance. Là, le high score n'interrompt rien : il
   récompense le travail ordinaire.

Ce sont deux objets différents. Le premier est un MOMENT de classe, le second
est une TOILE DE FOND. Et la note plus haut — « il n'a pas répondu sur le
classement (prénoms ou anonyme, séance ou record de l'année) » — montre que la
question était déjà ouverte et que je ne la lui avais pas reposée.

**Ce qu'il a répondu, le jour même** : « **Le défi suffit** ». Le classement
reste donc un MOMENT qu'il déclenche, et pas une toile de fond qui tourne toute
l'heure — ce qui se tient : un high score qui monte en permanence pendant un
parcours met la vitesse au-dessus du travail, et l'estimation est justement ce
qu'on fait en s'arrêtant pour regarder.

**Et, pour le jour où la question reviendra**, il a aussi dit ce que les élèves
devraient voir dans ce cas-là : **« podium + sa place »**, comme dans le défi.
C'est la même réponse qu'il avait donnée pour le défi, et elle est maintenant
écrite : on ne la lui redemandera pas.

**Rien n'a donc été codé de plus.** La v1144 est la réponse complète à sa
demande du 5 novembre.

## « Le Détour par le Nombre Rond » : le nombre de questions revient à 4 — 5 novembre

> « quand je veux changer le nombre de questions du le détour du nombre rond,
> ca change dans les paramètres mais dans le parcours ca remet 4/4 »

**Deux écrans qui ne disent pas la même chose, et c'est le pire des défauts :**
le réglage accepte la valeur, l'affiche, et le parcours en applique une autre.
Rien ne prévient. Le professeur croit avoir posé dix questions et sa classe en
fait quatre.

Écrit ici AVANT d'aller voir le code.

### Et il a d'abord soupçonné l'assignation

> « est ce peut etre que c'est parce que c'est un parcours qui a été donné et
> du coup on ne peut le changer ? » puis « bah non il n'a pas été donné mais je
> l'ai assigné »

### CE QUI A ÉTÉ MESURÉ, et qui ne reproduit PAS son défaut

Quatre sondes, dans un vrai navigateur, sur un vrai serveur d'essai :

1. **Une étape neuve de cet exercice fait 20 questions / 14 exigées**, jamais 4
   — `conseilProgression` donne deux questions par marche, et l'exercice en a
   dix. Le 4 ne vient donc d'aucun défaut.
2. **Taper 30 dans les réglages marche** : la pastille, la bibliothèque locale
   ET le serveur passent à 30.
3. **Décocher des marches ne touche pas au nombre de questions.**
4. **Avec le parcours ASSIGNÉ à une classe, la retouche passe quand même** : le
   serveur a bien 30, et la séance assignée annonce « questions : 30 ». Son
   hypothèse ne tient donc pas sur ce dépôt-ci.
5. **Et sans souvenir de synchronisation** — machine fraîchement mise à jour,
   stockage vidé —, la retouche survit aussi au rapatriement de la
   bibliothèque : `quiGagne` rend « local », et le compte reste à 20. C'était
   la piste la plus sérieuse (`arbitrageParcours.js` fait gagner le SERVEUR
   quand il n'y a pas de souvenir) ; elle est fermée, et elle l'a été AVANT
   d'écrire la moindre correction.

### LE SEUL DÉFAUT RÉEL TROUVÉ EN CHEMIN, et il n'est pas celui-là

En partant de **4 questions / 4 exigées** et en passant à 30 questions, la
pastille affiche **`✔ 4/30`** : l'exigence ne suit pas. C'est VOULU — Rémy :
« le taux de réussite n'a pas de rapport, il peut rester à 70 % et ne devrait
pas bouger si on change le nombre de questions » —, et `majDuo` ne recalcule
que tant que personne n'y a touché. Mais « il faut TOUT réussir » devenu « 4
sur 30 » est un affaiblissement silencieux, et c'est tout près du « 4/4 » qu'il
lit. À lui soumettre.

### TROUVÉ, et c'est son fichier qui l'a dit

Il a envoyé son export (v1144). Dans « Révisions - 6ème », l'étape porte bien
`nbItems: 4, threshold: 4` — **et six autres étapes du même parcours portent
exactement 4/4**. Chargé tel quel dans le constructeur, puis son geste refait :
taper 20 donnait **`✔ 4/20`**.

**LE QUATRE N'ÉTAIT PAS UN NOMBRE DE QUESTIONS RESSUSCITÉ.** C'était la
RÉUSSITE EXIGÉE, restée sur place — et elle s'écrit à GAUCHE de la barre
oblique. « 4/4 » veut dire « il faut tout réussir » ; en passant à vingt, cela
devenait « 4 sur 20 », c'est-à-dire **20 %**, sans que rien ne le dise. On lit
le 4 en diagonale et l'on croit que le total est revenu.

### ET IL Y AVAIT DEUX RÈGLES POUR LA MÊME DÉCISION

  · la barre « Pour ces N étapes » (`core/reglagesGroupes.js`) garde la **part**
    depuis toujours, avec le commentaire qui cite Rémy mot pour mot — « le taux
    de réussite n'a pas de rapport, il peut rester à 70 % et ne devrait pas
    bouger si on change le nombre de questions » ;
  · le panneau d'UNE étape (`games/configUI.js`, `majDuo`) gardait le **nombre**
    dès que le professeur y avait touché.

La même action donnait donc deux résultats selon l'écran par lequel on passait :
**20/20 par la barre, 4/20 par l'étape.** C'est exactement la divergence que ce
dépôt refuse — deux mécaniques pour la même chose, c'est une des deux qu'on
oublie.

**CORRIGÉ** : le panneau emprunte la règle du noyau (`seuilPourPart`,
`partDe`). Il n'y a plus qu'une règle. Mesuré sur SON parcours : `✔ 4/4` → vingt
questions → **`✔ 20/20`**.

Et la nuance qu'il avait posée tient toujours : 11 sur 15 (73 %) devient 15 sur
20 — SA part, et non le conseil de vingt, qui serait 14. Une étape sans quota
n'en gagne pas au passage.

Gardé par `node tools/seuilQuiSuit.mjs` (cinq contrôles, le nombre tapé dans le
vrai panneau) et par une épreuve de `tests/reglagesGroupes.test.mjs` qui exige
que le panneau EMPRUNTE la règle au lieu d'en écrire une seconde. Les deux vues
tomber.

## Le défi d'estimation, joué avec sa classe — 6 novembre

> « pour le défi, pour les angles, je trouvais que la vraie réponse passait vite
> et aussi est ce normal que tous les élèves n'aient pas eu le podium ? On
> pourrait pas avoir un petit décompte ou forcer une requete php pour avoir le
> classement total »

TROIS CHOSES, et c'est un retour de CLASSE, pas d'essai : il l'a lancé pour de
vrai, avec ses élèves devant lui.

1. **LA VRAIE RÉPONSE PASSE TROP VITE.** Les huit cents millisecondes de retour
   sont mon choix, et je l'avais écrit noir sur blanc dans le code : « on VOIT
   sa mince part de camembert, mais on ne s'y installe pas, la minute est à
   toute la classe ». C'est la moitié du raisonnement. L'autre moitié est que
   l'écart est **ce qui construit le repère pour la fois d'après** — c'est la
   phrase du robot, c'est la raison d'être de l'exercice —, et un repère qu'on
   n'a pas le temps de lire ne se construit pas. Le chrono a mangé la seule
   chose qu'on voulait montrer.
2. **TOUS LES ÉLÈVES N'ONT PAS EU LE PODIUM.** À vérifier avec PLUSIEURS
   élèves à la fois : une sonde à un seul élève ne peut rien en dire, et c'est
   exactement le genre de défaut qui ne se voit qu'à trente.
3. **SA PROPOSITION : un décompte, ou forcer la requête.** Elle est juste sur
   le fond : le tableau est une PHOTO prise à l'instant où chaque ardoise
   interroge, et trente ardoises n'interrogent pas au même moment. Un petit
   décompte après la dernière seconde donnerait au serveur le temps de recevoir
   les trente scores, et à tout le monde le même instant pour découvrir le
   classement — c'est la même idée que les douze secondes d'annonce au départ,
   par l'autre bout.

Écrit ici AVANT d'aller voir le code.

### CE QUE LA MESURE À TROIS, PUIS À TRENTE, A DIT

**Une sonde à trois élèves a reproduit le podium incomplet du premier coup.**
À la seconde où le tableau s'est affiché : Ana lisait « 1e sur 1 » avec UN seul
prénom au podium — le sien —, Bob « 1e sur 2 », Gus le classement entier. Le
tableau est une PHOTO prise par le serveur à l'instant où CHAQUE ardoise
interroge, et les trente n'interrogent pas au même moment.

**Et le journal du serveur criait, à trois élèves déjà :**

```
PHP Fatal error: Uncaught PDOException: SQLSTATE[HY000]:
General error: 5 database is locked   …   api/lib/db.php:239
POST /api/defi/score → 500
```

D'où `tools/trenteDUnCoup.mjs`, écrit pour cette remarque : trente élèves qui
envoient DANS LA MÊME SECONDE, sans navigateur. **Aucune mesure du dépôt ne
faisait cela** — `testApi.php` interroge une requête à la fois, les sondes
d'écran ouvrent un navigateur ou deux. Premier passage :

> 21 élèves sur 30 restés à la porte · 24 scores perdus · 6 au classement

**LA CAUSE, ET ELLE EST CONTRE-INTUITIVE.** `PRAGMA journal_mode = WAL` et
`busy_timeout` étaient DÉJÀ posés. Ils ne servent à rien ici : `busy_timeout`
fait patienter une écriture qui attend un verrou, mais PAS une LECTURE QUI VEUT
DEVENIR UNE ÉCRITURE alors qu'une autre connexion a écrit entre-temps. SQLite
rend alors `SQLITE_BUSY_SNAPSHOT` immédiatement. Et c'est exactement ce que
faisait chaque requête d'élève : lire son jeton (curseur laissé ouvert), puis
écrire `last_seen_at`.

**TROIS CORRECTIONS, MESURÉES UNE PAR UNE :**

1. `closeCursor()` avant d'écrire — d'où `lireUne()`, pour que la bonne façon
   soit la plus courte à écrire. **30 sur 30 au lieu de 6.**
2. `last_seen_at` ne s'écrit plus à chaque requête mais toutes les vingt
   secondes : des centaines d'écritures par minute en moins, pour une donnée
   qui sert à dire « vu il y a 3 min ».
3. `ecrireMalgreLaRuee()` — six essais, 20 à 360 ms, AVEC DU DÉSORDRE : trente
   ardoises qui patienteraient toutes 50 ms se bousculeraient de nouveau.

**ET LE CLIENT AVALAIT L'ÉCHEC EN SILENCE** — `catch (e) {}`, avec en
commentaire « on retentera au prochain état ». On ne retentait nulle part. Le
score repart maintenant à chaque seconde du décompte, jusqu'à ce que le serveur
dise oui.

**ÉPROUVÉ À SOIXANTE AUSSI** : 60 sur 60. Et la sonde TOMBE quand on remet le
curseur ouvert — 26 sur 30, le verrou de retour dans le journal.

## « Le défi ca cartonne, des idées dans ce style » — 6 novembre

> « Le défi ca cartonne, des idées dans ce style »

**PREMIER RETOUR FRANCHEMENT ENTHOUSIASTE SUR UN MÉCANISME, et il demande la
suite.** Il ne demande pas un exercice de plus : il demande d'autres MOMENTS DE
CLASSE. C'est une distinction qui vaut d'être écrite, parce qu'elle oriente tout
ce qui suivra.

### CE QUI FAIT MARCHER LE DÉFI, et qu'il faudra reprendre à chaque fois

1. **TOUT LE MONDE PART À LA MÊME SECONDE** (les douze secondes d'annonce) ;
2. **TOUT LE MONDE A LES MÊMES QUESTIONS** (la graine vient du serveur) ;
3. **C'EST COURT, ÇA INTERROMPT, ET ÇA REND LA MAIN** — « on reprend la suite
   des exercices normalement » ;
4. **ÇA FINIT SUR UN INSTANT PARTAGÉ** — podium + ta place, et le décompte du
   classement depuis le 6 novembre ;
5. **ÇA COÛTE PRESQUE RIEN PAR MODE NOUVEAU**, parce que ça réutilise les
   générateurs : « on pourrait faire cela avec les générateurs », disait-il.

Tout ce qu'on proposera doit tenir ces cinq points, sans quoi ce ne sera pas
« dans ce style ».

### LA FAIBLESSE DU DÉFI, ET ELLE COMMANDE LES PROPOSITIONS

Un classement récompense les rapides. Rémy l'avait déjà senti en choisissant
« podium + ta place » plutôt que les trente prénoms — « ce sont justement les
élèves dont il parlait la veille ». **Les meilleures idées « dans ce style »
sont donc celles où l'élève lent compte AUSSI** : un but collectif, deux
équipes, un record de classe à battre. On ne remplace pas le défi, on lui donne
ses contraires.

### CE QU'IL A CHOISI, le jour même

**La barre de la classe**, **le record de la classe**, et **les quatre petites
d'abord** (rejouer le même défi · le défi en manches · la question au tableau ·
deux équipes). **Pas le sondage** — celui-là attendra, et c'est son droit : je
le trouvais le plus utile, il trouve le reste plus urgent, et c'est lui qui est
devant la classe.

### ET JE REGROUPE AUTREMENT QUE LUI, en le disant

Il a demandé « les quatre petites d'abord ». Trois d'entre elles ne touchent
qu'au LANCEMENT du défi ; la quatrième — deux équipes — est un CUMUL de scores,
c'est-à-dire exactement la plomberie de la barre de la classe et du record.
Les livrer ensemble, c'est écrire deux fois la même addition et en oublier une
le jour où on la corrige. D'où deux lots :

  · **lot 1 — le lancement** : rejouer le même défi, les manches, la question
    au tableau ;
  · **lot 2 — le score collectif** : la barre de la classe, deux équipes, le
    record. Une seule addition, trois façons de la montrer.

### LE CUMUL EN DIRECT NE DOIT PAS COÛTER UNE REQUÊTE DE PLUS

Une barre qui se remplit en direct demande de connaître le score de trente
élèves PENDANT le défi — alors qu'aujourd'hui chacun n'envoie le sien qu'à la
fin. Trente ardoises qui écriraient toutes les trois secondes, c'est la
bousculade qu'on vient de corriger, refaite exprès.

**ON MONTE DONC SUR LE BATTEMENT QUI EXISTE.** L'ardoise interroge déjà
`/session` toutes les dix secondes : le score en cours part DANS cette
requête-là. Zéro requête de plus, et le serveur rend le total de la classe dans
sa réponse. C'est la règle qui a déjà servi deux fois cette semaine : ne pas
ajouter un second chemin à côté de celui qui marche.

À vérifier avec `tools/trenteDUnCoup.mjs` avant de livrer.

### LOT 1 LIVRÉ — ET TROIS PIÈGES EN CHEMIN

**Ce qui est fait** : les manches (jusqu'à cinq, avec un entracte de vingt
secondes), « ↻ Rejouer » (la même série, à la question près), et « 📺 Au
tableau » (les questions du défi en grand, une par une, la réponse retournée
quand il le décide, aux flèches du clavier).

**1. UN BOUTON QUI EXISTE ET QUI NE FAIT RIEN.** `[data-defi-tableau]` n'était
pas dans la liste du `closest()` de l'espace des classes : il se dessinait, il
se cliquait, et le répartiteur sortait sur `if (!el) return;` — sans erreur,
sans message. Le dépôt a une épreuve pour exactement cela, et elle m'a attrapé.

**2. MAIS ELLE AVAIT DEUX TROUS, et c'est `epreuveTombe` qui les a dits.**
Elle lisait LIGNE À LIGNE : un crochet écrit à la ligne sous `<button` lui
échappait — sur mes trois boutons, elle en a vu deux. Et en acceptant tout
crochet « lu quelque part », elle laissait passer le défaut même qu'elle garde :
un crochet d'AIGUILLAGE (`if (d.defiTableau !== undefined)`) est lu, et pourtant
mort s'il manque à la liste. Retiré de la liste, l'épreuve restait verte.
Corrigée : balise entière, et on distingue le PORTEUR de valeur (`d.prenom`) de
l'AIGUILLAGE (`d.x !== undefined`). Les deux défauts la font tomber maintenant.

### « TU ME FAIS LA TOTALE » — 6 novembre

> « Tu me fais la totale et tu me fais quand tu as tout fini une notice de
> fonctionnement »

Feu vert sur le lot 2 entier — la barre de la classe, deux équipes, le record —
et une demande de plus, qui en dit long : **une notice de fonctionnement**.

C'est la première fois qu'il demande de la DOCUMENTATION, et c'est le signe que
le défi est passé du côté des choses qu'il utilise vraiment : on n'écrit pas de
notice pour un essai. Elle devra donc être écrite pour quelqu'un qui a trente
élèves devant lui et quarante secondes pour décider — pas pour quelqu'un qui
découvre le logiciel.

### LOT 1 — TROIS PIÈGES EN CHEMIN

**3. ET `[hidden]` NE CACHAIT RIEN — c'est la PHOTO qui l'a dit.** La réponse
du tableau s'affichait en permanence : `[hidden] { display: none }` a une
spécificité de ZÉRO, et le `display: flex` de la classe l'emportait. Pire, ma
sonde disait le contraire, parce qu'elle lisait la PROPRIÉTÉ `hidden` au lieu
du pixel. Le même piège était dans l'entracte : les réponses restaient
cliquables derrière le décompte. **Une mesure qui lit une propriété ne mesure
pas ce qui est peint** — la sonde demande maintenant son rectangle à
l'élément.

## « Attrape le Détour » se bloque à la troisième question — 6 novembre

> « pour le attrape le détour, j'avais mis option lente, et au bout de la 3ème
> question, des élèves ont été bloqué, ca ne réagisssait plus »

**UN ÉCRAN QUI NE RÉPOND PLUS, EN CLASSE, SUR PLUSIEURS POSTES.** C'est le pire
des défauts : l'élève ne peut rien faire, le professeur ne peut rien dire, et il
faut recharger devant tout le monde.

CE QU'ON SAIT DÉJÀ, ET QUI VIENT DE SON PROPRE FICHIER : son parcours
« Révisions - 6ème » porte, pour `calc-detour-arcade`,
`overrides: { marches: ['calcul-plus'], allure: 'ralenti' }` avec `nbItems: 4`.
Donc **une seule marche cochée**, l'allure lente, et quatre questions. Le
blocage à la troisième tombe pile dans cette configuration-là.

### REPRODUIT, ET CE N'ÉTAIT PAS L'ALLURE

**Une sonde qui frappe toujours le BON disque ne voit rien** — j'ai commencé
par là, et tout passait. Il a fallu faire jouer un élève qui SE TROMPE.

Alors : l'énoncé « 390 + 99 = ? » est resté à l'écran **six frappes de suite**.
Les disques continuaient de sortir, les clics étaient pris, et la question ne
tournait jamais.

**LA CAUSE.** Le noyau n'accorde que deux tentatives par question
(`maxAttemptsPerItem`) ; à la seconde erreur il MONTRE la réponse et FERME la
question — `revealed: true`, `done: true` —, et tout appel suivant à `submit`
rend `ignored`. **C'est alors à l'activité d'enchaîner.** Or « Attrape le
Détour » écrivait :

```js
if (result.correct) regTimeout(nextItem, 350);
else { … // Question toujours en cours : le métronome repart tout seul. }
```

La seconde moitié est fausse une fois sur deux. L'élève qui se trompait deux
fois restait sur le même calcul pour toujours — sans erreur, sans message, sans
bouton. L'écran avait l'air vivant.

**L'ALLURE LENTE N'Y EST POUR RIEN** : elle n'a fait que rendre le défaut facile
à atteindre. Plus les disques traînent, plus on a le temps d'en taper deux
mauvais. C'est pour cela qu'il l'a vu ce jour-là.

**ET C'EST LA SEULE ACTIVITÉ SUR VINGT À AVOIR CE TROU.** Les dix-neuf autres
appellent `renderNext()` sans condition. Vérifié fichier par fichier, et une
épreuve le garde maintenant pour toutes : `tests/questionQuiTourne.test.mjs`.

**Corrigé** avec `result.done`, le mot du noyau. Mesuré après : huit erreurs
font tourner quatre énoncés, deux tentatives chacun. Gardé par
`node tools/attrapeQuiRepond.mjs`, qui TOMBE quand on remet le défaut — un seul
énoncé au lieu de quatre.

## L'adresse du site sur l'écran à projeter — 6 novembre

> « sur la liste de code à projeter met aussi en gros (là c'est en petit)
> l'adresse du site (sans le https:// ou http://) »

DEUX CHOSES, et la seconde explique la première.

1. **L'ADRESSE EST EN PETIT.** Elle est à 2,1 vh dans l'en-tête, à droite du
   titre — soit quinze pixels sur un vidéoprojecteur de 720. On lit
   l'identifiant et le code du fond de la salle ; l'adresse, non. Or c'est
   **la première chose à taper**, et celle qu'il doit répéter à voix haute
   trente fois.
2. **SANS LE `https://`.** On ne l'épelle pas, on ne le tape pas — un
   navigateur le met tout seul — et il prend la moitié de la place d'une
   adresse de huit lettres. C'est du bruit projeté en grand.

Ce n'est pas un détail d'affichage : cet écran existe pour qu'une classe
entière se connecte en deux minutes.

**FAIT** : l'adresse est désormais dans une pastille jaune, en
`min(4,4 vh ; 3,1 vw)` — le min() parce qu'une adresse longue
(« college-jean-moulin.fr/atoutmath ») déborderait du bord droit sur un 4/3 —,
sans protocole et sans barre finale. UN SOUS-DOSSIER RESTE EN ENTIER : sans son
chemin, l'élève n'arrive nulle part. Et le `www.` reste : il se tape, et
certains hébergements ne répondent QUE là.

> « c'est atout-math.fr »

Correction prise : c'était le DÉCOR de ma sonde qui disait « atoutmath.fr »,
pas le logiciel — l'écran lit `location.origin`, donc sa vraie adresse. Le
décor dit maintenant la sienne, pour que les photos ne mentent pas.

### DEUX DÉFAUTS TROUVÉS EN CHEMIN SUR LE MÊME ÉCRAN

`node tools/projectionDesCodes.mjs` était DÉJÀ ROUGE avant d'y toucher —
quinze mesures en échec, sur l'écran même dont il parlait :

1. **LA PREMIÈRE LIGNE DE CHAQUE COLONNE ÉTAIT BLANCHE.** La zébrure disait
   `nth-child(even)`, mais l'en-tête « identifiant / code » est le PREMIER
   enfant de la section : la première ligne d'élève est donc le deuxième, et
   elle était peinte en blanc. Chaque colonne s'ouvrait sans couleur, pile là
   où l'œil se pose pour savoir dans quelle colonne il est. Rémy avait demandé
   « 2 colonnes avec des couleurs pour pas confondre ». Un mot : `odd`.
2. **LES IDENTIFIANTS ÉTAIENT COUPÉS SUR UN PROJECTEUR 4/3.** Trente sur
   trente, en points de suspension, sur un 1024 × 768 avec des noms longs. Un
   identifiant tronqué n'est plus un identifiant : l'élève ne peut pas se
   connecter, et personne ne le voit du tableau. La formule de largeur comptait
   3,4 em « pour le code plus les marges » ; le compte posé en donne 5,9 — six
   signes à 0,6 em mais en corps 1,1 avec 0,1 em d'interlettrage font déjà
   4,56 em, et les marges 1,3 de plus. L'ancien commentaire disait même que le
   min() de la feuille de style s'en chargerait : il ne peut rien quand c'est
   la borne de largeur elle-même qui ment.

Les trois écrans sont au vert : « Tout tient sur un écran. »

### LES DEUX AUTRES

· **Le décompte du classement** (son idée) : trois secondes après la dernière,
  tout le monde regarde le même décompte pendant que les scores arrivent et que
  l'état se redemande à chaque seconde. C'est le mécanisme des douze secondes
  d'annonce, par l'autre bout : **le départ était commun, l'arrivée doit
  l'être.** Mesuré à trois élèves : même podium, même instant, rangs justes.
· **La vraie réponse** : 800 ms → 2 400 ms, la mesure écrite en toutes lettres
  sous les points (« c'était 130° — tu as dit 75° »), et un bouton
  « Suivant → » pour qui veut aller plus vite. Un doigt ou une touche abrège.

### LOT 2 — LE SCORE COLLECTIF, FAIT — 7 novembre

**UNE SEULE ADDITION, TROIS FAÇONS DE LA MONTRER.** C'est la décision qui tient
tout le lot : la barre de la classe, les deux équipes et le record sortent du
MÊME total (`cumulDuDefi`, une ligne par élève), et ne diffèrent que par ce
qu'on en affiche. Trois comptes séparés auraient fini par ne plus dire la même
chose — c'est la règle qui a déjà servi trois fois cette semaine.

· **La barre de la classe.** Un but commun, et une seule barre. C'est l'exact
  contraire du classement : personne n'est désigné, et **l'élève lent y pousse
  la même barre que les autres** — de toutes les façons de jouer, c'est la
  seule où il n'a rien à perdre. À la fin : « GAGNÉ ! » ou « Il manquait 8
  points », jamais « perdu » ; un but raté reste un total que la classe a
  construit à trente, et le nombre qui manque est une raison de recommencer.
· **Les deux équipes.** Le tiers chemin : la compétition reste, mais entre
  groupes. **Rien à régler** — le serveur partage la classe une ligne sur deux
  dans l'ordre des identifiants : exactement équilibré, stable d'un défi à
  l'autre, et l'élève retrouve sa couleur chaque fois. Demander à Rémy de
  répartir trente élèves, c'est lui demander deux minutes qu'il n'a pas.
· **Le record.** La classe contre elle-même, de semaine en semaine. Il se
  CALCULE (la somme d'un défi passé, la meilleure de toutes) plutôt qu'il ne se
  range : une table de records serait une seconde vérité à tenir d'accord, et
  elle se tromperait au premier score qui arrive en retard — ce qui arrive à
  chaque défi.

**« OBJECTIF AUTO », ET POURQUOI LE SERVEUR CHOISIT À SA PLACE.** C'est le seul
endroit du logiciel où cela se produit, et il y a une raison : debout devant
trente élèves, il n'a pas trois secondes pour calculer un but — et un but tiré
au hasard est soit gagné en vingt secondes, soit hors de portée. Dans les deux
cas la barre ne sert plus à rien, ce qui est pire que de ne pas l'avoir. La
règle est **le record + 10 %** : mesurée sur CETTE classe et CET exercice, elle
vaut aussi bien pour un défi de calcul (un point par bonne réponse) que pour un
défi d'estimation (jusqu'à cent points par question), là où un « cinq points
par élève » serait juste pour l'un et absurde pour l'autre.

**ET SANS RECORD, PAS DE BUT INVENTÉ.** Le premier défi sur un exercice est
celui qui ÉTABLIT le record ; l'écran de fin le dit à la classe en ces mots, et
le serveur le dit à Rémy au lancement — sans cette phrase, il croirait le
réglage cassé, et c'est le genre de silence qui fait abandonner une fonction.

**ZÉRO REQUÊTE DE PLUS, ET C'ÉTAIT LA VRAIE DIFFICULTÉ.** La barre a besoin du
score des trente PENDANT le défi, alors que chacun n'envoyait le sien qu'à la
fin. Trente ardoises qui écriraient toutes les trois secondes, c'est la
bousculade qui a coûté le podium de sa classe il y a deux jours, refaite
exprès. Le score monte donc DANS le battement qui passait déjà toutes les dix
secondes, par une boîte aux lettres de quatre lignes (`core/scoreDuDefi.js`)
qui évite un cycle d'imports. **Mesuré** (`tools/trenteDUnCoup.mjs`, étendu) :
quatre-vingt-dix battements de trente ardoises portant leur score, tous servis,
total exact, et le serveur n'a crié ni erreur ni verrou.

**CE QUI A ÉTÉ MESURÉ, ET COMMENT.**

· `tools/defiEnsemble.mjs` (neuf) — deux ardoises, le défi joué en vrai : la
  barre monte, les deux équipes sont là, **les deux élèves ne sont pas dans la
  même**, chacun voit laquelle est la sienne, le tableau de fin dit ce qui
  manquait et annonce le record. Et, en premier : **un défi au classement ne
  montre AUCUNE barre** — c'est lui qui attrape le piège de `[hidden]`, pour la
  troisième fois cette semaine.
· `tools/testApi.php` : 546 → 561 vérifications. L'addition du serveur et celle
  de SQL sont deux chemins indépendants vers le même nombre.
· Dix épreuves neuves, **toutes vues tomber** (`tools/epreuveTombe.mjs`).
· `npm test` 5 727, `boutEnBout` « TOUT SE SYNCHRONISE », `trenteDUnCoup` 30/30.

**IL RESTE LA NOTICE**, qu'il a demandée pour quand tout serait fini.

### « FAÇON TOURNOI, UN PLATEAU EN TEMPS RÉEL » — 7 novembre

> « Question technique on pourrait un peu façon tournoi mettre tous les élèves
> sur un plateau et jouer en temps réel ? »
>
> Puis, parce que j'avais répondu à côté en proposant des formes de plateau :
> « Non je n'ai pas été clair, je voulais savoir pour tester est-ce que je peux
> mettre 30 élèves sur un plateau et qu'il bouge en temps réel ? »

**IL DEMANDAIT SI LA MACHINE TIENT, pas quelle forme donner au plateau.** Ma
première réponse proposait trois dessins et un dialogue de choix : c'était la
réponse à une question qu'il n'avait pas posée. **Une question technique appelle
une mesure, pas un catalogue.**

**MESURÉ** — `tools/plateauEnTempsReel.mjs` (neuf), trente vraies ardoises
contre le vrai serveur PHP + SQLite, défi avec but commun ET deux équipes
(le réglage le plus cher : il oblige le serveur à additionner les trente lignes
et à les ranger en deux équipes à chaque battement) :

| Cadence | Requêtes | Servies | Médiane | 9e décile | Verrous SQLite |
| --- | --- | --- | --- | --- | --- |
| 30 élèves × 1/s | 600 | **600** | 27 ms | 51 ms | 0 |
| 30 élèves × 2/s | 720 | **720** | 26 ms | 49 ms | 0 |
| 30 élèves × 4/s | 1 200 | **1 200** | 26 ms | 48 ms | 0 |

**La médiane ne bouge pas de 30 à 120 requêtes par seconde** : on n'approche
même pas la saturation. Et les deux nombres qui disent « temps réel » :

· **Le plateau bouge à 100 % des secondes**, sur les trente ardoises.
· **Le bond d'un élève est vu par les vingt-neuf autres au battement suivant**,
  c'est-à-dire en une seconde — 30 sur 30.

**RIEN DE NOUVEAU N'EST NÉCESSAIRE CÔTÉ RÉSEAU.** La requête du battement monte
DÉJÀ le score de l'élève et redescend DÉJÀ le total de la classe (c'est ce qui
fait la barre du lot 2). Un plateau ne demande donc **aucune route nouvelle** :
seulement un rythme plus serré pendant le défi, et trente positions dans une
réponse qui part de toute façon — mesuré : 723 octets aujourd'hui, + 540 pour
les trente pions.

**CE QUE LA MESURE NE DIT PAS** : si son hébergement mutualisé accepte ce débit.
C'est une limite d'hébergeur, pas de logiciel. Mais le site d'essai tourne avec
QUATRE processus PHP là où un mutualisé en accorde dix à vingt-cinq — donc ce
qui passe ici est un plancher. Le calcul à faire chez lui : 30 requêtes/s × le
temps d'une requête. À 150 ms sur mutualisé, cela demande environ **cinq
processus PHP simultanés** — dans ce que son hébergement accorde.

**ET L'OBSTACLE QUI RESTE N'EST PAS TECHNIQUE.** Il avait choisi « podium + ta
place » pour ne pas désigner le dernier devant la classe. Un plateau projeté
avec trente prénoms met le plus lent visiblement dernier **pendant toute la
minute**, et non trois secondes. C'est sa décision ; j'ai trois formes qui
l'évitent (pions anonymes, deux chenilles d'équipe), à lui proposer s'il veut
qu'on le construise.

### LE PLATEAU DES NOMBRES — son jeu à lui — 7 novembre

> « J'aimerai bien qu'on fasse un jeu qui prend l'écran à 30, ce serait pour
> tester, on pourrait faire quoi ? »
>
> Puis, après mes quatre propositions : « sinon on est sur un plateau avec des
> nombres aux extrémités et on fonctionne par équipe, et sur le plateau chaque
> joueur porte un chiffre (qui peut changer) exemple un joueur de l'équipe rouge
> porte 7 et un autre 8 et il y a un 56 sur le plateau et il faut qu'il se
> retrouve pour prendre le 56 (on peut aussi faire cela pour l'addition). Si
> c'est un rouge et un bleu qui se rejoignent les points sont partagés. »
>
> Puis : « et j'aimerai bien un mode démo ».
>
> Puis, en voyant la première version : « je voyais plus les joueurs comme des
> ronds qui se déplacent librement pas case par case et quand on recouvre un
> carré, le carré s'éclaire. »

**SON JEU EST MEILLEUR QUE MES QUATRE PROPOSITIONS, et pour une raison précise :
les maths y sont DANS LE GESTE.** Les miennes posaient une question puis
récompensaient la bonne réponse — le calcul était à côté du jeu. Chez lui, pour
prendre le 56 il faut l'avoir décomposé AVANT de savoir qui chercher des yeux.
Un élève qui balaie le plateau en cherchant « qui porte un 8 ? » fait de la
décomposition, debout, sans qu'on le lui demande.

**ET SA RÈGLE DU PARTAGE EST LA MEILLEURE DU LOT.** « Si c'est un rouge et un
bleu qui se rejoignent les points sont partagés » fait trois choses à la fois :
personne n'est jamais bloqué faute de partenaire ; chaque rencontre adverse
pose un vrai choix (attendre son coéquipier pour tout gagner, ou prendre
l'adversaire déjà là pour la moitié tout de suite) ; et aucun des deux élèves
ne se sacrifie, donc ils le refont.

**CE QUI A ÉTÉ FAIT**

· `js/core/plateau.js` — la règle, PURE : qui prend quoi, avec qui, pour
  combien. Rien n'y lit l'heure, le document ni le réseau, donc toute la règle
  se mesure en millisecondes. **Sept défauts remis, sept épreuves tombées.**
· `js/ui/plateauUI.js` — le terrain, les ronds libres, les carrés qui
  s'éclairent, et les robots du mode démo.
· L'onglet **🎲 Le plateau** dans la barre de pilotage, rangé juste après le
  défi : ce sont les deux choses qui prennent l'écran de toute la classe.

**LES TROIS STYLES**, puisqu'il a répondu « propose les 3 styles de jeu » :
*en répondant* (pour devenir un 8, il faut trouver 8 — c'est là que le calcul
coûte quelque chose), *en ramassant* (des jetons au sol), *librement*. Ils se
choisissent dans la barre, et ils changent complètement la nature du jeu.

**DEUX OU TROIS PIONS**, son choix : 56 = 7 × 8, ou 2 × 4 × 7. **À trois, la
prise vaut le double** — réunir trois élèves au même endroit au même moment
coûte largement plus du double d'une rencontre à deux ; à une fois et demie,
personne ne tenterait deux fois.

**LES RONDS LIBRES : il avait raison.** Un déplacement de case en case fait du
jeu une suite de tours, et deux élèves qui se cherchent se croisent par
à-coups. Des ronds libres font de la RENCONTRE le geste central. Mesuré après
le changement : treize prises dans la fenêtre où il y en avait six.

**CE QUI RESTE À FAIRE, et je le dis clairement : LE JEU EN RÉSEAU.** Ce qui
existe aujourd'hui est le jeu complet, jouable, mais en MODE DÉMO — un humain,
des pions tenus par l'ordinateur. Les trente ardoises demandent le serveur :
des tables pour les pions et les prises, une route, et la sonde à trente.
**La mesure du 7 novembre dit que le transport tient largement** (trente
ardoises à quatre battements par seconde, 120 requêtes/s, médiane 26 ms, aucun
verrou) — mais c'est un vrai morceau, et le mode démo existe précisément pour
qu'il juge la règle AVANT que je l'écrive.

### « COMMENT ON POURRAIT AMÉLIORER ? » — 8 novembre

**J'AI D'ABORD MESURÉ LE JEU AVANT DE PROPOSER QUOI QUE CE SOIT** — soixante
secondes de démo à douze puis à trente joueurs :

| | Prises | À deux | **À trois** | **Partagées** |
| --- | --- | --- | --- | --- |
| 12 joueurs | 69 | 68 | **1** | 8 |
| 30 joueurs | 47 | 47 | **0** | 0 |

**LA PRISE À TROIS QU'IL A CHOISIE EST MORTE : une sur cent seize.** Et ce
n'est pas un défaut de réglage, c'est structurel — **tant qu'une paire suffit,
la paire arrive toujours la première**. Doubler les points n'y change rien.
Sa règle ne vivra que s'il existe des carrés que deux NE PEUVENT PAS prendre :
avec des nombres de 2 à 9, deux pions ne dépassent jamais 81, donc un carré à
90 ou 126 est forcément à trois — et l'élève le lit à l'œil.

**CE QUE J'AI REFUSÉ DE CORRIGER** : la cadence (69 prises par minute) et
l'absence de partage sont des ARTEFACTS DE ROBOTS. Mes pions ne connaissent ni
l'hésitation ni la négociation, et ils vont toujours au plus proche — donc ils
rencontrent leur propre couleur. Avec de vrais élèves les deux nombres
changeront beaucoup, et corriger maintenant serait corriger un fantôme.

**SON CHOIX : « Choisir ce qu'on travaille ».** C'était le bon, et c'était le
manque le plus coûteux : dans tout le reste du logiciel il choisit le chapitre,
et le plateau tirait dans les huit tables mélangées. **Un jeu qu'on ne peut pas
accorder à sa séance reste une récréation.**

Fait : un déroulant « sur quoi on joue » — toutes les tables, une table précise
(2 à 9), les tables dures (6, 7, 8), les petites (2 à 5), ou les grands
nombres. Le plateau ne pose alors que des carrés de ce qu'on révise, **les
carrés qui repoussent en cours de partie suivent le même réglage** (sans quoi
le réglage s'effacerait tout seul au fil de la partie), et les nombres de
DÉPART se tirent parmi ceux qui servent sur ce plateau-là — sinon la partie
commencerait par trente changements de nombre avant le premier geste.

**TROIS DE MES CINQ ÉPREUVES NEUVES NE GARDAIENT RIEN**, et `epreuveTombe` l'a
dit. L'une d'elles mordait dans le vide de la pire façon : elle vérifiait qu'un
plateau filtré à l'absurde portait bien dix carrés — ce qui était vrai, avec dix
carrés portant `undefined`. Et pour une autre, **c'est mon défaut qui n'en
était pas un** : filtrer sur un seul facteur au lieu des deux donne exactement
les mêmes valeurs, puisque 7 × 8 et 8 × 7 sont le même carré.

**IL RESTE** : les gros carrés forcément à trois, et le halo qui montre qui
complète (sans quoi, chercher « qui porte un 8 » parmi trente ronds sur une
tablette risque d'être le vrai mur). Et toujours le jeu en réseau.

### LES PRÉNOMS, ET LA PÉNALITÉ — 9 novembre

> « Il faudrait une option pour les prénoms et si on se trompe on a une
> pénalité »

**LES PRÉNOMS SONT UNE OPTION, ET PAS UN RÉGLAGE PAR DÉFAUT**, parce qu'ils
posent la question que Rémy avait lui-même tranchée pour le podium du défi :
écrire trente prénoms au tableau, c'est désigner celui qui ne prend rien. Mais
ici, ils répondent à la vraie difficulté du jeu — **trouver QUI porte le 8
parmi trente pastilles**. Le nombre reste DANS le rond (c'est lui qui décide la
prise), le prénom va dessous.

**LA PÉNALITÉ A DEMANDÉ DE TRANCHER CE QU'ELLE COÛTE**, et les deux lectures
n'enseignent pas la même chose : **être figé** coûte du TEMPS, se voit du fond
de la classe et ne désigne personne dans le score ; **perdre des points** coûte
à l'ÉQUIPE, ce qui est plus dur et correspond à ce que « pénalité » veut dire
le plus souvent en classe. J'ai donc fait des deux un réglage — figé 4 s,
−20 points, les deux, ou aucune — plutôt que de choisir à sa place.

**ET UN PLANCHER À ZÉRO** : une équipe à −40 au tableau, devant la classe,
désigne un groupe d'élèves comme étant en dessous de rien. C'est la même règle
que pour le défi, où l'on n'écrit jamais « perdu ».

**OÙ L'ON PEUT SE TROMPER, ET NULLE PART AILLEURS.** Il n'y a qu'un endroit
dans ce jeu où l'on peut avoir tort : la question qu'on répond pour devenir un
nombre. Marcher au mauvais endroit est un choix, pas une erreur. **La pénalité
ne joue donc qu'avec le style « en répondant »** — et il faut le dire plutôt
que de laisser croire qu'un réglage agit alors qu'il ne peut pas.

**TROIS DÉFAUTS TROUVÉS PAR LA MESURE, ET PAS UN PAR LA RELECTURE :**

1. **`bouger()` ignorait le gel.** La pénalité ne vivait que dans la boucle
   d'animation — donc pour un élève au clavier ou au doigt. Le chemin programmé,
   lui, la contournait : un rond figé avançait quand même. *Une règle qui ne vit
   que dans l'interface n'est pas une règle.* C'est la sonde qui l'a dit.
2. **Le tirage d'erreur des robots se faisait à chaque image**, soixante fois
   par seconde : un pion qui avait besoin de changer se trompait presque
   aussitôt et se refigeait dès qu'il dégelait. **Vu sur la photo : trois pions
   sur six gris en même temps.** Une tentative est maintenant limitée à une par
   seconde et demie, comme un élève qui réfléchit puis tape.
3. **Mon bandeau rouge posait du blanc sur `--danger`** — 3,76 de contraste. La
   garde d'accessibilité du dépôt l'a refusé net ; le jeton prévu pour porter du
   blanc est `--danger-fond` (6,29).

**ET LES PIONS DE L'ORDINATEUR SE TROMPENT EXPRÈS**, environ une fois sur sept.
Sans cela la pénalité n'arriverait JAMAIS en démo : Rémy réglerait « on perd des
points » et ne verrait rien se passer. C'est une erreur SIMULÉE, écrite comme
telle dans la source pour que personne ne la prenne pour une mesure.

### LES TROIS JEUX VIFS — 9 novembre

> « Quel autre type de jeu fun on pourrait faire ? » … puis, devant mes quatre
> premières idées : « Je préfère un jeu assez rapide fun » … puis « Les 3 sont
> top tu peux y aller ».

**MES QUATRE PREMIÈRES IDÉES ÉTAIENT TROP CÉRÉBRALES**, et l'une était même
mauvaise : une bataille navale à trente, c'est chacun qui tire une fois tous
les trente tours. Il avait raison, et sa correction a donné le bon critère —
**tout le monde bouge en même temps, en continu, et une décision mathématique
se prend en une seconde sous pression.**

· 🐈 **LE CHAT PERCHÉ** — on n'est sauvé que POSÉ sur un nombre qui obéit. Le
  chat tourne, la consigne change, et le perchoir d'il y a vingt secondes ne
  vaut plus rien. **Un camarade délivre celui qui est pris** : sans cela, un
  élève attrapé en début de partie regarderait les autres jouer, ce qui est le
  pire écran qu'on puisse donner à un enfant de sixième.
· 🏃 **LA RUÉE** — on ramasse les bons nombres, on évite les autres.
· 🌧 **LA PLUIE** — les nombres tombent, on n'attrape que les bons.

**UN SEUL ARBITRE POUR LES TROIS** (`core/consignes.js`). Si « 51 est-il
premier » recevait une réponse ici et une autre là, l'élève serait pris au chat
perché pour une raison qui lui donnerait des points à la ruée — et PERSONNE ne
le verrait, parce que chaque jeu, pris seul, aurait l'air juste.

**ET LA PART DE BONS NOMBRES EST UNE RÈGLE DE JEU**, pas un détail de tirage :
un terrain où tout obéit se ramasse les yeux fermés, un terrain où rien n'obéit
fait courir trente élèves pour rien. On vise un peu moins de la moitié, et on
le garantit.

**QUATRE DÉFAUTS TROUVÉS PAR LA PHOTO, AUCUN PAR LA RELECTURE :**

1. **Le rond couvrait entièrement le nombre sur lequel il était perché** — or
   c'est exactement ce que la classe doit lire pour savoir s'il a eu raison. Le
   pion s'assoit maintenant AU-DESSUS, comme sur une marche : les deux se
   voient, et « être perché » se comprend sans qu'on l'explique.
2. **Puis le prénom est retombé sur le nombre.** Il passe au-dessus du rond :
   prénom, rond, nombre.
3. **La pluie était vide** — deux gouttes pour douze paniers, onze élèves qui
   regardent le douzième jouer. Et, faute de bonne goutte, **les robots
   couraient après une mauvaise** et se faisaient punir, ce qu'aucun élève ne
   ferait : un joueur sans cible ATTEND, ou s'écarte. *Ne rien prendre est un
   coup valable*, et c'est aussi ce qu'on veut montrer à la classe.
4. **Sept pions sur douze étaient figés à la ruée** : ils ramassaient de
   mauvais nombres EN LES FRÔLANT sur le chemin d'un bon. Le rayon de
   ramassage y est maintenant plus serré qu'au perchoir — passer à côté d'un
   nombre ne doit pas valoir le prendre, sinon l'élève est puni pour s'être
   déplacé plutôt que pour avoir mal calculé. Mesuré : 7 → 4,3 figés, et 27 →
   51 ramassages réussis.

**ET LA GARDE DES ONGLETS A REFIRÉ** (8 → 9). Je l'ai rendue plus utile au
passage : elle NOMME désormais les onglets au lieu de les compter — « 9 outils
au lieu de huit » était vrai et inutile, il fallait rouvrir le fichier pour
savoir lequel était arrivé. Deux fois en deux jours.

**IL RESTE** : les trois jeux n'existent qu'en MODE DÉMO, comme le plateau. Le
réseau reste le gros morceau commun aux quatre.

---

## « Fais tout » — le plateau joué par une vraie classe

**Ce qu'il a dit** : « Fais tout ».

**Ce que ça voulait dire**, après « Tu as mis des modes démos » : les quatre
jeux de classe ne se jouaient que dans un seul navigateur, contre des pions de
l'ordinateur. Il faut qu'une classe entière y joue.

**Fait, en trois temps** :

1. **Le serveur** — deux tables, et pas une de plus. Il ne connaît AUCUNE règle
   du jeu : il tient où est tout le monde, et qui est arrivé le premier. Mesuré
   à trente ardoises : 600 requêtes sur 600, médiane 28 ms, 81 prises pour 81
   distinctes, aucun verrou.
2. **Le noyau client** — un second battement, à la SECONDE et seulement pendant
   la partie. Le battement de séance, à dix secondes, porte le reste.
3. **Le plateau en réseau** — le même écran que la démonstration, avec trois
   différences : pas de pions de l'ordinateur, une prise est RÉCLAMÉE au lieu
   d'être encaissée, et les scores descendent du serveur.

**Ce qu'il voit de neuf** : dans l'onglet 🎲 Le plateau, un bouton **Lancer à la
classe** à côté de **Essayer en démo**, une durée, et une ligne qui dit pendant
la partie le score des deux équipes, combien d'élèves sont sur le terrain et ce
qu'il reste. La notice est dans `docs/notice-du-plateau.md`.

**LE DÉFAUT QUE RIEN NE VOYAIT, et comment il a été trouvé** : le serveur
lançait la partie, le direct du professeur la voyait, la route du jeu la
servait, et 581 vérifications d'API passaient — mais AUCUNE ardoise ne
l'apprenait. Le battement de séance nomme ses colonnes une par une, et les cinq
colonnes du jeu n'y étaient pas. Une ligne sans fin de partie veut dire « aucune
partie » : le défaut rendait exactement la même réponse que le repos. Il a fallu
trois VRAIS navigateurs (`tools/plateauEnClasse.mjs`) pour le voir — et c'est la
règle du dépôt, encore une fois : une mesure qui n'emprunte pas le chemin de
l'utilisateur ne mesure pas son problème.

**IL RESTE** : les trois jeux vifs — le chat perché, la ruée, la pluie. Leur
terrain se remet en place au hasard LOCAL quand on ramasse un jeton : trente
ardoises tireraient trente terrains différents. Il faut les rendre fonction de
la graine et de l'horloge du serveur avant de les brancher. En attendant, une
partie d'un de ces trois jeux annoncée par le serveur est IGNORÉE par l'ardoise
— mieux vaut ne rien ouvrir qu'ouvrir un jeu qui ne serait pas le même pour
tous.

---

## « j'aimerai bien avoir les jeux plateaux dispo/demo dans les derniers jeux »

**Ce qu'il a dit**, le 11 novembre, au lendemain du plateau en réseau.

**Ce que ça voulait dire** : les quatre jeux de classe ne vivaient que dans sa
barre de pilotage — ouvrir une classe, aller au direct, trouver l'onglet. Il les
veut là où l'on cherche un exercice.

**La question que j'ai posée avant de m'y mettre** : jusqu'où les faire entrer ?
Un simple bloc « essayer en démo » en tête de la fenêtre des nouveautés, ou de
VRAIES entrées du catalogue ? Il a répondu : de vraies entrées.

**Fait** : quatre exercices — `LT` Le Plateau des Nombres, `HC` Le Chat Perché,
`RU` La Ruée, `LU` La Pluie de Nombres. Ils apparaissent dans « Les derniers
exercices », dans la recherche, par leur code dicté ; ils se posent dans un
parcours et dans le bac à sable ; ils gardent tous leurs réglages.

**CE QUE LA SONDE A VU, ET QU'AUCUNE ÉPREUVE N'AURAIT DIT** : ces quatre écrans
sont des VOILES PLEIN ÉCRAN — c'est leur raison d'être en classe. Posés dans le
cadre du meneur, ils le recouvraient : plus d'entête, plus de bouton pour
sortir. Corrigé, puis mesuré encore : la rangée du bas débordait quand même de
20 px au plateau et de 44 px au chat perché — la manette et le clavier des
nombres passaient sous le bord. La hauteur du terrain était écrite en `vh`, ce
qui est juste en plein écran et faux dans un cadre ; elle se mesure maintenant
sur la carte. Et la croix du jeu, qu'on venait de masquer, servait d'écart entre
le score des Orange et le temps restant : les deux nombres se touchaient.

**TROIS DÉFAUTS QU'ON NE VOIT QU'EN REGARDANT.** Les trois ont été trouvés sur
des photos, pas sur des chiffres.

**CE QUE J'AI VU SANS LE CORRIGER** : à la ruée, douze pions de l'ordinateur
ramassent les bons nombres en quelques secondes, et le terrain peut n'en porter
aucun pendant un moment — chaque jeton ramassé est remplacé à pile ou face. Ce
n'est pas nouveau et ce n'est pas un défaut d'écriture : c'est un choix de
règle, et les règles de ses jeux sont à lui.

---

## Le chapitre des puissances de 10 — trois manques, trois ajouts

**Ce qu'il a dit**, le 12 novembre : « je ne crois pas qu'il y ait des calculs
du genre 5 × 10² ou 6 × 10⁻⁵ etc. Et j'aimerai bien des exercices de
conversion avec milli, million (on peut proposer un tableau). J'aimerai bien un
jeu où on relie 10² à 100, 10⁻³ à 0,001, etc »

**Il avait raison sur les trois.** Le chapitre portait quatre exercices —
reconnaître, transformer, les préfixes, les règles de calcul — et :

- aucun ne pose « 5 × 10² ». « Écriture scientifique » demande bien d'écrire
  3,47 × 10⁴ sans puissance de 10, mais il tire TOUJOURS deux ou trois chiffres
  significatifs, et il présente le geste comme un changement d'écriture.
  « Calculer avec des Puissances », lui, travaille 10⁵ × 10³ — des puissances
  SEULES, sans nombre devant ;
- les préfixes existaient, sans tableau ;
- rien ne permettait de relier deux colonnes : le Memory CACHE ses cartes, et
  « Relier les points » est un point à point.

**Fait** : `UP` Multiplier par une Puissance de 10 (cinq marches, dont le
produit et le quotient de deux écritures — son « etc. »), `MK` Milli, Kilo,
Méga — le tableau, `EP` Relier les Puissances de 10 (quatre familles de cartes,
dont « un million ↔ 10⁶ »).

**CE QUE LE RANGEMENT A RENDU** : le tableau des préfixes n'a coûté que DIX
LIGNES. Une famille du tableau de conversion est une liste d'unités et un
ÉCHELON — le nombre de colonnes que chaque unité coiffe. Les aires en coiffent
deux, les volumes trois ; les préfixes trois aussi, puisqu'ils vont de mille en
mille. Le moteur n'a pas bougé d'une ligne. C'est le genre de moment où l'on
voit à quoi servent les décisions prises six semaines plus tôt.

**TROIS DÉFAUTS TROUVÉS EN MESURANT, ET AUCUN N'ÉTAIT CELUI QUE JE CHERCHAIS** :

1. Sur `(4 × 10⁴) ÷ (2 × 10²)`, deux distracteurs valaient la bonne réponse —
   4 ÷ 2 et 4 − 2 font tous les deux 2 — et le garde-fou les écartait tous les
   deux. **L'élève recevait un QCM à DEUX choix, dont le bon** : une chance sur
   deux sans rien savoir.
2. Sur la fiche papier, « et donne le résultat sous la forme a × 10ⁿ »
   occupait deux des trois lignes de chaque question, neuf fois de suite. C'est
   exactement ce qu'il avait dit de l'exercice voisin : « mets juste calcule ».
3. Dans le jeu, une partie mélangée sur soixante-cinq mettait **la même
   écriture des deux côtés** — « 10³ » à gauche, et « 10³ » à droite en face de
   « kilo ». L'élève reliait 10³ à 10³, ce qui est vrai, et on le comptait
   faux. Une erreur comptée sur une réponse juste est ce qu'un exercice peut
   faire de pire.

**ET DEUX PETITES CHOSES VUES SUR DES PHOTOS** : le tableau des préfixes
affichait « Attention : hecto vient avant déca » — deux étiquettes qu'il ne
porte pas ; et dans le jeu, une carte sur deux devenait verte, celle de droite,
parce que la classe de base peint l'élément qu'on lui donne. Deux cartes
reliées par le même trait n'avaient pas l'air d'avoir le même statut.

---

## « une fois qu'on a posé ça va sur le site pour tester » — 12 novembre

> « et aussi pour l'admin, une fois qu'on a posé ca va sur le site pour tester 🙂 »

**CE QUE LA PAGE FAISAIT** : elle renvoyait vers ELLE-MÊME. Après une pose
réussie elle disait d'ouvrir `api/install.php`, puis « revenez ici et regardez
la santé ». Pas une fois, au moment précis où l'on vient de poser une version
neuve, elle ne proposait d'aller la VOIR : il fallait retaper l'adresse du site
à la main.

**Fait** : deux gestes numérotés — install.php d'abord, le site ensuite —, un
bouton « Aller sur le site et tester » qui s'ouvre à côté pour que
l'administration reste ouverte, et **le numéro de version lu sur le disque**,
qui dit ce qu'on doit retrouver en bas de l'accueil. Pas d'anti-cache sur ce
lien, et c'est vérifié : `sw.js` sert la page au RÉSEAU D'ABORD — « servir la
PAGE depuis le cache ferait un logiciel qui ne se met plus jamais à jour ».

**MESURÉ DANS UN VRAI NAVIGATEUR**, le chemin entier : entrer dans
l'administration, ouvrir le guichet, téléverser une archive, la poser, et
regarder. Cinq points verts, zéro erreur de page. Cette branche-là ne se
mesure pas en lisant le code : son propre commentaire le dit, « le rendu de
toute la section s'arrêtait là — sans un mot à l'écran, puisque les erreurs ne
s'affichent pas en production ».

**ET L'ÉPREUVE A TROUVÉ UN DÉFAUT QUE JE VENAIS D'ÉCRIRE** : pour lire le
numéro de version, j'avais recopié la fenêtre de `lireArchive` — quatre
kilo-octets — sans vérifier qu'elle suffisait ici. Le premier `?v=` d'index.html
est à l'octet **4907**. La fonction rendait une chaîne vide. Et du même coup
l'épreuve a dit que `lireArchive`, qui en lit huit mille, passait de justesse :
un en-tête qui grossit de trois kilo-octets lui ferait perdre la version SANS
UN MOT, et l'aperçu d'archive cesserait simplement de l'afficher. Les deux
lisent maintenant seize mille, et `testApi.php` garde la MARGE, pas seulement
le résultat — en lisant la fenêtre dans `deposer.php` plutôt qu'en la
recopiant.

---

## Le tableau des préfixes : « il faut que ce soit plus simple » — 12 novembre

> « pour le tableau des mega w, kw, Mets le nom dans le tableau et leur
> équivalent non minifié , il faut que ce soit plus simple et aussi milli et on
> place dans le tableau au départ »

**CE QU'IL VOYAIT, ET LA PHOTO LE DIT MIEUX QUE MOI** : quatre cases vides,
quatre étiquettes — W, MW, mW, kW — et sous le tableau, l'aide : « Attention :
« m » minuscule est MILLI, « M » majuscule est MÉGA ». L'exercice ouvrait donc sur
un **tri de préfixes à la casse**, avant la moindre conversion. Celui qui s'y
trompait n'atteignait jamais le calcul, qui est pourtant tout l'exercice.

**Fait**, et les trois demandes vont ensemble, ce qui ne se voyait pas au
premier coup d'œil : les étiquettes sont posées d'entrée (`enPlace`), donc
l'en-tête peut porter le nom entier et l'équivalence sans donner la réponse
d'une étape qui n'existe plus. Trois lignes par colonne : **MW / mégawatt /
1 000 000 W**, et **mW / milliwatt / 0,001 W** pour son « et aussi milli ».

**CE QU'ON N'A PAS FAIT, ET POURQUOI** : les longueurs gardent l'étape 1.
Placer km, hm, dam… EST la leçon de ce tableau-là, et l'élève connaît ces mots
depuis le CM2 ; écrire « 1 000 m » sous « km » donnerait la conversion qu'on
demande. C'est la famille qui décide, pas le jeu — une épreuve le garde.

**MESURÉ** : au doigt (390 px) et sur écran large, les deux tableaux dans la
même passe. Les préfixes ouvrent à l'étape ②, quatre noms, **zéro pixel de
débordement** — « 1 000 000 W » tient dans 78 px. Les longueurs ouvrent à
l'étape ①, sept étiquettes. Zéro erreur de page.

**ET SUR LE PAPIER AUSSI**, parce que la feuille porte le même tableau : une
seule rangée d'en-tête, de hauteur fixe et éprouvée, donc le nom va sur la MÊME
ligne — « MW mégawatt ». Et en le regardant, un défaut latent est apparu : le
corps des en-têtes se calculait sur « dam », trois lettres dans UNE colonne.
« MW mégawatt » touchait les deux traits épais de sa case ; il tenait encore
parce que l'énoncé de ce tirage était court, et rien ne l'aurait retenu au bord
sur un tirage plus long. Le calcul mesure maintenant ce qu'on écrit VRAIMENT,
et la largeur dont on dispose vraiment.

---

## « tu penses à d'autres exercices ? » — 12 novembre

**CE QUE LA RECHERCHE A TROUVÉ, ET QUI EST PLUS GROS QUE PRÉVU** : le catalogue
porte neuf exercices sur les puissances **de 10**, et RIEN sur 2⁵, (−3)², a⁰ ou
2⁻³. Entre « Puissances de 10 — reconnaître » (4e) et le calcul littéral aⁿ
(3e), il n'y a rien — et le chapitre `4-puissances` ne déclare que quatre
compétences, dix / scientifique / préfixes / règles, dont aucune ne couvre la
puissance d'un nombre quelconque. C'est pourtant par là que la leçon commence,
et c'est là que vivent les deux fautes les plus chères : (−3)² = 9 contre
−3² = −9, et 2⁵ lu comme 2 × 5.

**QUATRE PROPOSITIONS**, par ordre d'utilité : les puissances d'un nombre ;
ranger des écritures scientifiques (aucun exercice de rangement n'existe dans
le logiciel, pour aucun chapitre) ; les ordres de grandeur ; la frise des
puissances, de 10⁻¹⁵ à 10²⁶.

**IL A CHOISI LA FRISE** — le plus ambitieux des quatre. Elle reste à faire.

---

## Relier en tirant le trait, et le mode rigolo — 12 novembre

> « on pourrait aussi relier en appuyant et relachant entre les puissances de
> 10 et le traits se crées. et on peut faire un mode rigolo ou les cases
> bougent 🙂 »

**Fait** : on appuie sur une carte, on tire — le trait se dessine pendant le
mouvement, la carte visée s'allume —, et l'on relâche. Un trait lâché dans le
vide s'efface sans rien compter : un trait abandonné en l'air n'est pas une
réponse. Le geste à deux touches reste, parce qu'il a dit « AUSSI » : il est
plus sûr quand on vise mal, c'est celui que la démonstration montre, et c'est
le seul qui marche au clavier.

**Le mode rigolo** est un réglage, décoché au départ : chaque carte dérive de
six pixels sur sa propre cadence, et les traits la suivent image par image.
Quand tout est relié, l'écran se pose — chaque carte figée LÀ OÙ ELLE EST, pas
ramenée d'un coup à sa place de repos —, parce que le tableau fini est
justement celui qu'on vient relire.

**ET LE GARDE-FOU QUE J'AVAIS POSÉ « AU CAS OÙ » A CASSÉ LE GESTE D'AVANT.**
J'avais armé un verrou pour ignorer le « click » qui suivrait un glissement.
MESURÉ EN JOUANT, dans un vrai navigateur : il restait armé, et les DEUX
touches suivantes étaient avalées — après avoir lâché un seul trait dans le
vide, le geste à deux touches ne marchait plus du tout. Or ce verrou ne
protégeait de rien : quand on relâche ailleurs que sur la carte de départ, le
navigateur émet son « click » sur l'ANCÊTRE COMMUN des deux, jamais sur une
carte. Il a été supprimé, pas réparé. Un garde-fou contre un danger qui
n'existe pas ne protège rien ; il casse.

---

## « un exercice sur les règles sur les puissances » — 12 novembre

> « et un exercice sur les règles sur les puissances 10^3 * 10^2 = 10^(3+2) =
> 10^5 et on écrit l'opération sur les exposants à chaque fois »

**LE MOTEUR LE FAISAIT DÉJÀ, ET CE N'EST PAS SA FAUTE S'IL NE L'A PAS TROUVÉ.**
« Calculer avec des Puissances, pas à pas » écrit la ligne du milieu depuis
septembre. MESURÉ AU NAVIGATEUR avant de lui répondre : il ouvre sur « Combien
vaut 10³ ? », la première de ses NEUF marches, et la règle du produit n'arrive
qu'à la troisième. On peut cocher les marches une par une dans le panneau du
professeur — encore faut-il savoir qu'il est là.

**Fait** : `XP` Les Règles des Puissances. Pas une ligne de moteur à elle —
le même générateur, avec les cinq marches où l'on écrit vraiment une opération
SUR LES EXPOSANTS. Il ouvre sur « 10² × 10⁴ = ? », puis « On AJOUTE les
exposants », puis la ligne finale.

**ET UNE ÉPREUVE GARDE CE QUI NE SE VERRAIT PAS** : `marchesCochees` ne rend
jamais une liste vide — c'est la bonne décision, « tout décocher est un geste
qu'on fait en passant » —, mais la conséquence est redoutable ici. Si l'un des
cinq identifiants cessait de correspondre à une marche, l'exercice retomberait
EN SILENCE sur les neuf, et rouvrirait sur « Combien vaut 10³ ? » : le défaut
même qu'on vient de fermer, sans un message.

---

## « en division ou en fraction ? » — 12 novembre

> « pour les divisions de puissances, tu le présentes en division ou est en
> fraction »

**MESURÉ, PAS SUPPOSÉ** : en DIVISION, avec le signe ÷ — « 10¹⁰ ÷ 10⁵ = » à
l'écran comme sur la feuille des Règles, regardée à l'instant.

**ET CE N'EST PAS UN HASARD** : une décision écrite dans
`generators/puissancesCalcul.js`, à la marche de l'inverse, écarte déjà la
barre oblique. « Sur le papier, une fraction s'écrit EN COLONNE — numérateur
sur dénominateur —, et la barre oblique est une commodité d'écran : une feuille
qui l'imprime enseigne le contraire du cours. » C'est pourquoi l'exercice dit
« l'inverse de 10⁴ » et jamais « 1 / 10⁴ ».

**CE QUI RESTE OUVERT, ET QUI EST SON MÉTIER** : une VRAIE fraction en colonne
ne contredit rien — c'est l'écriture des manuels de quatrième. Elle demande un
rendu neuf à l'écran (facile) et sur le papier (de la géométrie PDF). En
attente de sa réponse.

---

## « 10^((-3)-(-5)) pour bien comprendre le principe » — 12 novembre

> « pour 10^(-3) / 10^(-5) il faut bien faire l'opération 10^((-3)-(-5)) pour
> bien comprendre le principe »

**MESURÉ AVANT** : le gabarit que l'élève avait sous les yeux affichait
« □^(−□ − (…)) ». Les parenthèses n'étaient mises que sur le SECOND exposant,
en vertu d'une règle écrite dans le fichier — « 5 + −6 ne se lit pas, 5 + (−6)
se lit ». C'est juste, et cela ne montre qu'à MOITIÉ ce qu'on fait : l'élève
doit voir DEUX NOMBRES RELATIFS et une opération entre eux, pas un nombre qui
commence par un signe et un relatif.

**Fait** : « □^((…) − (…)) », pour le quotient comme pour le produit — la même
raison vaut des deux côtés. L'explication et l'indice suivent.

**ET ON A VÉRIFIÉ CE QUI COMPTE VRAIMENT**, en TAPANT les deux écritures dans
un vrai navigateur (`tools/lignesDuMilieu.mjs`) : « 10^((−10)−(−5)) » et
« 10^(−9−(−4)) » sont acceptées toutes les deux, la ligne finale s'ouvre, et la
séance les compte. Changer l'écriture proposée ne vaudrait rien si l'élève qui
tape l'ancienne — juste, et enseignée jusqu'à hier — se voyait compter une
faute.

---

## La frise, précisée — 12 novembre

> « j'aime le fait de ranger sur une échelle de taille. On donne l'objet (en
> svg) sa valeur sous la forme de 10^... et on range »

Trois choses qui n'étaient pas dans ma proposition : l'objet est **dessiné en
SVG** (pas une émoticône), sa valeur est **donnée** sous la forme 10^…, et le
travail est de **ranger**. Ce n'est donc pas « retrouver l'ordre de grandeur
d'un objet » — ce qui serait de la culture générale —, mais « lire des
exposants et les ordonner », ce qui est le chapitre. Fait.

**Fait** : `EH` L'Échelle des Tailles. Une colonne de neuf cases, de 10⁴ m en
haut à 10⁻⁴ m en bas, un trait qui les relie, et cinq objets à poser — chacun
dessiné en SVG, avec sa valeur ÉCRITE sur la carte. On touche la carte puis sa
case, ou on la tire jusqu'à elle : le même geste qu'au reliage, demandé le même
jour.

**NEUF CASES POUR CINQ OBJETS**, et c'est la décision qui compte : si la frise
était pleine, les deux dernières cartes se placeraient PAR ÉLIMINATION, sans
lire un seul exposant. Trois mondes au choix — l'infiniment petit, autour de
nous, l'Univers —, neuf puissances chacun.

**QUAND ON SE TROMPE, ON NE DIT PAS « C'EST FAUX »** : on dit DE COMBIEN.
« Un autocar mesure 10¹ m. Là, c'est 10¹ fois trop grand. » L'écart des
exposants EST la leçon du chapitre, et il se lit directement.

**DEUX DÉFAUTS TROUVÉS EN REGARDANT, ET AUCUN NE SE SERAIT VU AUTREMENT** :

1. Le cadre s'effondrait en **une colonne de texte de soixante pixels**, à 390
   comme à 1280. J'avais écrit `container-type: size` sans largeur : `size`
   confine les DEUX axes et exige une taille définie. Aucune erreur de page,
   aucun test rouge — seulement une photo qui montre une bande verticale.
2. Au doigt, la **cinquième carte sortait de l'écran** : cinq cartes de 74
   pixels font 410 pixels pour 390 disponibles. Elle restait atteignable en
   faisant défiler la bande, donc tout « marchait » — mais une carte qu'il faut
   aller chercher dans un geste que rien n'annonce est une carte qu'on ne voit
   pas. La réserve s'enroule maintenant sur deux rangées.

**ET QUATRE DESSINS ONT ÉTÉ REFAITS APRÈS LES AVOIR REGARDÉS**, sur une planche
qui les montre tous les vingt et un d'un coup (`tools/tmp/planche.mjs`) : la
fourmi était un nœud papillon, « La France » était une carte routière pliée, et
les deux DISTANCES — Terre-Lune, Terre-Soleil — se lisaient comme des orbites.
Elles partagent maintenant le même motif : deux astres, et la double flèche de
l'écart entre eux. Un fragment SVG qui ne trace rien ne lève aucune erreur : il
ne se voit qu'à l'œil.

**PAS DE FICHE PAPIER**, et c'est dit plutôt que caché : une frise imprimée
serait belle, mais elle demande de porter les dessins dans le PDF — un vrai
chantier de géométrie. À proposer à Rémy plutôt qu'à bâcler.

---

## « où est la recherche ? » — 12 novembre, le même jour

> « c'est hyper facille l'échelle des tailles, il suffits de placer 10^4 à 10^4
> où est la recherche ? »

**IL AVAIT RAISON, ET LE DÉFAUT ÉTAIT ENTIER.** La carte disait « 10⁴ m », la
case disait « 10⁴ m » : c'était apparier deux étiquettes identiques. J'avais
pris sa phrase — « on donne l'objet, sa valeur sous la forme de 10^… » — au
pied de la lettre, et j'en avais fait un exercice sans une ligne de
mathématiques. Le commentaire que j'avais écrit disait même « le travail est de
LIRE cet exposant et de le placer » : c'est de la lecture de symbole, pas du
calcul.

**LA RECHERCHE VIENT DE L'ÉCART** entre ce que porte la carte et ce que porte
l'échelle. Quatre façons de le créer lui ont été proposées ; il en a retenu
deux, et il a tranché une troisième chose :

> « par contre reste sur des puissances de 10 »

Donc des puissances PURES — jamais 1,27 × 10⁷. Ce qui écarte au passage un
piège que j'allais devoir éviter à la main : avec une mantisse, le mont Blanc
(4 810 m) est d'ordre 10³, mais 4 810 est plus proche de 10 000 que de 1 000,
et l'élève qui répond 10⁴ a un raisonnement défendable.

**Fait** : un réglage « Ce qui est écrit sur la carte », avec trois écritures.

- **l'écriture décimale** (par défaut) : « ≈ 0,000 1 m » en face de « 10⁻⁴ m ».
  Il faut compter les rangs. C'est le geste du chapitre.
- **rien que le nom** : « Un virus », et l'on cherche. Et si l'on se trompe,
  **l'erreur écrit la mesure sur la carte** — en décimal, pas en puissance :
  l'élève a donc appris la taille ET gardé son exercice. Sans cela, le mode
  serait une devinette : on cherche, on se trompe, et l'on ne sait toujours pas.
- **la puissance** : ce qu'il a jugé trop facile. Gardé pour la toute première
  fois, jamais par défaut.

**ET LE « ≈ » N'EST PAS UNE PRÉCAUTION DE STYLE.** Vu sur la mesure : la carte
annonçait « Un élève · 1 m », alors qu'un élève mesure un mètre soixante.
Puisque les valeurs sont des puissances pures, la carte porte un ORDRE DE
GRANDEUR : l'écrire sans le dire était faux. Une épreuve le garde.

**MESURÉ** : les trois écritures jouées dans un vrai navigateur, au doigt et
sur écran large — aucune carte ne recopie l'étiquette d'une case, l'erreur
révèle bien l'écriture décimale (et pas la puissance), la carte reste en main
après une erreur, et les cinq objets se rangent. Zéro erreur de page.

---

## « fais les deux et améliorer les dessins » — 12 novembre

**LES DESSINS**, sept repris après les avoir regardés sur la planche : la
bactérie avait deux points qui faisaient des yeux (c'était une tête), le cheveu
était deux traits au lieu d'une mèche, le bonhomme avait les bras plantés au
milieu du tronc et finissait sur deux traits en l'air, l'autocar avait deux
tirets pour fenêtres, « La France » gagne Paris et la Corse — dehors, ce qui
est exact —, la Terre de « Terre–Lune » est devenue un vrai globe, et la fourmi
est passée DE PROFIL. Vue de dessus, ses six pattes partaient en étoile et
faisaient un paquet de traits : deux versions regardées, deux fois illisible.
De profil on n'en voit que trois, et les antennes ne s'y confondent plus.

**LA FRACTION**, à l'écran : un réglage « Écrire les divisions », qui empile le
numérateur sur le dénominateur avec une barre HORIZONTALE. La division reste le
défaut, parce que c'est l'écriture du signe qu'on travaille d'abord — « le
signe ÷ porte sur les nombres, pas sur les exposants ». Et l'énoncé LU ne
change pas : `prompt` garde le ÷, parce qu'il est lu à voix haute, journalisé
et comparé dans les épreuves ; seul l'affichage empile.

**CE QUI N'A PAS ÉTÉ FAIT, ET POURQUOI** : la fraction sur le PAPIER. Tout le
mécanisme existe — `RE_FRACTION`, `porteUneFraction`, l'interligne qui passe à
1,85 quand une fraction est là, et un dessin PDF dans `fiches/theoremes.js`.
Mais sa notation n'accepte que des étages de CHIFFRES, et « 10⁸ » en porte un
en exposant. L'élargir touche un motif partagé par toutes les fiches, avec
trois lecteurs à synchroniser — « en ajouter une sans faire le tour des trois,
c'est composer sur une largeur et imprimer sur une autre ». C'est un chantier à
part, pas une ligne à glisser au passage.

**LA FRISE SUR PAPIER**, elle, est faite. À l'écran on dépose, sur la feuille
on ÉCRIT : l'élève inscrit la LETTRE de l'objet dans la case de sa taille.
Neuf cases, cinq objets, quatre cases vides — la même règle qu'à l'écran, pour
la même raison. Deux échelles par page.

**PAS DE DESSINS SUR LA FEUILLE**, et c'est une décision du dépôt qu'on
applique, pas un oubli : « une image tramée sur une photocopie donne des traits
gris et baveux, alors qu'un trait vectoriel sort net à n'importe quelle
échelle ». Porter les vingt et un dessins en vectoriel est un chantier à part ;
le nom et la mesure suffisent à faire l'exercice, et ils se photocopient.

**MESURÉ** : la feuille et sa page de solutions REGARDÉES — chaque lettre est
dans sa case, les étiquettes portent leurs exposants (la police du PDF n'en a
pas : c'est `texteRiche` qui les dessine), et la liste des objets ne donne que
des écritures décimales, jamais la puissance que la case demande.

---

## « j'ai eu tout bon et il dit que j'ai eu faux » — 12 novembre

**C'EST LE DÉFAUT LE PLUS GRAVE DE LA JOURNÉE**, et il était à moi. Photo
d'écran : après avoir rangé une frise entière sans une erreur, « Tu as 1 bonne
réponse, il en faut 4 » — et l'exercice en demandait cinq.

**DEUX CAUSES, L'UNE DERRIÈRE L'AUTRE.**

1. `terminerPartie` fait DEUX choses : elle compte une réussite, et elle
   appelle `runner.partieTerminee`, qui **clôt l'étape**. Elle convient aux
   jeux qui ont une vraie fin — un échec et mat, un plateau rempli. Pas à ceux
   dont l'unité se répète. Un exercice réglé sur cinq frises s'arrêtait donc à
   la première.
2. Corrigé cela, la SECONDE frise ne comptait toujours pas : `poses` survivait
   d'une manche à l'autre. À la deuxième, il contenait déjà les cinq objets de
   la première, si bien que « tout est rangé » n'était plus jamais vrai. La
   frise se rangeait en entier sans être comptée. Mesuré : « 1 / 5 » après
   deux frises.

**ET LE MÊME DÉFAUT DORMAIT DANS « RELIER LES PUISSANCES »** — même structure,
écrite le même jour. Corrigé aussi, avant qu'un élève ne le rencontre.

**Fait** : une manche compte une QUESTION PLEINE et le jeu enchaîne tout seul,
comme le Pousseur « qui prépare l'entrepôt suivant deux secondes après la
victoire ». `tools/deuxFrisesDeSuite.mjs` range deux frises et vérifie que le
bandeau passe à 2 / 5.

---

## Boulder Dash : les touches, et le rocher — 12 novembre

> « je trouve que boulder dash pour les touches c'est laborieux et peu fluide »
>
> « et quand un boulet tombe sur nous, il faut qqch de visuel »

**MESURÉ AVANT** (`tools/fluiditeBoulder.mjs`) : entre l'appui sur la flèche et
le départ du mineur, **jusqu'à 156 millisecondes**, médiane 151. Le monde
avance par tics de 150 ms, et une touche pressée juste après un tic attendait
le suivant. C'est exactement la sensation de lourdeur.

**APRÈS** : 26 ms au pire, médiane 15. Une direction qui arrive à l'arrêt arme
le tic au lieu d'attendre le suivant. Et ce n'est pas une triche : le pas du
joueur EST le tic du monde, les rochers tombent du même coup. La cadence de
croisière passe de 150 à 120 ms — 10,4 cases par seconde touche tenue.

**LE ROCHER SE VOIT MAINTENANT** : un éclat jaune sur la case, une secousse de
toute la grille, et un liseré rouge sur le pourtour. Le voile seul ne suffisait
pas — vu sur la photo, sur la terre ORANGE de la mine, un rouge à trente pour
cent passe inaperçu. La secousse se tait pour qui a demandé un écran sans
mouvement ; l'éclat et le liseré restent.

---

## Le reliage : plus vite, partout, et en couleurs — 12 novembre

> « pour les puissances à relier, j'aimerai des cases qui bougent plus vite et
> partout (on peut régler la vitesse) et ca relie dans des couleurs
> différentes pour aider »

**Fait** : trois vitesses — doucement, normal, vite —, et **la course change
avec elles**. C'est elle qui faisait le « partout » : la première version
dérivait de six pixels, ce qui se voyait à peine. Mesuré sur une période
entière : 17 px en lent, 28 en normal, 36 en rapide.

**ET HUIT COULEURS POUR LES TRAITS.** Huit traits verts qui se croisent sur le
même tableau ne se suivent plus de l'œil ; huit couleurs, si. La palette suit
la règle de celle du cercle — des teintes distinctes **y compris en
luminosité**, donc séparables pour qui ne distingue pas le rouge du vert — et
elles sont éclaircies en thème sombre. La couleur ne porte jamais
l'information toute seule : la carte reliée garde sa bordure verte.

---

## « Il n'y a pas d'addition de fraction avec dénominateur multiple ou PPCM ? » — 12 novembre

> « il n'y a pas d'addition de fraction avec dénominateur multiple ou ppcm
> non ? »

**Il y en a** — « Poser une Addition de Fractions », et ses quatre marches sont
exactement celles-là : même dénominateur, un dénominateur multiple de l'autre,
dénominateurs premiers entre eux, il faut chercher le PPCM. Mesuré en
générant quatre questions par marche : `3/5 + 3/10`, `1/4 + 2/7`,
`3/4 + 1/6` — et le PPCM n'est tiré que s'il est STRICTEMENT plus petit que le
produit, sinon la marche ne demanderait rien de plus que la précédente.

**MAIS LA QUESTION EST LÉGITIME, ET LA FAUTE EST AU TITRE.** Mesuré dans la
fenêtre de choix : en tapant « addition de fractions », le PREMIER résultat est
« **Addition de Fractions** » — et celui-là ne fait QUE le même dénominateur,
pour toujours, sans réglage. Son générateur s'appelle pourtant « Additionner
des fractions (même dénominateur) » et sa compétence
`num.frac.add-meme-denom` : la restriction est écrite partout SAUF à l'endroit
où le professeur la lit. Celui qui fait tout s'appelle « **Poser** une
Addition », ce qui s'entend comme une variante de présentation, pas comme un
champ plus large.

**UN TITRE QUI NE DIT PAS SA RESTRICTION FAIT CROIRE QUE LE LOGICIEL NE SAIT
PAS FAIRE LE RESTE.** C'est la deuxième fois qu'un nom générique posé sur
l'exercice le plus étroit coûte une question.

**FAIT** : « Addition de Fractions » fait maintenant **les quatre marches**,
les mêmes que l'addition posée — même vocabulaire, même progression, pour que
les deux exercices se suivent. C'est le pendant RAPIDE de l'écrit posé : là on
convertit ligne par ligne, ici on RECONNAÎT parmi quatre propositions, et les
leurres portent les erreurs du chapitre. Mesuré sur `3/4 + 9/10` : à côté de
33/20, on propose 12/14 (on a additionné les dénominateurs), 12/10 (on a pris
le plus grand sans convertir) et 12/20 (bon dénominateur, numérateurs oubliés).

**LE DÉFAUT RESTE LE MÊME DÉNOMINATEUR**, et c'est voulu : une séance préparée
avant ce jour n'a pas ce réglage, et elle ne doit pas se mettre à poser des
PPCM dans le dos du professeur.

**ET UN DÉFAUT TROUVÉ EN ÉCRIVANT CELUI-CI, LE MÊME QU'HIER.** Posée
« 3/6 + 4/10 », la question a DEUX réponses justes : l'élève qui simplifie
d'abord calcule 1/2 + 2/5 et trouve 9/10 ; celui qui ne simplifie pas trouve
27/30. Même valeur, pas la même écriture — et 9/10 n'est sur aucun bouton. Les
deux fractions de départ sont donc irréductibles, comme l'addition posée le
faisait déjà : « l'élève simplifie d'abord, trouve un autre dénominateur commun
que celui qu'on attend, et IL A RAISON ».

**ET LA PAGE DES SOLUTIONS ÉCRIVAIT « 14|30 ».** Vu en regardant la feuille
imprimée — c'est le seul endroit où cela se voit. Le tuyau est la notation du
pavé : deux cases, un numérateur et un dénominateur. Mesuré ensuite sur tout le
catalogue : **six exercices** l'imprimaient sur le corrigé du professeur, dont
la réciproque de Pythagore avec « 225|225 », qui se lit « AB² = 225 et
AC² + BC² = 225 ». Tous corrigés, et une épreuve garde les suivants.

---

## D'autres mondes, et le design des icônes — 13 novembre

> « tu pourrais rajouter d'autres thèmes (tu as déjà mis halloween , paques)
> mais aussi du design des icones, un peu comme si on allait dans différents
> monde de mario »

**CE QUI EXISTE** : quatre décors — Noël, Halloween, Pâques, Robot — plus
« Sans décor ». Un décor, aujourd'hui, c'est deux variables de couleur
(`--primary`, `--accent`), six emoji semés au fond, et une texture dessinée en
dégradés CSS (la neige qui tombe, la toile d'araignée, le ruban pastel, le
circuit imprimé). Le décor est un AXE À PART de l'habillage, et les vingt
combinaisons existent.

**CE QU'IL DEMANDE EN PLUS** : que le monde touche aussi aux PASTILLES, comme
dans Mario où les blocs changent d'un monde à l'autre.

**CE QUE LE DÉPÔT AVAIT TRANCHÉ, ET QUI TIENT TOUJOURS** : « le décor ne touche
pas au pictogramme — le picto dit la notion travaillée ». Dans Mario non plus
Mario ne change pas : c'est le SOL, les blocs et le ciel qui changent. La
pastille est donc skinnable (sa matière, sa forme, sa tranche) ; l'emoji qui
est dedans, non.

**ET DEUX CHOSES QUI NE BOUGENT PAS NON PLUS** : l'or d'une étape réussie —
« un élève qui change de décor ne doit pas réapprendre à lire sa propre
carte » — et le contraste, mesuré : la gommette de rang écrit du BLANC sur
`--primary`, donc chaque monde doit tenir 4,5.

**UNE CONTRAINTE MESURÉE** : la rangée de boutons est une pastille qui ne
s'enroule pas (`.path-style-groupe` n'a pas de `flex-wrap`). Elle fait 204 px
pour cinq boutons sur un écran de 390. Treize en feraient 520 : il faut une
deuxième rangée ou un tiroir.

**FAIT — ONZE MONDES NEUFS, ET LES PASTILLES CHANGENT AVEC EUX.**

L'Océan, le Volcan, les Neiges, le Désert, la Jungle, le Château fort,
l'Espace, les Nuages, le Pays des Bonbons, les Pirates, et le Rétro 8 bits —
plus le Robot, qui existait et qui gagne sa matière. Avec les trois fêtes et
« Sans décor », seize en tout.

**CE QUE CHAQUE MONDE FAIT AUX PASTILLES** : sa FORME et sa MATIÈRE. Un bloc
carré au rétro, un écu au château, une feuille à la jungle, un galet au désert,
un hublot sous l'eau et dans l'espace, une rondelle de bois chez les pirates.
Le picto dedans ne bouge pas — c'est ce que fait Mario : les blocs changent
d'un monde à l'autre, Mario non.

**LA FORME VAUT POUR LES QUATRE ÉTATS, LA MATIÈRE SEULEMENT POUR CE QUI
ATTEND.** L'or d'une étape réussie, le halo de l'étape en cours et le gris d'un
verrou disent OÙ L'ON EN EST. Le piège était invisible : `.decor-matiere--bloc
.world-node-btn` pèse exactement autant que `.world-node--done
.world-node-btn`, et il est écrit plus bas — une couleur posée sans `--open`
aurait effacé l'or sur treize mondes d'un coup.

**CE QUE LA PLANCHE A DIT, ET QU'AUCUNE ÉPREUVE N'AURAIT DIT** : le château
virait au ROSE (son accent rouge teintait le ciel), le volcan était un papier
rayé orange, l'Espace ne se distinguait pas de « Sans décor » (même lavande
pâle), et le hublot de l'Océan et celui de l'Espace étaient le même anneau
gris. Quatre défauts que seize images côte à côte montrent en une seconde.

**ET EN THÈME SOMBRE** : les nuages devenaient de grosses taches grises qui
avalaient deux pastilles sur quatre. Une couleur s'assombrit, le blanc non.

**MESURÉ** : seize contrastes, le plus bas à 4,81 (désert et jungle) pour 4,5
exigés ; la barre de boutons tient au doigt, trois rangées, aucun débordement ;
les pictos sont intacts sur les seize.

**FAIT — LE BAC À SABLE AU BOUT DU CHEMIN.**

> « on rajoute l'apparition du bac à sable si tout est fini qui se rajoute au
> monde »

Il existait, mais seulement sur l'écran de BILAN — celui qui s'ouvre à la
dernière question et qu'on referme. Un élève qui revenait à sa carte cinq
minutes plus tard ne le retrouvait plus. Il est maintenant une PASTILLE au
bout du chemin, liseré pointillé, qui prend la forme du monde : un bloc carré
au rétro, un écu au château. Une étape de plus qui s'ouvre quand les autres
sont faites — le niveau bonus à la fin du monde.

**ET LA RÈGLE QUI NE SE NÉGOCIE PAS RESTE OÙ ELLE EST** : « il ne s'ouvre
qu'une fois la séance FINIE ». La carte ne la recalcule pas, elle lit la
réponse du bac — qui sait aussi pourquoi il est fermé (temps écoulé, fermé par
le professeur, quart d'heure épuisé).

**FAIT — L'ÉCRAN RANGÉ DE L'ÉLÈVE.**

> « on peut aussi envisager que ce soit plein écran (en option là où on
> choisit le thème) où l'élève n'a pas accès à son profil »

Un réglage « L'écran de l'élève » juste sous le décor : *Écran normal* ou
*Plein écran, sans le profil*. La page prend tout l'écran au premier geste —
les navigateurs refusent le plein écran en dehors d'un geste —, et l'onglet
« Profil » n'est plus proposé, ni en haut ni en bas.

**CE N'EST PAS UN VERROU, ET LA PHRASE SOUS LE RÉGLAGE LE DIT.** Un navigateur
se quitte, un onglet se change ; aucune page web ne peut l'empêcher. C'est un
écran RANGÉ. Et le refus ne se contente pas de cacher les deux boutons :
`setTopNavMode` renvoie au parcours toute demande d'ouvrir le profil — cacher
un bouton n'a jamais fermé une porte.

**IL NE S'APPLIQUE JAMAIS AU PROFESSEUR**, qui le règle depuis sa zone.

**UN DÉFAUT GRAVE TROUVÉ EN CHEMIN, ET IL ÉTAIT À MOI** : le serveur ne
connaissait que les quatre décors d'avant. Choisir « L'Océan » renvoyait `ok`,
écrivait une chaîne vide, et le décor disparaissait **sans un mot**. Ni
`npm test` ni `php tools/testApi.php` ne pouvaient le voir — chacun ne regarde
que son côté. Une épreuve compare désormais les deux listes.

**VÉRIFIÉ APRÈS COUP — « tu as tout fait ? »**

Quatre points que je n'avais pas mesurés, et qu'il fallait mesurer avant de
répondre oui :

· **Le code dicté emporte les mondes neufs.** Testé sur six décors, dont
  `chateau`, `bonbons` et `pirates` : chacun fait l'aller-retour.
· **La pastille du bac est sur les quatre habillages illustrés** — chemin,
  mondes, damier, ruban — et en DERNIER sur chacun. La liste classique n'en a
  pas, comme elle n'a pas d'ornements : elle se lit en toutes lettres.
· **Le menu « Mode et barème » d'une séance** montrait les seize décors à la
  file ; il est maintenant rangé en deux familles, comme les deux rangées de
  l'élève et le menu de la zone professeur. Dix-sept lignes, deux groupes.
· **Un commentaire périmé** dans `core/policy.js` énumérait encore les quatre
  décors d'octobre. Il n'énumère plus : il renvoie à la liste.

**CE QUI RESTE EN SUSPENS, ET QUI EST UN CHOIX, PAS UN OUBLI** : « et mets en
d'autres » — au-delà des quatre familles demandées, deux mondes ont été
ajoutés (le Pays des Bonbons et les Pirates). Il y a de la place pour
davantage, et c'est à Rémy de dire lesquels.

---

## « Ça bouge mais vraiment peu » — 13 novembre

> « pour les puissance de 10 qui bougent tu peux pas mettre un slide de vitesse,
> là ca bouge mais vraiment peu, j'adorai que ca se déplace partout dans
> l'écran quitte a ce que le trait qui relie soit pas forcément sur le bord
> droit »

**DEUX CHOSES, ET LA SECONDE DIT QUE JE M'ÉTAIS TROMPÉ HIER.** Hier il avait
déjà demandé « plus vite et partout » ; j'ai répondu en portant la course de
six pixels à vingt-six, en écrivant que « c'est elle qui fait le partout ».
Mesuré sur une période entière : 17, 28 et 36 px. C'est trois fois plus
qu'avant et **ça reste un frémissement** : une carte qui se balance de trente
pixels autour de sa place ne se déplace pas, elle vibre.

**CE QU'IL DEMANDE N'EST PAS UNE AMPLITUDE, C'EST UN DÉPLACEMENT.** Une carte
qui part du haut à gauche et arrive en bas à droite. C'est un autre mécanisme :
l'animation CSS va et vient entre deux points ; il faut un vol, avec une
vitesse, des bords et des rebonds.

**ET IL LÈVE LUI-MÊME L'OBSTACLE** : « quitte à ce que le trait qui relie soit
pas forcément sur le bord droit ». C'était la contrainte qui tenait les cartes
dans leur colonne — le trait part du bord DROIT d'une carte de gauche. Dès que
les cartes volent, une carte de gauche peut se retrouver à droite de sa
partenaire, et le trait doit sortir par le bord qu'il faut.

**ET UN CURSEUR, PAS TROIS CHOIX.** Le dépôt sait déjà le faire
(`core/echelle.js`), et c'est Rémy qui l'avait demandé : « je pensais à qqch,
un slider de paramètres ». Un réglage `number` borné devient une glissière
sans rien déclarer.

**FAIT — LES CARTES VOLENT POUR DE BON.**

Un **curseur de 1 à 10** remplace les trois choix, et il ne règle plus une
amplitude mais une **allure** : de 35 à 206 pixels par seconde. Les cartes
traversent tout le tableau à tous les crans — c'est leur vitesse qui change,
pas leur territoire.

**MESURÉ, et c'est le chiffre qui dit que la correction tient** : en six
secondes au cran 4, une carte visite 456 × 312 pixels sur un tableau de
1220 × 712, soit 16 % de sa surface. Au cran 10 : 621 × 454, et 1 235 pixels
parcourus. La version d'hier oscillait de 36 pixels et couvrait moins d'un
pour cent.

**LE TRAIT SORT PAR LE CÔTÉ OÙ IL VA.** C'était la phrase qui débloquait tout :
« quitte à ce que le trait qui relie soit pas forcément sur le bord droit ». On
cherche maintenant l'intersection du segment centre→centre avec le rectangle de
la carte. Côte à côte, cela rend exactement l'ancien bord droit : l'ancien
comportement est le cas particulier du nouveau.

**ET UN DÉFAUT TROUVÉ PAR LA MESURE, APRÈS QUE J'AI ÉCRIT LE CONTRAIRE.**
J'avais noté dans le code qu'il était inutile de gérer les collisions entre
cartes. Mesuré sur un téléphone de 390 px, soixante relevés : avec huit paires,
**huit cartes sur seize** étaient recouvertes à plus de moitié, en permanence,
et pas un seul instant propre. Un exercice où l'on doit LIRE les cartes ne peut
pas en cacher la moitié. Les cartes se repoussent désormais ; après correction,
**zéro** carte cachée sur soixante relevés, dans les trois cas essayés.

**ET LE PLANCHER DU CURSEUR A ÉTÉ RELEVÉ** de 20 à 35 px/s : à 20, une carte
parcourait 120 pixels en six secondes, c'est-à-dire qu'elle avait l'air
immobile. Un cran le plus bas qui mérite encore « ça bouge mais vraiment peu »
ne vaut rien.

---

## « On a ce genre d'exercice ? » — la page « Ordre · Axe » — 13 novembre

Rémy envoie une page de ses propres fiches, en trois colonnes : *Graduer des
axes* (13 et 15), *Donner des abscisses* (14), *Lire des abscisses* (16 et 17).

**CE QU'ON A DÉJÀ, ET QUI RÉPOND À LA MOITIÉ DE LA PAGE :**

· **« La Loupe sur la Droite »** fait l'exercice 16 presque à l'identique :
  plusieurs points nommés A, B, C sur un axe, l'abscisse à écrire entre
  parenthèses, et l'échelle qui change d'un axe à l'autre — 9 à 19, puis 3 à 4,
  puis 8,4 à 8,5, puis 6,3 à 6,4. Vérifié en imprimant la feuille.
· **« Le Dessin Gradué »** fait la première moitié de l'exercice 17 : placer
  des points à des abscisses données. Mais c'est pour en faire un DESSIN, pas
  pour les ranger ensuite.

**CE QU'ON N'A PAS, ET C'EST LE PLUS INTÉRESSANT DES TROIS :**

1. **GRADUER** (13 et 15) : écrire toutes les graduations d'un axe, pas lire un
   point. Entre 8,13 et 8,14, savoir ce qu'on écrit dans chaque case est un
   autre savoir que lire une croix.
2. **LA CASCADE DE LOUPES** (14) : 0–4, puis on zoome entre 2 et 3, puis entre
   2,7 et 2,8, puis entre 2,72 et 2,73. Nos axes changent d'échelle, mais
   chacun est indépendant — on ne voit pas qu'on descend DANS le même nombre.
3. **RANGER, ET UN MOT APPARAÎT** (17) : on place les points, on range les
   abscisses dans l'ordre, et les lettres donnent un mot. C'est un exercice qui
   se corrige tout seul : si le mot ne sort pas, l'élève le sait avant le
   professeur.

Rémy : « fais les axes », et « Les trois », « Un par savoir ».

**LE PREMIER EST FAIT — « Graduer un Axe » (`num-graduer-axe`, code AX).** Un
axe, trois cases vides sur des crans tirés au sort, et le pavé pour écrire
dedans. Trois marches : dixièmes, centièmes, millièmes. Les trois fautes du
chapitre sont dans les propositions — l'échelle du dessus, les traits comptés au
lieu des intervalles, le départ oublié.

Deux défauts trouvés en le jouant, et aucun des deux ne plantait :
`answerKind: 'choice'` faisait DISPARAÎTRE le pavé derrière les propositions —
trois cases dessinées, portant leur `data-trou`, et aucun moyen d'écrire
dedans ; et les arguments de `marcheAuRang` étaient à l'envers, si bien que les
trois marches dessinaient toutes l'axe des dixièmes.

**LE DEUXIÈME EST FAIT — « La Cascade de Loupes » (`num-cascade-loupes`, code
LS).** C'est l'exercice 14 de sa page, et c'est celui qui dit ce que les autres
ne disent pas : les deux, trois ou quatre axes sont LE MÊME AXE. Un trapèze part
des deux bouts de l'intervalle qu'on ouvre et rejoint les deux bouts de l'axe du
dessous — on VOIT l'intervalle s'écarter. Une case par étage, et c'est un
encadrement qui se resserre : 2 < A < 3, puis 2,7 < A < 2,8, puis A = 2,73.

**CHAQUE CHIFFRE EST NON NUL, ET C'EST UNE DÉCISION.** Avec un dixième à zéro,
l'axe du dessous commence là où commence celui du dessus — « 2 » puis « 2 » dans
deux cases voisines —, et la croix du dernier étage tombe sur le bord gauche. On
y perd les nombres comme 2,05 ; on y gagne un dessin qui dit ce qu'il montre.

**ET DEUX DÉFAUTS QUE SEULE LA PHOTO DE LA FEUILLE POUVAIT DIRE :** jsPDF ne
remplit pas un quadrilatère, donc le trapèze se fait en deux triangles — et les
tracer chacun avec son contour DESSINAIT L'ARÊTE COMMUNE, une diagonale en
travers de la loupe qui se lit comme un troisième côté. Et la croix était rouge
à l'écran, noire au PDF.

**UN TROISIÈME DÉFAUT, TROUVÉ PAR UNE ÉPREUVE DU DÉPÔT :** l'énoncé disait
« (le point vaut 8,2) », c'est-à-dire MOT POUR MOT la réponse de la dernière
case — et ce texte part dans le journal de l'élève et dans la vue en direct du
professeur. Le dessin est la question ; un énoncé qui se suffirait sans lui n'en
est plus une.

**ET UN QUATRIÈME, QUI TENAIT DANS LA LONGUEUR DU TEXTE.** Sur une tablette de
768 × 1024, relevé enfant par enfant : l'énoncé prenait 211 px — PLUS QUE LE
DESSIN (200 px) — et LE PAVÉ SORTAIT DE L'ÉCRAN DE 75 PIXELS. On cherchait du
côté de la figure ; c'était le texte. L'énoncé tient maintenant en une phrase,
« À chaque étage, écris la graduation juste à GAUCHE de la croix », et ce qu'il
disait de plus est passé dans un troisième indice.

**LA CASCADE TIENT MAINTENANT SUR LES QUATRE ÉCRANS** — `node
tools/cascadeSurLesEcrans.mjs` les relève tous les quatre, et le pavé est entier
partout. À 9vh, la figure tenait dans 76 px sur un téléphone : 19 px par étage,
chaque case 12 × 4 PIXELS. Playwright les remplissait toutes les quatre et le
verdict disait « Parfait ! » — **une mesure qui dit « ça fonctionne » ne dit pas
« c'est jouable ».** Après, la case fait 22 × 8 px sur un téléphone, 31 × 11 sur
une tablette, 78 × 28 sur un ordinateur.

**UNE CHOSE À DIRE À RÉMY SANS LA MAQUILLER** : quatre étages sur un téléphone
restent petits. L'exercice est confortable sur ordinateur et correct sur
tablette ; sur un téléphone, la marche « deux étages » est celle qui convient.
Le dépôt avait déjà tranché cela — `--fig-etirement` retombe à 1 sur les paliers
du téléphone pour qu'une figure haute ne chasse pas le clavier.

**LE TROISIÈME EST FAIT — « Ranger, et le Mot Apparaît » (`num-ranger-le-mot`,
code RV).** C'est l'exercice 17, et c'est celui qui se corrige tout seul.

**TROIS GESTES ÉTAIENT POSSIBLES, ET JE LUI AI DEMANDÉ** : toucher les points
dans l'ordre, taper le mot au pavé de lettres, ou écrire les abscisses rangées
au pavé numérique. Rémy : « Toucher les points dans l'ordre ». C'est le seul des
trois où le mot se construit SOUS SES YEUX, donc le seul qui tient sa phrase —
les deux autres l'auraient obligé à avoir trouvé le mot AVANT d'écrire, et le
garde-fou serait devenu une récompense de fin.

On touche un jeton, sa lettre va dans la première case libre, et le jeton garde
le rang où elle est partie. On touche un jeton déjà posé : sa lettre revient et
les suivantes se resserrent — la forme qu'il avait demandée pour « Le Dessin
Gradué » : « quand on clique sur un point qui est sur un axe ca le remet ».

**SUR UNE SEULE DROITE, IL N'Y AURAIT RIEN À RANGER.** L'ordre des points serait
l'ordre de gauche à droite, et le mot se lirait sans avoir lu une abscisse. Le
travail n'existe qu'avec plusieurs ÉCHELLES, et il faut qu'elles se
CHEVAUCHENT : avec une droite de 0 à 1 et une de 100 à 150, tous les points de
la première précèdent tous ceux de la seconde, et l'on range par droite sans
rien lire. À la troisième marche, le MÊME CRAN vaut 10, 1 ou 0,1 selon la
droite — la position dessinée ne dit plus rien du tout.

**ET LE TIRAGE TIENT TROIS CONDITIONS, dont deux ont été mesurées avant d'être
crues.** En retirant les gardes et en tirant 1200 questions : 13 laissaient lire
le mot droite par droite, et **84 le laissaient ranger à l'oeil** — 7 %, c'est-à-
dire une question sur quatorze où un élève qui ignore tout des échelles trouve
le mot. La troisième condition est que deux points n'aient jamais la même
abscisse : les droites se chevauchant, cela peut arriver, et la question a alors
deux réponses justes sans que rien ne le signale.

**UN LEURRE IMPOSSIBLE N'EST PAS UN LEURRE.** J'avais mis « le plus de chiffres
est le plus grand » — 0,12 devant 0,3. Une épreuve a montré qu'elle NE PEUT PAS
se produire ici : avec des pas de 10, 1 et 0,1, toutes les abscisses décimales
ont un seul chiffre après la virgule. Le leurre valait la bonne réponse et
disparaissait en silence. Remplacé par celui qui compte vraiment : ranger à
l'oeil.

**IL TIENT SUR LES QUATRE ÉCRANS** — `node tools/surLesEcrans.mjs
num-ranger-le-mot`. Les jetons font 19 × 19 px sur un téléphone et 35 × 35 sur
une tablette, et le bouton « Valider » reste dans la fenêtre partout. C'est la
leçon de la cascade appliquée d'avance : cette activité a son propre écran, donc
aucun des plafonds écrits pour protéger le pavé numérique ne l'écrase.

**ET SUR LE PAPIER**, une case par lettre où écrire les abscisses rangées, et
sous chacune une petite case pour la lettre. Regardé : ROSE, ASTRE et DROITE
sortent bien. Au premier jet, les cases prenaient 78 % de leur emplacement, soit
50 mm de long sur 5 de haut pour y écrire « 0,4 » — vu sur la photo, et
seulement là.

**LES TROIS SONT FAITS.**

---

## L'exercice récompense doit se présenter — 13 novembre

> « j'aimerai aussi quand il y a un exercice récompense qu'on ait une popup qui
> explique que c'est un exercice récompense et qu'il est facultatif et qu'on
> peut passer au suivant sans le réussir »

**TROIS CHOSES À DIRE, ET LA TROISIÈME EST LA VRAIE.** Que c'est une
récompense, qu'elle est facultative, et surtout qu'ON PEUT PASSER SANS LA
RÉUSSIR. Un élève qui bloque sur un jeu bonus et croit qu'il barre la route
s'arrête là — et c'est exactement le contraire de ce qu'une récompense est
censée faire.

**FAIT.** Une fenêtre dorée s'ouvre PAR-DESSUS le jeu déjà monté — la forme que
Rémy avait demandée pour les mots : « je le voyais plus comme une popup et il
faut que l'élève appuie sur un bouton pour poursuivre ». On ferme, on y est.

Elle nomme l'exercice, dit que ce n'est pas un exercice de la séance mais un
jeu gagné, et écrit en gras : **« Tu n'es pas obligé de le réussir. »**

**ET LE BOUTON « PASSER » S'OUVRE TOUT SEUL SUR UNE RÉCOMPENSE**, sans que le
professeur ait rien à accorder. Une fenêtre qui annonce une porte que l'élève
ne trouve pas ensuite est pire que pas de fenêtre : il a lu qu'il pouvait
partir, il cherche, il ne voit rien, et il conclut que le logiciel lui a menti.

Ce n'est pas une permission neuve, c'est une règle qu'on DIT : une récompense
ne barrait déjà la route de personne — `prochaineObligatoire` la saute quand il
compte ce qui reste à faire. Le bouton ne faisait que ne pas le dire.

**ELLE NE S'OUVRE PAS DEUX FOIS** sur la même étape : une fenêtre déjà lue est
une fenêtre qu'on ferme sans la lire, et c'est ainsi qu'on apprend à fermer
toutes les autres.

---

## Les puissances : l'exposant seul, et un quotient mal écrit — 13 novembre

> « pour l'exercice sur les puissance dans la réponse ne demande que l'exposant
> j'aime pas l'écriture 10^3 pour les élèves »

> « 10^-10/10--2 s'est écrit bizarrement »

**DEUX REMARQUES, ET LA SECONDE EXPLIQUE LA PREMIÈRE.** `10^3` n'est pas une
écriture de mathématiques : c'est une écriture de clavier. Au tableau on écrit
10 avec un 3 en haut, et un élève de quatrième n'a jamais vu d'accent
circonflexe dans un exposant. Et dès que l'exposant est négatif, l'écriture de
clavier se casse franchement : `10^-10/10--2` porte un double moins qu'aucune
règle ne justifie.

**CE QU'IL DEMANDE EST PLUS SIMPLE QUE DE MIEUX ÉCRIRE** : que la RÉPONSE ne
porte que l'exposant. L'élève tape 5, pas « 10^5 ». Le « 10 puissance » est
déjà dans la question ; le redemander dans la réponse fait taper au clavier une
notation qu'on ne veut pas lui apprendre.

## Les exposants en fraction — 13 novembre

> « les exposants en fraction sont vieux »

Le quotient de deux puissances se dessine en fraction (`quotientHtml`, réglage
`fraction`), et les exposants y sont des caractères Unicode en petit
(`10⁻¹⁰`). Dans une fraction déjà réduite, ces glyphes-là sont minuscules,
inégaux, et le `⁻` ne se pose pas à la même hauteur que les chiffres. À
regarder avant de corriger : une planche du quotient en fraction, sur écran
d'ordinateur ET sur téléphone.

## Le tableur dit « faux » à une formule juste — 13 novembre

> « on me dit que c'est faux »

**Avec sa capture**, qui porte tout : École du Tableur, leçon « 5. Formules
(+) », 0/3 réussies. La grille montre A1 = 9, B1 = 0. Il écrit dans C1 la
formule `=A1+B1`, qui est EXACTEMENT celle que la consigne demande, et le
logiciel refuse :

> CE N'EST PAS ÇA — Le tableur n'arrive pas à calculer =A1+B1 : le calcul 9+0
> ne se fait pas.

C'est la pire espèce de refus : l'élève a bon, on lui dit qu'il a tort, et le
message nomme un calcul qui se fait très bien. Le texte vient de la branche
`catch` de `evaluerFormule` (`js/games/spreadsheet.js`), celle qui attrape ce
que `new Function` a refusé d'évaluer.

**MESURÉ AVANT DE CORRIGER** : soixante formules tapées au clavier sur le site
d'essai, leçons 5 à 7, avec des zéros parmi les valeurs — aucune n'a été
refusée. Le défaut ne se reproduit donc PAS par les valeurs ; il est dans ce
qui diffère entre son navigateur et le site d'essai.

## Le plateau ne part que sur quelques élèves — 13 novembre

> « le plateau ne s'est lancé que sur qqs élèves ca devrait se lancer sur ceux
> en ligne en fait »

Ce qu'il demande est une règle, pas un réglage : **le plateau part sur les
élèves EN LIGNE**, et sur eux tous. Reste à savoir ce que « en ligne » veut
dire aujourd'hui pour le serveur — depuis quand un élève compte comme
connecté, et ce qui est envoyé à celui qui ne l'est pas encore.

## Soumettre le site à Google — 13 novembre

> « comment soumettre http://atout-math.fr à google ? »

**Il n'y a plus de formulaire** : l'ancien « Submit URL » a disparu. On prouve
qu'on possède le domaine dans la Search Console, on y dépose un plan du site,
et on demande l'indexation de la page d'accueil.

La moitié qui s'écrit dans des fichiers est faite : `robots.txt` (qui tient
surtout `?code=` à l'écart — le lien pour rejoindre une classe n'a rien à faire
dans un moteur de recherche), `sitemap.xml`, et dans `index.html` la
description, le lien canonique et les `og:` qui font la carte quand on colle le
lien dans un message.

**L'autre moitié est pour lui seul**, parce qu'elle demande son compte Google :
elle est écrite pas à pas dans `docs/referencement.md`.

**ET IL FAUT LE DIRE FRANCHEMENT** : une application d'une seule page ne se
référencera jamais sur « fractions sixième ». Ce qui amènera des collègues,
c'est le lien collé dans un courriel ou dans l'ENT — d'où les `og:`, qui
comptent ici plus que l'indexation.

## Le plateau, en salle informatique : quinze élèves, et le réglage ne propose pas quinze — 13 novembre

> « Ils étaient en plein exercices dans la salle informatique chacun ayant un
> ordi, il était 15, je n'ai pas cette proposition dans le nombre de joueur qui
> est un peu arbitraire je trouve »

**DEUX CHOSES, ET LA SECONDE EXPLIQUE PEUT-ÊTRE LA PREMIÈRE.**

1. L'état des élèves est nommé : **en plein exercice, sur un ordinateur**, pas
   sur une tablette posée. La sonde `plateauSurTousLesEcrans.mjs` mesure déjà
   cet état-là et le voit passer en 12,5 s — donc ce n'est pas l'état seul.
   Ce qui reste de différent : **ils étaient quinze**.
2. Le réglage « nombre de joueurs » ne propose pas 15, et sa liste est
   **arbitraire** — c'est lui qui le dit, et il a raison : ces nombres-là ne
   sortent de rien.

À vérifier dans cet ordre : est-ce que le nombre de joueurs TAILLE le terrain,
et qu'arrive-t-il aux élèves en trop quand la classe est plus nombreuse que le
réglage ? Si oui, « le plateau ne s'est lancé que sur qqs élèves » n'est pas un
défaut de réseau du tout.

**TROUVÉ, ET C'ÉTAIT L'ÉTAGE.** À z-index 9000, le voile du plateau passait
DERRIÈRE `#game-layer` (10000) : l'élève en plein exercice recevait la partie,
la rejoignait, son rond bougeait sur le terrain des autres — et il voyait son
exercice. Ceux qui n'étaient pas dans un exercice la voyaient. « Que sur
quelques élèves », mot pour mot.

Le dépôt avait déjà écrit la réponse, pour le défi et pas pour le jeu (voir le
commentaire de `.defi-voile`). La correction d'alors n'avait monté qu'un des
quatre voiles.

**ET LE NOMBRE DE JOUEURS SE TAPE MAINTENANT**, en s'ouvrant sur le nombre
d'élèves EN LIGNE — c'est la règle qu'il a lui-même donnée le même jour pour le
lancement, et le logiciel connaissait déjà ce nombre.

**TROUVÉ, ET CE N'EST PAS LA CORRECTION DU JOUR : LE DÉFAUT EST ANCIEN.** La
trace, relevée au clavier dans un vrai navigateur :

```
#2 valider rang=0 → TROIS RATAGES → minuteur 2200           (A)
#3 valider rang=0 → TROIS RATAGES → minuteur 2200           (B)  ← ratages n'est pas remis à zéro
   etapeSuivante depuis rang=0        (A) → rang 1
#4 valider rang=1 (la ligne finale)   → la réponse part
   etapeSuivante depuis rang=1        (B) → rang 2   ← LA LIGNE FINALE EST SAUTÉE
#6 valider rang=2 → etapes[2] est `undefined` → TypeError
```

**AU TROISIÈME RATAGE, ON POSE LA LIGNE ET L'ON ATTEND 2,2 SECONDES** avant de
passer à la suivante. Pendant ces 2,2 secondes le bouton reste allumé et
`ratages` reste à 3 : un élève qui réappuie — ce que tout le monde fait quand
l'écran dit « on la pose ensemble, et on continue » — pose un SECOND minuteur.
Les deux avancent l'étape, la ligne finale est sautée, `rang` sort du tableau,
et **chaque clic suivant sur Valider jette une erreur : le bouton ne fait plus
rien.** L'exercice est mort pour cette question.

Ce n'est pas propre aux puissances : c'est `litteralSaisie`, donc tous les
exercices « pas à pas ».

## Le défi : on ne peut pas choisir le pas — 13 novembre

> « pour le défi, quand ce sont des exercices à pas, je ne peux choisir le pas »

Le défi chronométré prend un exercice, mais pas ses RÉGLAGES : sur un exercice
à marches, il tire dans toutes, alors que le professeur qui lance un défi vient
de travailler UNE règle précise. À regarder : ce que `/teacher/class defi`
accepte, et ce que l'écran du défi offre à côté du choix de l'exercice.

## Le défi au hasard : cliquer n'importe quoi et marquer — 13 novembre

> « et aussi dans les défi, j'ai un élève qui a cliqué n'importe quoi en qcm et
> aue plein de point, il faudrait faire qqch »

**C'EST LE DÉFAUT DE FOND DU QCM CHRONOMÉTRÉ, et il est arithmétique.** Quatre
propositions, une chance sur quatre, et la seule limite au nombre de questions
est la VITESSE DU DOIGT. Un élève qui réfléchit fait peut-être dix questions en
une minute et en réussit neuf ; un élève qui martèle en fait soixante et en
réussit quinze. Il gagne, et il a raison de recommencer — c'est le logiciel qui
lui a appris que c'était payant.

**CE N'EST DONC PAS UNE TRICHERIE À PUNIR, C'EST UN BARÈME À CORRIGER.** Ce
qu'il faut regarder, dans l'ordre : ce qu'une faute coûte (rien, aujourd'hui),
et s'il existe un temps minimum sous lequel une réponse n'est pas une réponse.
À proposer à Rémy avant d'écrire quoi que ce soit — « fais moi des propositions
d'abord ».

> « on peut mettre une option enelevr des points ou bloquer si trop de
> mauvais réponses ou mettre plus de case dans le qcm »

**IL PROPOSE LUI-MÊME LES TROIS LEVIERS**, et ils ne se valent pas :

1. **Enlever des points sur une faute.** C'est le levier arithmétique, et le
   seul qui annule vraiment le calcul du marteleur : à −10 pour +10, une
   réponse au hasard sur quatre propositions rapporte en moyenne
   (1/4 × 10) − (3/4 × 10) = −5. Marteler devient perdant, sans qu'on ait rien
   à interdire.
2. **Bloquer après trop de fautes.** C'est une punition, et elle tombe aussi
   sur l'élève qui cherche. À manier avec précaution — un court délai après
   une faute dit la même chose sans exclure personne.
3. **Plus de propositions.** De quatre à six, le hasard passe de 25 % à 17 % :
   cela n'annule pas la stratégie, cela la ralentit. Et six propositions à lire
   en une minute pénalisent surtout le lecteur lent.

**À LUI PRÉSENTER AVANT D'ÉCRIRE** — « fais moi des propositions d'abord ».

**SON CHOIX : LA FAUTE COÛTE DES POINTS**, réglable avant chaque défi
(0 / −5 / −10). C'est le levier arithmétique, et le seul qui annule vraiment le
calcul du marteleur sans exclure personne : à −10 pour +10, une réponse au
hasard sur quatre propositions rapporte en moyenne −5.

---

## Trois remarques sur la beauté et sur l'aide — 13 novembre, au soir

Rémy regarde les trois exercices en ligne (`v1182`, déployé par son hébergeur) et
envoie trois choses coup sur coup.

### 1. « c'est pas très beau » — le trapèze de la cascade

> « c'est pas très beau et je préfère que l'on fasse un intervalle, ca zoome
> dessus en s'animant et en faisant apparaitre les graduations, ce serait plus
> sympa »

**IL A RAISON SUR LE FOND, PAS SEULEMENT SUR LE DESSIN.** Le trapèze DISAIT le
zoom, il ne le montrait pas : on lisait « ces deux bouts deviennent ces deux
bouts » comme on lit une légende, et il fallait le croire.

**ET IL Y A UNE PROPRIÉTÉ QUI REND L'ANIMATION JUSTE, PAS SEULEMENT JOLIE.**
L'axe du dessous porte l'intervalle [cran ; cran+1] de celui du dessus, étalé
sur dix fois plus large. Réduit au dixième et posé au bon endroit, **il se
superpose exactement à cet intervalle** — sa croix tombe sur la croix du dessus,
puisque les deux désignent le même nombre. L'animation ne fait donc pas
qu'illustrer le zoom : elle EST le zoom. Vérifié au navigateur, animation mise
en pause à t = 0 : `matrix(0.1, 0, 0, 1, 282.6, -96)`, et l'axe réduit tombe à
deux pixels de l'intervalle.

**DEUX MESURES ONT DÉPLACÉ L'INTERVALLE SUR L'AXE LUI-MÊME**, et aucune n'était
une affaire de goût : treize unités plus bas, il se trouvait 23 unités sous
l'endroit d'où l'axe du dessous démarrait — l'animation partait visiblement « à
côté » —, et il recouvrait le nombre du bout quand l'intervalle touchait un
bord (le « 10 » illisible sur sa capture).

**ET LES DEUX GUIDES OBLIQUES ONT DISPARU DE L'ÉCRAN.** Regardés une fois
l'animation en place, ils forment une grande flèche qui barre le dessin —
c'est-à-dire le « pas très beau » déplacé de dix pixels. Ils ne servent plus :
l'axe du dessous part de l'intervalle sous les yeux de l'élève. Ils restent pour
qui demande `prefers-reduced-motion`, et sur la feuille imprimée.

### 2. « le pointillé autour de la réponse ne fait pas très beau »

Capture de « Addition de Fractions » : la fraction-réponse est entourée d'un
rectangle en pointillé arrondi, numérateur et dénominateur dedans. À traiter.

### 3. Guider l'addition de fractions, étape par étape

> « et peut être guider un peu en mettant
> 1/2 + 3/4 = 1*.../2*... + 3/4 = ..../4 + 3/4 = 5/4 »

**CE QU'IL DEMANDE N'EST PAS UN INDICE, C'EST LE CHEMIN ÉCRIT.** Aujourd'hui
l'élève voit `3/5 + 2/5 = ?/?` et doit tout faire de tête. Ce qu'il propose
montre les trois temps : on met au même dénominateur en multipliant en haut ET
en bas, on remplace, on additionne. Les pointillés sont des trous à remplir, pas
une correction — c'est la différence avec « Montre-moi ».

À noter : son exemple porte sur deux dénominateurs DIFFÉRENTS (2 et 4), là où la
capture montre un exercice à dénominateur commun (5 et 5). Le chemin en trois
temps n'a de sens que dans le premier cas ; à dénominateur égal, la première
étape n'existe pas et l'afficher apprendrait un geste inutile.

---

## « Cascade de loupe, on comprend pas trop » — 14 novembre

Trois messages coup sur coup, et le dernier change le reste.

### Le chemin écrit de l'addition, en colonne — FAIT

> « ecris en colonne oui tu ajoutes ce chemin dans addition de fraction mais
> ceci dit pour des dénominateurs multiples, il suffit juste de multiplier une
> fraction, penses tu que la table de pythagore aide ? »

**SA QUESTION A UNE RÉPONSE NETTE : NON, pas pour des dénominateurs multiples.**
Chercher 6 à la fois dans la table de 2 et dans celle de 6 est un détour — 6 EST
déjà dans la table de 2, il n'y a rien à chercher. La table sert quand aucun des
deux ne divise l'autre : 4 et 6, où il faut trouver 12. Lui faire ouvrir une
table à 1/2 + 1/6 enseignerait qu'on cherche TOUJOURS, alors que le savoir du
jour est justement de voir que 6 = 2 × 3 et de ne convertir qu'une fraction.

**ET SA CAPTURE MONTRAIT UN DÉFAUT QUE PERSONNE N'AVAIT VU.** L'indice écrivait
« 1/2 = 3/6 et 1/6 = 1/6 ». La seconde moitié ne dit RIEN : elle recopie la
fraction en annonçant une transformation qui n'a pas eu lieu. C'est pire que de
se taire. Le premier indice de la marche « multiple » dit maintenant « 6 est
dans la table de 2 : 6 = 2 × 3. Une seule des deux fractions change. »

**LE CHEMIN EST POSÉ SOUS L'ÉNONCÉ ET Y RESTE** — mécanisme `schemas`, écrit
pour une raison qui vaut ici mot pour mot : « un texte se retient, un dessin se
regarde pendant qu'on calcule ». Deux étages : les facteurs en trous (« ×? »),
puis remplis avec la somme.

**ET UNE COLLISION DE NOMS, TROUVÉE SUR LA PHOTO.** Mes classes `fa-ligne`,
`fa-op` existaient DÉJÀ — « Poser une Addition de Fractions » les emploie. Mes
lignes héritaient de sa mise en page et s'empilaient en colonne. Rien ne
plantait, rien ne prévenait, et ma règle était bien là : elle ne disait
simplement pas `flex-direction`. Renommées en `chem-`.

### « Cascade de loupe, on comprend pas trop en fait »

**C'EST LA REMARQUE QUI COMPTE, ET ELLE NE PORTE PLUS SUR LE DESSIN.** On a passé
la soirée à rendre la cascade belle — l'intervalle qui s'ouvre, les graduations
qui apparaissent. Elle est plus belle, et elle ne se comprend toujours pas.

**CE QU'IL PROPOSE À LA PLACE, ET C'EST UNE AUTRE IDÉE :**

> « pour le zoom, il faudrait que ce soit l'élève qui pose la loupe et gère le
> zoom quand il se rend compte que ca ne tombe pas encore juste. »

> « on peut faire un exercice où on a un axe qui va de 8 à 9 donc 10
> séparations et entre chaque dixième encore dix séparations (avec un trait
> rouge pour les milieux) et on place un point et il faut lire, il faut
> évidemment qu'il y ait de la place en largeur »

**DEUX IDÉES DISTINCTES, ET IL FAUT LE DIRE AVANT DE CONSTRUIRE :**

1. **L'ÉLÈVE POSE LA LOUPE.** Dans la cascade actuelle, les trois axes sont
   DONNÉS : l'élève lit un raisonnement déjà fait. S'il choisit lui-même
   l'intervalle à ouvrir — « ça ne tombe pas juste, je zoome ICI » —, le geste
   devient le sien, et c'est exactement le geste que le chapitre enseigne. C'est
   aussi, probablement, pourquoi on ne comprenait pas : **on regardait quelqu'un
   d'autre zoomer.**
2. **UN SEUL AXE, DIXIÈMES ET CENTIÈMES ENSEMBLE.** De 8 à 9, dix grandes
   divisions, et dix petites dans chacune — cent traits, avec un repère rouge
   au milieu de chaque dixième. On place un point, on lit. Pas de zoom du tout :
   la précision est là, d'emblée, et c'est l'ŒIL qui descend.

La seconde est plus simple et sans doute plus claire que la cascade : elle
montre d'un coup ce que la cascade racontait en trois temps. La première
demande une activité à part (poser la loupe, zoomer, recommencer).

**UNE CONTRAINTE QU'IL A NOMMÉE LUI-MÊME** : « il faut évidemment qu'il y ait de
la place en largeur ». Cent traits sur 390 px font 3,9 px d'écart — illisible.
C'est la même mesure que celle qui a coûté la cascade sur téléphone, et elle se
pose AVANT d'écrire : `node tools/surLesEcrans.mjs` existe pour ça.


### Ce qui a été construit, et ce que la mesure a corrigé — 14 novembre

**« L'AXE AU CENTIÈME » EST FAIT** (`num-lire-au-centieme`, code NC), exactement
comme il l'a décrit : dix grandes divisions entre 8 et 9, dix petites dans
chacune, un trait rouge au milieu de chaque dixième, une croix à lire.

**SA CONTRAINTE ÉTAIT LA VRAIE DIFFICULTÉ, ET ELLE S'EST MESURÉE EN TROIS
TEMPS.** Enfermée dans la colonne du pavé : 4,67 px entre deux petits traits.
Élargie : 3,8 px — PIRE —, parce que ce n'était pas la grille qui bornait mais
le contexte (capé à 430 px), puis la grille, puis le fait que la mise en page
est l'enfant d'un flex et se réduisait à son contenu (495 px dans une zone de
1180). Trois parents à interroger l'un après l'autre, en demandant à chaque fois
au navigateur plutôt qu'en déduisant. Après : **9,5 px sur un ordinateur, 7,2
partout ailleurs**, et sur un écran étroit l'axe glisse dans sa propre boîte au
lieu de s'écraser — la page, elle, ne déborde jamais.

**DEUX CORRECTIONS QUI N'ÉTAIENT PAS DES QUESTIONS DE GOÛT :**

· **La case de réponse au bout de l'axe n'existe pas.** Le pavé n'allume son
  mécanisme de cases qu'à partir de DEUX trous (`aTrous = trous.length > 1`) :
  une case unique dessinée dans la figure restait décorative — on cliquait, on
  tapait, le « ? » ne bougeait pas. Une case qui ne se remplit jamais est pire
  qu'une absence de case.
· **Trois marches n'en faisaient que deux.** Avec un repère tous les cinq
  traits, aucun centième n'est à plus de DEUX traits d'un repère : « à un ou
  deux traits » et « n'importe où » demandaient le même travail. C'est une
  épreuve qui l'a dit, en refusant de trouver un seul cas plus difficile sur
  quarante tirages. Les marches sont maintenant : sur un repère, juste à côté,
  entre deux repères.

**ET « LA CASCADE DE LOUPES » EST RETIRÉE**, comme il l'a choisi. Le retrait a
coûté quinze minutes : le découpage a emporté « Le Dessin Gradué » au passage,
puis la réparation a dupliqué « Ranger, et le mot apparaît ». Les deux trouvées
par `nouvelExercice.mjs` — « 280 codes dictés, 279 exercices » —, pas par la
relecture. Noté au journal des frictions avec l'outil qui manque.

**RESTE LA PREMIÈRE DE SES DEUX IDÉES** : l'élève qui pose la loupe et zoome
lui-même. Il a demandé « les deux, dans cet ordre » — celui-ci d'abord, qu'il
essaie en classe, et l'on décide ensuite si la loupe posée reste nécessaire.

### Trois retouches de Rémy sur l'axe au centième — 14 novembre

> « ne mets pas la croix au dessus, il faut qu'elle soit sur l'axe et tu peux
> mettre plusieurs points et aussi des axe qui commence à 3,5 et finissent à
> 3,6 pour faire des millièmes »

**LA CROIX SUR L'AXE, ET IL A RAISON POUR UNE RAISON QUE JE N'AVAIS PAS VUE.**
Je l'avais posée au-dessus pour qu'elle ne couvre pas les petits traits qu'il
faut compter. Mais au-dessus, elle NE DÉSIGNE RIEN : il faut redescendre à la
verticale pour trouver SON trait, et c'est un geste de plus, fait de tête, qui
n'a rien à voir avec la lecture. Sur l'axe, elle EST à sa graduation. Ce qu'elle
couvre, on le lui rend autrement : elle est creuse — deux traits fins qui se
croisent, pas un bloc —, et les traits qu'elle recouvre sont ceux qu'on vient de
compter, pas ceux qui restent.

**PLUSIEURS POINTS, AVEC LEURS LETTRES.** Un à trois, A, B et C, et une case par
point sous l'axe. Les lettres suivent l'ordre A, B, C et NON celui des
abscisses : c'est à l'élève de trouver où chacune se trouve. Dix crans d'écart
au moins entre deux croix — la croix fait quatorze unités de large et sa lettre
autant, pour un cran de 8,6 : à cinq crans elles se touchent, à trois les
lettres se recouvrent et l'on ne sait plus laquelle va avec laquelle.

**ET LES MILLIÈMES.** De 3,5 à 3,6 : un grand trait vaut un CENTIÈME, un petit
un MILLIÈME. C'est le même dessin, un cran plus fin — et c'est précisément ce
que ce chapitre doit faire comprendre : la règle ne change pas, seul le nom des
traits change. La figure ne sait d'ailleurs pas laquelle des deux elle dessine ;
elle reçoit les deux bouts et cent intervalles, le sens vit dans le générateur.

**MESURÉ APRÈS** : 10,2 px entre deux petits traits sur un ordinateur, 7,7
partout ailleurs, trois points et leurs cases compris. Sept épreuves, sept
défauts remis, sept chutes. Le juge accepte 180 bonnes réponses sur 180.

**ET UN DÉFAUT VU SUR LA PHOTO** : les trois cases débordaient du cadre et leur
contenu était coupé en deux — j'avais calculé la hauteur du dessin à 150 unités
alors que les cases descendent à 162. Aucun compteur ne l'aurait dit.

### « Pose la Loupe » — la deuxième des deux idées, 14 novembre

> « pour le zoom, il faudrait que ce soit l'élève qui pose la loupe et gère le
> zoom quand il se rend compte que ca ne tombe pas encore juste. »

**C'EST LUI QUI A DIAGNOSTIQUÉ LA CASCADE, pas moi.** Les trois axes y étaient
DONNÉS : l'élève lisait un raisonnement déjà fait, et regardait quelqu'un
d'autre zoomer. Ici il décide — « la croix est entre 8,2 et 8,3, je zoome LÀ ».

**LE ZOOM EST UN OUTIL, PAS LA RÉPONSE.** On ne demande ni combien de fois il a
zoomé, ni où : on demande l'ABSCISSE. La loupe rend le nombre lisible, comme une
vraie loupe sur une vraie règle — elle ne fait pas le travail, elle le permet.

**ET TOUCHER LE MAUVAIS INTERVALLE N'EST PAS UNE FAUTE.** « Il se rend compte
que ça ne tombe pas encore juste » suppose qu'il PUISSE se tromper sans être
puni : l'écran dit que la croix n'est pas là, et rien ne se passe. On peut
dézoomer, zoomer trop, recommencer. Ce qui est jugé, c'est le nombre écrit, une
seule fois, à la fin.

**À CHAQUE ZOOM, UNE DÉCIMALE DE PLUS, ET ELLE EST ÉCRITE.** 8 et 9, puis 8,2 et
8,3, puis 8,24 et 8,25. L'élève VOIT la décimale apparaître, et il la voit
apparaître parce qu'il a choisi l'intervalle. C'est toute la leçon du chapitre,
et elle tient dans les deux étiquettes des bouts.

**LA TROISIÈME MARCHE EST LA VRAIE** : « un ou deux zooms, à toi de voir ». Aux
deux premières, l'élève sait d'avance combien de fois zoomer ; à la troisième,
non — il doit REGARDER si la croix est tombée juste. Mot pour mot ce que Rémy
décrit.

**PAS DE FICHE PAPIER, ET UNE ÉPREUVE LE GARDE.** Une feuille ne zoome pas ;
imprimer cet exercice donnerait un axe et une croix à lire, c'est-à-dire
« L'Axe au Centième », qui existe. L'épreuve existe parce que l'oubli et la
décision se ressemblent : sans elle, personne ne saurait dans six mois si la
fiche manque ou si on l'a refusée.

**MESURÉ** : les quatre écrans tiennent — zones de 33 × 28 px sur un téléphone,
57 × 50 ailleurs —, et six pixels manquaient à « Valider » sur un téléphone
court, repris sur les écarts entre blocs. Six épreuves, six défauts remis, six
chutes. Le juge accepte 180 bonnes réponses sur 180. Joué de bout en bout : 9 →
10, puis 9,5 → 9,6, puis 9,55 → 9,56, réponse 9,551 acceptée — et un mauvais
intervalle touché exprès au passage, qui n'a rien cassé.

### « voir l'animation serait encore plus cool » — 14 novembre

> « bonne idée mais voir l'animation serait encore plus cool, ou on voit les
> traits qui apparaissent progressivement et fais une croix un peu plus fine du
> coup »

**L'INTERVALLE CHOISI S'OUVRE JUSQU'À REMPLIR LA DROITE.** Au premier instant,
la nouvelle droite est posée EXACTEMENT là où était l'intervalle qu'on vient de
toucher — réduite au dixième et translatée — puis elle s'écarte jusqu'à sa
place. Ce n'est pas une illustration du zoom : c'est le zoom, et la croix y
reste sur le même point du début à la fin, puisque les deux désignent le même
nombre.

    en zoomant :    sx = 1/10,  dx = x(i) − G/10
    en dézoomant :  sx = 10,    dx = G − 10·x(i)

**ET LE DÉZOOM S'INVERSE**, ce qui n'allait pas de soi : la droite d'arrivée est
plus LARGE, elle part donc agrandie dix fois, l'intervalle d'où l'on sort
remplissant tout l'écran. C'est ce qu'on voit quand on recule une loupe.

**LES TRAITS APPARAISSENT UN PAR UN**, de gauche à droite, 24 ms d'écart — son
mot exact. Les deux nombres des bouts, eux, ne s'étirent jamais : réduits au
dixième puis rendus à leur taille ils seraient illisibles pendant toute la
traversée. Ils se posent en fondu, après — et ce sont eux qui portent la leçon.

**LA CROIX EST PASSÉE DE 4 À 2,4 D'ÉPAISSEUR.** À quatre, sur un cran de 64,
elle pesait autant qu'un grand trait et l'on ne savait plus lequel des deux
désignait la graduation.

**MESURÉ EN ARRÊTANT LE TEMPS** (`getAnimations()`, animation mise en pause à
t = 0, 200 et 560 ms) : à t = 0, la nouvelle droite est bien posée dans
l'intervalle touché, croix comprise. Une animation ne se mesure pas sur son état
final.

**ET UNE LIGNE QUI A FAILLI MANQUER** : l'animation ne doit jouer QU'UNE FOIS.
Sans remettre le départ à `null` après le dessin, le moindre repeint — une
touche du pavé, un message — relançait le zoom sous les yeux de l'élève qui
était déjà en train de lire.

### « une loupe qui glisse », et le clavier coupé — 16 novembre

> « je trouve la disposition mauvais. Je préfèrerai que l'élève puisse avoir une
> loupe et que ce soit pas un étirement vertical qui déforme la croix, c'est pas
> terribe. Et puis le clavier en dessous est coupé »

Deux défauts dans une phrase, et le second était invisible depuis ici.

**L'ÉTIREMENT N'ÉTAIT PAS UNE LOUPE.** Le zoom d'avant tirait la droite EN
LARGEUR SEULEMENT (`scaleX`) : la croix, qui est un X, devenait un X aplati.
Rémy l'a vu au premier coup d'oeil. Une vraie loupe agrandit les deux
directions du même facteur — c'est la définition d'un agrandissement, et c'est
la seule façon qu'une croix reste une croix.

**CE QU'IL A CHOISI**, parmi trois propositions : « Une loupe qui glisse, aux
centièmes ». La droite reste en place, de 6 à 7. Un verre se déplace le long de
l'axe et montre, agrandi, le morceau qu'il couvre — avec ses petites
graduations et la croix si elle est dedans. L'élève le fait glisser jusqu'à la
croix et lit. En échange, on s'arrête aux centièmes ; les millièmes restent
couverts par « L'Axe au Centième », qui a un réglage pour eux.

**LA PUISSANCE DU VERRE N'EST PAS UN CHIFFRE ROND, C'EST UNE CONTRAINTE.** Une
loupe de largeur `w` et de puissance `k` ne montre que `w/k` de la droite. À
×10, un verre de 460 unités sur une droite de 644 découvrirait 46 unités, soit
0,7 dixième : on peut donc ne voir AUCUN grand trait, et il n'y a plus rien
d'où compter. À ×6 il en découvre 1,2 — il y a TOUJOURS un repère sous le
verre. On a choisi le plus fort agrandissement qui garantisse de quoi compter.

**LE CLAVIER COUPÉ N'ÉTAIT PAS UN DÉFAUT DE CSS, C'ÉTAIT UN TROU DANS LA LISTE
DES ÉCRANS.** `surLesEcrans.mjs` répondait « TIENT SUR LES QUATRE ÉCRANS » à
l'instant où Rémy voyait son pavé coupé. Ses quatre tailles étaient deux
téléphones, une tablette, et un « ordinateur » de 1180 × 920 — qui n'existe sur
aucune machine réelle : c'est une tablette debout déguisée en ordinateur. Aucun
PORTABLE, c'est-à-dire aucun écran LARGE ET BAS.

Mesuré ensuite, bas du bouton « Valider » contre la hauteur de fenêtre :

    1000×700 → 751    1280×720 → 762    1440×830 → 863    900×600 → 699

Quatre formes de portable, quatre fois coupé. **La hauteur est la contrainte
rare, pas la largeur** — et c'est elle que la liste oubliait. Deux tailles
ajoutées (1280 × 720 et 1440 × 830), et l'outil dit maintenant la vérité.


### « les sousgraduations sous le dessin, et au clic ça zoome » — 16 novembre

> « parfait mais on pourrait aussi mettre les sousgradution sous le dessin et
> quand on clique on zoome, une belle animation entre les deux »

**« PARFAIT MAIS » : C'EST UN AJOUT, PAS UN REMPLACEMENT.** La loupe qui glisse
lui convient ; il veut y ajouter quelque chose. Deux lectures tiennent dans la
phrase, et elles ne demandent pas le même travail :

1. **Le clic amène la loupe, en glissant.** Aujourd'hui un clic la pose d'un
   coup, elle SAUTE. « Quand on clique on zoome, une belle animation entre les
   deux » se lit alors mot pour mot : elle s'y rend, et l'on voit le trajet.
   Le glissé au doigt reste comme il est.

2. **Le verre cesse de se déplacer : c'est une bande fixe sous la droite.** On
   clique sur un dixième en haut, et cet intervalle DESCEND et s'ouvre dans une
   bande toujours au même endroit, pleine largeur. On gagne : plus d'encart qui
   penche près des bords, plus de contrainte sur la largeur du verre, une
   animation franche. On perd le glissé continu, qu'il vient d'appeler parfait.

**ET UNE TROISIÈME CHOSE, QUI PEUT S'AJOUTER AUX DEUX** : « mettre les
sousgraduations sous le dessin » se lit aussi comme « les dessiner sur la
droite du haut, vers le bas ». Elles n'y sont pas aujourd'hui, et c'est
délibéré : à 3 px d'écart sur un téléphone elles font une bande grise. Mais une
bande grise DIT quelque chose — elle montre qu'il y a bien dix crans par
dixième, et pourquoi la loupe est nécessaire. Pâles et vers le bas seulement,
elles informeraient sans prétendre qu'on peut les compter.

**LE RISQUE À DIRE À VOIX HAUTE** : la lecture 2 ressemble beaucoup à « La
Cascade de Loupes », qu'il a retirée lui-même en disant « on comprend pas trop
en fait ». La différence serait qu'il n'y a que DEUX droites au lieu de trois,
et que c'est lui qui choisit l'intervalle. Mais la ressemblance est assez forte
pour qu'on la lui signale avant de construire, plutôt qu'après.

**CE QU'IL A CHOISI** : la lecture 1 — « La loupe y va en glissant » — ET les
centièmes pâles sur la droite du haut. Donc on garde tout, et l'on ajoute.

**UNE TAPE L'ENVOIE, UN GLISSÉ LA TIRE, ET SIX PIXELS LES SÉPARENT.** Le seuil
est en pixels d'écran et non en centièmes : un seuil écrit dans les unités du
dessin vaudrait trois pixels sur un téléphone et neuf sur un portable — « trop
sensible » ici, « ne répond pas » là. Le doigt, lui, tremble du même nombre de
pixels partout. Et le glissé est devenu RELATIF : la loupe se déplace d'autant
que le doigt au lieu de sauter sous lui, ce qui permet de l'attraper par
n'importe quel bout.

**ON REDESSINE À CHAQUE IMAGE, ON NE FAIT PAS GLISSER LE DESSIN.** Une
transformation CSS déplacerait le verre entier sans jamais changer ce qu'il
montre : la loupe arriverait en montrant déjà l'arrivée. Ce n'est pas un
voyage, c'est une coupure déguisée. Vingt-quatre images, 440 éléments SVG
chacune, et aucune erreur de page sur les six écrans.

**LA DURÉE SUIT LA DISTANCE** — `min(460, 140 + crans × 4)` ms. Une durée fixe
ferait ramper la loupe sur trois crans et filer sur soixante-dix.

**MESURÉ EN REGARDANT PENDANT, PAS APRÈS** (`tools/loupeAuDoigt.mjs`, gardé) :
à 170 ms d'un trajet de 100 à 0, la loupe est à 82. Une mesure qui ne regarde
que l'arrivée ne sait pas distinguer un saut d'un voyage — c'est la troisième
fois que cette règle se paie.

**ET LES CENTIÈMES PÂLES DISENT POURQUOI LA LOUPE EXISTE.** On les avait
écartés pour une demi-raison : à 3 px d'écart ils font une bande grise. Mais
une bande grise DIT quelque chose — qu'il y a bien dix crans par dixième. Sans
eux, la loupe avait l'air d'inventer les graduations qu'elle montre.

**ET L'ÉNONCÉ A CHANGÉ DE VERBE** : « Envoie la loupe sur la croix » et non
plus « Fais glisser ». Depuis qu'une tape suffit, « fais glisser » ne nommerait
qu'un des deux gestes — et ce serait le plus difficile des deux.

**DEUX ÉPREUVES ÉCRITES QUI NE GARDAIENT RIEN, LE MÊME JOUR.** La première
mesurait l'écart entre petits traits voisins : aux dixièmes il n'y a pas de
petit trait, l'écart y vaut le double, et elle rougissait sur un dessin juste.
La seconde comparait la hauteur des petits traits à celle d'un GRAND trait —
« moins haut qu'un grand » est vrai de presque tout, et `epreuveTombe.mjs` les
a fait monter à mi-hauteur sans la faire tomber. C'est à l'AXE qu'il fallait se
comparer.


### « ai-je oublié des choses dans le programme de collège ? » — 16 novembre

Inventaire complet dans `docs/couverture-programme.md`. Les trous francs, par
ordre : **les volumes** (rien, à aucun niveau), **l'algorithmique et la
programmation** (thème entier), **la trigonométrie qui calcule** (on ne fait
que nommer les côtés), **l'agrandissement-réduction et l'homothétie** (dont
l'effet en k² et k³, faute de brevet annuelle), **les diagrammes
statistiques**, la **somme des angles d'un triangle** et l'**inégalité
triangulaire**, l'**aire du triangle et du parallélogramme**, la **fonction
linéaire**, les **échelles** de plan.

**UNE PREMIÈRE MESURE A ANNONCÉ 101 COMPÉTENCES ORPHELINES. IL Y EN A NEUF.**
Je les avais cherchées dans les `skills:` du catalogue ; or 156 exercices sur
281 n'en déclarent aucune et tiennent la leur de leur GÉNÉRATEUR — c'est de là
que vient le `skillId` de chaque question, donc c'est ce lien-là qui nourrit le
bilan par compétence. Mesurer du mauvais côté a fait apparaître des trous
inexistants dans des chapitres entiers (statistiques, probabilités, fractions)
pendant que les vrais — les volumes, l'algorithmique — restaient invisibles,
puisqu'une notion jamais écrite n'apparaît nulle part comme manquante.

**DEUX FAUX AMIS, TROUVÉS EN LISANT LES CONSIGNES ET NON LES TITRES** :
« Carrés, Cubes et Réduction » est du calcul littéral sur les exposants, pas de
l'agrandissement ; « L'Échelle des Tailles » porte sur les puissances de 10,
pas sur une échelle 1/25 000. Un titre ne dit pas ce qu'un exercice enseigne.

**ET TROIS PROGRAMMES COEXISTENT DANS SON COLLÈGE** : la 6e sur le cycle 3 de
2025, la 5e sur le cycle 4 NOUVEAU (BO du 5 mars 2026), la 4e et la 3e encore
sur celui de 2020 — le nouveau les atteindra en 2027 et 2028. Aucun des trous
listés ne dépend de cette bascule.


### « tu me fais les volumes » — 16 novembre

> « tu me fais les volumes, les statistiques (par étape), la somme des angles
> d'un triangle, les aires et préimètres, mais on a pas déjà fait des choses en
> programmation ? »

**IL AVAIT RAISON SUR LA PROGRAMMATION, ET MON INVENTAIRE AVAIT TORT.**
« L'Automate » fait EXÉCUTER un programme à blocs, boucle comprise ; « Le Chat
Géomètre » en fait ÉCRIRE un, sur douze niveaux. Les deux moitiés du thème.
Je ne les avais pas trouvés parce qu'ils n'ont aucun mot-clef — ils sont 70 sur
281 — et que ni leur titre ni leur instruction ne disent « scratch » ni
« algorithmique ». Ce n'est pas qu'un problème de mesure : dans le logiciel
lui-même, chercher « scratch » ne donnait rien. Mots-clefs ajoutés aux trois,
sans toucher à leur classement — « Le Chat Géomètre » reste dans les ANGLES,
qui est ce qu'il enseigne.

**LE VOLUME DES SOLIDES, SEPT MARCHES ET L'ORDRE EST CELUI DES FORMULES.** Pavé
et cube (6e), prisme et cylindre (5e), pyramide et cône (4e), boule (3e). Les
quatre premières sont une seule et même chose — aire de la base × hauteur —,
les deux suivantes sont cela divisé par trois, et c'est tout ce qu'il y a de
neuf en quatrième. La boule est seule, d'où sa place en dernier.

**QUATRE COMPÉTENCES POUR SEPT SOLIDES**, parce que ce sont les quatre
FORMULES, et que c'est cela qu'un bilan doit dire. Un élève qui réussit le
cylindre et rate le prisme n'a pas un trou de formule : il a un trou sur l'aire
du triangle.

**TROIS DÉFAUTS TROUVÉS EN REGARDANT, ET AUCUN AUTREMENT** :

1. **L'équateur de la boule était NOIR.** Une `<ellipse>` sans `fill` se
   remplit en noir. Deuxième fois en deux jours, après `var(--bg-main)`.
2. **Le « h = 8 cm » du cylindre sortait du cadre**, amputé de sa dernière
   lettre, et le prisme débordait par le haut. Un SVG qui déborde ne lève
   aucune erreur : il coupe. Le cadre se CALCULE maintenant depuis tous les
   points, coins des étiquettes compris.
3. **Puis le recadrage a créé l'inverse** : un cube de 3 cm s'affichait plus
   gros qu'un pavé de 12, parce qu'un petit dessin recadré au plus juste est
   ensuite étiré à la largeur de son emplacement. Un plancher de 320 × 260 l'a
   réglé. Dans un chapitre dont la leçon est qu'un volume grandit vite, c'était
   exactement le contraire de ce qu'il faut montrer.

**ET UN QUATRIÈME QUE SEULE UNE MESURE DONNE** : sur 390 × 844, la cote
« r = 7 cm » faisait **CINQ PIXELS DE HAUT**. Le plafond général des figures
(`max-height: 9vh` sur le `.figure-wrap`) écrasait le dessin à 27 % de sa
taille — et l'outil des six écrans répondait « TIENT », parce qu'il mesure ce
qu'on TOUCHE, et qu'ici on ne touche pas le dessin : on le LIT. J'ai mis deux
essais à trouver la bonne règle, en DEMANDANT au navigateur quel `max-height`
il calculait : 75,96 px, soit exactement 9 % de 844.

**LE RÉGLAGE EST UN COMPROMIS, ET IL SE MESURE À DEUX.** À 26vh les cotes
deviennent confortables (16 px) mais « Valider » sort de l'écran de 18 px sur
un téléphone. À 21vh, les deux tiennent : 177 px de dessin, cote à 13 px,
bouton dans l'écran, sur les six tailles.

**DEUX ÉPREUVES ÉCRITES QUI NE GARDAIENT RIEN** — la troisième et la quatrième
fois cette semaine. L'une ne vérifiait que le POINT d'ancrage des étiquettes et
non leur boîte : on pouvait retirer les textes du calcul du cadre sans la faire
rougir. L'autre cherchait « diviser par 3 » dans TOUTES les explications ; on
pouvait supprimer le leurre de la pyramide ET du cône sans qu'elle tombe,
puisque la BOULE emploie les mêmes mots.

**LA FICHE PAPIER DONNE LES DIMENSIONS EN TOUTES LETTRES, pas le dessin**, et
c'est écrit noir sur blanc dans le générateur plutôt que laissé à deviner :
redessiner la perspective cavalière en jsPDF est un travail à part entière, et
une fiche à moitié dessinée serait pire qu'une fiche honnêtement écrite.
« Calcule le volume d'un pavé droit : L = 12 cm, l = 7 cm, h = 6 cm » est une
question de manuel parfaitement ordinaire — et une épreuve garde que la feuille
ne dit jamais « CE pavé droit », qui ne désignerait rien.


### « les statistiques par étape, la somme des angles, les aires » — 16 novembre

Trois des quatre demandes de la même phrase, et chacune a trouvé son chemin le
plus court — ce qui n'était pas celui auquel je pensais.

**LES STATISTIQUES PAR ÉTAPE : TROIS MARCHES, PAS UN EXERCICE DE PLUS.**
L'exercice existant a déjà neuf marches et un moteur complet ; et le pavé
numérique sait remplir PLUSIEURS cases, à condition que l'énoncé les déclare
avec `data-trou`. « La moyenne, pas à pas » demande donc trois nombres dans une
phrase à trous — « ? valeurs, somme ?, moyenne ? » — et la réponse est leur
suite séparée par des barres, jugée comme une PAIRE RANGÉE : intervertir la
somme et l'effectif n'est pas accepté, et c'est justement la faute qu'on veut
voir. Une question directe se répond juste ou faux ; ici c'est la case fausse
qui dit OÙ l'élève a raté.

**DEUX ÉPREUVES DU DÉPÔT M'ONT ATTRAPÉ, ET ELLES AVAIENT RAISON.** Une réponse
« 5|65|13 » n'est pas un entier au sens de `Number()`, et `e.id.startsWith
('mediane')` ramassait aussi « mediane-etapes ». Je les ai ÉTENDUES plutôt
qu'assouplies : elles vérifient maintenant chaque case, et refont le chemin
complet depuis la série.

**LA SOMME DES ANGLES D'UN TRIANGLE : UNE MARCHE DE « LA VALEUR MANQUANTE ».**
Même activité, même moteur de figure, même façon de lire une mesure sur le
dessin. La figure PART DES ANGLES et place le troisième sommet par la loi des
sinus : un triangle dessiné au jugé puis étiqueté « 50° » serait un mensonge
que l'élève voit — il mesure au rapporteur, c'est même ce qu'on lui demande de
savoir faire. Vérifié sur huit formes : les arcs mesurent exactement ce qui est
annoncé.

**ET SON NUMÉRO EST 3, ALORS QUE SA DIFFICULTÉ EN FERAIT UN 2.** Rémy a des
séances réglées sur les marches existantes : renuméroter 0, 1, 2 décalerait
tout ce qu'il a coché, et une séance de cinquième se mettrait à tirer des
chaînes. **Un numéro de marche n'est pas un rang de difficulté, c'est une
ADRESSE.**

**LES AIRES : CE QUI MANQUAIT ÉTAIT LA HAUTEUR.** Le rectangle et le disque
existaient ; le triangle n'avait que son PÉRIMÈTRE. Les deux formules de
cinquième sont les deux seules où intervient une hauteur — et la hauteur n'est
pas un côté. Le côté oblique porte donc SA MESURE sur la figure : sans elle, la
faute du chapitre est impossible à commettre, donc invisible, et l'exercice ne
mesure plus rien. Une épreuve garde cette mesure sur la figure.

**UN RECTANGLE DE 6 SUR 3 A LA MÊME AIRE QUE SON PÉRIMÈTRE — 18.** Sur lui, la
marche « aire ou périmètre ? » ne distingue plus rien : celui qui se trompe de
formule tombe juste, et le leurre qui dénonce la confusion vaut la bonne
réponse, donc disparaît. C'est le seul rectangle non carré dans ce cas, et
c'est une épreuve qui l'a trouvé, pas une relecture.

**ET LE BOUCHE-TROU DU QCM N'A PLUS LE DROIT DE TOMBER SUR UNE FAUTE QUI A UN
NOM.** Tiré au hasard autour de la réponse, il atterrissait parfois pile sur
l'autre grandeur et s'affichait SANS explication, à côté d'un leurre qui,
lui, l'aurait expliquée.

**LE CADRE CALCULÉ EST DEVENU UN MODULE** (`js/core/cotes.js`) : les aires en
ont eu besoin après les volumes, et une règle écrite à deux endroits finit par
diverger — c'est ce que dit déjà `deDevant` dans `core/accord.js`.


### « rajoute des mondes kawai, fantaisiste et 5 de ton choix » — 17 novembre

Et : « non pour décoché par défaut » — la marche du triangle reste cochée dans
« La Valeur Manquante ».

**SEPT MONDES DE PLUS AUX PETITES AILES, soit treize** : le pays kawaï, le
royaume fantaisiste, la banquise, les terres de braise, la canopée, le désert
de sel, et tout en haut la mer de nuages.

**LA RÈGLE DU JEU NE POUVAIT PAS CONTINUER, ET C'EST MESURÉ.** Les six mondes
d'origine sont « chacun plus haut, plus serré et plus pressé que le
précédent ». J'ai écrit les sept suivants sur ce modèle — et ils étaient tous
injouables. Deux murs, tous deux relevés par la mesure :

1. **L'ALLURE S'EFFONDRE.** Un relief plus haut et plus serré RALENTIT
   l'oiseau. Un balayage de soixante-dix couples (amplitude 200 à 290, période
   700 à 790) plafonne à 384 px/s pour le bon joueur, contre 453 au sixième
   monde. Or la nuit doit rester sous 90 % de cette allure : son plafond tombe
   à 345 alors que le sixième porte déjà 400. **Il n'existe aucun septième
   monde à la fois plus dur et plus pressé.**
2. **LA PENTE TOUCHE LA FALAISE.** Le sixième monde est déjà à 61°, et la
   borne du dépôt est 65° — « on ne glisse pas sur un mur, quelle que soit la
   façon dont on écrit la gravité ». Il reste quatre degrés pour sept mondes.

**CE QUI MONTE N'EST DONC PLUS LA VITESSE DE LA NUIT, C'EST SA PRESSION** — le
rapport entre elle et l'allure du bon joueur. Et c'est la seule mesure qui ait
un sens : une nuit à 489 dans un monde où l'on file à 556 serre exactement
autant qu'une nuit à 334 dans un monde où l'on rame à 380. Les six premiers
vont de 43 % à 88 % ; les sept suivants se tiennent tous à 88 %. Le jeu
atteint donc sa difficulté au sixième monde, et ce qui vient après est un
voyage, pas une épreuve de plus. Il faut le dire plutôt que de le cacher.

**AJOUTER DES MONDES A CHANGÉ L'ÉQUILIBRE DES ANCIENS**, ce que je n'avais pas
prévu : le relief est une fonction de l'abscisse ABSOLUE, et chaque monde est
relié au suivant par une rampe. Le sixième monde, qui montait vers un septième
plus doux au lieu de finir le jeu, est passé de 453 à 556 px/s d'allure — sa
nuit à 400 n'y serrait plus qu'à 72 % au lieu de 88 %. Il a fallu recaler les
nuits des mondes 5 et 6 : **on ne peut pas ajouter un monde sans remesurer
ceux d'avant.**

**TROIS DES SEPT MONDES ÉTAIENT INVISIBLES**, et seul le calcul l'a dit : la
banquise avait un sol de glace à 1,20 de contraste avec son aurore, le désert
de sel 1,07 — deux aplats de la même couleur —, la mer de nuages 1,36. Je les
avais pourtant REGARDÉS sur une image : à l'oeil, « très pâle » passe pour une
intention. Une épreuve mesure maintenant le contraste sol/ciel et crête/sol
des treize mondes.

**L'OUTIL QUI MESURE TOUT CELA EST GARDÉ** cette fois — `tools/allureDesMondes.mjs`.
Il avait existé dans `tools/tmp/`, le commentaire du code le citait comme la
source des six vitesses de nuit, et il avait disparu.


---

## 17 novembre — Rémy joue aux Petites Ailes, et dit trois choses

> « ah tu mets les mondes sur un jeu, c'est ok tu peux le garder mais je parlais
> des parcours et pour le jeu petit aile il faut que **les sauts soient plus
> spectaculaires** et **si l'oiseau s'arrête et bien on a perdu** »

Puis, après un premier essai :

> « là même en montée ca continue a glisser »

**LES TROIS SE TIENNENT, ET AUCUNE NE SE LIT DANS LE CODE.** Un saut
« spectaculaire » est une hauteur et une durée ; « s'arrêter » est une vitesse
qui tombe et qui y reste ; « glisser en montée » est une vitesse qui ne baisse
pas quand la pente monte. Il a fallu écrire l'outil qui les mesure —
`tools/volDesAiles.mjs` — avant de pouvoir corriger quoi que ce soit.

| | avant | après |
| --- | --- | --- |
| hauteur du saut | 60 px | 159 à 183 px |
| durée du saut | 0,14 s | 0,76 à 0,84 s |
| vitesse en montée ÷ en descente (bon joueur) | 0,90 | 0,65 |
| arrêts du bon joueur, par minute | — | 0 |
| arrêts de qui appuie sans arrêt | — | 9 à 10 |

**« SI L'OISEAU S'ARRÊTE » N'ÉTAIT PAS UNE DEMANDE DE RÈGLE, C'ÉTAIT LE SIGNAL
D'UN DÉFAUT.** J'ai d'abord écrit la règle, puis j'ai tracé une partie image
par image pour choisir ses deux nombres — et la trace a montré autre chose :
l'oiseau retombait d'un vol de 189 px sur un flanc qui monte, l'atterrissage ne
lui laissait que 147 px/s, et il remontait toute la côte **collé à son plancher
de vitesse pendant huit secondes**. Un tiers du temps de jeu se passait sous
70 px/s. La règle seule aurait puni l'élève pour un défaut du logiciel.

Deux constantes l'ont réparé, et elles vont ensemble : le battement d'ailes
(40 → 260 px/s², puis 200) pour que les ailes puissent finir la côte quand
l'élan n'y suffit plus, et ce qui reste de la vitesse à l'atterrissage
(0,25 → 0,6) parce qu'un saut spectaculaire dépasse le creux et retombe sur le
flanc d'en face : **un saut plus beau ne doit pas devenir un piège.**

**ET IL A FALLU CHOISIR UN CAMP.** Le balayage dit qu'on ne peut pas avoir à la
fois l'écart de talent le plus large et l'oiseau qui ne se traîne jamais : au
mieux un rapport de 1,32 avec 4,8 s de rampement, ou 1,24 avec 3,1 s. Rémy a
tranché en jouant — c'est l'arrêt qui l'a gêné, pas l'écart. L'épreuve garde
donc le rapport à 1,2, et dit pourquoi.

**LA RÈGLE ELLE-MÊME EST MESURÉE, PAS CHOISIE.** 39 parties par façon de jouer
(treize mondes, trois paysages, soixante secondes), et l'on compte celles que
la règle tuerait :

| sous 70 px/s pendant… | bon joueur | rase le sol | ne fait rien | appuie sans arrêt |
| --- | --- | --- | --- | --- |
| 1 s | 15/39 | 1/39 | 31/39 | 39/39 |
| 2 s | 10/39 | 1/39 | 29/39 | 34/39 |
| 3 s | 6/39 | 1/39 | 22/39 | 20/39 |
| **4 s** | **0/39** | **0/39** | 5/39 | 16/39 |

Quatre secondes est la première ligne où le bon geste ne meurt jamais. Et la
jauge de vitesse annonce le compte à rebours dès la première seconde : une
règle juste qui frappe sans prévenir est une règle déloyale.

**« JE PARLAIS DES PARCOURS ».** Les sept mondes demandés le 16 — kawaï,
fantaisiste et cinq au choix — sont donc dans `DECORS`, pas dans le jeu : le
Kawaï, le Pays fantaisiste, la Forêt enchantée, le Far West, le Cirque, les
Dinosaures et l'Égypte antique. Les mondes du jeu, eux, sont gardés : « c'est
ok tu peux le garder ».

**ET LA PLANCHE A ENCORE PARLÉ** — quatre des sept étaient ratés, et aucune
épreuve ne pouvait le dire : la forêt était un papier rayé vert dont on ne
voyait pas les lucioles, les dinosaures un lavis beige sans fougère, l'Égypte
virait au lavande faute d'un bleu assez plein, et le Far West ne se distinguait
pas de « Sans décor ». `node tools/pastillesDesMondes.mjs` puis
`node tools/planche.mjs` : c'est la planche entière, côte à côte, qui le dit.

---

## 17 novembre — L'écran de séance : une popup, le plein écran, et le profil fermé

> « Et quand j'impose une séance on pourrait pas mettre une popup (en option
> chèck de base) et quand l'élève valide ça met le parcours vraiment en plein
> écran (ça prend tout l'écran) et il ne peut accéder à son profil que si je
> l'y autorise ou qu'il a fini la séance. Qu'en penses-tu il faut que ce soit
> compatible avec le fait qu'il puisse réviser au soir à la maison on en
> parle ? »

**UNE PARTIE EXISTAIT DÉJÀ**, et il ne s'en souvenait pas : la case « Plein
écran chez les élèves », dans *Les séances*, posée après sa demande du mois
dernier (« est-ce que lorsque j'impose une séance je peux forcer le plein
écran ? »). Le drapeau voyage avec la séance imposée, et l'imposition s'éteint
toute seule à trois heures du matin.

**LA POPUP N'EST PAS QU'UN CONFORT, C'EST UNE RÉPARATION.** Le plein écran
était demandé au PREMIER APPUI de l'élève, quel qu'il soit. Or un navigateur
n'accorde `requestFullscreen` que pendant un vrai geste, et un doigt posé pour
faire défiler n'en est pas toujours un : cela échouait **en silence**. Un
bouton « Commencer » est le geste le plus propre qui existe.

**LE POINT DUR EST CELUI QU'IL A VU LUI-MÊME** — « compatible avec le fait
qu'il puisse réviser au soir à la maison ». J'ai proposé de séparer deux
échéances : la séance vit jusqu'à demain matin, le verrou ne vit qu'une heure.
**Il a répondu autre chose, et de meilleur** :

> « Le verrou meurt si il a fait la séance ou au moins un bout »

Ce n'est plus l'horloge qui ouvre le profil, **c'est le travail fait**. Celui
qui a travaillé en classe révise librement le soir ; celui qui n'a rien fait
retrouve sa séance devant lui. Aucune heure à régler, aucune question à poser
à Rémy, et la règle s'explique à un élève de sixième en une phrase.

**LES QUATRE DÉCISIONS**, après deux séries de questions :

1. « un bout » = **une étape terminée**, seuil de validation compris. C'est une
   unité que le logiciel compte déjà, que l'élève VOIT (sa pastille devient
   or), et qu'on ne franchit pas par hasard — contrairement à « une question
   répondue », qu'on franchit en tapant n'importe quoi.
2. Quand le bout est fait, **le profil s'ouvre et le plein écran reste**. Le
   plein écran n'a jamais enfermé personne (le bouton pour en sortir est à
   l'écran en permanence) ; c'est le profil qui est la vraie distraction.
3. L'autorisation de Rémy existe **des deux côtés** : un bouton pour les trente
   d'un coup, et un par élève dans *Le direct*, là où il a déjà la liste
   nominative. C'est ce qu'il a écrit : « si je l'y autorise ».
4. La popup ne s'affiche que pour **la séance imposée**. Chez lui, le soir,
   l'élève ouvre ses séances comme avant — un clic de plus pour rien serait un
   clic de trop.

**ET JE LUI AI REDIT CE QUE LE CODE DIT DÉJÀ** : ce n'est pas un verrou. Un
navigateur se quitte, un onglet se change, et aucune page web ne peut
l'empêcher. C'est un écran RANGÉ. La différence comptera le jour où un élève
lui montrera qu'il est passé à côté.

---

## 17 novembre, le soir — cinq remarques d'affilée, en jouant et en relisant

### Les Petites Ailes

> « clairement aux petites ailes, je ne peux pas perdre même si je ne fais rien »

**IL A RAISON, ET MA PROPRE MESURE LE DISAIT DÉJÀ** — je ne l'avais pas lue
comme il fallait. `node tools/allureDesMondes.mjs --loin` imprimait « sans rien
faire : monde 6, 36 928 px », et je m'en étais contenté : la nuit finit par
rattraper, donc la règle tient. Mais la distance ne dit pas le TEMPS. En
secondes, c'est **quatre-vingt-treize** — une minute et demie à ne toucher à
rien avant de perdre. Aucun élève ne va jusque-là : il repose la tablette en
disant « on ne perd pas ».

**LA LEÇON EST POUR L'OUTIL, PAS POUR LE JEU.** Une mesure qui rend une
distance là où la question porte sur une durée laisse conclure de travers sans
mentir une seule fois. L'outil imprime maintenant les deux.

> « dans tiny wings on passait d'un monde à l'autre avec un gros vol plané »

La frontière entre deux mondes n'est aujourd'hui qu'un **fondu de fréquence sur
900 pixels** : le relief se resserre doucement, rien ne se voit, et franchir un
monde ne se remarque qu'à la bannière qui l'annonce. Dans Tiny Wings, la fin
d'une île est une longue descente qui vous jette dans l'île suivante — c'est à
la fois la récompense d'être arrivé vite et le plus beau vol de la partie.

### Les statistiques

> « pour la moyenne il faudrait que l'élève écrive le calcul (avec parenthèses)
> et il faut de la moyenne pondérée »

**C'EST EXACTEMENT LA LEÇON DU TABLEUR**, qu'il avait déjà tranchée une fois :
« la bonne réponse est =A1+B1 pas 17 ». Un élève qui tape 15 a peut-être
compris, ou peut-être deviné ; un élève qui écrit `(12+15+18)/3` a montré la
seule chose qu'on cherche à lui apprendre. Et les parenthèses ne sont pas un
détail de forme : `12+15+18/3` vaut 33, et c'est LA faute du chapitre.

> « pour la médiane, on peut ranger dans l'ordre croissant par drag drop »
>
> « et on peut sélectionner ou barrer des valeurs qui s'affichent »

**LES DEUX MESSAGES N'EN FONT QU'UN, ET C'EST LA MÉTHODE DU COURS EN ENTIER** :
on range dans l'ordre croissant, puis on barre une valeur à chaque bout jusqu'à
ce qu'il ne reste que le milieu. Aujourd'hui l'élève tape un nombre — il peut
l'obtenir de tête, ou au hasard, et dans les deux cas le logiciel ne voit rien
de sa méthode.

**ET CE N'EST PAS LA LIGNE ROUGE.** « Je ne veux pas de construction géométrique
avec des outils virtuels » parle du tracé à la règle et au compas. Ranger des
nombres au doigt n'est pas un tracé : c'est le geste du cours lui-même, celui
qu'on fait au tableau avec des étiquettes. Le glisser-déposer existe déjà dans
« Ranger, et le mot apparaît ».

### Les figures, quatre remarques en quatre captures

> « déborde un peu ! » — capture d'un triangle où « 80° » sort de l'arc orange
> et traverse le côté.
>
> « le rectangle est petit » — capture de L'Aire des Figures : un rectangle de
> cent pixels au milieu d'un écran vide.
>
> « idem et mets un peu de couleurs pour les figures et solide » — capture du
> pavé droit, même défaut de taille, et tout est au trait noir.
>
> « et il faut la fiche pdf »

**LE RECTANGLE EST PETIT À CAUSE DE MA PROPRE CORRECTION**, et c'est la plus
intéressante des quatre. J'avais posé un cadre MINIMUM de 320 × 260 px pour
empêcher qu'un cube de 3 cm, recadré au plus juste, soit ensuite étiré plus
gros qu'un pavé de 12 — « un petit dessin recadré au plus juste est ensuite
étiré à la largeur de son emplacement ». La correction était juste et son
mécanisme est faux : il bourre de VIDE. Un rectangle de 10 × 3 mesure 170 × 51
px ; dans un cadre de 320 × 260 il n'occupe que 62 % de la largeur et 42 % de
la hauteur, et le plafond de hauteur rapetisse ensuite le tout.

**LA DETTE DE LA FICHE PDF ÉTAIT DOCUMENTÉE COMME DÉLIBÉRÉE**, et il la
réclame : « La feuille donne les dimensions en toutes lettres — comme les
volumes, et pour la même raison : dessiner la hauteur et son angle droit en
jsPDF est un travail à part, et une fiche à moitié dessinée serait pire qu'une
fiche honnêtement écrite ». Il a tranché : il veut la fiche.

### L'Axe au Centième, deux remarques

> « le pavé numérique est un peu tronqué et quand on demande un incide ca
> affiche les valeurs au dixième des graduations qui entourent le point »
>
> puis, à ma question : « pour la, un indice pourrait de graduer les dixièmes »

**J'AI DEMANDÉ PLUTÔT QUE DE DEVINER, ET J'AI BIEN FAIT.** La seconde phrase se
lisait aussi bien comme un défaut (« l'indice affiche des dixièmes, c'est
faux ») que comme une demande (« l'indice pourrait graduer les dixièmes »). Les
deux menaient à des travaux opposés. C'était une demande.

Et elle est juste pour une raison écrite depuis longtemps dans le code : l'axe
ne porte que ses deux bouts, parce qu'« écrire tous les grands traits donnerait
la moitié de la réponse ». **« La moitié de la réponse » est la définition d'un
indice.**

**LE PAVÉ TRONQUÉ A COÛTÉ TROIS ESSAIS, ET LE SECOND ÉTAIT UNE FAUSSE BONNE
IDÉE.** Mesuré d'abord : 32 px sous le bord à 1440 × 700, 10 px à 1280 × 800.
La zone défile, ce qui est le piège — rien ne casse, rien ne rougit, et sur un
écran tactile le geste qui fait défiler se dispute la touche avec celui qui
appuie.

1. Serrer les marges et les touches : 22 px gagnés, pas assez.
2. Deux colonnes, le clavier à côté de l'axe : le clavier tenait, et la figure
   tombait de 1180 à **860 px — 7,7 px entre deux traits au lieu de 10,1**,
   sous le seuil de 9,5 que le dépôt s'était fixé. *Compter les traits EST
   l'exercice* : on ne répare pas un clavier en rendant l'exercice illisible.
   J'ai retiré la règle.
3. **Et ma conclusion était fausse.** La figure n'était pas étranglée par la
   colonne, elle l'était par un `max-width: 1180px` écrit vingt lignes plus
   haut pour une tout autre raison. Levé, la colonne de gauche reçoit 1050 px :
   9,4 px entre deux traits, et le clavier entier. Le commentaire que je n'ai
   pas suivi est dans le même fichier : « on ne devine pas une largeur, on
   remonte la chaîne et on demande à chaque parent ».

**L'OUTIL EST GARDÉ** — `node tools/leClavierTient.mjs` mesure, sur six
formats, que le clavier tient ET que deux traits se séparent encore. Il a
immédiatement accusé la tablette et le téléphone d'un défaut que personne
n'avait introduit : j'avais retenu UN seuil là où le code en documentait DEUX
(9,5 px sur un ordinateur, 7,2 ailleurs). Une sonde qui crie sur du code sain
ne se relance pas deux fois.

### Les statistiques : écrire le calcul, ranger au doigt, barrer

> « pour la moyenne il faudrait que l'élève écrive le calcul (avec
> parenthèses) et il faut de la moyenne pondérée »
>
> « et pour la médiane, on peut ranger dans l'ordre croissant par drag drop »
>
> « et on peut sélectionner ou barrer des valeurs qui s'affichent »
>
> puis, en voyant la moyenne pondérée à l'écran : « si ce sont des notes avec
> coeff tu peux le présenter en tableau pour les moyennes pondérées »

**ÉCRIRE LE CALCUL N'EST PAS LA MÊME QUESTION QUE DONNER LE RÉSULTAT.** Un
élève qui tape 15 a peut-être compris, peut-être deviné, peut-être compté la
valeur du milieu : la réponse ne dit rien de sa méthode. Et les parenthèses
sont le sujet, pas la forme — `12+15+18/3` vaut 33, et c'est LA faute du
chapitre ; elle est invisible tant qu'on ne demande que le résultat.

**LE TABLEAU EST UNE CORRECTION, PAS UN ORNEMENT.** Écrite en ligne,
« 15 (coef. 1) · 16 (coef. 4) » demande de tenir quatre nombres appariés dans
la tête avant de commencer à calculer ; la faute du chapitre — diviser par le
nombre de notes et non par la somme des coefficients — devient d'autant plus
facile que la somme des coefficients n'est écrite nulle part. En tableau, la
ligne « coefficient » se lit et s'additionne du regard.

**RANGER ET BARRER SONT LE GESTE DE LA LEÇON**, et c'est pourquoi la ligne
rouge ne s'y applique pas : on ne trace rien à la souris à la place de la règle
et du compas ; on ordonne une série, ce qui est exactement ce qu'on demande au
tableau noir.

### La session express, et son code

> « on pourrait envisager une session express, avec des jeux mathématiques (ou
> des défis) quand il reste 10 minutes, je vais sur la classe, je clique
> session express et hop »
>
> puis : « on pourrait même donner un code express »

**LE CODE EST LA MOITIÉ QUI MANQUAIT.** « Je vais sur la classe » suppose que
les élèves soient déjà identifiés et rattachés — ce qui est vrai en salle
informatique et faux partout ailleurs : au fond de la classe, sur trois
tablettes prêtées, devant une classe qui n'est pas la sienne. Un code dicté ne
suppose rien : il se dit à voix haute et il s'ouvre. Les deux portes mènent à
la même séance, et c'est la séance qui doit être prête en un clic, pas la
classe.

### Les Petites Ailes, la frontière : ce n'est pas une pente, c'est un VIDE

> « Dans le jeu tiny wings quand on changeait de monde, il fallait faire un
> long vol plané car le monde d'avant se terminait et le monde d'après
> commençait plus loin et il était plus réactif. Là même en ne faisant rien,
> on gagne quand même et l'appui donnait vraiment une accélération »

**MA CORRECTION DU 17 NOVEMBRE ÉTAIT À CÔTÉ.** J'avais fait DESCENDRE le sol de
sept cents pixels à chaque frontière, et le raisonnement tenait debout : « ce
qui allonge un vol n'est pas l'élan vers le haut, c'est le sol qui part ».
C'est vrai, et c'est insuffisant — un sol qui descend reste un SOL. On le
rattrape, on roule dessus, et l'on passe sans rien faire.

**CE QU'IL DÉCRIT EST UN TROU.** « le monde d'avant se terminait et le monde
d'après commençait plus loin » : le terrain s'arrête, il y a du vide, et le
monde suivant reprend à distance. On ne le franchit pas en roulant — il n'y a
rien sous les roues. Il faut arriver avec de la vitesse ET de la hauteur, donc
avoir travaillé les deux bosses d'avant. C'est la seule forme qui rend
« ne rien faire » perdant à la frontière, et c'est exactement ce qu'il dit :
« là même en ne faisant rien, on gagne quand même ».

**ET DEUX AUTRES MOTS, QUE JE NE DOIS PAS LIRE COMME DU DÉCOR.** « il était
plus réactif » et « l'appui donnait vraiment une accélération » : l'appui, chez
moi, ne fait que plonger plus vite (`GRAVITE_PLONGEE`) et coller à la pente. Il
ne pousse pas. Dans Tiny Wings, piquer dans une descente REND de la vitesse, et
cela se sent dans les doigts à l'instant où l'on appuie.

### La session express : tout doit être ouvert

> « il faut pas que la session express attende que l'on fasse un jeu pour en
> avoir un autre, tout doit être ouvert. »

**C'EST L'ARBITRAGE D'HIER, ET IL TOMBE DU BON CÔTÉ CETTE FOIS.** J'avais écrit
`ordreLibre: true` — « il reste dix minutes, on commence tout de suite, par le
jeu qu'on veut » — puis je l'ai retiré, parce que ce réglage ne tient pas dans
le code dicté et faisait passer « MHC-MML-CTM » à cent quatre-vingt-six
caractères de base64. J'avais gardé le code et noté, dans le fichier : « le
jour où la chaîne courte saura dire ordre libre (un seul caractère suffirait),
ce choix se rouvre ».

**IL VIENT DE SE ROUVRIR, ET CE N'EST PLUS UN CHOIX.** Dix minutes, trois jeux,
et il faut finir le premier pour voir le second : on n'en verra qu'un. Rémy ne
demande pas une préférence, il décrit ce qui rend la session inutilisable.

Donc : on apprend à la chaîne courte à dire « ordre libre ». Un caractère, et
les deux demandes tiennent ensemble.

**CE QUI A ÉTÉ FAIT, ET CE QUI A ÉTÉ MESURÉ.** Trois ouvrages, et des chiffres
pris sur le chemin de l'élève (`node tools/volPlaneDesAiles.mjs`) :

- **le vide** — 340 px de rien, avec la mer au fond, à chaque frontière. Le
  terrain s'arrête, le monde suivant reprend plus loin. En ne faisant rien, on
  perd au premier trou, **au bout de 18,5 secondes**, et l'écran dit pourquoi :
  « Tu es tombé dans le vide — monde 2 », avec le remède en une phrase.
- **le tremplin** — 230 px de descente puis 220 de saut, juste avant le trou.
  C'est là qu'on prend l'élan du vol plané : l'oiseau y arrive à 650–780 px/s et
  en repart en l'air. Le joueur ordinaire franchit 43 vides sur 48 ; celui qui
  ne fait rien, aucun.
- **l'appui qui pousse** — `POUSSEE_PLONGEE`, proportionnée à la pente : piquer
  dans une descente REND de la vitesse. Mesuré au temps d'un geste (trois
  dixièmes de seconde) : **159 px/s de gain** là où il n'y en avait que 59. Sur
  la tablette, à durée égale, appuyer mène **1,77 fois plus loin**.

Et la nuit des treize mondes a été refaite entièrement : elle est DÉRIVÉE de
l'allure mesurée, que le vide venait de périmer.

### « d'autres idées ? » — les trois chantiers choisis le 18 novembre

> « J'ai l'impression qu'AtoutMath est bien complet, tu as d'autres idées ? Je
> le fais régulièrement avec mes élèves, ça fonctionne bien ! »

J'ai remesuré `docs/couverture-programme.md` sur les 284 exercices du jour.
Plusieurs trous du 16 novembre sont bouchés (volumes, aires, moyenne, médiane).
Rémy a retenu trois chantiers, dans cet ordre :

1. **Lire un diagramme** — chercher « diagramme » dans le catalogue ne sort
   RIEN aujourd'hui. Bâtons, circulaire, histogramme : lire une valeur,
   comparer deux séries, choisir le diagramme qui convient. C'est la moitié du
   chapitre statistiques, de la 6ème à la 3ème, et **on ne trace rien** — la
   ligne rouge ne s'y oppose pas.
2. **La trigonométrie qui CALCULE (3ème)** — « Hypoténuse, Opposé, Adjacent »
   apprend à nommer les côtés et s'arrête là. Choisir entre cosinus, sinus et
   tangente, calculer une longueur, calculer un angle : rien. Au brevet tous
   les ans.
3. **Le devoir à la maison daté** — aujourd'hui une classe a UNE séance
   imposée, ouverte ou fermée. Il n'y a ni « ouverte jusqu'à dimanche 20 h », ni
   le tableau de qui l'a faite avant l'heure. C'est le seul des trois qui touche
   le serveur.

**CE QUI A ÉTÉ FAIT POUR « LIRE UN DIAGRAMME ».** Onze marches, quatre temps —
les bâtons, le circulaire, l'histogramme, puis le choix de la représentation.
L'ordre est celui des FAUTES et non celui des objets : la deuxième marche porte
tout l'exercice, c'est celle où l'axe va de 2, 5 ou 10 en 10 et où compter les
traits donne 3 au lieu de 15. Le diagnostic nomme ce nombre-là à l'élève.

Mesuré sur son chemin (`node tools/lireUnDiagramme.mjs`), sur la tablette et
sur le téléphone : le diagramme tient dans l'écran sans défiler, les nombres de
l'axe font 14 px (le plancher est à 10, en dessous un « 6 » et un « 8 » se
confondent), la virgule est au clavier — « 17,5 » est une réponse de cet
exercice —, et la marche « quel diagramme ? » pose bien ses quatre propositions
au lieu d'un pavé de chiffres.

La feuille PDF **dessine** les diagrammes, elle ne les décrit pas : trois par
page, étiquettes séparées. Il a fallu pour cela qu'une figure puisse demander
sa hauteur — 46 mm au lieu des 34 d'une figure cotée —, sans quoi les noms des
colonnes se touchaient : « 2 livres3 livres ».

**CE QUI A ÉTÉ FAIT POUR « LA TRIGONOMÉTRIE QUI CALCULE ».** Cinq marches, et
la première ne demande AUCUN calcul : choisir le rapport. Se tromper de rapport
et se tromper de calcul ne sont pas la même faute, et mélangées elles deviennent
invisibles — un élève obtient alors un nombre faux sans savoir laquelle des deux
choses il a ratée. Viennent ensuite la longueur quand le côté cherché est en
HAUT du rapport (on multiplie), la même quand il est en BAS (on DIVISE — le seul
moment du chapitre où le geste change), les deux au hasard, et enfin l'angle
avec la touche « seconde ».

Quatre fautes sont nommées par leur nombre, sans jamais s'afficher : le mauvais
rapport, le × à la place du ÷, **la calculatrice en radians** — cos(35) vaut
0,819 en degrés et −0,903 en radians, et personne ne peut le deviner sans voir
l'écran de la machine — et, pour l'angle, le quotient rendu à la place de la
mesure.

Mesuré sur son chemin (`node tools/trigoCalcul.mjs`), sur la tablette et sur le
téléphone : la figure tient dans l'écran, ses nombres font 31 à 36 px, la
calculatrice est à portée, la virgule est là pour une longueur — et elle
disparaît pour un angle, qui s'arrondit au degré.

**CE QUI A ÉTÉ FAIT POUR « LE DEVOIR À LA MAISON DATÉ ».** Sur la ligne de
chaque séance, un bouton « à rendre pour… » : quatre dates proposées — ce soir,
demain matin, dimanche soir, dans une semaine — et un champ pour le reste. La
séance se ferme alors toute seule à l'heure dite ; ce qui arrive après ne compte
plus pour la note, mais elle **reste ouverte à l'entraînement**, et l'élève en
retard travaille quand même. La ligne porte ensuite la date et le compte :
« 12 rendus sur 28 — 16 à relancer ».

TOUT LE TUYAU EXISTAIT, VIDE. La colonne `due_at` est en base depuis le premier
jour ; le serveur la rendait au professeur sous le nom `pourLe`, l'écran de la
classe savait déjà écrire « à rendre … », et le navigateur de l'élève la
recevait. Personne ne la remplissait — et les deux bouts du tuyau lui avaient
donné deux sens contraires : le professeur lisait « à rendre », l'élève en
faisait l'heure d'OUVERTURE. Une colonne qui veut dire deux choses ne veut rien
dire ; elle est maintenant l'échéance, et rien d'autre.

Mesuré des deux côtés (`node tools/devoirALaMaison.mjs`) : Rémy pose la date en
deux clics, la ligne la relit avec le compte des rendus, et l'élève voit « à
rendre pour dimanche soir, 20 h » sur l'écran qu'il a devant lui — sans rien
chercher et sans recharger.

### Deux demandes du 18 novembre au soir

> « Et peut être pour les classes vois tu une autre présentation regarde celle
> actuelle fais moi des maquettes »

> « J'aimerai bien des exercices pour apprendre python. Tu peux utiliser des
> bibliothèques. L'idéal serait de faire des qcm et après que l'élève tape,
> l'aider sur l'indentation. Être hyper hyper hyper progressif »

**CE QUE JE RETIENS DE LA SECONDE, MOT PAR MOT.** « des qcm ET APRÈS que
l'élève tape » : deux temps, dans cet ordre, et le QCM n'est pas une
dégradation du second — c'est la marche d'avant. « L'aider sur l'indentation » :
en Python, l'indentation n'est pas de la mise en forme, c'est de la SYNTAXE,
et c'est le seul langage courant où une erreur d'espace change le sens du
programme sans le casser. « Hyper hyper hyper progressif » est répété trois
fois : ce n'est pas une préférence, c'est la contrainte principale.

**ET « tu peux utiliser des bibliothèques » lève une règle du dépôt**, celle
qui dit « on n'ajoute pas de dépendance sans une raison qu'on peut écrire ».
La raison s'écrit : apprendre Python sans jamais EXÉCUTER de Python, c'est
apprendre une langue morte. Reste à choisir ce qu'on embarque — et à le
mesurer sur une tablette, hors ligne, comme tout le reste.

### Les maquettes de l'écran des classes

Trois planches, sur la VRAIE feuille de style (`css/base.css` chargée telle
quelle : couleurs, Outfit, ombres), et **avec vingt-six élèves**. Le premier
jet en portait six, comme la classe d'essai : les trois dispositions tenaient
alors sur un écran et se valaient toutes les trois, ce qui ne voulait rien
dire. C'est à vingt-six qu'elles se séparent — mesuré au pixel :

| | ce qu'elle change | hauteur |
| --- | --- | --- |
| **A** Le tableau de bord | quatre tuiles d'état en haut, les commandes deviennent des pastilles dont la couleur EST l'état | 1 119 px — on défile |
| **B** Une seule page, trois bandes | plus d'onglets ; les élèves rangés par ce qu'ils DEMANDENT (4 lignes entières, puis 22 pastilles) | **867 px — tout tient** |
| **C** La salle en tuiles | une tuile par élève pour le professeur DEBOUT, commandes dans une barre fixe au pouce | 852 px |

**CE QUE L'ÉCRAN ACTUEL FAIT MAL, mesuré avant de dessiner.** Neuf commandes
(À la maison, Défi, Le plateau, Jeux vifs, Compte à rebours, Calculatrice, Bac
à sable, La liste, Le mot au tableau) sont des liens de MÊME POIDS, et leur
état est écrit en petit à côté : « Bac à sable · ouvert ». Pendant l'heure, la
question n'est pas « où est le bouton » mais « est-ce que c'est ouvert ».

### Ce que Skulpt sait faire, et ce qu'il ne sait pas dire

`node tools/tmp/mesurePython.mjs`, seize programmes dans Chromium :

- **il charge en 105 ms** pour 944 Ko (232 Ko compressés) et exécute chaque
  programme de collège en **2 à 6 ms** — `print`, variables, `if`, `for`,
  `def`, listes et `input()` compris. C'est donc tenable hors ligne, sur une
  tablette, dans le cache du service worker ;
- **le stdlib n'est pas optionnel** : `print` lui-même importe `sys`, et sans
  les 400 Ko du stdlib le tout premier programme d'un élève rend
  « ImportError: No module named sys » ;
- **ET SES MESSAGES D'ERREUR SONT INUTILISABLES POUR UN DÉBUTANT.** Trois
  fautes entièrement différentes rendent la MÊME phrase :

  | ce que l'élève a fait | ce que Skulpt répond |
  | --- | --- |
  | oublié l'indentation après `:` | `bad input on line 2` |
  | indenté une ligne sans raison | `bad input on line 2` |
  | oublié les deux-points | `bad input on line 1` |
  | écrit `if n = 3:` | `bad input on line 2` |
  | mis un accent dans un nom | `bad token T_OP on line 1` |

  En anglais, et sans jamais nommer la faute. Or « l'aider sur l'indentation »
  est TOUTE la demande de Rémy. **La conclusion est donc une décision
  d'architecture :** on écrit notre propre diagnostic, en français, qui passe
  AVANT Skulpt ; Skulpt n'exécute que ce qu'on a déjà jugé lisible.

### Il choisit la maquette C, et il la veut EN RÉGLAGE — 18 novembre au soir

> « Du coup mets la maquette en réglage j'aime bien le C »

**DEUX DEMANDES DANS UNE PHRASE, et la seconde est la plus importante.**

« J'aime bien le C » : les tuiles, une par élève, qu'on lit debout au fond de
la salle. « En réglage » : pas à la place de l'autre — **à côté**, et le choix
doit TENIR. Un interrupteur qu'il faut recliquer à chaque ouverture de classe
n'est pas un réglage, c'est un geste de plus.

**ET LA MOITIÉ EXISTE DÉJÀ.** `vue.formeDuDirect` bascule le direct entre
lignes et tuiles depuis que « Le mur » est devenu une forme de cet écran. Mais
il naît à `'lignes'` à chaque fois : le choix de Rémy ne survit pas à la
fermeture de la classe. C'est exactement ce que `CLEF_ORDRE` fait déjà pour
l'ordre des rangs, à six lignes près.

Reste à rapprocher la tuile de la maquette C : l'anneau de progression à la
place de la jauge plate, le prénom en gros et le nom dessous, le score, et la
barre de pilotage qui descend au pouce quand on est en tuiles.

## Quatre demandes du 19 novembre

### 1. « je ne veux que des fractions en colonnes »

> « pour la trigonométrie dans les réponses utilise des fractions en colonne
> d'ailleurs, je ne veux que des fractions en colonnes. »

**« D'AILLEURS » ÉLARGIT LA RÈGLE À TOUT LE LOGICIEL.** Il part de la
trigonométrie et finit par une phrase générale. Une fraction s'écrit avec un
numérateur AU-DESSUS d'un trait et un dénominateur DESSOUS — c'est ainsi qu'il
l'écrit au tableau, c'est ainsi que ses élèves l'écrivent sur leur copie, et
« CA/BC » n'est pas une fraction : c'est une division tapée à la machine.

### 2. La rédaction de la trigonométrie

> « Je sais que : ABC est un triangle rectangle en A
> Or : sin(B) = CA/BC
> sin(B) = 3/5
> Donc B = arcsin(3/5) = … »

**C'EST LA RÉDACTION DU COLLÈGE, et elle n'est pas décorative :** « Je sais
que / Or / Donc » est ce qu'on exige dans la copie, et c'est là-dessus que
l'élève est noté au brevet. Une correction qui donne le résultat sans la
rédaction apprend à trouver le nombre, pas à l'écrire.

### 3. « Et le produit en croix pour calculer une longueur »

Quand l'inconnue est une LONGUEUR, on ne pose pas « x = 8 × sin(35°) » :
on écrit l'égalité des deux rapports et on passe par le produit en croix.
C'est la même méthode que Thalès, et c'est fait exprès — un élève qui a appris
le produit en croix en quatrième doit le retrouver en troisième.

### 4. Les Petites Ailes : la frontière doit être un TREMPLIN

> « La fin d'un monde doit être un tremplin et pas si abrupt. C'est choquant
> et le monde suivant un peu plus loin. »

**TROIS CHOSES DANS UNE PHRASE.** La fin du monde est aujourd'hui une falaise
qui tombe dans le vide : il veut une RAMPE qui lance. « Pas si abrupt » :
l'arrivée dans le monde suivant est brutale. « Un peu plus loin » : la
distance de vol plané doit grandir — c'est la correction d'APRÈS celle du
17 novembre, qui l'avait déjà rallongée une fois.

### 5. Python : elif, else, while, et de petits programmes

> « pour python, c'est très bien, il faut rajouter elif, else, while, et il
> faudrait que l'élève puisse faire des petits programmes. »

« C'est très bien » porte sur les QCM. Ce qui manque est la SUITE qu'il avait
annoncée le 18 : « et après que l'élève tape ». Trois mots-clefs à ajouter aux
marches de lecture, puis l'éditeur.

### 6. « on met des accents circonflexes sur les angles » — 19 novembre

Un angle s'écrit avec un chapeau : **B̂**, et non « B ». C'est la notation du
collège, celle du tableau et celle de la copie — et c'est aussi ce qui
distingue L'ANGLE du POINT et du CÔTÉ : dans « sin(B) = AB / BC », le premier
B est un angle et les deux autres sont des sommets de segments. Sans chapeau,
les trois lettres se ressemblent, et c'est exactement la confusion que le
chapitre existe pour lever.

**ATTENTION, DEUX LETTRES SUR VINGT-SIX ONT UN CARACTÈRE TOUT FAIT.** Â et Ê
existent en Unicode ; B̂, Ĉ, P̂, R̂ n'existent pas et se composent d'une lettre
suivie du diacritique combinant U+0302. Il faut donc le POSER, et surtout
VÉRIFIER QU'IL S'AFFICHE : une police qui ne compose pas rend le chapeau
décalé d'un demi-caractère, ou pas du tout.

**ET SEULEMENT SUR LES ANGLES.** « rectangle en A » nomme un sommet, « AB »
nomme un côté : ni l'un ni l'autre ne prend de chapeau. Une règle appliquée
trop largement enseignerait le contraire de ce qu'elle veut dire.

### 7. « tu me fais les deux » — 19 novembre au soir

Les deux choses que je lui avais laissées ouvertes :

1. **LE CHAPEAU SUR LA FEUILLE IMPRIMÉE.** Le PDF l'écrivait « ? » ; je l'ai
   effacé sur le papier en disant qu'il faudrait embarquer une police. Il dit
   oui.
2. **L'ÉDITEUR PYTHON** — « il faudrait que l'élève puisse faire des petits
   programmes », la seconde moitié de sa demande du 18 : « des qcm ET APRÈS
   que l'élève tape, l'aider sur l'indentation ».

### 8. « et surtout attention que le script ne permet pas d'intrusion » — 19 novembre au soir

Dit pendant que je bâtissais l'éditeur, et dit au bon moment : c'est **la**
question que pose un logiciel qui exécute le code de ses élèves.

**LA PORTE EXISTAIT.** Le cadre d'exécution était posé sans cloisonnement, donc
sur la même origine que l'application. Mesuré depuis l'intérieur :
**4915 éléments** de la page du professeur lus, et dans le stockage local
`atoutmath-prof`, `atoutmath-porte`, `atoutmath-reglages-site`. Rien
n'avertissait : tout marchait.

**CE QUI A ÉTÉ FAIT.** Le document du bac à sable est cloisonné — origine
opaque, donc ni DOM du parent, ni stockage, ni biscuits, ni navigation —, il
n'écoute que la fenêtre qui l'a posé, il ne peut rien demander au réseau, sa
sortie est plafonnée, et une boucle sans fin est coupée en deux secondes.
`tools/intrusionDuBac.mjs` **pousse chacune de ces portes** à chaque fois qu'on
y touche : c'est une sonde d'attaque, pas une relecture.

**ET LE CLOISONNEMENT NE SE LIT PAS SUR LA BALISE.** La façon évidente
(`sandbox="allow-scripts"`) rendait l'exercice **mort hors ligne** : une
navigation vers une origine opaque n'est pas servie par le service worker. Dans
une salle de collège sans réseau, c'est l'exercice entier qui disparaît. Le
cloisonnement vient donc de l'en-tête de la page, et `tools/pythonHorsLigne.mjs`
garde cette propriété-là.

### 9. « je ne comprends pas ce que tu demandes » — 19 novembre, capture d'écran

Sur sa photo : **« Que va afficher ce programme ? »** au-dessus du champ de
saisie et des deux boutons de décalage de l'éditeur. Il n'y avait rien à taper,
et pas de propositions non plus. **Il avait raison de ne pas comprendre : la
question venait du QCM et l'écran était celui de l'éditeur.**

UN SEUL générateur portait les vingt-et-une marches, et DEUX exercices s'en
servaient avec DEUX activités. Le catalogue limitait bien « à Toi de Taper » à
ses cinq marches d'écriture — mais le **panneau de réglages est bâti par le
générateur**, qui proposait les vingt-et-une. Dès qu'on y touche, l'éditeur
reçoit un QCM. Mesuré dans les deux sens : le pavé à choix recevait aussi, lui,
les marches où il faut écrire un programme.

Corrigé à la racine : **deux générateurs**, `algo.python` (16 marches à choix)
et `algo.python.ecrire` (5 marches où l'on tape). Chacun ne propose que les
siennes, donc la rencontre est devenue impossible plutôt qu'improbable.

### 10. « ça devrait être bon » et « ne numérote pas les lignes » — 19 novembre

Deux remarques dans la même capture, et la première est une **demande**.

**IL AVAIT TAPÉ LA SORTIE AU LIEU DE LA CHOISIR.** Devant « Que va afficher ce
programme ? », il a écrit `5` `4` `3` `2` `1`, une par ligne — et le logiciel a
répondu « faux ». Écrire vaut mieux que reconnaître : au brevet on ne donne pas
quatre sorties au choix, et dérouler une boucle tour par tour dans sa tête n'a
rien à voir avec repérer la bonne ligne dans une liste. **Trois marches neuves**
(groupe F) : deux `print`, une boucle `for`, un `while`. On ne lance rien — ce
que l'élève tape est une réponse, pas un programme.

**ET LES NUMÉROS DE LIGNE SONT TROMPEURS DEVANT UNE RÉPONSE.** Il a raison, et
la frontière est nette : devant un PROGRAMME ils servent — le vérificateur dit
« ligne 2 » et la ligne s'allume ; devant une RÉPONSE qu'on écrit, ils laissent
croire qu'ils en font partie, ou que la sortie est numérotée. Retirés dans ce
cas-là, gardés dans l'autre. *À lui dire si c'est partout qu'il les voulait
retirés.*

### 11. « aussi des fonctions et du dessin » + « des petits jeux simples c'est toujours motivant » — 19 novembre

**LE DESSIN EST LE JEU.** C'est la réponse aux deux phrases à la fois : un
modèle est tracé à côté, et il faut écrire le programme qui le refait. La
correction ne passe par aucune phrase — on voit les deux dessins.

**ET LA LIGNE ROUGE TIENT**, mais je la pose sur la table plutôt que de décider
seul. « Je ne veux pas de construction géométrique avec des outils virtuels.
Rien ne remplace le geste. » Ici l'élève ne trace RIEN à la souris : il écrit
`t.forward(120)` et la machine exécute. Le dessin est le RÉSULTAT d'un
programme, pas un compas virtuel — et c'est la seule façon de voir une boucle
agir.

**HUIT MARCHES.** Groupe G, les fonctions : appeler une fonction déjà écrite —
c'est là qu'on découvre qu'elle ne sert à rien tant qu'on ne l'appelle pas —,
écrire le `return`, écrire une fonction à deux paramètres. Groupe H, le
dessin : un trait, un angle droit, un carré avec une boucle, un polygone
régulier, et enfin **une fonction qui dessine**, appelée deux fois avec deux
côtés différents — le moment où l'on voit à quoi sert d'écrire une fonction.

**CE QUE J'AI MESURÉ AVANT DE PROMETTRE** : la tortue de Python tourne bien
dans le bac à sable cloisonné, hors ligne compris. Et le seuil qui dit « c'est
la même figure » a été lu sur un tableau, pas choisi : les figures justes
rendent 1,000, les fausses au plus 0,821.

### 12. « pour Python, il faut que tu montres un exemple dans l'indice » — 19 novembre

**UN EXEMPLE N'EST PAS LA RÉPONSE**, et c'est toute la difficulté de la
demande. « Le mot qui affiche s'écrit en cinq lettres » n'apprend rien à qui ne
l'a jamais vu écrit ; « Écris : print("Merci") » lui donne sa réponse et le
dispense de comprendre. Entre les deux : **la même tournure, sur d'autres
valeurs**. L'élève reconnaît la forme et doit encore la transposer.

Les seize marches où l'on tape portent donc un exemple en code sous leur
premier indice, et `tests/exemplesPython.test.mjs` garde le milieu : l'exemple
n'est jamais le programme attendu, ni la sortie attendue. **La garde a trouvé
deux collisions à son premier passage** — l'exemple affichait 10 quand la
question attendait 10.

**ET EN ALLANT LES POSER, J'AI TROUVÉ PIRE : l'éditeur n'avait AUCUN bouton
« Un indice ».** Les quatre autres activités de saisie en ont un ; celle-ci
était partie sans. Les indices étaient écrits, rangés dans l'item, et
inatteignables : un élève coincé n'avait que le bouton « Lancer ». Rien ne le
signalait — un exercice sans aide marche très bien, pour qui n'en a pas besoin.

### 13. « ça dit bon... » — 19 novembre, capture

Devant « Ajoute la ligne qui affiche leur SOMME. Le programme doit écrire 14 »,
il écrit `print(14)`. Le logiciel répond que c'est juste.

**IL ME L'AVAIT DÉJÀ DIT, SUR UN AUTRE ÉCRAN** : École du Tableur, « la bonne
réponse est =A1+B1 pas 17 ». Même phrase, même faute — et la règle était même
écrite dans ce dépôt : « on ne dit plus "attendu : 17" sous une question qui
demande une formule ». Je l'ai refaite ici deux mois plus tard.

**LE PRINCIPE DE DÉPART RESTE JUSTE** : on juge sur ce que le programme
AFFICHE, pas sur le texte tapé — sinon `print('Bonjour')` avec des apostrophes
serait refusé, et l'on noterait la façon d'écrire. **Mais il ne suffit pas
quand c'est le calcul qu'on enseigne.** « Affiche leur somme » ne demande pas
un 14 à l'écran : il demande un programme qui marcherait encore si les boîtes
changeaient.

Neuf marches ont donc une **exigence** en plus de leur sortie — et elle est la
plus LARGE qui sépare encore la tricherie du travail : `print(a + b)`,
`print(b + a)`, `s = a + b` puis `print(s)` passent tous les trois. Une
exigence plus étroite se remettrait à noter l'écriture.

**ET LE BANDEAU « TON PROGRAMME DOIT AFFICHER : 14 » A DISPARU** de ces
marches-là. Il se tenait juste au-dessus du champ où il a tapé 14.

### 14. « la partie rédaction » et « des fantômes curieux » — 20 novembre

**LA RÉDACTION Y ÉTAIT, ET IL NE POUVAIT PAS LA VOIR.** Elle vivait dans
`explanation` : après DEUX erreurs sur la même question, ou derrière deux
appuis de « Montre-moi ». Un élève qui répond juste ne la rencontrait jamais —
or c'est précisément à celui qui trouve qu'il faut montrer comment on l'écrit,
puisqu'au brevet la rédaction vaut des points à part du résultat.

Elle s'ouvre maintenant **après chaque réponse, même juste**, sous le titre
« La rédaction » : les trois temps en gras sur leur propre ligne, et les
fractions empilées. Le champ `meta.redactionHtml` est générique : Thalès et
Pythagore se rédigent pareil et n'auront rien à ajouter.

**LES FANTÔMES DE LA MÉDIANE AVAIENT TROIS CAUSES.** (1) Quand le doigt entrait
dans la moitié GAUCHE du voisin, on « ré-insérait » le jeton là où il était
déjà : le DOM ne bougeait pas, mais le décalage était remis à zéro et le jeton
sautait en arrière sous un doigt parti 88 px plus loin. (2) Le jeton tenu
portait `z-index` sans `position` : inopérant, il passait SOUS ses voisins.
(3) Son fond était translucide et l'on lisait le voisin au travers.

**ET LA TROISIÈME NE SE VOYAIT QU'À LA SOURIS** : c'est la règle de survol qui
gagnait — `.md-jeton:hover` est plus spécifique que `.md-jeton--tenu`. Au doigt,
le survol n'existe pas. Le défaut était donc chez Rémy et sur aucune tablette
d'élève.

### 15. « ça a un plus bel habillage » et « ça peut aller super haut » — 20 novembre

Quatre captures de Tiny Wings, et une phrase qui répond aux deux questions que
je lui avais posées : « en fait ça a un plus bel habillage et à la fin d'un
monde, ça descend fort et on saute et ça peut aller super haut comme si le
poussin était super lourd ».

**L'HABILLAGE, C'EST TROIS CHOSES ET PAS UNE DE PLUS.** En regardant ses
images à côté des nôtres : rien n'était laid chez nous, tout était PLAT. Le
relief était un aplat d'une seule couleur, avec un trait clair sur la crête.
Chez Tiny Wings, la pente est rayée de larges **bandes diagonales**, la
silhouette porte un **liseré** qui la découpe sur le ciel, et les crêtes sont
ponctuées de **buissons** ronds. Les trois sont maintenant là, plus un
troisième plan de parallaxe et une lueur dans le ciel. Coût mesuré : 0,77 ms
par image, pour un budget de 16,7.

**LES COULEURS NE SONT PAS ÉCRITES, ELLES SE CALCULENT** — treize mondes font
trente-neuf couleurs à choisir, et la garde « chaque monde se détache de son
propre ciel » existe parce que trois mondes neufs étaient invisibles. Chaque
bande part donc du sol vers l'ombre ou vers la lumière, du côté où il reste de
la place, et l'on rabote tant qu'elle n'est pas à 1,8 de contraste de son
ciel. Deux réglages ont été pris à l'envers avant celui-là, et chacun a été
mesuré sur les treize mondes.

**« SUPER LOURD » N'EST PAS UNE PESANTEUR.** Alourdir l'oiseau le ferait tomber
plus vite ET retomber plus vite : on gagnerait d'un côté ce qu'on perdrait de
l'autre. Ce qui donne la sensation de poids est le CREUX qu'on dévale avant de
sauter. La plongée du tremplin passe donc de 260 à 420 pixels, et le tremplin
de 980 à 1 300 de long pour que ni la plongée ni la rampe ne redeviennent le
mur qu'il avait refusé le 19 novembre.

**ET LE SAUT SE MÉRITE.** La hauteur vient d'un coup d'ailes de frontière —
760 au lieu de 200 — mais il s'achète dans la plongée : en dessous de l'élan
qu'elle donne, il ne vaut pas plus que celui d'une crête ordinaire. Sans cela,
celui qui ne touche à rien le recevait en entier, et une garde l'a dit tout de
suite : « on tient 111 s sans rien faire », pour 90 autorisées. C'est la
troisième fois que ce fichier paie la même faute.

**MESURÉ, SUR LA MÊME SONDE, PAR `git stash`** : l'apex du bon joueur passe de
236 à 369 pixels au-dessus de la lèvre, et de 342 à 587 au mieux. Celui qui ne
fait rien reste à 11. Les treize vitesses de nuit ont été réaccordées sur les
nouvelles allures : ce n'est pas la vitesse de la nuit qui mesure la
difficulté, c'est son rapport à ce que le bon joueur atteint.

### 16. « je préfère ce tiny wings » — 22 novembre

Rémy m'envoie un jeu complet, écrit ailleurs, en un seul fichier de 138 ko, et
quand je lui demande jusqu'où le reprendre : « Tu refais tout le jeu à partir
de ce que j'ai donné. Avant la fin d'un monde je veux juste une plus longue
descente et un tremplin qui permet de faire un super long saut. Ne mets pas le
son. »

**J'AVAIS MAL LU SES CAPTURES DU 20 NOVEMBRE.** J'y avais vu des bandes qui
traversent la colline en diagonale, et j'en avais posé. Elles ne la traversent
pas : elles la SUIVENT. Chaque strate est une copie de la silhouette décalée
vers le bas, du jaune pâle sous l'herbe au brun en profondeur. Son fichier le
montrait en dix lignes.

**CE QUI EST REPRIS** : le relief échantillonné, fait de points de contrôle et
de cinq profils de collines ; les îles séparées par la mer ; les strates, le
gazon épais, le soleil qui traverse le ciel, les montagnes, la mer en trois
couches, les arbres, les fleurs, les panneaux de distance ; la catapulte de fin
d'île et le ricochet sur l'eau ; le jour qui passe au lieu d'une nuit qui court.

**CE QUI NE L'EST PAS, ET POURQUOI** : le son (il l'a écrit) ; les polices de
Google (la politique de sécurité du site les refuse, et une tablette hors ligne
afficherait une police de secours) ; et les quarante `Math.random()`, remplacés
par la graine — un paysage qu'on ne peut pas refaire ne se mesure pas.

**SA DEMANDE, MESURÉE** (`node tools/sautDesAiles.mjs`) : la descente de fin
d'île passe de 1 160 à 1 900 pixels ; le saut porte à 2 840 pixels en moyenne
pour qui a plongé, et retombe à sec 23 fois sur 23. Celui qui se laisse rouler
part quand même — personne ne rate le plus beau moment du jeu — mais ne porte
qu'à 2 210 et finit trois fois sur quatre dans l'eau. La mer fait 2 130.

**ET LA RÈGLE QUI COMPTE TIENT TOUJOURS** (`node tools/equilibreDesAiles.mjs`) :
le bon geste tient 153 secondes et neuf îles ; ne rien faire, 61 secondes ;
appuyer sans arrêt, 68. « Je ne peux pas perdre même si je ne fais rien » était
revenu par une porte neuve — la catapulte a une vitesse plancher, et à 1 420 le
joueur immobile franchissait toutes les mers à sec et tenait 140 secondes. À
1 150, son saut tombe à l'eau.

### 17. « les bonus devraient être dans la courbure » — 23 novembre

Capture à l'appui, sur les crêtes : « génial mais les bonus devraient être dans
la courbure, c'est beaucoup mieux, ce serait cool que entre les mondes le vol
plané soit encore plus long ».

**SUR SA CAPTURE, LES GRAINES FONT UNE ARCHE AU-DESSUS DU CREUX** — un arc
tourné vers le haut, posé à 80 à 145 pixels du sol, c'est-à-dire l'inverse de
la courbe que l'oiseau suit. On ne les enfile qu'en sautant, et pas en glissant
dans le creux, qui est justement le geste qu'elles devaient apprendre.

### 18. « voilà un jeu canon » — MultiKart 3D, 23 novembre

Rémy colle un jeu complet, en un fichier : une course en fausse 3D où chaque
portique porte trois résultats, et où il faut placer son kart sur la voie du
bon. « voilà un jeu canon, tu me l'améliores, le rends encore plus beau, plus
cohérent, ne mets pas le son ».

Trois mots à tenir : PLUS BEAU, PLUS COHÉRENT, PAS DE SON.

Et, pendant que je lisais le socle : « il faut que tout passe dans la fenêtre
et que ce soit compatible téléphone portable ». Son fichier est en
`position: fixed` sur toute la page, avec une rangée de boutons en bas et un
bandeau de 650 px : rien de cela ne tient dans le cadre d'un exercice, ni dans
390 px de large.

Et, pendant que je photographiais la première version : « et améliore les karts
qui ne ressemblent pas a grand chose ». Il a raison, et c'est le dessin que
j'avais repris du fichier courbe pour courbe en l'appelant « ce qu'il avait de
plus beau » : une coque en haricot, quatre rectangles noirs pour les roues, une
boule pour le casque. Vu de dos à 200 pixels de large, cela se lit ; à 70, sur
un téléphone, c'est une tache rouge.

Puis, la première version livrable sous les yeux, deux messages de suite :

> « améliore le décor aussi mais vraiment super bien le décor, tu peux mettre
> plusieurs circuits et plusieurs ambiances et rajouter des bonus »

> « et configurer pour ne pas avoir que des tables de pythagore (addition, x10,
> x100, etc et on a le résultat ezt il faut trouver le calcul) et aussi pas
> forcément que 3 passages, ca peut être 2, puis 3 puis 4 »

CINQ DEMANDES, À TENIR UNE PAR UNE :

1. LE DÉCOR, « vraiment super bien » — pas trois palettes sur les mêmes
   collines : des lieux qu'on reconnaît.
2. PLUSIEURS CIRCUITS, PLUSIEURS AMBIANCES.
3. DES BONUS EN PLUS — et aucun qui donne la réponse à la place de l'élève.
4. D'AUTRES CALCULS que les tables : additions, × 10, × 100, « etc. » — et LE
   SENS INVERSE : on donne le résultat, il faut trouver le calcul.
5. PAS TOUJOURS TROIS VOIES : deux, puis trois, puis quatre.

**CE QUI EN EST SORTI (v1244)** : huit circuits qui sont huit lieux — chacun a
son lointain, ses quatre objets de bord de piste, ses deux repères et sa
météo — ; dix bonus dont deux pour réfléchir, le sablier et l'indice, et aucun
qui donne la réponse ; six familles de calcul dans les deux sens ; deux, trois
ou quatre voies, « progressif » par défaut. Mesuré : tout juste, premier 59
fois sur 60 ; suivre le kart de devant, 39 % de réussite sur les voies
progressives (qui commencent à deux), 27 % à quatre voies — le hasard.

Le lendemain, 24 novembre, en jouant la v1244 : « au début, tu fais une sorte de
tremplin et à la fin aussi, je ne vois pas l'interet pour le kart. »

**CE QUE C'ÉTAIT** : pas un tremplin voulu — deux MURS. La formule reçue met le
relief en marche au quinzième segment et le coupe dix segments avant la ligne,
d'un seul coup. Mesuré : une marche de 564 au troisième segment après la
grille, une chute de 1 023 avant l'arrivée (la hauteur de la caméra), quand le
reste de la piste ne dépasse jamais 39 par segment. Mon épreuve « la piste ne
se casse pas » vérifiait que les segments se raccordent, pas qu'ils ne font
pas un mur. **v1245** : bosses et virages s'installent sur 90 segments et
s'effacent de même ; plus forte marche de toute la piste, 38,7.

### 19. « pendant un jeu ce type de popup ne doit pas apparaître » — 24 novembre

Capture à l'appui, sur un téléphone, en pleine course de MultiKart : la fenêtre
« Badge débloqué ! — Fidèle, Argent — Travailler 10 jours différents. — Super ! »
posée au milieu de l'écran, la piste floutée derrière, le calcul « 4 × 9 = ? »
caché. « Je pense que pendant un jeu ce type de popup ne doit pas apparaître. »

Dans un jeu qui avance tout seul, une fenêtre qui attend un clic fait passer
un portique sans que l'élève l'ait vu : c'est une question ratée par le
logiciel, pas par lui.

**CE QUE C'ÉTAIT, ET CE QUI EST FAIT (v1246)** : les badges sont accordés à
chaque réponse — « dix jours différents » se décroche au premier portique du
dixième jour —, et la carte s'ouvrait 320 ms plus tard, où qu'on en soit. Elle
attend maintenant que l'étape soit finie, pour TOUT exercice (un chronomètre de
questions court aussi pendant qu'une fenêtre attend). Ce faisant, elle s'est
ouverte SOUS l'écran de fin d'étape : `etageLibre` ne voyait pas la couche de
jeu, rangée dans `#app-container`. Corrigé aussi — c'est le même défaut qui
rangeait n'importe quelle fenêtre sous un exercice.

**RÉMY A TRANCHÉ**, à la question « tous les exercices, ou les jeux seulement ? » :
« Oui autant attendre la fin d'une étape. » La règle vaut pour tout exercice.

### 20. « C'est ça que tu m'intègres » — 24 novembre

Un jeu complet collé dans un fichier : **Astro-Simplif**. Des astéroïdes
portent une fraction et descendent vers un vaisseau ; ses canons tirent des
diviseurs (÷ 2, ÷ 3, ÷ 5, ÷ 7, ÷ 10, ÷ 11, ÷ 13) qui divisent le numérateur ET
le dénominateur ; une fraction devenue irréductible explose. Trois grades,
quatre capsules, un astéroïde géant toutes les cinq fractions, un mémo des
critères de divisibilité, un bilan qui relit les chaînes de simplification.

Ce qu'il avait demandé pour MultiKart vaut ici, et pour la même raison : pas de
son, tout dans la fenêtre, jouable au téléphone.

**CE QUE LE JEU REÇU LAISSAIT PASSER, MESURÉ EN LE JOUANT SANS ÉCRAN** :

- un robot qui appuie sur TOUS les canons à la suite, sans rien calculer,
  simplifiait 100 % des fractions dans les trois grades : un tir faux ne
  coûtait que le combo ;
- le rayon « PGCD » simplifiait la fraction à la place de l'élève, et elle
  comptait comme réussie ;
- la vitesse était en pixels par seconde : un quart de temps en moins pour
  calculer sur un téléphone que sur un ordinateur ;
- la partie s'arrêtait au quatrième impact, sans rapport avec le nombre de
  questions de l'étape.

**CE QUI EST FAIT (v1248)** — « Astro-Simplif », dans les fractions, juste
après le Samouraï :

- un tir faux rebondit, fait faire un BOND à l'astéroïde, et fait
  SURCHAUFFER les canons une seconde et demie ; une fraction qui a fait
  rebondir plus d'un tir explose, mais compte « à revoir ». Mesuré sur 40
  missions par grade : qui calcule simplifie 100 % des fractions, qui se
  trompe une fois sur quatre 92 à 96 %, qui mitraille 4 à 34 % ;
- le message d'un tir faux nomme celui des deux nombres qui bloque : « 18 se
  divise par 2, mais 25 est impair » ; pour 7, 11 et 13, il dit le reste ;
- la capsule PGCD écrit le PGCD sur l'astéroïde au lieu de simplifier ; le
  bouclier « +1 » devient un rempart qui repousse le prochain impact ;
- une fraction = une question, autant que l'étape en annonce ; le grade
  (cadet, pilote, commandant) et l'allure se règlent avec l'exercice ;
- le temps de chute se compte en secondes (24 s chez les cadets) ;
- pas de son, tout dans le cadre de l'exercice ; la correction s'écrit en bas,
  sur le vaisseau — en haut, mesuré en paysage, elle cachait la fraction
  visée ; « Continuer » reste collé au bas du rapport de mission.

Joué au doigt jusqu'au bout (`node tools/sondeAstro.mjs`) à 390 × 844,
360 × 640, 844 × 390 et 1280 × 800 : tout dans la fenêtre, chaque toucher vise
l'astéroïde touché, l'étape se clôt.

### 21. « Stase est un mot compliqué » — 24 novembre

Sur Astro-Simplif, à peine intégré : « Stase est un mot compliqué. Ce serait
bien d'avoir un mode auto (comme maintenant) où ça vise, mais aussi là où le
vaisseau tire droit, et on pourrait alors avoir plusieurs fractions. »

Deux demandes : un mot qu'un élève de sixième comprend sans qu'on le lui
explique ; et un second régime de visée, où c'est la position du vaisseau qui
choisit la fraction — ce qui permet d'en mettre davantage à l'écran, puisque
le choix de la cible redevient un geste de l'élève.

**CE QUI EST FAIT (v1249)** :

- « Stase » devient **Ralenti**, et la phrase dit ce qu'il fait : « les
  astéroïdes descendent deux fois moins vite pendant 6 secondes » (le
  ralentissement passe de 0,45 à 0,5 pour que la phrase soit vraie) ;
- un réglage **Visée** : *Automatique* (comme avant) ou *Tir droit*. En tir
  droit, le canon touche la plus basse des fractions au-dessus du vaisseau ;
  toucher une fraction envoie le vaisseau dessous, glisser le doigt le
  déplace ; une ligne pointillée monte du canon et dit où partira le tir. Il
  en tombe deux de plus à la fois (4 chez les cadets, 5 au-delà), plus
  serrées. Une fraction en cache une autre : elle la protège.

Mesuré sur 40 missions par grade et par visée : qui calcule 100 % dans les
deux visées ; qui se trompe une fois sur quatre 90 à 96 % ; qui mitraille
6 à 34 %. Joué au doigt en tir droit à 390 × 844 et 1280 × 800 : l'étape se
clôt, chaque toucher envoie le vaisseau sous la bonne fraction.

### 22. « c'est un peu absurde les commandes » — 24 novembre

Capture de la rangée de canons d'Astro-Simplif, « ÷ 2 — touche 1, ÷ 3 —
touche 2, ÷ 5 — touche 3… » : « c'est un peu absurde les commandes, taper 1
pour diviser par 2, 2 pour diviser par 3 ». La touche était le RANG du canon,
repris du jeu reçu. Elle doit être le DIVISEUR : on tape le nombre par lequel
on divise, comme on l'écrirait.

**CE QUI EST FAIT (v1250)** : on tape le diviseur — 2 pour ÷ 2, 5 pour ÷ 5,
1 puis 0 pour ÷ 10 (1 puis 1, 1 puis 3 chez les commandants). « 1 » seul
attend la suite : les canons qui peuvent la recevoir s'allument, et sans
suite au bout de 0,9 s on oublie. Les boutons ne portent plus que « ÷ 2 ».
Vérifié au clavier dans le navigateur : 6 tirs sur 6 sur le bon canon.

### 23. « on met d'abord 134 sous forme scientifique en laissant le 10^5 » — 26 novembre

« J'aimerais bien un exercice dans les puissances du genre : on a 134 × 10^5,
on met d'abord 134 sous forme scientifique en laissant le 10^5, puis après on
applique la règle des puissances pour avoir à la fin 1,34 × 10^7. »

Deux temps, et l'ordre compte : 134 × 10^5 = 1,34 × 10^2 × 10^5 = 1,34 × 10^7.
L'élève qui saute le premier temps écrit 1,34 × 10^5 — il a déplacé la
virgule sans compter ce que ça coûte.

Puis, pendant que je regardais la fiche : « attention pour l'impression pour
les exposants, à bien les mettre, et juste quelques pointillés en exposant ».
Sur la feuille, l'exposant à trouver se marque par quelques pointillés EN
EXPOSANT — pas par un trou sur la ligne, qui se lit « × 10 ____ » comme un
produit —, et les exposants donnés doivent coller à leur 10.

**CE QUI EST FAIT (v1251)** — « Écriture Scientifique en Deux Temps », dans les
puissances, juste après « Multiplier par une Puissance de 10 » :

- l'élève ÉCRIT les deux lignes : `= [1,34] × 10^[2] × 10⁵` puis
  `= 1,34 × 10^[7]` ; le 10⁵ est écrit, pas à remplir (« en laissant le
  10⁵ »), et la mantisse se recopie toute seule dans la dernière ligne ;
- cinq marches : un entier devant (l'exemple de Rémy), un décimal, un nombre
  plus petit que 1, un exposant négatif, les deux à la fois ;
- la ligne fautive s'encadre et la phrase dit pourquoi — « tu as gardé 10⁵ »,
  « un produit de puissances AJOUTE les exposants », « 0,045 est plus PETIT
  que 1 : l'exposant est négatif » ; après « J'ai compris », la ligne juste
  reste écrite ;
- sur la feuille, l'exposant à trouver est en pointillés EN HAUT du 10.

**ET LES EXPOSANTS DÉCALÉS, PARTOUT** : jsPDF comptait l'espace insécable
2,24 mm quand le lecteur la dessine 1,19 — chaque séparateur de milliers ou
bord de trou repoussait l'exposant suivant d'un millimètre, sur toutes les
fiches. Et la mise en page mesurait « ⁻ » avec le glyphe de l'écran, plus
étroit que ce que dessine le PDF. Les deux sont corrigés pour toutes les
fiches ; à l'écran de l'exercice, une ligne en flex faisait tomber les <sup>.

Joué au doigt (`node tools/sondeDeuxTemps.mjs`) à 390 × 844 et 1280 × 800 ;
fiche regardée (`ficheEnPdf`) après chaque retouche.

### 24. « je change le nombre de questions et dans le parcours ça revient à 15 » — 26 novembre

Deux captures : le panneau de réglages d'« Écriture Scientifique en Deux
Temps » réglé à 9 questions (« 7 bonnes réponses exigées sur 9 »), puis la
ligne du parcours qui affiche « ✔ 7/15 ». « Je change le nombre de questions
et dans le parcours ça revient à 15 alors que j'avais mis 9, ça le fait pour
plein d'exercices. » Le seuil a suivi (7), le nombre de questions non.

Puis : « et aussi dans le tri, le récent n'est pas forcément le plus récent ».

**CE QUI EST FAIT (v1252)** :

- **« Récent » voulait dire « ouvert »** — MESURÉ (`node tools/triRecent.mjs`) :
  « Tri A » puis « Tri B » enregistrés, B en tête ; ouvrir A SANS RIEN Y
  TOUCHER le remontait devant. L'enregistrement automatique part à chaque
  redessin du constructeur, ouverture comprise, et remettait la date à
  l'heure. Il ne réécrit plus un parcours inchangé (`memeContenu`) ; une vraie
  modification remonte toujours en tête. Les dates déjà déplacées par des
  ouvertures ne se retrouvent pas : on ne sait plus quand ces parcours ont
  vraiment été modifiés.
- **La part qui dérivait** — trouvé en cherchant le « 15 » : six appuis sur
  « − » menaient 11 sur 15 à 9 sur 9 (« il faut tout réussir »), parce que
  chaque cran relisait la part sur le cran d'avant, arrondi vers le haut.
  Taper 9 donnait 7 sur 9. Les deux gestes donnent maintenant 7 sur 9.
- **Le « 15 » lui-même n'est PAS reproduit.** Essayé au navigateur, sur
  l'exercice de sa capture : saisie au clavier, « − », glissé, molette,
  fermeture par la croix, Échap ou un clic à côté, deux étapes à la suite,
  onglet « Aperçu », enregistrement puis rechargement et réouverture — douze
  gestes, tous enregistrés à 9. Le panneau enregistre désormais aussi à chaque
  modification du champ (`input`), ce qui ferme la seule porte trouvée
  ouverte ; la question est posée à Rémy (navigateur, geste exact).

Réponses de Rémy : « 1. Chrome, 2. avec plus et moins, 3. quand je ferme la
fenêtre. Mais ça se trouve c'est un problème de réseau. »

**TROUVÉ ET CORRIGÉ (v1253)** — ce n'était pas le réseau. Le « 15 » venait
d'une AUTRE fenêtre : celle qui s'ouvre quand on lance un exercice depuis le
catalogue (« avant de jouer »). En se fermant, elle se cache sans se vider, et
son champ « nombre de questions » porte le même nom que celui du panneau
d'étape. Le panneau relisait le nombre « dans toute la page », tombait sur le
champ caché — resté à la valeur de ce lancement — et l'enregistrait à la place
du 9 affiché. L'exigence (7), qui n'existe que dans le panneau, tombait juste :
d'où « ✔ 7/15 ». Mes douze essais partaient d'une page neuve, sans rien lancer
avant ; c'est pour cela qu'ils passaient.

MESURÉ (`node tools/nombreQuiRevient.mjs`, Chrome, six clics sur « − », la
croix) : « 15 questions, 7 exigées » avant, « 9 questions, 7 exigées » après.
Le panneau ne lit plus que ses propres champs ; une épreuve le garde, vue
tomber avec l'ancien code. Les étapes déjà enregistrées à 15 ne se corrigent
pas seules : il faut remettre 9 une fois.

### 25. « il n'y a pas d'aide pour l'écriture scientifique en deux étapes » — 27 novembre

Rémy, mot à mot : « il n'y a pas grand chose sur les solides de manière
générale. et il n'y a pas d'aide pour l'écriture scientique en deux étapes. Et
aussi quand je change un parcours qui est en direct pour les élèves, ca change
qqch pour eux ? » Puis, pendant que je cherchais : « peux tu mettre un option
contraste fort pour les élèves et pour moi aussi, sur certains ordis c'est
pale, d'ailleurs il faudrait un petite rouge d'option qui permette les couleurs
et le contraste (avec slide) on peut en parler d'abords ».

**L'aide absente (v1254)** — les trois indices par question existaient ;
l'écran appelait `hintBar(item)` au lieu de `hintBar(session)`. Une question n'a
pas de `hintsAvailable` : la barre rendait du vide, sans erreur. MESURÉ au
navigateur : zéro bouton « Un indice » sur QUATRE écrans écrits pareil — les
deux temps, « Par combien ? », le produit de fractions posé, la mosaïque des
transformations —, un bouton et le bon indice après. « Montre-moi » lit
désormais la chaîne (`reponseLisible`) et non « 1,34|2|7 ». Une épreuve passe
sur tous les écrans d'activité (`tests/aideBranchee.test.mjs`), vue tomber.

**Le parcours en direct** — réponse lue dans `majDeSeance` et remesurée
(`node tools/seanceQuiChange.mjs`) : ce que l'élève a fait reste à sa place ;
tout ce qui suit sa dernière étape faite suit la retouche, à sa synchronisation
suivante ; une séance close ne bouge plus. La sonde criait en rouge le
contraire depuis 98bc71a : son verdict datait de l'ancienne règle, il est remis
d'accord.

**Les solides et le contraste** — en discussion, rien de construit.

Réponses de Rémy sur la roue d'affichage : « 1. élève et prof, 2. je ne
comprends pas. 3, tu me maquettes et aussi dans le direct, il faudrait pouvoir
autoriser le mode libre (ils choisissent) comme cela en fin d'heure, je peux
laisser à tout le monde le choix ». Maquette faite (trois planches : la roue à
essayer, ce que le contraste touche, le direct). Rien de construit : on attend
ses réponses sur les figures et sur le sens de « mode libre ».

### 26. « pour les figures en option » — la roue d'affichage, 27 novembre

Rémy, devant la maquette : « 1. pour les figures en option. 2. quand on est en
direct, les élèves font leur exercice et j'aimerais par exemple 10 minutes
avant la fin ouvrir tous les exercices. 3. cube, pavé droit, cylindre, prisme
droit, pyramide, cône, sphère, boule ».

**La roue (v1255)** — une roue ⚙ dans la barre du haut, pour l'élève et pour le
professeur, réglée par appareil : un curseur « Contraste » de Normal à Fort, les
cinq couleurs en pastilles, « Foncer aussi les figures » en option, « Texte plus
aéré ». Elle remplace les deux entrées du menu « … ». MESURÉ avant : la bordure
d'une carte ou d'un champ fait 1,23 sur son panneau (il en faut 3) ; le gris du
texte passait déjà (5,74). À fond : de 7,11 à 9,85 selon le thème. La sonde
(`node tools/sondeAffichage.mjs`) a trouvé trois défauts avant toi : la page
rechargée naissait pâle (empreinte de sécurité à refaire), toucher une couleur
refermait la roue, et pendant un exercice l'en-tête du jeu recouvre la barre —
une seconde roue est donc dans l'en-tête de l'exercice.

Pas de curseur « taille du texte », contrairement à la maquette : le zoom du
navigateur (Ctrl +) le fait déjà, et un zoom maison dérègle les jeux à canevas.

### 27. « tous les élèves ont eu le chiffre 5 » — le plateau et le défi en classe, 27 novembre

Rémy, mot à mot : « Le jeu de plateau ne fonctionne pas. Tous les élèves ont eu
le chiffre 5 et je pense que le réseau n'a pas supporté, ce n'est pas du tout
fluide. Pour le défi de la classe, si on clique deux fois sur la bonne réponse
on a deux points. » Puis : « et aussi quand on est en direct, comment faire
pour que l'élève n'aille pas sur son profil ou le bac à sable ou autre ».

**Le défi (v1256)** — `repondre` n'avait pas de verrou ; la question suivante
n'arrive que 260 ms après. MESURÉ (`node tools/defiDoubleClic.mjs`, un vrai
double clic) : 0 → 2 → 4 → 6 avant, 0 → 1 → 2 → 3 après.

**Le plateau (v1256)** — DEUX causes, aucune n'était le réseau.
- Le 5 : toutes les ardoises reçoivent la même graine (il le faut, elle dessine
  le même plateau), et les tirages de chacun en partaient aussi. Trente élèves
  portaient le même nombre et posaient les mêmes questions. Les tirages
  ajoutent maintenant l'identifiant de l'élève (`cleDesTirages`).
- La saccade : les autres ronds arrivent une fois par seconde et étaient posés
  d'un coup. Ils glissent maintenant d'un battement à l'autre
  (`positionGlissee`) ; la règle lit toujours la position du serveur.
- MESURÉ que ce n'était pas le serveur (`node tools/chargeDuPlateau.mjs`) :
  trente élèves à un battement par seconde, 600 battements en 20 s, aucun
  perdu, 4 ms de médiane, 16 ms au pire — sur le serveur d'essai qui ne sert
  qu'une requête à la fois.
- `node tools/plateauEnClasse.mjs` le garde : avec l'ancien écran, « 2 et 2 »
  sur les ardoises et 3 places en 38 relevés ; avec le nouveau, des nombres
  différents et 15 places.

**Le profil et le bac pendant le direct** — tout existe déjà, réponse donnée à
Rémy : « Écran de séance chez les élèves » (plein écran, profil fermé jusqu'à
la première étape finie), le bac à sable « Fermer », « Fermer le catalogue ».

**Tout ouvrir en fin d'heure (v1257)** — demande 2 de la section 26. Dans « Le
direct », à côté de « Fermer le catalogue » : « 🔓 Tout ouvrir » et une durée
(5 à 30 minutes, 10 par défaut). Tant que c'est ouvert, le catalogue entier
s'ouvre à CETTE classe, même quand le site n'est pas en libre accès, et la
séance imposée cesse de retenir l'élève (plus de plein écran forcé, profil
rendu) — elle reste là pour qui veut la finir. L'élève reçoit un mot. Le bouton
dit « Refermer les exercices (ouverts jusqu'à 11 h 52) », et tout se referme
seul à l'heure, même sur une tablette sans réseau ou à l'horloge fausse.
MESURÉ dans deux navigateurs (`node tools/toutOuvrir.mjs`) : avant, séance
imposée qui retient et catalogue caché ; après le battement, catalogue visible
et séance relâchée ; refermé, catalogue caché de nouveau.

**Le Nom des Solides (v1258)** — demande 3 de la section 26 : « cube, pavé droit,
cylindre, prisme droit, pyramide, cône, sphère, boule ». On comptait, on pliait,
on calculait ; on ne NOMMAIT nulle part. Quatre marches (`geo-solides-nommer`,
code SV) : un dessin en perspective cavalière (les polyèdres du moteur de
« Compter sur un solide », les ronds de celui des volumes, sans cotes), des
objets du quotidien, des propriétés, puis sphère ou boule mises en regard du
cercle et du disque. Trois défauts trouvés avant Rémy :
- des leurres VRAIS — un cube est un pavé droit, un pavé droit est un prisme
  droit : « pavé droit » ne peut pas être une mauvaise réponse pour un cube ;
- la marche « sphère ou boule » marquait juste la première proposition (la
  sphère) même quand on décrivait une boule — vu par l'épreuve ;
- sur la feuille (regardée par `ficheEnPdf`), cinq « Quel est ce solide ? » sans
  dessin, et des doublons : sur papier, le dessin devient un objet, et chaque
  question porte une clef qui l'empêche de revenir (`meta.clef`, que l'écran
  reconnaît désormais pour tous les exercices).

### 28. « il faut leur montrer visuellement » — l'arrondi, 28 novembre

Rémy : « A-t-on fait les valeurs approchées par excès, par défaut, les valeurs
arrondies (au dixième et on regarde le chiffre des centièmes), les
encadrements ? » — oui : `num-arrondi` et `num-encadrement`. Deux écarts relevés
avec sa façon de dire : la correction ne NOMME pas le chiffre qu'on regarde
(« le chiffre qui suit le rang ») ; et « 3,078 par défaut au dixième » s'écrit
3 au lieu de 3,0. Sa réponse : « oui corrige et j'ai des élèves qui galèrent un
peu, il faut leur montrer visuellement ».

**CE QUI EST FAIT (v1259)** :
- **Le chiffre qu'on regarde est nommé** : « Au dixième, on regarde le chiffre
  des centièmes : c'est 5. Il est 5 ou plus : on monte, donc 87,6. » Pour « par
  défaut » et « par excès », on ne le nomme pas : il ne décide de rien.
- **« 3,0 » et non « 3 »** dans tout ce qu'on lit (correction, loupe,
  « Montre-moi »). À la saisie, 3 et 3,0 restent acceptés.
- **Montré** (`core/arrondiDessin.js`) : un dessin par indice — le nombre en
  cases (gardé en bleu, le chiffre qui décide entouré d'orange et nommé, le
  reste gris), puis la loupe entre les deux voisins, puis son milieu et la
  moitié teintée — et le dessin complet, flèche vers la réponse, dans la carte
  « Ce n'est pas ça » quand les essais sont épuisés. Le dessin d'un indice reste
  sous l'énoncé une fois la carte fermée. Les encadrements (entre deux entiers,
  deux dixièmes) ont la même loupe : des « ? » à l'indice, les voisins à la
  correction.
- Regardé sur une planche de cas durs (unité, 3,078, 9,97 par excès,
  millième) : le cercle orange contredisait le texte pour « par défaut », la
  flèche barrait le nombre, et le trait de coupe faisait de la virgule un
  point-virgule à l'unité — corrigés avant de livrer. Au navigateur
  (`node tools/sondeArrondiMontre.mjs`) : indice dessiné, dessin qui reste,
  correction dessinée avec sa flèche.

### 29. « On n'a fait aucun exercice sur les parallèles et perpendiculaires » — 28 novembre

Rémy, mot à mot : « Je ne veux pas de tracé. Rien ne remplace l'usage des outils
mais par contre, je veux bien qu'on apprenne à écrire les notations à dire, la
droite en rouge est la perpendiculaire à (d) passant par A. Idem pour les
parallèles. Que l'on utilise le vocabulaire parallèles, perpendiculaires,
sécantes. Tu penses à d'autres choses, ne code rien. » Proposition faite (cinq
marches, et des idées autour) ; sa réponse : « Oui pour les 5, médiatrice
aussi. Oui pour LA plutôt que une, j'adore le plan, bonne idée ».

DÉCIDÉ EN CONSTRUISANT : deux exercices et non un, parce que composer la phrase
mot à mot est un autre écran que choisir une réponse, et qu'un exercice n'a
qu'un écran. « Parallèles, Perpendiculaires, Sécantes » (le mot juste, lire le
codage, les notations et « LA perpendiculaire », raisonner, le plan du
quartier) ; « La Droite Rouge » (la phrase en trois morceaux, la médiatrice
comprise). La règle commune, dite partout : PERPENDICULAIRES seulement si un
petit carré le code ; PARALLÈLES se lit sur le quadrillage ou dans l'énoncé.

CE QUI A ÉTÉ REGARDÉ, ET CE QUI A CHANGÉ À CAUSE DE CELA :

- Sur la fiche (`ficheEnPdf`), un « (d') » posé à un bout fixe de sa droite
  tombait contre une AUTRE droite. Chaque nom cherche maintenant sa place
  (`placerLesNoms`), et l'épreuve exige qu'il soit plus près de sa droite que
  de toute autre — elle tombe quand on rend l'ancien placement.
- Sur la même fiche, la perpendiculaire rouge à (d') passait par le croisement
  de (d) et (d') : le petit carré ne disait plus à qui. Interdit, et gardé.
- Les noms de rues sortaient de leur rue sur le papier : jsPDF centre un texte
  tourné comme s'il était droit. Le nom s'écrit maintenant SUR la rue, dans son
  plus long tronçon, centré à la main.
- En 390 px, « la perpendiculaire » sortait de son étiquette : le mot se coupe.
- La sonde `tools/sondeDroites.mjs` passe en 1280 et en 390 : une phrase fausse
  au premier morceau marque ce morceau seul, la carte fermée ne vide que lui,
  la phrase juste passe à la suivante ; zéro erreur, zéro fenêtre native.

### 30. « fais qqch de plus réaliste et joli ! » — le plan du quartier, 28 novembre

> Rémy, une capture de la marche 5 (« Le chemin des Vignes et le boulevard de
> la Gare sont… ») : « fais qqch de plus réaliste et joli ! »

CE QU'IL A VU : quatre bandes orange posées sur le quadrillage du cahier, et
rien d'autre. Un schéma, pas un plan : aucune maison, aucun pâté, aucun jardin,
et des rues toutes pareilles, qu'on soit sur un boulevard ou sur un chemin.

CE QUI NE DOIT PAS BOUGER : la règle de l'exercice. Les rues restent des
DROITES (aucune courbe qui ferait douter), le croisement à angle droit garde
son petit carré, et c'est lui seul qui permet de dire « perpendiculaires ».

> Puis, sur le premier essai : « l'angle droit là est bizarre non peut faire
> les lignes de milieu de route »

IL A RAISON : le carré était posé au coin du trottoir, alors que l'angle droit
est celui des deux RUES — de leurs axes. Les lignes du milieu sont justement
les droites dont on parle : on les trace en tirets, d'un bord du plan à
l'autre et à travers les carrefours, et le petit carré se pose là où elles se
croisent, au milieu du carrefour.

CE QUI A ÉTÉ FAIT, ET REGARDÉ (écran en 1280 par la sonde, fiche en couleur et
en noir) : un sol, des maisons alignées le long de chaque rue (et tournées le
long de la rue en biais), un square et ses arbres, des arbres dans les jardins,
une rose des vents. Les grandes voies (avenues, boulevards) sont plus larges
et dorées. Les lignes du milieu en tirets traversent les carrefours ; le carré,
rempli de rouge léger, est à leur croisement. Sur le papier, les rues sont des
rectangles découpés au bord du plan — tracées en traits épais, elles
dépassaient. Et dans l'application, une règle générale vidait les maisons :
corrigé, et gardé par une épreuve.

### 31. « des épreuves à automatismes comme c'est demandé » — 28 novembre

> « On pourrait faire des épreuves à automatismes comme c'est demandé. 10
> questions de 10 thèmes différents, comment pourrait on procéder ? »

Le cadre officiel (brevet 2026) : la première partie de l'épreuve de
mathématiques s'appelle « automatismes » — 20 minutes, sans calculatrice,
6 points, seule la réponse compte. Une proposition lui est faite, rien n'est
codé avant sa réponse.

Ce qui existe déjà et servira : la séance (des étapes, chacune un exercice),
le mode évaluation de la politique, le minuteur, la fiche d'un parcours avec
barème et page des solutions (`printParcours.js`), la session express comme
modèle d'une séance « en un clic ».

LES RÉPONSES DE RÉMY : « 1. Tous niveau 2. Propose 10 thèmes et je peux
choisir 3. oui 4. oui je suis d'accord tapé 5. sur 10 ». Donc : de la 6e à la
3e ; dix thèmes proposés par niveau, qu'il coche ; le MÊME sujet pour toute la
classe (on corrige ensemble au tableau) ; des réponses TAPÉES ; une note sur 10.

CE QUI A ÉTÉ FAIT (v1262) :

- `core/automatismes.js` : 20 thèmes, dont 10 cochés d'office par niveau, de
  la 6e à la 3e, et au moins trois de plus à cocher. Chaque thème tire sa
  question dans des exercices DU CATALOGUE ; on ne garde que ce qui se TAPE
  (un nombre, une fraction en deux cases, une valeur exacte en π), ni choix
  déguisé (« Lequel de ces nombres divise 32 ? » a trois bonnes réponses une
  fois tapé), ni calculatrice (l'aire d'un disque « arrondie »).
- Le même sujet pour toute la classe : la question du rang i se tire de la
  graine de la séance et de i. Mesuré : deux appareils, la même copie mot pour
  mot.
- Une copie sur un seul écran (`activities/epreuveAutomatismes.js`) : dix
  questions, un chrono de 20 minutes qui rend la copie tout seul, l'ordre
  libre, rien de corrigé avant de rendre ; « Je rends ma copie » en deux
  touchers, sans fenêtre ; puis la copie corrigée d'un coup — la bonne
  réponse sous chaque erreur — et la note sur 10.
- Sur la classe, onglet « Les séances », à côté de la session express :
  « 📝 Épreuve d'automatismes » — le niveau de la classe, les thèmes à
  cocher, « Lancer l'épreuve ».
- DEUX DÉFAUTS TROUVÉS EN MESURANT : une réponse fausse rendue sur la copie
  laissait la question « ouverte » au meneur (deux essais permis), et l'étape
  ne finissait jamais — « Voir mon bilan » ne menait nulle part. La session
  dit maintenant au meneur qu'une réponse de copie est définitive.

PAS ENCORE FAIT, À PROPOSER : la version papier de l'épreuve, et le tableau
élèves × thèmes d'une épreuve à l'autre.

> « reprends »

Pris comme : la suite, dans l'ordre recommandé — d'abord le tableau élèves ×
thèmes d'une épreuve à l'autre, puis la version papier.

CE QUI A ÉTÉ FAIT (v1263) — LE TABLEAU ÉLÈVES × THÈMES :

- Chaque réponse d'automatismes emporte son THÈME jusqu'au serveur (toutes
  portent le même exercice ; sans le thème, on ne saurait pas quoi reprendre).
- `/teacher/report` compte, par élève, les questions et les réussites de
  chaque thème, toutes épreuves confondues, et le nombre d'épreuves.
- Bilans › « Automatismes » : une ligne par élève, une colonne par thème
  (dans l'ordre de la liste des thèmes), « 2 / 3 » dans la case et la couleur
  pour le verdict, la classe en bas ; au-dessus, ce qu'il faut reprendre en
  classe et ce qui tient — jamais sur moins de trois questions.
- Regardé : les noms de thèmes se chevauchaient dans l'en-tête (la règle des
  tableaux les tenait sur une ligne) ; ils passent maintenant à la ligne.

CE QUI A ÉTÉ FAIT (v1264) — LE SUJET SUR PAPIER :

- Dans la fenêtre « Épreuve d'automatismes », « 🖨 Imprimer ce sujet » à côté
  de « Lancer l'épreuve ». La graine est tirée à l'ouverture de la fenêtre :
  imprimer et lancer donnent le MÊME sujet (mesuré : les dix questions
  imprimées sont celles que reçoit l'élève, mot pour mot).
- Une page du navigateur et non une fiche jsPDF : les figures sont des SVG
  que la fiche ne sait pas poser. Une feuille : en-tête (nom, classe, note
  sur 10, consigne « sans calculatrice »), les dix questions avec leur
  figure et une ligne de réponse, les fractions avec leurs deux cases vides ;
  le corrigé sur une page à part.
- Regardé sur le PDF, et corrigé : le texte gardait l'ombre de l'écran
  (flou), les tailles d'écran faisaient déborder sur deux pages (« 46/10 »
  occupait une demi-case), les cases des fractions portaient un « ? »
  invisible, et les numéros 1 à 5 du corrigé étaient rognés par les colonnes.

### 32. « Comment un élève qui se plante à une question peut s'améliorer ? » — 29 novembre

> « Comment un élève qui se plante à une question peut s améliorer ? »

Question posée, rien de codé avant sa réponse.

MESURÉ AVANT DE RÉPONDRE (`tools/tmp/essaiAmeliorer.mjs`) : « M'améliorer »,
après une épreuve d'automatismes, ne rejoue PAS la question ratée. Toutes les
questions de l'épreuve portent l'exercice « Épreuve d'Automatismes » ; le
parcours de révision en fait donc une étape « auto-epreuve » de deux
questions, SANS réglage — une nouvelle mini-épreuve tirée au hasard, de
niveau 3e par défaut, même pour un élève de 6e. Pour « … × 3 = 15 » (exercice
d'origine : Facteur Manquant), la révision proposait autre chose.

Et sur la copie corrigée, l'élève ne lit que « La réponse était : 5 » : ni la
méthode, ni le dessin que l'exercice d'origine sait pourtant montrer.

LA RÉPONSE DE RÉMY : « les 4 ». CE QUI A ÉTÉ FAIT (v1265) :

1. Sur la copie corrigée, « Voir comment faire » sous chaque réponse fausse,
   replié : l'explication de l'exercice d'origine, et son dessin quand il en
   a un (la loupe des arrondis).
2. « M'améliorer » après une épreuve rouvre LA question ratée, dans son
   exercice d'origine (indices, essais, « Montre-moi »), puis une semblable.
   Il fallait garder où elle avait été tirée : la graine ne suffisait pas, un
   exercice à progression la tirait au rang k d'une série de dix (`rejeu`).
   Mesuré : 424 rejeux sur 424 identiques ; dans le navigateur, la révision
   s'ouvre sur « Une paire de baskets… −15 % », la question même.
3. La fenêtre de l'épreuve propose « Ce que la classe rate le plus » et le
   reprend d'un toucher, en gardant dix questions (elle décoche d'abord ce qui
   tient). Mesuré, et corrigé en route : elle lisait un bilan gardé en mémoire,
   antérieur aux dernières copies.
4. Bilans › Automatismes : « La dernière épreuve, question par question »,
   l'énoncé, la réponse (dépliable, figure comprise, pour la projeter), le
   nombre de justes, et les trois questions à corriger d'abord.

### 33. « clique sur la valeur arrondie de 2,52 au dixième » — 29 novembre

> « J'aimerais bien un exercice où on dit clique sur la valeur arrondie de 2,52
> au dixième et sur l'axe on voit le 2,52 placé entre 2,5 et 2,6 et on clique
> sur 2,5. On pourrait avoir plusieurs étapes où c'est à l'élève d'encadrer le
> nombre et de placer la valeur 2,5 et 2,6, puis on lui demande lequel est le
> plus proche en rappelant que à 2,55 on prend 2,6. Il faut que visuellement
> l'élève comprenne, est-ce clair ? »

Compris ainsi : un exercice NEUF, à part de « Par Défaut, par Excès, Arrondi »
(qui se répond au pavé) et de « Pose la Loupe » (qui fait lire une abscisse).
Rien ne se tape : tout se TOUCHE sur une droite graduée — ce n'est pas une
construction, on désigne un point qui existe déjà.

(En cours : le cœur du dessin est écrit, mis de côté dans `tools/tmp/encours/`
le temps de répondre aux deux remarques suivantes.)

### 34. « intégrer les automatismes dans un parcours » — 29 novembre

> « Est-ce qu'on peut intégrer les automatismes dans un parcours avec 10
> questions et après on passe à la suite du parcours ? »

Lu dans le code, pas encore mesuré : l'épreuve est déjà au catalogue, donc
ajoutable comme étape, mais trois choses iraient mal — le nombre de questions
viendrait du réglage de l'étape (15 reposerait cinq thèmes), le seuil de 70 %
par défaut bloquerait un élève à 5/10 alors qu'une épreuve se note et ne se
valide pas, et sans graine fixée à la création chaque élève aurait son sujet.

### 35. « un mode duel » — 29 novembre

> « On pourrait faire un mode défi où on oppose les élèves deux par deux, et
> ceux qui gagnent on les oppose aux gagnants et les perdants contre les
> perdants, et on fait un classement. Ce serait un mode du défi, qu'en
> penses-tu ? On peut donner le nom de l'adversaire. »

Proposé : le système suisse (appariement par nombre de victoires), cinq tours
pour trente élèves, les mêmes questions pour les deux adversaires, victoire
aux bonnes réponses puis au temps, un exempt par tour si la classe est impaire,
le nom de l'adversaire affiché, podium + sa place pour l'élève (la règle du
défi), classement complet pour le professeur. Deux questions posées à Rémy :
un exercice pour tout le tournoi ou un par tour ? des points de classe ?

#### 33, suite — ce qui a été fait (L'Arrondi sur la Droite)

Réponse de Rémy sur le duel, entre-temps : « Le même » — un seul exercice
pour tout le tournoi.

L'exercice `num-arrondi-droite` (code ZR), quatre étapes, dans l'ordre de sa
phrase :
1. **Je vois** — la loupe 2,5 → 2,6 en centièmes, la croix sur 2,52, le milieu
   2,55 en pointillé ; on touche 2,5 ou 2,6.
2. **J'encadre, puis je choisis** — la droite des dixièmes 2 → 3, aucun nom aux
   petits traits ; on touche le trait juste AVANT la croix (2,5 s'écrit), puis
   juste APRÈS (2,6) ; la loupe s'ouvre alors en dessous, et la question
   devient « lequel est le plus proche ? », avec le rappel « pile au milieu, à
   2,55, on prend celle du DESSUS — 2,6 ». Un trait faux se corrige sur place
   et ne compte pas : ce qui se note, c'est l'arrondi.
3. **Près du milieu** — 2,54, 2,55, 2,56 ; pile au milieu une fois sur deux.
4. **Sans le milieu dessiné**.

Après chaque réponse, juste ou fausse, deux flèches de la croix aux bornes,
avec leur longueur (0,02 et 0,08), la plus courte en vert : le plus proche se
voit. Rangs : dixième par défaut, unité et centième au réglage.

Mesuré (`tools/sondeArrondiDroite.mjs`, en 1280 et 390, au doigt) : tout
passe, zéro erreur. Vu sur la photo et corrigé : le rappel était illisible
(contraste 1,41, `--warning-fond` est un fond plein) → 5,88. Pas de fiche
papier : le geste est de toucher un trait.

#### 34, suite — ce qui a été fait (l'épreuve comme étape)

Rémy : « Les automatismes comme étape ça me plaît ».

MESURÉ AVANT (parcours d'entraînement : l'épreuve en 6ème, puis
« Soustractions Éclair ») : l'étape recevait le seuil de 7 sur 10 ; une copie
blanche donnait « Presque… il en faut 7 », la carte « On reprend calmement »
et « Recommencer avec le robot » — un robot que l'épreuve n'a pas —, et la
suite restait fermée. Chaque élève tirait son propre sujet.

Vu ensuite dans l'atelier : sous « Niveau : 6ème », la liste des thèmes était
celle de la 3ème (Pythagore, Thalès, fonctions cochés), et le premier réglage
touché l'enregistrait. Puis, une fois la liste coupée par niveau, les QUATRE
listes s'empilaient : le panneau des étapes ignorait `visibleSi`, que seule
la fenêtre des fiches respectait. Et l'étape s'annonçait « ≈ 2 à 5 min ».

CE QUI A ÉTÉ FAIT :
- `etapeImposee` sur le générateur, appliquée par `formeImposee` à la création
  de l'étape ET au lancement (un parcours importé ou retouché ne la défait
  pas) : une question par thème, aucun seuil, une graine pour la classe (tirée
  à la création, sinon déduite du parcours et de l'étape — le même sujet sur
  tous les appareils) ;
- `epreuve: true` au catalogue : ni carte « Recommencer avec le robot », ni
  « Refaire pour m'améliorer » (ce serait le même sujet, déjà corrigé) ;
- une liste de thèmes par niveau, et le panneau des étapes respecte désormais
  `visibleSi` pour tous les exercices ;
- dans l'atelier, « Longueur de l'étape » dit la règle au lieu de montrer deux
  poignées muettes, la ligne de l'étape dit « 📝 10 q. · notée », la durée est
  celle de la copie (8 à 15 min pour 8 questions) ; une épreuve dupliquée a son
  propre sujet.

MESURÉ APRÈS : `tools/sondeAutomatismesParcours.mjs` — copie blanche, aucune
carte de reprise, la carte ouvre l'étape 2 et « Continuer » la lance ; les deux
sondes d'automatismes d'avant passent toujours.

#### 35, suite — le serveur du duel

Rémy : « Le même » (un exercice pour tout le tournoi), puis « un moment de jeu
à part » (aucun point de classe).

Fait au serveur (`api/lib/duel.php`) : chaque tour est un défi ordinaire d'une
manche, posé dans les colonnes `defi_*` — annonce, minute commune, envoi des
scores et reprises sont ceux du défi, déjà mesurés à trente ardoises. Le duel y
ajoute l'appariement suisse (par victoires, sans revanche tant que c'est
possible, un exempt par tour — jamais le même), le jugement de chaque match
(points du défi, malus compris ; à égalité le plus rapide ; un absent perd
contre celui qui a joué), et le passage au tour suivant par le premier
battement qui arrive après la fin (écriture conditionnée sur `duel_tour`). Les
joueurs sont les présents au lancement. Les tours de duel ne comptent pas dans
le record de la classe. `tools/testApi.php` : sept joueurs, trois tours,
exempts, réciprocité des noms, jugement, aucune revanche, classement, arrêt.

Il reste l'écran : l'option dans le défi, les cartes de l'élève, le tableau du
professeur.

### 36. « des choses un peu chaudes pour le niveau 6ème » — 29 novembre

> « Les automatismes, c'est génial mais il y a qqch à repenser dans ce que
> l'on met dedans, j'ai du mal, un drag drop ? et puis il y a des choses un
> peu chaudes pour le niveau 6ème, volume d'un cône ! »

MESURÉ (tools/tmp/mesureNiveaux.mjs et mesure6e.mjs) : en 6ème, 45 questions de
volume sur 60 portaient sur un solide d'un niveau au-dessus (prisme, cylindre,
pyramide, cône, boule) ; et, sans étiquette pour le dire, le produit de deux
fractions, la TVA, le coefficient multiplicateur, l'aire du disque avec π,
l'aire du parallélogramme, la vitesse moyenne.

FAIT : une marche étiquetée d'un niveau supérieur (« Le cône (4ème) ») n'est
plus jamais tirée au-dessous ; et une table `PROGRAMME` dans
core/automatismes.js dit, pour ce qu'aucune étiquette ne dit, les marches
permises en 6ème et en 5ème — une proposition à relire par Rémy. Les marches du
niveau voyagent avec le rejeu de « M'améliorer ». Mesuré après : rien
au-dessus du niveau.

LE « DRAG DROP » : question posée à Rémy — ce qu'il a du mal à faire (choisir
les thèmes ? savoir ce qu'il y a dans chacun ?) et ce qu'il glisserait où.

#### 35, fin — l'écran du duel

Dans la barre du défi, « Comment on compte » offre « ⚔️ Duels (tournoi) » ;
« manches » y devient le nombre de tours (« 1 manche » = assez pour départager,
cinq pour trente). L'élève lit, à chaque annonce : « DUEL — TOUR 2 SUR 5 », le
résultat du match d'avant (« ✅ Tour 1 : gagné contre Inès — 7 à 5 ») et
« Tu affrontes Sami » en grand ; pendant le tour, « TOI CONTRE SAMI » ; entre
deux tours, une carte « On compare vos scores… » qui redemande l'état toutes
les trois secondes (au lieu du podium du défi) ; à la fin, le podium et SA
place. Le professeur voit les matchs du tour et le classement entier.

Mesuré (`tools/sondeDuel.mjs`, trois ardoises et un professeur, deux tours de
dix secondes) : annonces, prénoms réciproques, exempt, tour 2 posé tout seul,
places 1-2-3, classement du professeur, zéro erreur, zéro fenêtre native.
Le lancement y passe par `lancerLeDefi` et non par un clic dans la barre.

### 37. « un diaporama animé qui présente la notion » — 30 novembre

> « Ce qui serait bien c'est pour les exercices de rajouter une sorte de
> diaporama animé qui présente la notion. Il faut éviter trop de textes mais
> faire quelque chose de joli, sobre et qui explique. Tu me le fais pour
> quelques-uns et je valide. (et surtout, on met cela où) penses-tu qu'il
> faille l'intégrer dans le polycopié aussi ? »

### 38. « Racines : les quatre premiers barreaux, définir le carré maximum » — 30 novembre

> « pour Racines : les quatre premiers barreaux, il faudrait pouvoir définir
> le carré maximum »

#### 38, suite — ce qui a été fait (le carré maximum des Racines)

Un réglage « Le plus grand carré à connaître » (16, 25, 36, 49, 64, 81, 100,
144, 225) sur le générateur des racines, donc sur « Racines : les quatre premiers
barreaux » comme sur « Racines carrées pas à pas ». Il borne LE CARRÉ, jamais
le nombre sous la racine : barreau 1, √c avec c ≤ max ; barreau 2, a et b ≤ max
(et jamais au-delà de 81, comme avant) ; barreau 3, le carré caché (jamais
au-delà de 25, comme avant) ; barreau 4, le plus grand carré caché (√72 = 6√2
cache 36). Les barreaux 5 à 8 ne changent pas.

Mesuré : à chaque valeur, 400 tirages par barreau, aucun carré au-dessus du
maximum, et le maximum est atteint au barreau 1. Sans réglage (225), 1200
tirages sur 1200 identiques au code d'avant : un parcours enregistré rejoue
les mêmes questions. Vu dans l'atelier : le menu est là, « 100 (10²) »
s'enregistre.

`ficheReglages.test.mjs` a refusé la première écriture (« ces boutons ne
changent rien à la feuille ») : le réglage se montrait aussi sur les exercices
des barreaux 5 à 8, où il ne peut rien, et sur le barreau 3 seul, qui ne monte
jamais au-delà de 25 alors que le plus petit choix était 25. Corrigé : il ne
se montre que si un des barreaux 1 à 4 est coché, et 16 est offert.

#### 37, suite — trois diaporamas à valider

TROIS NOTIONS, pour que Rémy valide la forme avant d'en écrire d'autres :
« Arrondir un nombre » (5 vues), « L'aire du triangle » (4), « La racine
carrée » (4). Une vue = un titre de quelques mots, un dessin qui se construit
(apparaître, se tracer, s'effacer), puis UNE phrase qui n'arrive qu'après le
dessin. C'est l'élève ou le professeur qui avance ; « ↻ » rejoue la vue.

OÙ : dans le « ? » de l'exercice, un onglet « ▶ En images » entre « Un
exemple » et « La leçon » ; « ⛶ » l'ouvre en plein écran pour le projeter
(flèches du clavier, Échap). Rangés par générateur : les exercices
d'arrondi, d'aires et tous les exercices de racines le reçoivent.

Proposé à Rémy, pas fait : l'ouvrir d'office au premier lancement en mode
Apprentissage ; un bouton « Présenter la notion » sur la fiche du catalogue ;
et, pour le polycopié, la DERNIÈRE image de chaque vue en bandeau « L'essentiel
en images », en option — l'animation ne s'imprime pas, son image finale si.

Mesuré (`tools/sondeDiaporama.mjs`, 1280 et 390) : onglet présent ou absent
selon l'exercice, la phrase après le dessin, plein écran à la même vue,
clavier, aucun texte hors du cadre, zéro erreur. Vu sur les photos et
corrigé : « √ = 7 » n'était pas une écriture (→ « √49 = 7 ») ; dans l'aide,
« Suivant » passait sous le pli du panneau (→ barre collée en bas, vérifiée
par `elementFromPoint`).

### 39. Retour sur les diaporamas, et quatre autres points — 30 novembre

> « J'aime beaucoup les diaporamas animés il faudrait pouvoir les mettre en
> plein écran pour pouvoir montrer aux élèves. Sur les deux images que je
> t'envoie la première on voit bien que le texte pour les longueurs du
> rectangle est trop petit et pour la seconde c'est dommage qu'il faille
> scroller. Pour le polycopié évidemment c'est en option. Pour les fractions
> mets-les toujours en colonne et considère ce réglage par défaut. Pour le
> réglage des automatismes peux-tu me proposer plusieurs maquettes s'il te
> plaît »

Cinq choses : (a) le plein écran du diaporama — il existe (« ⛶ »), donc il ne
se voit pas, ou il ne cache pas la barre du navigateur ; (b) « 7 cm », « 9 cm »
trop petits sur le rectangle de « L'Aire des Figures » (capture : tablette en
paysage) ; (c) l'onglet « Un exemple » de l'aide oblige à faire défiler ;
(d) le polycopié : oui, en option ; (e) les fractions toujours en colonne, par
défaut ; (f) plusieurs maquettes pour composer l'épreuve d'automatismes.

#### 39, suite — ce qui a été fait

(e) LES FRACTIONS EN COLONNE. La règle existait dans la carte de correction
(`afficherEnColonnes`) ; mes écrans récents ne la suivaient pas. Mesuré avant
(tools/tmp/fractionsEnLigne.mjs) : 36 exercices avec une fraction à plat dans
l'explication, 18 dans les indices — presque toujours la DERNIÈRE de la phrase,
parce que le motif refusait le point qui la suit ; et « 1/25 000 » s'empilait
« 1 sur 25 », les trois zéros à côté. Corrigé dans le motif (fin de phrase,
grands nombres par tranches, racines « √6/2 »), et la fonction est branchée sur
l'épreuve d'automatismes (réponse, « Voir comment faire »), son corrigé papier,
la correction au tableau, et l'exemple de l'aide. Mesuré après : 0 exercice.
Écrit dans CLAUDE.md comme règle par défaut.

(b) LES COTES. Reproduit à 1280 × 615 (sa tablette, barres du navigateur
comprises) : le plateau fait 545 px de haut, sous le seuil de 620 du palier
« grand écran » ; la figure retombait sur les bornes du téléphone — rectangle
de 106 × 61 px, cotes de 9 px, à côté d'une moitié d'écran vide. Un palier
« tablette en paysage » élargit la colonne de la figure : rectangle 192 × 160,
cotes 17 px. Vérifié à 1280×615, 1024×560, 960×520 et 1280×800 sur six
exercices : « Valider » dans l'écran, rien ne défile.

(c) L'AIDE. Même écran : panneau de 560 × 492, 284 px pour le contenu ; 11
onglets sur 15 défilaient. Le panneau passe à 940 px sur écran large, l'exemple
se met en deux colonnes (énoncé et figure à gauche, étapes à droite), et quand
la hauteur manque « Compris ! » remonte sur la ligne du titre. Après : 1 sur 15
(l'exemple d'arrondi entièrement déroulé, avec ses trois dessins).

(a) LE PLEIN ÉCRAN. Le bouton s'appelle « ⛶ Plein écran » en toutes lettres, et
demande le VRAI plein écran au navigateur (les barres disparaissent) ; si
l'exercice y est déjà, le voile se pose dedans.

Gardé : `tools/sondeTabletteEnPaysage.mjs`.

(d) et (f) : le polycopié en option et les maquettes, à suivre.

(f) LES MAQUETTES : quatre façons de composer l'épreuve, publiées pour Rémy —
A, glisser les thèmes dans dix cases ; B, régler la vraie feuille question par
question ; C, doser par domaine ; D, cocher ce que la classe a déjà vu. Rien
n'est construit dans le logiciel : on attend son choix.

### 40. « ton avis pour les automatismes », et « les autres diaporamas » — 30 novembre

> « J'aimerais avoir ton avis sur ce qui est le mieux pour les automatismes et
> du coup tu n'as pas fait les autres diaporama pour les autres exercices »

Il avait validé la forme (« J'aime beaucoup les diaporamas animés ») ; j'avais
demandé une liste de priorités au lieu de continuer. On continue donc, en
commençant par les notions qui servent le plus d'exercices.

CE QUI EST FAIT : neuf notions de plus, soit douze en tout — 48 exercices du
catalogue sur 296 ont maintenant leur onglet « ▶ En images ».

| Notion | Exercices servis |
| --- | --- |
| Les fractions égales | L'Égalité à Compléter, Par Combien ?, Est-ce la Même Fraction ? |
| Additionner deux fractions | Addition de Fractions, Poser une Addition, Histoires de Fractions, barreaux 1 à 3 du calcul fractionnaire |
| Additionner des relatifs | Nombres Relatifs, Additionner des Relatifs pas à pas |
| Les priorités de calcul | les trois Prio-Bot, L'Arbre de Calculs |
| Les pourcentages | Pourcentages |
| Le périmètre | Le Tour du Rectangle, son QCM, Le Tour du Triangle |
| Le volume du pavé | Volumes |
| Pythagore | Pythagore, sa réciproque |
| La somme des angles | Angles manquants |

CE QUE LA LISTE A MONTRÉ, et que je n'aurais pas vu en lisant le code : rangés
par générateur, les diaporamas donnaient celui de l'ADDITION à « 5. Fraction ×
fraction », « 8. Diviser par une fraction » et aux sept autres barreaux du
calcul fractionnaire, qui sortent du même générateur. Un diaporama peut
maintenant dire à quels réglages il convient (`si`), et une épreuve le garde —
vue tomber.

CE QUE LES PLANCHES ONT MONTRÉ (`tools/planchesDiaporamas.mjs`, gardé : toutes
les vues d'une notion sur une image, animations coupées) :

- la fraction de « la règle », écrite en grand, avait ses chiffres SUR sa
  barre — les écarts étaient faits pour la petite taille. `frac` suit
  maintenant la taille de ses chiffres ; épreuve vue tomber ;
- un texte posé sur un aplat (« 20 € » dans le quart, « 9 », « 16 », « 25 »
  dans les carrés de Pythagore) portait un halo blanc : c'est le liseré qui
  protège les textes posés sur des traits. Classe `dp-nu` ;
- les mesures « 3 » et « 4 » du triangle de Pythagore se serraient DEDANS :
  elles sont dehors, le long de leur côté ;
- le cadre vert des priorités touchait le « 10 ».

RESTE À FAIRE, dit à Rémy : le polycopié en option ; et les notions sans
image — symétrie axiale, division euclidienne, puissances de 10, moyenne et
médiane, disque et π, équations, distributivité, Thalès, proportionnalité,
produit et quotient de fractions.

MON AVIS SUR LES AUTOMATISMES, donné à Rémy : D pour le quotidien (cocher ce
que la classe a vu, une fois ; l'épreuve se compose seule, récent et ancien
mêlés), avec la feuille de B en aperçu pour changer UNE question quand elle ne
convient pas. Ni A ni C : dans les deux, c'est lui qui refait le tri à chaque
épreuve — ce qu'il a dit trouver pénible (« j'ai du mal »).

LA DEUXIÈME SÉRIE, le même jour (v1274) — onze notions de plus, vingt-trois en
tout, 95 vues ; 72 exercices sur 296 ont leur onglet (48 après la première
série, 13 avant).

| Notion | Exercices servis |
| --- | --- |
| La multiplication (le rectangle de points) | Flash Mult, Table de Pythagore, Facteur Manquant, Attrape le Produit |
| Le détour par le nombre rond | les trois « Détour » |
| La division euclidienne | Quotient et Reste |
| Multiplier deux fractions | Multiplier des Fractions, Poser un Produit, barreaux 4 à 6 |
| Diviser par une fraction | Diviser par une Fraction, barreaux 7 et 8 |
| Multiplier des relatifs | Multiplier pas à pas, Somme ou Produit ?, les trois jeux de signes |
| Les puissances de 10 | reconnaître, écriture scientifique, multiplier, deux temps, préfixes |
| La distributivité | Développer (×2), Factoriser (×2) — la dernière vue la relit à l'envers |
| La symétrie axiale | Le Symétrique aux Carreaux (seulement quand l'exercice ne fait QUE l'axiale) |
| Se repérer dans le plan | Placer un Point, Lire des Coordonnées, Coordonnées Négatives |
| Moyenne, médiane, étendue | Moyenne Médiane Étendue, La Médiane au Doigt |

LA LIGNE ROUGE : la symétrie se MONTRE (un point, son image, puis un triangle
sommet par sommet) ; rien ne s'y trace à la souris.

CE QUE LES PLANCHES ONT ENCORE MONTRÉ : le « moins » en exposant manque à la
police et sortait décollé (« 10 ⁻ ² ») — `puissance()` le dessine monté et
réduit ; la barre d'une fraction longue (« 2 + 6 + 3 + 5 » sur 4) dépassait de
50 px de chaque côté — sa largeur est estimée caractère par caractère ; « B »
recouvrait la graduation −2 du repère ; « 3 carreaux » serrait l'axe de
symétrie.

LES NOTIONS QUI RESTENT SANS IMAGE, dites à Rémy : comparer des fractions, la
fraction sur la droite, les décimaux et le tableau de numération, les
compléments à 10, PGCD et divisibilité, les règles des puissances, réduire
une expression littérale, équations, fonctions, proportionnalité et vitesse,
durées, aire par carreaux, disque et π, angles (nommer, mesurer), droites
parallèles et perpendiculaires, Thalès, trigonométrie, translation et
rotation, solides, probabilités, intervalles (seconde). Les jeux et les
grilles de logique n'en ont pas besoin.

### 41. « Ok allons-y pour les automatismes je te fais confiance » — 30 novembre

> « Ok allons-y pour les automatismes je te fais confiance »

Il répond aux quatre maquettes du 29 (A glisser les thèmes, B régler la vraie
feuille, C doser par domaine, D cocher ce qu'on a vu), et me laisse choisir.

CE QUE JE CONSTRUIS : D + B.

- D, parce que son reproche n'était pas la manière de choisir dix thèmes mais
  d'avoir à refaire le tri à chaque épreuve — et d'y trouver « volume d'un
  cône » en sixième. On coche un chapitre le jour où il est fait, UNE FOIS,
  pour la classe ; l'épreuve ne pioche que là et se compose seule.
- B, parce que le cône ne se voyait pas dans une liste de thèmes : il fallait
  lancer pour le lire. La fenêtre montre les dix QUESTIONS ; chacune se
  remplace, change de thème, monte ou descend.
- Pas A : au doigt, devant la classe, un glisser-déposer dans une liste qui
  défile rate souvent, et il faut le refaire à chaque épreuve. Pas C : un
  domaine entier (« Grandeurs et mesures ») contient encore le cône.

LA RÈGLE DE COMPOSITION : dix questions ; six sur ce qu'on vient de faire,
quatre de révision (réglable) ; jamais plus de deux du même chapitre tant
qu'il y en a d'autres. « Récent » ne se règle pas : c'est la date du jour où
le chapitre a été coché, et un chapitre glisse seul en révision six semaines
après le dernier coché. Les révisions commencent par ce que la classe rate.

CE QUI EST FAIT (v1275).

- LA LISTE « DÉJÀ VU EN 6e B » est gardée par classe au serveur
  (`classes.auto_reglage`, action `automatismes` de `/teacher/class`), chaque
  chapitre avec la date du jour où on le coche. Une case cochée est gardée
  tout de suite : pas de bouton « Enregistrer » à oublier. Le serveur n'écrit
  que des identifiants et des dates qui en sont.
- LA FEUILLE montre les dix QUESTIONS, avec leur figure. « Modifier » ouvre
  quatre gestes : « Autre question », « Changer de thème » (parmi les
  chapitres vus, avec la réussite de la classe), ↑ et ↓.
- LA CLEF FAIT LA QUESTION. Jusqu'ici une question se régénérait de son RANG
  (graine : rang : thème) ; déplacée ou changée, elle serait devenue une autre
  question sur la copie de l'élève. Chaque case porte maintenant une clef, qui
  voyage dans la séance, sur le papier, dans la réponse de l'élève et jusqu'à
  la correction au tableau. Sans clef, c'est le rang : les sujets d'avant se
  retrouvent à l'identique.
- Rien de coché (toutes ses classes aujourd'hui) : la fenêtre propose les dix
  thèmes d'office, comme avant, et dit de cocher.

MESURÉ, sur le chemin du professeur puis de l'élève
(`tools/sondeAutomatismesClasse.mjs`, 34 exigences) : huit chapitres datés →
six récentes et quatre révisions, deux par chapitre au plus, aucune question
hors des chapitres cochés ; un chapitre coché est gardé, daté du jour ; une
question changée, une passée à un autre thème, une descendue — et la copie de
l'élève, le sujet imprimé et la correction au tableau sont CETTE feuille, mot
pour mot ; après trois échecs en fractions, les révisions commencent par
Fractions.

DEUX CHOSES TROUVÉES EN MESURANT :

- le préfixe CSS `ea-` était pris par l'atelier d'échecs, dont `.ea-corps`
  écrasait ma grille (deux colonnes égales). Préfixe `epa-` ; friction notée ;
- deux clefs différentes tirent parfois le même énoncé — 210 doublons sur
  12 720 questions tirées quatre par thème. `sansDoublon` retire, épreuve vue
  tomber sur un cas réel (« la croix rouge », sujet g4).

À TROIS TAILLES (1180 × 620, 820 × 1100, 390 × 844) : « Lancer l'épreuve »
reste sous le doigt, rien ne fait moins de 44 px, pas de défilement de côté.
En portrait, les deux boutons collent au bas de la fenêtre — sans cela
« Lancer » était 2 800 px sous l'écran.

CE QUE LA FEUILLE FAIT VOIR, et que Rémy tranchera : en 6ème, « 28,80477 :
quelle est la valeur arrondie au millième ? » sort du thème « Arrondir ». Il
peut maintenant la changer d'un geste ; la retirer du niveau reste une ligne
de la table PROGRAMME.

RESTE : l'étape « Épreuve d'automatismes » posée dans un PARCOURS garde ses
cases à cocher par niveau — un parcours n'a pas de classe, donc pas de liste
« déjà vu ».

### 42. « un parcours diaporama pour que je puisse vérifier tout ce que tu as fait » — 30 novembre

> « il faudrait que tu me fasse un parcours diaporama pour que je puiss
> vérifier tout ce que tu as fait »

Vingt-trois notions, 95 vues, réparties sous 72 exercices : pour les relire il
devait ouvrir un exercice, toucher « ? », puis « ▶ En images », vingt-trois
fois — et deviner quels exercices en ont une. Il lui faut UN endroit où tout
est rangé et s'enchaîne.

CE QUE JE CONSTRUIS : « Les notions en images », dans le menu « ⋯ » du
professeur. Une planche des 23 notions (l'image finie, le titre, les exercices
servis), et « ▶ Tout regarder à la suite » : le plein écran passe de la
dernière vue d'une notion à la première de la suivante, à la flèche du
clavier aussi. Ce qu'il a regardé jusqu'au bout est marqué, pour reprendre
où il en était. Et cela lui servira après la relecture : projeter une notion
à la classe sans ouvrir un exercice.

CE QUI EST FAIT (v1276). Menu « ⋯ » du professeur → « Les notions en images ».

- LA PLANCHE : les 23 notions, chacune par sa dernière image finie, son nombre
  de vues et les exercices qu'elle sert — demandés au même guichet que l'aide,
  pour ne pas annoncer une image qu'un exercice n'offrirait pas.
- LA SUITE : « ▶ Tout regarder à la suite » ouvre le plein écran sur « Notion
  1 / 23 » ; à la dernière vue le bouton dit « Notion suivante → ». La flèche
  droite enchaîne, la gauche revient à la DERNIÈRE vue de la notion d'avant.
  Un seul plein écran pour toute la suite : on n'en sort pas vingt-deux fois.
- OÙ L'ON EN EST : une notion regardée jusqu'à sa dernière vue est marquée
  (sur cet appareil), et le bouton devient « ▶ Reprendre à la notion 12 — … ».
- Toucher une notion ouvre la suite à partir d'elle.

MESURÉ (`tools/sondeGalerieDiaporamas.mjs`, à 1280 et à 390, 18 exigences) :
23 vignettes, aucune vide ; l'enchaînement au bouton et au clavier ; la marque
« ✓ regardée » sur la seule notion finie ; « Terminé » à la dernière. L'épreuve
de la planche tombe si elle range les exercices par générateur au lieu de
passer par l'aide (« 5. Fraction × fraction » repartait sous l'addition).

Au professeur seulement : l'élève trouve chaque notion sous son exercice.

### 43. « Tu fais toutes les autres diaporamas et tu me fait les polycopiés » — 30 novembre

> « Tu fais toutes les autres diaporamas et tu me fait les polycopiés »

DEUX CHANTIERS.

LES POLYCOPIÉS. Il l'avait demandé le 29 (« penses tu qu'il faille l'intégrer
dans le polycopié aussi ? »), puis précisé : « Pour le polycopié évidemment
c'est en option ». Reporté deux fois ; il le redemande.

LES AUTRES DIAPORAMAS. 23 notions servent 72 exercices sur 296. Restent, hors
jeux et grilles de logique : la numération (tableau, décimaux, droite graduée,
compléments, ordre de grandeur), lire et comparer des fractions, la division
et les diviseurs, les règles des puissances, le calcul littéral, les
équations, les fonctions, les intervalles de seconde, l'aire par carreaux, le
disque, les durées, la vitesse, les angles, le cercle, le codage, les droites,
les notations, les solides, Thalès, la trigonométrie, les transformations, les
diagrammes, les probabilités.

> « Ah non je veux juste des parties cours bien illustrés en fait »

IL CORRIGE, en lisant où j'allais : une page par notion AVEC un format
« bandes à découper », des boutons dans chaque fenêtre de fiche. Trop. Ce
qu'il veut tient en quatre mots : une PARTIE COURS, bien illustrée.

CE QUE J'EN FAIS. Le polycopié d'une notion est une page de cours : le titre,
un encadré « À retenir » (la règle, en une ou deux phrases — elle manquait :
un diaporama montre, il ne formule pas), puis les étapes illustrées, chacune
avec son dessin fini et sa phrase. Plus de bandes, plus de bascule de format.

CE QUI EST FAIT (v1277) — LA PARTIE COURS.

Une page A4 par notion : « Cours », le titre, l'encadré « À retenir » (la
règle), puis les étapes numérotées, chacune avec son dessin fini et sa phrase,
fractions en colonne. Les 23 notions ont reçu leur règle (`retenir`) — À
RELIRE PAR RÉMY : ce sont des énoncés de cours, donc son métier.

D'où on l'imprime : la planche « Les notions en images » (« 🖨 Cours » sous
chaque notion, « 🖨 Tous les cours » en haut : 23 pages) ; et, en option, la
fenêtre d'une fiche d'exercice ou de parcours, quand l'exercice a sa notion.

C'est une feuille À PART de la fiche d'exercices, et non une partie du même
PDF : la fiche redessine chaque figure à la main, alors qu'ici on imprime le
dessin de l'écran tel quel.

MESURÉ (sondeGalerieDiaporamas, 26 exigences) : une notion → une page, sa
règle, ses étapes, dessins finis ; « Tous les cours » → 23 pages, 23 règles,
95 étapes, aucune page plus haute qu'une feuille ; le bouton de la fiche
n'existe que si l'exercice a sa notion. Regardé sur le PDF : le premier jet
superposait deux notions (le corps de l'application ne défile pas), et une
parenthèse se coupait en fin de ligne — corrigés.

LA TROISIÈME SÉRIE DE DIAPORAMAS (v1278) — quarante et une notions, soixante-
quatre en tout, chacune avec sa règle « À retenir » et donc sa page de cours.
153 exercices sur 296 ont maintenant leur onglet « ▶ En images » ; les 143
autres sont des jeux, des grilles de logique, Python, Scratch, les nombres des
pharaons et les quatre derniers barreaux du calcul fractionnaire.

| Notion | Exercices servis |
| --- | --- |
| La valeur des chiffres | Des Lettres aux Chiffres, Chasse au Chiffre, Décomposer, Dizaines Centaines Milliers, Entière ou Décimale, La Chasse aux Zéros |
| Les fractions décimales | Virgule ou Fraction ? |
| Comparer des nombres décimaux | Plus Petit, Plus Grand… ou Égal ; Ranger, et le Mot Apparaît ; Décimaux en Duel |
| Lire une droite graduée | La Loupe sur la Droite, Graduer un Axe, Le Dessin Gradué, Pose la Loupe, L'Axe au Centième |
| L'ordre de grandeur | À Peu Près |
| Les compléments à 10 et à 100 | Amis de 10, Amis de 100 et 1000 |
| Le vocabulaire des opérations | Le Mot Juste |
| Pair ou impair | Pair ou Impair |
| Lire une fraction | Lis la Fraction |
| Une fraction sur la droite graduée | La Fraction sur la Droite |
| Comparer deux fractions | Duel de Fractions |
| La division | Divisions Express |
| Diviseurs, nombres premiers, PGCD | les trois exercices de PGCD et de divisibilité |
| Les règles des puissances | Calculer avec des Puissances (×3) |
| L'opposé, et les parenthèses | La règle du signe, Enlever les parenthèses |
| Réduire une expression | Simplifier et Réduire ; Carrés, Cubes et Réduction |
| Résoudre une équation | Tester, Programmes et Équations |
| Les fonctions : image et antécédent | Les Fonctions : Image et Antécédent, Tracer une Fonction |
| Les intervalles | les trois exercices d'intervalles |
| Réunion et intersection | Union et intersection d'intervalles, Quand l'intersection est vide |
| Les ensembles de nombres | Le plus petit ensemble de nombres |
| La valeur absolue | Valeur absolue : représenter sur un axe |
| L'aire : compter les carreaux | Carreaux et Surfaces |
| Le cercle et le disque | Le Périmètre et l'Aire du Disque |
| Les durées | Heures et Minutes |
| Lire l'heure | Quelle heure est-il ? |
| La vitesse | Les Grandeurs Composées ; Temps, Distance, Vitesse |
| Les angles | À vue d'œil, Angle Master |
| Les angles et les parallèles | Le Nom des Angles |
| Le cercle | Le Vocabulaire du Cercle |
| Le codage d'une figure | Code la figure, Lire un codage, Le milieu d'un segment |
| Sécantes, perpendiculaires, parallèles | Parallèles, Perpendiculaires, Sécantes ; La Droite Rouge ; Rédiger une Justification |
| Segment, demi-droite, droite | les trois exercices de notations, Le point est-il dessus ? (×2) |
| Les solides | Le Nom des Solides, Compter sur un solide |
| Le théorème de Thalès | Le Théorème de Thalès |
| La trigonométrie | Trigonométrie : la Longueur et l'Angle |
| Translation, symétrie centrale, rotation | Tracer l'Image d'une Figure, La Flèche qui Glisse, La Mosaïque des Transformations, Symétrique par Rapport à Quoi ? |
| Lire un diagramme | Lire un Diagramme |
| Les probabilités | Les Probabilités |
| Additionner et soustraire de tête | Additions Mystères, Soustractions Éclair, Sprint Chrono, Attrape le Résultat |
| Les euros et les centimes | Compter l'Argent, Histoires d'Argent |

VU SUR LES PLANCHES, PUIS CORRIGÉ : des cadres posés sur un nombre écrit d'un
seul tenant tombaient à côté des chiffres (comparer des décimaux, le PGCD,
la simplification de puissances) — le nombre est maintenant écrit en morceaux,
et c'est la COULEUR ou un soulignement qui désigne le chiffre ; « × 10 »
recouvrait ses flèches dans le tableau des rangs.

ET SUR LES VINGT-SEPT SUIVANTES : les exemples des ensembles de nombres écrits
à cheval sur le bord de leur boîte ; « rayon » écrit sur le diamètre (deux
fois : le disque et le cercle) ; la grande aiguille qui recouvrait le chiffre
qu'elle montre ; le côté de l'angle qui barrait le « 60 » du rapporteur ; deux
traits de codage fondus en un seul ; un triangle de 29° sous l'étiquette
« 40° » ; la flèche de la rotation qui tournait à l'envers de la figure ; et
les deux axes des diagrammes, qui dessinaient un grand triangle noir par-dessus
les barres (un chemin se remplit ; deux traits, non).

UNE IMAGE JUSTE SOUS LA MAUVAISE QUESTION EST UNE IMAGE FAUSSE — trouvé en
listant les exercices servis : « Lire un codage » et « Le milieu d'un segment »
recevaient les images du segment et de la droite (un même générateur sert
trois notions) ; « Combien de Cubes ? » celles des faces et des arêtes. Chacun
a maintenant la sienne, ou aucune ; une épreuve le garde, vue tomber deux fois.

« ADDITIONS MYSTÈRES » A MAINTENANT UNE NOTION, alors qu'il servait de témoin
« sans notion » à l'épreuve et à la sonde : le témoin est devenu le Sudoku
(épreuve) et les nombres des pharaons (sonde).

**44. « L'application n'a pas démarré » : la cause est dans `sw.js`, et elle est réparée.**

Personne ne l'a demandé : c'est le harnais de bout en bout qui est tombé trois
fois de suite avant cette livraison, au rechargement du professeur — la panne
« intermittente » notée depuis le 27 novembre et relancée cinq fois. Cette fois
on l'a cherchée au lieu de la relancer.

- MESURÉ, un seul onglet, aucun instrument (`tools/sondeRechargements.mjs`) :
  6 à 9 rechargements sur 40 finissaient sur « L'application n'a pas démarré »
  dans un profil privé, 2 sur 40 dans un profil sur disque, 0 sur 60 sans
  service worker. Ce n'était donc ni le harnais, ni le serveur d'essai, ni les
  deux onglets : un élève qui rouvre AtoutMath pouvait tomber dessus.
- LA CAUSE : une réponse rendue telle quelle depuis le cache est lue APRÈS
  COUP par le navigateur ; quand cette lecture est coupée, il n'y a plus
  personne pour se rabattre sur le réseau, et un seul module perdu fait tomber
  tout le graphe des imports — sans une ligne rouge.
- LA RÉPARATION : le service worker lit le fichier EN ENTIER avant de le
  rendre ; une lecture qui casse devient un rejet, rattrapé par le réseau.
  0 panne sur 170 rechargements depuis. COÛT MESURÉ : la page est prête en
  830 ms au lieu de 575 (médianes).
- ÉCARTÉ, essai par essai : le message « garnir », les cinq cents ouvertures
  du cache, la copie de la page pendant le chargement.
- Deux épreuves gardent le geste (vues tomber sur l'ancien code), et le
  harnais dit maintenant ce qu'il voit s'il retombe.

CE QUE RÉMY DOIT SAVOIR : si un élève a déjà vu cet écran en rouvrant le
logiciel, c'était cela, et recharger suffisait. Le quart de seconde de plus au
démarrage est le prix de la réparation ; il se discute.

MESURÉ (v1278) : planches des 64 notions sans texte hors cadre ni recouvrement.

RECTIFICATION — le message du commit v1278 dit de boutEnBout : « au premier
passage, pour la première fois depuis le 27 novembre ». C'EST TROP DIRE, et ce
n'était pas mesuré : le harnais est passé du premier coup plusieurs fois entre-
temps (v1273, v1274, v1276, v1277). Ce qui est vrai : il était tombé trois fois
de suite juste avant, et il est passé du premier coup une fois sw.js réparé.
Un message de commit ne se réécrit pas sur une branche poussée ; la phrase
juste est ici.

DEUX SONDES S'APPUYAIENT SUR « Additions Mystères » COMME TÉMOIN SANS NOTION,
et sont tombées sur un logiciel sain quand le calcul de tête a reçu la sienne :
la sonde des diaporamas (corrigée dans la v1278) et celle de la galerie
(corrigée dans la v1279). Leur témoin est maintenant « Les Nombres des
Pharaons ».

**45. « Sur téléphone on ne voit presque rien » — l'écran d'entre-deux étapes.**

Rémy, 30 novembre, capture de son téléphone à l'appui (une séance ouverte par
`?code=…`, écran « Prochaine étape : L'Arrondi sur la Droite ») : « J ai envoyé
cela […] Sur téléphone on ne voit presque rien ».

CE QUE MONTRE SA CAPTURE : sous la phrase et la règle de la séance, DEUX
panneaux de pastilles — les quatre décors de fête, puis les dix-neuf mondes sur
trois lignes — et, tout en bas, une bande de carte où l'on devine « C'est
ici ! » et un titre coupé. Le choix du décor, qu'on fait une fois, occupe la
place de la carte, qu'on regarde à chaque étape.

MESURÉ AVANT (tools/sondeCarteAuTelephone.mjs, 390 × 700, le même parcours de
deux étapes) : les pastilles de décor prennent 208 px, la carte 178 px.

CE QUI CHANGE (v1280) : sur un écran étroit (moins de 768 px de large, ou
moins de 560 de haut — un téléphone couché), les pastilles de décor se rangent
derrière UN bouton, « 🎨 Décor ▾ », qui montre le décor en cours. On l'ouvre
pour en changer ; choisir le referme. La présentation (cinq pastilles) reste à
plat : elle tient sur la ligne du bouton. Sur un grand écran rien ne change —
pas de bouton, les rangées comme avant. Même chose dans « Mon Parcours », qui
porte la même barre.

MESURÉ APRÈS (tools/sondeCarteAuTelephone.mjs, 27 exigences) : à 390 × 700, le
décor prend 46 px au lieu de 208, la carte 339 px au lieu de 178 — ses deux
étapes se voient sans défiler, « C'est parti ! » aussi. Le bouton ouvre les 23
pastilles, sans débordement ; en choisir une change le décor et referme. À
1280 × 800 : aucun bouton, 23 pastilles sur une ligne de 44 px. Trois épreuves
gardent le code et la feuille de style, vues tomber deux fois.

CE QUE JE N'AI PAS TOUCHÉ, ET QUI SE VOIT SUR SA CAPTURE : la pastille
« v1275 » et la languette sombre à droite sont SES outils d'auteur (la palette
repliée) — un élève ne les a pas ; et l'en-tête (le nom de la séance, puis
quatre boutons sur une seconde ligne) prend 140 px au téléphone, sur tous les
écrans de jeu. C'est une autre décision que celle du décor : à lui de dire.

LES SONDES LONGUES DE LA v1279, pendant ce temps : la tablette hors ligne passe
(0 erreur — la lecture entière du cache n'a rien cassé hors ligne) ; la galerie
passe (64 pages de cours, 64 règles, 269 étapes, aucune plus haute qu'une
feuille) ; les rechargements, 0 panne sur 80 (40 en profil privé, 40 sur
disque), prêts en 832 et 872 ms de médiane. La sonde animée des 64 diaporamas
a été interrompue deux fois par un commit (elle dure vingt-cinq minutes par
largeur) : elle repart après celui-ci.

**46. « Comment ça les 64 règles à retenir ? » — puis : « Oui fais moi une seule feuille qui les liste toutes ».**

Rémy, 30 novembre. J'avais écrit « les 64 règles "À retenir" : c'est votre
cours » sans dire ce que c'était. Ce sont les textes que J'AI rédigés, un par
notion, et qui s'impriment dans l'encadré en haut de chaque page de cours ;
ils ne s'affichent nulle part ailleurs. Il ne peut pas les relire en
feuilletant 64 pages : il lui faut la liste.

LA SONDE ANIMÉE DES 64 DIAPORAMAS A FINI, seule, sur la v1280 : à 1280 comme à
390, 64 notions, 269 vues, 139 exigences, aucun échec — aucun texte hors du
cadre, « Terminé » referme, 0 erreur de page, 0 fenêtre native.

**47. Une relecture des 64 règles par Gemini, transmise par Rémy.**

Rémy, 30 novembre : « retour ce gemini », suivi de la relecture de la feuille
des règles. Deux familles : trois « coquilles » (une ligne parasite entre les
règles 17 et 18 ; un « + » à la place du « ÷ » à la règle 62 ; des symboles
qui disparaissent aux règles 15, 43 et 59) et cinq imprécisions mathématiques
(règles 6, 9, 13, 36, 38).

C'EST UNE RELECTURE, PAS UN ORDRE : chaque point se vérifie dans la source et
sur la feuille rendue avant d'être corrigé — un lecteur de PDF lit le TEXTE
extrait, pas la page.

LES TROIS « COQUILLES » N'EN SONT PAS — vérifié dans la source et dans le
texte du PDF (`pdftotext`) : le « ÷ » de la règle 62, le « × » de la 15, le
« ∩ » de la 43, le « ÷ » de la 59, « π » et « 10³ » y sont tous ; et la
« ligne parasite entre 17 et 18 » est la note de l'en-tête, en haut à droite
de la feuille, que la lecture en colonnes a glissée au milieu du texte. Gemini
le disait d'ailleurs lui-même pour la 62 : « si ce n'est pas un artefact de
lecture ». C'en était un.

LES CINQ IMPRÉCISIONS, ELLES, SONT JUSTES, et corrigées (v1282) :
  · 6, additionner des relatifs — le cas des signes contraires manquait à la
    règle (les images, elles, le montraient déjà : (−2) + 5 et 4 + (−6)) ;
  · 9, le périmètre — « il se mesure en cm » devient « avec des longueurs en
    cm, il s'exprime en cm ; une aire, en cm² » ;
  · 13, la multiplication — « couper un produit en deux » devient « décomposer
    un facteur : 7 × 6 = 5 × 6 + 2 × 6 », ce que montre la quatrième image ;
  · 36, diviseurs et PGCD — « tout entier SUPÉRIEUR OU ÉGAL À 2 se décompose »,
    et « le PRODUIT des facteurs premiers communs est leur PGCD » ;
  · 38, l'opposé et les parenthèses — la règle ne disait rien des parenthèses
    que son titre annonce : ajouté, avec les exemples de la quatrième image.
ET UNE SIXIÈME, QU'IL N'AVAIT PAS RELEVÉE, de la même famille que la 36 : « un
nombre premier n'a que deux diviseurs » laissait passer 1 ; c'est maintenant
« a exactement deux diviseurs », dans la règle et sous l'image.

MESURÉ : les six règles tiennent sous la limite (303 caractères au plus pour
330) ; la galerie repasse — 64 pages de cours, aucune plus haute qu'une
feuille ; la feuille des règles tient toujours sur un recto verso.

**48. « je ne trouve pas et aussi un autre point , il y a deux roues de paramètres en haut ».**

Rémy, 30 novembre, capture de son écran d'ordinateur en v1282 (mode
professeur, « Préparer », onglet « Mes parcours ») : il ne trouve pas « Les
notions en images », que j'avais dit être dans le menu ☰ ; et la barre du haut
porte DEUX roues dentées — une à gauche des trois points, une à droite du
plein écran.

CE QUE J'AI TROUVÉ (tools/sondeBarreDuHaut.mjs, 2000 × 990, professeur) :

- « LES NOTIONS EN IMAGES » : JE LUI AVAIS INDIQUÉ LE MAUVAIS BOUTON. Elle
  n'est pas sous ☰ — ce bouton replie le tiroir de gauche et n'ouvre aucun
  menu — mais sous « ⋯ » (« Autres outils »), entre « Sauvegarder / Restaurer »
  et « Quitter le mode professeur ». J'avais écrit « menu ☰ » dans deux
  réponses sans l'avoir cliqué : le commentaire d'index.html dit « le menu », et
  j'ai mis le dessin du mauvais. Vérifié cette fois au clic : « ⋯ » la montre,
  et la galerie s'ouvre.
- LES DEUX ROUES : « Affichage : contraste et couleurs » à 1763 px, et
  « Paramètres d'affichage » à 1881 px — le même dessin, presque le même nom,
  deux fenêtres différentes. La première est la « petite roue d'option » qu'il
  avait demandée ; je l'avais ajoutée à côté d'une roue qui existait déjà (les
  notations : marque des points, signe ×) sans voir qu'il y en aurait deux.

CE QUI CHANGE (v1283) : UNE SEULE ROUE dans la barre du haut. Celle des
notations en sort ; sa fenêtre s'ouvre depuis le panneau de la roue qui reste,
par un bouton « Points, signe × : autres réglages… ». Rien n'est perdu, pour
l'élève comme pour le professeur. Pendant un exercice, la roue de l'en-tête du
jeu ne propose pas ce bouton : on n'ouvre pas une fenêtre de réglages par-
dessus une question posée.

MESURÉ APRÈS (22 exigences, à 1440 × 900 et 390 × 844) : une seule roue dans la
barre ; son panneau offre « autres réglages », à l'écran ; il ouvre la fenêtre
des notations et se referme ; « ⋯ » montre « Les notions en images » et la
galerie s'ouvre ; la roue de l'exercice ouvre son panneau sans ce bouton ;
0 erreur de page, 0 fenêtre native. La sonde de la roue d'affichage repasse.
Trois épreuves gardent le tout, vues tomber deux fois.

RESTE À LUI DE DIRE : « ⋯ » est-il le bon endroit pour la galerie ? Il l'a
cherchée deux fois sans la trouver, et a proposé l'atelier.

**49. « on pourrait avoir des apercus pour automatisme et session express ».**

Rémy, 1er décembre, capture du bandeau de « La classe » (« En ce moment :
Puissances — triangle », puis les boutons « Ne plus rien imposer »,
« ⚡ Session express » et « 📝 Épreuve d'automatismes »). Les deux derniers
lancent quelque chose chez TOUTE la classe en un clic ; il veut pouvoir
regarder avant.

CE QUE « APERÇU » VEUT DIRE ICI : voir la séance COMME UN ÉLÈVE, sans la donner
à personne. C'est le sens du mot partout ailleurs dans le logiciel (l'aperçu
d'une étape, dans « Préparer »).

AVANT : « ⚡ Session express » lançait chez toute la classe en un clic — c'est
sa raison d'être, « je clique session express et hop » — et l'on ne savait
quels jeux partaient qu'une fois partis. La fenêtre des automatismes montrait
déjà les dix QUESTIONS ; elle ne montrait pas l'ÉCRAN que l'élève aura.

CE QUI CHANGE (v1284) :
- SESSION EXPRESS — un bouton « 👁 Aperçu » collé au bouton de lancement, qui
  reste à un clic. Il ouvre la liste des jeux qui partiront (les mêmes : une
  seule fabrique pour l'aperçu et le lancement, et elle ne tire rien au
  hasard), avec « 👁 Voir comme un élève » et « ⚡ Lancer pour la classe ».
- ÉPREUVE D'AUTOMATISMES — dans sa fenêtre, « 👁 Voir comme un élève » joue le
  MÊME sujet (mêmes thèmes, mêmes clefs, même graine). La fenêtre se cache et
  revient intacte, « Lancer » sous la main.
- DANS LES DEUX CAS : rien n'est donné à la classe, rien n'est écrit, et l'on
  revient d'où l'on vient en quittant.

DEUX CHOSES APPRISES EN LE MESURANT (tools/sondeApercusDeClasse.mjs) :
- avec le réglage « essai » du professeur, l'aperçu de la session express
  s'ouvrait DANS le premier jeu, sans la carte où l'élève choisit le sien — un
  essai de professeur saute la carte. « Comme un élève » se joue donc « sans
  trace », pas « en essai » ;
- quitté par la croix rouge, l'aperçu ne revenait nulle part : la croix
  n'appelle pas la sortie du meneur. Le piège était déjà écrit deux fois dans
  le dépôt (la boîte à jeux, l'écran de séance) ; on écoute la couche de jeu
  disparaître.

MESURÉ APRÈS (25 exigences, classe « 6e B » du site d'essai) : le bouton
« Aperçu » à l'écran, à 3 px de « Session express » ; trois jeux listés ;
ouvrir l'aperçu ne donne rien à la classe (lu AU SERVEUR) ; « Voir comme un
élève » ouvre la séance avec ces jeux-là, tous ouverts ; un jeu s'ouvre ; en
quittant on revient à l'aperçu ; « Lancer pour la classe » lance et montre le
code ; pour l'épreuve, l'écran de départ de l'élève (dix questions, noté sur
10), puis sa copie ; la fenêtre revient avec le même sujet ; 0 tentative
écrite au journal du professeur ; 0 erreur de page, 0 fenêtre native. Les
sondes de la session express et des automatismes de classe repassent. Quatre
épreuves gardent le tout, vues tomber deux fois.

**50. « tu pourrais me maquette différents design pour cette partie. Qqch me dérange ».**

Rémy, 1er décembre, capture de « Le direct » d'une classe (4A, 30 élèves) : le
bloc des commandes — « Mettre la classe en pause », « Fermer le catalogue »,
« Tout ouvrir », « 10 min », le mot à la classe —, puis la rangée d'onglets
(À la maison, Défi de la classe, Le plateau, Jeux vifs, Compte à rebours,
Calculatrice, Bac à sable, La liste, Le mot au tableau) et le panneau de
l'onglet ouvert. Il ne dit pas CE qui le dérange : il demande des maquettes
pour le trouver. On ne touche donc pas au code avant qu'il ait choisi.

**51. « idem pour la fiche de parcours ».**

Même jour, capture de la fenêtre « Fiche du parcours » : deux cases en tête,
la ligne de compte (« 666 questions · 667 grilles · 175 pages »), puis le
bloc « Papier, numéros et corrigé » — format, impression, présentation,
couleur du filet, couleur de l'alternance, champs remplissables, numéros,
corrigé, solutions, colonnes. Des maquettes aussi.

**52. La fiche coupe une question : « Combien de trousses » sans sa fin.**

Rémy, même jour, en recopiant sa fiche (« Exercice 9 — Problèmes de PGCD et
de PPCM ») : « Un libraire a 9 stylos et 12 cahiers. Il fait des trousses
TOUTES IDENTIQUES, sans rien laisser.Combien de trousses » — puis le numéro
suivant. « Pour le poly tu mets cela mais la question n'est pas finie. Combien
de trousses identiques peut-il faire au maximum ? » Sa copie montre aussi
« au maximum ? » remonté à côté de la consigne, et « laisser.Combien » collés.

**53. « tu peux peut être écrire les bornes et le lettres plus grandes ».**

Même jour, capture de la fiche « Exercice 23 — Ranger, et le Mot Apparaît » :
les bornes des trois droites (0 et 10, 0 et 1, 1 et 2) et les lettres dans les
pastilles (P, E, S, I, L) sont minuscules à côté du titre de l'exercice.

**54. « par la peine de deux lignes car la réponse est + ou - ».**

Même jour, capture de la fiche « Exercice 33 — Réflexe des Signes » : chaque
question (« Signe de (−8) + (−2) : ») est suivie d'une ligne de pointillés
entière, sur une seconde ligne. La réponse tient en un signe.

**55. « pour les kakuro , il fuadrai mettre les lignes verticals et horizontales en gris (comme l'image 2) ».**

Rémy, 1er décembre, deux captures. La première, sa fiche (« Exercice 84 —
Kakuro ») : les cases noires forment un seul aplat, traversé de longues
diagonales blanches ; on ne voit plus où finit une case noire et où commence
la suivante. La seconde, un Kakuro du commerce : chaque case noire a son bord
— des traits GRIS, verticaux et horizontaux — et sa propre diagonale.

**56. « on ne comprends rien sur le poly et une illustration (optionnelle) serait bien » — Le Pont et la lampe.**

Rémy, 1er décembre, capture de sa fiche (« Exercice 91 — Le Pont et la
lampe ») : sous la consigne, chaque question tient en « Léa 1 · Tom 2 · Zoé 5 ·
Noé 10 », puis « Deux au plus, et la lampe revient. Objectif : 17 min. ».
Rien ne dit que les nombres sont des MINUTES pour traverser, ni où écrire ;
et aucun dessin. Il veut qu'on comprenne, et un dessin qu'on puisse couper.

**57. « idem pour le loup le chou et la chèvre ».**

Même jour : la fiche de « La Traversée », même défaut, même demande.

**58. « en couleur pour le poly, ca ne change pas grand chose […] il faudrait un vrai contraste en noir et blanc et couleur ».**

Rémy, 1er décembre : « en couleur pour le poly, ca ne change pas grand chose,
les pentaminos par exemple restent noir et blanc, il faudrait un vrai
contraste en noir et blanc et couleur ». Le réglage « Impression » de la fiche
(noir et blanc / couleur) ne se voit pas assez sur la feuille.

RECTIFICATION — le message du commit v1284 dit : « MESURÉ AVANT DE COMMITTER
(sur une copie figée de cet arbre) : npm test 6259 / 6259 ». C'EST FAUX TEL
QU'ÉCRIT. J'ai lu les fichiers de verdict du passage PRÉCÉDENT (le harnais de
bout en bout et l'API y étaient verts, les épreuves à 6258 sur 6259) pendant
que le nouveau passage tournait encore, puis j'ai supprimé la copie sous lui.
Ce qui était vrai à ce moment : une seule épreuve tombée sur ce code, corrigée
(l'épreuve, pas le code) et repassée seule. Le passage complet a été relancé
sur le commit poussé aussitôt la faute vue ; son verdict est noté plus bas.

**59. « pour l'énigme des cavaliers sur le poly, dessine des cavaliers ».**

Rémy, 1er décembre. La fiche de « L'énigme des cavaliers » ne dessine pas la
pièce d'échecs : il veut de vrais cavaliers sur la feuille.

LE VERDICT FRAIS de la v1284, relancé sur le commit poussé (5359361), anciens
fichiers effacés d'abord : npm test 6259 / 6259 ; testApi 630 vérifications ;
boutEnBout « fenêtres natives et erreurs de page : 0 », « TOUT SE
SYNCHRONISE ». La phrase du commit est donc vraie APRÈS coup ; elle ne l'était
pas au moment où je l'ai écrite.

#### CE QUI A ÉTÉ FAIT POUR LES REMARQUES 52 À 59 — la feuille imprimée, v1285

L'OUTIL D'ABORD : `tools/ficheParcoursEnPdf.mjs` fabrique le PDF d'une « Fiche
du parcours » (pas celle d'un exercice seul : ce n'est pas le même code), le
texte qu'on en extrait et ses pages en images. Il règle l'encre (`--encre=`)
et la case des dessins (`--dessins=non`) dans la fenêtre, comme Rémy.

**La question de PGCD « pas finie » — ce n'était pas une ligne coupée.**
CHERCHÉ D'ABORD AU MAUVAIS ÉTAGE : en liste, en tableau, zébré, à une, deux et
trois colonnes, la question sortait entière. Son copier-coller disait pourtant
la vérité, et dans l'ordre : la consigne, PUIS « au maximum ? », puis des
questions arrêtées à « Combien de trousses ». C'est `degagerLePrefixe`
(core/fiche.js) : quand toutes les questions tirées finissent pareil, la fin
commune monte dans la consigne — et elle avançait jusqu'au premier début de
MOT, sans exiger de séparateur. « …trousses au maximum ? », « …sachets au
maximum ? » : la queue commune était « s au maximum ? ».
  MESURÉ AVANT, sur la vraie feuille (six problèmes de paquets) : consigne
  « Lis bien, écris ton calcul, puis la réponse. au maximum ? », six questions
  finissant par « Combien de sachets » ou « Combien de trousses ».
  MESURÉ SUR LE CATALOGUE (135 exercices à fiche écrite, 40 tirages de six) :
  dix-neuf exercices pouvaient perdre ainsi un bout de question — « 29 dizaines
  | de mille = ? », « Combien | de cubes en tout ? », « Écris | l'abscisse de
  chaque point. », « Quelle | affirmation est vraie ? ».
  LA RÈGLE, maintenant : une fin commune commence après un vrai séparateur (ou
  derrière un nombre seul : « 24 | est-il pair ou impair ? » se dégage
  toujours) ; elle tient en une phrase ; elle est faite de mots ; la question
  d'une histoire de deux phrases reste avec l'histoire ; des questions toutes
  identiques ne perdent rien.
  MESURÉ APRÈS : quatorze de ces exercices gardent leur question entière, sept
  dégagent toujours une vraie consigne (parité, priorités, « OUI ou NON ? »,
  Python, cf-ensemble). Sept épreuves neuves, six vues tomber sur l'ancien code
  (la septième garde ce qui ne devait pas casser).
  JE N'AI PAS repris sa formulation « Combien de trousses identiques peut-il
  faire au maximum ? » : la question du générateur était entière, c'est la
  feuille qui la coupait. S'il la préfère, c'est une ligne à changer.

**Ranger, et le Mot Apparaît** — bornes en gras, une fois et demie plus
grandes (12 points au plus) ; lettres à 1,2 fois le rayon de leur rond (13
points au plus). Vu sur la page.

**Réflexe des Signes** — la réponse de papier est « + » ou « − », plus
« positif » / « négatif ». Et ça ne suffisait pas : MESURÉ dans la page, à
trois colonnes, il restait 7,99 mm derrière « Signe de (-5) + (+7) : » pour 8
exigés. L'énoncé de papier perd ses deux-points (9,9 mm). Six questions
tenaient sur quatre lignes de feuille, elles en prennent deux.

**Kakuro** — chaque case noire cernée de gris (94a3b8), diagonale du même
gris, dans l'aperçu et dans le PDF. Vu sur la page, à côté de son image 2.

**L'énigme des cavaliers** — la silhouette de l'écran, relevée en polygone :
un cavalier plein, un cavalier creux. La consigne dit « la case foncée ».

**Le Pont et la lampe, La Traversée** — refaits. Avant : « Léa 1 · Tom 2 · Zoé
5 · Noé 10 », « Deux au plus, et la lampe revient. Objectif : 17 min. », sept
lignes « 1. → ». Maintenant : un dessin (la nuit, ceux qui attendent avec
« 1 min » sous leur prénom, la lampe, le pont, l'arrivée ; ou la rive, les
étiquettes, la barque et celui qui rame), la règle en phrases, « Objectif :
tout le monde est passé en 17 min, pas une de plus. », un tableau « aller → »
/ « retour ← » avec l'entête « Qui traverse ? » et une colonne « Temps … min ».
La consigne du haut dit la nuit, la lampe unique et la règle — en 154 signes :
ma première version en faisait 343, et l'épreuve des énoncés courts (« plus
court, vraiment sans exception », plafond 160) l'a refusée au premier passage
des harnais. Qui met combien, et l'objectif, sont dans la case.
  LE DESSIN EST OPTIONNEL : case « Illustrer les énigmes », dans « Papier,
  numéros et corrigé », offerte seulement si la feuille porte une énigme. Sans
  lui la case redevient carrée et les temps s'écrivent en toutes lettres.
  UNE SEULE DESCRIPTION, DEUX INTERPRÈTES : la case est décrite une fois en
  formes ; l'aperçu et le PDF la traduisent. Une épreuve exige qu'ils écrivent
  les mêmes mots, corrigé compris.
  VU ET CORRIGÉ EN ROUTE : à 1,2 de haut, deux rangées ne tenaient plus sur la
  page (quatre énigmes, quatre pages à moitié blanches) → 1,12. Les rives de
  la Traversée étaient deux grands rectangles vides → des dalles.

**La couleur** — `tools/couleurDesFiches.mjs` compte les rendus qui n'écrivent
que du noir et du gris : leurs quatre encres donnent la même feuille. MESURÉ
AVANT ce lot : les pentaminos, les cavaliers, le Pont, la Traversée en étaient.
De vraies teintes maintenant, en « Couleur » et en « Affiche » seulement :
pentaminos (la teinte de chaque pièce à l'écran, corrigé colorié), cavaliers
(bleu plein, creux cerné d'orange, damier de bois), Pont et Traversée (nuit
bleue, lune, eau, rives, un personnage par teinte), « Ranger » (une teinte par
droite), Kakuro (indigo). En noir et blanc, rien ne change.
  CE QUI RESTE, ET JE LE DIS : 47 rendus de grilles n'écrivent encore que du
  noir et du gris. Beaucoup à raison (Sudoku, mots croisés) ; d'autres
  gagneraient à la couleur (Colorier par les Nombres, Hashi, Serpents,
  Puissance 4, Thalès, les angles, les intervalles). À choisir avec lui.

`tools/sondeFichesDuPoly.mjs` passe par la fenêtre du professeur : la case,
décochée puis recochée, l'encre, une feuille sans énigme — TOUT PASSE, zéro
erreur de page.

### 60. Les maquettes : « Le E mais j hésite entre le A et le C » — 1er décembre

Rémy, devant les sept maquettes (commandes de « Le direct » : A à D ; fenêtre
« Fiche du parcours » : E à G) : « C est quoi ton point de vue sur les
maquettes ? Tu prendrais quoi », puis : « Le E mais j hésite entre le A et le C ».

DÉCIDÉ : E pour la fiche — la feuille d'abord, les réglages dans une colonne.
PAS ENCORE DÉCIDÉ : le direct. Je lui ai proposé C sur un écran large et A
quand la fenêtre est étroite (ce sont les mêmes commandes, en colonne ou en
bandeau). On ne touche pas au direct avant sa réponse.

#### CE QUI A ÉTÉ FAIT POUR LA MAQUETTE E — la fenêtre « Fiche du parcours », v1286

MESURÉ AVANT (`tools/sondeFenetreDeLaFiche.mjs`, réglages dépliés comme sur sa
capture) : la feuille commençait à 697 px sur 900 et l'on en voyait 203 px —
23 % de l'écran ; à 1280 × 720, 69 px (10 %), et le menu « Impression » n'était
plus visible en même temps qu'elle.

FAIT : à partir de 1180 px de large (et 620 de haut), la fenêtre est en deux
colonnes. À gauche, les réglages en quatre groupes nommés — Les questions, Le
papier, La présentation, Le corrigé —, un par ligne, dans une colonne qui
défile seule. À droite, la feuille sur toute la hauteur. « Télécharger le
PDF » est en haut à droite, toujours à l'écran. Le repli « Papier, numéros et
corrigé » n'existe plus dans cette disposition : tout est là.

MESURÉ APRÈS : 78 % de hauteur de feuille visible à 1920 × 1080, 76 % à
1440 × 900, 72 % à 1280 × 720 ; la feuille garde ses 700 px de large ; passer
en couleur la redessine sous les yeux, sans défiler.

CE QUI NE CHANGE PAS : sous 1180 px, la fenêtre s'empile comme avant (mesuré à
1024 × 768 et 390 × 844). Aucun identifiant n'a bougé ; « Champs
remplissables » a rejoint le papier.

VU ET CORRIGÉ EN ROUTE : le premier bloc se mettait sur deux colonnes et
coupait « D'autres questions » (`flex-wrap`, juste en bandeau, faux en
colonne) ; les titres de groupe coûtaient 71 px au-dessus de la feuille sur
un écran étroit — ils n'existent plus qu'en colonne.

CE QUE JE N'AI PAS FAIT : les deux autres fenêtres d'impression (la fiche d'un
exercice seul, la fiche de questions) gardent leur disposition. Il a demandé
celle du parcours ; les deux autres se font de la même façon s'il le veut.
Et les pastilles « Couleur du filet » restent visibles quand la présentation
est « En liste », où elles ne servent pas — c'était déjà le cas.

Cinq épreuves (`tests/ficheEnColonne.test.mjs`), chacune vue tomber.

LE VERDICT DE LA v1286, et il a fallu deux passages. PREMIER : npm test 6282 /
6282, testApi 630, boutEnBout TOMBÉ — « page.waitForFunction: Timeout », l'élève
n'atteignait pas sa première question. Relancé seul trois fois : vert trois
fois. La cause est dans le harnais (une seule passe sur les boutons de départ,
0,9 s après le lancement), pas dans la fenêtre de la fiche ; il attend
maintenant une condition et dit ce que l'écran montrait. SECOND passage, sur
l'arbre committé : 6282 / 6282, 630 vérifications, « fenêtres natives et
erreurs de page : 0 », « TOUT SE SYNCHRONISE ».

### 61. « Ça ne reste pas trop lourd niveau option pour le poly ? » — 1er décembre

Rémy, après avoir choisi E : « Ah mais oui c est parfait le À pour large et C
pour petit / Ça ne reste pas trop lourd niveau option pour le poly ? / Et puis
je trouve que couleur de filet ne veut rien dire. Comment fait on alors pour
réduire est ce que l on fait des accordéons d option ou autre ».

LE DIRECT : il écrit « A pour large et C pour petit », l'inverse de ce que je
proposais (C en large, A en étroit). Je le lis comme une inversion — C est une
colonne, elle ne tient pas sur un petit écran — et je le lui ai dit. À confirmer.

LA FICHE : trop lourde, oui — quatorze réglages au même niveau. Proposé : ne
montrer que ce qui s'applique, renommer « Couleur du filet », replier les
réglages rares derrière un seul titre qui dit lesquels ne sont pas à leur
valeur habituelle.

#### CE QUI A ÉTÉ FAIT POUR LA REMARQUE 61 — alléger la colonne, v1287

MESURÉ AVANT (fenêtre de 1440 × 900, présentation « En liste ») : QUINZE
commandes visibles dans la colonne, haute de 796 px pour 627 d'écran — elle
défilait.

UN DÉFAUT TROUVÉ EN CHEMIN, qui explique une partie de « ne veut rien dire » :
« Couleur du filet » et « Couleur de l'alternance » restaient affichées « En
liste », où il n'y a ni trait ni ligne teintée. Le script les cachait bien
(`hidden`), la feuille de style les remontrait (`.st-champ { display: flex }`).
Les deux menus voisins disparaissaient, eux. Corrigé pour les trois fenêtres
d'impression et la roue d'un exercice.

FAIT :
  · ce qui ne s'applique pas ne se montre pas — les couleurs n'apparaissent
    qu'« En tableau », la teinte d'une ligne sur deux qu'en zébré ;
  · « filet » n'est plus écrit : « Épaisseur des traits », « Couleur des
    traits », « Teinte d'une ligne sur deux » ;
  · UN repli « Réglages rares » : proposer les réponses, champs remplissables,
    numéros, ne pas couper un exercice. Replié, son titre NOMME ceux qui ne
    sont pas à leur valeur habituelle (« champs remplissables · numéros par
    exercice ») ;
  · restent visibles : mode interrogation, d'autres questions, format, encre,
    illustrer les énigmes (quand il y en a), présentation, et les trois
    réglages du corrigé, ENSEMBLE.

LE CORRIGÉ, ET UNE ÉPREUVE QUI A EU RAISON CONTRE MOI. J'avais replié
« Solutions » et « Colonnes » en laissant « Corrigé » dehors. Au passage des
harnais, `ficheDirecte.test.mjs` est tombée : « LE CORRIGÉ SE RÈGLE EN UN SEUL
ENDROIT » — elle garde sa remarque d'octobre, « pour la fiche du parcours,
j'ai l'impression d'avoir du doublon ». Je refaisais exactement ce doublon. Les
trois sont revenus ensemble.

PAS D'ACCORDÉON PAR GROUPE, et je lui ai dit pourquoi : fermé, il cache
l'état, on l'ouvre pour vérifier, et l'on retombe sur les « doublons ».

MESURÉ APRÈS : NEUF commandes visibles (sept sans corrigé), la colonne tient à
l'écran sans défiler (1440 × 900 et 1920 × 1080). Sur un écran étroit, réglages dépliés, la
feuille remonte de 653 à environ 400 px à 1024 × 768 : elle se voit.

CE QUE J'AI DÉCIDÉ SANS LUI, et qu'il peut défaire d'un mot : « Proposer les
réponses » est passé dans les réglages rares. S'il s'en sert souvent, il
remonte.

`tools/sonde.mjs` : `deplier` ouvre maintenant les replis emboîtés, du plus
proche au plus lointain. Quatre épreuves de plus dans
`tests/ficheEnColonne.test.mjs`, chacune vue tomber.

LE VERDICT, en deux passages. PREMIER : npm test 6285 / 6286 (l'épreuve du
corrigé, ci-dessus), testApi 630, boutEnBout vert. SECOND, sur l'arbre committé :
6286 / 6286, 630 vérifications, « fenêtres natives et erreurs de page : 0 »,
« TOUT SE SYNCHRONISE ».

#### CE QUI A ÉTÉ FAIT POUR LE DIRECT — C sur un grand écran, A sinon, v1288

SON MESSAGE DISAIT « A pour large et C pour petit » ; je l'ai lu comme une
inversion (C est une colonne, elle ne tient pas sur un petit écran), je le lui
ai écrit, et j'ai fait C en large, A en étroit. S'il voulait l'autre sens, il
faudra y revenir.

MESURÉ AVANT (`tools/sondeCommandesDuDirect.mjs`, 1440 × 900, en lignes) : une
barre de 1388 × 175 px au-dessus de la liste, le premier élève à 497 px ;
treize boutons, AUCUN plein ; neuf onglets portant chacun son pictogramme.

MES MAQUETTES ÉTAIENT FAUSSES SUR UN POINT, et je le lui dis : j'y avais
dessiné quatre ou cinq outils. Il y en a NEUF — À la maison, Défi de la classe,
Le plateau, Jeux vifs, Compte à rebours, Calculatrice, Bac à sable, La liste,
Le mot au tableau. Et je n'ai PAS sorti « À la maison » des onglets comme la
maquette A le montrait : une épreuve garde les outils de l'heure comme « de
vrais onglets », nommés un par un, et c'est l'écran qu'il a le plus corrigé.

FAIT :
  · la pause est le SEUL bouton plein de la barre ; le mot à la classe la suit ;
  · le catalogue et « tout ouvrir » sont des interrupteurs, dont le nom ne
    change plus (« Catalogue fermé », allumé ou éteint) ;
  · les neuf outils se nomment, sans image ; leur état reste en ambre ;
  · à partir de 1180 px, en lignes, la barre est une colonne de 300 px à
    droite de la liste, qui reste à l'écran quand on défile ; ses outils y
    sont une liste, le nom à gauche, l'état à droite — le dessin du téléphone ;
  · en dessous, c'est le bandeau (A) ; en tuiles, rien ne change : la barre
    reste en bas, à portée de pouce.
Les crochets n'ont pas bougé : ce sont les mêmes gestes.

MESURÉ APRÈS : à 1440 × 900, la colonne fait 300 px et le premier élève est à
318 px (497 avant) ; un bouton plein ; deux interrupteurs qui disent leur
état. À 1024 × 768 et 390 × 844, la barre est au-dessus, rien ne déborde. La
pause se pose et se lève, un outil ouvre son panneau, aux trois tailles.

CE QUE JE N'AI PAS RÉGLÉ : sur un téléphone, en lignes, la barre fait 626 px
de haut et le premier élève est à 1178 px. C'était déjà le cas ; les tuiles y
sont la bonne forme (la barre y est en bas).

SONDES EXISTANTES REPASSÉES : toutOuvrir (elle exigeait le mot « Refermer »
sur le bouton — je l'avais retiré, il est revenu), fermeHorsSeance,
piloteAuDoigt, murDeLaClasse : vertes. chronoQuiFinit jetait déjà avant ce
changement (vérifié en remettant l'ancien code) : notée aux frictions.

Cinq épreuves (`tests/commandesDuDirect.test.mjs`), chacune vue tomber.

### 62. « Oui je pense qu il faut absolument de la cohérence » — 1er décembre

Je lui demandais si les deux autres fenêtres d'impression — la fiche d'un
exercice seul, la fiche de questions — devaient prendre la disposition E comme
celle du parcours. Rémy : « Oui je pense qu il faut absolument de la
cohérence ». Les trois fenêtres doivent donc se ressembler : la feuille
d'abord, les réglages dans une colonne, les mêmes noms de groupes, le même
repli des réglages rares.

#### CE QUI A ÉTÉ FAIT POUR LA REMARQUE 62 — les trois fenêtres d'impression, v1289

FAIT : la fiche d'exercices et la fiche à imprimer ont la disposition de la
fiche du parcours. À partir de 1180 px de large : les réglages dans une
colonne à gauche, la feuille à droite sur toute la hauteur, « Télécharger le
PDF » en haut à droite. Les mêmes noms de groupes — Le papier, La
présentation, Le corrigé — et le même repli « Réglages rares », qui nomme ce
qui n'est pas à sa valeur habituelle.

UNE SEULE RÈGLE POUR LES TROIS : la condition « en colonne » est écrite une
fois (`ui/repli.js`), et chaque règle de la feuille de style nomme les trois
fenêtres ensemble. Une épreuve refuse une règle qui en oublierait une.

DANS LA FICHE D'EXERCICES : le corrigé est maintenant en un seul endroit
(« Corrigé » était en haut du repli, « Solutions » et « Colonnes » en bas —
le doublon qu'il avait signalé sur le parcours existait ici aussi) ;
« Proposer les réponses », « Champs remplissables » et « Numéroter les
questions » sont des réglages rares. DANS LA FICHE À IMPRIMER : « Champs
remplissables » est un réglage rare — il n'y en a qu'un.

MESURÉ (`tools/sondeTroisFiches.mjs`, 1440 × 900) : dans les trois, la feuille
commence à 129 px et l'on en voit 682 — 76 % de l'écran ; le bouton du PDF est
au même endroit, à (1126, 76). À 1024 × 768 et 390 × 844, les trois
s'empilent, rien ne déborde.

CE QUE J'AI RESPECTÉ SANS LE CHANGER : l'atelier emprunte des blocs entiers de
réglages à ces deux fenêtres, en les nommant ; les noms n'ont pas bougé. Une
fenêtre DÉTACHÉE garde son repli : elle est petite, on n'y ouvre pas de force
les réglages.

CE QUE JE N'AI PAS MESURÉ : l'atelier avec la fiche ouverte à côté. Les
épreuves qui gardent ses emprunts passent ; je ne l'ai pas ouvert à l'écran.

OUTILS : trois outils cochaient « Champs remplissables » sans ouvrir son
repli ; adaptés (ficheEnPdf, polyDu12Octobre) ou déjà bons (champsSurLeVraiPdf).
`polyDu12Octobre` expire par ailleurs en attendant son téléchargement — déjà
sur la v1285, vérifié dans une copie à part : ce n'est pas ce changement.

Trois épreuves de plus dans `tests/ficheEnColonne.test.mjs`, vues tomber.

### 63. « sur grand écran la partie droite est trop petite et regarde comment c'est moche à droite » — 1er décembre

Rémy, capture du direct en v1289 (une vraie classe, le défi ouvert dans la
colonne) : « en fait sur greand ecran la partie droite est trop petite et
regarde comment c'est moche à droite. On pourrait réduire à gauche et
réoganiser à droite. » Sur sa capture : le menu « 1. Les carrés parfaits »
déborde de la colonne, les réglages du défi s'empilent un par ligne à des
largeurs différentes, et la liste des élèves garde un grand vide au milieu.

### 64. « tu dessine des rtectangles et non des lignes et surtout ca déborde » — 1er décembre

Capture de la fiche du parcours en présentation « En tableau » (exercices 129
et 130, des égalités de fractions) : « Dans les présentations en tableau, tu
dessine des rtectangles et non des lignes et surtout ca déborde ». Chaque
question est une boîte ; la dernière rangée, incomplète, s'arrête au milieu ;
et le tableau dépasse du bandeau de l'exercice, à gauche comme à droite.

### 65. « La couleur des traits ne change rien. » — 1er décembre

Même fenêtre : le réglage « Couleur des traits » n'a pas d'effet visible.

### 66. « Ce serait bien quand on met champs remplissables de voir les champs » — 1er décembre

Quand il coche « Champs remplissables », il veut les voir sur l'aperçu.

### 67. Les lignes du parcours, dans « Préparer » — 1er décembre

Capture de la liste des étapes d'un parcours (« 1. Des Lettres aux Chiffres »,
« ✔ 1/6 », flèches, œil, roue, copie, corbeille ; dessous : niveau, chapitre,
durée, une barre rayée) : « pareil pour le parcours on pourrait revoir les
lignes qui sont hautes et toutes les infos ne sont pas utiles, tu me fias une
maquette ». UNE MAQUETTE : on ne touche pas au code avant qu'il choisisse.

### 68. « pour les fractions pour le poly, ce n'est carrément pas centré verticalement » — 1er décembre

Pendant que je corrigeais le tableau (64) : « mias pour les fractions pour le
poly, ce n'est carrément pas centré verticalement ». Dans une case de tableau,
la fraction est collée en bas — sur le PDF, le dénominateur est même barré par
le trait de la rangée — et un grand blanc reste au-dessus d'elle.

#### CE QUI A ÉTÉ FAIT POUR LES REMARQUES 63 À 66 ET 68 — le direct et la fiche en tableau, v1290

**63, le direct sur un grand écran.** La colonne des commandes passe de 300 à
400 px (la classe garde `minmax(0, 1fr)`), les neuf outils se rangent sur deux
colonnes de pastilles, et le panneau d'un outil est une grille de deux colonnes
égales : un réglage court en prend une, un long les deux. MESURÉ sur le défi
ouvert, 1500 × 900 : avant, sept commandes à sept largeurs différentes et le
menu « 1. Les carrés parfaits » coupé ; après, deux largeurs (170 et 350 px) sur
six lignes, rien ne déborde. `tools/sondeCommandesDuDirect.mjs` : TOUT PASSE.

**64, « des rectangles et non des lignes et surtout ça déborde ».** Trois
défauts sous une phrase, mesurés dans la vraie fenêtre sur trois exercices de
six questions :

| | avant | après |
| --- | --- | --- |
| cases par rangée | « 4 2 4 2 4 2 » — un escalier | « 4 4 4 4 4 4 » |
| tableau / bandeau | + 5,7 px de chaque côté (1,7 mm) | ± 0,3 px (un demi-trait) |
| trait intérieur de l'aperçu | deux bordures côte à côte, deux fois le tour | un trait, tracé une fois |

Le moteur (`composerBlocs`) rentre les cases d'un `padTableau` et finit la
dernière rangée avec des cases VIDES (`type: 'case'`, ni numéro ni réponse,
`nbQuestions` inchangé) ; l'aperçu retient les bords déjà tracés sur la page et
une case ne trace que ceux qui manquent. Le PDF, lui, centrait déjà son trait.

**J'AI LU « des lignes » COMME « un quadrillage entier »**, pas comme « des
traits horizontaux seulement ». Si c'est la seconde lecture qui est la bonne,
c'est une présentation de plus à ajouter au menu, et il faut qu'il le dise.

**65, « La couleur des traits ne change rien. »** Elle changeait — en couleur.
L'impression est par défaut en noir et blanc, et là « gris » sort à 199,
« bleu » à 133, « orange » à 137 : six pastilles vives pour deux gris. (Un
commentaire de `tools/filetDuTableau.mjs` raconte que j'étais tombé dans le
même piège le jour où j'ai écrit le réglage : « j'ai cru dix minutes que le
réglage n'arrivait pas ».) Les pastilles passent maintenant par le même filtre
que l'aperçu — grises en noir et blanc, donc honnêtes — et une ligne dessous
dit « En noir et blanc, les couleurs sortent en gris. Imprimer en couleur » ;
le lien règle le menu « Impression » de la fenêtre. Dans la fenêtre du
parcours, dans celle d'un exercice, et dans la roue d'un exercice.

**JE N'AI PAS FAIT PASSER L'IMPRESSION EN COULEUR TOUT SEUL** au clic d'une
pastille : le noir et blanc est le réglage de la photocopieuse du collège, et
un réglage de trait n'a pas à le changer derrière son dos.

**66, « voir les champs ».** Les douze trous de fraction portaient la classe du
champ et mesuraient ZÉRO pixel de haut, avec un fond à 10 % que le noir et
blanc rendait presque blanc. Un cadre indigo (`box-shadow: inset`, qui ne
change pas la largeur du trou) et 0,92 em de haut pour l'étage vide ; la boîte
de fin de ligne prend la même teinte. MESURÉ : 12 px au plus bas.

**68, « ce n'est carrément pas centré verticalement ».** Vu sur le PDF avant
qu'il l'écrive : le dénominateur barré par le trait de la rangée. La place
réservée à une ligne à fractions va de 0 à 9,62 mm ; l'encre allait de 4,42 à
12,38. Le décalage datait du temps où la fraction était centrée sur la hauteur
des caractères ; depuis que son trait est la ligne d'écriture, il était de trop.

| | avant | après |
| --- | --- | --- |
| PDF, blanc au-dessus / dessous de la fraction dans sa case | 6,1 / −1,1 mm | 2,53 / 2,53 mm |
| aperçu, trait de fraction depuis le haut de la case | 9,35 mm | 6,41 mm (PDF : 6,43) |
| aperçu, blanc au-dessus / dessous de la boîte de la fraction | 5,0 / −0,4 mm | 1,8 / 2,3 mm |

La HAUTEUR de la cellule n'a pas bougé (une épreuve le garde) : une feuille
garde son nombre de pages. Et l'aperçu a été accordé au PDF en deux endroits
qui valent pour toutes les fiches : la ligne de base à un corps du haut
(`line-height: 1.307` — elle était 0,5 mm trop haut pour TOUT le texte), et les
deux étages de la fraction à la distance du PDF (0,13 em au lieu de 0,04).

**TROUVÉ EN CHEMIN, sur « Histoires de Fractions »** : le pointillé d'un trou
placé sur la SECONDE ligne d'une cellule à fractions flottait 4,4 mm au-dessus
d'elle (`o.interligne` là où il fallait `pasDeLigne`). Corrigé.

Épreuves : `tests/tableauEnLignes.test.mjs` (12), chacune VUE TOMBER avec le
défaut remis (onze remises). Sonde : `node tools/sondeFicheEnTableau.mjs`
(13 mesures, les deux fenêtres et la roue). Les deux anciennes sondes du filet
(`filetDuTableau`, `filetDuParcours`) passent toujours.

**CE QUE JE N'AI PAS FAIT.** La page des solutions, qui écrit aussi des
fractions, n'a pas été regardée de près. Et l'atelier, qui déplace les blocs
de ces fenêtres, n'a pas été ouvert à l'écran.

### 69. « le B » — 1er décembre

Devant la maquette des lignes du parcours (trois variantes, publiée) : « le B ».
B : une seule ligne par étape — poignée, titre, durée, règle, œil, roue — et
l'étape cliquée s'ouvre sur place : niveau, chapitre, bande, et les six gestes
écrits en toutes lettres. Une seule ouverte à la fois.

Il n'a pas répondu aux deux autres questions (lit-il le niveau, le chapitre et
la bande dans la liste ? la durée sur chaque ligne ?). Je fais donc B TEL QUE
DESSINÉ : niveau, chapitre et bande dans le détail, durée sur chaque ligne.

Puis, aux deux questions : « 2 non », « 3 non plus ». Il ne lit dans la liste
ni le niveau, ni le chapitre, ni la bande — et pas davantage la durée de chaque
étape. LA DURÉE QUITTE DONC LA LIGNE elle aussi (le total de la séance reste en
haut) et rejoint le détail de l'étape ouverte, avec le niveau, le chapitre et
la bande.

#### CE QUI A ÉTÉ FAIT POUR LES REMARQUES 67 ET 69 — une ligne par étape, v1291

La maquette (trois variantes sur la même séance de huit étapes, publiée) a été
tranchée en trois messages : « le B », « 2 non », « 3 non plus ».

| | avant | après |
| --- | --- | --- |
| une étape, écran de 1500 px | 86 px | 46 px |
| d'une étape à la suivante | 96 px | 52 px |
| dix étapes | 960 px | 514 px |
| sur un téléphone de 390 px | 86 à 96 px | 50 px |
| boutons sur chaque ligne | six, dont la corbeille | l'œil, la roue, le chevron |

**La ligne fermée** : poignée, marques (🎁, facultative, hors note), numéro et
titre, ce qu'on y a réglé (⚙), la règle de passage (✔ 7/10, ⏱ 90 s), l'œil, la
roue, le chevron. **Le détail**, sous l'étape qu'on clique : niveau, chapitre,
durée, bande, et les six gestes écrits — Monter, Descendre, Aperçu, Réglages,
Dupliquer, Supprimer —, 40 px de haut chacun. Une seule étape ouverte à la
fois ; elle le reste quand on la déplace.

**CE QUI CHANGE DANS LES HABITUDES, ET QU'IL FAUT LUI DIRE :**

- **Cliquer une étape n'ouvre plus la fenêtre des réglages** : cela ouvre
  l'étape sur place. Les réglages s'ouvrent par la roue.
- **Les cases à cocher ont quitté les lignes.** « Régler plusieurs étapes à la
  fois » est devenu un bouton qui les montre ; « Terminer » les range. « Tout
  sélectionner » reste là où il était.
- **Sur un téléphone**, l'œil et la roue ne sont plus sur la ligne (ils
  prenaient la moitié de la place du titre) : ils sont dans le détail. Et le
  titre d'une étape ouverte s'écrit en entier.

Rien n'a été retiré du logiciel : tout ce qui était sur la ligne est dans le
détail.

Épreuves : `tests/lignesDuParcours.test.mjs` (8), chacune VUE TOMBER.
Sonde : `node tools/sondeLignesDuParcours.mjs` — 20 mesures par largeur, grand
écran et téléphone : la hauteur, ce que le clic ouvre, une seule ouverte, les
six gestes qui agissent, les cases, la roue. Trois sondes anciennes cliquaient
la LIGNE pour ouvrir les réglages (`nombreQuiRevient`, `seuilQuiSuit`,
`triRecent`) : elles cliquent la roue, et repassent.

**CE QUE JE N'AI PAS FAIT.** Le glisser d'une étape par sa poignée n'a pas été
réessayé à la souris (la sonde passe par « Monter » et « Descendre »). Et
`tools/motDansLeParcours.mjs` ne tourne plus — elle attend une bulle
`.run-bulle-fermer` qui ne vient pas, sur le code d'avant comme sur celui-ci :
ce n'est pas ce changement, et je ne l'ai pas réparée.

### 70. « c'est bizarre la partie droite avec le bareme et cette zone centrale scrollable » — 1er décembre

Capture de la fiche du parcours (666 questions, présentation « En tableau, une
ligne sur deux »), la roue de l'exercice « Histoires d'Argent » ouverte : sous
« Ne pas couper l'exercice », le bloc du filet est une petite zone qui défile
toute seule — le menu « Comme la feuille » y est coupé en haut, « Teinte d'une
ligne sur deux » coupé en bas —, puis vient « Barème », puis « Contenu des
questions », qui défile lui aussi, avec une troisième zone à l'intérieur pour
les marches. Trois ascenseurs dans un panneau.

(Sur la même capture, « Mode interrogation » est décoché et le barème est
affiché quand même.)

### 71. QCM : « les réponses se chevauchent », et les pointillés restent — 1er décembre

« Aussi quand tu mets proposer les réponses (donc un qcm), parfois, les
réponses se chevauchent (du coup mettre sur deux ligne) et aussi tu laisses les
pointillés qui servaient auparavant à écrire la réponse mais du coup, là ce
n'est plus utile ».

### 72. « Comment fait on pour faire Pi ? […] il ne faudrait pas le mettre à côté ? » — 1er décembre

« quand tu pose cette question : Calcule le volume de ce cône. Donne la valeur
EXACTE, avec π. Comment fait on pour faire Pi ? Je vois qu'il est tout en bas
mais c'est pas pratique, il ne faudrait pas le mettre à côté ? »

La touche π existe, mais elle est tout en bas du pavé : il l'a cherchée avant
de la trouver. Il la veut À CÔTÉ — du champ de réponse, ou des chiffres.

Précision, une minute après : « je parlais du pi pour les automatistmes ».
C'est donc l'écran de l'ÉPREUVE D'AUTOMATISMES (`epreuveAutomatismes.js`), pas
le pavé de l'exercice des volumes — que j'avais ouvert et mesuré, et que je
n'ai pas touché.

#### CE QUI A ÉTÉ FAIT POUR LES REMARQUES 70, 71 ET 72 — la roue, le QCM, la touche π, v1292

**70, la roue d'un exercice.** MESURÉ sur une fenêtre de 730 px, « Histoires
d'Argent », avec `tools/sondeRoueEtQcm.mjs` :

| | avant | après |
| --- | --- | --- |
| zones qui défilent DANS le panneau | trois — 201 px pour 485, 236 pour 570, 232 pour 252 | aucune : le panneau défile seul |
| le barème | entre deux blocs, et affiché hors interrogation | avec Questions et Colonnes, seulement en interrogation |
| le menu « Comme la feuille » | 92 px : « Comm » | toute la largeur |
| les huit pastilles | sept, puis une seule sur une seconde rangée | une rangée |

La cause : le panneau est une colonne bornée à l'écran, ses blocs avaient
chacun leur hauteur maximale et leur ascenseur, et `flex-shrink` les écrasait
tous à la fois. « Autres questions » reste collé au bas du panneau. Le mot
« filet » n'y est plus (« Le tableau de cet exercice », « En liste, sans
traits »), et la note « En noir et blanc… » ne se dit plus qu'une fois.

**71, le QCM sur papier.** MESURÉ dans le moteur (huit questions, quatre
réponses dont « un parallélogramme ») et dans la vraie fenêtre (« La Chasse aux
Zéros », trois colonnes) :

| | avant | après |
| --- | --- | --- |
| la ligne de réponses, sur deux colonnes | 34 mm de trop | tient, sur deux lignes |
| sur trois colonnes | 66 mm de trop | tient, sur quatre lignes |
| dans la fenêtre | deux lignes sorties de leur case, de 71 px, sur la question voisine | aucune |
| pointillés de réponse sous un QCM | 8 sur 8 | aucun |

La mise en page range maintenant les réponses (`rangerLesChoix`) et les deux
rendus la suivent — ils écrivaient chacun la ligne d'un trait. La case compte
chaque ligne dans sa hauteur.

**JE SUIS REVENU SUR UNE DÉCISION ÉCRITE.** Un commentaire disait : « La ligne
pointillée, elle, reste dessinée : sur du papier, on écrit encore à la main à
côté des cases. » Rémy dit l'inverse aujourd'hui ; c'est lui qui tranche.
**Et un choix que j'ai fait seul** : les lignes qu'un EXERCICE déclare pour
lui-même (« Histoires d'Argent » en veut deux : « écris ton calcul, puis la
réponse ») cèdent aussi quand on propose les réponses. Seules des lignes
demandées sur la FEUILLE restent. S'il veut garder la place du calcul sous un
QCM, il faut qu'il le dise.

**72, la touche π de l'épreuve d'automatismes.** J'ai d'abord ouvert le mauvais
écran (le pavé de l'exercice des volumes) ; il a précisé avant que j'y touche.
Dans l'épreuve, « − » et « π » étaient au pied de la copie, à côté de « Je
rends ma copie ». MESURÉ sur un téléphone, six questions de volumes : la touche
π jusqu'à 1 272 px du champ où l'on en a besoin ; maintenant sur la ligne du
champ. « π » n'est qu'aux questions dont la réponse en porte (leur énoncé le
dit déjà) ; « − » est à côté de CHAQUE champ, sans quoi il dirait le signe.
Chaque touche écrit dans SA question, même si l'on vient d'en toucher une
autre ; une copie rendue n'a plus de touches.

Épreuves : `tests/qcmSurPapier.test.mjs` (6), `tests/roueDeLExercice.test.mjs`
(6), `tests/piDesAutomatismes.test.mjs` (5) — seize remises de défaut, seize
chutes. Sondes : `tools/sondeRoueEtQcm.mjs` (11 mesures),
`tools/sondePiDesAutomatismes.mjs` (11 par largeur).

**CE QUE JE N'AI PAS FAIT.** Sur sa capture, la ligne teintée d'un tableau est
d'un vert sombre sur lequel le texte noir se lit mal : une couleur libre
s'emploie telle quelle (c'est écrit dans `styleTableau`), et je n'y ai pas
touché — à lui de dire s'il veut qu'on l'éclaircisse d'office. Le pavé de
l'exercice des volumes, lui, garde sa touche π en bas à gauche.

### 73. « y pas la bonne réponse non ? » — 1er décembre

Capture d'une question à quatre propositions : « Calcule (2 × 10⁻²) × (5 × 10⁴).
Donne le résultat sous la forme a × 10ⁿ. » Les propositions : 1 × 10⁻⁸,
7 × 10², 1 × 10⁻⁶, 1 × 10². Le produit vaut 10 × 10² = 1 × 10³ : AUCUNE des
quatre n'est juste. (La plus proche, « 1 × 10² », a perdu un facteur dix : le
2 × 5 = 10 du produit des deux nombres.)

#### CE QUI A ÉTÉ FAIT POUR LA REMARQUE 73 — la question sans bonne réponse, v1293

Il avait raison. `scientifiqueTexte` prend des CHIFFRES (« 34 » veut dire 3,4)
et le générateur du produit de deux écritures lui passait un NOMBRE : tant que
la mantisse n'avait qu'un chiffre, cela ne se voyait pas ; sur la paire
[2, 5], 2 × 5 = 10 devenait « 10 », donc « 1,0 », donc « 1 ».

MESURÉ en recalculant chaque question à partir de son énoncé
(`tests/produitDePuissancesJuste.test.mjs`) : **101 produits sur 600 — un sur
six — avaient une réponse « juste » dix fois trop petite, et aucune des quatre
propositions ne valait le calcul.** Les quotients, eux, étaient justes. Après :
0 sur 600, une proposition et une seule vaut le calcul, c'est celle qu'on
compte, et elle a un seul chiffre devant.

Deux corrections :

- le nombre de devant s'écrit tel qu'on le calcule (`forme`), pour la bonne
  réponse comme pour les leurres — le leurre « il a multiplié au lieu de
  diviser », 6 × 3 = 18, sortait « 1,8 × 10ⁿ », une faute que personne ne fait ;
  il sort maintenant « 18 × 10ⁿ » ;
- la paire [2, 5] est retirée : l'en-tête de ces deux marches promet « un seul
  chiffre devant », et 10 ne le tient pas. Il reste cinq paires pour le produit.

Cherché ailleurs : plus aucun `scientifiqueTexte(String(…))` dans `js/`.

À l'écran (`tools/sondeProduitDePuissances.mjs`, huit ouvertures, produit et
quotient) : la bonne proposition est là, et le logiciel la compte juste.

**CE QUE JE NE SAIS PAS.** Combien d'élèves ont rencontré cette question, ni
combien de réponses justes — celui qui cliquait « rien de tout cela » n'avait
pas de bouton — ont été comptées fausses : le journal des réponses garde
l'énoncé, donc cela se retrouverait, mais je ne l'ai pas cherché.

### 74. Défi de la classe : « les marches ne sont pas sélectionnables » — 1er décembre

Capture du direct (v1291, une vraie classe, 1279 × 752), le défi ouvert dans
la colonne, le menu des marches déroulé sur « 5. Le quotient de deux
écritures » : « j'ai deux suggestions pour les défis de la classe, les marches
ne sont pas sélectionnables ». Sur la seconde capture le menu dit toujours
« toutes les marches ».

### 75. « je n'arrive pas à accéder là où je montre la flèche, le scrolling vertical s'arrête » — 1er décembre

Même écran : la colonne des commandes est coupée en bas de la fenêtre. Sous
« toutes les marches / 1 min » il y a encore des réglages et le bouton qui
lance le défi ; la flèche qu'il a dessinée les montre, et le défilement
s'arrête avant.

### 76. « et aussi quand je regarde en bas, ca remonte tout seul » — 1er décembre

Deux captures de plus, un duel en cours (« Tour 1 sur 4 ») : il a fait défiler
la colonne jusqu'aux matchs et au classement, et elle remonte toute seule en
haut. Sur la seconde capture, le classement du duel a en plus SON propre
ascenseur, en bas à droite, dans la colonne qui en a déjà un.

#### CE QUI A ÉTÉ FAIT POUR LES REMARQUES 74, 75 ET 76 — le défi dans la colonne, v1294

Sur ma classe d'essai, où personne ne joue, AUCUN des trois défauts ne se
voyait : la marche choisie tenait douze secondes, le bas s'atteignait. Il a
fallu LANCER un défi dans la sonde pour les voir. `tools/sondeDefiDansLaColonne.mjs`,
page de 632 px de haut (sa fenêtre de 752, moins le navigateur) :

| | avant | après |
| --- | --- | --- |
| marche « 5. Le quotient » et « 2 min » choisis, puis un redessin | « toutes les marches », « 1 min » | « 5. Le quotient », « 2 min » |
| colonne défilée de 100 px, puis un redessin | 0 px | 100 px |
| hauteur que la colonne peut prendre, dans un bloc qui en montre 572 | 608 px | 548 px |
| ascenseur du classement, dans la colonne | le sien (120 px, 160 en duel) | celui de la colonne |

**UNE SEULE CAUSE POUR 74 ET 76.** La colonne se réécrit en entier dès que sa
forme change — un défi qui démarre ou finit, le temps qui reste d'un jeu de
classe, les scores. Le gabarit du défi écrivait alors ses sept réglages à leur
défaut, et un bloc réécrit revient en haut. Les marches ÉTAIENT sélectionnables
— le temps d'un battement. Ce qu'il règle pour le défi est maintenant retenu
(par classe, le temps de l'écran ; rien au serveur) et reposé après chaque
dessin, avec l'endroit où la colonne était défilée.

**75.** La colonne collée était bornée à « la fenêtre moins 24 px », alors
qu'elle vit sous l'en-tête, dans un bloc plus bas que la fenêtre : son bas
passait sous le bord, et son propre ascenseur ne le rattrapait pas. Aucune
unité CSS ne dit « la hauteur du bloc qui me fait défiler » : elle est mesurée
(`mesurerLaVue`) et posée dans `--ec-vue`, à chaque dessin et quand la fenêtre
change de taille. Le classement, lui, n'a plus d'ascenseur à lui dans la
colonne.

**CE QUI RESTE VRAI ET QUE JE N'AI PAS CHANGÉ.** Pendant un défi, la colonne
se redessine toujours à chaque changement : un menu DÉROULÉ à cet instant se
referme. Le choix déjà fait tient ; le geste en cours, non. Le vrai remède
serait de ne plus réécrire que les morceaux qui bougent (le classement, le
bouton « Arrêter ») — c'est ce que fait déjà la liste des élèves —, et c'est
un chantier à part.

Épreuves : `tests/defiDansLaColonne.test.mjs` (6), sept remises de défaut vues
tomber.

### 77. « Tout ouvrir » : « ca ne fonctionne pas chez les élèves » — 1er décembre

Capture de la colonne, la bascule allumée : « Tout ouvert jusqu'à 14 h 35 ·
Refermer ». « ca ne fonctionne pas chez les élèves ». Puis, ce qu'il voulait
dire depuis le début : « en fait le tout ouvrir ca voulait dire autoriser tous
les exercices du parcours par rouvri leur session (aqui peut être à aprt du
cuop) » — c'est-à-dire : OUVRIR TOUTES LES ÉTAPES DU PARCOURS aux élèves (sans
attendre qu'ils aient réussi la précédente), et NON rouvrir leur session, qui
peut être un réglage à part.

#### CE QUI A ÉTÉ FAIT POUR LA REMARQUE 77

**J'AVAIS MAL LU LA DEMANDE DU 27 NOVEMBRE**, et c'est ce qui « ne
fonctionnait pas ». « ouvrir tous les exercices » : j'avais ouvert le
CATALOGUE à la classe, en levant au passage la séance qui retient l'élève
(plein écran, profil fermé, verrou). Rémy parlait des exercices DU PARCOURS.
Devant une séance imposée, l'élève voyait donc revenir son profil et le mode
libre — et ses étapes garder leurs cadenas, la seule chose demandée.

Ce que fait maintenant le bouton, qui s'appelle « Ouvrir toutes les étapes » :

- il LÈVE L'ORDRE des étapes pour la durée choisie : toutes celles du parcours
  s'ouvrent, sur la carte de l'accueil comme sur celle de la séance, au
  battement suivant (dix secondes au plus) et sans recharger. Un mot le dit à
  l'élève — « Toutes les étapes de ton parcours sont ouvertes pendant
  10 minutes : choisis celle que tu veux. » —, un autre quand elles se
  referment ;
- il ne touche PLUS au catalogue, ni à la séance imposée : l'élève reste
  retenu dans sa séance, plein écran et profil fermé compris. Au serveur,
  `toutOuvertJusqua` ne porte plus que l'heure ; `locked`, `pleinEcran`,
  `profilFerme` et `horsSeance` gardent leurs propres règles ;
- un JEU DE RÉCOMPENSE ne s'ouvre pas pour autant, ni une étape « à clé » :
  ouvrir les étapes n'est pas offrir ce qui se gagne.

**MESURÉ dans deux navigateurs** (`node tools/toutOuvrir.mjs` : le professeur
dans « Le direct », l'élève entré par la porte, séance de trois étapes en
ordre imposé) : avant l'appui, 2 cadenas sur 3 ; après, 0 ; le professeur
referme, 2 ; le catalogue reste caché du début à la fin, et la séance retient
toujours l'élève.

**UN DÉFAUT TROUVÉ EN ALLANT AU BOUT DU GESTE.** Les étapes ouvertes, l'élève
prend la troisième d'abord. Le meneur avance d'un cran après chaque étape
validée : il tombait hors de la liste et proposait « Voir mon bilan » — puis
le bilan — à un élève à qui il restait deux étapes. Vu de mes yeux avant de
corriger. Le même défaut dormait dans les séances à ordre libre depuis
toujours. Désormais, quand l'étape suivante n'existe pas ou est déjà faite et
qu'il en reste une obligatoire, c'est elle la suivante (`revenirSurCeQuiReste`)
— y compris si la fenêtre s'est refermée pendant que l'élève travaillait, ce
qui arrive par construction « dix minutes avant la fin ». Après : « Voir ma
carte », et la carte dit « Continuer ».

**CE QUE JE N'AI PAS FAIT.** « leur session (qui peut être à part du coup) » :
rouvrir le catalogue en fin d'heure n'a plus de bouton dans le direct. S'il le
veut, ce sera un second interrupteur, distinct de celui-ci.

Épreuves : `tests/toutOuvrir.test.mjs` (15), onze remises de défaut vues
tomber ; `php tools/testApi.php` vérifie que le verrou de la classe tient
pendant l'ouverture.

### 78. « on pourrait jouer au multi kart à 15 ? » — 1er décembre

Une question, pendant que je travaillais sur « Tout ouvrir » : la course de
karts à plusieurs peut-elle se jouer à quinze ?

**Ce que j'ai répondu (1er décembre).** Aujourd'hui non : on y court seul
contre trois rivaux de l'ordinateur, rien ne passe par le serveur. Faisable
sur les rails du jeu de plateau (une position par seconde, les autres dessinés
en glissant). Trois choix lui étaient posés : les calculs, les bonus, l'écran
projeté.

### 79. MultiKart en classe : ses trois réponses — 1er décembre

« Ou bien on mets plusieurs arches (genre 5) et chacun a un calcul qui donne
un des résultats de l'arche. Comme cela, il ne se se suive pas., Turbo est une
bonne idée car elles n'engagent pas un autre joueur, pour le 3 l'écran
projeté »

Donc :

1. LE PORTIQUE EST COMMUN, LE CALCUL EST PERSONNEL. Cinq arches, cinq
   résultats, les mêmes pour toute la classe ; chaque élève reçoit un calcul
   dont le résultat est l'UNE des cinq. Suivre le kart de devant ne donne plus
   rien : il ne va pas sous la même arche. C'est mieux que ma proposition (des
   calculs sans rapport d'un élève à l'autre) : tout le monde regarde le même
   portique.
2. TURBO SEULEMENT : « elles n'engagent pas un autre joueur ». Ni carapace, ni
   banane, ni éclair entre élèves.
3. « pour le 3 l'écran projeté » : je le lis « la course se voit sur l'écran
   projeté », avec le classement. À lui redire, la phrase peut se lire des
   deux façons.

#### CE QUI A ÉTÉ FAIT POUR LES REMARQUES 78 ET 79 — MultiKart, la course de la classe

**CE QU'IL Y A MAINTENANT.** Dans « Le direct », un outil « MultiKart » : on
règle les calculs, les tables, le nombre de portiques (8, 12 ou 16), l'allure,
les prénoms ; « Lancer la course » ouvre la piste sur toutes les tablettes
douze secondes plus tard, et la course au mur tout de suite.

1. **LE PORTIQUE EST COMMUN, LE CALCUL EST PERSONNEL** — son idée, telle
   quelle. Cinq arches, cinq résultats différents, les mêmes sur toutes les
   tablettes ; chacun reçoit un calcul dont le résultat est l'un des cinq. Deux
   hasards qui ne se mélangent pas (`fabriquerPortiquesDeClasse`) : le commun
   pose le portique, le personnel — la graine du serveur et l'identifiant de
   l'élève — choisit le calcul. Mesuré à quinze élèves d'essai sur douze
   portiques : à chaque portique au moins trois arches prises, plus de quatre en
   moyenne, et pas deux élèves avec la même suite d'arches.
2. **TURBO SEUL.** Ni carapace, ni banane, ni éclair, ni roulette : trois
   bonnes réponses d'affilée ou une boîte donnent le champi-turbo.
3. **LA COURSE AU MUR**, vue de côté : une ligne par élève, rangée par prénom
   et qui ne change pas de place, les portiques en traits, le damier à droite.
   À quinze, 58 px par ligne dans une fenêtre de 1000 px, sans ascenseur.

**TROIS DÉCISIONS QUE J'AI PRISES, À LUI DIRE.**

- *Qui se range tôt sous la bonne arche prend plus d'élan.* Sans cela, la
  vitesse ne dépend que de la justesse : huit élèves sans faute franchiraient
  la ligne au même centième, et le classement serait tiré par le bruit des
  horloges. C'est le DERNIER changement de voie qui compte — hésiter coûte.
  Mesuré : à huit portiques, juste et tôt 28,0 s ; juste mais au dernier
  moment 31,3 s ; faux partout 40,4 s.
- *« Podium + ta place à toi »*, la règle qu'il a posée pour le défi : le mur
  nomme les trois premiers avec leur temps, les autres arrivés ont un drapeau
  sans rang, et chacun lit SA place sur SA tablette. « Sans les prénoms » rend
  le peloton anonyme au mur comme sur les tablettes.
- *La course ne s'écrit pas au carnet de l'élève* : elle n'est l'étape d'aucun
  parcours, comme les autres jeux de classe.

**DEUX DÉFAUTS VUS EN MESURANT, ET CORRIGÉS AVANT LIVRAISON.**

- *Le compte à rebours restait par-dessus la course, au mur.* L'attribut
  `hidden` ne cache pas un élément à qui le style a donné `display`. La sonde
  lisait l'attribut et le disait caché ; c'est la capture qui l'a montré.
- *Les tablettes ne partaient pas ensemble.* Chacune comptait ses secondes à
  partir d'une heure arrondie à la seconde : 830 ms puis 454 ms d'écart entre
  trois élèves connectés à quelques secondes d'intervalle — et au mur, un kart
  parti plus tôt roule devant sans être devant au classement. Le vert est
  maintenant fixé sur l'horloge du serveur, au millième (`ecartDHorloge`,
  `partirA`) : 18 ms, 19 ms et 2 ms. Trois élèves connectés d'un seul geste ne
  montraient rien (67 ms) : ils battaient à l'unisson par accident.

**MESURÉ dans quatre navigateurs** (`node tools/kartDeClasse.mjs`) : le
professeur passe par « Le direct » et l'outil ; trois élèves courent au doigt,
douze karts de plus sont tenus par la sonde. Mêmes cinq arches sur les trois
tablettes, calculs différents, quinze karts vus par chacun, turbo pour seul
bonus, Tom devant Léa devant Sam sur les tablettes, au mur et au serveur.

**CE QUI N'EST PAS FAIT.** La course ne se joue pas « en démo » depuis le
direct (seul, c'est l'exercice du catalogue). Le sens « on donne le résultat,
trouve le calcul » n'existe pas en classe. Je n'ai pas mesuré trente vraies
tablettes : la route est celle du plateau, mesurée à trente à l'époque, et la
course n'y ajoute qu'une colonne. Et sa troisième réponse (« pour le 3 l'écran
projeté ») se lit de deux façons : j'ai fait la course au mur.

Épreuves : `tests/multiKartDeClasse.test.mjs` (24), vingt-sept remises de
défaut vues tomber ; `php tools/testApi.php` (dix vérifications de plus).

### 80. Le Chat Géomètre : « j'ai l'impression que le dessin change quand je lance le programme » — 2 décembre

« tu peux revoir le chat géométre, faire des carreaux plus grand et un carreau
c'est soit un pas, soit 10 pas et vérifié que c'est bon, là j'ai l'impression
que le dessin change quand je lance le programme »

Trois choses :

1. DES CARREAUX PLUS GRANDS.
2. UN CARREAU VAUT UN PAS, OU DIX PAS — pas autre chose. Qu'on puisse compter
   sur le quadrillage ce que le programme dit.
3. VÉRIFIER QUE C'EST JUSTE, et son impression : le dessin CHANGE au lancement
   du programme. À voir de mes yeux avant de toucher quoi que ce soit.

### 81. Le Chat Géomètre, suite : des tracés très simples, des levers de stylo, et le mode d'emploi des blocs — 2 décembre

Dans la foulée : « et faire un peu plus de tracé très basique et même des
levers de stylos et expliquer comment on manipule les blocs »

4. PLUS DE TRACÉS TRÈS SIMPLES au début de la progression (elle passe en deux
   niveaux du trait au carré à huit blocs).
5. DES LEVERS DE STYLO parmi ces tracés simples — aujourd'hui le stylo ne se
   lève qu'au neuvième niveau, la croix, avec « aller à » en même temps.
6. EXPLIQUER COMMENT ON MANIPULE LES BLOCS : tirer une pièce, l'accrocher, la
   glisser dans « répéter », changer un nombre, enlever une pièce.

### 82. D'autres jeux, les défis qui « cartonnent », et les jeux vifs qui ne marchent pas — 2 décembre

Pendant que je reprenais le Chat Géomètre : « pendant que tu fais cela, tu
penses à d'autres jeux exerices. Les défis de la classe ca cartonne, peut être
améliorer ou mieux classer, ou penser encore à un autres système. Les jeux
vifs dépendent trop du serveur et ca ne fonctionne pas »

Trois choses, et la troisième est un constat de terrain :

1. PENSER À D'AUTRES JEUX-EXERCICES — une réflexion demandée, pas une commande.
2. LES DÉFIS DE LA CLASSE « CARTONNENT » : les améliorer, mieux les classer
   (ranger ? ou mieux établir le classement ? les deux lectures tiennent), ou
   imaginer un autre système du même genre.
3. « LES JEUX VIFS DÉPENDENT TROP DU SERVEUR ET CA NE FONCTIONNE PAS ». À
   comprendre avant tout : il ne dit pas lequel. Les trois « jeux vifs » du
   direct (chat perché, ruée, pluie) ne se jouent qu'en démonstration ; ce qui
   bat au serveur chaque seconde, c'est le plateau des nombres et, depuis
   hier, la course MultiKart. Si c'est d'elle qu'il parle, c'est ma livraison
   d'hier qui ne tient pas en classe.

### 83. Le Chat Géomètre : « attention a ce que les case soit carré pas des rectangles » — 2 décembre

Pendant le travail : « attention a ce que les case soit carré pas des
rectangles ».

Une exigence, et elle tombait au moment exact où une capture me montrait des
cases RECTANGULAIRES : sous la carte de correction, la page se resserre et la
toile était étirée sans être redessinée. À garder par une mesure sur chaque
figure et chaque écran : la toile dessinée et la toile affichée ont la même
taille, et un carreau a un seul nombre de pixels pour ses deux côtés.

#### CE QUI A ÉTÉ FAIT POUR LES REMARQUES 80, 81 ET 83 — Le Chat Géomètre

**SON IMPRESSION ÉTAIT JUSTE, ET TROIS FOIS.** Mesuré figure par figure dans le
navigateur (`node tools/sondeChatGeometre.mjs`), avant de toucher au code :

- sur les DOUZE figures d'alors, la scène changeait de taille au premier
  « Lancer » (14,4 px par carreau, puis 14,7) : la toile se mesurait sur une
  boîte dont la hauteur dépendait d'elle ;
- sur « L'angle droit », un carreau passait de 10 pas à 20 : la scène se
  recadrait sur le tracé de l'élève et changeait d'unité. L'équerre rétrécissait
  de moitié, la légende disait autre chose ;
- et, trouvé en allant jusqu'à « Valider » : sous la carte de correction, la
  toile était étirée — des cases rectangulaires. C'est l'instant où il écrivait
  « attention a ce que les case soit carré pas des rectangles ».

**CE QUI A CHANGÉ.**

1. *Le cadre se décide sur la figure, une fois, et ne bouge plus.* Jamais sur
   le tracé de l'élève. Un programme qui déborde sort du cadre, et une flèche
   dit « le chat est sorti de la feuille ».
2. *Un carreau vaut 10 pas, ou 1 pas — un réglage du professeur (« Un carreau
   vaut »), 10 par défaut.* Plus de 20, 25, 50 ni 100. Au carreau d'un pas, les
   longueurs, les nombres proposés et les phrases des indices suivent (« 6
   pas », plus « 60 pas »).
3. *Des carreaux plus grands* : les figures sont plus petites EN CARREAUX (six
   pour le carré, huit pour le triangle, contre dix et douze) et la scène prend
   46 % de la page au lieu de 38 %. Sur un ordinateur : 34 à 56 px par carreau,
   contre 13 à 19. Tablette couchée 31 à 44, debout 31 à 55, téléphone 20 à 33.
4. *Les cases sont carrées* : un seul nombre ENTIER de pixels pour les deux
   côtés ; la scène garde sa hauteur sous la carte de correction, et se
   redessine à sa taille si sa boîte change. La toile est dessinée à la densité
   de l'écran (elle bavait sur tablette).

**« VÉRIFIÉ QUE C'EST BON » : ÇA NE L'ÉTAIT PAS.** La tolérance valait douze pas
— plus d'un carreau. En allongeant ou raccourcissant tous les côtés d'UN
carreau, neuf figures sur douze étaient acceptées : un carré de neuf carreaux,
ou de onze, passait pour un carré de dix. La correction juge maintenant au
carreau près (deux dixièmes de tolérance, et une LONGUEUR d'écart admise au
lieu d'un pourcentage) : plus aucune figure n'accepte un carreau d'écart, ni un
angle faux de cinq degrés, aux deux réglages. Les messages suivent : « trop
PETITE… Compte les carreaux », « un côté est trop long », « lève le stylo ».

**PLUS DE TRACÉS SIMPLES (remarque 81).** Dix-sept figures au lieu de douze,
sept avant le carré : le trait (changer un nombre), « À toi de poser le bloc »,
l'angle droit, le coin à gauche, le zigzag, LE TRAIT COUPÉ et DEUX TRAITS
SÉPARÉS — les deux où l'on lève le stylo, sans « aller à ». Ses séances
enregistrées retrouvent leurs figures : les douze anciennes gardent leur
numéro, les cinq nouvelles prennent 13 à 17.

**LE MODE D'EMPLOI DES BLOCS.** Un bouton « ? Comment faire » dans l'en-tête, et
une fenêtre de six gestes montrés avec les vraies pièces : ajouter, changer un
nombre, répéter, lever et poser le stylo, enlever, essayer puis valider. Elle
s'ouvre seule la première fois, sur la première figure.

**DEUX DÉFAUTS QUE J'AI FAITS EN ROUTE, ET QUE LA SONDE A PRIS.** La scène
recouvrait de 22 px les boutons « Lancer / Effacer / Valider » sur un portable
de 1366 × 768 (un carré « aspect-ratio » qui débordait de sa rangée) ; et le
verrou de hauteur oubliait la bordure (575 px, puis 571).

**CE QUE JE N'AI PAS TOUCHÉ.** La fiche papier du Chat (son générateur est à
part). L'atelier libre garde un cadre fixe de ±12 carreaux, avec deux boutons
pour voir plus large ou plus près.

Épreuves : `tests/chatGeometre.test.mjs` (18), vingt et une remises de défaut
vues tomber ; `tests/scratch.test.mjs` mis à jour (81). Sonde : 36 exigences sur
six écrans.

#### CE QUI A ÉTÉ MESURÉ POUR LA REMARQUE 82 (les jeux « trop dépendants du serveur »)

**LES TROIS « JEUX VIFS » NE PARLENT PAS AU SERVEUR** : chat perché, ruée et
pluie ne se jouent qu'en démonstration, dans un seul navigateur. Ce qui bat au
serveur chaque seconde, c'est le plateau des nombres et la course MultiKart.
Je ne vois pas son hébergeur ; la sonde peut lui ressembler
(`SERVEUR=lent` ou `SERVEUR=muet node tools/kartDeClasse.mjs`) :

- *serveur lent* (1,5 s par battement, un sur trois perdu) : la course va au
  bout, le classement et le mur restent justes ; seul le départ se
  désynchronise, de 2 s ;
- *serveur muet* (aucun battement) : chaque élève court et finit, mais lisait
  « Tu es 1er sur 1 », et rien n'arrivait au mur. Corrigé : sans nouvelles de
  la classe, la tablette dit le temps et les calculs — « Le classement de la
  classe n'est pas arrivé jusqu'à ta tablette » — et n'invente ni place ni
  podium.

**CE QUI RESTE À SAVOIR DE LUI** : quel jeu, et ce qu'il a vu à l'écran. Le
défi, lui, tient parce que chaque tablette joue seule et n'envoie que son
score ; c'est sur ce modèle qu'il faudrait bâtir la suite.

### 84. « ok pour 1,2,3,4,5 » — 2 décembre

Sa réponse aux six idées proposées après la remarque 82. Il en retient cinq,
et laisse le loto des calculs (6) :

1. RANGER LA LISTE DES EXERCICES DU DÉFI — un seul déroulant de tous les
   exercices par ordre alphabétique aujourd'hui : d'abord ceux de la séance en
   cours, puis les derniers lancés, puis par thème et niveau.
2. MULTIKART SUR LE MODÈLE DU DÉFI — chacun court sur sa tablette, le mur se
   met à jour toutes les quelques secondes au lieu de chaque seconde.
3. UN CLASSEMENT « PROGRÈS » — chacun contre son propre record.
4. DES PALIERS BRONZE / ARGENT / OR à la place du rang.
5. UN DÉFI COOPÉRATIF VISIBLE AU MUR — chaque bonne réponse de la classe pose
   une brique ou fait monter un ballon.

Il n'a pas dit quel jeu ne fonctionnait pas ni ce que voyaient les élèves : la
question reste posée. L'idée 2 y répond dans tous les cas, puisqu'elle retire à
la course son battement à la seconde.


#### CE QUI A ÉTÉ FAIT POUR LES IDÉES 1, 3, 4 ET 5 (v1299)

**1 — LA LISTE DU DÉFI, RANGÉE** (`js/core/defiListe.js`). C'était un seul
déroulant de 202 exercices par ordre alphabétique. Ce sont des groupes : *Dans
la séance en cours* (dans l'ordre de la séance), *Derniers défis lancés* (le
serveur s'en souvient : il prépare chez lui et lance en classe), puis les thèmes
du catalogue. Un filtre de niveau est déjà réglé sur celui de la classe — 124
lignes pour sa 6e B au lieu de 203 —, « tous les niveaux » reste à un geste, et
ne change pas l'exercice choisi.

**3 — AU PROGRÈS.** Chacun contre SON record sur ce défi-là. Le podium est
celui des plus gros écarts : dans l'épreuve du serveur, Chloé passée de 4 à 9
est première, devant Alba qui a 21 — et Fanny, meilleur score de la classe mais
sans record, n'est pas classée. Pendant le défi, l'élève voit sa barre monter
vers son record, puis « RECORD BATTU : +2 ».

**DEUX DÉCISIONS PRISES SANS LUI, À LUI DIRE** :

- *un record ne vaut que pour les mêmes réglages* — même durée de jeu, même
  mode (QCM ou saisie), même prix de la faute, même marche. Sans cela, un
  record fait en trois minutes rendrait « −14 » le jour où l'élève a le mieux
  travaillé en une. Deux manches de trente secondes valent une minute.
- *les défis joués avant cette version ne servent pas de record* : on ne sait
  pas combien de temps ils ont duré. Le PREMIER défi au progrès sur un exercice
  pose donc le record de chacun, sans podium, et le dit.

**4 — LES PALIERS.** Aucun classement, aucun prénom chez l'élève — le serveur
n'en envoie pas. Trois seuils annoncés avant le départ : l'or (choisi, ou
« auto »), l'argent aux deux tiers, le bronze au tiers. « Or auto » se pose là
où un quart de la classe est déjà arrivé sur ce défi-là ; sans mesure, à une
bonne réponse toutes les quatre secondes, et le serveur le DIT dans sa réponse
— ce défaut-là est faux pour un défi d'estimation, où une question vaut jusqu'à
cent points. Le professeur garde sa liste nominative, la médaille devant.

**LA BARRE DE L'ÉLÈVE NE DEMANDE RIEN AU SERVEUR** : elle lit le score que
l'ardoise compte. Mesuré en coupant toute l'API à l'élève pendant onze secondes
(`tools/defiAutrement.mjs`) : la barre monte, prend le bronze, puis l'argent.

**5 — LE MUR DE LA CLASSE** (`🧱 Le mur`, à côté de « Lancer »). Chaque point
pose une brique ; le mur à construire est dessiné en creux — l'objectif, à
défaut le record de la classe —, et ce qui dépasse se pose au-dessus, en or.
Aucun prénom dessus. Le mur porte son propre bouton « Lancer », qui presse le
vrai : il recouvre la console.

**CE QU'IL COÛTE, MESURÉ** (`tools/murDuDefi.mjs`) : rien de plus aux ardoises
— elles n'appellent que `/session` et `/defi/score`, comme avant — et une
lecture toutes les 2,50 s depuis le seul poste du professeur. Serveur coupé, le
mur garde ses briques, le dit en bout de légende, et le temps continue de
tomber.

**TROIS DÉFAUTS TROUVÉS PAR LA MESURE, AUCUN PAR LA LECTURE** :

- les briques faisaient 59 × 64 px, des pavés debout ;
- un mur de cent briques n'occupait que le quart du bas d'un écran de
  1366 × 768 — d'où les rangées de dix pour les petits murs ;
- à 48 points sur un objectif de 40, le mur passait de cinq à six rangées et
  se rebâtissait en entier sous les yeux de la classe.

**CE QUE JE N'AI PAS FAIT** : le « ballon qui monte » de l'idée 5 (le mur
seul) ; les deux équipes au mur ne sont qu'une ligne de texte ; le mur ne se
montre pas pendant un tournoi de duels, dont les points ne sont pas ceux de la
classe.

Épreuves : `tests/defiAutrement.test.mjs` (20), `tests/murDuDefi.test.mjs`
(11), quatorze remises de défaut vues tomber ; `tools/testApi.php` 640 → 671.
Sondes : `tools/defiAutrement.mjs` (30 exigences, trois postes),
`tools/murDuDefi.mjs` (19 exigences).

**RESTE L'IDÉE 2** (MultiKart sur le modèle du défi) : version suivante.

#### CE QUI A ÉTÉ FAIT POUR L'IDÉE 2 — MULTIKART SUR LE MODÈLE DU DÉFI (v1300)

**MESURÉ AVANT** (`tools/kartDeClasse.mjs`, qui compte désormais les appels) :
55 appels de la route du jeu par minute et par tablette — un par seconde, et
chacun ÉCRIT en base. À trente : environ 27 écritures par seconde. Le défi, qui
« cartonne », bat toutes les dix secondes.

**CE QUI A CHANGÉ** :

- *le battement* — une seconde pendant les feux (on y règle l'horloge sur celle
  du serveur : 15 ms d'écart entre les trois tablettes au vert), QUATRE
  SECONDES pendant la course. **Mesuré après : 18 appels par minute et par
  tablette**, trois fois moins ;
- *l'arrivée part tout de suite* — c'est le seul instant qui ne doit pas
  attendre —, et se REDIT chaque seconde tant que le serveur ne l'a pas rangée ;
- *elle est encore prise cinq minutes après la fin*, comme le score du défi, et
  **même écran fermé** : l'élève qui ferme son bilan pendant que le réseau
  hoquette ne disparaît plus du podium. Mesuré en coupant le serveur pendant
  toute la course (`SERVEUR=tard`) : serveur revenu, les trois arrivées lui
  parviennent avec leur VRAI temps (28,4 s · 33,1 s · 40,4 s), celle de Tom
  aussi, écran fermé ; puis sa tablette se tait (0 appel en neuf secondes) ;
- *les karts des autres sont des fantômes* — chaque position voyage avec son
  âge, et la tablette la prolonge à l'allure mesurée, neuf secondes au plus. Un
  kart prolongé ne recule jamais et ne franchit pas la ligne à la place de son
  élève ;
- *le mur* lit toutes les deux secondes au lieu d'une, et chaque kart glisse
  quatre secondes vers sa dernière nouvelle.

**UN DÉFAUT TROUVÉ PAR LA SONDE, ET CORRIGÉ** : serveur coupé en pleine course,
Léa finissait et lisait « Tu es 1er sur 15 » — Tom était arrivé cinq secondes
avant elle. La tablette ne dit plus sa place qu'une fois son arrivée RANGÉE par
le serveur (ou, en route, sur des nouvelles de moins de douze secondes) ; avant,
elle dit son temps, qui est vrai.

**DEUX DÉCISIONS PRISES SANS LUI, À LUI DIRE** :

- *le temps d'arrivée est cru comme le score du défi.* Le serveur le bornait à
  « dix secondes avant maintenant » ; un temps dit tard aurait été changé (un
  vrai 45 s en 4 min 50). Il n'écarte plus que l'impossible : moins de deux
  secondes par portique, ou plus que le temps écoulé.
- *le mur a quatre secondes de retard sur la piste* — pas sur les arrivées, qui
  portent leur temps.

**CE QUI RESTE VRAI, ET QUE JE NE CACHE PAS** (`SERVEUR=lent` : 1,5 s par
battement, un sur trois perdu) : le départ se désynchronise toujours de deux
secondes, comme avant ; au mur, l'ordre des karts EN COURSE peut être faux
quelques secondes (Tom 24 %, Sam 29 % sur une photo) ; et un arrivé peut lire
une place un rang trop haut pendant quatre secondes au plus, le temps qu'une
arrivée antérieure parvienne au serveur. Le classement final, lui, est juste.

**LE PLATEAU DES NOMBRES N'A PAS BOUGÉ** : il bat toujours à la seconde — on
s'y dispute des nombres, et là le serveur arbitre vraiment. S'il est le jeu qui
« ne fonctionne pas », il faudra le reprendre autrement.

Épreuves : `tests/multiKartDeClasse.test.mjs` 25 → 33, dix remises de défaut
vues tomber ; `tools/testApi.php` 671 → 680. Sonde `tools/kartDeClasse.mjs` :
34 exigences, et trois régimes de serveur (`lent`, `muet`, `tard`).

### 85. Des exercices sur les fonctions, dans les automatismes — et les automatismes imprimés, ou envoyés par lien — 2 décembre

« fais moi des exercices sur les fonctions (image antécédent), explique bien,
fonction affine, fonctione linéaire, intersection, dessin en calculant, lire
sur un tableau, résoudre des équations, il faut que les indices soit visuel et
clair et que ca puiise rentrer dans les automatismes. J'aimerai bien aussi
pouvoir imprimer les automatismes et pouvoir les envoyer en lien noté et
corrigé si l'élève a des difficultés. »

CE QU'IL DEMANDE, PHRASE PAR PHRASE :

1. des exercices sur les fonctions : image et antécédent, fonction linéaire,
   fonction affine, intersection de deux droites, « dessin en calculant »
   (tracer à partir de valeurs calculées), lecture d'un tableau de valeurs,
   résolution d'équations ;
2. « explique bien » — et des indices VISUELS et clairs ;
3. que cela puisse entrer dans les AUTOMATISMES (réponse tapée, courte) ;
4. IMPRIMER une épreuve d'automatismes ;
5. l'ENVOYER PAR LIEN, notée et corrigée, à un élève en difficulté.

AVANT D'ÉCRIRE : lire ce qui existe déjà (`alg-fonctions`,
`alg-fonction-repere`, `core/automatismes.js`, `ui/sujetAutomatismes.js`), pour
ne pas écrire deux fois la même notion.

CE QUI EXISTAIT DÉJÀ, et qu'il ne fallait pas refaire :

- « Les Fonctions : Image et Antécédent » (`alg-fonctions`) — déjà un thème
  d'automatismes ;
- « Tracer une Fonction » (`alg-fonction-repere`) — c'est le « dessin en
  calculant » : on calcule les valeurs, puis on place les points ;
- « 🖨 Imprimer ce sujet », dans la fenêtre « Épreuve d'automatismes » : le
  sujet sur une feuille, le corrigé sur une page à part.

CE QUI A ÉTÉ FAIT (v1301) :

**Quatre exercices, dix-huit marches** (`core/generators/fonctionsAffines.js`,
dessins dans `fonctionsDessins.js`) — tous à réponse tapée, entière :

- « La Fonction Linéaire » : image, coefficient, proportionnalité, antécédent ;
- « La Fonction Affine » : image, lire a et b dans la formule, retrouver le
  coefficient, résoudre f(x) = k, lire b puis a sur une droite ;
- « Lire un Tableau, Lire un Graphique » : image et antécédent, sur un tableau
  PIÈGE (le nombre demandé figure dans les deux lignes) et sur une droite ;
- « Deux Droites qui se Croisent » : ordonnée puis abscisse du point commun,
  lecture graphique, croisement avec l'axe.

TROIS INDICES DESSINÉS PAR QUESTION, qui montent vers la correction : la
MACHINE (départ → opération → arrivée, et son retour), le TABLEAU fléché, le
REPÈRE avec le chemin de lecture, l'ÉQUATION posée ligne à ligne. Le dernier
dessin sert aussi de correction : à la fin des essais dans l'exercice, et sous
« Voir comment faire » sur la copie d'automatismes.

Sur la fiche papier (jsPDF), les marches à graphique deviennent leur jumelle
à tableau ou à formule — la fiche ne sait pas poser un repère. Corrigé au
passage : la ligne de réponse traversait un tableau DONNÉ à lire (`hTableau`).

**Dans les automatismes** (`core/automatismes.js`) : « Lire un tableau, un
graphique » rejoint le thème « Fonctions : image et antécédent » ; deux thèmes
neufs, « Fonctions linéaires et affines » (4e, 3e) et « Deux droites qui se
croisent » (3e), NON proposés d'office — chaque niveau garde ses dix thèmes de
départ, ceux-ci entrent le jour où on les coche.

**La feuille imprimée** (`ui/sujetAutomatismes.js`), REGARDÉE dans son pire cas
(les trois thèmes de fonctions cochés : six dessins) : 3 pages avant, 2 après
(le sujet sur UNE feuille, le corrigé sur l'autre) — le dessin se pose à
droite de la question. Et un défaut plus ancien, vu sur la même feuille : les
textes des figures étaient forcés à 14 px, donc « 4 cm », « 2 cm », E et D se
chevauchaient sur la figure de Thalès. Les dessins gardent maintenant leurs
tailles.

**« 🔗 Envoyer par lien »** (`ui/fenetreAutomatismes.js`, `ui/espaceClasses.js`,
`ui/partagerParcours.js`) : la MÊME épreuve que « Lancer » — dix questions, une
note sur 10, la bonne réponse et « Voir comment faire » à la fin —, donnée par
la fenêtre de partage (lien, QR, affiche), sans « boîte à jeux » ni liste de
réglages techniques. Rien n'est écrit au serveur : le lien porte le sujet.

**« Pour : toute la classe / un élève »** (`core/compositionAutomatismes.js`,
`elevesPourUneFeuille`, `composerPourUnEleve`) : le menu nomme chaque élève et
ce qu'il a à reprendre ; choisi, la feuille se recompose sur ses copies — ce
qu'il rate d'abord (le moins réussi, puis le plus posé), puis ce que la classe
a vu et qu'on ne lui a jamais posé, puis de quoi réussir ; toujours dix, jamais
plus de deux par chapitre. « Lancer l'épreuve » s'efface (il imposerait la
feuille à toute la classe), le lien et la feuille imprimée portent son prénom.
Un élève sans aucune copie est nommé et grisé.

**UN DÉFAUT TROUVÉ EN MESURANT, et il touchait aussi la classe**
(`core/runner.js`) : la copie rendue, les dix réponses étaient au serveur mais
la NOTE n'y arrivait pas. Après « Voir mon bilan » sur la copie, un second
écran — « Étape validée ! 🎉 0 bonne réponse sur 10 » — redemandait « Voir mon
bilan », et la séance n'était finie qu'après ce second clic. Une épreuve qui
finit la séance va maintenant droit au bilan.

Et dans la fenêtre : `hidden` ne cachait pas le curseur « Récent / Révisions »
(`display: flex` l'emportait) — `.epa [hidden]`.

MESURÉ :

- `tools/sondeFonctions.mjs` — téléphone et tablette, 74 exigences : la figure
  se voit, le pavé tient en entier, l'indice dessiné remplace la figure, la
  bonne réponse est comptée ;
- `tools/sondeLienAutomatismes.mjs` — le chemin entier, 36 exigences : le
  professeur envoie le lien ; Tom, connecté, reçoit les dix questions de la
  fenêtre, rend, lit 3 / 10 et ses sept corrections ; la copie ET la note
  arrivent au bilan sans séance lancée ; « Bernard Tom — 5 thèmes à
  reprendre » ; sa feuille commence par ce qu'il a raté ; un appareil sans
  compte ouvre la même feuille ; à 390 px le menu tient ;
- `tools/sondeAutomatismesClasse.mjs` — l'épreuve en classe, inchangée ;
- `tests/fonctionsAffines.test.mjs` (19) et `tests/automatismesParLien.test.mjs`
  (15) : vingt-six défauts remis un à un et vus tomber — une épreuve ne
  gardait pas l'ordre « le moins réussi d'abord » (ses données ne le
  distinguaient pas de l'ordre de la liste), corrigée avant d'être crue.

DÉCIDÉ SANS LUI, à lui dire :

- les deux thèmes neufs ne sont pas proposés d'office ;
- la feuille d'un élève reprend aussi ce qu'on ne lui a jamais posé et ce
  qu'il réussit — pas seulement ses échecs ;
- sans compte, la feuille se fait mais rien ne remonte : le lien ne porte
  aucun accès à la classe, et c'est voulu ;
- le nom affiché est celui de la liste de classe, tel quel.

CE QUI RESTE, vu et non corrigé : sur la feuille imprimée, les cotes du pavé
et de la pyramide (« 8 cm », « h = 3 cm ») sont minuscules — la figure est
bornée à 30 mm de haut pour que dix questions tiennent sur une page.

### 86. Le Chat Géomètre sans « Valider », et des tracés sans tourner — 3 décembre

« enlève le bouton valider pour le chat géomètre. Si le chat fait le bon
parcours, un message pour dire que 'est bon et on passe à la question
suivante. Rajoute encore des épreuves juste avec du dessin mais sans tourner
(et explique le lever de stylo) »

CE QU'IL DEMANDE :

1. plus de bouton « Valider » : c'est « Lancer » qui juge ; si le chat repasse
   la figure, un message le dit et l'on passe à la figure suivante ;
2. d'autres figures où l'on dessine SANS TOURNER ;
3. EXPLIQUER le lever de stylo.

CE QUI A ÉTÉ FAIT (v1302) :

**Plus de « Valider »** (`core/activities/scratchBlocs.js`) : c'est « ⚑ Lancer »
qui juge. Si le chat repasse la figure, « ✓ C'est bon : le chat a repassé la
figure ! » s'écrit sur la feuille, la session compte la bonne réponse, et la
figure suivante arrive seule. Sinon, « Pas encore : … » dit ce qui ne va pas
(la phrase que « Valider » réservait à la carte d'erreur) ; un essai manqué ne
compte pas, ne ouvre aucune carte, et s'efface dès qu'on retouche le
programme. La phrase est posée SUR la feuille, en bas : sous les boutons, elle
aurait poussé l'atelier à chaque essai. L'atelier libre garde « J'ai fini ».

UNE SORTIE, décidée sans lui : sans « Valider », une figure ratée ne se rendait
plus — en évaluation (ni indice ni « Montre-moi »), l'élève restait dessus pour
toujours. Dans ce cas seulement, « Passer cette figure » paraît au deuxième
essai manqué ; la figure compte fausse et le chat montre le bon programme.

**Quatre figures sans tourner** (`core/generators/scratch.js`), ni « tourner »
dans la palette ni angle dans le programme, chacune avec UNE idée sur le
stylo :
- « Les pointillés » — lever et poser, plusieurs fois de suite ;
- « Le trait plus loin » — le stylo est POSÉ au départ : il faut le lever avant
  de bouger, sinon le chat trace un bout en trop ;
- « Le message secret » — long, court, long : on compte chaque morceau, trait
  ET trou ;
- « Les pointillés, avec une boucle » — après le carré à la boucle, pour que
  « répéter » n'arrive pas avant d'avoir été mérité.
Les trois premières se jouent juste après « Le trait coupé » : dix tracés
simples avant le carré, dont cinq où le stylo se lève. Numéros enregistrés 18
à 21 : les séances déjà faites ne bougent pas.

**Le lever de stylo, expliqué** — trois choses, parce que ce qui se comprend
mal, c'est ce qu'on ne VOIT pas (le chat stylo levé avance quand même) :
- une fenêtre « Le stylo du chat » la première fois qu'une figure s'en sert —
  le trait coupé dessiné, les deux vraies pièces, et « il reste comme on l'a
  laissé » ; le bouton « ✏️ Le stylo » la rouvre ;
- sur la feuille, le chemin fait stylo levé en POINTILLÉS ORANGE ;
- dans le coin de la feuille, « ✏️ stylo posé : il écrit » / « ✋ stylo levé :
  il n'écrit pas », qui change pendant que le chat avance.

TROUVÉ EN MESURANT : sur « Le trait plus loin », le programme qui oublie de
lever le stylo s'entendait dire « ta figure est trop GRANDE : raccourcis les
côtés » — à qui avait le bon trait, au bon endroit, de la bonne longueur. Sur
une figure à stylo, un tracé qui couvre toute la figure avec du trait en trop
dit maintenant « il écrit aussi là où il ne faut pas : un trait trop long, ou
un endroit où le stylo aurait dû être levé » (`core/scratchScore.js`).

MESURÉ :
- `tools/sondeChatGeometre.mjs`, 44 exigences : plus de « Valider » ; lancer
  faux → « Pas encore… compte les carreaux », pas de carte, la scène ne bouge
  pas ; bon programme → « C'est bon » et figure suivante ; la fenêtre du stylo
  s'ouvre seule une fois ; les 21 figures à cases carrées, sur six écrans ;
- la sortie « Passer cette figure » sous une politique sans aide : cachée,
  visible au deuxième essai manqué, puis figure suivante ;
- `tests/chatGeometre.test.mjs` : sept épreuves neuves, onze défauts remis et
  vus tomber.

LIMITE : sur un petit téléphone (360 × 640), la feuille ne fait que 130 px de
haut, et une phrase « Pas encore » de trois lignes en couvre la moitié.

### 87. « le 1, c'est le jeux vifs » — 3 décembre

Réponse aux trois points restés ouverts :

« le 1, c'est le jeux vifs, qui galèrent à cause du serveur. 2, non ne fais
pas, oui fais le 3 »

1. le jeu qui « ne fonctionne pas chez les élèves », ce sont les JEUX VIFS,
   à cause du serveur — c'est la remarque 82, et c'est ce qu'a traité la v1300
   pour MultiKart (plus de battement à la seconde) ;
2. NE PAS passer le plateau des nombres au même régime ;
3. corriger les deux limites de mise en page : les cotes minuscules du pavé et
   de la pyramide sur la feuille d'automatismes imprimée, et le « Pas encore »
   du Chat Géomètre qui couvre la moitié de la feuille sur un petit téléphone.

CE QUI A ÉTÉ FAIT (v1303) :

**1. Rien de neuf à faire.** En classe, deux jeux vifs passent par le serveur :
MultiKart, repris en v1300 sur le modèle du défi, et le plateau des nombres,
qu'il ne veut pas qu'on touche. Les trois autres (chat perché, ruée, pluie) ne
se jouent qu'en démonstration, sur un seul écran. Ce qu'il faudra : qu'il
relance MultiKart en classe et dise si ça tient.

**3a. Les cotes de la feuille imprimée** (`ui/sujetAutomatismes.js`,
`agrandirLesCotes`). MESURÉ : « 8 cm », « h = 3 cm » faisaient 2,4 mm de haut,
l'énoncé 3,7. Chaque texte de figure trop petit est agrandi jusqu'à 3,2 mm, une
fois la page posée (au chargement, quand les polices sont là, et juste avant
d'imprimer) ; ceux qui dépassent déjà gardent leur taille. Après : 3,4 mm.

**EN MESURANT, UN DÉFAUT PLUS GROS** : le sujet devait tenir sur UNE feuille (le
code l'annonçait), et onze sujets sur vingt-quatre débordaient, jusqu'à 338 mm
pour 277 de page utile — les questions 9 et 10 s'imprimaient seules sur une
deuxième feuille. Deux causes :
- la roue des probabilités n'était bornée par rien : une case de dix
  centimètres à elle seule. Bornée à 30 mm comme les autres figures (et une
  première règle la faisait DISPARAÎTRE : regardé, corrigé) ;
- et le nombre de figures. La feuille a maintenant la largeur du papier à
  l'écran aussi, ce qui permet de mesurer sa hauteur imprimée ; trop haute,
  elle est réduite juste ce qu'il faut (`tenirSurUnePage`), jamais sous 75 %.
Après : les vingt-quatre sujets tiennent sur une feuille, le corrigé sur
l'autre ; par la vraie fenêtre d'impression, réduits à 86 % et 79 % pour les
deux plus chargés.

**3b. Le « Pas encore » du Chat sur un petit téléphone**
(`core/activities/scratchBlocs.js`). MESURÉ à 360 × 640 : la feuille fait
130 px, la phrase en couvrait 63 %. Sous 200 px de feuille, elle tient sur une
ligne et finit par « lire ▾ » : un doigt l'ouvre en entier, un second la
retire. Partout, un doigt sur la phrase la retire. Après : 25 %.

Épreuves : deux de plus (`tests/chatGeometre.test.mjs`,
`tests/automatismesParLien.test.mjs`), sept défauts remis et vus tomber.
Sondes vertes : `sondeAutomatismesClasse`, `sondeLienAutomatismes`,
`sondeChatGeometre`.

### 88. « dans le kart, copmment on active le bonus » — 4 décembre

La question, puis, après l'explication (trois bons résultats d'affilée, puis
le bouton rond en bas à droite, ou la barre d'espace) et la proposition de
rendre ce bouton plus visible quand un bonus arrive : « go ».

CE QU'IL DEMANDE : qu'on VOIE, au moment où le bonus est gagné, où appuyer.
Sa question dit que ce n'était pas le cas — ni pour lui, ni sans doute pour
ses élèves.

CE QUI A ÉTÉ FAIT (v1304, `games/multiKart.js`) :

REGARDÉ AVANT, à 390 px : le bonus gagné était un rond de 52 px dans le coin,
son mot « Bonus » débordait du rond, et l'annonce — deux secondes — disait
« touche le bouton » sans dire lequel. Après :
- le bouton grossit quand un bonus l'attend (64 px au téléphone, 96 à
  l'ordinateur) ; son HALO bat, le bouton ne bouge plus (il gonflait : un
  doigt vise mal une cible qui change de taille, et Playwright lui-même
  refusait de la toucher) ;
- une bulle jaune fléchée se pose au-dessus et y reste tant que le bonus
  attend : « Touche ici ! » sur un appareil qu'on tient au doigt, « Espace, ou
  clique ici » sur un ordinateur ; elle part dès que le bonus sert ;
- l'annonce dit le geste : « Champi-turbo — touche le bouton Bonus, en bas à
  droite », ou « — appuie sur Espace » ;
- sans animation pour qui les a coupées (`prefers-reduced-motion`).

MESURÉ : bulle dans l'écran aux deux tailles, partie après usage, turbo
déclenché, au doigt et à la barre d'espace ; `tools/kartDeClasse.mjs` vert
(34) ; une épreuve neuve dans `tests/multiKart.test.mjs`, trois défauts remis
et vus tomber.

### 89. « intègre moi cela et permet le multi joueur, toujours sur du calcul » — 4 décembre

Avec un fichier joint : « star_multi_3d_escadron_des_tables.html », une page
autonome de 3 700 lignes — un jeu de tir en 3D dans un cockpit, où l'on abat
les vaisseaux qui valent le nombre affiché et passe les portes du bon
résultat.

CE QU'IL DEMANDE : (1) que ce jeu entre dans le logiciel ; (2) qu'on puisse y
jouer À PLUSIEURS ; (3) « toujours sur du calcul » — le multijoueur ne doit pas
devenir un jeu de tir entre élèves.

CE QUI A ÉTÉ FAIT (v1305) :

**Le jeu, tel qu'il l'a apporté** (`games/starMultiMoteur.js`). Porté ligne pour
ligne — dessin, vaisseaux, portes, sons, règles. Seuls changements : la page
devient une boîte (racine d'ombre : ses styles et les nôtres ne se croisent
pas), ce qui écoutait la fenêtre se retire en partant, et quatre accroches.

**Ce qui le relie au logiciel** (`games/starMulti.js`), catalogue
`calc-star-multi`, code `XS`, compté en calculs (vingt par défaut) :
- les réglages viennent du catalogue — tables, mission, vitesse, vagues ; la
  carte de configuration de la page d'origine est cachée (dans une séance,
  c'est le professeur qui règle) ;
- chaque calcul va au carnet, avec sa table : vaisseau juste abattu, faux
  vaisseau touché, bonne et mauvaise porte, vaisseau égal laissé passer —
  et une rafale sur le même faux vaisseau n'écrit qu'UNE erreur (MESURÉ : trois
  lignes identiques avant) ;
- la démonstration se joue seule : le pilote vise, esquive, ne tire pas à
  travers un faux vaisseau, et tourne sans fin ;
- au doigt : l'accueil dit « glisse le doigt / touche l'écran » au lieu de
  « souris / clic droit », les boutons font 40 px ; sur téléphone, rien ne
  dépasse (MESURÉ : le son et « Auto-Tir » sortaient de l'écran), et la focale
  suit la largeur — le chasseur cachait les calculs des vaisseaux.

**Le multijoueur : la mission de la classe, en deux escadrons**
(`ui/escadronDeClasseUI.js`, `ui/jeuDeClasseUI.js`, onglet « Star Multi » du
direct, `api/lib/jeu.php`). Bâtie comme le défi et la course reprise — ce qu'il
a dit deux jours plus tôt : « Les jeux vifs dépendent trop du serveur ».
- Le professeur règle les tables, la mission, la vitesse et la durée (2, 3 ou
  5 minutes), et lance ; toutes les tablettes décollent ensemble.
- Chacun pilote son chasseur et calcule ses cibles : RIEN de ce qui se joue ne
  passe par le réseau. Ce qui voyage, toutes les quatre secondes, c'est un
  nombre — mes calculs justes. Le serveur en fait la somme par escadron (les
  Bleus, les Orange — les équipes du plateau).
- « Toujours sur du calcul » : on ne tire pas sur les autres. Le seul moyen
  d'aider son escadron est de trouver ce qui vaut le nombre affiché.
- Perdre ses boucliers ne fait pas quitter la mission : ils se rechargent.
- À la fin, chacun lit le même vainqueur et ses propres calculs justes ; les
  derniers points partent aussitôt, et le serveur les prend encore cinq
  minutes (la marge de la course, étendue à la mission).
- Rien au carnet : c'est un jeu de classe, comme la course.

MESURÉ :
- `tools/sondeStarDeClasse.mjs` (17 exigences) : le professeur lance depuis
  son onglet ; trois élèves connectés à des instants décalés décollent à 1 ms
  près ; deux pilotes automatiques font de 62 à 67 calculs justes en deux
  minutes, l'élève qui ne touche à rien 1 ou 2 ; chaque cockpit et le pupitre lisent les deux
  escadrons ; 14 à 16 appels au serveur par minute et par tablette ; à la fin,
  les trois bilans disent le même vainqueur — « Les Bleus l'emportent, 131 à 1 »
  à une passe, « Les Orange l'emportent, 69 à 67 » à la suivante (les équipes
  ne tombent pas pareil) —, et c'est la somme exacte ;
  « Fermer » rend la tablette, qui se tait ;
- le jeu seul, dans un parcours, à l'ordinateur et sur quatre écrans ;
- `tools/testApi.php` : trois vérifications de plus (683) ;
- `tests/starMulti.test.mjs` : dix épreuves, dont trois cents escadrons et
  trois cents portes tirés sur quatre jeux de tables (chaque vaisseau « égal »
  vaut la cible, aucun autre) ; douze défauts remis et vus tomber.

DÉCIDÉ SANS LUI, à lui dire :
- le multijoueur est un jeu d'ÉQUIPES qui calculent, pas un combat entre
  élèves — c'est ma lecture de « toujours sur du calcul » ;
- les deux escadrons sont les équipes du plateau, pas des équipes choisies ;
- chacun a ses propres vaisseaux (comme « chacun a son calcul » au kart) ;
- la précision du bilan de classe compte les décisions (juste, faux, laissé
  passer), et non les tirs : l'élève qui ne tirait pas lisait « 100 % ⭐⭐⭐ ».

LIMITES :
- pas d'écran à projeter au mur (la course en a un) : le score des escadrons
  se lit sur chaque tablette et au pupitre ;
- sur téléphone, le vaisseau aligné sous le réticule reste caché par le
  chasseur, comme dans la page d'origine — on le lit avant de s'aligner.


### 90. « As tu fais des exercices sur la relation de Chasles ? » — 6 décembre

> « As tu fais des exercices sur la relation de Chasles ? »

Non : aucun exercice, aucune compétence, aucun automatisme ne portait le mot.
La plus proche était « La Course de Vecteurs », qui additionne des vecteurs
sans jamais écrire la relation. Trois lectures proposées (vecteurs de
seconde, longueurs sur une droite, angles adjacents). Réponse :

> « Le 1 » — « Je te donne des idées »

Avec deux photos d'un manuel de seconde :
- exercice 68 : « On considère les vecteurs u et v ainsi que le point A.
  Construire les points B, C et D tels que AB = −3u ; AC = 7/4 v et
  AD = 3/2 u − 2v » (sur un quadrillage) ;
- exercices 69 et 70 : un PAVAGE de parallélogrammes, vingt-quatre nœuds
  nommés A à X colonne par colonne (A, B, C, D en bas de la première
  colonne… ; E, F, G, H ensuite), et « Compléter les égalités suivantes
  par la lettre qui convient » :
  FS − NU = R… ; P… = −2/3 IL ; A… = 3AE + 2AB ; T… = −2AI − 2/3 AD.

LA LIGNE ROUGE TIENT : on ne trace rien. L'élève LIT le pavage et nomme un
point ; l'exercice 68, qui demande de construire, reste au cahier — c'est le
geste.

> « Classe seconde » — « Oui mais fais aussi des exercices classiques »

Donc, en plus du pavage : les exercices de calcul vectoriel qu'on fait au
tableau — SIMPLIFIER une somme (AB + CA = CB), une différence (MA − MB = BA),
reconnaître le vecteur nul (AB + BC + CA), compléter une égalité
(AC + … = AD), décomposer en passant par un point, le parallélogramme
(AB + AD = AC) et le milieu (IA + IB = 0).

CE QUI A ÉTÉ FAIT (v1306) — un chapitre neuf, « Vecteurs », en seconde ; deux
compétences (`geo.vecteur.chasles`, `geo.vecteur.multiple`) ; trois exercices,
à choisir parmi des propositions — la réponse est un vecteur ou une lettre,
elle ne se tape pas au pavé numérique.

**Simplifier avec Chasles** (`core/generators/vecteursCalcul.js`) — les
exercices classiques, lettres seules, sept marches :
- deux vecteurs dans l'ordre (AB + BC) ou non (BC + AB) ;
- trois vecteurs mélangés ;
- une différence : XY − ZY, et MA − MB = BA ;
- le vecteur nul (AB + BC + CA ; AB − AC + BC) — et une fois sur trois, trois
  vecteurs qui NE font PAS le vecteur nul (AB + BC + AC = 2AC) ;
- compléter : AB + … = AC, … + BC = AC, AB − … = AC ;
- décomposer AB en passant par un point M (AM + MB, ou MB − MA) ;
- le parallélogramme (AB + AD = AC ; AB = DC, figure posée) et le milieu
  (IA + IB = 0).
Chaque leurre est la réponse d'une faute nommée — le vecteur à l'envers, les
lettres prises dans l'ordre où elles sont écrites, le signe moins oublié, le
vecteur nul vu partout —, et chaque indice DESSINE la chaîne des flèches mises
bout à bout, puis la flèche du résultat.

**La Relation de Chasles** et **Multiples et Combinaisons de Vecteurs**
(`core/generators/vecteursPavage.js`) — l'exercice 69 du manuel : le même
pavage de parallélogrammes, nœuds nommés A à X colonne par colonne, et
« complète par la lettre qui convient » :
- Chasles bout à bout ; une somme dont les lettres ne se touchent pas ;
  retrouver le point de DÉPART (…K = GS) ; une différence (FS − NU = R…) ;
- un multiple (P… = −2/3 IL) ; une combinaison (A… = 3AE + 2AB, et depuis un
  autre point : T… = −2AI − 2/3 AD).
Les indices fléchent le pavage : les vecteurs donnés, puis le chemin depuis
le point de départ, puis le résultat entouré. Les fractions sont en colonnes.

LA LIGNE ROUGE : on lit, on nomme ; rien ne se trace. L'exercice 68 (construire
B, C, D sur un quadrillage) reste au cahier.

MESURÉ :
- les quatre égalités de l'exercice 69 retombent sur les lettres du manuel
  avec ce pavage (X, N, O, B) ;
- `tests/vecteursPavage.test.mjs` : mille questions par marche, l'égalité
  relue dans le texte et refaite sur le pavage ; cinq défauts remis, vus
  tomber ;
- `tests/vecteursCalcul.test.mjs` : cinq cents questions par marche, refaites
  avec des coordonnées tirées au hasard (le parallélogramme et le milieu avec
  les leurs) — une seule proposition juste parmi les quatre ; six défauts
  remis, vus tomber ;
- `tools/sondeVecteurs.mjs`, au téléphone et à l'ordinateur, treize marches :
  flèche posée au-dessus des lettres, propositions dans l'écran, bonne réponse
  comptée, mauvaise réponse qui dit sa faute, indice dessiné — 134 exigences,
  aucune fenêtre native ni erreur de page.

DÉCIDÉ SANS LUI, à lui dire :
- l'aide d'usage s'applique comme ailleurs : deux propositions aux premières
  questions, puis quatre ;
- pas de fiche imprimée : la fiche PDF ne sait pas poser le pavage ni les
  flèches au-dessus des lettres.

> « Oui fais le » — à « Si tu veux une version papier, je peux la faire. »

Donc : la fiche imprimée des trois exercices de vecteurs, pavage et flèches
au-dessus des lettres compris.

CE QUI A ÉTÉ FAIT (v1307) — les trois exercices de vecteurs ont leur fiche
(`ui/fiches/vecteurs.js`, « Imprimer » depuis l'exercice) :
- **Simplifier avec Chasles** : un calcul par bloc — la consigne, l'égalité
  avec ses flèches, un pointillé SOUS UNE FLÈCHE là où l'on écrit le vecteur ;
  « décompose en passant par M » a deux places ; le parallélogramme est
  dessiné à côté quand l'énoncé en parle.
- **Sur le pavage** (les deux exercices) : un bloc porte le pavage et QUATRE
  égalités, comme l'exercice 69 — la lettre manquante s'écrit sur le
  pointillé. Fractions empilées.
- Le corrigé écrit les réponses en vert, à leur place.
Les générateurs donnent chaque égalité en « jetons » (vecteur, signe,
coefficient) ; une seule pose en millimètres, lue par l'aperçu et par le PDF.

MESURÉ : les trois feuilles et deux corrigés REGARDÉS (`tools/ficheEnPdf.mjs`,
portrait et paysage) — VU : le titre long passait sous « Nom : » sur le
corrigé, raccourci ; `tests/vecteursFiche.test.mjs`, six épreuves (chaque
lettre du corrigé vérifie son égalité sur le pavage, rien ne sort d'un bloc
étroit), cinq défauts remis et vus tomber.
VU ENSUITE SUR LE CORRIGÉ, et corrigé : deux calculs identiques côte à côte
(« AB = ? dans ABCD ») — la feuille écarte maintenant ce qu'elle a déjà posé
(`themesExclus`), une épreuve tire quarante feuilles de douze calculs.

### 91. « On a ce genre d exercice la c est sur labomep » — 6 décembre

> « On a ce genre d exercice la c est sur labomep »

Deux photos d'une séquence Labomep « calcul algébrique » (dix exercices) :
développement de (ax+b)(cx+d) niveaux 1 et 2 ; bilan des identités
remarquables (ax+b)² ; factorisation par ax+b niveaux 1, 2, 3 ; reconnaître un
carré remarquable (x ± b)² puis (ax ± b)² ; factorisation maximale de
c² − (ax+b)² puis de (ax+b)² − (cx+d)².

L'exercice ouvert, « Factorisation en utilisant un facteur commun » :
« Tu dois factoriser l'expression f(x) = (−4x+2)(x−2) + 4(x−2) et tu as droit
à 6 étapes. La solution doit être donnée sous la forme la plus factorisée
possible avec des facteurs de la forme ax+b avec a et b entiers les plus
proches de 0 possibles ou k avec k entier. Appuie sur la touche Entrée pour
tester tes calculs. Clique sur OK seulement pour répondre à la question. »
L'élève a écrit (x−2)(−4x+6) ; « Il reste 5 essais et une validation » — la
forme attendue est −2(x−2)(2x−3).

CE QUI FAIT L'EXERCICE : on écrit l'expression ENTIÈRE, ligne après ligne ;
chaque ligne est TESTÉE (égale ou non à la précédente) sans être notée ; on
ne valide qu'à la fin, et la fin doit être factorisée AU MAXIMUM.

À ma proposition de trois ajouts (le mode « brouillon testé » de Labomep ;
« reconnaître un carré remarquable » ; le bilan des identités avec un
coefficient devant x) :

> « oui pour les 3 »

CE QUI A ÉTÉ FAIT (v1308)

**1. Le brouillon testé** (`core/activities/litteralSaisie.js`, réglage
« Pas à pas » → « Au brouillon », cartes « Factoriser au brouillon » et
« Développer au brouillon »). L'écran de sa photo, mot pour mot :
- on écrit l'expression ENTIÈRE, ligne après ligne ; « Tester ma ligne » ou la
  touche Entrée dit seulement si elle est encore égale à l'expression de
  départ ; la ligne égale rejoint la chaîne (verte), celle qui ne l'est plus
  reste sous les yeux, barrée ;
- six essais ; une ligne illisible ou retestée n'en coûte pas ;
- « C'est ma réponse » : deux validations. La première dit POURQUOI ce n'est
  pas fini — « (−4x + 6) se factorise encore » — sans compter d'erreur ; la
  seconde soumet ;
- « Recopier ma dernière ligne », comme le bouton de Labomep ;
- rien d'une ligne testée ne va à la séance : seule la réponse compte.

**2. Reconnaître un carré remarquable** (carte du même nom, barreaux 8 et 9
de `factorisation.js`) : x² ± 2bx + b² puis (ax)² ± 2abx + b², a et b premiers
entre eux. Leurres : le signe contraire, a² − b², b² mis à la place de b, le
coefficient non pris en racine, 2b pour b.

**3. Le bilan des identités** (carte « Identités remarquables : le bilan »,
barreaux 12 et 13 de `developpement.js`) : (ax ± b)² dans ses HUIT
configurations — signe de a, signe de b, ordre des deux termes — et
(ax − b)(ax + b).

LES EXERCICES D'AVANT NE BOUGENT PAS. J'avais d'abord ajouté les marches
neuves à « Développer » et à « Factoriser » ; quatre gardes du dépôt sont
tombées, et deux avaient raison sur le fond : à douze marches le panneau de
« Développer » se REPLIE en temps, et « tout est coché par défaut » est la
règle des exercices à progression. Le bilan et le carré ont donc chacun leur
générateur (`lit.identites`, `lit.carre-remarquable`), fabriqués par la même
fonction que les deux anciens — même juge, même pas à pas, même brouillon.

TROUVÉ EN MESURANT, deux défauts anciens, corrigés :
- recopier l'énoncé — « (x + 6)(x + 6) » pour (x + 6)², « 8(x + 4) » — était
  compté comme un développement JUSTE dès que le pavé avait des parenthèses
  (donc dans « Développer pas à pas ») ;
- dans « Développer pas à pas », la première ligne demandée de la double
  distributivité, « x×x + x×7 + 4×x + 4×7 », était refusée par « il reste un
  produit de deux nombres », sans compter d'essai : l'élève restait bloqué
  devant la ligne qu'on lui demandait.

MESURÉ :
- `tools/sondeBrouillon.mjs`, téléphone et ordinateur : 36 exigences ;
- `tools/sondePasAPas.mjs` (neuve) : les dix-sept pas à pas de « développer »
  et « factoriser », chaque ligne demandée tapée et acceptée, la réponse
  comptée — 35 exigences ; avant correction, la marche 6 tombait à la ligne 1 ;
- `tests/calculAlgebrique.test.mjs` : huit épreuves, dont l'exemple de la
  photo ((x − 2)(−4x + 6) pas fini, −2(x − 2)(2x − 3) fini) ; sept défauts
  remis, vus tomber.

DÉCIDÉ SANS LUI, à lui dire :
- le test d'une ligne ne dit pas si elle est FINIE : c'est à l'élève de le
  décider en validant (comme sur Labomep) ;
- la première validation ratée ne compte pas d'erreur au carnet, la seconde
  oui ;
- pas de brouillon en démonstration (elle montre la réponse).
- quatre cartes de plus au catalogue, alors qu'il avait demandé d'en avoir
  MOINS (« on a quand même beaucoup d'exercices pour la même chose ») : deux
  « au brouillon », comme les « pas à pas » prêtes qu'il avait aimées, et deux
  pour les contenus neufs. À replier s'il préfère.

### 92. « je n'ai eu aucun bilan » — et les séances déjà faites, en une ligne — 7 décembre

> « j'ai fait une séance avec une classe (que j'ai modifié après) mais je n'ai
> eu aucun bilan et aussi les séances déjà faite (donc faite au moins par un
> élève) dans la rubrique les séances dans une classe, il faut les signaler et
> peut etre les présenter en une ligne non ? »

Capture à l'appui : la rubrique « De la plus récente à la plus ancienne. »,
deux cartes — « Ordre - Graduation » (18 étapes · 194 questions ·
entraînement, il y a 3 jours) et « Révisions - 6ème » (18 étapes · 150
questions, le 5 novembre) —, chacune avec « mettre en cours », « à rendre
pour… », « + un exercice », « retirer un exercice ». Rien ne dit qu'elles ont
déjà été faites, ni par combien d'élèves.

DEUX CHOSES :
1. une séance faite par la classe, puis MODIFIÉE, n'a donné aucun bilan ;
2. dans « Les séances » d'une classe, une séance déjà faite (au moins un
   élève) doit se SIGNALER, et peut-être se replier sur une ligne.

CE QUI A ÉTÉ FAIT (v1309)

**1. Le bilan d'une séance modifiée après coup.** MESURÉ en refaisant son
geste (`tools/seanceRetouchee.mjs`) : séance donnée et mise en cours, faite par
l'élève, puis ses exercices remplacés dans Préparer. Le travail était bien au
serveur, sous la bonne séance (l'addition, 20 questions) ; mais le tableau
« Par séance » prenait ses colonnes dans la séance TELLE QU'ELLE EST — deux
colonnes neuves, 0 case remplie sur 12. Le tableau garde maintenant une colonne
pour chaque exercice que des élèves ont fait dans cette séance, même retiré
depuis : il vient après le plan, en italique, marqué « retiré », et une phrase
le dit au-dessus du tableau (`colonnesRetirees`, core/tableauDesExercices.js).

**2. Les séances déjà faites, signalées et repliées.** Le serveur dit, pour
chaque séance de la classe, combien d'élèves y ont clos au moins une étape et
combien l'ont finie (`travauxDeLaClasse`, `quiAFaitLaSeance`,
api/lib/eleves.php) — en UNE lecture pour toute la classe, pas une par séance.
L'onglet « Les séances » montre d'abord celles à faire, en cartes comme avant ;
puis « Déjà faites par la classe », une ligne chacune : le nom, « faite par
24 / 28 · 20 jusqu'au bout », la date, « gérer ▸ » qui déplie la carte entière
(mettre en cours, échéance, + un exercice, retirer), et « bilan » qui ouvre
directement le tableau de cette séance. La séance EN COURS reste une carte.

TROUVÉ EN MESURANT, et corrigé : `donnerAuServeur` calculait l'identité de la
séance sur ce qu'on lui passait. Reçue dans son enveloppe de bibliothèque
(`{ id, name, data }`), une séance n'avait aucune étape visible, et TOUTES
avaient la même identité — « path_cVTV238 » pour deux séances sans rien de
commun ; le serveur rangeait alors le travail de l'une sous l'autre. L'écran
de Rémy passe le parcours lui-même et n'y tombait pas ; deux sondes du dépôt y
tombaient, dont celle du 26 novembre, qui passait par chance.

MESURÉ :
- `tools/seanceRetouchee.mjs` (neuve) : 15 exigences, dont le tableau rempli
  après modification, la ligne de 37 px, « gérer » qui rend ses gestes,
  « bilan » qui ouvre la bonne séance, la ligne au téléphone (390 px) ; avant
  correction, 0 case sur 12 ;
- `tools/bilanParSeance.mjs` rejouée : verte, et désormais pour la bonne raison ;
- `tools/testApi.php` : cinq vérifications de plus (688) — étape close =
  faite, finie = finie, ouverte sans rien clore ≠ faite, personne = 0, un
  travail hors séance n'en fait aucune ; trois défauts remis, vus tomber ;
- `tests/seancesFaites.test.mjs` : cinq épreuves, cinq défauts vus tomber.

DÉCIDÉ SANS LUI, à lui dire :
- « faite » veut dire qu'au moins un élève y a CLOS une étape : un « Jouer »
  pressé sans rien faire ne replie pas la séance ;
- repliée n'est pas retirée : les élèves la voient toujours dans leur liste.

> « même les séances non faites, replie les »

Capture à l'appui : « Révisions - 6ème » et « Géométrie et additions » encore
en cartes au-dessus de « Déjà faites par la classe ». Toutes les séances se
replient donc sur une ligne ; seule celle EN COURS garde sa carte (décidé sans
lui, à lui dire — c'est sur elle qu'on règle l'heure, et le bandeau du haut la
nomme déjà).

CE QUI A ÉTÉ FAIT (v1310) — toutes les séances sur une ligne : « Pas encore
faites » (le nom, l'échéance s'il y en a une, la date, « gérer ▸ »), puis
« Déjà faites par la classe » (avec « faite par N / M » et « bilan »). Seule la
séance EN COURS garde sa carte. « bilan » n'apparaît que sur une séance faite :
ailleurs le tableau serait vide.

MESURÉ : `tools/seanceRetouchee.mjs`, 17 exigences — la séance jamais ouverte
est une ligne dans « Pas encore faites », sans « bilan », et aucune carte ne
reste quand rien n'est en cours ; `tests/seancesFaites.test.mjs` tombe sur
l'écran d'avant (les séances à faire en cartes).

### 93. « j'ai fait ce jeu » — PRISMA 6ème : l'Architecte des Nombres — 7 décembre

> « j'ai fait ce jeu »

Un fichier HTML de 254 Ko, 4 714 lignes : un parcours en 3D (three.js r128)
où l'on avance de dalle en dalle, chaque dalle appliquant une opération de
sixième au nombre courant — décimaux en virgule fixe exacte, fraction d'une
quantité, « virgule magnétique » pour ×10 / ÷10, pourcentages, ponts à
condition (pair, divisible par 3, encadrement…) — jusqu'au portail. 46 niveaux
en 6 chapitres, un solveur en largeur, un mode sans fin, neuf présentations
des réponses, une ardoise, un mémo de cours.

CE QUI DEMANDE UNE DÉCISION AVANT DE L'INTÉGRER : il charge Tailwind et
three.js depuis des CDN, que la politique de sécurité du logiciel refuse
(`script-src 'self'` + empreintes). Il faudrait ranger three.js dans le dépôt
(environ 600 Ko, chargé seulement à l'ouverture du jeu) et traduire une fois
pour toutes ses classes Tailwind en CSS ordinaire.

À ma question — l'intégrer au catalogue, l'intégrer avec un jeu de classe, ou
seulement un avis — : « L'intégrer au catalogue » (comme Star Multi : un
exercice de sixième qu'on pose dans une séance ou qu'on envoie par lien, les
erreurs de calcul au carnet, le jeu gardé tel quel).

CE QUI A ÉTÉ FAIT. Le jeu est au catalogue sous « PRISMA 6ème » (code RY),
en calcul mental de sixième, et il reste le sien : `js/games/prismaMoteur.js`
est sa page portée, `js/games/prisma.js` ce qui la relie au logiciel.

- **three.js r128 est servi avec l'application** (`vendor/three`, 603 Ko, la
  version exacte de sa page) et chargé à l'ouverture du jeu SEULEMENT ; il est
  gardé dans le cache hors ligne comme Python. Tailwind est traduit une fois
  pour toutes en CSS (22 Ko, les seules classes employées) ; Cinzel et
  JetBrains Mono sont servies avec l'application (74 Ko), Inter devient
  Outfit, la police du logiciel.
- **Le jeu vit dans sa boîte** : racine d'ombre, taille lue sur la boîte et
  non sur la fenêtre, écouteurs détachés et boucle 3D arrêtée en sortant —
  MESURÉ : après la sortie, la boucle et les écouteurs sont coupés.
- **Le professeur règle le départ** : l'élève choisit, la campagne (un
  chapitre seulement, s'il le veut — les autres boutons disparaissent), ou le
  défi infini (thème et difficulté imposés).
- **Le « Mode Libre » est caché** : on s'y déplace sans calculer, et dans le
  logiciel le calcul EST l'exercice.
- **L'étape se compte en PORTAILS** (trois par défaut), et chaque calcul va
  au carnet en morceau, à sa compétence — « 4,7 × 100 » sous ×10/×100, un pont
  IMPAIR sous la parité, « + 3/4 » sous l'écriture décimale d'une fraction. Un
  portail franchi après une erreur de calcul ne compte pas « du premier coup ».
- **La compétence du portail est ce que le niveau enseigne** : la première
  version prenait le calcul le plus fréquent, et « Le Sentier Impair » se
  rangeait en addition (MESURÉ dans la sonde) ; il va maintenant sous la
  parité.
- **Un niveau rejoué n'est pas un portail de plus.** Le bouton « Rejouer » du
  bilan relançait le même sanctuaire comme une question neuve : trois
  « Rejouer » du niveau 1 finissaient une étape de trois portails. Un niveau
  de la campagne est maintenant UNE question, et rejoué sans faute il ne
  passe pas « du premier coup » — MESURÉ dans la sonde, qui rejoue le
  niveau 1 entre les deux portails.
- **PRISMA ne se note pas**, comme le Pousseur ou la Tour de Hanoï : un
  portail ne se rate pas, chaque fausse proposition étant retirée, et en
  barème « ratio » tout élève qui traverse aurait 20. C'est l'épreuve des
  exercices notables qui l'a dit. Les calculs, eux, sont jugés un par un :
  carnet, bilan par compétence, réponse donnée et attendue.

MESURÉ : `tools/sondePrisma.mjs` ouvre l'exercice comme un élève et JOUE deux
niveaux en cliquant les dalles à l'écran et les propositions (une fausse
d'abord), et rejoue le premier entre les deux — 14 exigences sur 14, sans
erreur de page ni fenêtre native, sur
ordinateur ET au téléphone (390 px). Au téléphone, le jeu se joue mais serré :
le bandeau du haut couvre la moitié du plateau, et la case visée tombe parfois
dessous — l'élève passe alors par la croix de Rémy, comme la sonde (12 pas au
doigt, 7 par la croix) ; les propositions touchent les bords de l'écran. Sa
mise en page n'est pas retouchée sans son avis ;
`tests/prisma.test.mjs`, 9 épreuves, dont chaque dalle et chaque pont des 56
niveaux (et du défi infini) qui trouve une compétence existante. Elle tombe sur
six défauts remis, dont le rejeu compté comme un portail neuf. (Il y a 56 niveaux et 7 chapitres, et non 46 et 6 comme
je l'avais écrit plus haut en lisant la page trop vite.)

### 94. PRISMA au téléphone : « Oui carrément » — 7 décembre

À ma question — « veux-tu que je l'allège sur petit écran (bandeau replié,
gemmes rentrées), ou la gardes-tu pour les tablettes ? » — :

> « Oui carrément »

Ce qui avait été MESURÉ à 390 px par `tools/sondePrisma.mjs` : le bandeau du
haut couvre la moitié du plateau, la case visée tombe dessous (7 pas sur 19
joués par la croix faute de pouvoir toucher la dalle), et les propositions de
calcul touchent les bords de l'écran.

CE QUI A ÉTÉ FAIT — au téléphone seulement (sous 640 px de large, ou en
portrait pour la caméra) ; sur l'ordinateur et la tablette couchée, le jeu de
Rémy est inchangé, et la sonde le vérifie (Rayons 3D, 44°, sans recul).

- **Le bandeau se resserre** : deux rangées et une ligne au lieu de quatre —
  le menu, le titre du niveau et « Gardien / Cible » ; les six outils en
  icônes (leur nom reste lu par le lecteur d'écran) ; les coups et la chaîne
  de calcul. Les sélecteurs de présentation quittent le bandeau et la fenêtre
  de calcul : ce sont des réglages, ils restent sur l'écran d'accueil. MESURÉ :
  38 % de la hauteur avant, 19 % après.
- **La caméra s'ouvre et recule en portrait** : angle vertical porté de 44° à
  60° (au-delà, l'image se déforme — essayé à 70°), puis recul jusqu'à voir
  quatre à cinq dalles de large. MESURÉ : 22° de large avant, deux ou trois
  dalles visibles ; 15 pas sur 15 se font maintenant en touchant la dalle,
  contre 12 sur 19 avant (7 par la croix, la dalle étant cachée).
- **Les propositions viennent en Astrolabe**, si l'élève n'en a pas choisi
  d'autre : six gemmes en orbite 3D s'empilaient dans un cercle de 130 px
  (REGARDÉ au chapitre 6). Ce n'est pas mémorisé ; « Rayons 3D », choisi sur
  l'accueil, reste respecté. Et ce qui dépasserait du cadre y est ramené.
- **Le toucher qui ouvre un calcul n'y répond plus.** Trouvé par la sonde :
  toucher la dalle « + 2 », et rien d'autre, enregistrait « 2 + 2 = 22 ». Le
  navigateur envoie le clic du toucher APRÈS l'ouverture du calcul, à la
  proposition apparue sous le doigt. MESURÉ sur sept calculs ouverts au
  toucher : 2 répondus tout seuls avec l'Astrolabe, 1 avec les Rayons 3D —
  la version d'hier l'avait donc déjà —, 0 après.
- **Les survols de dessins SVG ne restent plus allumés sous le doigt** : les
  pétales de l'Astrolabe s'allumaient par « fill », que `tools/survolColle.mjs`
  ne regardait pas. L'outil voit maintenant « fill » et « stroke », et en a
  trouvé onze, dans huit fichiers — dont les bornes et les intervalles de la
  droite graduée d'arrondi (`js/core/activities/arrondiDroite.js`), le défaut
  même que Rémy avait photographié sur une autre droite, « La Chute des
  Décimaux ». Ils sont passés sous `@media (hover: hover)` : rien ne change à
  la souris.

### 95. « tout ce qui rendra AtoutMath irrésistible », Labomep, et un QCM de professeur — 7 décembre

> « J aimerai ensuite que tu lances un ou plusieurs agents pour vérifier la
> cohérence graphique les bugs l ergonomie la logique. Bref tu balayes tous
> les points qui vont rendre atout math irrésistible et aussi tu me faire un
> point de comparaison avec labomep je veux qu on soit bien meilleur qu eux »
>
> « Je pensais aussi à la possibilité de générer facilement un qcm pour un
> prof et que ça puisse être noté ou les questions et les réponses sont
> définis et on peut les piocher aussi dans une banque »

Trois demandes : un balayage (graphisme, défauts, ergonomie, logique), une
comparaison avec Labomep, et un QCM que le professeur compose — questions et
réponses écrites par lui ou piochées dans une banque —, noté.

Rendu : `docs/audit-2026-12.md` — 59 lignes repérées A1 à F7, 54 défauts
rejoués et confirmés par un second agent, aucun réfuté ; la comparaison avec
Labomep ; la conception du QCM et ses six questions.

### 96. « corrige tout ce qui est urgent et important » — 7 décembre

> « corrige tout ce que ce qui est urgent et important
> B3 : oui
> B4 : ok
> B7. : ok
> B9 : OK
> E9 -> ca depent l'exercice c'est trop au cas par cas »

Ce qui est demandé : corriger les lignes « bloquant » et « important » du
balayage — A1 à A5, B1 à B4, B7, B8, C1 à C3, D1 à D4, E1, E2 — et trancher
selon mes recommandations :

- **B3** : une interrogation arrêtée par la sonnerie compte 0 pour chaque
  question prévue et jamais posée, et elle paraît au bilan du professeur.
- **B4** : une seule définition du taux, la réussite du premier coup, partout ;
  le direct dit « 6 justes sur 9 essais ».
- **B7** : quand il ne reste qu'une carte, le second essai ne compte plus pour
  le seuil de l'étape.
- **B9** : une paire fausse du Memory reste dans le score du jeu, mais n'entre
  plus au carnet ni dans la maîtrise de la table.
- **E9** : PAS d'échelle de tailles commune. « ça dépend l'exercice c'est trop
  au cas par cas » : la taille d'un texte se décide écran par écran.

Les six questions du QCM restent ouvertes : le QCM n'est pas dans cette
demande.

CE QUI A ÉTÉ FAIT — chaque ligne mesurée au navigateur avant et après, avec
la sonde du vérificateur du balayage, et gardée par une épreuve vue tomber.

- **Ce que l'élève lit** (A1 à A5, et A7). En interrogation, « La bonne
  réponse était : ok » devient « 2x + 12 », « un pavé droit », 4/3 en
  colonnes. Le bilan et le carnet écrivent « Ta réponse : 3/11 — attendu :
  6/11 » au lieu de « faux0 — attendu : ok », et les erreurs anciennes se
  relisent depuis leur graine. Les fractions entre parenthèses et la lettre
  seule s'empilent (« (5 × 7)/(8 × 9) », « 1/n »). Plus de « undefined »
  dans Chasse au Chiffre, plus de « 0.700 » dans l'indice des décimaux.
- **Des notes honnêtes** (B1 à B5, B7 à B9). La note du serveur suit celle du
  navigateur (une épreuve croisée leur donne le même journal). Un indice ne
  coûte plus le point de la question d'avant. La sonnerie : 2/20, et
  l'interrogation reste au bilan. Le direct dit « 6 justes sur 9 essais »,
  D'ensemble et Par séance disent tous deux 50 %. Deux cartes au hasard ne
  valident plus l'étape, et l'écran dit pourquoi. Ctrl+A puis 6 ne fait plus
  tomber l'exigence à 1. Une paire fausse du Memory n'entre plus au carnet.
- **Rien ne se perd** (C1 à C3). Une étape quittée reprend où elle était
  (« 3 / 6 » après la croix, « 4 / 6 » après un rechargement) — en
  entraînement ; une interrogation ne se reprend pas ainsi. Deux onglets
  gardent 4 réponses sur 4. La copie d'automatismes garde ses réponses et son
  chronomètre au rechargement.
- **Le professeur** (D1 à D4). Une classe « 5e Y » reçoit le niveau 5ème, et
  ses automatismes sont de 5ème. Le corrigé PDF garde « Exercice 2 »,
  questions 11 à 16. « mettre en cours » est sur la ligne repliée. Les noms de
  chapitres trouvent leurs exercices ; « Triangles semblables » dit qu'il n'en
  a pas encore — la note de `SANS_EXERCICE` laisse à Rémy de dire si Thalès
  doit y figurer.
- **L'écran** (E1, E2). Les vingt-deux jetons employés sans déclaration sont
  déclarés (ou nommés comme crochets locaux) : les traits de cote se voient,
  la fiche en sombre se lit. « AtoutMath » a retrouvé sa graisse.
- **E9** : rien, comme Rémy l'a dit.

### 97. Les huit décisions qui restaient — 7 décembre

À sa question « dis moi quoi trancher », Rémy a répondu aux huit questions
posées (ma recommandation était proposée en premier) :

- **Triangles semblables** (4e, aucun exercice) : « Oui, rattacher Thalès ».
- **La suite** : « Les « moyen » d'abord, puis le QCM » — les 22 défauts
  « moyen » du balayage (docs/audit-2026-12.md), puis le QCM du professeur.
  (Ma recommandation était l'inverse ; c'est la sienne qui vaut.)
- **QCM, plusieurs bonnes réponses** : « Note partielle » — bonnes cochées
  moins fausses cochées, jamais sous zéro, et l'élève lit « plusieurs
  réponses possibles ».
- **QCM, pénalité** : « Non par défaut, en option » — sa règle du défi, avec
  une case « Je ne sais pas » qui ne coûte rien.
- **QCM, hors ligne** : « Rangé au serveur » — le lien et le QR le désignent.
- **QCM, ordre** : « Le même, mélange en option ».
- **QCM, banque partagée** : « Plus tard, en copie » — les collègues de son
  serveur, chacun sa version.
- **QCM, clé lisible dans la page** : « Oui, le serveur recalcule ».

CE QUI A ÉTÉ FAIT — les 22 « moyen », chacun gardé par une épreuve vue tomber
avec le défaut remis (`tests/balayageMoyens.test.mjs` et les épreuves voisines),
et remesuré au navigateur avec la sonde du vérificateur du balayage, sauf D7.

- **Thalès sous « Triangles semblables »** : le chapitre de 4e montre les deux
  exercices de Thalès ; « triangles semblables » dans la recherche en trouve 2
  (avant : rien).
- **Ce que l'élève lit et compte.** A6 : « 379 minutes » se corrige
  « 6 h 19 » (avant « 6/19 »), et le corrigé imprimé écrit « 7 € ». A8 : une
  faute de calcul à la réduction reçoit « Le nombre seul ne va pas : refais la
  multiplication qui le donne » (avant « l'exposant, lui, ne bouge pas » et
  « Le facteur multiplie CHAQUE terme »). A9 : avec un seul mot coché, le
  vocabulaire du cercle propose quatre tracés (avant un seul). B6 : la carte de
  fin dit « 4 justes en 6 essais » (avant « 4 sur 6 » sous « 4 sur 4 »). B10 :
  quatre questions ratées font quatre cartes au carnet (avant une, « ×4 »).
  B11 : sur 400 questions de cinq exercices, plus aucune question deux fois de
  suite (avant 19, 27, 5, 25 et 11). F1 : le mot du professeur se lit « À
  lire » puis « Lu », et ne compte plus comme un exercice à faire.
- **L'élève au doigt et à l'accueil.** C4 : « Pas de séance » ne s'affiche plus
  avant d'avoir lu les séances (0 rechargement sur 10, avant 10 sur 10). F2 :
  les touches du pavé des fractions font 44 × 44 (avant 36 × 38). E3 : la
  touche « ² » est plus grande que « x » au téléphone. E6 : « Commencer ma
  séance » est un bouton plein. F3 : « Un exercice pour toi » propose d'abord
  le niveau de l'élève, et dit le niveau de chaque ligne.
- **Le professeur.** D5 : « aire » rend 18 exercices au lieu de 87 (plus de
  « Fonction linéaire »), « ratio » 2 au lieu de 45. D6 : la ligne du direct
  nomme l'étape où est l'élève, et « passer », « voir », « indice » la visent.
  D7 : le panneau des dates dit « Ouverte », « En cours » reste réservé à la
  séance imposée. D8 : une classe vide, porte fermée, dit « Collez votre liste
  dans l'onglet Les élèves, puis imprimez les billets ». D9 : « lea.martin »
  entre quand le billet dit « martin.lea » (avant : refusé) — le code reste
  exigé, et le serveur n'essaie l'autre ordre que si le premier ne désigne
  personne. D10 : « pythagore » dans Mes parcours trouve la séance qui le
  contient (avant : « Aucun parcours »). D11 : le corrigé imprimé de
  Pythagore écrit « 29² − 20² », exposants levés (avant « 29^2 − 20^2 », six
  fois sur la feuille, zéro maintenant). E7 : chaque explication des séances est
  sous son bouton, à 1280 comme à 390 px.
- **L'écran.** E4 : en thème sombre, la croix de fermeture d'un exercice est
  une pastille sombre au texte rose (avant une pastille rose clair, la seule
  claire de l'en-tête). E8 : la barre d'indices et le bouton d'ajout au parcours
  portent des dessins au trait (avant 💡, 🤝, ➕).

Deux épreuves anciennes ont été mises à jour parce que le comportement
qu'elles gardaient a changé exprès : le corrigé imprimé d'automatismes lit la
question entière (A6), et un troisième écran lit l'état de la porte (D8).

Reste, dans l'ordre décidé : le QCM du professeur (docs/audit-2026-12.md,
partie H), en commençant par F6 — garder la réponse donnée au serveur, sans
quoi le bilan ne peut pas dire « 6 élèves ont choisi C ».

### 98. « et puis après il faudra faire quoi ? » — 7 décembre

> « et puis après il faudra faire quoi ? »

Posée pendant la livraison des « moyen ». Réponse donnée : le QCM du
professeur, en lots qui se livrent seuls (docs/audit-2026-12.md, partie H) —
d'abord F6 (le serveur garde la réponse donnée), puis le modèle et la copie à
cocher avec la note partielle rejugée au serveur, la fenêtre pour écrire et
« Coller une liste », le bilan par proposition, le papier ; la banque des
collègues plus tard. Ensuite, quand il le dira, les « mineur » et les « idée ».

### 99. « tu feras les moyens alors » — 7 décembre

> « tu feras les moyens alors »

Arrivée pendant la livraison des 22 « moyen » : c'est ce lot-là. Réponse
donnée : ils sont faits et livrés dans ce commit ; s'il parlait des
« mineur », il le dira, et ils prendront la place qu'il choisira par rapport
au QCM.

### 100. « tu corriges tous les mineurs », et la suite tranchée — 7 décembre

> « tu corriges tous les mineurs. »

Puis, sur les sept pistes de « Pour être nettement meilleurs »
(docs/audit-2026-12.md, partie G) :

> « 1 oui / 2? oui / 3. Non / 4. Non / 5. Oui / 6. Pas tout de suite /
> 7. Je pense qu'on l'a déjà fait »

Et sur les questions du QCM :

> « 1. -2 : Je suis ta recommandation / 3. Non on est encore connecté /
> 4. Un réglage / 5. Pas tout de suite / 6. On reste connecté pas de hors
> ligne »

Ce qui est demandé :

- **Les neuf « mineur »** : D12, D13, E10 à E13, F4 à F6. (Les « idée » —
  A10, A11, F7 — ne sont pas dans la demande.)
- **1. Le QCM du professeur**, noté, avec une banque (partie H).
- **2. Combler la 3e, les données et les grandeurs** : probabilités,
  statistiques (moyenne, médiane, étendue), volumes, contenances,
  pourcentages en 3e.
- **5. Un bouton « Tableur (CSV) » dans Les bilans.**
- **Non** : l'étape qui aiguille (3), la bibliothèque partagée (4).
  **Pas tout de suite** : la page pour le DPO (6).
- **7.** Rémy pense que les mots sous les icônes de Préparer existent déjà :
  à mesurer, et à lui dire ce qui est vrai.

Le QCM, tranché :

- **Plusieurs bonnes réponses** et **pénalité** (1 et 2) : la recommandation —
  note partielle (bonnes cochées moins fausses cochées, jamais sous zéro),
  « plusieurs réponses possibles » dit à l'élève, case carrée ; pas de
  pénalité par défaut, en option la règle du défi avec « Je ne sais pas ».
- **Hors ligne** (3) : non, « on est encore connecté ». Le QCM est rangé au
  serveur, le lien le désigne.
- **Ordre** (4) : un réglage, le même sujet pour toute la classe par défaut.
- **Banque partagée** (5) : pas tout de suite.
- **La clé** (6) : « On reste connecté pas de hors ligne ». **C'EST UN
  CHANGEMENT par rapport à la remarque 97** (« Oui, le serveur recalcule ») :
  la question proposait « sinon, seul le serveur corrige, et il n'y a plus de
  correction hors ligne », et c'est ce parti qui est pris. Les bonnes réponses
  ne partent donc PAS dans la page de l'élève : le serveur garde la clé,
  corrige au rendu, et renvoie ce que le réglage du professeur permet de
  montrer (rien, la bonne réponse, ou la bonne réponse et le pourquoi).

CE QUI A ÉTÉ FAIT, PREMIER LOT — les neuf « mineur », la piste 5, la piste 7
vérifiée. Chaque ligne mesurée au navigateur avant et après, et gardée par une
épreuve vue tomber (`tests/balayageMineurs.test.mjs`, `tests/bilanCsv.test.mjs`,
`tests/automatismes.test.mjs`, et sept vérifications de plus à l'API).

- **E10** : le thème sombre prévient le navigateur (`color-scheme: dark`) ;
  cases à cocher, listes et barres de défilement ne restent plus blanches.
- **E11** : un seul anneau de foyer par défaut (3 px, couleur principale), et
  plus aucun autour du plateau entier après une frappe : avant, un cadre noir
  de 1280 × 830 sur « Développer » et « Brouillon testé ».
- **E12** : au téléphone, la barre du parcours tient en 7 sur une ligne
  (avant 6 + « Donner » seul), « Les élèves » n'est plus coupé, la ligne sous
  le code commence par « porte fermée » (avant « · »), le profil fait 2 + 2
  (avant 3 + « Badges » seul) ; mesuré à 390 et 360 px. En passant : le code
  de classe, qui n'est plus un bouton, gardait 44 px de haut et laissait un
  vide sous lui ; et « 0 en ligne sur 6 · » finissait sur un point seul.
- **E13** : « 8 + 10 = ? » passe de 23,8 à 35 px au téléphone, à égalité
  avec les bulles ; 1280 et 768 px inchangés, les énoncés longs aussi.
- **D13** : le nom de l'exercice, dans le direct, n'est plus en police
  machine à écrire.
- **D12** : « DE LA FONTAINE Jean-Baptiste » reçoit « fontaine.jean » (avant
  28 signes). On ne raccourcit qu'au-delà de 20 signes, et seulement quand le
  nom est en capitales comme dans Pronote ; un élève déjà inscrit sous l'ancien
  identifiant reste reconnu, et son billet ouvre toujours.
- **F4** : après « 18 » faux dans l'addition de fractions posée, la touche 9
  écrit « 9 » ; avant, elle s'ajoutait au bout (« 16 » puis 8 donnait
  « 168 »). Et le curseur va à la case fausse.
- **F5** : la copie d'automatismes porte une rangée de pastilles 1 à 10 dans
  l'en-tête qui reste en haut — pleine quand la question a sa réponse, verte ou
  rouge après le rendu ; un toucher mène à la question, le curseur dans sa
  case vide. Au téléphone, une seule rangée, en-tête de 132 px.
- **F6** : le serveur garde la réponse fausse donnée, et la correction au
  tableau l'écrit sous chaque question : « Réponses fausses données : « 3/11 »
  × 4 · « 1 » × 2 ». C'est aussi ce dont le QCM aura besoin.
- **E8 (suite)** : « ➕ Nouveau profil » porte le « plus » dessiné.
- **Piste 5** : « Tableur (CSV) » dans Les bilans, à côté de « Imprimer ce
  bilan ». Des nombres qu'on peut trier et moyenner (68 et non « 68 % », 65
  minutes, « 13,5 »), le même format que le CSV des billets. Téléchargé au
  navigateur : `bilan-5e-tableur-2026-12-07.csv`, BOM compris.
- **Piste 7** : Rémy avait raison. Le « ? » de la barre de Préparer affiche
  « Ce que font les icônes de la barre », le nom de chacune ; il s'ouvrait de
  lui-même, et depuis « le que font les icones est toujours ouvert de base »
  il ne s'ouvre plus que sur demande. Rien à faire.

Restent, dans l'ordre : le QCM du professeur (lots 1 à 4), puis les exercices
de 3e (probabilités, statistiques, volumes, contenances, pourcentages).

LE QCM DU PROFESSEUR, LOT 1 — fait, et mesuré de bout en bout au navigateur
(voir docs/qcm.md, « Où l'on en est »). Dans Préparer, « QCM du Professeur »
ouvre une fenêtre : choisir un QCM rangé, ou en coller un nouveau, avec
l'aperçu de ce que le logiciel a compris et ce qui empêche d'enregistrer. Les
bonnes réponses restent au serveur, comme Rémy l'a tranché : la page de
l'élève reçoit le sujet sans elles, le serveur corrige la copie, garde la
première rendue, et la note du professeur est rejugée sur elle. Note
partielle, pénalité en option avec « Je ne sais pas », mélange en option.

LA 3e — « 2? oui » : cinq exercices neufs, tous de niveau 3e, chacun gardé par
des épreuves vues tomber, sa feuille imprimée REGARDÉE et son écran ouvert au
téléphone. 58 exercices portent maintenant la 3e (52 au balayage).

- **Pourcentages : évolutions** (v1319) : coefficient d'une hausse et d'une
  baisse, évolutions successives (+10 % puis −10 %, c'est × 0,99), prix
  d'avant, taux d'une évolution. « Pourcentages » de 5e/4e garde ses étapes.
- **Agrandir, Réduire** (v1320) : longueurs × k, aires × k², volumes × k³,
  « par combien est-ce multiplié ? », retrouver k. Le premier leurre de chaque
  étape est l'erreur du chapitre : multiplier l'aire ou le volume par k seul.
- **Probabilités : deux épreuves** (v1321) : combien d'issues (2 × 6, pas
  2 + 6), deux dés et le tableau (1/11 est nommé quand on le tape), une pièce
  puis un dé, deux tirages avec et sans remise, « au moins un » par le
  contraire. ICI, UNE FRACTION ÉGALE EST JUSTE — 6/36, 1/6 et 2/12 : avec deux
  épreuves, aucune situation honnête ne tombe sur une fraction déjà
  irréductible, et choisir une écriture compterait faux des élèves qui ont
  raison (la règle des 4e, elle, ne change pas). Mesuré au téléphone : huit
  écritures égales tapées dans les deux cases, huit « Bonne réponse ».
- **Statistiques : le tableau d'effectifs** (v1321) : étendue (sur les
  valeurs, et une colonne d'effectif 0 ne compte pas), moyenne (divisée par
  l'effectif total, pas par le nombre de colonnes), moyenne pondérée,
  médiane par les effectifs cumulés — le tirage s'arrange pour qu'elle ne soit
  ni la valeur du milieu du tableau, ni la plus fréquente. Au téléphone, le
  tableau à six colonnes faisait 558 px dans un écran de 390 : il en fait 266.
- **Volumes et Contenances** (v1321, aussi en 5e et 4e) : 1 dm³ = 1 L, puis
  m³ ↔ L, cm³ ↔ mL, cm³ → L, et le volume d'un pavé en litres. Le Tableau de
  Conversion avait les deux familles, chacune chez soi ; le pont manquait.
  Taper 25 pour 2,5 m³ s'entend dire « tu as décalé d'UN rang, comme pour une
  longueur ».

En passant, sur la feuille de probabilités : « Les probabilités —  (1/2) »
avait un tiret devant un sous-titre vide (toutes les feuilles en grille sur
plusieurs pages) ; un « ? » partait seul à la ligne ; et la consigne de 4e
(« compte sur le dessin ») coiffait une feuille d'arbres. Corrigés.

Restent, pour la 3e : rien de ce que la liste nommait. Pour le QCM : les lots
2 à 4 (composer question par question, « Mes questions », la banque du
catalogue, neutraliser une question, la colonne Pronote, le papier).

### 101. « Bah non il faut faire 2,3,4 » — 8 décembre

Après l'explication des lots restants du QCM, et la suggestion de commencer
par le lot 3 :

> « c'est à dire lot 2 à 4 ? »
>
> « Bah non il faut faire 2,3,4 »

Ce qui est demandé : LES TROIS LOTS, pas un choix entre eux.

- **Lot 2, écrire vite** : l'éditeur question par question ; « Mes
  questions », rangées au serveur pour ce professeur seul (la banque
  partagée reste « pas tout de suite », remarque 100) ; les questions du
  catalogue figées dans un QCM.
- **Lot 3, le bilan** : neutraliser une question (les notes se recalculent) ;
  la colonne Pronote ; « refaire pour ceux qui ont raté ».
- **Lot 4, le papier** : la grille-réponse ; les sujets A et B.

Ce qui reste tranché par la remarque 100 et ne bouge pas : la clé reste au
serveur, pas de hors ligne, note partielle et pas de pénalité par défaut.

### 102. « parce que là c'est léger quand même... » — 8 décembre

Avec une capture de la fenêtre « QCM du professeur » telle qu'elle est (lot 1) :
« Mes QCM — Aucun pour l'instant », « En écrire un nouveau », un champ de titre,
une grande zone de texte à gauche avec l'exemple en grisé, un aperçu vide à
droite, deux listes et une case en bas.

> « parce que là c'est léger quand même... »

Ce que la capture montre, en plus du reste :

- LA FENÊTRE N'EST QU'UNE ZONE DE TEXTE. Écrire un QCM y demande d'apprendre
  une syntaxe (étoiles, //, « Réponses : ») — le geste d'un document Word
  qu'on colle, pas celui d'un professeur qui compose son QCM dans le logiciel.
- LA CONSIGNE EST COUPÉE : sa dernière ligne passe sous le champ du titre
  (« … la page de l'élève ne les reçoit jamais » à moitié masqué).
- L'APERÇU EST VIDE et la moitié de la fenêtre avec lui tant qu'on n'a rien
  collé ; le bouton d'enregistrement n'est pas visible sans défiler.
- « Mes QCM » ne dit rien de plus qu'un titre : ni la date, ni les copies
  rendues, ni ce qu'on peut en faire (essayer, dupliquer, imprimer, retirer).

Ce que cela change au lot 2 : l'éditeur question par question devient LE
geste principal de la fenêtre, et « Coller une liste » un onglet parmi
d'autres (« Mes questions », « Depuis le catalogue »). La fenêtre doit
ressembler à un outil de composition, pas à un formulaire.

CE QUI A ÉTÉ FAIT (101 et 102) — les trois lots, chacun mesuré au navigateur,
gardé par des épreuves vues tomber (`tests/qcm.test.mjs`, 23 ; onze
vérifications de plus à l'API). Le détail est dans docs/qcm.md.

- **La fenêtre (102)** : MESURÉ AVANT — la consigne finissait pile où le titre
  commence (0 px), d'où l'anneau du champ sur sa dernière ligne ; au téléphone,
  « Enregistrer » à 986 px dans un écran de 844. APRÈS : « Mes QCM » en
  accueil, puis un compositeur à cartes, trois sources à droite, le pied
  toujours visible (bouton à 745–789 px sur 844 au téléphone, 300 px de
  contenu pour 300 de large à 360 — la grille débordait de 32 px avant d'être
  bornée). En chemin : « modifié le 21 janvier » (des secondes lues comme des
  millisecondes), un résumé des réglages sans espaces, des boutons inactifs
  qui avaient l'air actifs, un exemple en grisé qu'on prenait pour du texte,
  un panneau collant dont le bas ne remontait jamais.
- **Lot 2** : éditeur question par question, Mes questions, catalogue figé.
- **Lot 3** : neutraliser (la moyenne passe de 2/4 à 2/3, la copie de l'élève
  se relit 1/3, et « Remettre » rend la note d'avant), la colonne Pronote, la
  reprise donnée aux seuls élèves sous le seuil (vérifié : elle arrive chez
  Léa, pas chez Léo).
- **Lot 4** : sujet, grille-réponse, sujets A et B, corrigé — huit pages
  regardées.

### 103. « Le logiciel pourrait même générer de questions non ? » — 8 décembre

Après la livraison des lots 2 à 4 du QCM (v1322).

> « Le logiciel pourrait même générer de questions non ? »

Ce qui existe déjà : la source « Du catalogue » du compositeur tire cinq
questions d'UN exercice et les fige — mais seulement des exercices qui
proposent des choix, et un exercice à la fois. Les exercices à saisie ont
souvent leurs fautes nommées (`diagnostics`, avec leur « pourquoi ») et n'y
passent pas.

Pistes soumises à Rémy, à trancher avant d'écrire :
1. « Générer un QCM » en un geste — niveau, chapitre(s), nombre de
   questions ; le logiciel pioche dans plusieurs exercices, et les questions
   à saisie deviennent des QCM avec leurs fautes nommées pour leurres.
2. Des leurres proposés pour SES questions — il écrit l'énoncé et la bonne
   réponse, le logiciel propose les fausses réponses classiques et leur
   pourquoi, quand il sait lire le calcul.
3. Un sujet B avec d'autres nombres, et non seulement mélangé.

Réponse de Rémy aux trois pistes :

> « 1,2,3 »

Les trois : générer un QCM en un geste, des leurres proposés pour ses propres
questions quand le calcul se lit, et un sujet B avec d'autres nombres.

CE QUI A ÉTÉ FAIT (103) — les trois pistes, mesurées au navigateur et
gardées par `tests/qcmGenere.test.mjs` (9 épreuves, sept défauts remis et vus
tomber) et deux vérifications de plus à l'API.

- **Générer** : en 5e, Fractions et Relatifs cochés, dix questions tirées de
  dix exercices différents, titre proposé « Fractions, Relatifs — 5ème »,
  origine de chacune gardée au serveur. 91 exercices sur 218 donnent des
  questions de QCM ; la conversion des questions à saisie n'en ajoute qu'un
  (90 → 91) — la plupart de ceux qui nomment leurs fautes savaient déjà
  proposer des choix. Les thèmes se calculent en moins d'un quart de seconde.
- **Les leurres** : « Combien font 3/4 + 1/4 ? » propose 1 (juste), 4/8,
  4/16, 3/16, chacun avec son pourquoi. Trois défauts vus en les lisant et
  corrigés avant l'écran : une fausse réponse réduite cachait l'erreur
  qu'elle illustre (1/2 au lieu de 4/8) ; (−2)⁴ proposait 0,0625 ; le
  pourquoi de −4 − 9 ne correspondait pas à la faute.
- **Le sujet B** : six questions générées, six reprises avec d'autres
  nombres — 4/7 + 2/7 devient 9/10 + 3/10, (+4) + (−8) devient (−2) + (+1).

### 104. « plusieurs présentations » du QCM imprimé — 8 décembre

> « Au niveau présentation du pdf on peut faire plusieurs présentations soit
> celle que tu as fait soit les réponses en lignes soit dans un tableau. Tu me
> fais des propositions »

Ce qui est demandé : des PROPOSITIONS de mise en page du sujet imprimé, à
regarder et à choisir — au moins les trois qu'il nomme : la présentation
actuelle (une proposition par ligne sous la question), les réponses en ligne
(côte à côte), et un tableau.

**Fait.** Les trois présentations, et un second choix qui les traverse :
où l'élève coche.

- **Une par ligne** (celle d'avant) — la plus aérée : la maquette de douze
  questions tient en 2 pages de sujet.
- **À la suite** — les propositions côte à côte, en rangées ; une question
  dont une proposition ne tient pas repasse en liste. 1 page.
- **En tableau** — une ligne par question, une colonne par lettre, l'en-tête
  répété à chaque page. 1 page.
- **Où l'élève coche** : sur une grille-réponse à part (comme avant : on
  ramasse la grille, le sujet resservira), ou sur le sujet — une case ronde
  ou carrée devant chaque proposition, et plus de grille.

La fenêtre d'impression montre les trois en miniature et retient le dernier
choix (dans ce navigateur).

**Regardé avant de livrer** — six maquettes, page par page, et quatre
défauts que les maquettes ont montrés :

1. le tableau réglait ses colonnes sur « BC² = AB² + AC² » et ne laissait
   que 38 mm à la question : « Combien font 2 × 3 ? » sur deux lignes. La
   question garde désormais au moins 64 mm ;
2. réglé ensuite sur la fraction empilée, il coupait « 3/16 » en « 3/1 » et
   « 6 » : la coupure des lignes mesure le texte à plat ;
3. le « 1 » posé à côté de « 4/8 » dans une rangée, et le numéro « 4. »
   d'une question à fraction, flottaient à la hauteur du numérateur ;
4. une question qui tenait juste en bas de page laissait sa dernière
   proposition seule sur la page suivante (deux seuils différents — et la
   maquette y tombait à un cheveu de virgule flottante près).

Plus un cinquième, vu en écrivant l'épreuve : la hauteur d'une ligne du
tableau se mesurait dans la police laissée par l'en-tête (le gras), et
« Plusieurs réponses possibles » pouvait déborder sur la ligne suivante.

Épreuves : `tests/qcmPresentations.test.mjs`, sept, dessinées dans le faux
jsPDF du dépôt auquel on a donné une coupure de lignes qui casse les mots
trop longs, comme la vraie. Chacune vue tomber, défaut remis.

### 105. « j'ai jamais vu des qcm où il y avait 4 réponses puis 3 réponses » — 8 décembre

> « J'aime bien la 2 mais par contre j'ai jamais vu des qcm où il y avait 4
> réponses puis 3 réponses ça fait chelou dans le tableau tu as d'autres
> suggestions avant de coder »

Ce qui est dit : la présentation 2 (« à la suite ») lui plaît. Ce qui ne va
pas : un même QCM mêle des questions à 4 propositions et à 3 — ça ne se fait
pas, et le tableau le montre (une colonne D vide une ligne sur deux). Ce qui
est demandé : des SUGGESTIONS, avant d'écrire du code.

**Mesuré avant de répondre** — 94 exercices du catalogue donnent des
questions de QCM ; dix tirages chacun, 859 questions :

| propositions | questions | part |
| --- | --- | --- |
| 4 | 706 | 82 % |
| 2 (Oui / Non, « 0261 = 261 ? ») | 83 | 10 % |
| 3 | 63 | 7 % |
| 8 (`calc-mult-missing` : « 4 × … = 16 », huit nombres) | 7 | 1 % |

Seize exercices donnent tantôt 2, tantôt 3, tantôt 4 selon le rang. Le
mélange que Rémy voit n'est donc pas un accident de la maquette : un QCM
généré de douze questions en porte presque toujours.

Suggestions faites (rien n'est codé) : un nombre de propositions fixé pour
tout le QCM (4 par défaut, 3 au choix), les questions complétées par un
leurre ou écartées ; les Oui / Non écartés d'un QCM à 3 ou 4 ; dans la
présentation « à la suite », les lettres en colonnes alignées d'une question
à l'autre ; et la présentation « à la suite » par défaut.

### 106. « 4 par défaut », plusieurs réponses en option, un chrono avec temps majoré — 8 décembre

> « 4 par défaut. Et une option pour dire qu'il y a plusieurs réponses et on
> peut le faire en ligne et le logiciel corrige tout seul. On peut aussi
> proposer un chrono par question avec temps supplémentaire pour certains
> élèves si dys. Ton avis »

Ce qui est tranché : quatre propositions par question, par défaut, dans tout
le QCM (suggestion 1 de la remarque 105) ; les questions à plusieurs bonnes
réponses restent possibles, mais comme une OPTION du QCM, et en ligne le
logiciel les corrige seul (il le fait déjà : note partielle, clé au serveur).

Ce qui est demandé : un AVIS sur un chrono par question, avec du temps en
plus pour certains élèves (dys).

Ce qui existe déjà, lu avant de répondre : l'« allure » des exercices
chronométrés (`js/core/allure.js`, cinq crans de ×0,75 à ×2,5, « Posée — un
tiers de temps en plus ») — mais réglée pour tout l'exercice, donc pour toute
la classe. Rien n'existe par élève : la table `students` n'a aucune colonne
d'aménagement.

**Fait (ce qui était tranché).**

- **Quatre propositions par défaut**, trois au choix — un réglage du QCM.
  Les questions générées s'y plient : trop, on garde la bonne et les leurres
  qui disent pourquoi ; pas assez, on complète avec les erreurs classiques du
  calcul quand il se lit, sinon la question est écartée et une autre est
  tirée. Les « Oui / Non » sont écartés d'eux-mêmes (on ne leur invente pas
  de leurre). Une question écrite à la main qui n'a pas le compte le dit
  sous sa carte, sans rien bloquer.
- **« Plusieurs bonnes réponses » devient une option**, fermée par défaut.
  Fermée : cocher une lettre décoche l'autre, et une question à deux bonnes
  ne s'enregistre pas (la carte dit comment en sortir). Ouverte : case
  carrée, « Plusieurs réponses possibles », note partielle au serveur — ce
  qui existait. Une liste collée qui en porte ouvre l'option seule.
- **Imprimé** : « à la suite » par défaut, les lettres en colonnes alignées
  d'une question à l'autre (deux colonnes quand une proposition est longue),
  et la consigne ne parle plus de cases carrées sur une feuille qui n'en a
  pas.

Mesuré, dans le navigateur : vingt questions générées en 5e, toutes à 4
propositions et une seule bonne ; le serveur range `propositions: 4,
plusieurs: false` ; l'impression s'ouvre sur « à la suite ». Sur tout le
catalogue, à 4 : 717 questions de 82 exercices, toutes à 4 ; à 3 : 778
questions de 90 exercices. Une question sur sept cents sortait d'abord à
trois propositions (un leurre compté deux fois) : corrigé, et gardé par une
épreuve.

**Attend Rémy** : le chrono par question et le temps majoré par élève (avis
donné : oui pour les automatismes, option fermée par défaut, « temps
majoré » réglé une fois par élève, la raison jamais gardée).

### 107. « Oui tu peux y aller » — le chrono, et le temps majoré dans les classes — 8 décembre

> « Oui tu peux y aller et donc on peut configurer dans les classes en
> rajoutant un temps majoré pour certains élèves »

Ce qui est accordé : le chrono par question du QCM et le temps majoré, dans
la forme proposée à la remarque 106. Ce qui est précisé : le temps majoré se
règle DANS LES CLASSES, élève par élève.

Ce qui sera fait :
- une option du QCM, « Temps par question », fermée par défaut (sans, 15,
  30, 45, 60 ou 90 secondes) ; en ligne seulement ; à zéro, la question
  passe et compte « sans réponse » — 0, jamais de pénalité — et l'on ne
  revient pas en arrière ; une barre discrète qui se vide ;
- dans la classe, pour chaque élève, « Temps majoré » : normal, un tiers en
  plus, la moitié en plus, double, sans chrono. On garde le facteur, jamais
  la raison ; rien ne le montre aux autres élèves.

**Fait.**

- **Le QCM** : « Temps par question » dans ses réglages — sans chrono (par
  défaut), 15 s, 30 s, 45 s, 1 min, 1 min 30. Le résumé le dit.
- **La classe** : dans « ⋯ gérer » de chaque élève, un menu « Temps majoré » —
  non, un tiers en plus, la moitié en plus, double, sans chrono. Dans le
  panneau déplié et pas sur la ligne : une liste de classe se projette. Au
  serveur, une colonne `students.temps_majore` qui garde un code, jamais une
  raison.
- **L'élève** reçoit des SECONDES avec son sujet, calculées au serveur
  (15 s : 20 au tiers-temps, 23 à la moitié, 30 au double, 0 sans chrono) —
  rien d'autre ne le distingue de son voisin. Sa copie passe alors à une
  question à la fois, une barre qui se vide, pas de retour en arrière ; à
  zéro, la question passe avec ce qui est coché (rien : 0, jamais de
  pénalité) ; un rechargement reprend où l'on en était ; après la dernière,
  la copie part seule et la correction se lit en entier.

Découvert en lisant avant d'écrire : la copie de QCM était UNE feuille où
l'on revient à tout. Le chrono par question n'avait de sens qu'avec une
question à la fois — c'est donc la seule forme qui change, et seulement
quand le QCM a un chrono.

Mesuré dans Chromium : Léa 15 s, Tom (tiers-temps) 20 s, et le sujet de Tom ne
dit ni « tiers » ni « majoré » ; au téléphone, la barre passe de 85 % à 50 % en
cinq secondes ; la question 2 laissée vide passe seule et compte 0 ; rechargée
à 68 %, la question 3 reprend à 34 % ; note 2 / 3, les trois questions
revenues. Le menu de la classe écrit au serveur, à 1280 et 390 px.

**Pas fait, à proposer** : le même temps majoré pour les exercices
chronométrés (contre-la-montre, taupes, Ninja), qui ont aujourd'hui une
« allure » pour toute la classe.

### 108. « Il faut que le réglage temps soit plus souple » — 8 décembre

> « Il faut que le réglage temps soit plus souple qu'on puisse le régler
> finement »

Ce qui est dit : des crans tout faits (15, 30, 45, 60, 90 s ; un tiers, la
moitié, le double) ne suffisent pas. Ce qui est demandé : régler le temps
FINEMENT. Les deux réglages de temps sont concernés, et l'on fait les deux :
- le temps par question du QCM, à la seconde (de 5 s à 10 min) ;
- le temps majoré d'un élève, au pour-cent (de + 1 % à + 300 %), « sans
  chrono » restant possible à part.

**Fait, avant même de livrer la 107** (elle n'était pas encore partie) :
- **le temps par question** est un champ en secondes : tout nombre de 5 s à
  10 min, les flèches avancent de 5 s, et la durée se dit en clair pendant
  qu'on tape (« 75 », soit 1 min 15) ; 0, sans chrono ; 2 devient 5, 900
  devient 600 ;
- **le temps majoré** est un champ en pour-cent, de 0 à 300, avec « sans
  chrono » à part et l'aide écrite « tiers-temps : 33 » (une infobulle ne se
  lit pas au doigt). Le serveur range le pourcentage tel quel.

Mesuré dans Chromium, au téléphone : 75 s tapées s'affichent « 1 min 15 » et
le résumé le dit ; 33 % pour un élève et « sans chrono » pour un autre sont
écrits au serveur (`33`, `sans`), le champ du second grisé. Côté élève : 17 s
par question pour Léa, 23 pour Tom (+ 33 %), la copie chronométrée inchangée.

### 109. « non pour ta question, il reste autre chose ? » — 8 décembre

> « non pour ta question, il reste autre chose ? »

Tranché : le temps majoré NE ralentit PAS les exercices chronométrés
(contre-la-montre, taupes, Ninja) ; il vaut pour les QCM chronométrés
seulement. Demandé : ce qui reste.

### 110. « oui 1, 2, 3 » — 8 décembre

> « oui 1, 2, 3 »

Ce qui est demandé, les trois pistes de la réponse à la remarque 109 :
1. **saisir au clavier les réponses d'une grille papier** — l'élève choisi,
   ses lettres tapées, le serveur corrige comme une copie en ligne, et la
   copie entre dans le bilan et la colonne Pronote ;
2. **l'épreuve qui tombe au hasard** (B11, une fois sur dix-sept) — et le
   défaut du logiciel qu'elle révèle : à deux questions, la même revient deux
   fois de suite une fois sur 4096 ;
3. **`/distill`** sur le journal des frictions.

**Fait (1 et 2).**

1. **Les grilles papier** : dans Les bilans → QCM, « Saisir des grilles
   papier » — en tête de l'onglet, toujours là (un QCM fait sur feuille n'a
   aucune copie en ligne, donc aucun bloc), et sous chaque QCM. On choisit
   l'élève et le sujet (A, ou B — « avec d'autres nombres » quand il en a),
   on tape ses lettres (« A C BD - B »). Chaque question se montre lue (✓, ½,
   ✗) et la note est dite AVANT d'enregistrer ; Entrée enregistre, passe à
   l'élève suivant sans copie, vide le champ et garde le curseur. Le serveur
   corrige avec SA clé (action `saisir`) ; la copie, marquée « papier », entre
   au bilan et dans la colonne Pronote. Une copie rendue en ligne compte et ne
   se remplace pas ; une grille saisie se remplace (faute de frappe).
2. **B11** : quand les douze retirages retombent tous sur la question d'avant,
   la session reprend la graine d'une AUTRE question déjà vue — c'est sûr dès
   qu'on en a vu deux —, sinon vingt tirages de plus, une seule fois en vain
   par session. L'épreuve tire 3 000 séries au lieu de 30 : l'ancien code y
   tombe chaque fois (trois sur trois), le nouveau jamais (cinq sur cinq).

Mesuré dans Chromium : Léa sur le sujet A, « a b c a ac » → 4 / 5 annoncé, la
question 4 en rouge ; Tom sur le sujet B, la bonne grille → 5 / 5 ; une
réponse de moins ou une lettre E bloquent ; au serveur, Léa 4, Tom 5, Zoé Abs,
et le bilan montre le QCM. À 1280 et 390 px, 0 erreur de page.

En chemin, deux épreuves ont parlé, à raison : l'épreuve des crochets de
l'espace des classes ne lisait que 3 000 signes après « closest( », et la
liste en fait 3 180 — elle lit maintenant l'appel entier ; et le plafond des
retirages (65 pour trois questions sur un exercice à une seule question) a
fait limiter les tirages de secours à une fois en vain.

### 111. « oui go » — `/distill`, dans l'ordre recommandé — 8 décembre

> « oui go »

Ce qui est accordé : les outils proposés après lecture du journal des
frictions, dans l'ordre recommandé — d'abord 0 (le journal d'aplomb : le
rappel n'en voit plus que 43 entrées sur 435), 1 (une commande pour les trois
harnais), 5 (un sélecteur qui vise plusieurs éléments jette), 7
(`epreuveTombe --retirer`) ; puis 2 (jouer comme un élève dans une sonde) et
3 (« ça existe mais ne se voit pas »).

**Fait, premier lot (0, 1, 5, 7)** :

- **0. Le journal d'aplomb.** `tools/frictions.mjs` lit le journal comme un
  journal (un titre suivi d'une puce ou d'une citation), et le rappel de début
  de session compte avec lui : **43 entrées ouvertes vues avant, 388 après** —
  les 284 titres écrits en gras ou sans date échappaient au compte.
  `--normaliser` a remis ces titres au format `## Titre — date` ; `--fermer`
  barre une entrée et écrit sous son titre ce qui la remplace. 46 entrées
  fermées aujourd'hui : 23 dont « Ce qui manque » commençait par « fait »,
  23 que couvre un outil (dont 8 par ce lot même). Une épreuve garde le format, les
  fermetures et le rappel.
- **1. Une commande pour les trois harnais.** `node tools/harnais.mjs` lance
  npm, l'API et le bout en bout à la suite, efface l'ancien verdict en partant,
  refuse un second harnais, prévient quand un navigateur de sonde tourne déjà,
  et finit par UNE ligne. Il note l'empreinte de l'arbre (le commit et le
  contenu de chaque fichier modifié) : `--dire` répond « VALABLE », ou nomme le
  fichier retouché depuis — mesuré dans les deux sens.
- **5. Un crochet qui vise plusieurs éléments jette.** `s.doitEtreUnique(sel)`
  dans `tools/sonde.mjs` décrit chacun des éléments trouvés (balise,
  identifiant, classes, attributs `data-`, texte) : mesuré sur les deux
  boutons « Saisir des grilles papier » de la v1327, que rien ne distinguait
  avant qu'il lise les attributs `data-`.
- **7. `epreuveTombe --retirer "<texte>"`.** Le texte doit s'y trouver une
  fois ; s'il remplit sa ligne, la ligne part entière. Mesuré : la garde du
  secours vain tombe quand on retire sa ligne ; « return » est refusé (62 fois
  dans `qcm.js`). Et quand la suite est tuée par la minuterie, l'outil dit
  maintenant « le fichier a gelé avec le défaut » au lieu de « ne compile sans
  doute pas ».

**Fait, second lot (2, 3)** :

- **2. Jouer comme un élève.** `tools/sonde.mjs` sait faire entrer un élève
  par sa porte, dans un autre contexte et avec la même sonde que le
  professeur (`s.entrerCommeEleve`, `s.billets`) ; donner une séance par le
  même objet que l'écran (`s.donnerUneSeance`, `{ imposer: true }`) ; poser
  un parcours dans « Préparer » (`s.poserParcours`) ; répondre à une question
  par le geste de son activité (`e.repondre`) ; traverser une séance jusqu'au
  bilan (`e.faireLaSeance`). Mesuré par `node tools/jouerCommeUnEleve.mjs`
  (53 s, tout vert) : juste et faux sur les boutons, les bulles, les choix du
  pavé et le pavé ; tom.b 6/6 jusqu'au bilan en 11 s ; une élève au téléphone,
  une erreur sur deux, qui se reprend et va jusqu'au bilan ; un billet faux
  refusé en 3,6 s avec la phrase de la porte. Quatre défauts de l'outil vus en
  l'écrivant et corrigés avant de le croire : la fausse réponse prise dans les
  données alors que deux bulles seulement sont dessinées ; la carte du meneur
  (`#btn-run-carte`) oubliée, et quatre minutes immobile ; la carte de fin de
  série qu'il faut fermer ; un motif « une sur deux » compté à l'essai, qui
  faisait recommencer une étape sans fin.
- **3. « Ça existe mais ne se voit pas ».** `s.vu(sel)` dit pourquoi un
  élément présent ne se voit pas — `<details>` fermé, `display: none` (et si
  c'est l'attribut `hidden`), opacité, `visibility`, boîte vide, rognage,
  « il faut défiler » distingué de « caché », recouvert (par qui, à quel
  étage) — treize cas mesurés un par un ; `s.seVoit`, `s.neSeVoitPas`,
  `s.doitSeVoir`, `s.quiEstDevant` ; `s.photo` prévient quand elle
  photographie ce qui ne se voit pas. Et `cachesQuiSeVoient` : tout élément
  marqué `hidden` qui s'affiche quand même, demandé au navigateur —
  `boutEnBout` l'exige désormais chez le professeur et chez l'élève.
- **Ce que la garde a trouvé du premier coup**, et qui est corrigé : dans le
  catalogue, la croix d'effacement de la recherche restait dans le champ
  VIDE, et une bande grise vide de 15 px restait dessous (le compte « 41
  exercices sur 314 », qui ne doit paraître que quand quelque chose filtre).
  Leurs classes posaient `display: flex`, qui l'emporte sur `[hidden]`. Vu de
  mes yeux avant, puis après : la croix et la bande disparaissent du champ
  vide, et reviennent dès qu'on cherche.

### 112. « 4 et 6 alors, E9, tu laisses tomber » — 8 décembre

> « 4 et 6 alors, E9, tu laisses tomber.
> A10 : Tu suggères quoi
> Quel est le problème de A11 ?
> Et F7 N »

Ce qui est demandé :

- **Faire les outils 4 et 6** de la distillation : `remplacer.mjs` qui dit
  pourquoi il refuse, et rejouer un essai sur le code d'avant puis d'après.
- **E9 (l'échelle des tailles de texte) est abandonné.** **F7 (montrer les
  progrès à l'accueil de l'élève) : non** — lu « N » comme « non ».
- **A10 et A11 : des questions**, pas encore des décisions. A10 : que
  proposer pour le premier indice de « Le résultat de 4 + 2 s'appelle… » ?
  A11 : quel est le problème ?

Ce qui a été mesuré pour répondre à A11, qui n'était que DÉDUIT dans l'audit
(« pas vu à l'écran ») : il se voit. Dans « Les Dominos » sur les additions de
relatifs, les pièces affichent « -8.8 », « -9 », « -12 » — point anglais et
trait d'union — à côté de questions écrites « (−7,7) + (−1,1) » avec le vrai
signe moins et la virgule. La réponse part brute (`String(item.answer)`, dans
`js/core/generators/dominos.js`).

### 113. « 3 jeux que j'aimerai intégrer » — 8 décembre

> « 3 jeux que j'aimerai intégrer »

Trois fichiers HTML joints : `bomber_math_jeu_d_arcade_ducatif.html`,
`la_travers_e_pi_g_e_correction_des_d_placements.html`,
`micro_d_fis_clairs_math.html`. Arrivés pendant l'outil 6 de la remarque 112 :
celui-ci se finit d'abord, puis les trois fichiers se lisent EN ENTIER avant
toute proposition d'intégration (comme PRISMA et Star Multi 3D).

**Fait, outils 4 et 6 (remarque 112)** :

- **4. `remplacer.mjs` dit pourquoi il refuse.** Pour un texte introuvable, le
  passage le plus ressemblant et le premier signe qui diffère, en mots :
  mesuré sur une espace insécable, un retrait de 12 espaces au lieu de 20, une
  apostrophe courbe dans un morceau court (que la première version manquait :
  « rien de ressemblant »). Les lignes des occurrences en trop, et `"combien"`
  par paire pour exiger le nombre annoncé. Le volume effacé, et `--gros`
  au-delà de 30 lignes perdues. Plus de « ok » sur une paire qui ne sera pas
  écrite. Le refus d'un « ’ » écrit en six signes. Plusieurs fichiers en
  une fois, tout ou rien, et tous remis si la syntaxe casse dans l'un.
  Treize épreuves, vues tomber sur cinq défauts remis.
- **6. `node tools/avantApres.mjs <sonde> -- <fichier…>`.** La même sonde sur
  la version d'une révision, puis sur celle d'aujourd'hui, côte à côte ; les
  fichiers reviennent quoi qu'il arrive (Ctrl-C compris, et la commande lancée
  meurt avec l'outil) ; un relevé identique des deux côtés se dit. Mesuré sur
  la croix de recherche de la v1328 : l'avant montre la croix et la bande
  grise, l'après rien. Cinq épreuves, vues tomber sur trois défauts remis.
- En chemin, noté au journal : hors d'un paquet `"type": "module"`,
  `node --check` rend 0 sur un `.js` à la syntaxe cassée.

### 114. « Bomber-Math, La traverdsée piégée c'est autre chose » — 8 décembre

> « Bomber-Math, La traverdsée piégée c'est autre chose, »

Réponse aux deux questions de nom de la remarque 113 : **le nom
« Bomber-Math » reste** ; **« La Traversée Piégée » garde le sien**, ce n'est
pas le même exercice que « La Traversée » (`logi-traversee`).

Ce qui est retenu de mon côté : « bomber » est un mot commun, porté par tout un
genre de jeux, et le nom peut rester ; le HÉROS, lui, reprenait celui de
Bomberman (casque blanc, pompon rose, visière) et sera redessiné, la mécanique
(grille, bombes en croix, caisses à trier) restant celle de Rémy. Les six
propositions de la remarque 113 n'ont pas été contredites : elles s'appliquent
(un exercice par jeu, niveau réglé dans la séance ; toutes les erreurs
mathématiques corrigées, « supérieur à » au sens large et 0 à la fois positif
et négatif ; fractions en colonnes et vrai signe moins dessinés dans les jeux ;
au carnet, un piège CHOISI par l'élève, pas un ricochet ni un temps écoulé ;
Micro-Défis sans « Touche le sommet », géométrie suivant le niveau, temps
majoré appliqué ; records sur l'appareil). Ordre : la Traversée Piégée, puis
Micro-Défis, puis Bomber-Math — un jeu par version.

### 115. Réponses aux six propositions — 8 décembre

> « 1. un exercice par 2.
> 2. Oui
> 3. Oui
> 4. Pas de carnet
> 5. ok
> 6. Oui »

- **1. « un exercice par 2 »** — à préciser (un exercice par jeu ? par niveau ?
  pour deux niveaux ?) : demandé avant d'écrire le catalogue.
- **2. Oui** : toutes les erreurs mathématiques corrigées, « supérieur à » au
  sens large, 0 à la fois positif et négatif.
- **3. Oui** : fractions en colonnes et vrai signe moins dessinés dans les jeux.
- **4. « Pas de carnet »** : ces jeux n'écrivent RIEN au carnet d'erreurs — ni
  piège, ni temps écoulé. (C'est l'inverse de PRISMA, et c'est voulu.)
- **5. ok** : Micro-Défis sans « Touche le sommet », géométrie selon le niveau,
  temps majoré appliqué.
- **6. Oui** : les records restent sur l'appareil.

### 116. « pendant un parcours un élève a pu en sortir et aller sur son profil » — 8 décembre

> « pendant un parcours un élève a pu en sortir et aller sur son profil,
> comment cela se fait ? »

Une question, pas encore une demande de correction : comprendre PAR OÙ
l'élève est sorti. À établir d'abord — séance donnée ou imposée, avec ou sans
« écran de séance » (plein écran, profil fermé), au poste ou au téléphone —,
puis le chemin exact, essayé dans un navigateur comme un élève.

**Mesuré le 8 décembre** (`tools/tmp/sonde116.mjs` : la séance donnée par la
sonde du professeur, jouée par `tom.b` puis `dupont.emma`, au poste et à
390 px) — AUCUNE FUITE pendant que le verrou tient :

- séance imposée, « écran de séance » coché, aucune étape faite : le profil
  est fermé 1,6 s après l'ouverture de la page ; ni l'onglet « Profil »
  (caché), ni les étoiles, ni le carnet d'erreurs, ni l'appel direct de
  `setTopNavMode('profile')` ne l'ouvrent — au poste comme au téléphone ;
- **dès la première étape finie, il s'ouvre**, par les quatre chemins. C'est
  la règle de Rémy du 17 novembre : « Le verrou meurt si il a fait la séance
  ou au moins un bout » — et une étape courte se finit en trois minutes ;
- **la même séance remise en cours au cours suivant** : l'élève qui avait
  fini une étape la fois d'avant a son profil ouvert DÈS L'ARRIVÉE. Et son
  écran de départ lui dit pourtant « Ton profil revient dès que tu as
  terminé une étape » — une phrase fausse pour lui ;
- « écran de séance » décoché, ou séance seulement DONNÉE : rien n'est fermé,
  par construction.

En attente de Rémy : garder « un bout », ou revenir à « fini la séance » ?

**Réponse de Rémy** :

> « Je vois bien qu'il faut le mettre en option. Quand une séance est lancée
> et que l'élève la commence, on peut se dire que ça va durer une heure et du
> coup après, on fait le 1. Qu'en penses tu ? »

Une OPTION de la séance imposée : le profil reste fermé UNE HEURE à partir du
moment où l'élève commence ; passé l'heure, la règle 1 (« au moins un bout »).
Finir toute la séance, ou l'autorisation du professeur, l'ouvrent toujours.

### 117. Pourcentages : évolutions — d'abord convertir, et la calculatrice — 8 décembre

> « Pour l'exercice avec les pourcentages d'abord convertir des pourcentages
> en nombre décimal. Exemple 105% = 1,05. Autoriser la calculatrice »

`num-pourcentages-3e` : une première marche « pourcentage → nombre décimal »
(105 % = 1,05) avant le coefficient d'une hausse, et la calculatrice ouverte
par défaut.

### 118. Agrandir, Réduire — la calculatrice — 8 décembre

> « Pour agrandir réduire, autorise la calculatrice »

### 119. Statistiques — la calculatrice — 8 décembre

> « Pour statistiques : Autorise la calculatrice »

À noter avant d'y toucher : la consigne de `don-statistiques-3e` dit DÉJÀ
« La calculatrice est autorisée. » — et l'exercice ne porte pas le drapeau.
La phrase promettait un outil que l'écran ne donnait pas.

### 120. Probabilités : deux épreuves — un arbre ou un tableau — 8 décembre

> « Pour probabilités deux épreuves, illustre avec un arbre par exemple pour
> le lancer de deux dés ou un tableau, car c'est pas évident »

### 121. « Mode et barème » : le décor imposé, le robot en option — 8 décembre

> « Dans mode et barèmes, par défaut, on ne laisse pas choisir le décor et
> aussi permets ou non d'activer le robot. Par défaut (sauf pour le mode
> apprentissage, il est désactivé) »

Deux réglages de la séance : le décor n'est plus laissé à l'élève par défaut ;
une case « robot » (le robot qui joue l'exercice devant l'élève), décochée
par défaut, cochée en mode apprentissage.

### 122. Graduer un axe — rajouter les zéros — 8 décembre

> « Pour graduer un axe, les élèves galèrent. Par exemple pour le 0,01 entre
> 6,5 et 6,6, on peut leur dire de rajouter un 0. Il peut se rajouter si
> l'élève se trompe (et pour la plupart des exercices avec des axes, ils ont
> du mal alors qu'on pourrait après une erreur ou une longue attente rajouter
> les 0 (en rouge clignotant) »

Après une erreur, ou une longue attente : 6,5 et 6,6 s'écrivent 6,50 et 6,60,
le zéro ajouté en rouge qui clignote. Sur « Graduer un Axe » et les autres
exercices d'axe.

### 123. Fonctions affines — des graphiques — 8 décembre

> « Je pense que pour les fonctions affines, ce serait bien aussi d'avoir des
> graphiques et il faut trouver quel graphique pour quel fonction, voire même
> de placer des points de la fonction. »

### 124. Lire un tableau, lire un graphique — d'autres fonctions — 8 décembre

> « Pour lire un tableau, lire un graphique, on peut aussi avoir autre chose
> que des fonctions linéaires et affines (à moins qu'il y ait déjà un
> exercice dessus) »

**Fait, remarques 116 (réponse), 117, 118, 119 et 121 (v1330)** — mesuré par
`node tools/verrouEtRobot.mjs`, élève et professeur dans le navigateur :

- **116 — le profil, une heure d'abord.** Un menu dans la classe, sous
  « Écran de séance » : « Son profil revient au bout d'une heure, s'il a fini
  une étape » (par défaut) ou « dès qu'il a fini une étape ». L'heure part du
  moment où l'élève commence, se garde sur sa tablette (un rechargement ne la
  remet pas à zéro) et se compte chaque seconde, même hors ligne ; la même
  séance remise en cours un autre jour rouvre une heure neuve. Finir toute la
  séance, ou « Ouvrir les profils », le rend tout de suite. AVANT : une étape
  de deux questions finie, profil rouvert. APRÈS : toujours fermé ; rouvert
  quand Rémy passe à « dès une étape » (≤ 15 s), refermé quand il revient,
  rouvert une fois l'heure passée. La phrase de l'écran de départ dit la règle
  choisie, et se tait quand le profil est déjà ouvert.
- **117 — pourcentages.** Une marche « Un pourcentage en nombre décimal »
  (105 % = 1,05 ; 5 % = 0,05 ; jamais 100 %) ouvre « Pourcentages :
  évolutions », avec les deux confusions de la marche suivante en leurres
  (0,05 pour 105 %, 1,05 pour 5 %). Calculatrice ouverte. Mesuré : la
  première question est « Quel nombre décimal est égal à 8 % ? ».
- **118, 119 — calculatrice** sur « Agrandir, Réduire » et « Statistiques : le
  tableau d'effectifs » (dont la consigne la promettait déjà). Une épreuve
  cherche maintenant toute consigne qui promet la calculatrice sans l'ouvrir.
- **121 — Mode & barème.** Une case « Permettre à l'élève de regarder le
  robot faire l'exercice », décochée par défaut, cochée en apprentissage ; elle
  commande l'écran de leçon, l'aide d'un jeu (l'onglet « Le robot joue »
  disparaît) et « Recommencer avec le robot ». Hors séance, le robot reste. Le
  décor d'une séance NEUVE est « le décor du moment — l'élève ne choisit
  pas ». Les séances déjà enregistrées gardent leur réglage : changer le
  défaut d'usine aurait changé leur empreinte, et détaché le travail des élèves.

**Fait, remarques 113 à 115 — La Traversée Piégée (v1329)** :

- Le jeu de Rémy porté tel quel dans une racine d'ombre
  (`js/games/traverseePiegeeMoteur.js`), un exercice au catalogue
  (`calc-traversee-piegee`, code « VG »), le niveau et le rythme réglables dans
  la séance ou laissés à l'élève, chaque palier atteint compté comme une
  réussite de l'étape, RIEN au carnet, sans note.
- Ses règles, dans `traverseePiegeeRegles.js`, CALCULÉES par l'épreuve
  (`tests/traverseePiegee.test.mjs`) : huit corrections, dont deux pièges qui
  vérifiaient la règle (« −2 − 1 » pour « Égal à −3 », « 24 − 8 ÷ 2 » pour
  « Résultat = 20 »), « strictement » écrit là où l'égalité est refusée, et
  « 0 n'est ni positif ni négatif » retiré.
- Fractions empilées et vrai signe moins sur les radeaux (dessinés), dans le
  bandeau, la pause et l'écran de fin ; π reconnu comme numérateur par
  `fractionColonne.js`.
- Mesuré dans le navigateur (`node tools/sondeTraversee.mjs`, au poste et à
  390 px) : trois paliers et plus atteints sans piège, chacun compté, carnet
  vide, horloge du jeu arrêtée et clavier rendu en quittant. Trois défauts de
  sa page vus et corrigés en chemin : au téléphone, la règle n'avait que 59 px
  et se lisait « Image… » (elle a maintenant sa ligne) ; à la téléportation
  par les bords, le joueur passait seul et tombait (six fois sur six) ; le
  badge « NOUVEAU RECORD » restait toujours affiché.

**Fait, remarques 113 à 115 — Micro-Défis Éclairs (v1331)** :

- Le jeu de Rémy porté tel quel dans une racine d'ombre
  (`js/games/microDefisMoteur.js`), un exercice au catalogue
  (`calc-micro-defis`, code « EZ »), le niveau, le mode et le thème réglables
  dans la séance ou laissés à l'élève, chaque manche GAGNÉE comptée comme une
  réussite sous la compétence de son épreuve, rien au carnet, sans note.
- Ses deux banques sorties dans `microDefisBanques.js` et TIRÉES des centaines
  de fois par `tests/microDefis.test.mjs`. Corrigé : la manche « priorités »
  impossible une fois sur cinq (bonne réponse coupée de la liste) ; 2³ et √64
  à ranger alors qu'ils valent 8 tous les deux (la page trichait avec 8,01) ;
  les propositions en double (carré de côté 4, rectangle 6 × 3, triangle
  3-4-5…), maintenant filtrées et complétées à quatre ; « complète à 0 » depuis
  0 ; les codages qui admettaient deux réponses (« le nom le plus précis ») ;
  la parenthèse sur un positif ; le vrai signe moins et les fractions en
  colonnes partout.
- « Touche le sommet » retirée ; la géométrie suit la classe (le cube en 6e, le
  prisme en 5e, la pyramide en 4e, l'angle d'un triangle et l'aire du disque à
  partir de la 5e, les diagonales des quadrilatères à partir de la 5e).
- Le temps majoré de l'élève (remarque 107) arrive maintenant aux jeux : le
  serveur envoie un facteur avec sa séance, la mèche s'allonge d'autant, et
  « sans chrono » l'éteint.
- Mesuré (`node tools/sondeMicroDefis.mjs`, au poste et à 390 px) : six
  manches gagnées en jouant juste, six réussites, carnet vide, aucune fraction
  à plat ni trait d'union, rien qui déborde, tiers-temps 5,5 s → 7,3 s, et plus
  aucune manche après la croix rouge.

### 125. Le parcours de l'élève n'occupe qu'une partie de l'écran — 8 décembre

> « et pourquoi le parcours de l'élève n'occupe pas tout l'écran (sauf la
> bande en haut) et juste un partie de la fenetre. Fais moi des maquettes avec
> des tailles d'épreuves différenteS. »

D'abord mesurer, comme un élève, ce que la carte du parcours occupe et ce qui
reste vide — à plusieurs tailles d'écran et pour des séances de longueurs
différentes —, puis des maquettes à montrer avant de toucher au code.

### 126. « Bonjour Rémy » et une phrase gentille — 8 décembre

> « Ce serait bien que le logiciel note Bonjour Rémy (ou le prénom de l'élève)
> un peu comme ce que tu fais quand j'ouvre ton logiciel et une phrase gentille
> et motivante »

Sur l'écran du parcours : le prénom de l'élève (ou du professeur), et une
phrase gentille et motivante.

**Réponse de Rémy aux maquettes** (le chemin en lacets, toute la séance dans
l'écran couché, et le bonjour) : « oui c'est très bien pour la maquette ».
Puis : « donc parfait sur la largeur et la taille des étapes ».

### 127. Une loupe sur l'axe au centième — 8 décembre

> « Pour l'axe au centième, ce serait cool de pouvoir sortir une loupe »

Avec la remarque 122 (les zéros ajoutés en rouge clignotant) : sur un axe
gradué au centième, une loupe que l'élève sort pour voir les petites
graduations en grand.


**Fait, remarques 125 et 126 — le parcours en lacets et le bonjour (v1332)** :

- **Mesuré avant**, comme un élève, à 1366 × 768 (l'écran d'une salle) : le
  chemin vertical d'une séance de huit étapes faisait 162 % de la hauteur de
  l'écran, celui de quinze 295 % ; pendant la séance, la carte tenait dans
  900 px au milieu. Ce n'était pas la largeur qui manquait, c'était la forme :
  une colonne sur un écran couché.
- **Le chemin en lacets**, celui des maquettes : de gauche à droite, puis de
  droite à gauche, le sentier tourne au bout de chaque rangée. Une rangée
  jusqu'à cinq étapes, quatre de front jusqu'à huit, cinq jusqu'à quinze, six
  au-delà. Les pastilles suivent la formule des maquettes (la hauteur qui reste
  ÷ les rangées, entre 56 et 128 px). Sur la vue « Parcours » et sur la carte
  entre deux étapes, qui prend maintenant toute la largeur. **Au téléphone, ou
  debout, rien ne change** : le serpentin vertical remplit déjà la largeur.
- **Mesuré après** (`node tools/parcoursEnLacets.mjs`) : 3 étapes → 1 rangée,
  8 → 2, 15 → 3 ; toute la séance tient dans l'écran (bas à 589, 751 et
  757 px pour 768) ; sur la carte de séance, « C'est parti » reste visible
  (732 px). Au téléphone, 390 × 844 : une pastille par rangée, rien ne déborde.
  Une première version sortait de 13 px avec huit étapes dans « Parcours » —
  le bonjour et les décors y prennent plus de place que sur la carte de séance :
  chaque écran a maintenant sa propre mesure de ce qui précède la carte.
- **« Bonjour Tom ! »** et une phrase, en haut du parcours de l'élève ;
  « Bonjour Rémy ! » en haut de « Mes classes », vouvoyé. « Bonsoir » à partir
  de 18 heures. **Une phrase par jour**, pas à chaque retour d'exercice (sinon
  elle clignote et on ne la lit plus), et deux voisins n'ont pas la même. Les
  phrases parlent de l'effort et du chemin, jamais « bravo » à qui n'a encore
  rien fait.
- **Un défaut trouvé en mesurant** : la première version disait « Bonjour
  Bernard ! » à Tom. Le registre s'écrit « NOM Prénom », comme l'appel ; la
  pastille du haut prenait le dernier mot, le bonjour le premier. **Une seule
  règle maintenant pour les deux** : les mots qui ne sont pas en capitales
  (« DUPONT Marie Claire » → « Marie Claire »), sinon le dernier mot. Un profil
  resté « Mon profil » n'a pas de prénom : « Bonjour ! » tout court.
- Épreuve : `tests/lacetsEtBonjour.test.mjs` (9), vue tomber sur cinq défauts
  remis (rangées non retournées, premier mot du registre, seconde règle dans la
  pastille, même mesure pour les deux écrans, bonjour collé aux bords).

**Lot 2 accordé** (remarques 122 et 127) — Rémy : « oui vas-y pour le lot 2 »,
en réponse à : les zéros ajoutés en rouge clignotant dans le dessin commun des
axes gradués, après une erreur ou une longue attente (6,5 → 6,5**0**) ; et une
loupe qu'on sort à la demande dans « Graduer un axe », aux centièmes, sur le
modèle de « Pose la Loupe ».

**Fait, remarques 122 et 127 — les zéros ajoutés et la loupe qu'on sort (v1333)** :

- **Les zéros, en rouge clignotant.** Le dessin de chaque axe décimal porte
  maintenant ses zéros, cachés : « 3,5 » est écrit « 3,5<0> ». Ils apparaissent
  **après une erreur**, tout de suite, ou **après trente secondes sans
  réponse** ; ils clignotent trois fois, puis restent rouges (sans clignoter
  pour qui a coupé les animations). Une question neuve les recache. Ce n'est
  pas un indice : ça ne coûte rien. Exercices concernés : « Graduer un axe »
  (3,5 → 3,50), « La Loupe sur la Droite », « L'Axe au Centième » (8 → 8,00, et
  8,4 → 8,40 quand l'indice écrit les dixièmes), « Pose la Loupe » (6,1 → 6,10
  sous le verre).
- **L'indice dit le même geste** dans « Graduer un axe » : « Les deux grands
  traits valent 3,5 et 3,6. Écris-les avec deux chiffres après la virgule :
  3,50 et 3,60. » Il ne liste PAS 3,51 ; 3,52 : une case peut tomber au
  deuxième cran, et l'indice l'aurait remplie. « Ajoute un zéro » avait été
  écrit d'abord — c'était faux pour 9 → 9,00.
- **La loupe va sur « L'Axe au Centième »**, et non sur « Graduer un axe » que
  j'avais nommé : mesuré, c'est l'axe au centième qui a 7 px entre deux
  petits traits au téléphone (9,5 au poste), quand « Graduer un axe » en a dix
  sur toute sa largeur, à 50 px l'un de l'autre. Un bouton « 🔍 Sortir la
  loupe » sous la droite ; le verre se pose sur l'axe et grossit de façon à
  mettre deux petits traits à 24 px l'un de l'autre (×3 au téléphone, ×2,8 au
  poste). On le tire ; on touche la droite à côté, il y glisse ; au téléphone,
  on fait glisser l'axe dessous. Il reste sorti d'une question à l'autre, et se
  range d'un clic. Gratuit, comme les autres outils.
- **Trois défauts trouvés en mesurant, avant livraison** : le verre était vide
  (la feuille de style des figures écrasait la taille de la copie) ; touché au
  bord de la droite, il partait à moitié hors de l'écran ; au poste, reposé à
  la question suivante, il tombait 32 px sous la droite (posé avant la fin de
  la mise en page). Et dans « Pose la Loupe », « 6,20 » sortait de son verre,
  rogné — ancré vers l'intérieur près du bord, il garde 3,7 px de marge.
- Mesure : `node tools/axesZerosEtLoupe.mjs` (32 vérifications, téléphone et
  poste). Épreuve : `tests/zerosEtLoupe.test.mjs` (9), vue tomber sur sept
  défauts remis.

**Lot 3 accordé** (remarque 120) — Rémy : « oui vas-y pour le lot 3 » :
illustrer les probabilités à deux épreuves par un arbre ou un tableau à double
entrée (le lancer de deux dés).

**Fait, remarque 120 — les deux épreuves dessinées (v1334)** :

- **Avant** : aucune des six marches de « Probabilités : deux épreuves »
  n'avait de dessin ; les indices disaient « Dessine l'arbre », « Fais le
  tableau » — ils demandaient précisément ce qui n'était pas évident.
- **Deux dés** : un bouton « 🎲 Le tableau » ouvre, gratuitement, le tableau à
  double entrée VIDE (6 lignes, 6 colonnes : il ne dit que « 36 cases »). Le
  premier indice le montre rempli des 36 sommes ; le second colore les cases
  de la somme cherchée (ou la diagonale des doubles).
- **Une pièce puis un dé** : un bouton « 🌳 L'arbre » ouvre l'arbre nu (2
  branches, puis 6 au bout de chacune). Le premier indice y écrit les
  probabilités, en colonnes ; le second colore les chemins cherchés.
- **Deux tirages, avec ou sans remise** : l'indice montre l'arbre pondéré du
  tableau noir. Sans remise, on y voit les branches du second tirage CHANGER
  selon le premier (2/7 après une rouge, 3/7 après une bleue) — ce que
  l'élève ne voit pas tout seul.
- **« Au moins un »** : l'arbre « 6 / pas 6 » à chaque lancer, puis le SEUL
  chemin du contraire coloré.
- **Combien d'issues** : l'indice montre l'arbre dont on compte les bouts (ou
  le tableau pour deux dés, plus lisible que 36 branches).
- **Au téléphone, le bouton se loge à droite de la fraction-réponse.** Posé
  sur une ligne à lui, il poussait « Valider » à 877 px sur un écran de 844 ;
  à côté de la fraction, « Valider » reste à 830.
- **Un défaut trouvé en regardant** : au second niveau de l'arbre, les six
  « 1/6 » s'empilaient au même endroit. Ils sont maintenant au bout de chaque
  branche, juste avant l'issue.
- Mesure : `node tools/probasDessinees.mjs` (les six marches, téléphone et
  poste, aucune fraction qui en chevauche une autre, rien qui sort du dessin).
  Épreuve : `tests/probasDessinees.test.mjs` (9), vue tomber sur sept défauts
  remis. Les tirages avec et sans remise finissaient déjà sous le bord d'un
  téléphone avant ce lot (le dessin du sac) : je n'y ai rien ajouté dans
  l'énoncé, et c'est à reprendre à part si tu veux.

**Lot 4 accordé** (remarques 123 et 124) — Rémy : « oui vas-y pour le lot 4 » :
les fonctions affines en graphiques (associer un graphique à sa fonction,
placer des points), et des lectures de tableau ou de graphique avec d'autres
fonctions que les linéaires et les affines.

**Fait, remarques 123 et 124 — les graphiques des fonctions (v1335)** :

- **« Quel Graphique pour Quelle Fonction ? »** (exercice neuf, 3ᵉ) : dans un
  sens, « Soit f(x) = −3x − 2. Quelle droite la représente ? » parmi QUATRE
  repères ; dans l'autre, une droite et quatre écritures. Les trois mauvaises
  propositions sont les trois fautes du chapitre : le signe de a (elle monte
  au lieu de descendre), le signe de b (elle coupe l'axe vertical du mauvais
  côté), a et b échangés. En choisir une dit pourquoi elle est fausse.
  Quatre propositions dès la première question (l'aide par défaut n'en
  montrait que deux) ; au téléphone les repères se rangent deux par deux, au
  poste quatre de front. Sur la feuille imprimée, la question devient « lire
  a et b dans l'écriture » — sans dessin, « quelle droite ? » était impossible.
- **Placer des points** : c'est déjà « Tracer une Fonction » (on calcule une
  image, on clique le nœud du repère). Il se trouve maintenant aussi en
  cherchant « placer des points ».
- **« Lire une Courbe »** (exercice neuf, 3ᵉ). Mesuré avant : les tableaux de
  « Lire un tableau » n'étaient déjà pas affines (valeurs au hasard) ; les
  graphiques, eux, n'étaient QUE des droites. Ce qui manquait, c'est ce qu'une
  courbe seule apprend : **une image peut avoir DEUX antécédents**. Trois
  questions : lire une image sur une courbe (parabole ou courbe en vague),
  lire les deux antécédents sur une parabole, et un tableau où l'image est
  écrite deux fois. Deux cases au pavé, **dans l'ordre qu'on veut**
  (« 2 puis −2 » est juste). Sur la feuille : la jumelle au tableau, comme
  pour les lectures de droite.
- **Défauts trouvés en mesurant, avant livraison** : deux propositions au lieu
  de quatre ; des repères de 480 × 573 px empilés jusqu'à 1 179 px sur un
  écran de 768 ; la question « quelle droite ? » imprimée sans droite ; une
  ligne de trop qui poussait « Valider » sous le bord d'un téléphone ; et une
  valeur « 1,3 » qui passait pour le nombre 1,3 aux yeux de l'épreuve
  d'automatismes.
- Mesure : `node tools/fonctionsGraphiques.mjs`. Épreuves :
  `tests/fonctionsGraphiques.test.mjs` (11), vue tomber sur huit défauts
  remis ; `tests/fonctionsAffines.test.mjs` mise à jour (23 étapes, 6
  familles ; « tout se tape » sauf l'association, qui se choisit).
- Les exercices existants (« La Fonction Affine », « Lire un Tableau, Lire un
  Graphique ») gardent exactement leurs réglages : les séances déjà données
  ne changent pas.

### 128. « Ok pour tout et A10 a11 c est quoi ? » — 8 décembre

> « Ok pour tout et A10 a11 c est quoi ? »

Accord sur les livraisons v1332 à v1335. Question sur A10 et A11 (audit de
décembre, `docs/audit-2026-12.md`) : réexpliquées, avec une proposition
chacune, en attente de son oui.

### 129. « ok pour A10 et A12 oui » — 8 décembre

> « ok pour A10 et A12 oui »

Lu « A12 » comme **A11** : il n'existe pas d'A12 dans l'audit, et la question
posée portait sur A10 et A11. Donc oui aux deux : le premier indice de « Le
résultat de 4 + 2 s'appelle… » ne mène plus au piège, et les dominos
s'écrivent à la française (virgule, vrai signe moins).

> « et tjs les fractions en colonne »

(Arrivé pendant la correction des dominos : c'est la règle qu'ils
enfreignaient des deux côtés.)

**Fait, A10 et A11 (v1336)** :

- **A10** : dans « Le résultat de 4 + 2 s'appelle… », le premier indice ne
  dit plus « Le signe est + : quelle opération est-ce ? » (qui faisait penser
  « une addition », le piège même) mais « Attention : on ne te demande pas le
  nom de l'OPÉRATION, mais celui de son RÉSULTAT. » Le second indice ne
  change pas.
- **A11, plus large que prévu** : en mesurant, les dominos de fractions
  écrivaient leurs réponses « 3|7 » (le tuyau des réponses à deux cases) et
  leurs questions « 3/8 + 5/8 » à plat — 16 fractions à plat sur une
  planche. Maintenant : réponses à la française (« −8,8 », « 3/7 ») et, à
  l'écran, **toutes les fractions en colonnes**, sur les pièces comme dans le
  message d'« Aide-moi » — 24 en colonnes, 0 à plat. Mesurées à plat puis
  dessinées en colonnes, 8 moitiés de pièce débordaient : la taille du texte
  compte maintenant une fraction sur deux étages (0 débordement).
- **Ce qui reste à plat : la fiche imprimée des dominos.** Elle écrit
  maintenant « 3/7 » au lieu de « 3|7 », comme ses questions — mais pas
  encore en colonnes. C'est à faire à part si tu le veux.
- Une moitié de pièce déborde dans « parties entière et décimale » : elle
  débordait déjà avant (même relevé sur le code d'avant), sans rapport avec
  cette retouche.
- Épreuve : `tests/a10a11.test.mjs` (5), vue tomber sur six défauts remis.

**Fait, remarques 113 à 115 — Bomber-Math (v1337)** :

Le troisième jeu de Rémy, après la Traversée Piégée (v1329) et Micro-Défis
(v1331). Un exercice au catalogue (`calc-bomber-math`, code « BM »), le niveau
réglable dans la séance ou laissé à l'élève, chaque **stage réussi** compté
comme une réussite de l'étape sous la compétence de sa règle, **rien au
carnet**, sans note. Le nom reste (remarque 114).

- **Le héros est redessiné** : une chouette violette, aux grands yeux qui
  regardent où elle va (de dos, on ne les voit plus). Celui de sa page —
  casque blanc, pompon rose, visière — était celui d'un jeu existant.
- **Un piège détruit coûte 100 points** (ce que rapporte une bonne caisse sans
  combo), en plus du monstre et du combo remis à 1 ; le score peut passer sous
  0 et s'écrit alors « −100 pts ». L'accueil le dit. Mesuré : une bombe posée
  à la touche Espace à côté d'un piège, 0 → −100.
- **Mais l'arène se gagne toujours sans piège.** MESURÉ sur 3 240 arènes
  tirées comme dans sa page : 30 % imposaient de détruire au moins un piège
  pour atteindre toutes les bonnes caisses (la flamme s'arrête sur la première
  caisse, et un piège pouvait barrer le seul couloir), 54 % une fois la flamme
  allongée par un bonus. L'élève qui avait bien lu aurait payé quand même.
  Chaque arène est maintenant jouée avant d'être montrée, et tirée de nouveau
  si elle impose un piège (2 tirages en médiane) ; aux stages chargés (22
  caisses), les pièges se posent un à un, là où ils ne barrent rien.
- **Les caisses se lisent.** MESURÉ sur sa page : le texte des caisses
  descendait à 7–9 px dès qu'elles portaient un calcul — **au poste aussi**
  (« (−8) + (+12) » en 8 px dans des cases de 64 px) — et, au téléphone, les
  calculs débordaient sur la caisse voisine (cases de 29 px). Maintenant : un
  calcul se coupe sur deux ou trois lignes devant un signe (jamais dans une
  parenthèse) ; les cases ne descendent pas sous 54 px — la première taille
  où aucun calcul de ses listes ne passe sous 10 px — et, au téléphone,
  l'arène défile avec la chouette (7 colonnes sur 13 à l'écran). Mesuré : plus
  petit calcul à 10 px au poste, 11 px au téléphone, aucun qui déborde, sur
  une quinzaine d'arènes par niveau.
- **« Devant toi »** : sous la règle, le calcul de la caisse que la chouette
  regarde, écrit en grand, et la caisse entourée de pointillés sur l'arène.
- **Ses libellés corrigés** (remarque 115, « 2. ») — ses calculs étaient tous
  bien classés, ses titres disaient autre chose : « Multiples de 4 (ou table
  de 4) » contenait 44 et 48 (une table s'arrête à 10 fois) → « Multiples de
  4 », de même pour 7 et 9 ; « Décimaux supérieurs à 0,5 » refusait 0,5 →
  « strictement » ; « Sommes positives (> 0) » refusait (−5) + (+5), qui vaut
  0 → « strictement », de même pour les négatives ; « Développements égaux à
  (x + 3)² » rangeait (x + 3)(x + 3) parmi les bonnes → « Expressions égales
  à (x + 3)² ».
- **Le vrai signe moins** partout (caisses, règle, pause, points perdus) ;
  aucune caisse ne porte de fraction, mais la première qui en portera
  s'empilera.
- **Au téléphone**, le bandeau tient sur deux rangées au lieu de trois (147 →
  123 px) : le record se lit sur l'écran de fin, le combo ne s'affiche qu'à
  partir de ×2. La croix et le bouton BOMBE répondent au doigt, au stylet et
  à la souris (sa croix ne répondait qu'au toucher). Espace, qui est la
  bombe, ne saute plus l'écran de fin.
- Mesuré dans le navigateur (`node tools/sondeBomberMath.mjs`, au poste, à la
  tablette et à 390 px) : trois stages réussis comptés, carnet vide, horloge
  du jeu arrêtée et clavier rendu en quittant, aucune erreur de page.
  Épreuve : `tests/bomberMath.test.mjs` (16), vue tomber sur douze défauts
  remis.

### 130. « il y a deux jeux, tu me les intègres » — 8 décembre

> « [arcade_math_lab_pang_bubble.html] il y a deux jeux, tu me les intègres »

Une page jointe, deux jeux dedans. Elle se lit EN ENTIER avant d'écrire une
ligne, comme les trois précédentes (remarque 113). Ce qui vaut déjà pour ses
jeux, tranché aux remarques 114 et 115 : un exercice par jeu, le niveau réglé
dans la séance ; les erreurs mathématiques corrigées à la française ; vrai
signe moins et fractions en colonnes ; rien au carnet ; records sur
l'appareil ; un héros qui reprendrait celui d'un jeu existant est redessiné.

**Lu en entier** (3 746 lignes) : un « Arcade Math Lab » à deux onglets.

- « Pang Math » : un harpon tiré vers le haut coupe en deux des bulles qui
  rebondissent ; on choisit le diviseur (2, 3, 5 ou 7) — un nombre jusqu'à
  1 (décomposition en facteurs premiers), une fraction jusqu'à
  l'irréductible, ou un boss (420 à 2 520). Plateformes, échelles, capsules.
  Ses calculs sont justes ; ses fractions s'écrivent à plat, et « 12/18 ÷ 5 »
  (pour « on ne simplifie pas par 5 ») dit autre chose que ce qu'il veut dire.
- « Bubble Math » : un canon tire des billes dans une grille ; une bille
  s'accroche à celle qui lui est ASSOCIÉE (7×8 et 56, 20 et 80, 30° et 60°,
  1/2, 0,5 et 50 %). Toutes ses associations sont justes. Mais chaque
  famille a sa couleur : on gagne en associant les couleurs, sans calculer.
  Et le plafond qui descend ne rapproche pas la ligne de danger : elle
  descend avec lui.

Deux questions posées, deux réponses :

> Nom du premier jeu : « Divi-Bulles » (« Pang » est le nom d'un jeu
> d'arcade de 1989, dont il reprend le principe).
>
> Couleurs de Bubble Math : « Couleurs sans lien » — elles ne disent plus
> rien de la réponse.

**Fait, remarque 130 — Divi-Bulles et Bubble Math (v1339)** :

- Deux exercices du catalogue, sans note (comme les autres jeux en temps
  réel) : « Divi-Bulles » (`calc-divi-bulles`, code DX, 5e à 3e ; mode
  nombres, fractions ou boss, rythme posé ou arcade) et « Bubble Math »
  (`calc-bubble-math`, code BU, 6e et 5e ; tables, compléments à 100,
  angles complémentaires, écritures d'un même nombre). Le mode réglé dans
  la séance quitte le bandeau : l'élève ne le change pas.
- Une vague nettoyée de Divi-Bulles compte pour l'étape, une association
  juste de Bubble Math aussi ; rien au carnet.
- Ce qui est corrigé de sa page : le nom (« Pang ») ; « 2 ne divise pas
  35 ✗ » au lieu de « 35 ÷ 2 ✗ », « 12/18 = 6/9 » pour une simplification ;
  toutes les fractions peintes en colonnes sur le canevas ; des couleurs au
  hasard, héritées par les bulles filles, jamais celles des boutons de
  diviseur ; dans Bubble Math, des couleurs sans lien avec les familles et
  sans anneau qui désignait la bonne cible, une ligne de danger qui ne
  descend plus avec le plafond, une bille joker qui ne compte pas.
- MESURÉ (`tools/sondeArcadeLab.mjs`, au poste et à 390 px, au clavier
  et au doigt par la roue des diviseurs) : une vague nettoyée = un essai
  juste au journal, zéro au carnet ; trois associations = trois essais ;
  aucune fraction peinte à plat (chaque fillText lu) ; le plafond descendu
  dix-huit fois fait perdre, la ligne de danger n'a pas bougé ; rien ne
  sort des barres ; en quittant, les bulles s'arrêtent et le clavier ne
  tire plus. En chemin : à 390 px, les pastilles de mode étaient coupées
  par le score (seconde rangée), quatre billes et « Échanger » sortaient de
  la barre du bas (la pastille de couleur s'efface), et les numéros de
  touche étaient peints en 9,5 px (11 px, et pas au téléphone).
- Épreuves : `tests/arcadeLab.test.mjs` (18), chacune vue tomber.

### 131. « au passage tu peux améliorer le graphisme de sokoban » — 8 décembre

> « au passage tu peux améliorer le graphisme de sokoban »

Arrivé pendant la lecture des deux jeux de la remarque 130. Avant d'y
toucher : regarder le Sokoban du logiciel tel qu'un élève le voit, au poste
et au téléphone, et dire ce qui fait pauvre ou peu lisible.

### 132. « Y a-t-il d'autres jeux un peu vieillots ? » — 8 décembre

> « Y a - t-il d'autre jeu un peu vieillot ? »

Une question, pas encore une demande. Pour y répondre sur pièces : chaque
jeu du catalogue ouvert dans un navigateur et photographié en cours de
partie, au poste, puis regardé côte à côte — pas un avis tiré de la lecture
du code.

**Fait, remarque 131 — le Pousseur redessiné (v1338)** :

- MESURÉ AVANT (photos au poste et à 390 px) : murs en blocs gris unis, sol
  uni, caisses en carrés ambre, ronds verts pâles, personnage réduit à un
  rond bleu vu de dessus — qui, au téléphone, cachait le rond vert sur
  lequel il se tenait.
- APRÈS : un entrepôt vu de trois quarts. Murs en briques, avec leur face
  avant et leur ombre portée sur la dalle du dessous ; ce qui est hors de
  l'entrepôt reste sombre (les blocs pleins des niveaux 30 et plus) ; sol
  en dalles claires alternées ; caisses en bois (cadre, planches,
  traverse, clous) ; buts peints en cible (anneau plein, point au centre),
  qui dépassent encore autour des pieds du magasinier ; caisse rangée verte
  ET cochée. Le personnage est un magasinier à casquette : de face, de dos,
  de profil quand il pousse.
- Mesuré en chemin : la marge des caisses était en pourcentage du PLATEAU
  (3 % = 11 px dans une case de 61) — elles ne remplissaient que les deux
  tiers de leur case. Elle se compte maintenant sur la case.
- Le jeu ne change pas d'une ligne. Épreuve : `tests/pousseurDessin.test.mjs`
  (5), vue tomber sur quatre défauts remis.

### 133. « du coup tu vas me faire des propositions ? » — 8 décembre

> « du coup tu vas me faire des propositions ? »

La suite de la remarque 132. Les 90 jeux du catalogue ont été photographiés
en cours de partie au poste (`tools/tmp/jeuxEnPhoto.mjs`), puis mis côte à
côte. Douze tranchent avec les jeux récents ; propositions faites, le DESSIN
seul, les règles intactes, un jeu par version, avant/après en photo :

1. Memory des Tables — cartes hachurées → vraies cartes, retournement animé.
2. Math Tetris — grille blanche nue, pièces minuscules → puits en relief,
   blocs biseautés, pièce suivante. Et un nom à changer (marque déposée).
3. Le Coffre-Fort — pavé gris plat → un coffre (porte, molette, voyants).
4. Le Samouraï des Fractions — carte sombre au texte minuscule → un décor,
   la fraction sur un rouleau, un sabre qui tranche.
5. Ninja des Relatifs — zone blanche vide à l'ouverture → un décor.
6. Le Démineur — grille grise → cases en relief, drapeaux, chiffres colorés.
7. Labyrinthe Mathématique — vert pâle, nombres peu contrastés.
8. Boulder Dash et Bumpy — tuiles plates ; et deux noms de jeux existants
   (1984, 1989), à changer comme « Pang ».
9. Course Mathématique, Chantier des Blocs, Mastermind — corrects mais nus.

En attente : l'ordre, que Rémy choisit (« ceux que tes élèves utilisent le
plus »).

### 134. « et les autres ? » — 8 décembre

> « et les autres ? »

Les 78 autres jeux, rangés d'après les mêmes photos :

- **Déjà modernes** (rien à faire) : Météorites, MultiKart, Star Multi 3D,
  PRISMA, la Traversée Piégée, Micro-Défis, Bomber-Math, Math Crush,
  Galactic, Astro-Simplif, Escadrille, Nova, Les Petites Ailes, le Canon des
  Compléments, Le Peintre, le Chasseur de Diviseurs, le Duel, la Pizzeria,
  Othello, les Dames, les Échecs, et le Pousseur depuis la v1338.
- **Sobres exprès, façon papier** : les grilles de logique (Hashi,
  Futoshiki, Tasuko, Slitherlink, Logigramme, Pipopipette, Sim, Carré
  magique), les jeux de mots (Mots cachés, Anagrammes, Mots croisés, Mot
  codé, Pyramide), les exercices de rédaction et de géométrie. La sobriété
  y est une qualité ; on n'y touche que pour un contraste faible.
- **Une seconde vague possible, plus légère** : 2048, Prio-Bot Relatifs,
  Les Amis de Dix, Les Dominos à l'écran, la Tour de Hanoï, les
  Grenouilles, le Parking, les Arpenteurs, la Chute des Décimaux, le Compte
  est Bon, le Serpent Littéral, le Patron qui se plie.
- Othello et Mastermind sont des marques aussi, mais passées dans l'usage :
  à Rémy de dire s'il veut d'autres noms.

### 135. Le choix des jeux à redessiner, en JSON — 8 décembre

> « fais moi un html avec les photos d'écran je sélectionne et ca exporte un
> json je te le renvoie »

Une planche-contact des 90 photos, en page à part (hors du dépôt) : on
entoure, l'ordre d'entourage est l'ordre de passage, une note et « changer
aussi le nom » par jeu, puis le JSON. Rémy l'a renvoyé : **30 jeux**, dans
cet ordre —

1. Les douze proposés (remarque 133), dans l'ordre proposé : Memory des
   Tables, Math Tetris, le Coffre-Fort, le Samouraï des Fractions, Ninja des
   Relatifs, le Démineur, Labyrinthe Mathématique, Boulder Dash, Bumpy,
   Course Mathématique, le Chantier des Blocs, Mastermind.
2. Puis : la Tour de Hanoï, les Grenouilles, le Parking, les Arpenteurs, les
   Dominos, les Amis de Dix, la Chute des Décimaux, le Serpent Littéral,
   Nova, le Canon des Compléments, le Chasseur de Diviseurs, le Peintre, le
   Duel des Tables, la Pizzeria des Fractions, les Serpents, la Balance des
   Équations, la Course de Vecteurs, les Dédales.

Aucune note, aucun « changer aussi le nom » coché. Le dessin de Tetris,
Boulder Dash et Bumpy ne reprendra pas celui des jeux d'origine ; la
question du nom se repose au moment de les faire.

Méthode, celle du Pousseur (remarque 131) : le dessin seul, les règles
intactes, un jeu par version, photographié avant et après au poste et à
390 px.


### 136. Trois noms, et la nuit pour tout faire — 8 décembre

> « Pour Tetris : Appelle le La chute des nombres
> Pour Boulder Dash : Boulder Math
> Et Bumpy : Mathy »

> « je te laisse faire TOUS les changements cette nuit et faire le
> graphisme. Je verrais tout cela demain. Merci de tout faire, j'accepte
> toutes tes idées. A demain »

Les trois noms répondent à la question laissée ouverte à la remarque 135.
Ils changent partout où un élève ou un professeur les lit : titre au
catalogue, nom de l'activité, description du plateau pour un lecteur
d'écran, texte de la tentative au journal, mots-clefs de recherche. Les noms
de fichiers et de classes (`tetris.js`, `boulderDash.js`, `bumpy.js`) ne se
lisent nulle part : ils restent. Une remarque faite à Rémy : « La Chute des
Nombres » voisine au catalogue avec « La Chute des Décimaux » ; son nom est
gardé tel quel.

La seconde phrase vaut feu vert pour les trente jeux de la remarque 135,
dans son ordre, sans attendre son avis entre deux : un jeu par version,
photographié avant et après, au poste et à 390 px, harnais à chaque fois.
Le récapitulatif l'attend au matin.

**Fait, remarque 136 — les trois noms (v1340)** : « La Chute des Nombres »
(titre, activité, écran d'accueil du jeu), « Boulder Math » et « Mathy »
(titre, activité, description du plateau, texte de la partie au journal,
mots-clefs ; « loriciels », le nom de l'éditeur de 1989, quitte les
mots-clefs de Mathy).

**Fait, remarque 135 — 1/30, le Memory des Tables (v1340)** :

- MESURÉ AVANT (`tools/sondeMemory.mjs`, au poste et à 390 px) : des pavés
  bleus hachurés ; le calcul d'une carte cachée était écrit sur elle et
  peint transparent (au centre, le navigateur désignait la carte, couleur
  du texte `rgba(0, 0, 0, 0)`) ; aucune rotation ; une paire trouvée
  disparaissait sans laisser sa place.
- APRÈS : de vraies cartes. Un dos (cadre blanc, motif de « × » et de
  « + », médaillon doré), une face en carton blanc avec ses index de coin —
  « × » sur une opération, « = » sur un résultat —, et un vrai
  retournement. Le calcul n'est écrit QUE sur la face : au centre d'une
  carte cachée, le navigateur désigne le dos, vide. Une paire trouvée
  laisse sa place en pointillés. Une paire fausse rougit sur sa face, puis
  se retourne. Le mouvement se coupe pour qui l'a demandé.
- Les règles ne changent pas d'une ligne, et la sonde le redit des deux
  côtés : une paire juste compte, une paire fausse va au journal sans
  entrer au carnet, toutes les cartes tiennent dans l'arène.
- Épreuve : `tests/memoryDessin.test.mjs` (4), vue tomber sur quatre
  défauts remis.

**Fait, remarque 135 — 2/30, La Chute des Nombres (v1341)** :

- MESURÉ AVANT (`tools/sondeChuteDesNombres.mjs`, au poste et à 390 px) :
  un plateau BLANC (le canevas ne peignait rien, la page se voyait au
  travers — luminance 255), quadrillé au trait gris ; des carrés plats, le
  chiffre en noir — sur le violet du 8, il se devinait ; un fantôme en aplat
  pâle ; la cible sur une plaque blanche comme les autres.
- APRÈS : un puits de nuit encadré, une colonne sur deux à peine éclairée
  pour viser sans compter ; des tuiles en relief (tranche sombre, dessus du
  clair au franc, reflet) ; chaque chiffre BLANC CERNÉ DE NUIT, lisible sur
  les neuf couleurs (240 chiffres relevés au poste, 210 au téléphone : tous
  blancs, tous cernés, 20 px au moins) ; un fantôme en pointillés à la
  couleur de la pièce ; la cible sur une plaque sombre au chiffre doré.
  L'aperçu « suivant » et l'écran d'accueil prennent les mêmes tuiles.
- Les règles ne changent pas : la sonde pose des pièces au pavé, elles
  tombent, s'associent, le score monte.
- En chemin : la plaque de la cible restait blanche — « .tetris-panel »,
  déclarée plus bas, l'emportait à égalité. Deux classes.
- Épreuve : `tests/chuteDesNombresDessin.test.mjs` (4), vue tomber.

**Fait, remarque 135 — 3/30, le Coffre-Fort (v1342)** :

- MESURÉ AVANT (`tools/sondeCoffre.mjs`, au poste et à 390 px) : un
  boîtier gris-bleu uni, plat, un écran noir, des touches blanches ; aucun
  voyant (la sonde n'en trouvait pas).
- APRÈS : une porte de coffre. Acier brossé, quatre rivets, deux gonds à
  gauche, un écran vert au fond noir creusé, des touches d'acier au chiffre
  gravé. Deux voyants : le rouge veille, le VERT s'allume quand le coffre
  s'ouvre (mesuré : rgb(34, 197, 94) à l'ouverture, éteint avant), le rouge
  clignote à l'alarme — sauf pour qui a demandé un écran calme.
- La règle, redite des deux côtés : la dichotomie ouvre le coffre en sept
  essais au plus (six et sept mesurés), et compte pour l'étape. Touches de
  82 px au poste, 61 au téléphone.

**Correction, remarque 136 (v1342)** : le panneau de Mathy affichait encore
« BUMPY » en gros — vu en préparant son dessin. Corrigé, et
`tests/nomsDeRemy.test.mjs` refuse désormais tout ancien nom À L'ÉCRAN dans
les fichiers de ces trois jeux et dans le catalogue (vue tomber sur le
« BUMPY » remis).

**Fait, remarque 135 — 4/30, le Samouraï des Fractions (v1343)** :

- MESURÉ AVANT (`tools/sondeSamourai.mjs`, au poste et à 390 px) : un fond
  violet uni, une carte sombre translucide au milieu ; la consigne à
  16,3 px ; le facteur barré d'un trait rouge, sans mouvement.
- APRÈS : le soir sur les montagnes — deux crêtes en silhouette, une lune
  pâle —, et la fraction écrite à l'ENCRE sur un rouleau de papier crème
  tenu entre deux baguettes de bois. Contraste mesuré sur les pixels : 14,9
  (il était de 14,2 en blanc sur sombre : la lecture ne perd rien). La
  consigne passe à 18,4 px. Le facteur commun se barre d'un COUP DE SABRE
  animé, blanc au tranchant ; le mouvement se coupe pour qui l'a demandé.
- Les règles, redites des deux côtés : un diviseur tapé, « Couper », deux
  facteurs barrés, l'égalité en colonnes, et la fraction simplifiée compte.
- Épreuve : `tests/samouraiDessin.test.mjs` (3), vue tomber.

**Fait, remarque 135 — 5/30, le Ninja des Relatifs (v1344)** :

- MESURÉ AVANT (`tools/sondeNinja.mjs`, au poste et à 390 px) : à
  l'ouverture, une scène BLANCHE (couleur dominante de la photo :
  rgb(255, 255, 255)), vide le temps que les premières bulles arrivent.
- APRÈS : une bambouseraie au crépuscule — un ciel du soir, une lune, des
  bambous en silhouette aux deux bords, une brume au sol (dominante
  rgb(10, 31, 29)). Les bulles prennent un reflet et une ombre portée ; leur
  calcul se lit à 5,8 de contraste sur les pixels (5,25 avant : on ne perd
  rien). Le Ninja des Zéros, qui partage le moteur, prend le même décor ; le
  stand de fête foraine garde le sien.
- En chemin : la première sonde mesurait le contraste d'une bulle EN
  MOUVEMENT et rendait 1,03 — le fond contre lui-même. Elle mesure une
  copie immobile. Et la première épreuve lisait la règle CSS jusqu'à la
  première accolade, celle d'une interpolation : elle tombait sur du code
  sain.
- Épreuve : `tests/ninjaDecor.test.mjs` (2), vue tomber.

**Fait, remarque 135 — 6/30, le Démineur (v1345)** :

- AVANT (`tools/sondeDemineur.mjs`, au poste et à 390 px) : un plateau
  gris-bleu, case fermée rgb(184, 196, 214), case ouverte rgb(238, 242, 247)
  — deux gris voisins qui disaient « connu » et « inconnu » par une nuance.
- APRÈS : un CHAMP. La case fermée est de l'herbe (rgb(106, 170, 80), trois
  brins clairs au pied), la case ouverte du sable (rgb(244, 236, 216)), la
  terre (#5b4325) entre les deux. La décision d'avant tient : tout reste à
  plat, sans le relief du bouton de 1990 qui brouillait le chiffre. Le « 1 »
  se lit à 7,84 de contraste sur les pixels (4,90 avant).
- En chemin : l'épreuve tombait sur du code sain — `sansCommentaires` retire
  toute ligne qui commence par `#` (les commentaires PHP), donc une couleur
  CSS seule sur sa ligne disparaissait. Noté au journal des frictions ; trois
  brouillons suivants portaient le même motif.
- Épreuve : `tests/demineurChamp.test.mjs` (2), vue tomber.

**Fait, remarque 135 — 7/30, le Labyrinthe Mathématique (v1346)** :

- AVANT (`tools/sondeLabyrinthe.mjs`) : des fonds pastel presque blancs, des
  murs d'un vert d'eau à peine plus foncé que les cases — un damier pâle
  plus qu'un labyrinthe. Et la pastille du calcul, blanc sur l'accent,
  passait sous 4,5 de contraste dans quatre décors sur six (3,2 sur l'orange
  du désert).
- APRÈS : six décors aux murs FONCÉS (haie, récif, roche, lave refroidie,
  nuit, glace profonde) entre des allées claires — 6,89 de contraste entre le
  mur et l'allée sur les pixels de la forêt. La case éclairée devient la plus
  claire du plateau, le héros prend un liseré blanc, le départ et la sortie
  gardent le sol de l'allée (la sortie, teintée de l'accent, se lisait comme
  un trou dans le mur). Le calcul se lit de 5,02 à 6,47 selon le décor ; les
  six ont été photographiés l'un après l'autre sur la même arène.
- En chemin, dans l'Espace : une case éclairée indigo foncé se confondait
  avec l'allée indigo ; elle devient lavande, chiffre nuit (13 de contraste).
- Épreuve : `tests/labyrintheDecors.test.mjs` (4, dont deux qui CALCULENT le
  contraste décor par décor), vue tomber.

**Fait, remarque 135 — 8/30, Boulder Math (v1347)** :

- AVANT (`tools/sondeMine.mjs boulder`) : des tuiles plates qui reprenaient
  les couleurs du jeu de 1984 dont celui-ci reprend le principe — murs
  d'acier bleu, terre orange à grains, pierres en disques gris-bleu.
- APRÈS : une mine à soi. Murs de moellons maçonnés (le mur du bord mesuré
  rgb(43, 35, 32), le bleu ne domine plus), terre brune à cailloux, tunnels
  bruns et non bleu nuit, rochers en relief et fendus, diamants taillés à
  facettes, porte de bois dans son cadre. Ce que nomme la consigne reste
  vrai : rochers GRIS, diamants BLEUS, porte qui devient VERTE.
- En chemin, au téléphone : « Diamants 0 / 5 » se coupait en deux lignes
  (le « 5 » sous le « 0 / »), avant comme après. Chaque compteur reste d'un
  bloc.
- Épreuve : `tests/boulderMathDessin.test.mjs` (4), vue tomber.

**Fait, remarque 135 — 9/30, Mathy (v1348)** :

- AVANT (`tools/sondeMine.mjs mathy`) : un fond bleu nuit en damier, un
  cadre d'acier bleu, des plates-formes de métal gris — les couleurs du jeu
  de 1989 dont celui-ci reprend le principe.
- APRÈS : un jardin de nuit. Un ciel du soir en dégradé semé d'étoiles (à
  place fixe : elles ne scintillent pas sous les yeux de l'élève), un cadre
  de planches de bois (le bord mesuré rgb(176, 122, 67)), et des coussins de
  rebond turquoise à la place du métal — la balle rebondit DESSUS, le dessin
  le dit. Clés, fruits, piques et porte inchangés : la consigne les nomme.
- Épreuve : `tests/mathyDessin.test.mjs` (2), vue tomber.

**Fait, remarque 135 — 10/30, la Course aux Calculs (v1349)** :

- AVANT (`tools/sondeCourse.mjs`) : la route était le fond lui-même — un
  crème presque blanc dans la campagne, traversé de pointillés gris pâle.
  On roulait sur une page.
- APRÈS : chaque biome a sa chaussée — l'asphalte (rgb(70, 76, 88) mesuré
  sur les pixels, luminance 0,30), la piste de sable, la glace, la terre, la
  route de nuit, la roche de lave… —, bordée de deux bordures rouges et
  blanches qui défilent avec la vitesse. Les pointillés se lisent sur la
  chaussée dans les dix biomes (3 de contraste au moins, calculé biome par
  biome) ; la couleur de la chaussée suit le changement de biome comme le
  reste.
- En chemin : la sonde cherchait le rouge des bordures dans une fenêtre de
  12 pixels de haut, plus courte que le pointillé (22 rouges, 22 blancs) —
  0 colonne rouge une fois sur deux, sur la même route. Elle lit 48 pixels.
- Épreuve : `tests/courseRoute.test.mjs` (3), vue tomber.

**Fait, remarque 135 — 11/30, le Chantier des Blocs (v1350)** :

- AVANT (`tools/sondeChantier.mjs`) : un plateau gris uni (dominante de la
  photo rgb(116, 120, 131)), des cases à peine plus claires, des murs du
  même gris — on ne savait pas où l'on était. Le nombre de la dalle se
  lisait à 4,58.
- APRÈS : un chantier. Des allées de béton clair sur un sol de gravier
  (dominante rgb(233, 223, 201)), des murs de parpaings jointoyés, une bande
  jaune et noire qui ceint le plateau, la dalle à couler en creux, bordée de
  tirets. Couleurs fixes, textes fixes : le nombre de la dalle se lit à 8,64
  dans les deux thèmes. La bande est comptée dans la taille des cases : le
  plateau tient toujours dans l'écran, au poste comme à 390 px.
- Épreuve : `tests/chantierDessin.test.mjs` (3), vue tomber.

**Fait, remarque 135 — 12/30, le Mastermind (v1351)** :

- AVANT (`tools/sondeMastermind.mjs`) : des ronds creux posés sur la page
  blanche (dominante rgb(254, 254, 254)), rien qui dise un jeu de plateau ;
  une étiquette « mal placés » à 2,22 de contraste sur les pixels.
- APRÈS : une planche de noyer veinée (dominante rgb(119, 77, 41)), des
  TROUS où se plantent les fiches, des fiches bombées avec leur reflet et
  leur ombre, la ligne en cours éclairée, la case visée cerclée d'ambre (le
  violet d'avant se perdait sur le bois). Les étiquettes se lisent à 5,8 ;
  la seconde reste entière au téléphone.
- Épreuve : `tests/mastermindPlanche.test.mjs` (2), vue tomber.

**Fait, remarque 135 — 13/30, la Tour de Brahma (v1352)** :

- AVANT (`tools/sondeDefis.mjs tour`) : un socle gris-bleu, des conduits
  gris pâle, des boules plates — les trois couleurs dominantes de la photo
  étaient le gris pâle, le gris-bleu et le vert du liseré.
- APRÈS : le même dessin — celui de Rémy, des conduits et non des piquets —,
  mais un socle de bois, des conduits de verre (un reflet, une ombre sur les
  bords) et des boules bombées avec leur reflet. Le reflet est posé en
  surimpression : la boule garde exactement sa taille, donc la pile tient
  comme avant.
- En chemin : la sonde ne jouait aucun coup sur la Tour, ancien code comme
  neuf (0 → 0). Son indice est une PHRASE (« du conduit gauche vers
  droite ») et ne marque aucune pièce ; la sonde lit maintenant la phrase.
- Épreuve : `tests/tourDessin.test.mjs` (2), vue tomber.

**Fait, remarque 135 — 14/30, les Grenouilles (v1353)** :

- AVANT (`tools/sondeDefis.mjs grenouilles`) : des cases carrées posées sur
  la page blanche — vert pâle, rose pâle, gris pâle pour la case vide.
- APRÈS : un étang. Une bande d'eau, et des nénuphars RONDS posés dessus ;
  la feuille libre a sa nervure. Le fond dit encore QUI occupe la feuille,
  comme sur la fiche de Rémy : feuille verte pâle, ou fleur rose. Les
  grenouilles, leurs flèches et le bon coup sont inchangés (0 → 1 coup aux
  deux largeurs).
- Épreuve : `tests/grenouillesEtang.test.mjs` (2), vue tomber.

**Fait, remarque 135 — 15/30, le Parking (v1354)** :

- AVANT (`tools/sondeDefis.mjs parking`) : des cases blanches sur un goudron
  gris clair (dominante rgb(255, 255, 255)) — une grille de papier plus qu'un
  parking.
- APRÈS : un goudron foncé (rgb(55, 65, 81)), des places délimitées par une
  peinture blanche, la place de dégagement en pointillés JAUNES, les cases
  où la voiture choisie peut aller teintées de violet. Les voitures, leur
  dessin et la règle sont inchangés ; le bon coup se joue (0 → 1) aux deux
  largeurs.
- Épreuve : `tests/parkingDessin.test.mjs` (2), vue tomber.

**Fait, remarque 135 — 16/30, les Arpenteurs (v1355)** :

- AVANT (`tools/sondeDessinJeu.mjs calc-arpenteurs .ar-wrap`) : un
  quadrillage gris sur la page blanche (dominante rgb(255, 255, 255), 50 %
  de la photo au poste, 68 % au téléphone).
- APRÈS : un pré. L'herbe (rgb(167, 217, 139), la moitié de la photo au
  poste, 60 % au téléphone), quadrillée au cordeau, et ceinte d'une
  clôture de bois. Les parcelles des deux joueurs, en dégradés saturés bleu
  et ambre, tranchent sur le vert ; la règle est inchangée.
- Épreuve : `tests/arpenteursPre.test.mjs` (1), vue tomber.

**Fait, remarque 135 — 17/30, les Dominos (v1356) — retouche légère** :

- AVANT : des rectangles au trait noir sur le fond du thème — en thème
  sombre, des pièces NOIRES, et le trait qui sépare les deux moitiés en
  couleur de thème, clair sur clair.
- APRÈS : de vraies pièces. L'ivoire d'un domino, une encre fixe (#1c1917),
  la goupille de laiton au milieu, et le trait du milieu GRAVÉ à l'encre
  fixe partout — pièce posée ou en réserve, couchée ou debout. Les moitiés
  gardent leur teinte (question, réponse, départ, arrivée), adoucie sur
  l'ivoire.
- Ce qui ne change pas, et pourquoi : la planche reste sans cadre ni tapis.
  La source le décide (« PAS DE CADRE AUTOUR DE LA PLANCHE ») : c'est la
  FORME du serpentin qui dit ce qu'il y a à reconstituer. Sur la photo, la
  page blanche domine donc toujours ; le gain se voit sur les pièces, et
  surtout en thème sombre.
- Épreuve : `tests/dominosIvoire.test.mjs` (2), vue tomber.

**Fait, remarque 135 — 18/30, les Amis de Dix (v1357)** :

- AVANT (`tools/sondeDessinJeu.mjs num-amis-de-dix .dx-wrap`) : des carrés
  au trait noir posés en haut d'une page blanche.
- APRÈS : un tapis de cartes. Un feutre vert bordé de bois, et de vraies
  cartes — carton blanc cassé (rgb(255, 253, 248), la teinte dominante de la
  photo au téléphone), coins arrondis, un losange rouge en haut à gauche et
  en bas à droite, une ombre portée. Le chiffre est à l'encre fixe : il ne
  devient plus blanc sur blanc en thème sombre. La carte prise se soulève,
  dorée.
- Épreuve : `tests/dixTapis.test.mjs` (2), vue tomber.

**Fait, remarque 135 — 19/30, la Chute des Décimaux (v1358)** :

- AVANT (`tools/sondeDessinJeu.mjs dec-chute .cd-wrap`) : un fond lavande
  presque blanc, une pastille violette qui tombait, des cases grises, un
  trait noir pour droite graduée.
- APRÈS : un chantier en plein ciel. Un ciel bleu à nuages ; une vraie
  BRIQUE de terre cuite qui tombe (le nombre en blanc, ombré) ; des
  logements de mortier pour la recevoir, le logement visé orangé ; la droite
  graduée devient un ruban de mètre jaune, bordé de noir. Les graduations
  et la règle sont inchangées ; la brique juste vire au vert, la fausse au
  rouge, comme avant.
- Épreuve : `tests/chuteDecimauxCiel.test.mjs` (1), vue tomber.

**Fait, remarque 135 — 20/30, le Serpent Littéral (v1359)** :

- AVANT (`tools/sondeDessinJeu.mjs num-serpent .sp-wrap`) : un terrain blanc
  quadrillé de gris (le blanc : 53 % de la photo au poste, 70 % au
  téléphone), un serpent de carrés dont la tête ne se distinguait que par
  son trait.
- APRÈS : un pré (rgb(140, 198, 109), 53 % puis 69 %), quadrillé d'une herbe
  plus claire, bordé d'un vert foncé ; et la tête a des YEUX, posés en haut
  de l'anneau, au-dessus du terme qu'elle porte, sans le toucher. Les jetons
  x et nombres gardent leurs couleurs et se lisent sur le vert.
- Épreuve : `tests/serpentPre.test.mjs` (2), vue tomber.

**Fait, remarque 135 — 21/30, Nova (v1360) — retouche légère** :

- Nova avait déjà sa nuit étoilée et ses cartes ; je n'y ai pas touché.
- Ce qui change : les deux seuls mots anglais du jeu, et les plus gros —
  « ▶ START » devient « ▶ JOUER », « GO ! » devient « PARTEZ ! ». La phrase
  du bas (« Le reste s'explique en jeu… ») passe de #64748b à #94a3b8 : elle
  faisait 3,4 de contraste sur la nuit et se devinait.
- En chemin, sur la photo : la consigne de « GLISSE » (« touche le vaisseau :
  il tire · dessous : il glisse ») se réduisait jusqu'à 9 px pour tenir dans
  sa carte — la plus petite écriture de l'écran titre, sur la consigne qu'il
  faut lire. Elle se coupe à son « · » en deux lignes, à la taille des
  autres cartes.
- Épreuve : `tests/novaFrancais.test.mjs` (2), vue tomber.

**Fait, remarque 135 — 22/30, le Canon des Compléments (v1361)** :

- AVANT (`tools/sondeDessinJeu.mjs num-canon-complements .cn-wrap`) : une
  scène spatiale soignée, et dessous des touches blanches posées sur la page
  — deux mondes l'un sur l'autre.
- APRÈS : un pupitre de la même nuit que la scène, aux touches de métal
  (dégradé ardoise, chiffre clair, une ombre portée qui s'écrase quand on
  appuie) ; l'emplacement de la charge (« prépare… ») en pointillés sur le
  pupitre. La scène, les astéroïdes et le canon sont inchangés.
- Épreuve : `tests/canonPupitre.test.mjs` (1), vue tomber.

**Fait, remarque 135 — 23/30, le Chasseur de Diviseurs (v1362) — retouche légère** :

- AVANT (`tools/sondeDessinJeu.mjs calc-diviseurs .dv-wrap`) : une nuit déjà
  soignée, mais six étoiles sur un dégradé — un grand vide où les cibles
  flottaient.
- APRÈS : deux nébuleuses (violette en haut à droite, bleue à gauche), plus
  d'étoiles, et une planète au bord droit du ciel. Le fond reste FIXE : un
  fond qui bouge gênerait la lecture des nombres.
- En chemin, sur la photo au téléphone : la planète, posée en pourcentages
  « au ras de l'horizon », débordait sous la ligne rouge et passait SOUS la
  consigne du bas — du texte sur du bleu vif. Elle a maintenant un rayon
  fixe (90 px) et sa place dans le ciel ; une épreuve refuse toute planète
  posée sous le bas du ciel.
- Épreuve : `tests/diviseursCiel.test.mjs` (1), vue tomber.

**Fait, remarque 135 — 24/30, le Peintre (v1363)** :

- AVANT (`tools/sondeDessinJeu.mjs calc-skweek .sk-wrap`) : un terrain de
  nuit soigné, et dessous des flèches grises posées sur la page blanche.
- APRÈS : une manette de la même nuit que le terrain — un boîtier indigo,
  des touches en relief (dégradé indigo, flèche claire, ombre portée), le
  bouton de visée assorti ; le bouton de TIR reste doré, c'est lui qu'on
  cherche du doigt. Le terrain et les dalles sont inchangés.
- Épreuve : `tests/peintreManette.test.mjs` (1), vue tomber.

**Fait, remarque 135 — 25/30, le Duel des Tables (v1364)** :

- AVANT : le jeu avait déjà sa balle et son filet ; le terrain, lui, était
  une bande noire (rgb(2, 6, 23), 40 % de la photo du plateau en jeu au
  poste, 49 % au téléphone), coupée d'un pointillé gris.
- APRÈS : une table de ping-pong. Le bleu d'une table (rgb(30, 58, 138)),
  ses lignes de côté blanches, un filet blanc plein avec son ombre ; la
  balle qui porte le calcul se voit passer au-dessus de quelque chose. Les
  deux moitiés des joueurs sont inchangées.
- Comment c'est mesuré : la sonde commune photographie l'écran d'accueil,
  qui recouvre la table. Une sonde jetable fait toucher leur moitié aux deux
  joueurs, le voile tombe, puis elle photographie la table — passée par
  `tools/avantApres.mjs` : « LA MESURE DISTINGUE LES DEUX CODES » aux deux
  largeurs.
- Épreuve : `tests/duelTable.test.mjs` (1), vue tomber.

**Fait, remarque 135 — 26/30, la Pizzeria des Fractions (v1365)** :

- AVANT (`tools/sondeDessinJeu.mjs frac-pizza .pz-wrap`) : la pizza posée sur
  la page blanche.
- APRÈS : sur une nappe à carreaux rouges et blancs, comme sur la table d'une
  pizzeria (les carreaux pâles, pour ne pas disputer la vue aux parts). La
  pizza n'a pas changé d'un trait : elle a une table.
- Épreuve : `tests/pizzeriaNappe.test.mjs` (1), vue tomber.

**Fait, remarque 135 — 27/30, les Serpents (v1366)** :

- AVANT (`tools/sondeDessinJeu.mjs logi-serpents .cm-wrap`) : une grille de
  cases blanches au filet gris, sur la page.
- APRÈS : un terrarium. Du sable (rgb(251, 241, 214), la teinte dominante de
  la photo au téléphone) dans un cadre de mousse, avec son ombre ; les têtes
  de serpent gardent leurs couleurs et leur chiffre à l'encre fixe. Couleurs
  fixes : le sable ne suit pas le thème. Le dessin est dans
  `js/games/colorierMorceaux.js`, que seuls les Serpents emploient.
- Épreuve : `tests/serpentsTerrarium.test.mjs` (1), vue tomber.

**Fait, remarque 135 — 28/30, la Balance des équations (v1367)** :

- AVANT (`tools/sondeDessinJeu.mjs alg-balance .bl-wrap`) : une silhouette à
  l'encre du thème — noire sur blanc, blanche sur noir —, un dessin de
  circuit plus qu'un instrument.
- APRÈS : une balance de laiton sur un pied de noyer — fléau, couteau et
  plateaux de laiton, axe d'ivoire. Couleurs fixes : l'instrument est le
  même dans les deux thèmes. Les boîtes « x » et les poids « 1 » sont
  inchangés, et l'équilibre se lit toujours au fléau.
- Épreuve : `tests/balanceLaiton.test.mjs` (1), vue tomber.

**Fait, remarque 135 — 29/30, la Course de Vecteurs (v1368)** :

- AVANT (`tools/sondeDessinJeu.mjs geo-course-vecteurs .cv-wrap`) : une
  piste blanche entourée de gris — un tableau plus qu'un circuit.
- APRÈS : un circuit dans l'herbe. Le hors-piste est une pelouse
  (rgb(124, 184, 96), un quart de la photo au téléphone), la piste un bitume
  CLAIR (rgb(229, 231, 235)) : le quadrillage et les vecteurs doivent s'y
  lire comme sur une feuille — c'est un exercice de vecteurs, pas un jeu de
  course. Le bord de piste, plus marqué, en couleur fixe. La ligne d'arrivée
  à damier et les points de départ sont inchangés.
- Épreuve : `tests/courseVecteursCircuit.test.mjs` (1), vue tomber.

**Fait, remarque 135 — 30/30, les Dédales (v1369)** :

- AVANT (`tools/sondeDessinJeu.mjs geo-dedale-forme .dd-wrap`) : des cases
  presque blanches, des murs d'encre.
- APRÈS : un labyrinthe de jardin — des allées de gravier (rgb(241, 231,
  200), la teinte dominante de la photo) entre des haies vertes, en couleurs
  fixes. Le fil rose, la bille et la forme du dédale sont inchangés.
- En chemin, sur la photo au téléphone : l'arrivée, ambre à 34 % sur le
  gravier crème, se cherchait — un fond plus franc et un liseré ambre. Et
  les impasses explorées, en couleur de thème, seraient devenues claires sur
  le gravier en thème sombre — encre fixe.
- Épreuve : `tests/dedaleJardin.test.mjs` (3), vue tomber.

**Remarque 135 : les trente jeux sont redessinés (v1340 à v1369).** Un jeu
par version, le dessin seul, les règles intactes ; chacun photographié avant
et après au poste (1280 px) et au téléphone (390 px), et les trois harnais
verts avant chaque livraison. Retouches légères, dites comme telles : les
Dominos, Nova, le Chasseur de Diviseurs.


### 137. Les boutons de réponse des exercices, à maquetter — 9 décembre

> « et quant aux boutons pour les QCM dans presque tous les exercices (pas
> dans le QCM spécifiquement), on pourrait maquetter aussi »

Ce sont les propositions cliquables de l'activité « choix multiples »
(`js/core/activities/choice.js`) : les BULLES rondes violettes par défaut
(`.bubble`), les cartes quand la réponse est une phrase (`.choice-carte`),
les tuiles des signes et des coordonnées. Le QCM du professeur a son propre
dessin et n'est pas concerné.

Méthode, celle de la remarque 135 : des maquettes, pas du code livré. Chaque
proposition de dessin est posée DANS l'application (une feuille de style
injectée par la sonde), photographiée sur de vrais exercices — nombres,
fractions en colonnes, phrases —, au poste et au téléphone, au repos, juste
et faux. Une page où Rémy choisit, et qui exporte son choix en JSON.


### 138. Une seule couleur, et D2 décliné — 9 décembre

> « j'aime bien ce que l'on a déjà, les pastilles et l'encre, propose moi
> d'autre choses encore »

> « tu as raison sur les couleurs, il ne faut pas mettre différente couleur,
> par contre reste sur D2 et teste des variations comme moins d'arrondis par
> exemple »

Deuxième tour de la remarque 137 : six maquettes de plus, dont D2 (l'encre
retouchée : fond à peine violet, ombre de touche) que j'avais conseillée. Une
couleur par proposition est écartée : les teintes finissent par vouloir dire
quelque chose (un vert d'eau se lit « juste » avant qu'on ait répondu) et se
disputent avec les couleurs des figures. Troisième tour : D2 seule, déclinée
— moins d'arrondi (trois degrés), un trait plus fin, un fond et une encre
plus marqués.


### 139. Le conseil par défaut, et le dessin en réglage du professeur — 9 décembre

> « par défaut je suis ton conseil mais on pourrait mettre le réglage dans le
> mode prof au final »

Le dessin conseillé (remarque 138 : des cases aux coins légers, trait de
3 px, fond à peine violet, chiffre à l'encre de la page) devient celui de
TOUS les boutons de réponse — bulles, boutons, cartes —, et le professeur
peut en choisir un autre.

**Fait.** Le réglage vit dans la zone du professeur, sous « Le décor du
moment » et « L'écran de l'élève » : un menu « Les boutons de réponse » à trois
dessins — les cases conseillées (par défaut), les bulles d'encre bien rondes,
les bulles pleines d'avant —, avec un aperçu qui montre le vrai dessin dans ses
trois états (au repos, juste, faux) et change dès qu'on choisit. Réglage de
SITE, comme le décor : il vaut pour toutes les classes et toutes les séances
déjà données, sans rien rouvrir.

En chemin, un défaut réparé dans TOUS les dessins, l'ancien compris : une bulle
fausse restait bleue — la couleur posée par le code ne pouvait rien contre le
dégradé de la bulle. Mesuré d'un vrai clic avant (`tools/boutonsReponse.mjs`
par `avantApres`) : la vérification « la bulle fausse devient rouge » échouait ; après, la
faute se voit sur la bulle — rouge dans l'ancien dessin, en pointillés rouges
dans le conseil, et elle reste à l'écran pendant que l'élève cherche la bonne.

### 140. Les bulles d'aide : un recouvrement, des blocs illisibles, et les réglages par défaut à leur place — 9 décembre

> « pb de recouvrement. Et de manière générale, au niveau des aides. Ca fait
> des gros blocs illisibles. Il faudrait revoir le texte et la pagination.
> J'aurais mis aussi les réglages par défaut dans réglage sur la fenetre
> professeur »

Deux captures de « Préparer » :

1. Le menu du bouton « Réglages : chapitres, accès aux jeux, données » s'ouvre
   coupé à gauche (« rganiser mes chapitres », « ccès aux jeux ») et la bulle
   du bouton reste posée PAR-DESSUS le menu ouvert.
2. La bulle du badge « Donné à 6B et 6E · on peut ajouter à la fin » : un bloc
   de quatorze lignes, centré, avec des phrases entières EN CAPITALES —
   illisible d'un regard, qui est pourtant le seul regard qu'on donne à une
   bulle.

Trois demandes : réparer le recouvrement ; revoir le TEXTE et la MISE EN PAGE
des bulles d'aide partout ; et ranger les réglages par défaut du site (décor
du moment, écran de l'élève, boutons de réponse…) dans les réglages de la
fenêtre du professeur.

### 142. Bomber-Math sans défiler, à l'écran comme à la tablette — 9 décembre

> « je ne veux pas scroller pour bomber math, sur écran ou tablette »
> « regarde la place dispo dans la fenetre »

L'arène doit se régler sur la place que la fenêtre laisse réellement — hauteur
comprise — et non sur une largeur seule : sur un poste ou une tablette, toute
la partie se joue sans faire défiler la page.

### 143. Divi-Bulles : l'appui long choisit le diviseur, l'appui court tire — 9 décembre

> « pour le divi bulle, l'appui long avec la souris propose les choix, on
> choisit et l'appui court, fait le tir et on voit évidemment ce que l'on a
> sélectionné comme diviseur »

Deux gestes, deux sens : un appui LONG (à la souris aussi) ouvre le choix des
diviseurs ; un appui COURT tire. Le diviseur choisi reste affiché en
permanence, là où l'on vise.

### 144. PRISMA : le nombre de possibilités et de gemmes dans les réglages — 9 décembre

> « il faudrait pour prima que je puisse définir le nombre de possibilités le
> nombre de gems dans les paramètres »

Deux réglages de l'étape, posés par le professeur dans les paramètres de
l'exercice PRISMA : combien de possibilités (de propositions) et combien de
gemmes.

> « et aussi le mode (pont calcul, arc celeste...) avec un apercu »

Et le MODE de PRISMA (le pont du calcul, l'arc céleste…) en réglage aussi,
avec un aperçu de chaque mode pour choisir sur ce qu'on voit.

**Fait, 9 décembre (v1373 puis v1374).**

- 140 · Le menu « Réglages » de Préparer est posé dans la page (il passait sous
  la colonne des parcours) et s'ouvre vers la droite ; la bulle ne s'ouvre plus
  sur un bouton dont le menu est ouvert, ni au focus d'un clic de souris. Les
  réglages par défaut (décor, écran de l'élève, boutons de réponse) ont leur
  fenêtre, première ligne de ce menu. Les bulles longues se lisent en
  paragraphes — une tête en gras, des puces, à gauche, avec les espaces
  insécables du français — dans les deux bulles du logiciel ; la bulle de la
  capture est réécrite (727 signes et trois phrases en capitales → une tête et
  quatre puces), et six autres avec elle. `tools/bullesDAide.mjs` : 0 texte à
  revoir sur 722.
- 142 · Bomber-Math : toute l'arène tient hors du téléphone, et sur un écran
  large le bandeau passe à gauche — 55 px la case à 1430 × 732.
- 143 · Divi-Bulles : appui court = tir, appui long = la roue, qui choisit sans
  tirer ; le diviseur choisi est peint au-dessus du héros en permanence.
- 144 · PRISMA : « Présentation des propositions » (avec un aperçu, photo du
  jeu) et « Nombre de propositions (gemmes) » dans les réglages de l'étape ;
  imposés, l'élève ne peut plus en changer.

> « pour l'aide tu as bien regardé partout ? »

Non, pas encore à la v1374 : l'inventaire ne lisait que les textes écrits dans
le code. Un second inventaire, À L'ÉCRAN (`tools/aidesALEcran.mjs` : quinze
écrans du professeur et de l'élève, chaque fenêtre ouverte et comptée), en a
trouvé quatre de plus — la bulle du code de classe « porte fermée » (bâtie par
une fonction, en capitales), les phrases sous les onglets d'une classe
(« TROIS FOIS PAR AN… »), la note « Signaler un problème » (392 signes) et celle
de « Dispenser toute la classe » (332 signes). Réécrites : les deux
inventaires disent maintenant 0.

### 145. Choisir ses marches partout, pas seulement dans certains exercices — 9 décembre

> « dans les exercices avec les marches, on ne peut sélectionner les marches,
> alors que pour d'autres, on peut sélectionner (par exemple je peux avoir
> envie de faire la marche 4 et 6) »

Capture : « Le Théorème de Pythagore », réglage « Niveau » en MENU
(« Progressif — les 6 marches à la suite », puis 1 à 6) — on en prend une, ou
toutes. D'autres exercices ont déjà la liste à cocher des marches. Il faut la
liste à cocher partout où il y a des marches : la 4 et la 6, sans les autres.

**Fait (v1376).** Mesuré d'abord sur tout le catalogue (`tools/tmp/r145inventaire.mjs`) :
cinquante menus de niveau, et UN SEUL dont les options sont les marches d'un même
escalier — Pythagore. Tous les autres exercices à marches avaient déjà les cases ;
les menus restants disent une difficulté, un point de départ (« Commencer au
niveau »), ou la force de l'ordinateur. Pythagore passe au mécanisme commun : six
cases, la barre qui partage les questions, la borne qu'on tire. Un parcours
enregistré avec « Progressif » garde les six marches, un parcours « niveau 4 » garde
la 4 seule. La feuille imprimée suit : la 4 seule imprime des hypoténuses, la 5
seule des côtés de l'angle droit.

En le mesurant, un défaut que la conversion faisait naître : la bulle de la barre
montre une vraie question par marche, tirée au générateur — celui de la FEUILLE, qui
n'écrit que des calculs. Pour la marche 1, elle disait « Calcule NP. » alors que
l'élève y montre l'hypoténuse du doigt. Les marches 1, 2, 3 et 6 montrent donc la
consigne du jeu ; la 4 et la 5 gardent leur calcul, avec ses nombres.

`node tools/marchesPythagore.mjs` : avant, le panneau n'a aucune case (la sonde
attend dix secondes et s'arrête) ; après, 11 points verts — six cases, la 4 et la 6
seules cochées, la bulle juste sur chaque marche, et dans le jeu la première question
de la marche 4.

**Suite, même jour.** Rémy : « tu as regardé les exercices qui se présentaient
de la même façon que Pythagore ? » — Non, pas assez : le premier inventaire ne
retenait que les menus qui disent « marches » et « progressif ». Repris sur les
210 menus du catalogue (`tools/tmp/r145bis.mjs`), deux autres familles
empêchent le même « la 4 et la 6 » :

1. des ESCALIERS offerts en « Commencer à… » — on choisit par où l'on entre, et
   le jeu monte jusqu'au bout : Serpent, Programme de construction, Tableur,
   Skweek ;
2. des menus « tout, ou un seul » sur le CONTENU — tables (Plateau des nombres,
   Bubble Math), thèmes (les quatre jeux de vocabulaire, Point à point, PRISMA),
   familles (Puissances à relier, Solides à dénombrer, Problèmes, Chat perché /
   La ruée / Pluie de nombres).

Rémy, à la question « lesquels passer en cases » : les trois groupes.

**Fait, premier groupe (v1377) — les escaliers « Commencer à… ».** Serpent
(6 terrains), Tableur (9 leçons), Skweek (6 niveaux), Programme de construction
(13 figures, à cinq entrées seulement dans l'ancien menu) : la même liste à
cocher que Pythagore, SANS la barre de partage — ces jeux montent par leurs
réussites (terrain nettoyé, leçon réussie trois fois, sol repeint), pas par un
nombre de questions, et une barre « questions 1 à 6 » y mentirait. L'élève garde
le réglage dans son panneau, comme il avait le menu. Le jeu ne passe que par les
niveaux cochés, dans l'ordre : le Serpent saute du terrain 4 au 6, le Tableur
n'affiche que les onglets cochés (une leçon non cochée ne s'atteint plus d'un
clic), et « expert » ne se dit qu'au bout des neuf leçons. Un parcours enregistré
« Commencer au 4 » se relit « le 4 et la suite ».

`node tools/marchesEscaliers.mjs`, avant / après : 14 points rouges, puis les
mêmes 14 verts — avant, aucune case, et le Serpent coché 4 et 6 partait du
terrain 1 pour aller au 2 ; le Tableur montrait ses neuf onglets.

**Fait, deuxième groupe (v1378) — les jeux de classe et le vocabulaire.**

- UN DÉFAUT TROUVÉ EN CHEMIN, plus grave que la demande : les quatre jeux de
  classe (Plateau des nombres, Chat perché, La ruée, Pluie de nombres)
  déclaraient leurs réglages `key:`, que le panneau ne lit pas. Mesuré :
  « table de 7 » s'enregistrait `{ undefined: "t7" }`, le dernier menu touché
  écrasait les autres, et le jeu n'en recevait aucun — les dix réglages de ces
  quatre jeux étaient sans effet depuis le catalogue. Une épreuve gardait le
  défaut : elle lisait `.key`. Elle lit `id`, et une épreuve nouvelle refuse tout
  réglage du catalogue sans `id`.
- Le Plateau : les huit tables se cochent (la 7 et la 8, sans la 6) ; « les
  grands nombres » devient une case à part. Les jeux vifs : les six familles de
  consignes du noyau se cochent une à une, au lieu de quatre paquets.
- Les quatre jeux de vocabulaire : les thèmes se cochent (les angles ET la
  géométrie). « Tout coché » vaut exactement l'ancien « Tout le vocabulaire » —
  il a fallu ajouter « Le calcul littéral » aux listes qui ne l'offraient pas à
  part, sans quoi tout cocher aurait perdu ces mots sans le dire.

`node tools/casesJeuxDeClasse.mjs`, avant / après : avant, six réglages écrits
sous « undefined », un plateau coché 7 et 8 qui posait 4, 36 et 45, un chat
perché réglé sur les premiers qui criait « les carrés parfaits », et une grille
de mots cachés « angles + géométrie » qui ne posait AUCUN mot ; après, 10 points
verts.

**Fait, troisième groupe (v1379) — les derniers menus « tout, ou un seul ».**
Bubble Math (les tables : la 7 et la 8 ; rien de coché, l'élève choisit comme
avant), Point à point (les calculs : additions ET soustractions, chaque point
tire sa famille), PRISMA (les chapitres de la campagne et les thèmes du défi
infini, qui s'alternent), Puissances à relier (les cartes ; préfixes et mots ne
cohabitent toujours pas dans un jeu, cochés ensemble ils alternent), Solides à
dénombrer (ce qu'on compte), Problèmes (les niveaux).

UN ANCIEN RÉGLAGE POSE LES MÊMES QUESTIONS : un mot seul, ou une liste d'un seul,
ne tire rien au sort de plus — gardé par des empreintes relevées sur le code
d'avant, et non en comparant le code à lui-même (qui restait vert, mesuré).

`node tools/casesDernierGroupe.mjs`, avant / après : 11 rouges, puis les mêmes
11 verts — avant, aucune case ; Point à point « additions + soustractions »
écrivait 2 × 2 ; la campagne PRISMA « chapitres 3 et 5 » montrait les sept ;
Bubble Math « la 7 et la 8 » restait sur toutes les tables.

Il reste, volontairement, en menu : les plafonds de difficulté, la force de
l'ordinateur, les grilles de casse-tête, les circuits, histoires et dessins au
hasard, et les modes que l'élève choisit lui-même.

### 146. Dans chaque marche : QCM à 2, puis à 4, puis réponse libre — 9 décembre

> « On peut séparer une marche en qcm à 2 puis 4 puis réponse libre ? »

Mesuré dans le code avant de répondre : l'escalier de l'aide (2 propositions,
puis 4, puis le clavier) courait sur l'exercice ENTIER. L'escalier adaptatif
part du bas à la première question, monte avec les réussites, et ne se remet
jamais au bas quand la marche change (`itemSession.js`, `this.escalier`) ; la
frise posée à la main découpe l'exercice entier. Une marche nouvelle — une
notion nouvelle — commençait donc là où la précédente s'était arrêtée, souvent
au clavier.

Rémy, à la question « par défaut partout, ou une case à cocher ? » : par défaut
partout, avec une case pour garder l'ancien escalier.

**Fait (v1380).** Dans un exercice à marches, l'escalier de l'aide repart de deux
propositions au début de chaque marche, monte à quatre, puis au clavier — par
défaut partout ; la case « Recommencer à chaque marche » (dans « L'aide », seulement
pour les exercices à marches) rend l'ancien escalier. Deux bornes, écrites dans
`core/aide.js` :

- TROIS QUESTIONS AU MOINS : une marche de deux questions ne porte pas trois
  paliers, et six marches courtes seraient restées en vrai/faux du début à la fin.
  Sous ce seuil, l'escalier de l'exercice continue.
- L'ESCALIER SE RÈGLE SUR LA LONGUEUR DE LA MARCHE : quatre questions réussies font
  2, 4, 4, clavier ; douze montent comme avant.

Une frise dessinée par le professeur reste la loi de l'exercice entier — il a
décidé. En séance notée (sans adaptation), le calendrier recommence aussi à chaque
marche.

`node tools/escalierParMarche.mjs`, comme un élève, par sa porte, « Priorités : le
résultat » en deux marches de six questions, tout juste : avant, 2 2 2 3 3 ⌨ puis
⌨ ⌨ ⌨ ⌨ ⌨ ⌨ — la seconde marche au clavier d'entrée ; après, 2 2 3 3 ⌨ ⌨ puis de
nouveau 2 2 3 3 ⌨ ⌨ (le palier « 4 » montre 3 : l'exercice n'en donne pas plus).
Case décochée : l'ancien escalier, mesuré aussi.

### 147. « Je ne vois pas les marches à sélectionner » — 9 décembre

> Capture au téléphone : badge « v1380 », et les réglages de Pythagore montrent
> encore le menu « Niveau » (« Progressif — les 6 marches à la suite », « 1 —
> Montrer l'hypoténuse »…), que la v1376 avait remplacé par des cases.

Ces libellés n'existent plus dans le code. La page venait du réseau (neuve, donc
le badge aussi), les modules du cache de l'ANCIEN service worker : page d'une
version, code de l'autre, au premier chargement après chaque dépôt. Rechargée,
la page montre les cases (seconde capture de Rémy, 13 h 03).

**Fait (v1381).** Le service worker lit le numéro de la page qu'il sert ; s'il
n'est pas le sien, il se sait PÉRIMÉ et va au réseau pour tout (en revalidant)
le temps que son successeur s'installe, sans rien ranger dans son ancien cache.
Hors ligne, il reprend son cache, qui reste celui d'une seule version.
`node tools/sondeVersionMelee.mjs` — un vrai dépôt par le rituel, puis la page
rouverte : avant, 1re ouverture → badge neuf, catalogue D'AVANT ; après, catalogue
neuf. La tablette préparée (`sondeMiseAJour.mjs`) garde ses 915 fichiers et joue
hors ligne après la mise à jour. La correction vaut à partir du dépôt SUIVANT :
c'est l'ancien worker qui doit savoir se reconnaître.

### 148. Pythagore : QCM à 2, puis à 4, puis le clavier, dans les marches 3, 4 et 5 — 9 décembre

> « Comment mettre sur le début du qcm puis clavier ? »

Pythagore n'avait pas de QCM : chaque marche a son geste (montrer le côté,
ordonner la phrase, poser les noms dans l'égalité, taper le calcul au pavé x²,
tout rédiger), et le réglage « L'aide » n'y paraissait donc pas. Rémy, à la
question « où ? » : marches 3, 4 et 5 — l'égalité et chaque ligne du calcul,
d'abord parmi deux, puis parmi quatre, puis au pavé ; l'escalier repart à chaque
marche ; les marches 1, 2 et 6 ne changent pas.

**Fait (v1381).** Réglage « L'aide (marches 3, 4 et 5) » dans l'étape, réservé au
professeur : 2, puis 4, puis le pavé (par défaut) ; toujours 2 ; toujours 4 ;
directement au pavé. C'est l'escalier des autres exercices (`core/aide.js`) : il
monte avec les réussites du premier coup, repart à chaque marche de trois
questions ou plus, ne s'adapte pas en évaluation. Chaque ligne du calcul a ses
leurres rangés du plus instructif au moins — à deux propositions, c'est L'erreur
de la ligne : le petit deux perdu, le carré pris pour un double, l'addition à la
place de la soustraction, la racine oubliée —, et chacun dit à l'élève ce qu'il a
fait. L'égalité au dernier palier se tape sur un pavé aux trois lettres du
triangle, « ² », « = » et « + » ; les étiquettes à glisser ont disparu (le QCM à
deux demandait déjà la même chose).

`node tools/pythagoreQcm.mjs`, au téléphone, l'élève par sa porte, douze
questions : marche 3 → 2 4 4 ⌨, marche 4 → 2 4 4 ⌨, marche 5 → 2 2 4 4 (une
erreur à sa première question : pas de montée). Trouvé en mesurant, et corrigé :
une ligne juste rallumait les propositions de la suivante puis les éteignait (la
marche 4 restait bloquée) ; et un second « OK » pendant les félicitations
comptait la question deux fois — mesuré sur le code d'avant : 2 réussites pour
une question, après : 1.

### 149. Pythagore : le même bloc qu'ailleurs, pas un menu déroulant — 9 décembre

> « oui mais tu le mets en menu déroulant, on avait pas fait qqch où justement il
> y avait des étapes et on pouvait avec la barre choisir dans l'étape (on
> définit), le QCM 2/4/ et clavier ? ne code rien »

Il avait raison : la v1381 avait mis à Pythagore un menu à part au lieu du bloc
« Comment l'élève répond » (« L'exercice s'adapte » / « Je définis », la frise, la
bulle). Deux raisons, données sans avoir posé la question : la bulle tire sa
question du générateur de la FEUILLE (« Calcule BC »), et la frise couvre
l'exercice entier alors que seules les marches 3, 4 et 5 ont des QCM. Trois
façons de faire proposées ; Rémy : « le 1 » — le même bloc, sa frise réglée DANS
une marche et répétée à chacune, la bulle montrant les vrais écrans.

**Fait (v1382).** Le bloc commun (`PARAMS_AIDE`, sorti dans `core/aide.js` pour que
le catalogue le reprenne) ; dans « Je définis », la frise se dessine sur UNE marche
à QCM (« dans chaque marche à QCM (4 questions) ») et le jeu la pose sur chacune à
ses proportions (`zonesALaLongueur` : « 1, 2, 1 » sur quatre questions fait « 1, 1,
1 » sur trois) ; la bulle montre l'égalité à choisir ou une ligne du calcul
(`apercuAidePythagore`). Ailleurs, la frise court toujours sur l'exercice entier.
Un parcours réglé avec la v1381 (`qcm`) se relit.

`node tools/pythagoreQcm.mjs`, au téléphone : le titre, la bulle, la frise qui suit
les marches cochées (4 questions → 3 quand on recoche la 6, ses trois paliers
gardés) ; l'élève, frise « 1 à deux propositions, 3 au pavé » : 2 ⌨ ⌨ ⌨ dans
chacune des marches 3, 4 et 5. Trouvé en route : à la marche 5 au pavé, la ligne
donnée « AB² = BC² − AC² » s'ouvrait SANS champ, et il fallait toucher
« Vérifier » sur une ligne vide pour passer — mesuré sur le code d'avant (0 champ
sur la ligne ouverte), après : la ligne donnée se passe, le pavé écrit dans la
suivante.

Question laissée à Rémy : la frise par marche doit-elle valoir aussi dans les
autres exercices à marches ? (Aujourd'hui, non.)

### 150. Les marches et l'aide sur un même dessin : la grille fine — 10 décembre

> « je pense que le 3 c'est mieux. Attend avant de maquetter, comment pourrait-on
> bien lire sur un graphique les marches et l'adaptabilité. ET on est d'accord que
> pour le mode automatique, pour chaque marche, c'est progressif »

Le « 3 » répond à la question laissée à la remarque 149 : la frise de « Je
définis » se règle, dans tout exercice à marches, par un interrupteur « Dans chaque
marche / Sur tout l'exercice ». Pour l'adaptatif : oui, chaque marche de trois
questions ou plus repart de deux propositions (remarque 146). Deux maquettes en
image ; à la première : « il faut que les graphiques soient les uns en dessous des
autres, et les couleurs sont un peu trompeuses, on a un vert pour les étapes mais
aussi un vert pour QCM 2 » ; à la seconde (trois hauteurs, l'aperçu, l'intitulé au
survol, les pastilles dans la liste) : « je pense que 1, c'est bien ».

**Fait (v1383).** Une colonne par question : les marches en tête (couleurs CHAUDES,
plus aucune teinte de l'aide), trois rangées de douze pixels (2 · 4 · clavier).
En adaptatif, le plein dit ce qu'un élève qui réussit tout voit « au plus tôt »
(`deroulePremierCoup` : la séance rejouée) et le couloir hachuré, où peut rester un
élève qui se trompe ; toucher une colonne fait venir la bulle avec la vraie
question de ce rang. En « Je définis », les bornes se tirent dans la marche qu'on
règle, les autres la reprennent à leur longueur, pâlies ; « Sur tout l'exercice »
garde la forme de la frise. Les onglets remplacent les deux cartes ; la liste à
cocher porte une pastille à la couleur de chaque bande ; au poste, l'intitulé de
la question paraît au survol. Pythagore garde sa frise dans chaque marche à QCM,
sans interrupteur, et ses marches sans propositions sont grisées. Une étape
réglée avant garde sa frise sur tout l'exercice (le défaut du nouveau réglage
`frise`).

`node tools/grilleAide.mjs`, au téléphone puis au poste : Prio-Bot Calcul en douze
questions, au plus tôt « 2 2 3 3 ⌨ ⌨ » dans chaque marche (Prio-Bot ne fabrique
que trois propositions : la grille montre ce que l'élève verra) ; la flèche de la
bulle sur la colonne 9 à trois pixels près ; la frise « dans chaque marche », une
borne tirée d'une colonne, puis « sur tout l'exercice » et retour ; l'élève joue la
séance réglée ainsi et voit « 2 2 2 3 3 ⌨ » dans chacune des deux marches, jusqu'au
bilan ; Pythagore grisé hors des marches 3 à 5 ; l'intitulé au survol, sous la
colonne. Zéro erreur de page, zéro fenêtre native.

### 151. Les poignées des marches, sur la grille — 10 décembre

> « et on peut régler la longueur de la marche par des poignées ? », puis « oui
> mais ce sont les poignées des marches, on est bien d'accord, maquette-moi pour
> voir », et devant la maquette : « oui super, elles ne sont pas très belles et
> grosses mais c'est le principe »

La barre « Ce que l'élève travaillera » le faisait déjà, au-dessus ; la grille de
l'aide le fait maintenant sur le dessin où l'on voit l'aide changer. Même champ,
même calcul (`poserBorne` du noyau) : les deux poignées ne peuvent pas se
contredire.

**Fait (v1384).** Une poignée fine (six pixels, foncée, pour ne pas se confondre
avec les bornes BLANCHES de la frise) entre deux marches voisines ; une prise de
vingt-deux pixels pour le doigt ; le compte « 8 q. » au bout de chaque bande ; un
fil pointillé dans la grille pendant le geste ; les flèches du clavier. Sur la
grille, une marche garde au moins une question (la barre du dessus peut toujours
la vider et la montre en creux) ; huit marches cochées au plus, comme la barre.

`node tools/grilleAide.mjs`, partie 6, au téléphone : la poignée tirée de deux
colonnes donne 8 et 4, les comptes et la barre du dessus suivent, l'escalier se
redessine (la marche courte monte plus vite : 2 3 3 ⌨) ; tirée au bout, 11 et 1 ;
trois flèches vers la gauche, 8 et 4 ; la poignée de la BARRE ramène 6 et 6 et la
grille suit ; l'étape enregistre le partage.

### 152. « Je définis », avec un filet ; deux modèles de plus — 10 décembre

> « et il n'y a pas le mode où je définis mais l'exercice s'adapte si l'élève
> galère », puis, devant la première maquette (une case unique) : « il faudrait
> pouvoir cocher les cases non ? », « que conseilles-tu ? », et devant la
> seconde : « ok et dans le modèle ajoute un QCM 4, clavier et un clavier »

« Je définis » éteignait toute adaptation : un élève qui calait au clavier y
restait jusqu'au bout de la zone. La frise devient un PLAFOND : deux fautes de
suite (une bonne réponse au deuxième essai en est une), un cran plus bas parmi ce
que le professeur a coché sous la zone ; deux réussites du premier coup, un cran
vers la frise, jamais au-dessus ; à chaque marche, retour à la frise ; en
évaluation, pas de filet. Conseillé à Rémy, et retenu : le filet se coche ZONE
PAR ZONE, dans les commandes de la zone — une case de la grille fait 28 × 12
pixels au téléphone, trop petite pour un doigt.

**Fait (v1385).** Le filet s'écrit dans la zone (« 1:k/32 » : au clavier, peut
redescendre à 3 puis à 2) ; une frise d'avant, sans barre oblique, reste
stricte. Une frise neuve part avec les crans de l'escalier sous chaque zone,
rabattus sur ce que l'élève verra (Prio-Bot : 3 et 2 sous le clavier, 2 sous le
3). La grille hachure ce qui est coché ; en évaluation, la ligne est grisée et le
dit. Pythagore suit la même règle (une ligne trouvée au deuxième essai compte
comme une faute). Deux modèles : « QCM 4, puis clavier » et « Clavier » — cachés,
comme les autres modèles qui finissent au clavier, quand l'exercice ne se tape
pas.

`node tools/grilleAide.mjs`, partie 7, au téléphone : « Je définis » donne
« 2:2,3:3/2,1:k/32 », hachures 001112 dans chaque marche ; « 2 » décoché sous le
clavier : « 1:k/3 ». Un élève qui rate les questions 3 et 4, par sa porte : en
entraînement, il voit « 2 2 3 3 2 3 » puis la frise dans la marche 2 ; en
évaluation, la frise pour tout le monde. Jusqu'au bilan les deux fois.

### 153. La grille en évaluation, trois retouches, la forme vue — 10 décembre

> « Quel est ton avis ? », sur quatre idées maquettées, puis : « ok ça
> n'alourdit pas l'ergonomie ? »

Conseillé à Rémy, et retenu : faire tout de suite la première et la troisième
idée, commencer d'enregistrer la forme vue (la moitié de la quatrième), garder la
deuxième pour plus tard, avec une maquette des marches en creux. L'ergonomie ne
s'alourdit pas : la phrase sous les onglets est REMPLACÉE plutôt qu'un bandeau
ajouté, le vide sous la bulle disparaît, et l'enregistrement ne se voit pas.

**Fait (v1386).**
- En séance notée, « L'exercice s'adapte » ne s'adaptait déjà plus (le moteur
  passe un état nul) — mais la grille montrait encore le chemin « au plus tôt »
  et le couloir hachuré. Elle montre maintenant le calendrier fixe, sans
  hachures ni légende, et la phrase dit : « En séance notée, il ne s’adapte pas :
  le même déroulé pour toute la classe. » Pythagore aussi.
- La bulle dit « · ici la 7 » quand la question de la frise se répète dans
  chaque marche ; le vide sous la bulle est une réserve MESURÉE qui ne fait que
  grandir (sans quoi la grille sautait d'une question à l'autre) ; « pas de
  QCM » s'écrit sur les colonnes hachurées quand il y en a deux ou plus de
  suite.
- Chaque réponse enregistre la forme que l'élève avait sous les yeux (« 2 »,
  « 3 », « 4 » propositions, ou « k » pour le clavier). Rien ne se voit : c'est
  la donnée qu'il faudra pour montrer la grille dans le suivi.

`node tools/grilleAide.mjs`, partie 8, au téléphone : en évaluation, la grille
de Prio-Bot dit « 2 2 3 3 3 ⌨ 2 2 3 3 3 ⌨ », aucun couloir, la phrase remplacée ;
un élève en évaluation, par sa porte, voit exactement ce déroulé et va jusqu'au
bilan. Partie 7 : les douze formes du journal sont celles que l'élève a vues.
Partie 5, au bureau : douze pixels entre la bulle et la grille.

### 154. Pythagore à liquide, en marche — 10 décembre

> « tu peux l'améliorer et l'intégrer en marche pour Pythagore où on doit
> remplir les deux petits carrés » (avec sa page « pythagore-liquide-v6_1 »)

La démonstration qu'on fait en classe avec une maquette et de l'eau : le carré
de l'hypoténuse, plein, retourné, remplit exactement les deux autres. La page de
Rémy la simulait (2 500 gouttes, cinq zones convexes) ; l'élève, ici, la fait.

**Fait (v1387).** Une marche « 0. Remplir les deux petits carrés », AVANT
« Montrer l'hypoténuse » — on voit, puis on nomme. Elle est FACULTATIVE :
décochée tant qu'on ne la coche pas, pour que les séances déjà prêtes (un
parcours sans réglage, « progressif », « la 4 et la 6 ») ne changent ni de
partage, ni de frise, ni de durée. Le mécanisme est commun (`facultative`,
core/progression.js) : il servira à la prochaine marche ajoutée après coup.

Ce qui change par rapport à la page :
- la figure suit le doigt (dans la page, elle tournait à rebours : 45° du
  doigt dans le sens inverse des aiguilles, son curseur lisait 315°) ; au
  clavier, les flèches ; lâchée à l'envers, elle se pose sur sa pente
  d'écoulement, une fois ;
- chaque carré porte sa grille d'unités (3 × 3, 4 × 4, 5 × 5) et son compteur
  « 6 sur 9 » ; les carrés s'appellent par leur côté, avec les lettres de la
  question ; la réussite dit « 25 = 16 + 9, donc BC² = AB² + AC² » et nomme
  l'hypoténuse ;
- l'eau coule en 9 s au lieu de 28 (goulots plus larges, pesanteur plus forte),
  et elle ne se TASSE plus : un petit carré plein ferme sa bouche, le surplus
  attend dans le goulot. Sans cela, le carré servi le premier avalait jusqu'à
  1 727 gouttes pour 1 600, et l'autre restait aux trois quarts, le grand vide ;
- un indice quand l'eau ne bouge plus depuis 4 s, tiré de ce qu'elle fait :
  « Le carré de [QR] est plein : penche la figure du côté du carré de [PQ] » ;
- les couleurs du thème, clair ou sombre ; plus de ligne de contrôle
  (« gouttes : … — fuite ! ») ; la boucle s'arrête quand la question s'en va.

Au passage, un défaut de la v1386 vu sur la photo du panneau : « pas de QCM »
écrit sur deux colonnes se lisait « ıs de QC » au téléphone. Il ne s'écrit plus
que sur un quart de la grille au moins.

`node tools/bancLiquide.mjs`, sans écran : seize gestes d'élève, dix remplissent
seuls, six en suivant l'indice. `node tools/pythagoreLiquide.mjs`, au
téléphone : la marche décochée puis cochée ; le geste suit le doigt ; lâchée à
190°, posée à 171° ; remplie 10,8 s après le geste ; mal penchée, l'indice vient
au bout de 10 s, et en le suivant elle se remplit en 5 s ; l'élève par sa porte,
deux questions au doigt, jusqu'au bilan, deux réussites au journal ; processeur
ralenti quatre fois : 21 images par seconde, remplie en suivant l'indice.

### 155. « c'est bizarre non ? » — l'eau d'un carré plein — 10 décembre

> « c'est bizarre non ? », sur une photo de la marche de l'eau réussie

Oui : le carré de [DE] disait « 16 sur 16 ✓ » et son coin du haut restait vide ;
au-dessus de [EF], des gouttes attendaient dans le goulot, comme posées sur du
vide. Les gouttes sont des disques un peu plus petits que la place qu'ils
représentent (réglage de la v1387, pour que le grand carré ne déborde pas au
repos), et un petit carré ferme sa bouche à sa part de gouttes : 1 600 gouttes
ne couvrent que 96 % du carré de 4.

**Fait (v1388).** La toile dessine l'eau que le compte dit — son volume, mis à
niveau par la pesanteur, une surface plate dans chaque carré —, et les gouttes
par-dessus, qui montrent qu'elle coule. Le niveau atteint le bord au seuil même
où le compteur dit « plein » ; la grille d'unités passe par-dessus l'eau, et
l'on compte les carreaux d'eau comme ceux qui restent.

Mesuré au téléphone, la question réussie, dans chaque petit carré rentré de
4 px : avant, 1,5 à 4,7 % de la surface vide ; après, 0,0 % (trois essais de
chaque côté, `tools/avantApres.mjs`).

### 156. Le pari de l'eau, et l'équilibriste — 10 décembre

> « qu'est ce qu'on pourrait faire d'un peu fun avec cet exercice, là c'est cool
> mais un peu con con », puis, devant la maquette : « ok pour 1 et 5 et je
> pensais aussi un peu à un numéro d'équilibrisme où il faut essayer de
> compenser une rotation continue », et « oui pour tous. 4 une marche à part »

L'élève retournait la figure et regardait : rien à prévoir, rien à décider, la
réponse toujours la même.

**Fait (v1389).**
- Une marche à part, « 0 bis. Parier, puis verser », décochée d'office comme la
  marche 0. Le triangle n'est droit qu'une fois sur deux (tiré par paires :
  jamais trois questions droites de suite) ; sinon l'angle en A vaut 60°,
  70,5°, 109,5° ou 120°, choisis pour que le grand carré compte 13, 17, 33 ou
  37 carreaux. L'élève parie AVANT de verser — « pile », « il en manquera »,
  « il en restera » — puis retourne la figure pour vérifier. Le pari est la
  réponse notée ; perdu, il est définitif (l'eau a répondu), et la note dit
  pourquoi : « il reste 8 carreaux dans le grand : il en contenait 33, et les
  deux petits n'en prennent que 16 + 9 = 25. L'angle en J est obtus. Il n'y a
  qu'avec l'angle droit que ça tombe juste. »
- L'angle en A se voit toujours : le petit carré s'il est droit, un arc sinon.
  Sa mesure s'écrit dans le coin libre entre les deux petits carrés —
  réglage « Pari : écrire la mesure de l'angle », coché d'office.
- L'équilibriste : réglage « la figure tangue toute seule » — calme, houle,
  tempête, éteint d'office (c'est de l'adresse, pas des maths). La figure dérive
  dès le premier geste ; une jauge montre la bonne pente en vert.
- Les trois compteurs font toujours le total : le grand affiche ce que les
  petits n'ont pas pris. Compté à part, il disait « 7 sur 33 » sous une note
  « il reste 8 ».
- Le noyau calcule la figure pour tout angle en A (zones convexes vérifiées),
  toujours avec 2 500 gouttes : la dépense ne change pas d'un triangle à
  l'autre.

Sans écran : les quatre triangles du pari finissent seuls en 5 à 8 s, quel que
soit le geste (cinq gestes chacun), et l'eau qui reste ou qui manque est celle
du compte (8 pour 33 − 25, 12 pour 37 − 25 ; 4 + 9 = 13). Le triangle droit :
toujours 10 gestes sur 16 seuls, 6 avec l'indice (`tools/bancLiquide.mjs`).
Au téléphone (`tools/pythagoreLiquide.mjs`) : huit cases, l'eau et le pari
décochés ; les réglages ne paraissent qu'avec leur marche ; par sa porte, un
pari gagné (60°, « il en manquera ») puis un perdu (90°, « il en restera »),
jusqu'au bilan, et le carnet garde « juste · faux (définitif) » ; en tempête,
la figure lâchée à 171° part à 219°, 230°, 249° sans qu'on la touche.

La balance (l'eau du grand d'un côté, celle des petits de l'autre) : Rémy,
après la livraison, « non je n'en veux pas ». Elle n'est pas faite.

### 157. Un modèle qui règle toutes les marches, et un aperçu qui ne suit pas — 10 décembre

> « Quand je clique sur appliquer un modèle (au clavier), il met TOUTES les
> étapes au clavier et après je ne peux plus cliquer sur les autres marches »,
> puis : « ah oui et dans l'aperçu de l'exercice (quand on est dans les
> paramètres), l'aperçu ne correspond pas aux marches ni aux étapes »

Mesuré au téléphone, Pythagore, marches 1 à 4, seize questions, « Je
définis » : la frise était UNE frise, réglée dans la marche la plus longue et
reprise par chacune (remarque 149). « Clavier » mettait donc la 3 et la 4 au
pavé ; toucher la 4 ne faisait que choisir une zone de la 3, et avec une seule
zone rien ne bougeait. Dans l'onglet « Aperçu », le pied disait « Question 9
sur 16 · 3. Écrire l'égalité » et le jeu posait « Clique le côté qui est
l'hypoténuse » : Pythagore ne recevait ni le rang ni le nombre de questions, et
repartait toujours de sa première question.

**Fait (v1390).**
- Chaque marche a sa frise. Toucher une autre marche (sa bande en tête de la
  grille, ou l'une de ses colonnes) la choisit ; le titre la nomme (« dans la
  marche « 4. Calculer l'hypoténuse » »), la bulle dit « de cette marche », et
  une ligne sous la grille le dit : « Chaque marche a sa frise : touche une
  autre marche pour la régler. » Le modèle, les bornes, la forme d'une zone,
  le filet ne touchent que la marche choisie. Une marche qu'on n'a pas touchée
  garde la frise de départ : une étape enregistrée avant joue comme avant.
  Revenir à « s'adapte », ou basculer « sur tout l'exercice », efface les
  frises de marche.
- Ailleurs aussi : dans un exercice réglé « dans chaque marche », chacune peut
  avoir la sienne.
- L'aperçu des réglages entre dans la marche qu'il annonce, avec le bon
  nombre de questions : « 3. Écrire l'égalité » montre l'égalité à choisir,
  « 4. Calculer l'hypoténuse » le calcul. « Question suivante » saute d'une
  marche à la suivante, comme avant.

Mesuré (`tools/pythagoreQcm.mjs`, au téléphone) : « Clavier » dans la 3 la
met au pavé et laisse la 4 et la 5 à « 2, 4, clavier » ; toucher la bande de
la 5 la choisit ; « QCM 4 » ne touche qu'elle ; toucher une colonne de la 3 la
reprend sans rien changer. Par la porte de l'élève, la 4 retouchée en QCM 4 :
« 4 4 4 4 », la 3 et la 5 « 2 ⌨ ⌨ ⌨ ». Dans l'onglet Aperçu : marche 1, 2, 3,
4 — la consigne de chacune, et deux propositions à l'égalité.

À dire : un modèle pour TOUTES les marches d'un coup n'existe plus ; il faut
l'appliquer à chacune (deux ou trois touches). Si c'est trop, un bouton
« à toutes les marches » dans le menu des modèles est simple à ajouter.

### 158. L'aperçu des réglages : on voit où on en est — 10 décembre

> « en fait je trouverais cela bien que dans l'aperçu, on voie où on en est et
> que ça montre le bon aperçu avec la bonne question et où on en est,
> maquettes », puis, devant trois maquettes : « Maquette A sans hésitation »,
> et : « c'est entre autres ce qui sera à côté de réglages »

Mesuré avant (`tools/apercuEtape.mjs`, son cas : Pythagore, marches 1 à 4,
seize questions, « Je définis », la 4 au clavier) : aucune indication de place
sauf une ligne sous le bouton ; « Question suivante » sautait d'une marche
entière (1, 5, 9, 13) ; la forme montrée était celle d'un escalier neuf — deux
propositions à la question 9, et jamais le quatre ni le pavé de la marche 3 ;
au téléphone, les deux propositions de l'égalité ne se voyaient pas (0 sur 2),
coupées par la boîte qui défile du jeu.

**Fait (v1391), la maquette A.**
- En tête de l'onglet Aperçu, la grille de l'onglet Réglages en petit : les
  marches, une case par question de la couleur de sa forme (vert 2, bleu 4,
  violet clavier, hachuré : pas de QCM ; unie pour un exercice sans aide à
  régler), une flèche sur la question regardée. Toucher une case y va ;
  toucher une marche va à sa première question. Le même calcul que la grille
  des réglages (`grilleDeLApercu`) : les deux onglets ne peuvent pas se
  contredire.
- Dessous : « Question 10 sur 16 · 3. Écrire l'égalité », et la forme
  (« QCM 4 », « Clavier »).
- « ‹ » et « Question suivante › » avancent d'UNE question, et l'aperçu pose
  la forme que la grille annonce à ce rang-là — en « Je définis » celle de la
  frise, en « s'adapte » celle de l'élève qui réussit tout du premier coup.
  (L'ancien saut d'une marche par clic, demandé pour un exercice de 45
  questions, passe au doigt : une marche se touche.)
- L'élève est vu en entier, au téléphone comme au poste : « Ce que voit
  l'élève », propositions comprises ; le cadre du téléphone passe de 260 à
  340 px.

Mesuré après, au téléphone et au poste : seize questions une à une, la flèche
suit (1/1 … 16/16), le jeu pose la marche annoncée (1 1 1 1 2 2 2 2 3 3 3 3
4 4 4 4), la forme est celle de la frise (`--------244kkkkk`), toutes les
propositions se voient (2/2, 4/4, 4/4) ; toucher la colonne 13 montre la
marche 4 au pavé, « ‹ » revient à la 12, toucher la bande de la 3 va à la 9.
Ailleurs : Prio-Bot (marches et QCM), Des Lettres aux Chiffres (cases unies,
pas de forme), Bomber-Math (pas de grille, « Relancer »).

### 159. Le plus grand carré plein au départ, et des ouvertures plus fines — 10 décembre

> « un truc important c'est toujours le plus grand carré qui doit être plein
> en premier ! et aussi fais des ouvertures un tout petit peu plus petites »

Au pari à 60°, le carré de BC ne comptait que 13 carreaux, moins que celui de
AC (16) : l'eau partait d'un carré moyen.

**Fait (v1391).**
- Les angles aigus du pari sont 70,5° et 75,5° (17 et 19 carreaux, il en
  manquera 8 ou 6) ; les obtus restent 109,5° et 120° (33 et 37). Le carré
  plein au départ est le plus grand dans les cinq triangles — une épreuve y
  veille.
- Les goulots passent d'une demi-largeur de 4,5 à 4.
- Le grand carré vide, les deux petits comptes font le sien : arrondis chacun
  de son côté, ils perdaient un carreau (« 6 » et « 12 » sous 19, au banc).

Mesuré sans écran : triangle droit, toujours 10 gestes seuls et 6 avec
l'indice sur 16, les mêmes ; seul, rempli en 9,8 à 10,4 s (8,6 à 9,7 s avant),
avec l'indice en 13,9 à 15,6 s (12,7 à 15,3 s). Pari (`tools/bancPari.mjs`) :
les quatre triangles finissent seuls, cinq gestes sur cinq, en 6,9 à 9,1 s
(5 à 8 s avant) ; 17 et 19 se retrouvent dans les petits, 8 et 12 restent dans
le grand. Au téléphone (`tools/pythagoreLiquide.mjs`) : tout vert, pari compris.

### 160. Assez de questions pour toutes les marches, et les fractions par opération — 10 décembre

> « tous les exercices n'ont pas les étapes. Par exemple, si je prends fraction
> pas à pas, je n'ai pas les marches […] et aussi s'il y a des marches quand on
> commence les réglages, il faut avoir suffisamment de questions pour avoir
> toutes les marches », puis : « 1. C'est juste que là tu mets toutes les
> opérations ! […] 3. Au moins 4 questions par marche », et : « pour le 1, il
> faut séparer les opérations »

Mesuré : huit barreaux sur trois questions en laissaient cinq sans aucune
question — ils disparaissaient du dessin. Le point 2 (deux marches sur six) ne
se reproduisait pas, et Rémy l'a confirmé : « ça fonctionne ».

**Fait (v1392).**
- Au moins 4 questions par marche cochée : à l'ouverture des réglages, et
  chaque fois qu'on coche une marche, le nombre de questions monte s'il le
  faut (8 barreaux → 32, les six marches de Pythagore → 24), sans dépasser le
  plafond du réglage. Il ne descend jamais tout seul ; « Tout décocher » ne
  relève rien ; un nombre baissé à la main reste baissé. Les exercices sans
  marches ne bougent pas.
- Fractions : les huit barreaux en trois groupes — additionner et soustraire
  (1 à 3), multiplier (4 à 6), diviser (7 et 8) —, les expressions du devoir à
  part. Une étape enregistrée avec l'ancien « revision » coche toujours les
  huit (`ancien.alias`).
- Trouvé en mesurant : le nombre de questions tapé, le premier clic sur « Je
  définis » se perdait — le champ, en perdant le focus sous ce clic, faisait
  redessiner le bloc à l'identique, et le bouton était remplacé sous le doigt.
  Un redessin qui ne change rien ne remplace plus rien.

Restent en menu déroulant 62 réglages de difficulté ou de taille (jeux,
énigmes) : un seul choix, pas une progression. Cinq pourraient passer en
cases si Rémy le veut : les figures de « Coder une figure », le programme de
l'automate, le vocabulaire du pendu, les facteurs des diviseurs, le segment
de la chute.

### 161. Cinq menus devenus des cases — 10 décembre

> « donc à priori à présent il n'y a plus de liste déroulante pour les
> exercices à marche », puis, aux cinq menus proposés : « Tous »

**Fait (v1393).** Cinq réglages passent du menu déroulant aux cases à cocher :
les figures de « Coder une figure » (carré, rectangle, losange,
parallélogramme), les programmes de l'automate, le vocabulaire du pendu, les
facteurs en jeu des diviseurs, les segments de la chute des décimaux.
- Une seule lecture pour les cinq (`js/core/casesCochees.js`) : elle accepte
  une liste comme l'ancienne valeur unique, traduit les anciens mots
  (« toutes », « droites »), et sans aucune case cochée revient au réglage par
  défaut. Une étape enregistrée avant reste donc la même.
- Plusieurs cases : on tire au sort parmi elles, question après question. Une
  seule case : aucun tirage — un tirage de plus changerait les parties déjà
  semées, et l'élève qui reprend verrait d'autres questions.

Mesuré dans le navigateur : les cinq réglages montrent des cases et plus aucun
menu (codage 4 cochées, automate 8 dont « moyen », pendu 6 thèmes tous cochés,
diviseurs 3 dont « facile », chute 4 dont « 1 ») ; chaque jeu lancé avec deux
cases cochées dessine sa partie, sans erreur de page ni fenêtre native.
Épreuves `tests/casesCochees.test.mjs`, vues tomber en remettant l'ancienne
lecture du codage (deux familles cochées n'en donnaient plus qu'une) et en
coupant le tirage des diviseurs.

### 162. La grille du direct : tous les élèves, toutes les étapes — 11 décembre

> « pour le direct avoir la possibilité d'un tableau où je vois tous les élèves
> les uns en dessous des autres et leurs progressions d'exercices et je
> débloque facilement ou j'envoie à un exercice »
> « et du coup sur ce direct, avoir l'élève qui clignote si ça fait trop
> longtemps qu'il est sur l'exercice »

Aux quatre questions posées sur la maquette : on y va « tout de suite », on peut
envoyer « en arrière » (on garde le meilleur score), une étape sautée ainsi ne
compte pour rien, la grille reste chez le professeur. Pour le clignotement :
« oui bonne idée pour le seuil relatif ».

**Fait (v1394).**
- Le direct a une troisième forme, « ⊞ en grille » : une ligne par élève, une
  colonne par étape de la séance (imposée, ou celle que fait la majorité), et en
  bas combien ont fini chaque étape. Chaque case dit justes sur essais, et le
  temps passé sur l'étape en cours. Ceux qui travaillent autre chose sont à part.
- Un clic sur une case déplie, sous la ligne : sa question chez moi, coup de
  pouce, lui débloquer cette étape, l'envoyer ici. Un clic sur l'en-tête d'une
  colonne : y envoyer les élèves cochés, ou la débloquer pour toute la classe.
- Il clignote (sa case et son prénom) quand il est sur une étape depuis deux fois
  la médiane de ceux qui l'ont finie — jamais avant 5 min, 8 min tant que
  personne ne l'a finie ; seulement s'il est là et que la classe n'est pas en
  pause. Un clic dit « je l'ai vu » et l'arrête.
- « Envoyer à l'étape » : l'élève y passe tout de suite, prévenu (« Ton
  professeur t'envoie à l'étape 3 »). L'étape quittée n'est pas refermée ; une
  étape refaite garde sa meilleure case.
- Le serveur rend maintenant une case par étape du plan (`cases`, miroir JS/PHP
  éprouvé), rangée par identifiant d'étape.

Mesuré dans le navigateur (`tools/sondeGrilleDuDirect.mjs`, professeur et élève
par sa porte) : la grille, le clignotement, le clic qui l'arrête, l'envoi reçu
par Tom avec sa question changée, la grille qui le montre ensuite sur l'étape 3,
390 px sans défilement de page. Trouvé en route : le serveur refusait tout envoi
(une garde lisait une variable pas encore calculée) — l'épreuve de l'API le garde
désormais ; et le compte désignait comme « en cours » une étape déjà close après
un envoi en avant.

### 163. La durée d'une étape, mesurée sur la classe — 11 décembre

> « ça pourrait être une bonne source d'information sur le temps d'un exercice
> le temps passé par les élèves au prorata des questions. On pourrait
> enregistrer cela »

Constat : « Préparer » estime déjà une étape sur la médiane du temps par
question, mais celle du journal de l'appareil du professeur. Le serveur a le
temps de chaque réponse des élèves : il ne le rendait pas, exercice par
exercice.

**Fait (v1396).** Une route `/teacher/durees` rend, exercice par exercice, la
médiane du temps d'une réponse chez les élèves du professeur (les six mille
réponses les plus récentes ; plus de cinq minutes ne compte pas ; six mesures au
moins). « Préparer » la préfère au journal de l'appareil, et l'infobulle le dit :
« Mesuré sur 8 réponses de vos élèves ». Éprouvé par l'API (médiane de 5 s sur
sept réponses, la réponse de dix minutes écartée) et dans le navigateur : Tom
répond à huit additions, « Additions Mystères » passe de « ≈ » estimé à « 1 min »
mesuré ; un exercice sans réponses garde son estimation.

### 164. Le Chat Géomètre se figeait quand on sortait un bloc d'une boucle — 11 décembre

> « le chat géomètre fait planter parfois. En cause, un élève met des blocs dans
> une boucle, le jette ça plante. Ça a planté que lors des boucles »

Reproduit avant de corriger (`tools/sondeChatBoucle.mjs`) : une boucle, deux
« avancer » dedans, on sort le second pour le poser sous la boucle — la page ne
répond plus. Et jeter le premier bloc de la boucle emportait tout le programme.

Cause : un bloc rangé dans une boucle est dessiné DANS la boucle, et l'appui
remontait jusqu'à elle : deux glissements partaient à la fois. Lâchés ailleurs
que sur la palette, les deux prenaient la même accroche, et la boucle se
retrouvait sous sa propre pièce — une pile qui se contient, que la mise en forme
parcourait sans fin.

**Fait (v1394).** L'appui ne prend plus que la pièce touchée, et une accroche qui
mettrait une pile sous elle-même est refusée (la pile se pose libre). Mesuré
avant / après (`tools/avantApres.mjs`) : « FIGÉE, NE RÉPOND PLUS » devient
« geste ok, page répond, la boucle reste quand on jette son bloc ».

### 165. L'élève qui clique au hasard — 11 décembre

> « j'ai des élèves qui font n'importe quoi, ils cliquent au hasard, comment on
> pourrait gérer cela ? », puis, aux trois pistes proposées : « 1. oui 2. Pause
> de lecture et après on remet en normal et on refait si besoin 3. Très bien »

Et pour les cartes de figures : « ok pour le nombre de cartes » — on reste à 18.

**Fait (v1395).**
- Repérer : trois réponses fausses d'affilée, chacune en moins de deux secondes
  (`js/core/clicsAuHasard.js`). Une bonne réponse du premier coup remet le compte
  à zéro ; une bonne réponse par élimination, non — MESURÉ dans le navigateur :
  le QCM retire la proposition fausse, la seule restante se touche forcément, et
  la première règle ne repérait jamais personne.
- La pause de lecture : cinq secondes où ni le doigt ni le clavier ne répondent ;
  la question reste lisible, la phrase « Prends le temps de lire la question » et
  son compte à rebours sont en haut. Elle passe AUSSI devant la carte de
  correction : sur la photo, son « J'ai compris » restait cliquable — fermer la
  correction sans la lire, c'est le geste même. Puis tout redevient normal, et
  trois nouvelles réponses éclair en redemandent une.
- Pas dans une étape chronométrée ni dans un jeu autonome : répondre vite y est
  la consigne.
- Le professeur : « clique au hasard » à côté du prénom (en lignes et en grille,
  dix minutes après la dernière pause, l'infobulle dit combien), et une phrase
  dans la bande d'alertes. La pause passe par le journal (`pause_lecture`),
  comptée par l'avancement des deux côtés, miroir éprouvé.

Mesuré par la porte de l'élève (`tools/sondeClicsAuHasard.mjs`) : la pause
paraît, le voile est devant la question et devant « J'ai compris », elle se lève
à cinq secondes, et le direct du professeur dit « Bernard Tom clique au hasard ».

### 166. Les cartes de figures — 11 décembre

> « Pour les cartes à collection oui, il faut que ce soit hyper beau et du coup
> chaque élève a une collection. Et on peut donner la carte à un ami de la classe
> et ça fonctionne par famille, solide, quadrilatères, triangles. »

Puis, aux maquettes : « holographique » ; « ok pour le nombre de cartes » (18) ;
et pour la façon de les gagner, une seule réponse : « Finir une séance ».

**Fait (v1397).**
- Dix-huit cartes en trois familles : 5 triangles, 6 quadrilatères, 7 solides
  (`js/core/cartesFigures.js`). Chaque carte porte son dessin codé (côtés égaux,
  angles droits, axes) et ses propriétés ; les volumes passent par les fractions
  en colonnes. Six sont rares (équilatéral, isocèle rectangle, losange,
  cerf-volant, cône, boule).
- Une carte à la fin de chaque séance finie — pas abandonnée, pas un essai du
  professeur. C'est le SERVEUR qui la tire (`api/lib/cartes.php`) : une carte par
  séance (index unique), celles qui manquent trois fois plus probables, les
  rares trois fois moins. L'élève ne peut pas s'en fabriquer une.
- « Nouvelle carte ! » : elle sort de sa pochette, holographique, le reflet suit
  le doigt ou la souris (arrêté si l'élève a demandé moins d'animations). Elle
  ATTEND SON TOUR : la sonde a vu la fenêtre des badges rester ouverte dessous,
  et son voile empêchait ensuite d'atteindre le profil.
- L'album : un onglet « Album » du profil, famille par famille, « 1 sur 18 »,
  les cases à gagner en gris. Un doublon rend la carte BRILLANTE ; une famille
  complète allume sa carte dorée.
- Donner : seulement un doublon, seulement à un camarade de la classe à qui
  elle manque. On garde sa carte, l'ami trouve « cadeau de … » dans son album,
  et le donneur reçoit le tampon « Généreux ».

Mesuré par la porte de l'élève (`tools/sondeCartesFigures.mjs`) : Tom finit une
séance, referme ses badges, sa carte s'ouvre (jamais en même temps), l'album
dit « 1 sur 18 » ; un doublon brille et propose le don ; Emma, au téléphone
(390 px), trouve la carte « cadeau de » Tom dans son album, sans défilement de
côté. Les photos ont montré deux défauts, corrigés : la pyramide s'appelait
« carrée » sous sa case, et l'onglet Album portait un compteur vide.

### 167. L'arbre de duels, et le tournoi dans la visite — 12 décembre

> « est ce que pour les duels, on peut faire un arbre de duels, j'aimerai une
> maquette », puis « est ce humiliant ? », « J'aimerai que tout le monde joue
> tout le temps », « C'est brillant l'arbre et de faire affronter par niveau
> selon le niveau d'avant », « On peut choisir le mode et chaque mode doit être
> expliqué par image ».

> « Dans le mode démo on a pas mis les tournois […] c'est pour faire visiter
> atout math » — et, entre photos et écrans : « Vrais écrans simulés ».

**Fait (v1398).**
- Un troisième mode dans « Comment on compte » : **🌳 Duels en arbre**, à côté
  du classement, des paliers, des équipes et des « ⚔️ Duels à la suisse », qui
  restent. Au tour 1, les niveaux proches (la place moyenne de chacun dans les
  trente derniers défis de la classe) ; ensuite chaque branche se partage en
  deux, et l'on affronte quelqu'un qui a eu le même parcours. Une branche
  impaire envoie son dernier jouer dans la suivante : **tout le monde joue à
  chaque tour**, sauf un exempt quand la classe est impaire (jamais deux fois
  le même). Pas de nul dans l'arbre : à égalité parfaite, le tirage du tournoi.
  Les places finales se lisent sur le parcours (`api/lib/duel.php`).
- **Chaque mode expliqué par un dessin** : sous la barre du défi, une vignette
  suit le déroulant (podium, record battu, trois médailles, cible, deux
  équipes, pastilles rangées par victoires, arbre qui se partage).
- **Pas humiliant** : au mur, l'arbre remplace les briques, avec des étoiles
  et des nombres d'élèves, **aucun prénom**. Sur sa tablette, l'élève voit son
  adversaire et « Ton chemin » — une pastille par tour, verte s'il a gagné,
  neutre s'il a perdu, jamais de rouge.
- **La visite a une étape de plus, « Un tournoi en classe »** : seize élèves
  fictifs jouent tout seuls avec la règle du serveur, un tour toutes les quatre
  secondes ; le tableau et la tablette d'Inès sont dessinés par le même code
  que dans la classe, et les sept façons de compter s'affichent dessous.

Mesuré par les portes : `tools/sondeArbreDuel.mjs` (le professeur choisit le
mode dans la vraie barre, quatre élèves, deux tours : tout le monde joue, le
chemin se remplit, le mur montre l'arbre sans prénom, quatre places) et
`tools/sondeTournoiVisite.mjs` (au poste et à 390 px). Les photos ont montré
trois défauts, corrigés : le mur vide restait affiché au-dessus de l'arbre
(`[hidden]` battu par la classe) ; entre deux tours, le mur disait « Fini » et
proposait « Relancer un défi », qui aurait écrasé le tournoi ; à 390 px la
dernière colonne de l'arbre était rognée. Et la sonde de la visite a trouvé un
défaut plus ancien : la carte « 2 récompenses débloquées ! » s'ouvrait
par-dessus la bande de la visite et bloquait « Suite » — plus de récompenses
pendant la visite.

### 168. Les jeux dans la visite — 12 décembre

> « Et puis il y a des jeux hyper cools et visuels, il faut les intégrer aussi
> dans la visite d'AtoutMath »

**Fait (v1399).**
- Une étape de plus dans la visite, **« Des jeux »**, entre l'écran de l'élève
  et le tournoi : huit jeux, chacun avec sa photo prise EN TRAIN DE JOUER, son
  niveau, une phrase, et « Jouer » — le vrai jeu, en essai, rien d'enregistré.
  Star Multi 3D, MultiKart, PRISMA, Bomber-Math, Divi-Bulles, la Traversée
  Piégée, le Chat Géomètre, le Pousseur : choisis pour ce que chacun montre de
  différent (3D, course, arène, bulles, pont, blocs, entrepôt). La liste est
  dans `js/core/decouverte.js` (`JEUX_DE_LA_VISITE`) : à retoucher librement.
- Les photos sont prises par `tools/photosDesJeux.mjs`, sur le chemin du
  visiteur (l'essai, le bouton de départ, quelques secondes de jeu). Quand un
  jeu change : `node tools/photosDesJeux.mjs <identifiant>`. Une épreuve exige
  que chaque jeu de la visite ait la sienne.
- Pendant la partie, la page et la bande de la visite s'écartent (elles
  passaient au-dessus du jeu) et reviennent quand on le ferme.

Mesuré (`tools/sondeJeuxVisite.mjs`, au poste et à 390 px) : huit cartes,
huit photos chargées ; « Jouer » montre bien le jeu au centre ; la visite
revient à la fermeture ; rien ne déborde ; 0 erreur. `tools/visiteAuDoigt.mjs`
traverse les huit étapes. Vu sur les premières photos, et repris : PRISMA
restait sur son écran de titre puis sur sa carte des niveaux, et le Chat
Géomètre derrière son aide — l'outil choisissait un « Compris » caché.

### 169. L'Enquête refaite sur le livre de grilles — 13 décembre

> « Tu pourrais améliorer notre murdoku » (photos d'un livre de grilles), puis
> « Je ne veux rien de glauque », « commence plus petit avec moins de suspects
> et améliore les graphismes », et « fais-en d'autres aussi. Les zones ne sont
> pas forcément carrées ou rectangulaires, donne un peu un effet de volume ».

**Fait (v1400).**
- **Un indice par suspect, et il parle du décor** : « sur un banc », « devant
  une fenêtre », « à côté d'une plante », « dans la cuisine ». Plus de « au
  nord de » ni de « trois pas ». Chaque suspect a sa carte : visage, prénom,
  indice, et le dessin du meuble qu'il cite.
- **Les règles du livre** : une personne par rangée et par colonne ; l'objet
  occupe la seule case qui reste ; on ne se tient pas sur un meuble (arbre,
  table, étagère…) sauf un siège ou un tapis ; la personne seule dans la pièce
  de l'objet est coupable. Rien de glauque : un ballon, une gourde, un trophée.
- **Trois niveaux, trois scènes chacun** : 4 × 4 et trois suspects (la
  récréation, la salle de sciences, le CDI), 5 × 5 et quatre (la cantine, le
  club musique, le jardin), 6 × 6 et cinq (le pôle des arts, le gymnase, la
  kermesse). Les places sont tirées au sort : chaque scène donne des dizaines
  d'enquêtes différentes. Onze pièces ne sont pas des rectangles (L, T, C).
- **Le volume** : un seul dessin pour tout le plan — sols en matière (herbe,
  parquet, carrelage…), murs épais avec leur dessus clair, leur face et leur
  ombre, haies dehors, portes, fenêtres ; chaque meuble a sa face et son ombre,
  plus haute pour une armoire que pour un tapis. Les pions ont leur épaisseur.
- **Quand tout le monde est placé**, l'objet apparaît dans la case restante et
  sa pièce s'entoure d'orange ; reste à dire qui s'y trouvait.
- Outils inchangés (Notes, Croix, Placer, Effacer, Aide). L'aide donne la
  déduction suivante sans jamais donner de case.
- **La feuille** suit : meubles écrits dans leur cadre (grisé = on ne s'y
  tient pas), fenêtres en double trait, étoile sur la case de l'objet au
  corrigé.

Garanti : chaque enquête a une seule solution (vérifiée dans l'épreuve par une
énumération qui n'emploie pas le solveur) et se résout **sans deviner** ; aux
niveaux 2 et 3, il faut au moins une élimination par l'absurde. Mesuré au
doigt (390 px) et au poste, niveaux 1 et 3, par `tools/enqueteAuDoigt.mjs`, qui
résout l'enquête en lisant l'écran comme l'élève : 64 constats, 0 erreur.
Vu sur les premières photos, et repris : « La tirelire a disparu ! **Il**
est… » et « qui l'avait emport**é** » — les phrases ne s'accordent plus avec
l'objet ; et « la salle d'arts plastiques » écrasée dans une case.

### 170. L'Enquête imprimée en couleur, avec les vrais dessins — 13 décembre

> « Il faut aussi pouvoir imprimer couleur. Et fais des vrais dessins pour le
> pdf comme pour le visuel du jeu. »

**Fait (v1401).**
- **La feuille porte le dessin du jeu** : le même plan, sols, murs en volume,
  meubles, fenêtres, noms des pièces. Le navigateur le peint en image juste
  avant le téléchargement (`js/ui/fiches/planEnImage.js`) et le PDF la pose ;
  il n'y a pas un second dessin à tenir à jour.
- **La teinte suit le réglage déjà présent** dans « Papier et impression » :
  Couleur, Affiche, Niveaux de gris, ou Noir et blanc (éclairci pour la
  photocopieuse). L'aperçu montre la même chose.
- **Au corrigé**, chaque prénom sur un cartouche blanc (lisible sur un sol à
  motif), et une étoile sur la case de l'objet.
- **Un quadrillage léger** sur le plan, à l'écran comme sur la feuille : les
  sols à motif effaçaient les cases, et l'élève doit savoir où écrire.
- La consigne nomme ce sur quoi l'on peut se tenir (sièges, tapis, estrade,
  marelle), puisque la feuille ne grise plus rien.
- Les scènes tournent d'une enquête à l'autre sur une même feuille : regardé
  sur le premier PDF, trois des quatre enquêtes étaient la salle de sciences.

Mesuré : PDF en couleur et en noir et blanc regardés page par page (élève et
corrigé) ; `tools/ficheCasseTete.mjs` compte un dessin par enquête dans
l'aperçu et 8 images posées dans le PDF de quatre enquêtes ; l'écran du jeu
repasse `tools/enqueteAuDoigt.mjs` (64 constats).

### 171. L'arbre caché sous la haie, et l'herbe — 13 décembre

> « L'arbre est caché sous le buisson en haut. Améliore un peu les graphismes,
> en particulier l'herbe. »

**Fait (v1402).**
- **L'arbre** : sa couronne montait jusqu'au bord de la case, et dans un coin
  du plan la haie, dessinée par-dessus, la recouvrait. Il est redessiné :
  tronc visible, couronne arrondie et ombrée, grande ombre portée sur le sol,
  le tout dans sa case. Une épreuve garde maintenant qu'aucun meuble ne
  dépasse le haut de sa case (vue tomber avec l'ancienne couronne).
- **Le buisson** ne lui ressemble plus : bas, large, plus sombre, fleuri.
- **L'herbe** : au lieu d'un semis régulier de petits « ^ », un fond nuancé
  de taches claires et sombres, des touffes de brins courbes de plusieurs
  verts, quelques pâquerettes ; un motif assez grand pour ne pas se répéter à
  l'œil. **Les haies** ont un feuillage en deux rangs au lieu de pointillés.
- Les dessins de la feuille imprimée suivent d'eux-mêmes : c'est le même plan.

Regardé sur la récréation et le jardin en grand ; `tools/enqueteAuDoigt.mjs`
repasse (64 constats).

### 172. Bomber-Math et Divi-Bulles au doigt — 13 décembre

> « Pour Bomber-Math, quand on met une bombe et qu'on se déplace, ça bloque,
> et aussi ce serait bien que ça suive aussi le doigt. Pour le Pang, si le
> doigt est sur le personnage pour le déplacer et qu'on clique sur un nombre,
> ça tire. »

**Fait (v1403).**
- **Bomber-Math, le blocage** : la bombe posée sous le héros devenait solide
  quand il s'en était éloigné de 0,72 case — mais il la touchait encore
  jusqu'à 0,84. Entre les deux, chaque pas était refusé et il restait figé
  jusqu'à l'explosion (surtout sur un écran rapide, qui fait de petits pas).
  Elle devient maintenant solide quand il ne la touche plus du tout.
- **Bomber-Math suit le doigt** : un doigt posé sur l'arène tire le héros vers
  lui, couloir par couloir (il contourne un mur par l'autre axe), et
  s'arrête quand on lève le doigt. **Une tape sur le héros pose une bombe** :
  on peut jouer d'une seule main. La croix et le bouton BOMBE restent.
- **Divi-Bulles à deux doigts** : un doigt conduit le héros ; de l'autre, on
  touche ÷2, ÷3, ÷5 ou ÷7 et le harpon part aussitôt avec ce diviseur. Un
  second doigt posé sur le jeu tire aussi. Le moteur n'écoutait qu'un doigt :
  le second déplaçait le héros, et lever n'importe quel doigt terminait
  l'appui du premier. Sans doigt sur le jeu, ÷N choisit toujours sans tirer
  (remarque 143).

Mesuré par `tools/sondeDeuxDoigts.mjs`, avec de vrais touchers simultanés à
390 px, avant et après : avant, le héros restait figé à 0,73 case de sa
bombe, ne suivait pas le doigt, et ÷3 touché pendant qu'on conduisait ne
tirait rien ; après, tout passe. Les sondes existantes (Bomber-Math, gestes de
Divi-Bulles, Arcade) repassent.

### 173. Les jeux du direct, rangés en galerie — 14 décembre

> « La partie direct prof a maintenant plein de jeux collaboratifs, vifs, etc.
> On pourrait même regrouper un peu ? » — puis, devant deux maquettes : « B ».

**Fait (v1404).**
- **Un seul onglet « Jeux de classe »** à la place de cinq (Défi, Plateau,
  MultiKart, Star Multi, Jeux vifs) : la barre passe de onze à sept onglets.
- Il ouvre une **galerie de sept cartes**, chacune avec sa photo prise en
  train de jouer, une ligne et son genre (Classement, Équipes, Course, Jeu
  vif). Le chat perché, la ruée et la pluie ont chacun leur carte. Le défi,
  le plus employé, prend toute la largeur ; les six autres vont par deux.
- Une carte ouvre le **panneau habituel** du jeu, inchangé, avec « ← Tous les
  jeux » au-dessus. La carte d'un jeu vif ouvre le panneau avec ce jeu déjà
  choisi.
- **Ce qui tourne se lit sur l'onglet** (« · MultiKart en course », « · défi
  en cours ») et sur sa carte, en ambre. Un défi lancé ouvre toujours son
  panneau tout seul.
- Les photos se refont par `node tools/photosJeuxDeClasse.mjs` (par le
  direct et les démos ; le défi par l'étape « tournoi » de la visite).

Mesuré au poste et à 390 px : sept cartes, photos chargées, la carte ouvre son
panneau, le retour ramène la galerie, l'onglet se referme au second toucher,
0 erreur. Les sondes des jeux (karts, Star Multi, jeux vifs, plateau, défi)
passent désormais par l'onglet ; deux défauts qui existaient déjà avant ce
changement, mesurés des deux côtés, restent à regarder :
`plateauQuiJoue.mjs` (« le bouton du pilote ouvre vraiment le plateau ») et
`sondeDefiDansLaColonne.mjs` (un réglage introuvable dans un déroulant).

**Et une maquette** de six nouveaux décors pour l'Enquête (classe de mer,
musée, classe de neige, ferme pédagogique, marché de Noël, salle
informatique), dessinés par le vrai moteur et vérifiés solubles — en attente
du choix de Rémy, rien n'est encore dans le jeu.

### 174. Le pavé laisse sa place à la figure ; le sapin passe devant le mur — 14 décembre

> « J'ai parfois l'impression que le pavé prend beaucoup de place et laisse peu
> de place à l'énoncé et au dessin selon le device. Il y a parfois beaucoup de
> vide alors que la figure est petite. »
>
> « Il y a toujours le problème où la bordure cache le décor, par exemple le
> sapin : il faut que le sapin soit au-dessus, le mur est derrière. »

**Mesuré d'abord** (`node tools/placeDuPave.mjs`, nouveau : six écrans, six
exercices — part du pavé, taille rendue de la figure, plus grand vide). Rémy
avait raison partout :
- sur tout téléphone, **une règle bornait chaque figure à 9 % de l'écran**.
  Elle avait été écrite pour une seule droite graduée. Résultat : un rectangle
  d'aire dessiné en 235 × 76 px sur 390 × 844, au-dessus d'un pavé qui prenait
  56 % de l'écran ;
- la tablette debout gardait la figure à 360 px de large, avec un pavé à
  touches de 86 px. Le pavé débordait même de 18 px sous l'écran sur la droite
  graduée ;
- au poste, la colonne de la figure s'arrêtait à 560 px, avec 300 px vides de
  chaque côté.

**Fait (v1405).**
- **En portrait, la figure prend toute la place qui reste** au-dessus du pavé,
  à toute hauteur d'écran, et plus seulement sous 700 px. La règle des 9 % est
  retirée : le pavé tient par construction.
- **Les touches, en portrait :** 7,5 % de la hauteur au lieu de 9, avec un
  plafond de 76 px. Elles font 57 px sur un téléphone (le doigt en demande 44)
  et 72 px sur une tablette.
- **Tablette debout :** la figure prend la largeur, jusqu'à 640 px.
- **Poste ≥ 1200 px :** la colonne de la figure passe de 560 à 760 px.
- **L'axe au centième au poste :** ses touches cèdent 1 % de hauteur. Son pavé
  passait de 4 à 10 px sous le bord à 1280 × 800 et à 1440 × 900, et ce défaut
  existait **déjà avant** cette retouche (mesuré sur l'ancien code).

| Écran | Exercice | Avant | Après |
| --- | --- | --- | --- |
| 360 × 640 | aire | figure introuvable (< 60 px) | 309 × 137 |
| 390 × 844 | aire | pavé 56 %, figure 235 × 76 | pavé 45 %, figure 348 × 157 |
| 768 × 1024 | aire | pavé 57 %, figure 360 × 163 | pavé 45 %, figure 640 × 290 |
| 768 × 1024 | droite graduée | 360 × 91, pavé 18 px dehors | 640 × 162, pavé entier |
| 1280 × 800 | aire | 538 × 243 | 730 × 330 |

`leClavierTient.mjs` passe en entier (54 / 54, contre 2 points à revoir
avant) : le pavé est entier sur les six écrans, la touche fait au moins 44 px,
et deux traits de l'axe au centième restent écartés de 10,2 px au poste.
`paveSurTelephone.mjs` passe aussi : les 7 pavés tiennent.

**Et l'Enquête :** les meubles se dessinent maintenant **après** les murs et
les haies. Un sapin, un arbre ou une armoire posés contre un mur passent donc
devant lui. Une épreuve y veille, vue tomber sur l'ancien ordre. La maquette
des six nouveaux décors est redessinée de la même façon.

### 175. Les plans de l'Enquête, au propre ; et les deux sondes du direct — 14 décembre

> « Les dessins ne sont pas très clairs et un peu brouillons. » — les plans de
> l'Enquête et les six nouveaux décors. Puis, sur les deux sondes rouges du
> direct : « mais fais le 2 par contre ».

**Ce qui brouillait**, vu sur une planche des neuf scènes :
- **La grille.** Elle porte tout le jeu (une personne par rangée, une par
  colonne), mais en pointillé léger elle disparaissait sous les sols.
- **Les sols.** Damier, hachures, lames, carreaux et semis de points se
  battaient avec la grille.
- **Les murs.** Chaque mur avait trois traits presque parallèles : le dessus,
  la face décalée et l'ombre floue.
- **Les portes.** Leur seuil de bois brun se lisait comme un banc posé contre
  le mur.
- **Les meubles.** Un banc ou une table allaient d'un bord de case à l'autre,
  et leur longue ombre débordait sur la case voisine.
- **Les noms.** Un nom long était tassé à 58 % de sa largeur (« la salle de
  musique »), ou recouvrait un meuble (« la salle de spectacle » sur une
  plante).

**Fait (v1406).**
- **La grille** est en traits pleins, un peu plus marqués sur la feuille.
- **Les murs** ont un trait double net, comme sur un plan d'architecte, sans
  face ni ombre. Les haies sont simplifiées de la même façon.
- **Une porte** est une ouverture au milieu du mur.
- **Les sols** sont presque unis : une couleur franche par pièce. L'herbe garde
  trois touffes discrètes. La salle de spectacle passe au rose, pour ne plus
  avoir le même orange que la salle de musique, sa voisine.
- **Le voile sombre** le long des murs est retiré.
- **Les meubles** sont ramenés à 86 % de leur case, avec une ombre courte et
  pâle. Le volume reste.
- **Les noms longs** cherchent deux cases libres côte à côte. Sinon, ils
  passent sur deux lignes. Une épreuve le vérifie : aucun nom n'est tassé à
  moins de 80 % de sa largeur. Elle tombe sur l'ancien dessin (« la salle de
  musique » à 58 %).
- **La maquette des six décors** est redessinée avec le même moteur et
  republiée. Les six restent solubles (40 enquêtes sur 40, 37 pour le marché
  de Noël).

Mesuré : la feuille imprimée (`ficheCasseTete.mjs`) et le jeu au doigt
(`enqueteAuDoigt.mjs`, 64 constats) passent.

**Les deux sondes du direct** qui échouaient depuis la galerie (remarque 173)
accusaient un logiciel juste. Elles étaient périmées :
- `sondeDefiDansLaColonne` cherchait un exercice de 4e. Or la liste du défi est
  maintenant filtrée par le niveau de la classe, une 6e dans la classe d'essai.
  La sonde choisit d'abord « tous les niveaux ».
- `plateauQuiJoue` exigeait « plus de deux pions » dans la démo. Or la démo pose
  autant de pions que d'élèves connectés, deux dans la classe d'essai. La sonde
  règle maintenant 8 joueurs et exige 8 pions : elle vérifie que le champ est
  écouté.

Les deux passent en entier. La friction est notée au journal.

### 176. Les six nouveaux décors entrent dans l'Enquête — 14 décembre

> « tu peux y aller » — devant la maquette des six décors.

**Fait (v1407).**
- **Six scènes de plus, deux par niveau :**
  - niveau 1 : la classe de mer et la sortie au musée ;
  - niveau 2 : la classe de neige et la ferme pédagogique ;
  - niveau 3 : le marché de Noël et la salle informatique.

  Chaque niveau tire maintenant au sort parmi cinq scènes. Le réglage « La
  scène » du catalogue les nomme.
- **24 meubles neufs** avec leurs dessins, dont le sapin, le bonhomme de
  neige, le tracteur, l'ordinateur et le manège. Quatre sols neufs : sable,
  neige, paille, pavés. On peut se tenir sur une serviette, un transat, une
  luge ou une botte de foin.
- **Le marché de Noël échouait 3 fois sur 100**, et un échec laisse l'écran
  vide : le moteur abandonnait après 400 essais. Aucune retouche du mobilier ne
  faisait mieux (mesuré : 279 à 295 réussites sur 300). Le moteur a maintenant
  1200 essais : 300 sur 300, 63 ms en moyenne, 298 ms au pire. Une épreuve
  vérifie que chaque scène se fabrique, et elle tombe à 400 essais.
- **Les scènes d'une feuille tournent vraiment.** Défaut trouvé en regardant
  une feuille de neuf enquêtes, et qui existait déjà avant ce changement : la
  feuille donne à chaque enquête une graine neuve, donc la rotation de la
  remarque 170 ne tournait pas. On y voyait le musée trois fois de suite. Le
  générateur lit maintenant les scènes déjà tirées et prend une scène qui n'a
  pas encore servi. L'épreuve qui gardait cette rotation passait une seule
  graine à toutes les enquêtes : elle restait verte sur le défaut. Elle suit
  désormais le vrai chemin de la feuille et tombe sur l'ancien code
  (« cdi, sciences, musée, musée, cdi »).
- **La consigne de la feuille** lit dans le catalogue les meubles où l'on peut
  se tenir. La liste était recopiée à la main et ignorait les meubles neufs.
- Le ponton passe en teinte bois ; il était sorti rose avec les lames.

Mesuré : sur une feuille de neuf enquêtes, cinq scènes différentes, puis
seulement des reprises. Le jeu au doigt (`enqueteAuDoigt`, 64 constats) et la
feuille (`ficheCasseTete`) passent.

### 177. Tout le catalogue mesuré : le vide, la figure et le pavé — 14 décembre

> « oui mesure TOUS les exercices, corrige et fais moi un bilan en artefacts »

**La mesure.** `node tools/placeDuPave.mjs --tous --ecran LxH` passe les 322
exercices du catalogue sur trois écrans : téléphone 390×844, tablette debout
768×1024, portable 1280×800. Pour chaque écran et chaque exercice, il relève :
- la part de l'écran prise par le pavé ;
- la taille rendue de la figure, et la part de son cadre que le dessin occupe ;
- la plus grande bande vide sur toute la largeur ;
- la marge vide en haut et en bas.

Deux premières versions de la mesure mentaient, et toutes deux ont été
corrigées :
- **Une colonne de pixels au milieu de l'écran** tombait dans l'allée entre
  l'énoncé et le pavé. On lisait « 738 px vides » sur des dizaines d'écrans
  pleins.
- **Un plateau peint en CSS** (le Pousseur) ou **un jeu en racine d'ombre**
  passait pour vide.

**Avant : 49 exercices signalés sur 322**, en deux familles.
- **Contenu collé en haut, 300 à 780 px vides dessous (23 exercices).**
  Prio-Bot (les trois), les opérations posées (les trois), le Futoshiki, le
  logigramme, les serpents, les nombres croisés, le 2048, le compte est bon,
  les problèmes, les tableaux de proportionnalité, les préfixes, la virgule,
  les amis de dix, Pythagore, la rédaction… Chaque fois, une enveloppe en
  colonne prend toute la hauteur sans dire où ranger son contenu.
  → Une règle les centre (`justify-content: safe center`). Avec `safe`, un
  contenu trop haut défile au lieu d'être coupé.
- **Une figure bornée à une largeur de téléphone.**
  - « Développer » : 300 × 109 px sur un écran de 1280.
  - Les vecteurs : 300 × 136.
  - Pythagore : 300 px partout. Sa boîte n'avait pas de largeur, et le
    navigateur retombait sur la largeur par défaut d'un SVG.
  - La rédaction : 380 px au plus.
  - Une droite graduée au-dessus de réponses à choisir : 360 px sur tablette.

  → Ces figures grandissent avec l'écran : 544 × 197 pour « Développer »,
  560 × 200 pour les vecteurs, 427 à 560 px pour Pythagore, 437 à 560 px pour
  la rédaction, 600 px pour la droite graduée. Elles gardent leur plafond de
  hauteur, pour que le pavé reste sous elles.

**Après : 32 exercices signalés.** Les 19 exercices qui étaient collés en haut
sont tous centrés. Les autres restent pour une raison écrite dans le bilan :
- un jeu dont le dessin n'est qu'un élément (pendu, allumettes, canon,
  transvasements, ninja, balance) ;
- une figure large et plate qui remplit déjà la largeur, où le vide tient à
  ses proportions ;
- un dessin qui n'occupe qu'une petite part de son propre cadre (solides,
  cubes, aires et volumes). Celui-là se règle dans chaque générateur, pas dans
  la mise en page : à décider avec Rémy.

Mesuré : `leClavierTient.mjs` passe en entier sur les six écrans et
`paveSurTelephone.mjs` aussi (les 7 pavés tiennent). Photos avant/après prises
par `avantApres`, sur le même tirage. Le bilan est publié en page.

### 178. Les figures recadrées : aires, volumes, solides — 14 décembre

> « en fait, il faudrait des photos d'écran » — puis, devant elles :
> « super le recadrage ».

**Les photos d'abord.** Six exercices étaient « à décider ». Pour chacun, la
même question a été photographiée telle quelle, puis recadrée sur son dessin
par une simulation dans le navigateur, sans toucher au code. Résultat :
- les aires et les solides y gagnaient franchement ;
- les cubes, la trigonométrie et l'épreuve d'automatismes n'y gagnaient rien,
  car leur dessin remplissait déjà son cadre ;
- les volumes restaient minuscules sur portable.

**Fait (v1409).**
- **Le plancher du cadre (`js/core/cotes.js`) est divisé par 1,6**, de
  460 × 162 à 288 × 101. Un petit dessin peut donc grandir de ×1,6 au plus. La
  raison d'être du plancher tient toujours : un cube de 3 cm ne paraît pas
  plus gros qu'un pavé de 12. L'épreuve « les solides gardent des tailles
  comparables » (le plus grand cadre sous deux fois le plus petit) passe.
- **Le plafond de hauteur des aires et des volumes** (21 vh, soit 168 px sur
  un écran de 800) valait sur tous les écrans. Le pavé droit d'un volume y
  faisait 40 px de large sur portable. Ce plafond ne vaut plus que sur
  téléphone, où il avait été réglé pour que « Valider » reste à l'écran.
  - Sur ordinateur, la figure prend la hauteur de sa colonne.
  - Sur tablette debout, elle prend la place qui reste au-dessus du pavé.

| Écran | Aire, avant → après | Volume, avant → après |
| --- | --- | --- |
| Portable 1280 × 800 | 730 × 168 → 730 × 409 | 730 × 168 → 730 × 386 |
| Tablette 768 × 1024 | 640 × 215 → 640 × 354 | 640 × 215 → 640 × 390 |

Sur téléphone, le plafond est le même : le dessin grandit seulement dans son
cadre.

`leClavierTient` passe sur les six formats et `paveSurTelephone` sur les 7
pavés. Photos avant/après prises par `avantApres`, sur la même question.

**Et les cotes des volumes.** Rémy, devant le pavé droit agrandi : « c'est
bizarre comment sont mises les mesures ? ». C'étaient trois traits gris nus.
Celui de la profondeur collait à l'arête, et on ne voyait ni où la mesure
commençait ni ce qu'elle mesurait. Les aires suivaient déjà la convention du
cahier ; `cote()` (dans `js/core/cotes.js`) la suit maintenant pour tous les
solides :
- une double flèche, et des lignes de rappel fines vers les sommets mesurés ;
- la cote de profondeur est écartée de 14 perpendiculairement à son arête ;
- un rayon n'a qu'une flèche, côté bord : il part d'un point au centre, et deux
  flèches le feraient lire comme un diamètre ;
- le nombre du rayon de la boule est posé au-delà du bout du rayon : au milieu
  du trait, il le chevauchait.

Regardé sur une planche des sept solides, deux tirages chacun.

### 179. Les cotes de toutes les figures, à la manière du cahier — 14 décembre

> « fais pareil pour les cotes des aires et des prismes. Fais pareil pour tous
> d'ailleurs »

**L'inventaire d'abord.** Toutes les vraies lignes de cote passent par `cote()`
(`js/core/cotes.js`) : les aires (rectangle, triangle, parallélogramme) et les
volumes (pavé, prisme, cylindre, pyramide, cône, boule). Deux autres dessins
cotaient déjà à la manière du cahier, avec double flèche et lignes de rappel :
le rectangle de « Carreaux et Surfaces » (`figures.js`) et Thalès
(`thales.js`). Les autres « cotes » du code (périmètre du triangle, Pythagore,
disque…) sont des longueurs écrites le long d'un côté, comme dans un énoncé :
il n'y a pas de trait à y ajouter.

**Fait (v1410).**
- Chaque cote de longueur a ses lignes de rappel vers les sommets qu'elle
  mesure : la base et la hauteur du rectangle, la base du triangle, du
  parallélogramme, du prisme et de la pyramide, la hauteur du cylindre.
- La profondeur du prisme est écartée de son arête, comme celle du pavé, par
  une seule fonction `coteProfondeur`, partagée pour que les deux ne divergent
  pas.

Regardé sur une planche des quatre figures planes et des sept solides, deux
tirages chacun. Les épreuves des aires, des volumes, du nom des solides et de
la figure sur papier passent (26 sur 26).

### 180. Le cône, les pointillés du cylindre, et la feuille imprimée des volumes — 14 décembre

> « vérifie la feuille imprimée des volumes », « ton cone est pas terribles sur
> la planche », « et je pense que tu as inversé les pointillés pour le
> cylindre »

**L'écran avait les pointillés à l'envers, Rémy avait raison.** Dans un SVG,
l'arc qui va de gauche à droite avec `sweep = 1` passe par le HAUT de
l'ellipse, c'est-à-dire derrière. Le cylindre et le cône traçaient la moitié
arrière en trait plein et la moitié avant en pointillés. La boule était juste.
La feuille imprimée, elle, était juste aussi.

**Fait (v1411), à l'écran.**
- Cylindre et cône : moitié arrière en pointillés, moitié avant en trait plein.
- Cône : les génératrices touchent l'ellipse en ses points de tangence, et non
  aux deux bouts du grand axe. Le rayon part du centre de la base, avec son
  point, comme sur le cylindre ; l'angle droit passe à gauche de la hauteur
  pour ne pas se poser sur le rayon.
- Un cône ou un cylindre bas ne s'écrase plus : l'ellipse ne dépasse pas
  0,4 (cône) ou 0,5 (cylindre) fois la hauteur dessinée, et le sommet d'un
  cône monte au moins à 0,6 rayon. Le dessin ment un peu, les cotes disent vrai.
- Prisme plat : le côté gauche du triangle est plus raide que la fuite.
  Avant, sur b = 8, h = 2, il collait à l'arête cachée qui part de A.

**Fait, sur la feuille imprimée (aires et volumes).**
- Chaque cote a son trait fin, ses flèches et ses traits de rappel, comme à
  l'écran depuis la 1410. « 8 cm » ne flotte plus sous la pyramide. Une seule
  primitive (`cote` dans `planPapier.js`), mise en millimètres une fois par
  `mesurerFigure` ; l'aperçu et le PDF ne font que recopier.
- Le cône du papier a les mêmes génératrices tangentes, le prisme plat le même
  sommet déplacé.
- **Les pointillés s'impriment enfin sur les petits arcs.** Le PDF traçait
  chaque ligne brisée segment par segment ; le motif de tirets (1,4 mm)
  recommençait à chaque segment d'un millimètre, et la moitié arrière d'un
  cylindre étroit sortait en trait plein. Elle est maintenant tracée d'un seul
  chemin.

Regardé : la planche des sept solides, et les trois pages des feuilles
« Volume » et « Aire » rendues en image. Trois épreuves neuves, vues tomber
sur l'ancien code : les pointillés de derrière (écran et papier), les cotes
fléchées de chaque figure papier, et le tracé d'un seul chemin dans le PDF.

### 181. Les trous du collège — 15 décembre

> « commence par les trous du collège puis tous les trous du lycée »

**Remesuré d'abord.** Le bilan du 16 novembre (`docs/couverture-programme.md`)
listait onze trous ; neuf avaient été comblés depuis. La réciproque de Thalès
n'en était pas un : c'est la marche 3 de « Le Théorème de Thalès », qui dit
« Non » une fois sur deux, donc couvre aussi la contraposée. Je ne l'ai pas
refaite.

**Six exercices neufs (v1412).**
- **Le Triangle Existe-t-il ?** (5e) : repérer le plus grand côté, décider
  (existe, aplati, impossible), puis les bornes du troisième côté. On compare,
  on ne construit pas.
- **Plans et Cartes à l'Échelle** (6e–4e) : le sens de 1/25 000, la distance
  réelle, la distance sur le plan, retrouver l'échelle, une échelle plus
  grande que 1. Les leurres sont d'abord des fautes de CONVERSION.
- **Diviser des Relatifs** (4e) : le signe d'abord, puis le quotient entier,
  fractionnaire, décimal, et la place du signe moins (−3/4 = 3/(−4)).
- **L'Homothétie sur Quadrillage** (3e) : l'image se LIT parmi des points
  nommés (le mauvais côté, compté depuis A, x et y échangés), le rapport se
  retrouve, puis l'effet sur longueurs et aires.
- **Sections de Solides** (3e) : la forme de la coupe, teintée sur le dessin,
  puis ses dimensions (pavé, réduction d'un cône ou d'une pyramide, Pythagore
  pour le cylindre et la boule).
- **Latitude et Longitude** (3e) : un globe vu d'un peu au-dessus, lignes tous
  les 30°, seulement la moitié visible ; vocabulaire, hémisphères, lire et
  trouver un point.

**Sur le papier, chaque question a une réponse possible.** Là où l'écran montre
une figure que la feuille n'imprime pas (quadrillage, globe, propositions), la
feuille pose une question qui se fait sans elle : des coordonnées dans un
repère, une position dite en mots, « écris −3/4 de deux autres façons ».

**Deux défauts du papier corrigés en passant, pour tout le logiciel.** Le motif
des fractions imprimées ne connaissait ni les nombres par tranches de mille ni
les relatifs entre parenthèses : « 1/10 000 » s'imprimait « 1 sur 10 » suivi
de « 000 », une échelle fausse de mille fois, et « (−50)/(−5) » restait à plat.
Et le vrai signe moins, dans un étage de fraction, sortait en guillemet.

Regardé : les six feuilles imprimées, et les six exercices au téléphone et au
poste. Vingt et une épreuves neuves (`tests/trousDuCollege.test.mjs`) ; celle
du motif des fractions est vue tomber sur l'ancien motif.

### 182. Les trous du lycée, premier lot : quatre chapitres de Seconde — 15 décembre

> « commence par les trous du collège puis tous les trous du lycée »

Le programme de Seconde (BO spécial n° 1 du 22 janvier 2019) demandait de
RÉSOUDRE, d'étudier des FONCTIONS de référence et de faire de la géométrie
REPÉRÉE. Le logiciel factorisait sans jamais résoudre, et ses vecteurs ne
connaissaient pas de coordonnées.

**Quatre exercices (v1413).**
- **Équations, Inéquations, Signes** : produit nul, x² = a, inéquation du
  premier degré (le sens qui change quand on divise par un négatif est le
  premier leurre), signe de ax + b, signe d'un produit entre ses racines
  (expliqué par une valeur test), quotient nul et valeur interdite.
- **Les Fonctions de Référence** : x², 1/x, √x, x³ ; reconnaître la courbe,
  le sens de variation, comparer sans calculer, résoudre graphiquement, lire
  un tableau de variations. Chaque courbe est tracée dans un repère gradué.
- **Milieu, Distance, Vecteurs** : milieu, coordonnées d'un vecteur,
  distance, quatrième sommet d'un parallélogramme, colinéarité par le
  déterminant ; les points sont toujours placés dans le repère dessiné.
- **Droites et Systèmes** : coefficient directeur, équation réduite lue ou
  calculée, point sur la droite, droites parallèles, système 2 × 2.

**Le papier.** Les quotients entre parenthèses — « (3x + 3)/(2x − 12) = 0 » —
s'empilent maintenant sur la feuille comme à l'écran : le motif du papier
reconnaît tout groupe entre parenthèses (il ne savait que les nombres). Et la
flèche « ↦ », absente de la police du PDF, a laissé la place à « f(x) = x² ».

Regardé : les quatre exercices au téléphone, les quatre feuilles. Neuf
épreuves neuves (`tests/trousDuLycee.test.mjs`), dont deux vues tomber sur un
défaut planté (le sens de l'inéquation, la distance sans Pythagore).

### 183. Les sections de solides tournent — 15 décembre

> « Pour les sections ce serait bien d'avoir des animations 3D avec rotation autour »

**Le dessin des sections (v1414) est un solide en trois dimensions qui tourne.**

- Il fait un tour en quatorze secondes. Au doigt ou à la souris, on le fait tourner soi-même ; la rotation reprend deux secondes après.
- Rien ne bouge tout seul quand l'appareil demande moins d'animations (`prefers-reduced-motion`). Le geste du doigt, lui, marche encore.
- L'élève regarde un objet qu'il tourne dans la main : il ne construit rien, et la ligne rouge est respectée.

**La section est calculée, plus dessinée à la main.** C'est l'intersection du plan avec les arêtes du solide (`js/core/solides3d.js`, sans DOM). Les arêtes cachées passent en pointillés à chaque image, ainsi que le bord caché de la section. Un cylindre n'est tracé que par ses deux bases et sa silhouette. Les mesures sont celles de l'énoncé : le pavé de 12 × 3 × 5 a ses proportions, et la coupe du cône « à 3 cm du sommet » sur 12 cm est au quart.

**Mesuré.**

- Dans un vrai navigateur, au téléphone (390 × 844) et à l'ordinateur (1366 × 768) : le dessin change en 1,5 s, sans erreur de page ni fenêtre native.
- Les épreuves de `tests/solides3d.test.mjs` contrôlent :
  - l'aire de la section d'un pavé ;
  - le rectangle de Pythagore pour un cylindre coupé parallèlement à son axe ;
  - le rapport de réduction d'un cône ;
  - trois arêtes cachées et neuf vues sous 36 angles ;
  - deux génératrices seulement pour un cylindre.

  Deux défauts remis dans le code les ont fait tomber.
- Le cadrage suit l'encombrement exact d'un tour, plus la sphère qui contient le solide. Avant, au téléphone, le cylindre n'occupait que le tiers de son cadre.

**Ce qui reste.** À l'étape « forme » au téléphone, le dessin garde le plafond des figures (21 % de la hauteur de l'écran), fait pour que « Valider » tienne avec le pavé numérique. Les quatre boutons laissent un vide en dessous. Ce point sera traité avec le lot « mise en page » de l'audit visuel.

### 184. Audit visuel, premier lot : ce qui était cassé — 15 décembre

> « Tous les exercices doivent être beaux »

L'audit des 328 exercices (artefact « Les exercices au miroir ») classait cinq exercices parmi les cassés. Il y en avait trois vrais.

- **La pyramide des nombres** était écrasée en un petit rectangle, sur les trois formats. Les pentaminos déclarent `.pn-case { position: absolute }`, et cette règle s'appliquait aussi aux cases de la pyramide. Son préfixe devient `pyr-`, que `prefixeLibre.mjs` donne pour libre. La sonde `tools/pyramideQuandCestJuste.mjs` va jusqu'au bout, sans erreur.
- **Le pont et la lampe** : au téléphone, « Traverser » sortait de l'écran (de 298 à 415 px). Le geste du jeu passe maintenant en premier, sur toute la largeur, et les deux autres boutons se placent dessous.
- **Les statistiques de 3e** : « COEFFICIENT » chevauchait la première valeur. L'en-tête était plafonné à 5,2 em, plus étroit que le mot. Il se serre maintenant au plus long mot (`min-content`).

**Deux « cassés » étaient voulus**, et sont laissés tels quels. Leur décision est écrite à côté de la règle :
- l'axe au centième glisse dans sa boîte au téléphone, pour garder des graduations qu'on peut compter ;
- l'organigramme des quadrilatères se fond au bord quand on cadre serré.

**L'atelier de géométrie ne se charge plus.** Ses 264 gestionnaires d'événement écrits dans le HTML sont refusés par la politique de sécurité du site. C'est une exception datée à la ligne rouge (`docs/architecture.md` § 0) : la décision de le réparer ou de le retirer revient à Rémy.

Mesuré au téléphone, avant et après, par le balayage de l'audit.

### 185. Les trous du lycée, second lot : les données de Seconde — 15 décembre

> « commence par les trous du collège puis tous les trous du lycée »

**Trois exercices (v1416), un seul générateur** (`js/core/generators/donneesSeconde.js`) :

- **Évolutions et Pourcentages** (EW) : coefficient multiplicateur, appliquer une évolution, taux, évolutions successives (+20 % puis −20 %, c'est −4 %), évolution réciproque (celle de +25 % est −20 %), proportion d'une proportion.
- **Statistiques de Seconde** (SW) : moyenne pondérée, médiane, quartiles au sens du programme, écart interquartile, effet d'une transformation sur la moyenne.
- **Probabilités et Échantillonnage** (BP) : un événement, son contraire, A ∪ B, le tableau croisé, et l'échantillonnage. Pour ce dernier, la fréquence observée tombe-t-elle dans [p − 1/√n ; p + 1/√n] ? C'est la formulation de 2019, plus le « seuil de 95 % » des anciens manuels.

« Python Pas à Pas » et « Écrire en Python » sont maintenant marqués Seconde aussi. `docs/couverture-programme.md` reçoit un § 1 ter, chapitre par chapitre.

**Mesuré.**

- Les quinze étapes, 60 tirages chacune : une seule bonne réponse, pas de doublon, pas de tiret à la place du signe moins, pas d'énoncé au-delà de 160 signes.
- Un leurre absurde est retiré : « 28/4 » pour une probabilité.
- Au téléphone, « 10 (7 » finissait une ligne : les mots sont maintenant liés par des espaces insécables.
- Les trois feuilles imprimées ont été regardées.
- Cinq épreuves neuves (`tests/secondeDonnees.test.mjs`), dont deux vues tomber : la règle des quartiles, et l'oubli de l'intersection dans A ∪ B. La première ne tombait pas au début : sur dix valeurs, la mauvaise règle donne le même Q1. Une série de huit valeurs les sépare.

### 186. « Coulé en bas » hors plein écran, et deux grandes causes de l'audit — 15 décembre

> « parfois c'est coulé en bas quand c'est pas en plein écran »

**Mesuré d'abord.** L'audit visuel avait mesuré à 1366 × 768, la taille de l'écran entier, c'est-à-dire le plein écran : il ne pouvait pas voir ce défaut. Remesuré à 1366 × 625, la fenêtre d'un portable avec ses barres de navigateur : dans 23 exercices, une partie de l'écran passe sous le bas de la fenêtre. Le plateau défile, donc rien n'est perdu, mais l'élève doit descendre pour trouver les boutons.

**Ce lot (v1417).**

- **Les grilles de nombres** (Kakuro, Yohaku, Suguru, Gratte-ciel, Chemin des nombres) **et le Shikaku** se règlent maintenant aussi sur la hauteur du plateau (`100cqh`), et plus seulement sur sa largeur. Éléments sous la fenêtre, avant → après : 15 → 1, 15 → 0, 11 → 0, 10 → 1, 5 → 0, 3 → 0. Au téléphone, rien ne change (mesuré).
- **La consigne à 8 px** (relatifs, calcul littéral, puissances, détour par l'arrondi : 7 exercices). `ui/enonce.js` ne compte plus la petite ligne de consigne dans la longueur de l'énoncé, et cette ligne a un plancher de 0,82 rem. Au téléphone, la plus petite police passe de 8,1 à 12 px. « (+4) × (+3) » retrouve la taille d'un calcul.
- **L'expression plus petite que sa consigne** (familles cf, fac et rc, 29 exercices). La consigne se calme à la taille d'une ligne de texte, et l'expression grandit avec l'écran. Les tailles du téléphone ne bougent pas.

**Restent pour le lot suivant**, parmi les 23 : le pont et la lampe, la droite rouge, l'estimation d'angle, le bilan des identités, l'enquête, le jardin des mots, l'épreuve des automatismes, et quelques jeux.

### 187. Le grand lot de l'audit visuel, et le calcul à part — 15 décembre

> « si ça passe et que c'est beau fais tout d'un coup » — et, capture à l'appui : « le calcul doit être à part, car là il est cassé en milieu »

**Ce lot (v1418), catalogue entier remesuré aux quatre formats.** Avant → après, nombre d'exercices concernés :

| Format | Coulé en bas | Collé au bord | Décentré (> 60 px) | Police < 9 px |
| --- | --- | --- | --- | --- |
| Téléphone 390 × 844 | 5 → 5 | 27 → 6 | 0 → 0 | 24 → 18 |
| Tablette 768 × 1024 | 4 → 5 | 5 → 5 | 7 → 7 | 3 → 3 |
| Ordinateur 1366 × 768 | 11 → 5 | 2 → 2 | 44 → 15 | 3 → 2 |
| Hors plein écran 1366 × 625 | 23 → 14 | 2 → 3 | 36 → 14 | 8 → 6 |

**Corrigé.**

- **Diviser des relatifs.** Le calcul est posé à part (`htmlQuotient`), comme dans « Multiplier des relatifs » : « (−49) ÷ 7 » en grand, la question dessous. Le calcul posé à part prend un tiers de plus que son énoncé.
- **Ordinateur.** Sans figure, la colonne de l'énoncé redevient la largeur de l'énoncé : le couple énoncé–pavé se centre (marges de 373/124 → 380/380).
- **Téléphone.** L'énoncé garde 12 px de marge de chaque côté (bord de 6 → 18 px).
- **Tablette.** L'ombre du volet fermé ne déborde plus sur le bord droit, et le titre passe avant la barre de progression.
- **Hors plein écran.** Éléments sous la fenêtre, à 1366 × 625 :

  | Exercice | Correction | Avant → après |
  | --- | --- | --- |
  | Pont et lampe | Scène bornée par la hauteur | 8 → 0 |
  | Droite rouge | Figure à gauche des choix | 13 → 0 |
  | Estimer un angle | Dessin borné par la hauteur | 7 → 0 |
  | Bilan des identités | Dessin borné par la hauteur | 4 → 0 |
  | Enquête | Plan borné par la hauteur | 10 → 0 |
  | Jardin des mots | Indices à droite de la grille, qui défilent dans leur colonne | 54 → 3 |
- **La balance** se centre dans la hauteur. **Les boutons du patron** font 44 px. **Les noms des pions** des jeux à plateau ne descendent plus sous 10 px.
- **Un défaut trouvé par le balayage**, sans rapport avec l'apparence : `js/core/python/executer.js` retirait un écouteur `surDebout` qui n'existe pas. Quinze secondes après chaque lancement de Python, une ReferenceError tombait sur l'écran où se trouvait l'élève. Une épreuve neuve (`tests/ecouteursRetires.test.mjs`) a été vue tomber.

**Laissé exprès**, parce que la décision est écrite à côté de la règle :
- le « = » et la ligne pâle des exercices « pas à pas » ;
- l'en-tête plus haut quand il y a un chronomètre.

**Reste**, faute d'un remède général :
- les étiquettes de figures sous 12 px au téléphone : chaque dessin est à reprendre ;
- les petits pavés d'un autre style ;
- les menus des jeux d'arcade au téléphone ;
- le choix d'un seul dessin de bouton-réponse, qui revient à Rémy.

### 188. Un seul dessin pour les QCM — 15 décembre

> « Ok pour A et B »

Rémy a choisi, devant les cinq dessins de boutons-réponses posés côte à côte :
- **A, les bulles**, pour le calcul mental (25 exercices) ;
- **B, la barre bordée de la couleur du thème**, pour tous les autres QCM.

**Ce qui change (v1419).** Trois dessins rejoignent la famille commune de `css/games.css` (forme, couleur, enfoncement au doigt, état juste plein, état faux en pointillés) :
- les cartes blanches à bord gris du pavé qui propose (`.np-choix-btn`, 58 exercices au pavé) ;
- la liste numérotée du sprint (`.sprint-tuile`, 4 exercices). Elle garde son petit numéro, qui est la touche du clavier ;
- les boutons violets pleins des problèmes (`.pb-carte-rep`).

Les jeux à plateau gardent leurs propres pièces : un jeu de dames ne se joue pas avec des boutons de QCM.

**Regardé** au téléphone : Additions, Identités remarquables, PGCD, Réflexe des signes, Histoires en pagaille.

### 189. « Qu'on soit tranquille », et un pavé à la mesure de sa question — 15 décembre

> « corrige tout ce qui doit être corrigé qu'on soit tranquille »

Puis, sur une capture de « Diviser des relatifs » à l'ordinateur :

> « ca va à la ligne, je n'aime pas ca. Comment peut on faire pour que le clavier soit pas disproportionné par rapport à la question »

**Le pavé et sa question (v1420).**
- « Calcule. » se pose sur la ligne du calcul, et non plus seul au-dessus (`game-question--enligne`). La consigne ne passe à la ligne que si la place manque vraiment.
- **Un défaut trouvé en chemin.** La marge de l'énoncé au téléphone était un pourcentage d'un parent dimensionné par son contenu ; le calcul se réglait sur lui-même. Mesuré : « Calcule. (−42) ÷ 6 » tenait dans 173 px sur un plateau de 366. Elle est maintenant en `cqw`.
- **Au poste, sans figure, les deux côtés se rééquilibrent.** Le calcul grandit avec la hauteur du plateau ; le boîtier du pavé passe de 318 à 276 px de large, et ses touches sont plafonnées à 60 px de haut, 44 au moins.

  | Format | Calcul avant | Calcul après | Touche avant | Touche après |
  | --- | --- | --- | --- | --- |
  | 1366 × 625 | 27 px | 44 px | 80 × 44 | 80 × 44 |
  | 1366 × 768 | 34 px | 56 px | 93 × 56 | 79 × 45 |
  | 1920 × 1080 | 45 px | 64 px | 85 × 91 | 71 × 60 |

  « Un indice » et « Montre-moi » restent côte à côte.

**Lu au téléphone, enfin lisible.**

| Exercice | Avant | Après | Comment |
| --- | --- | --- | --- |
| Le Pont et la lampe | 6 px | 12 px | Une bande de quatre boutons sous la scène redit noms et temps ; on y touche aussi les marcheurs |
| La Balance des équations | 7,2 px | ≈ 10 px | Opérations en 18 px dans des boutons de 44 ; journal en 14 px ; poids du dessin agrandis |
| Repère et droites de Seconde | 7,3 px | 11,3 px | Les « 1 » des unités en 17 |
| Fonctions de référence | 8,9 px | 12 px | Idem |
| Quel graphique pour quelle fonction | 7,7 px | — | Graduations en 13, une sur deux dès huit carreaux |
| Milli, Kilo, Méga (tableau) | 7,4 px | 11,5 px | En-tête large de 14 px au téléphone |

**Plus rien de coulé à 1366 × 625.**
- **Par combien ?** : la fraction à flèches est bornée par la hauteur du plateau.
- **L'Arbre de calculs** et **le Dessin gradué** : sur un poste bas, le pavé, ou les commandes, passent à côté du dessin.
- **Dessin gradué, un vrai défaut.** Une place négative (le plan commence déjà sous le bord) se lisait « hors navigateur, rien ne contraint ». Les droites reprenaient alors leur plus grand écart, 96 px, au moment où la place manquait le plus : quatre droites visibles sur six. Elles se resserrent maintenant au plancher de 48 px, et les six se voient.
- **Kakuro, Gratte-ciel, Relier sans croiser** : la grille ou le cadre réservent la place de leurs boutons.
- **Le Pendu** se resserre sous 600 px de plateau.

**Laissé.** Ces défauts tiennent au jeu lui-même :
- les petites cases des grilles (mots croisés, échecs, dames, quadrillages) ;
- les en-têtes de « La virgule qui se décale » au téléphone : huit colonnes de 42 px, et « centièmes » n'y tient pas en plus grand ;
- la liste des indices du Jardin au téléphone, qui défile sous la grille.

**Et le partage du Chat Géomètre.**

> « regarde si je met 13 ou 12 questions »

À 13 questions, chacune des 13 figures avait la sienne. À 12, quatre figures en avaient trois et les neuf autres aucune.

Le bouton « Tout, à parts égales » vidait le partage, ce qui rendait la main à la règle « rester en bas plus longtemps » (remarque antérieure, juste pour un escalier de notions). Il écrit maintenant `egal` : un partage égal, qui se refait quand on change le nombre de questions.

Douze questions donnent 1, 1, … 1, 0. Une épreuve neuve (`tests/partageEgal.test.mjs`) a été vue tomber avant la correction. Sans geste du professeur, le partage par défaut ne change pas.

**Balayage complet d'après, aux quatre formats (335 exercices)** :

| Mesure | Avant | Après |
| --- | --- | --- |
| Coulés à 1366 × 625 | 23 | 8 |
| Coulés à 1366 × 768 | 11 | 3 |
| Décentrés à 1366 × 625 | 55 | 25 |
| Décentrés à 1366 × 768 | 55 | 23 |
| Textes sous 11,5 px au téléphone | 84 | 76 |

Le reste des coulés tient surtout à « L'épreuve » (longue par nature), aux jeux d'arcade et au Jardin au téléphone.

**Ce que le balayage a fait reculer, et sa correction.** La bande lisible du Pont et la lampe se montre aussi sur un poste bas : la scène s'y règle sur la hauteur, et « 10 min » y retombait à 6 px.

### 190. Orbe-Canon, et l'indice du Chat qui parlait en code — 15 décembre

> « tu peux me l'inclure en tant que jeu »

Sa page « Orbe-Canon : Overdrive » n'avait aucune mathématique : on y aligne trois billes de même couleur.

> « le A et le C, ce serait un réglage »

**Un seul exercice (v1421), « Orbe-Canon »**, et la séance choisit, ou laisse l'élève choisir :
- **Billes à calculs** : chaque bille porte un nombre ou un calcul, et trois billes voisines de même VALEUR éclatent (12, 3×4, 2×6). Les calculs sont tirés des tables (facteurs de 2 à 10, jamais « 1× ») ou d'additions, au réglage. Toutes les billes ont la même teinte : la couleur ne dit rien. Le halo qui signalait deux voisines égales est éteint, car il donnait la réponse.
- **Couleurs seules** : son jeu tel quel.

> « il faut que les calculs rentrent quitte à faire moins de boules et un peu plus grosses »

En mode calcul, l'anneau compte 16 billes au départ (victoire à 8, défaite à 30), au lieu de 22, 12 et 44. Les billes ont un rayon de 18 à 28 px, au lieu de 12 à 18.

**Le portage** suit celui de la Traversée :
- une racine d'ombre ;
- ni Tailwind ni polices distantes, que le site refuse : sa feuille est traduite en classes `oc-` ;
- tout s'arrête en quittant : boucle, clavier, son, observateur ;
- « 7,0 s » et « 45 % ».

Chaque éclat remonte comme une réussite, dans la compétence de sa table. Rien au carnet, et l'exercice ne se note pas, comme les autres jeux d'arcade.

**Mesuré** au poste (1366 × 768) et au téléphone (390 × 844) : partie lancée, quatorze tirs, éclats comptés dans la barre de progression, zéro erreur de page. Au téléphone, les neuf boutons tiennent maintenant sur une ligne (à 60 px chacun, « Tirer » sortait de l'écran). La sortie par la croix arrête bien le jeu.

> « l'indice est complexe !!!! »

« Donne-moi la réponse » du Chat Géomètre imprimait le programme rangé en données : `[{"type":"repeter","valeur":3,…}]`. Il dit maintenant « répéter 3 fois [ avancer de 20 pas, lever le stylo, avancer de 10 pas, poser le stylo ] ».

Une garde générale empêche tout autre exercice d'imprimer une réponse JSON. Les épreuves neuves ont été vues tomber : `tests/indiceLisible.test.mjs` et `tests/orbeCanon.test.mjs`.

### 191. Deux petites lectures — 15 décembre

> « 1. Ok, 2 ok 3. ne change rien »

Rémy répondait à mes trois conseils sur ce qui restait.

1. **Relier sans croiser** : la lettre prend 80 % de son carré au lieu de 62 %. À 1366 × 625, hors plein écran, elle passe de 9,8 à 12,6 px.
2. **La Virgule qui se décale, au téléphone** :
   - Les noms longs se coupent en deux, et seulement s'il le faut (« cen‑tièmes »), grâce à une coupure conditionnelle. Au poste, rien ne change.
   - Les en-têtes passent à 11 px (8 auparavant). L'étiquette « unités » passe de 9 à 11 px.
   - Mesuré à 390 px : rien ne déborde, et le plus petit texte de l'écran est maintenant de 10,9 px.
3. **Les grilles** (mots croisés, échecs, dames) : rien ne change, comme demandé.

## 192. Le Labyrinthe des Clés Runiques, lots 1 et 2 — 15 décembre

> « Dans atout math tu mets ce jeu (peut être en cachant l'éditeur) et en ajoutant ces améliorations »

1. **Le jeu entre au catalogue** (Calcul, code KL), compté en portes ouvertes, sans note. Le professeur peut imposer le rang (apprenti, aventurier, maître) et le format (initiation, compact, grand donjon) ; la ligne correspondante disparaît alors du menu de l'élève.
2. **L'éditeur est caché** : ni panneau, ni bouton, ni Tab/M, ni lien de partage. Le code reste là si on veut le rendre un jour.
3. **Au doigt** : une croix de direction et un gros bouton Action (appui long = maintenir Espace). Au poste, rien ne change.
4. **Les améliorations mathématiques** :
   - un chaudron à recette dans chaque donjon : trois clés, deux opérations, calcul de gauche à droite, parenthèses écrites quand elles sont nécessaires (« (4 + 3) × 2 ») ;
   - une clé forgée utilisée sans indice rend un cœur (« Sans indice : +1 ❤️ ») ;
   - la porte qui correspond à la clé tenue pulse ;
   - les records (étage atteint, reliques) sont gardés dans l'appareil ;
   - vrai signe moins, « 3 s ».
5. Mesuré à 1366 × 768 et 390 × 844 : une porte ouverte avec une clé forgée, la barre dit « 1 / 8 portes », 2 → 3 cœurs, aucune erreur, aucune fenêtre native.

6. **Lot 2, le combat** :
   - **Gardien runique** : il tourne autour de la clé de sa salle. Quand on approche, il s'arrête et rougit (0,55 s pour s'écarter), puis charge tout droit. Il reste ensuite étourdi 1,1 s : c'est le moment de frapper.
   - **Sapeur de caisse** : il fend la caisse la plus proche toutes les 3,5 s. À la troisième fêlure, elle se brise et se reforme à sa place de départ. Il ne la pousse jamais : une caisse coincée dans un coin pourrait rendre l'étage impossible.
   - **Trois reliques de plus** : Bouclier miroir, Aimant à clés, Pas de plume. On en propose trois au hasard, jamais une qu'on a déjà ; quand tout est pris, il reste le Cœur, qui soigne.
   - **La glace glisse aussi sous le chevalier**, sinon le Pas de plume ne servirait à rien. Une salle sur trois des donjons a une flaque. Mesuré : 0,30 case d'élan sans plume, 0,14 avec.
   - **Les coups se sentent** : recul plus fort, flash blanc plus long avec un anneau, arrêt de 60 ms à l'impact, « Combo ×2 ». Un projectile à portée d'épée s'entoure d'un anneau bleu (« c'est le moment de parer »).
7. Mesuré au poste avec la sonde `lr-sonde2` : le Gardien prépare puis souffle, le Sapeur fend la caisse, le miroir renvoie le projectile sans perte de cœur, trois reliques proposées. Aucune erreur, aucune fenêtre native.

Reste le lot 3 : décors, sons, carte, dalles, clé joker, « Sans erreur ».

## 193. Le Labyrinthe des Clés Runiques, lot 3 — 15 décembre

> « oui lot 3 »

1. **Un défaut du jeu d'origine, corrigé** : dans les donjons, les salles 1, 2, 3… faisaient 4 cases de large avec un pas de 4 colonnes. Chacune mangeait le mur qui la séparait de la suivante, et l'on contournait les portes par au-dessus. Mesuré sur la grille : aucun mur entre les salles 1 à 3. Désormais, un mur sépare chaque salle de la suivante, et la porte s'ouvre dans ce mur.
2. **La herse de la première salle** : la bonne clé est en haut, derrière une herse.
   - Aux étages impairs, un levier l'ouvre (Action à côté du levier).
   - Aux étages pairs, c'est une dalle, juste au-dessus de la caisse : on passe dessous et l'on pousse vers le haut.
   - La herse ne retombe jamais sur le chevalier, une caisse ou un ennemi.
3. **La clé joker** : un étage sur trois, derrière la herse. Elle ouvre n'importe quelle porte. Elle n'a rien calculé, donc rien ne part au carnet, et elle ne se verse pas dans un chaudron.
4. **Le défi « Sans erreur »** : un étage fini sans toucher de mauvaise porte ni perdre de cœur rend un cœur à l'étage suivant. Il est compté dans les records. À la première faute, une petite phrase dit que le défi est perdu pour l'étage.
5. **Les décors vivants** : torches qui vacillent (Crypte, Temple), nénuphars et herbes (Ruines), rides de dune et cailloux (Désert), cristaux qui pulsent et lucioles (Sanctuaire), rayons de soleil (Temple). Une règle fixe les pose : ils ne sautillent pas, et jamais sur une clé, une porte ou un chaudron.
6. **Les sons** : des pas qui varient de hauteur, un pont en bois qui sonne creux, la glace qui tinte, un levier, une herse, et un accord doux (do, mi, sol) à chaque salle d'initiation franchie.
7. **Le petit plan** : il n'apparaît que lorsque la caméra défile, donc au téléphone. Il montre les portes fermées en rouge, les clés, l'escalier et le chevalier. Au poste, le donjon entier tient à l'écran.
8. Mesuré avec la sonde `lr-sonde3`, à 1366 et à 390 px :
   - la herse arrête le chevalier à son bord (5,50 → 5,28) ;
   - le levier l'ouvre ;
   - le joker ouvre une porte et le carnet reste à 0 ;
   - un étage sans faute fait passer de 2 à 3 cœurs ;
   - aucune erreur, aucune fenêtre native.

   Les sondes des lots 1 et 2 ont été repassées sur le nouveau générateur.

## 194. Le Plateau des Nombres : un entraînement pas à pas — 15 décembre

> « pour le jeu de plateau où le 7 et 8 doivent se retrouver sur le 56, il faut un mode entrainement où l'élève s'entraine tout seul et ou on explique, étape par étape car ils n'ont pas compris »

1. **Ce qu'ils n'ont pas compris, c'est le renversement.** D'habitude on leur donne 7 et 8 et ils rendent 56. Ici on leur donne 56 et leur 7, et c'est le 8 qu'ils doivent trouver : « 7 × ? = 56 ». En classe, à trente et en trois minutes, un élève qui ne voit pas ce renversement court au hasard.
2. **À l'ouverture, l'élève choisit** entre « S'entraîner, pas à pas » et « Jouer la partie ». Un nouveau réglage, « À l'ouverture », permet d'imposer l'un ou l'autre. La démonstration du catalogue montre toujours la partie.
3. **La leçon : sept étapes, et l'élève fait un geste à chacune.**
   - Il porte le 7, et trois partenaires portent 8, 5 et 6.
   - La règle : être deux sur la case, avec un produit égal au nombre de la case.
   - La question renversée « 7 × ? = 56 ». Une mauvaise réponse montre la table de 7 jusqu'à 56, avec le 56 en vert.
   - Il va sur le 56, et Léo vient le rejoindre.
   - Le 45 : son 7 ne peut pas le prendre. L'explication vient en trois étapes, avec 42 et 49 surlignés.
   - Il change de nombre : 5 × ? = 45.
   - Il va prendre le 45.
4. **Huit manches seul, sans chrono.** Une seule case se prend, avec un seul des ronds. Un essai à côté n'est pas puni : il déroule l'explication une phrase à la fois, puis l'on choisit une autre case. Un bouton « Aide » rappelle la question à se poser et la table. À la fin, un bilan en mots, puis « Jouer la vraie partie », « Recommencer » ou « Revoir la leçon ».
5. **Le même décor que la partie** (cases, ronds bleus et orange), pour que l'élève reconnaisse le jeu en sortant. L'addition a sa leçon aussi (7 + ? = 15).
6. Mesuré à 1366 et à 390 px avec la sonde `pde-sonde` : la leçon traversée en entier, une erreur volontaire corrigée, les deux prises, puis une manche. Aucune erreur, aucune fenêtre native. Deux ronds réunis cachaient le 8 et le 56 ; ils sont maintenant plus petits et côte à côte.

## 195. Plateau : l'entraînement se voit au direct, et le professeur voit la partie — 15 décembre

> « oui et fais le trou, étape 3 et moi il faut que je puisse voir la partie »

1. **L'entraînement se voit au direct.** Chaque essai d'une manche est noté : la grille et le carnet le voient, mais il ne fait pas avancer le compteur. La fin des huit manches **clôt l'étape**. Le professeur sait donc, d'un coup d'œil, qui est prêt pour la partie de classe. Mesuré, avec Tom joué par la sonde (leçon entière, huit manches, un essai à côté exprès) : au direct, l'étape est « réussie » avec 9 justes sur 10.
2. **« 👁 Voir la partie »**, dans le pilotage du plateau, dès qu'une partie est lancée. Il ouvre le même écran que les tablettes, en plein écran pour le projeter :
   - les ronds de tous les élèves avec leurs prénoms, les cases, les scores et le temps ;
   - sans rond à soi, et sans rien que le professeur puisse bouger.

   Une route du serveur lit le monde de la partie sans y poser de pion. Mesuré : le terrain du professeur et celui de Tom sont identiques, case par case et valeur par valeur.
3. Une fois l'étape close, l'élève revient à sa séance comme pour tout autre exercice.

## 196. Le Dessin Gradué : glisser les pastilles, et un écran plus simple — 15 décembre

> « pour le dessin gradué, j'aimerai bien pouvoir glisser les points aussi »
> « il faut qu'il soit plus simple et plus clair d'ailleurs cet exercice »

1. **Mesuré d'abord** : un point déjà posé se glissait déjà, à la souris comme au doigt (le jeton suivait de 59 et 90 px). Ce qui manquait, c'était le PREMIER geste : on choisissait une pastille, puis on touchait la droite.
2. **Une pastille de la liste se glisse maintenant jusqu'à la droite** et s'y pose. Le toucher reste. Mesuré avant/après sur la même sonde : avec l'ancien code, B lâchée sur la droite ne posait rien ; avec le nouveau, elle pose B, à 1366 et à 390 px. Glisser un point n'est pas tracer : la ligne rouge est respectée.
3. **Plus simple et plus clair** :
   - **une seule consigne, en gros** : « Place A sur la droite 2, à l'abscisse 2 », et dessous, en petit, « Touche la droite, ou glisse la pastille ». La consigne générale, qui disait la même chose, ne s'affiche plus ; elle reste pour la voix et le papier ;
   - **la droite à viser ressort** : plus épaisse, en couleur, son numéro dans un rond. Il fallait sinon compter les petits numéros gris de cinq droites identiques ;
   - **chaque pastille porte son nombre** (A 5, B 2…) : on voit d'un coup d'œil ce qui reste à faire. Une écriture longue (en mots, en calcul) reste dans la consigne.

## 197. Trois jeux neufs : l'Alchimiste, l'Ascenseur, la Forge — 15 décembre

> « et pour les jeux fais tout »

Trois des quatre jeux des maquettes entrent au catalogue, chacun dans sa racine d'ombre, avec ses règles dans un module pur et ses épreuves vues tomber.

1. **L'Alchimiste des fractions** (`frac-alchimiste`, code XC) : verser des fioles (1/2, 3/8…) jusqu'au trait doré, en additionnant au dénominateur commun. Une potion qui déborde se reprend. Compte en potions (6 par défaut).
2. **L'Ascenseur des relatifs** (`num-ascenseur-relatifs`, code XD) : un ascenseur de −10 à +5, des boutons « +2 », « −5 »… Il faut choisir le trajet qui mène à la clé, ou prévoir l'étage d'arrivée. Un trajet raté va au carnet comme un pas de la question. Compte en clés (8).
3. **La Forge des proportions** (`calc-forge-proportions`, code **FH**) : un tableau de proportionnalité à remplir colonne par colonne. Quatre chemins sont possibles : par un multiple, par l'unité, par une colonne intermédiaire ou avec le coefficient. L'erreur « ajouter l'écart » est reconnue et nommée. Compte en commandes (5). « FO » était prévu, mais le O est hors de l'alphabet des codes dictés.
4. Aucun des trois n'est noté sur 20 (`SANS_NOTE`) : seules les réussites remontent, donc en « ratio » tout élève qui joue aurait 20.
5. **La Balance des Runes reste de côté** : elle double « La Balance des Équations » (`alg-balance`), déjà au catalogue. À toi de dire si tu la veux en variante.

Mesuré : les trois s'ouvrent au poste (1366 × 768) et au téléphone (390 × 844) sans erreur de page ni fenêtre native. Pour chaque jeu, une partie entière a été jouée au navigateur, erreurs comprises, et ce qui remonte à la séance a été vérifié.

## 198. Le Plateau de classe : le professeur intervient (bonus et question éclair) — 15 décembre

> « on pourrait faire cela un jeu où je vois les joueurs et où je peux intervenir, déposer des bonus, poser des questions, on en discute »
> « oui pour le plateau »

Dans « 👁 Voir la partie », sous le terrain, un bureau du professeur avec deux gestes :

1. **Toucher une case y pose un bonus ★ (+20).** Le premier élève qui passe dessus le ramasse pour son équipe. C'est le serveur qui dit qui l'a eu, comme pour un nombre, et c'est lui qui fixe sa valeur : l'ardoise ne peut pas s'en donner davantage. Trois bonus au plus à la fois.
2. **« ⚡ Question éclair »** ouvre une fenêtre avec une question déjà écrite, tirée dans les tables (« 🎲 Une autre » en tire une autre). On peut aussi écrire la sienne, avec sa réponse. Toute la classe la voit 25 secondes, au-dessus de la manette.
   - **Un essai par élève**, et chaque bonne réponse rapporte 10 points à son équipe. « 56,0 » vaut « 56 », et le vrai signe moins vaut le trait d'union.
   - **La réponse ne descend jamais vers les ardoises** avant qu'on ait répondu : c'est le serveur qui corrige. Après coup, l'élève qui s'est trompé lit la bonne réponse.
   - **Le professeur voit** combien ont répondu, combien juste, et les prénoms de ceux qui ont trouvé.

Mesuré dans un vrai navigateur, le professeur d'un côté et Tom (élève) de l'autre, au poste puis au téléphone :
- le bonus posé sur la case de Tom est ramassé, et son équipe passe de 0 à 20 ;
- la question « 7 × 8 » apparaît chez lui ; il répond 56, et son équipe passe à 30 ;
- le bureau du professeur affiche « 1 réponse, 1 juste — Tom » ;
- aucune erreur de page, aucune fenêtre native.

Épreuves au serveur : 15 vérifications neuves. L'une a été vue tomber : sans la garde, une ardoise pouvait s'écrire une bonne réponse en la réclamant comme une prise.

## 199. Le Plateau de classe : le bonus gel, et la question à un seul élève — 15 décembre

> « fais le bonus gel et la question à un seul élève »

1. **Le gel ❄.** Dans le bureau du professeur, deux boutons disent ce que pose un toucher de case : « ★ +20 » ou « ❄ Gel ».
   - Celui qui ramasse un gel ne marque rien, mais **toute l'équipe d'en face est figée 5 secondes**. C'est le même gel que la pénalité d'une erreur : il ne fait que monter, et il survit au rechargement de la page.
   - Chaque ardoise dit pourquoi en mots : « ❄ Ton équipe est gelée — 4 s » chez les figés, « ❄ Les Orange sont gelés » chez les autres. Un élève figé sans explication croit l'application cassée.
2. **La question à un seul élève.** La fenêtre « ⚡ Question éclair » a un champ « Pour » : toute la classe, ou un élève du terrain.
   - La question n'arrive que chez lui, sous le titre « ⚡ Question pour toi ». Elle passe devant celle de la classe, et personne ne peut y répondre à sa place.
   - On peut en poser une à Léo pendant celle de la classe, et une autre à Inès en même temps. Mais pas deux à Léo à la fois.
3. **Le bureau du professeur liste ses questions** : celle de la classe d'abord, puis une ligne par élève (« pour Emma — faux ✗ »). C'était « la dernière question » ; l'épreuve a montré que deux questions posées dans la même seconde se départageaient au hasard.
4. Retouche vue sur la photo : l'étoile et le flocon se posent dans le coin bas-gauche de la case. En haut, ils mordaient sur le nombre (un « 21 » à moitié caché).

Mesuré avec quatre élèves entrés par leur porte, et le professeur :
- Tom ramasse le gel, et Emma, de l'autre équipe, est figée : rond gris, « Ton équipe est gelée — 4 s » ;
- la question « 6 × 7 » posée à Emma n'apparaît que chez elle ;
- elle répond 41 et lit « La réponse était 42 » ; le professeur lit « pour DUPONT Emma — faux ✗ » ;
- aucune erreur de page, aucune fenêtre native.

Épreuves au serveur : 11 de plus, 811 en tout. Celle de « personne ne répond à sa place » a été vue tomber sans sa garde.

## 200. La Ligue de la classe, premier lot — 15 décembre

> « je sens que les élèves adorent s'affronter, je pense qu'il faut creuser là bas car il y a une vraie motivation à apprendre »
> « que pourrait on mettre en place pour "forcer" à apprendre » — « Si un élève se plante, on lui explique comment se corriger » — « il faut vraiment axer la motivation sur l'apprentissage »

Construit d'après les maquettes validées.

1. **Une cote par élève** : départ à 1000, calcul Elo, et trois divisions (Bronze, Argent, Or). Chacun se voit proposer les trois camarades de cote la plus proche : on affronte quelqu'un de son niveau.
2. **Le duel** : 5 questions à 4 propositions, les mêmes pour les deux joueurs, sur une notion choisie par le professeur.
   - Chaque tablette joue seule, donc la latence ne compte pas : on joue en direct ou en différé, et l'adversaire qui a déjà joué apparaît comme un fantôme.
   - Gagne celui qui a le plus de bonnes réponses ; à égalité, le plus rapide.
   - Une réponse fausse donnée en moins de 1,2 s impose une pause de lecture de 3 s.
3. **Après le duel, chaque erreur est corrigée** : ce qu'on a répondu, la bonne réponse, puis la méthode. On montre d'abord l'erreur reconnue quand le générateur la connaît (« Tu as additionné au lieu de multiplier »), puis le calcul.
4. **La revanche se mérite.** Le perdant s'entraîne sur la notion ratée jusqu'à réussir 3 questions de suite. Chaque erreur montre aussitôt l'explication et remet la série à zéro. Réussir rend +6 points et ouvre la revanche. Le serveur tient le verrou : il ne s'efface pas en rechargeant la page.
5. **Le rappel** : une question ratée revient dans un duel deux jours plus tard, tant qu'elle n'est pas réussie.
6. **Chez le professeur**, l'onglet « La Ligue » du direct permet d'ouvrir la ligue, de cocher les notions et de « Projeter le mur ».
   - Le mur montre une colonne par division (chacune ne montre que les siens) et le fil du jour : duels, revanches gagnées, questions revues.
   - Seuls les exercices à quatre propositions sont proposés : à deux, le duel serait un pile ou face.

Mesuré par `tools/ligueEnClasse.mjs` (30 vérifications), avec le professeur et deux élèves entrés par leur porte :
- les deux élèves ont la même série ;
- le duel tient sans défiler au téléphone et au poste ;
- les cotes suivent le calcul : 1 000 − 12 + 6 = 994 ;
- le mur affiche les deux duels ;
- aucune erreur de page, aucune fenêtre native.

Épreuves au serveur : 48 de plus, 859 en tout. Les règles pures sont dans `js/core/ligue.js`, avec leurs épreuves, et comparées au PHP. Les épreuves du verrou, de la remise à zéro, du rappel et de l'Elo ont été vues tomber.

Reste pour le lot 2 : l'examen de passage vers la division supérieure.

## 201. Demi-groupe, jeux vifs, et la réactivité du serveur mesurée sur le vrai site — 16 décembre

> « Les exercices à passer dans le direct ne le sont que pour les enfants en ligne. En effet, je travaille par demi groupe, du coup je peux faire passer un exercice mais celui ci devient alors passant pour le deuxième groupe »
> « pour les jeux de plateaux, le nombre d'élèves c'est par liste » — « c'est le jeu, la ruée, le chat perché »
> « je peux l'essayer ce matin, mais ovh ne va pas me bloquer si il y a trop de requête » — « j'ai pas envie de payer sans tester »

1. **Le saut ne va plus qu'aux élèves en ligne.** C'est le cas de « Autoriser le saut (élèves en ligne) » et de « La débloquer pour les élèves en ligne » dans la grille. L'autre demi-groupe trouve l'exercice fermé.
   - Si personne n'est connecté, le saut vaut pour la classe, et le bandeau le dit.
   - « Le retirer pour tous » reste pour toute la classe : un exercice qui plante, plante pour les deux groupes.
   - Le direct regroupe ces sauts en une seule puce (« ↷ Additions Mystères · 14 élèves », les prénoms dans la bulle), et la croix les annule tous.
2. **Ruée, chat perché, pluie** : le nombre de joueurs n'est plus une liste figée (6, 12, 24, 30). C'est un champ qui s'ouvre sur le nombre d'élèves en ligne, comme au plateau.
3. **« 📶 Mesurer la réactivité du serveur »** (onglet des jeux vifs du direct) : 25 tablettes simulées montent par paliers à 1, 2, 4 puis 6 échanges par seconde, 15 s chacun.
   - L'essai s'arrête de lui-même au-delà de 2 % d'erreurs ou d'une réponse sur vingt plus lente qu'une seconde.
   - Il écrit dans sa propre table, `essai_charge`, et s'efface en finissant ; rien d'élève n'est touché.
   - Il dit en une phrase ce que l'hébergement tient.

Mesuré :
- **Le saut** : sur les cinq élèves de la classe d'essai, Tom, seul en ligne, reçoit le saut ; les quatre absents non.
- **Les jeux vifs** : avec trois élèves en ligne, le champ s'ouvre sur 3.
- **L'essai de charge** sur le site local : 4 paliers, 0 erreur, médiane de 3 à 4 ms, 63 s. Ce chiffre ne dit rien d'OVH : c'est sur le vrai site qu'il faut le lancer.
- **Les épreuves** : testApi passe à 862 vérifications (3 neuves).

## 202. Le relais Cloudflare, prêt à essayer — 16 décembre

> « il faudrait que je puisse tester les deux, serveur et cloudflare » — « non pas clever cloud juste cloudflare et le serveur php de ovh » — « j'ai pas envie de payer sans tester »

1. **`relais/cloudflare/worker.js`** : un Worker avec une « salle » par partie (un Durable Object). Chaque tablette y tient une ligne ouverte (WebSocket), et ce qu'elle envoie est aussitôt rediffusé à toute la salle.
   - Le relais ne garde rien ; un message de plus de 2 Ko est ignoré.
   - Il tient dans l'offre gratuite de Cloudflare.
   - Pour l'essai, une salle n'est protégée que par son nom tiré au hasard. Le jour d'un vrai jeu, le site délivrera un jeton signé ; le commentaire le dit, pour que personne ne branche un jeu dessus avant.
2. **`.github/workflows/relais-cloudflare.yml`** : GitHub dépose le relais chez Cloudflare avec deux secrets que Rémy remplit (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`). Sans eux, la tâche s'arrête d'elle-même. Rien à installer sur son ordinateur.
3. **La fenêtre « 📶 Mesurer la réactivité du serveur »** gagne une partie « Le relais Cloudflare » : on colle l'adresse, puis 25 lignes ouvertes montent à 5, 10 et 20 échanges par seconde. On chronomètre le retour de son propre message.
4. **La CSP** s'ouvre d'une seule sortie : `connect-src 'self' wss://*.workers.dev`.
5. **La notice pas à pas** : `docs/relais-cloudflare.md`.

Mesuré : le relais a tourné en local (`wrangler dev`), mesuré par la vraie fonction de la fenêtre :
- 25 lignes ouvertes ;
- 5, 10 puis 20 échanges par seconde, soit 1 251, 2 503 puis 5 003 messages ;
- 0 perdu, médiane 1 ms, 1 sur 20 au-delà de 2 ms.

Sans réseau, ce chiffre ne dit que la tenue du relais ; c'est en salle, vers Cloudflare, qu'il faut le mesurer. La CSP du site d'essai bloquait bien `ws://localhost` : c'est la même règle qui laissera passer `*.workers.dev`.

## 203. La Ligue, lot 2 : la manche pour toute la salle, des adversaires différents, la démo — 16 décembre

> « je suis souvent en salle informatique avec 15 ou 25 élèves. Je peux lancer une ligue avec tout le monde ? » — « Pour l'instant, Atout Math ne sert qu'en cours » — « je travaille par demi groupe » — « il y a un mode démo pour comprendre ? » — « oui je pense qu'il faut faire cela »

1. **Chacun voit ses propres adversaires.** Au premier cours, toutes les cotes valent 1 000. Avant, les égalités se départageaient par identifiant, et les vingt-cinq élèves voyaient presque les mêmes trois camarades : mesuré, 4 élèves distincts dans l'union des 25 listes. Désormais, un tirage propre à chaque élève et à chaque jour les départage. Résultat : 24 élèves distincts. La liste d'un élève ne change pas dans la journée.
2. **« ⚔ Lancer une manche »** dans l'onglet La Ligue du direct.
   - Le serveur apparie d'un coup les élèves **en ligne**, avec le même critère que l'écran du direct (vus dans les 90 dernières secondes). Le demi-groupe resté chez lui n'est apparié à personne.
   - On forme les paires par cote proche, sans remettre ensemble deux élèves qui viennent de s'affronter à la manche d'avant.
   - Si le nombre d'élèves est impair, le dernier joue contre le **fantôme** d'un camarade : la même série, avec les réponses et le temps de ce camarade. Ce duel ne compte que pour lui.
   - Chaque élève voit son duel arriver en **bandeau**, où qu'il soit dans l'application, au battement suivant (toutes les 10 secondes). Le duel est aussi en tête de « Ma ligue ».
   - Le professeur suit « Manche 2 · 9 duels sur 12 joués » et voit qui n'a pas fini. Il peut terminer la manche : les duels non joués expirent alors sans toucher aux cotes. La manche se termine aussi seule quand tout est joué, ou au bout de trois heures si elle est oubliée.
   - Le mur annonce la manche et ses résultats. Les défis libres restent possibles.
3. **« ▶ Voir en démo »** déroule quatre étapes, chacune avec une bulle d'explication :
   - une classe inventée de 15 élèves, et la page « Ma ligue » de Lina ;
   - un duel que le professeur joue lui-même contre un camarade qui répond en même temps ;
   - la correction, puis l'entraînement de revanche ;
   - une manche qui se joue toute seule pendant que le mur se remplit.

   Les écrans sont ceux du premier lot, branchés sur un faux serveur. Mesuré : la démo n'envoie aucune requête d'écriture au serveur.

Mesuré par `tools/ligueManche.mjs` avec 5 élèves entrés par leur porte et Noé, qui ne s'est pas connecté : deux paires et un fantôme, et Noé n'est apparié à personne. Sur deux passages, les bandeaux sont arrivés entre 0,5 et 11,6 secondes, sans recharger. La manche 2 a formé d'autres paires. Épreuves au serveur : 26 de plus, 885 en tout.

Relu à l'intégration (arbre principal, après les v1432 et v1433) :
- `tools/ligueManche.mjs` repasse en entier, et la démo n'écrit toujours rien au serveur ;
- une retouche, vue sur le relevé de la démo : à égalité de bonnes réponses, le titre dit « Tu gagnes 4 à 4, au temps ». « Tu gagnes 4 à 4 » se lisait comme une erreur.
- et une deuxième, vue sur la photo du professeur pendant la manche : la ligne d'un duel contre un fantôme s'écrasait mot par mot dans une colonne étroite, et son résultat sortait du cadre. Les deux moitiés passent désormais l'une sous l'autre quand la place manque, et le fantôme vainqueur s'écrit « 👻 gagne 3–4 ».

## 204. La manche : le duel ouvert d'office, au choix — 16 décembre

> À « un bandeau, ou le duel qui s'impose comme le défi ? » : « au choix. » — fermeture seule au bout de 3 h : « ok » — correction, entraînement et revanche après une défaite contre un fantôme : « ok ».

Sous « Lancer une manche », une case **« Ouvrir le duel tout de suite chez les élèves »** :
- **cochée**, le duel de chaque élève s'ouvre de lui-même, comme le défi ;
- **décochée**, on garde le bandeau « Jouer / Plus tard ».

Le choix vaut pour la manche qu'on lance. Le poste garde le dernier choix (stockage local), et le serveur l'écrit avec la manche (colonne `ligue_manches.imposer`, NULLable). Un duel ouvert d'office ne se rouvre pas à chaque battement : l'élève qui le quitte retrouve le bandeau.

Mesuré :
- au navigateur, deux élèves entrés par leur porte, la case cochée : le duel s'ouvre chez chacun sans clic, en 7,3 s et 8,9 s (le battement est de 10 s), et aucun bandeau n'apparaît ; 0 erreur de page ;
- au serveur : la manche lancée avec le choix le porte jusqu'au battement de l'élève, celle lancée sans ne l'impose pas. 890 vérifications.

## 205. Le relais Cloudflare branché sur le Plateau, et un Espace d'essais — 16 décembre

> Après sa mesure au collège (OVH : médiane 46 à 120 ms, une réponse sur vingt au-delà de 946 ms ; Cloudflare : 28 ms, 40 ms au pire) : « oui ». Puis : « et si un jour, je "commercialise" atout math ou que je l'ouvre aux collègues, que faudra il faire ». Et : « tu devrais me faire un espace pour faire des test quand tu as besoin de qqch plutôt que des boutons disséminés partout ».

Trouvé en lisant le code, et dit à Rémy : le chat perché, la ruée et la pluie ne se jouent aujourd'hui qu'en démo. Les jeux de classe en réseau sont le Plateau, la course et Star. Le relais est donc branché d'abord sur **le Plateau** ; les trois jeux vifs deviendront de vrais jeux de classe dans une version suivante, directement sur le relais.

1. **La clé de partie** (`api/lib/relais.php`). OVH la délivre à chaque élève avec le monde du jeu, signée par le secret qu'il a déjà : aucun réglage neuf. Le relais la fait vérifier par la route `/relais/verifier`, une fois par tablette, et seulement auprès des sites de sa liste `SITES`. **Il tamponne lui-même la place** de l'envoyeur : une tablette ne peut pas faire bouger le rond d'une autre. **Cloudflare ne voit rien d'élève** — c'est la réponse à la question des collègues : l'établissement responsable des données n'aura rien à déclarer de ce côté.
2. **Les positions passent par le relais**, dix fois par seconde, et seulement quand l'élève bouge (une fois par seconde sinon). **Le reste reste chez OVH**, à la seconde : prises, scores, gel, heure. Une position d'OVH plus vieille que celle du relais ne ramène plus le rond en arrière.
3. **Si le relais ne répond pas, le jeu continue par OVH**, sans rien dire ; trois essais de reconnexion, puis OVH seul.
4. **L'essai d'OVH ne dit plus « tient 6 »** quand ses tablettes n'en ont fait que 3 : une colonne « Tenus / s » à côté des « Demandés / s », et le verdict compare les deux. Sur le relevé de Rémy, il aurait dit « chaque tablette n'a pu en faire que 3,1 ».
5. **L'Espace d'essais**, dans le menu de l'engrenage (Préparer). Il réunit : « Le relais répond-il depuis ce poste ? » (cinq secondes, à faire avant un cours), la réactivité d'OVH, celle du relais (adresse déjà remplie). Le bouton « 📶 » a quitté la carte du chat perché, où Rémy ne l'avait pas trouvé. Les prochains essais viendront ici.

Mesuré par `tools/relaisEnClasse.mjs` — deux élèves entrés par leur porte, le vrai code du relais servi par `wrangler dev`, la clé vérifiée par le site d'essai :
- relais branché : le rond de Zoé bouge chez Tom en **81 ms** de médiane (114, 149, 81, 79, 80) ;
- relais coupé : il bouge quand même, par OVH, en **1 064 ms** ;
- sans clé, avec une clé inventée, ou avec un autre site comme garant : la salle refuse ;
- 0 fenêtre native, 0 erreur de page.

Au serveur : chaque élève reçoit sa clé, la même salle, une place différente ; le monde dit la place de chaque rond ; la clé ne porte ni prénom ni identifiant ; une clé retouchée ou inventée est refusée. Au navigateur, l'Espace d'essais s'ouvre depuis l'engrenage, et dit « Oui » ou « Non » selon que le relais répond.

**À déployer** : le relais se redépose tout seul par GitHub (le code de `relais/cloudflare/` a changé) ; le site, par le zip habituel.

## 206. Le Sprint numérique de Rémy : un exercice de parcours, et une course de toute la classe — 16 décembre

> « j'ai fait ce jeu, j'aimerai bien l'adapter en exercice pour parcours mais aussi à un jeu en groupe, où il faudrait aller le plus vite possible. Je veux que tu comprennes le principe, que tu améliores les graphismes, qu'on puisse courir en groupe et qu'on voie les joueurs »

**Le principe, gardé tel quel** :
- chaque calcul se résout par une seule touche, de 0 à 9 ;
- une bonne réponse monte l'allure (la série, puis le Turbo) ;
- une erreur freine, et un portique laissé fermé fait trébucher ;
- un obstacle sur trois est un saut en hauteur.

Les décors de Rémy (stade, coucher de soleil, montgolfières, tribunes) sont conservés.

1. **L'exercice** (`calc-sprint-numerique`, code SB), dans `js/games/sprintNumerique*.js` :
   - les règles sont pures : calculs tirés à partir d'une graine, allure, classement ;
   - le jeu est porté dans une racine d'ombre ;
   - réglages : calculs en cases, format (chrono 60 s, 10 épreuves, ou une course de 100, 200 ou 400 m), part de justes exigée, adversaires robots ;
   - chaque calcul va au carnet.
2. **Les graphismes** :
   - un athlète nettement plus grand ;
   - une vraie ligne d'arrivée avec son portique « ARRIVÉE », et un podium ;
   - les autres coureurs dans les couloirs voisins, leur prénom au-dessus ;
   - une flèche au bord de l'écran pour qui est hors champ (« Tom −8 m ») ;
   - une barre de classement en direct ;
   - au téléphone, le pavé passe sur deux rangées.
3. **La course de classe** : « Jeux de classe » → **Sprint numérique** → **Lancer la course**.
   - **Tout le monde a les mêmes calculs dans le même ordre** (la graine vient du serveur) : celui de devant n'a pas eu plus facile.
   - Les mètres de chacun passent par le **relais Cloudflare**, dix fois par seconde. Les arrivées sont écrites par OVH, une seule fois, et jamais plus courtes que la distance courue au Turbo tout du long.
   - Le tableau suit la tête de course, avec le classement en clair.
   - Si le professeur arrête la course, chaque tablette affiche le classement.

Mesuré par `tools/sprintEnClasse.mjs` : trois élèves entrés par leur porte (dont une tablette de 390 px), le vrai relais servi par `wrangler dev`, le tableau ouvert.
- Départ commun : **29 ms** d'écart entre les tablettes.
- Ce qu'une tablette voit d'un autre coureur est à **1,5 m** de sa vraie place (médiane), à plus de 15 m/s.
- Trois arrivées, écrites au serveur ; le tableau montre les trois coureurs ; 0 erreur de page.

Le portage (mesuré par l'agent avec `tools/sondeSprint.mjs`, à 1280 et 390 px) : 10 épreuves en 13,6 s, un 200 m contre 5 robots, un chrono de 60 s (1 417 m).

Corrigé après la mesure :
- « Ligne droite finale » s'affichait à 38 m d'un 100 m chez un élève rapide : la phrase n'apparaît plus que dans les 30 derniers mètres ;
- au téléphone, « Quitter la course » recouvrait les touches 6 et 7 : il est passé à gauche, à mi-hauteur.

Épreuves : 14 pour l'exercice, 5 pour la course, 7 au serveur.

**Encore à revoir** :
- le bilan de l'étape dit « Sans faute » quand la course est réussie, même avec des calculs faux (les erreurs sont pourtant au carnet) ;
- un 100 m ne fait que 6 calculs environ ;
- dans un peloton serré, les prénoms se chevauchent.

## 207. Refonte, premier pas : « Le direct » s'allume quand un élève entre — 16 décembre

> « dès qu'un élève se connecte, l'interface doit être réactive et faire apparaitre le bouton direct. Je pense qu'il faut le laisse[r]. »
>
> « Je ne mettrai pas mon emploi du temps. »

Un troisième onglet vert apparaît dans la barre du haut, à côté de « Préparer » et « La classe », **dès qu'un élève d'une de tes classes est en ligne** : « ● Le direct · 6e B **14** ».
- Un clic ouvre **directement le direct de cette classe**, sans passer par la liste des classes.
- Sans emploi du temps, la classe montrée est **celle où il y a le plus d'élèves en ligne**. Si une autre classe a aussi du monde, le nombre se lit « 14 +1 ».
- Quand plus personne n'est là, le bouton disparaît.
- « En ligne » suit la même règle que le direct : vu dans les 90 dernières secondes. Les classes archivées et les élèves en pause n'y comptent pas.
- Le site regarde toutes les 15 secondes, et seulement quand l'onglet est visible.
- Au téléphone, il ne reste que « ● 6e B 14 ». En tablette, « ● 6e B 14 ».

Mesuré par `tools/tmp/sondeDirect.mjs` (professeur connecté, puis un élève qui entre par sa porte, à 1440, 768 et 390 px) :
- le bouton paraît **1,7 à 2,1 s** après l'entrée de l'élève, **sans recharger la page** ;
- son clic ouvre le direct de 6e B ;
- 0 erreur de page, 0 fenêtre native.

Corrigé pendant la mesure :
- la route renvoyait une erreur 500 : une constante PHP posée au milieu du fichier n'existe pas encore quand la route est appelée ;
- à 390 px, « Le direct · 6e B » sortait de l'écran.

Épreuves : 5 dans `tests/boutonDirect.test.mjs` (vues tomber), et 3 au serveur (un autre professeur ne voit pas tes élèves ; un élève ne peut pas le demander).

**Tes trois réponses sont notées** :
- pas d'emploi du temps ;
- l'erreur fréquente ne paraît qu'à partir de 3 élèves ;
- les doublons disparaissent, **sauf la fiche PDF**, qui reste à deux endroits.

Suivent : le direct simplifié, puis Préparer, puis Mes classes.

## 208. Refonte, deuxième pas : le direct simplifié — 16 décembre

> « il faut changer cette interface vieille et surchargé. Je veux du très simple, ergonomique. »
>
> « on coche le ou les élèves et on fait l'action »
>
> « on fait disparaitre les doublons, sauf le pdf »

Le direct suit maintenant la maquette retenue :

1. **Un bandeau sombre** : le nom de la séance, et **quatre boutons** — **⏸ Pause** (le seul en couleur), **✉ Un mot à tous**, **🎮 Jeux de classe**, **Outils ▾**.
2. **Outils ▾** contient tout le reste, rien n'a disparu : à la maison, la Ligue, le compte à rebours, la calculatrice, le bac à sable, la liste, le mot au tableau et les dispenses.
3. **Une ligne de pastilles** qui dit l'état de la classe, et chaque pastille se clique :
   - 🏠 Maison ouverte ;
   - 📚 Catalogue ouvert (il bascule sur place) ;
   - 🧸 Bac à sable ouvert ;
   - 🪜 Étapes dans l'ordre (c'est là qu'on les ouvre toutes, quelques minutes) ;
   - et, quand c'est le cas : calculatrice accordée, mot au tableau affiché, ⏱ le compte à rebours qui tourne, 🎮 le jeu en cours.
4. **Une ligne de résumé** : combien sont en ligne, ont fini, sont en cours ou n'ont pas commencé. Dessous, **« À regarder »** avec les prénoms cliquables.
5. **Ranger ▾** et **Montrer ▾** : deux menus au lieu de sept boutons.
6. **Clic sur un élève** : sa fiche s'ouvre avec tous ses gestes (un mot, un coup de pouce, son exercice chez toi, laisser tomber, la calculatrice, tout débloquer, et maintenant **son profil**). Les boutons « mot » et « indice » de chaque ligne, qui faisaient doublon, sont partis.
7. **Cocher des élèves** fait paraître une barre en bas de l'écran :
   - ✉ un mot à tous les cochés ;
   - 🧮 la calculatrice ;
   - → envoyer à une étape (en grille) ;
   - tout décocher.
8. Un outil ouvert s'affiche **dans la colonne de droite** sur grand écran, avec une **croix** pour le refermer. Sans outil ouvert, la liste prend toute la largeur.

Mesuré (une classe de six, un élève entré par sa porte) :

| | Avant | Après |
| --- | --- | --- |
| Boutons à l'écran, à 1440 px | 37 | 16 |
| Premier élève, à 390 px | 1 228 px (sous le bord) | 660 px |

`tools/sondeDirectSimplifie.mjs` passe chaque geste à 1440 et 390 px : le menu, le panneau et sa croix, le mot à tous, le catalogue, la fiche, la barre des cochés, Ranger, Montrer en grille. 0 erreur, 0 fenêtre native.

Corrigé pendant la mesure :
- la liste ne prenait que la moitié de l'écran ;
- le menu « Outils » était coupé par l'ancien ascenseur de la colonne ;
- en fermant le catalogue, le message disait « **Classe en pause** », alors que la pause est un autre geste. Il dit maintenant « Catalogue fermé ».
- la colonne d'un défi gardait sa position en défilant, et je l'ai vérifié à nouveau : 30 px avant, 30 px après un redessin.

Épreuves : 5 neuves (`tests/directSimplifie.test.mjs`, vues tomber) ; 6 anciennes réécrites pour la nouvelle forme.

**Pas encore fait** :
- **l'erreur fréquente** (« −3 + 5 = −8, 6 élèves · la poser à tous ») : le serveur ne garde pas encore les réponses fausses de l'heure pour le direct. C'est la prochaine version ;
- la **grille à 12 étapes** reste celle de la remarque 162.

## 209. Le direct : l'erreur que plusieurs élèves font en ce moment — 16 décembre

> Sur la maquette : « Erreur fréquente : −3 + 5 = −8 (6 élèves) · la poser à tous ». Seuil à trois élèves : « Ok ».

Sous la ligne de résumé du direct, une ligne ambre apparaît **dès que trois élèves au moins font la même erreur dans le dernier quart d'heure**. Par exemple : « Erreur fréquente · 3 élèves · −3 + 5 → −8 · Additions Mystères · 📺 Au tableau ».

« **La même erreur** » veut dire :
- soit l'exercice la reconnaît (pour l'addition des relatifs, par exemple « signe inversé »), même avec des nombres différents d'un élève à l'autre ;
- soit la même question et la même réponse fausse.

On compte des **élèves**, pas des essais : un élève qui se trompe dix fois ne fait pas une erreur de classe.

**📺 Au tableau** projette, en grand, la question, la réponse donnée (en rouge, avec une croix) et la bonne réponse (en vert). Rien n'est envoyé aux élèves : c'est toi qui expliques. J'ai remplacé « la poser à tous » de la maquette par ce geste, qui me semble plus juste — dis-moi si tu voulais autre chose.

Pour ne pas alourdir le serveur, le direct ne relit que les 400 derniers essais de la classe.

Mesuré par `tools/sondeErreurFrequente.mjs` (1440 et 390 px) :
- trois élèves de la classe d'essai envoient « −3 + 5 → −8 » ;
- la ligne paraît **5,3 s** plus tard sur le direct, **sans recharger** ;
- « Au tableau » montre la question, « −8 » et « 2 » ;
- 0 erreur de page.

Corrigé à la mesure : le trait barré sur « −8 » se confondait avec le signe moins ; c'est maintenant une croix et la couleur.

Épreuves :
- au serveur, 4 vérifications (deux élèves ne suffisent pas ; trois oui ; l'erreur nommée regroupe des questions différentes ; de bout en bout par la synchronisation), vues tomber en remettant le seuil à 2, puis en vidant la réponse ;
- 1 de plus dans `tests/directSimplifie.test.mjs`, vue tomber.

## 210. Refonte, troisième pas : la barre de « Préparer » dit ce qu'elle fait — 16 décembre

> « ca me chagrinne tous ces boutons » · « Je veux du très simple, ergonomique » · « on fait disparaitre les doublons, sauf le pdf »

La barre au-dessus du parcours était faite de quatorze carrés sans un mot. Il fallait le bouton « Que font ces icônes ? » pour la lire. Maintenant :

- **Ligne du titre** : le nom du parcours, puis **+ Exercice**, **+ Message**, **Nouveau** et ↶ Annuler.
- **Ligne des gestes** :
  - l'aperçu (téléphone, tablette, ordinateur) ;
  - **Mode et barème** ;
  - **Outils** (tes chapitres, l'accès aux jeux, les données, l'Espace d'essais) ;
  - **Présenter** ;
  - **▶ Tester** ;
  - **Donner à une classe ▾**. La flèche ouvre les deux autres façons de donner : **🔗 Lien Code Élève** et **🖨 Fiche PDF**.
- **Cachés, parce qu'ils faisaient doublon** :
  - « Que font ces icônes ? » : les boutons portent maintenant leur nom ;
  - « Mes parcours enregistrés » : c'est l'onglet **Mes parcours** de la colonne de gauche.
- **Au téléphone**, Mode et barème, Outils, Présenter et Nouveau reprennent leur icône seule. **Tester** et **Donner** gardent leur nom.

Mesuré par `tools/sondePreparerBarre.mjs` (1440 et 390 px) :
- « Donner ▾ » ouvre le lien Code Élève (« Partager « Parcours de la sonde » ») et la fiche PDF (« Fiche du parcours ») ;
- le menu se referme après un choix, et d'un clic ailleurs ;
- 0 erreur.

Boutons à l'écran : 46 → 43 à 1440 px, 27 → 24 à 390 px. Surtout, **chacun dit ce qu'il fait** au lieu d'être une icône à deviner.

**Pas encore fait** : le panneau d'aperçu à droite, avec ses onglets « L'étape » et « Le parcours ». C'est la version suivante. La fiche PDF y sera à son deuxième endroit.

Épreuves : 4 (`tests/preparerBarre.test.mjs`, vue tomber).

## 211. Refonte, quatrième pas : l'aperçu à droite de « Préparer » — 16 décembre

> « j'aimais bien l'apercu à droite pour le parcours » · « et donc quand on clique sur l'onglet parcours à droite de l'étape on voit l'apercu du parcour, c'est ca ? »

Un bouton **Aperçu** dans la barre ouvre un volet à droite, avec deux onglets.

**Le parcours** :
- « **Ce que l'élève vivra** » : la frise des étapes, avec ce qu'il faut réussir pour passer (« 11 sur 15 pour passer »), les messages, les cadeaux et les étapes facultatives ;
- le résumé de la séance ;
- **▶ Jouer la séance comme un élève** ;
- **🎓 Mode et barème** ;
- **📺 Présenter en grand** ;
- **🖨 Fiche PDF** — son deuxième endroit, comme tu l'as voulu. Le premier est sous « Donner ▾ ».

**L'étape** : quand tu ouvres une étape dans la liste, le volet passe sur elle. On y trouve :
- ses questions et ce qu'il faut pour passer ;
- **Voir sur** Téléphone, Tablette ou Ordinateur ;
- **👁 Voir cette étape** ;
- **⚙ Tous les réglages de l'étape**.

**Les doublons quittent la barre** : Mode et barème, Présenter et le choix de l'appareil vivent maintenant dans le volet. La barre se réduit à + Exercice, + Message, Nouveau, ↶, Outils, Aperçu, ▶ Tester et Donner à une classe ▾.

**Ce que l'aperçu n'est pas, et je préfère le dire** : un exercice qui tourne en miniature dans le volet. « Voir cette étape » l'ouvre en plein écran, dans l'appareil choisi, avec le même moteur que « Tester ». Faire jouer une activité dans 300 px aurait été une seconde façon de les afficher, et les deux auraient fini par diverger. Si tu tiens à la miniature, on en reparle.

Le volet reprend la place de celui qui existait déjà à droite :
- sur grand écran, il pousse la liste ;
- sur tablette, il glisse par-dessus ;
- au téléphone, il couvre l'écran.

Mesuré par `tools/sondeVoletApercu.mjs` à 1440, 768 et 390 px :
- la frise montre les trois étapes ;
- « Mode et barème » et « Fiche PDF » ouvrent leurs fenêtres ;
- ouvrir une étape passe le volet sur « L'étape » ;
- choisir « Téléphone » allume bien l'appareil ;
- « Voir cette étape » lance l'aperçu ;
- 0 erreur.

Boutons à l'écran, à 1440 px : **46 avant la refonte, 39 maintenant**, et la barre n'a plus que des mots.

Corrigé pendant la mesure : Mode et barème et Présenter revenaient dans la barre dès la première étape posée.

Épreuves : 2 de plus dans `tests/preparerBarre.test.mjs` (vues tomber).

## 212. Refonte, dernier pas : « Mes classes » dit où en est chaque classe — 16 décembre

> « Je ne mettrai pas mon emploi du temps. »

Chaque carte de classe porte maintenant une ligne sous son nom :
- **● 3 en ligne**, en vert comme « Le direct » de la barre du haut, quand des élèves sont là ;
- **Séance en cours : …** si une séance est imposée ;
- sinon **Dernière séance : … · 12 décembre** ;
- sinon « Aucune séance donnée pour l'instant ».

Sans emploi du temps, la liste ne devine pas « la prochaine classe » : elle dit ce qui est. Un clic sur la carte ouvre toujours la classe sur son direct.

Mesuré par `tools/sondeMesClasses.mjs` (1440 et 390 px) :
- avant : « Aucune séance donnée pour l'instant » sur les deux classes ;
- après avoir donné une séance et fait entrer un élève : « ● 1 en ligne · Séance en cours : Séance de la sonde » sur 6e B, et rien de changé sur 5e A ;
- 0 erreur.

Épreuve au serveur : la carte compte les élèves en ligne comme le bouton « Le direct », et porte la séance.

**Ce que la refonte n'a pas fait, et pourquoi** :
- **L'aperçu miniature** d'un exercice dans le volet de Préparer : il s'ouvre en plein écran (voir la remarque 211).
- **L'avancement par classe sur la carte** (« 12 ont fini ») : il demande de calculer l'avancement de chaque élève de chaque classe à l'ouverture de la liste. C'est ce que fait le direct d'une seule classe toutes les dix secondes, et je n'ai pas voulu le multiplier par six sans le mesurer sur OVH.
- Le « **la poser à tous** » de la maquette est devenu « 📺 Au tableau » (voir la remarque 209).

## 213. Préparer comme la maquette retenue, « En direct » toujours là — 17 décembre

> « ce que tu m'as proposé en maquette ne ressemble pas tout à fait à la version retenue que je trouvais vraiment chouette »
>
> « j'aimerai le bouton direct quand même même si il n'y a pas de direct, il n'y a pas de bouton vert, c'est tout »
>
> « et le tri switch en haut, je mettrais, Préparer / Mes classes / En direct »
>
> « dans le direct quand rien n'est en direct, on explique qu'il faut passer dans mes classes, mettre une séance en direct »
>
> « quand on met tester, il faut que l'on puisse voir le parcours et aussi le jouer la séance, pdf doivent être au dessus des étapes dans le tiroir de droite »

**La barre du haut** : **Préparer · Mes classes · En direct**, dans un groupe gris clair, compact et centré, comme sur la maquette. L'onglet allumé suit l'écran affiché.

**En direct** est toujours là :
- **vert**, avec la classe et le nombre d'élèves, dès que quelqu'un est en ligne ;
- **neutre** sinon. Il ouvre alors l'écran « **Rien en direct pour l'instant** », qui explique en une phrase comment lancer une séance, avec un bouton par classe qui mène directement à ses séances.

**Préparer**, rapproché de ★PreparerFinal :
- en haut, le titre, ↶ et deux petites icônes (Nouveau, Outils) ;
- **▶ Tester** en contour, **Donner à une classe ▾** en plein ;
- les étapes ont des rangées blanches à bord indigo et portent leur **durée** (« ≈ 1 à 3 min ») à côté du ✔ ; un message a son bord orange ;
- **+ un exercice** et **+ un message** sont sous la liste, avec la phrase « Les exercices s'ajoutent aussi depuis le catalogue » ;
- **le volet de droite est ouvert d'office** sur grand écran. On le replie d'un « › », et il s'en souvient.

**L'étape**, comme sur la maquette :
- en tête, Téléphone, Tablette ou Ordinateur, et « Présenter en grand » ;
- une case sombre « comme l'élève la verra », avec **▶ Voir comme l'élève** ;
- la fiche de l'étape : questions, « réussie à partir de », « compte dans la note », durée ;
- « Tous les réglages de l'étape ».

Sans étape ouverte, c'est la première qui s'y affiche.

**Tester** ouvre le volet sur **Le parcours**. Les gestes y sont **au-dessus** des étapes : ▶ Jouer la séance comme un élève, Mode et barème, Fiche PDF, Présenter en grand. Sur un parcours de 256 étapes, ils étaient tout en bas. Le bouton « Aperçu », qui faisait doublon avec Tester, est caché.

Mesuré au navigateur (1440 et 390 px) :
- « Tester » ouvre « Le parcours », avec « Jouer » en premier et les étapes en dernier ; « Jouer » lance la séance ;
- « En direct » sans personne ouvre « Rien en direct » ; le bouton de 6e B ouvre ses séances ;
- l'onglet allumé est bien Préparer, puis En direct, puis Mes classes, puis de nouveau Préparer ;
- 0 erreur.

**Pas encore fait** : le direct comme ★DirectFinal. C'est la version suivante :
- un en-tête de classe sur une ligne, sans doublons ;
- la grille colorée par défaut ;
- les actions d'un élève à côté de lui.

## 214. Le direct comme la maquette retenue, et la critique des maquettes appliquée — 17 décembre

Rémy, après ma critique de mes propres maquettes : « Il n'y a jamais 256 étapes, maxi 30. Évidemment remets les boutons. 4. Je suis d'accord. 5. Je suis d'accord mais il faut qu'elle soit accessible, et fais toutes tes suggestions sauf cas difficiles, car vraiment maxi 40 étapes. » Et, sur le volet : « le petit cercle de rétractation du tiroir de droite n'est pas tout à fait le même que sur ta maquette ».

**Le direct :**
- **l'en-tête de la classe tient sur une ligne** : ←, le nom, le code et la porte, et les onglets poussés à droite (64 px de haut au poste) ;
- **la grille est la forme par défaut dès qu'un élève a ouvert la séance** ; sans séance, ce sont les lignes. Un choix fait dans « Montrer » passe devant ;
- le bandeau dit « Ils font : … » ou « Pas de séance en cours » ; « rien depuis 40 h » ne s'écrit plus sous un élève absent.

**Les pastilles seulement quand l'état sort de l'ordinaire** : maison fermée, catalogue fermé, bac à sable fermé, étapes ouvertes, calculatrice, mot au tableau, chrono, jeu. Quand tout est ordinaire, il n'y a pas de rangée du tout. **Et tout reste accessible** : « Outils ▾ » commence par « Le catalogue · ouvert » (un clic le ferme) et « Les étapes · dans l'ordre », et chaque outil y dit son état.

**Un signe dans chaque case de la grille**, pas seulement une couleur : ✓ finie, ✗ à revoir, … en cours, ⏱ bien plus long que la classe, · pas encore.

**Sur tablette et téléphone (moins de 1 024 px), trois étapes seulement** : celle où travaillent le plus d'élèves, et ses deux voisines, avec « ‹ Étapes 1 à 3 sur 5 › » pour glisser. Une autre séance, et la fenêtre suit de nouveau la classe. Au poste, toutes les étapes.

**Le volet de Préparer :**
- les onglets « L'étape / Le parcours » sont deux étiquettes, l'active en indigo pâle, et « › » est un **carré de 32 px aux coins de 8 px, sur la même ligne**, comme la maquette ;
- **plus de case sombre** qui faisait semblant d'être un écran. Les neuf jeux qui ont une vraie photo (Star Multi, MultiKart, PRISMA, Bomber-Math…) la montrent ; pour les autres, il reste le bouton **▶ Voir comme l'élève**, qui ouvre la vraie étape.

Mesuré au navigateur :
- tools/sondeDirectSimplifie.mjs, 1440 et 390 px : aucune pastille au départ ; le catalogue fermé depuis le menu fait paraître « 📚 Catalogue fermé », rouvert, elle part ; grille par défaut avec « …3 s » dans la case en cours ; 0 erreur ;
- tools/sondeGrilleReduite.mjs : à 768 px, 3 colonnes « Étapes 1 à 3 sur 5 », puis « 2 à 4 » après « › » ; à 1440 px, les 5 ;
- tools/sondeVoletApercu.mjs : « › » de 32 × 32, rayon 8 px, sur la ligne des onglets ; « Voir comme l'élève » lance l'étape ; 0 erreur.

**Reste à faire, à valider d'abord** : le direct au téléphone, dessiné en maquette avant d'être codé.

## 215. Le direct au téléphone, l'étape du volet, et trois doublons de moins — 17 décembre

Rémy, devant la maquette du téléphone : « super pour téléphone ». Puis, sur une étape dépliée : « y a pas un doublon dans les réglages », sur le volet : « l'icône tablette, téléphone, ordinateur et à droite voir comme l'élève et en dessous le bouton présenter », et « ce que l'élève vivra c'est utile ?? ».

**Le direct au téléphone, comme la maquette validée :**
- la fiche d'un élève **monte du bas**, sur un fond assombri qui la referme, avec son prénom et une croix ; ses gestes vont par deux ;
- le bandeau n'a plus que **⏸ Pause et Outils ▾** : « Un mot à tous » et « Jeux de classe » passent en tête du menu (au téléphone seulement) ;
- la forme par défaut y est **la liste**, pas la grille, et chaque ligne porte un signe devant son score (✓ … ⏱).

**Préparer :**
- une étape dépliée ne redit plus **Aperçu** ni **Réglages** (l'œil et la roue sont sur la ligne), ni **la durée** (elle est à côté du ✔, qui dit maintenant si elle est mesurée ou estimée) ;
- l'onglet **L'étape** : tablette, téléphone, ordinateur en icônes, **▶ Voir comme l'élève** à leur droite, **📺 Présenter en grand** dessous ;
- l'onglet **Le parcours** perd la frise « Ce que l'élève vivra » : elle redisait la liste du milieu, ligne pour ligne. Il garde Jouer, Mode et barème, Fiche PDF, Présenter et le résumé.

Mesuré au navigateur :
- tools/sondeDirectSimplifie.mjs à 390 px : lignes par défaut, signe « … » ; la fiche en `position: fixed`, collée en bas (0 px), haut à 418 px ; la croix la referme ; bandeau « ⏸ Pause | Outils ▾ » ; le mot à tous part depuis le menu ; 0 erreur ;
- tools/sondeVoletApercu.mjs à 1440 px : la rangée appareils + « Voir comme l'élève », « Présenter » dessous ; « Voir » lance l'étape ; 0 erreur.

**Pas fait** : la barre du haut du site prend encore trois rangées (300 px) au téléphone, au-dessus du direct. C'est tout le site qu'elle touche ; à décider à part.

## 216. Le bouton « En direct » martelait le serveur — 17 décembre

> « Au secours, j'ai eu ip banned sur atout-math de la part d'ovh » — puis : « c'est bon, ça vient d'eux »

Le bannissement venait d'OVH. Mais en le cherchant, un vrai défaut est apparu.

**La cause, mesurée** (`tools/compteRequetes.mjs`, professeur sur le direct, un élève en séance, 60 s) : le bouton « En direct » appelait `/teacher/en-ligne` **64 fois par minute** au lieu de 4. Il devait demander toutes les 15 s ; mais un observateur relançait la question à chaque classe posée ou ôtée sur `<body>`, et le direct en pose à chaque battement. Au collège, tout le monde sort par la même adresse : OVH a vu une seule machine qui martelait le site. Le défaut datait de la v1438.

**La correction :**
- un plancher : jamais plus d'une question par tour de 15 s, quelle qu'en soit la raison ;
- l'observateur ne réagit plus qu'au passage en mode professeur ;
- un clic sur « En direct » pose une question fraîche, une seule, pour ouvrir la bonne classe.

**Après** : 3 appels par minute ; le professeur passe de 76 à 15 requêtes par minute, l'élève reste à 6. Une épreuve (tests/boutonDirect) garde le plancher et l'observateur ; vue tomber.

Une autre source possible : « 📶 Mesurer la réactivité du serveur » simule 25 tablettes jusqu'à 6 requêtes par seconde. Lancé sur le vrai site depuis le collège, il suffit aussi à faire bannir l'adresse.

## 217. Maison fermée, aucune séance en direct, et un bandeau qui ne le disait plus — 17 décembre

> « TRUC HYPER GRAVE. J'ai mis une séance en direct pourtant l'élève a eu ce message » (« C'est fermé pour le moment ») — « comment ça se fait qu'il se soit passé cela ? »

**Ce qui s'est passé** (déduit des deux captures et du code ; je n'ai pas le serveur) :
- la maison fermée ne laisse entrer qu'avec une séance **imposée** (« Mettre en cours ») ; c'est la règle demandée ;
- le serveur ne voyait aucune séance imposée sur la 6B : le bandeau du direct ne dit « Ils font : … » que dans ce cas. « Donner à une classe » rend une séance visible, il ne l'impose pas ;
- **et c'est moi qui avais retiré l'avertissement** : jusqu'à la v1444, le bandeau disait « Aucune séance imposée · en imposer une ». La v1445 l'a remplacé par « Ils font : Ordre - Graduation », qui se lit comme « c'est en cours ».

**La correction :**
- le bandeau dit **« Aucune séance en direct »**, et dessous « Ils travaillent sur « … », sans qu'elle soit imposée » ;
- un bouton vert **« ▶ Mettre « … » en direct »** impose la séance sur laquelle travaillent les élèves (retrouvée dans « Les séances » : l'identifiant de l'avancement est la copie de l'élève, et le serveur répondait 404 — mesuré) ;
- **maison fermée et rien d'imposé : une alerte rouge**, « Vos élèves voient « C'est fermé pour le moment » ».

Mesuré (tools/sondeMaisonSansSeance.mjs, la scène rejouée) : élève en séance, imposition ôtée, maison fermée → l'élève voit « C'est fermé pour le moment » ; le direct montre l'alerte et le bouton ; un clic → l'alerte part, le bandeau nomme la séance, et l'élève qui recharge **entre**. 0 erreur. Épreuve vue tomber.

**Reste à décider avec Rémy** : « Donner à une classe » devrait-il proposer « et la mettre en direct maintenant » ?

## 218. Les séances allégées, et un « Résumé » des bilans — 17 décembre

> « je trouve que les séances c'est hyper chargé. Il y a bcp de texte et pour les bilans, rajoute un bouton résumé qui dit ce qu'il faut réviser et ce qui est bien. Tu me maquettes cela » — puis, devant la maquette « Séances et bilans allégés » : « c'est bien mieux ».

**Les séances :**
- un seul bloc **« ● En direct »** : le nom de la séance, ses étapes, jusqu'à quand, et trois gestes, **Ouvrir le direct · Réglages ▾ · Arrêter** ;
- sous **« Réglages ▾ »**, replié : l'écran de séance, le retour du profil, « Ouvrir les profils », et « Gérer cette séance » (sa carte) ;
- sans séance en direct : « Aucune séance en direct — mettez-en une en direct ci-dessous » ;
- Session express et Épreuve d'automatismes : deux boutons ; leurs explications passent dans l'info-bulle ;
- chaque séance à faire porte un bouton vert **« ▶ Mettre en direct »** (c'était « mettre en cours ») ;
- « Déjà faites » est replié ; les phrases d'explication sous les titres sont parties.

**Les bilans :** un bouton **« ✦ Résumé »** en tête. La fenêtre dit :
- **À réviser en classe** : les notions fragiles chez au moins un tiers des élèves qui ont travaillé (et au moins trois), avec un conseil d'une ligne ;
- **Avec quelques-uns seulement** : les autres ;
- **Ce qui est bien** : les notions acquises, fragiles pour deux élèves au plus ;
- **À suivre de près** : sous 50 % de réussite, et ceux qui ne sont jamais venus ;
- et deux gestes, « Imprimer le bilan » et « Fiches de reprise… », qui passent par les vrais boutons du bilan.

Le calcul est pur, dans `js/core/bilanClasse.js` (`resumeDuBilan`), éprouvé sous Node ; rien de nouveau n'est demandé au serveur.

**Un défaut trouvé en mesurant** : des élèves avec 4 questions et 75 % étaient dits « jamais venus » (pas de connexion enregistrée), pendant que le tableau du dessous montrait leurs réponses. « Jamais venu » veut maintenant dire : ni connexion, ni une seule question — dans le résumé et dans le chiffre du haut.

Mesuré au navigateur :
- tools/sondeSeancesAllegees.mjs, 1440 et 390 px : le bloc et ses trois gestes, « Réglages ▾ » replié puis ouvert (écran de séance et profil visibles), aucun paragraphe sous les lanceurs ; 0 erreur ;
- tools/sondeResumeBilan.mjs : un élève fait 10 questions, une sur deux fausse ; « ✦ Résumé » ouvre la fenêtre (« Additionner des entiers — 1 élève » chez quelques-uns) ; « Imprimer le bilan » ferme la fenêtre et passe par le bouton du bilan ; 0 erreur, 0 fenêtre native.

**Pas fait de la maquette** : regrouper les quatre exports sous « Exporter ▾ ».

## 219. Les séances, deuxième passe : des pastilles, et rien qui bouge — 17 décembre

> « c'est pas clair et la mise en page se casse, fais mieux en maquette d'abord » — puis, devant la maquette « Séances v2 » : « oui ».

Le défaut de la 218 : « Réglages ▾ », ouvert, poussait tout le bloc et réordonnait ses gestes ; on ne savait plus ce qui était réglé sans ouvrir.

**Ce qui change :**
- le bloc « ● En direct » tient sur une ligne : le nom, « N étapes · s'ouvre toute seule chez les élèves jusqu'à… », et deux gestes, **Ouvrir le direct · ⏹ Arrêter** ;
- dessous, des **pastilles qui disent l'état** : « Plein écran chez les élèves : non ▾ », « Profil fermé : 1 h, puis dès une étape finie ▾ », « 🔓 Rendre les profils à tous ». Un clic ouvre une **bulle par-dessus** — la page ne bouge pas —, le choix met la pastille à jour tout de suite, un clic ailleurs la referme ;
- « Modifier cette séance » (repli) remplace « Gérer » ; dans la liste, « Modifier » ;
- les lanceurs sont annoncés « En fin d'heure : » ; « Aperçu » devient « Voir ses jeux » ;
- les titres disent ce qu'ils montrent : « Les autres séances de la classe », « Déjà faites par la classe ».

Mesuré au navigateur (tools/sondeSeancesAllegees.mjs, 1440 et 390 px) : la bulle « profil » ouverte, la ligne du dessous a bougé de **0 px** ; « dès une étape » choisi, la pastille dit « jusqu'à une étape finie » ; un clic ailleurs ferme la bulle ; 0 erreur, 0 fenêtre native. À 390 px, le deux-points de « Profil fermé : » tombait seul sous l'étiquette (la pastille était en flex) : elle se coupe maintenant comme un texte.

## 220. Trois « oui », et l'aperçu de l'étape dans sa petite fenêtre — 17 décembre

> Aux trois questions de la 219 : « 1 oui, 2. oui, 3. oui ». Puis, capture du volet « L'étape » à l'appui : « Et aussi on a toujours pas l'aperçu à droite » — « dans une petite fenêtre comme sur la maquette ».

**L'aperçu, dans le volet « L'étape » de Préparer.** Une première version posait une case sombre avec la première question écrite dedans, comme la maquette. Rémy, capture de l'aperçu épinglé du catalogue à l'appui : « tu as déjà qqch qui donne l'aperçu, c'est ça que je veux voir à droite quand on clique sur l'exercice mais en petit et on peut passer les questions ». C'est donc LE MÊME MOTEUR (`launchPreview`, celui du catalogue et de l'onglet Aperçu des réglages) qui tourne dans une fenêtre de 230 px, avec les réglages de l'étape, réduit par la même mesure que la vignette du catalogue ; dessous, ‹ « Question 2 sur 15 » « Question suivante » (« Relancer » pour un jeu, qui n'a pas de questions). Le volet se redessine à chaque geste sur la liste : la fenêtre survit au redessin tant que l'étape et ses réglages sont les mêmes, et le jeu s'arrête quand on replie le volet. La case fixe et son module sont retirés.

**1. « Donner à une classe »… et la mettre en direct.** Sur chaque classe cochée du panneau, « ▶ Mettre en direct » (la même route que dans Les séances) ; une fois fait, « ● En direct — elle s'ouvre toute seule chez les élèves, jusqu'à demain matin ». Et le message de « Donné à 6e B » le rappelle. C'est la confusion de la 217 — une séance donnée, jamais imposée, maison fermée — qui se règle à l'endroit même où l'on donne.

**2. « Exporter ▾ ».** Les quatre exports du bilan (imprimer, tableur, fiches de reprise, pages parents) dans un menu, à droite des onglets comme sur la maquette, et dans TOUS les onglets — ils lisent la classe, pas l'écran. Il s'ouvre par-dessus, se ferme sur un choix ou un clic ailleurs. Le « Résumé » continue de cliquer les vrais boutons.

**3. La barre du haut au téléphone.** 153 px en trois rangées à 390 px — la règle qui l'avait ramenée à deux s'était fait reprendre vingt pixels. On ne gratte plus : le groupe du logo a une base nulle et partage la ligne avec les icônes. 103 px, deux rangées, « AtoutMath » entier jusqu'à 360 px.

**Trouvé en mesurant** : le tableau du bilan disait encore « (jamais venu) » d'élèves qui avaient répondu à quatre questions. La règle de la 218 — ni connexion, ni une seule question — y est maintenant aussi.

Mesuré au navigateur :
- volet « L'étape », cinq exercices (tools/tmp/vap3.mjs) : Additions « Question 1 sur 15 → 2 sur 15 », « 10 + 4 » puis « 10 + 1 » ; Pythagore, le triangle MNP puis EFG ; Chasse au chiffre, deux nombres différents ; Bomber-Math tourne, « Relancer » ; 0 erreur ;
- tools/sondeDonnerEnDirect.mjs : maison fermée, l'élève lit « C'est fermé pour le moment » ; le professeur coche 6e B, clique « ▶ Mettre en direct » ; la ligne dit « ● En direct » ; l'élève qui recharge entre dans la séance ; 0 erreur ;
- « Exporter ▾ » dans le vrai bilan : menu ouvert, la ligne du dessous bouge de 0 px ; le CSV se télécharge et le menu se ferme ; présent dans « Par séance » ; Résumé → Imprimer télécharge le PDF ;
- barre du haut : 153 → 103 px à 390, 103 px à 360, titre entier (76 sur 76 px).

## 221. L'aperçu du volet, à la bonne échelle et selon les réglages — 17 décembre

> Capture du volet, « 21 est-il divisible par 3 ? » avec Oui et Non l'un sous l'autre : « fais que ce soit bien proportionné (donc comme si on voyait en petit un écran plus grand) et aussi que ça respecte les réglages (QCM2, QCM4, etc). »

**Les proportions.** La v1450 mesurait le CONTENU de l'exercice et le recadrait dans les 330 px du volet : l'exercice se disposait pour un écran de 330 px (boutons empilés, énoncé énorme). Maintenant l'exercice se dispose dans un écran de VRAIE taille — 1024 × 640 sur ordinateur, 1024 × 768 sur tablette, 390 × 780 au téléphone, selon l'icône choisie en tête du volet —, dans la boîte même du jeu (`.canvas-area`, qui range l'exercice selon sa propre taille), et c'est l'écran entier qu'on réduit d'un seul facteur. On voit donc l'écran de l'élève en petit.

**Les réglages.** La forme de chaque question vient de la grille de l'étape (`grilleDeLApercu`, le même calcul que la grille des réglages) et s'impose à cette question seule, comme dans l'onglet Aperçu des réglages. Sous la fenêtre : « Question 6 sur 15 · Clavier ».

Mesuré au navigateur (tools/tmp/vap4.mjs) : Additions, questions 1 à 3 « QCM 2 », 4 et 5 « QCM 4 », 6 à 15 « Clavier » avec le pavé à droite de la question ; « Divisible » : Oui et Non côte à côte ; au téléphone, l'écran étroit et haut, réduit dans 340 px ; 0 erreur.

**Reste à voir avec Rémy** : pour « Divisible, oui ou non ? », la grille annonce « QCM 4 » à partir de la question 2, alors que l'exercice n'a que deux réponses possibles. C'est le même calcul que la grille des réglages, donc on ne l'a pas changé sans lui.

## 222. Le lot des améliorations : Donner, l'escalier, les bilans, le téléphone, l'aperçu — 17 décembre

> Aux idées d'amélioration : « Aperçu : pas bête, pour le 1, et peut-être mettre le device non ? → maquette. 4. Oui. Donner : oui pour les 3. Bilans : oui pour les 3. Téléphone : oui pour les deux. Question en suspens, oui bien vu. » Puis, sur la maquette : « pour la maquette en petit, on met bien le device mais en grand pas besoin de voir le contour, au final c'est comme si on appuyait sur voir comme l'élève ».

**L'escalier des exercices à deux réponses.** La grille annonçait « QCM 4 » puis le clavier dans la marche « divisible » de « Divisible, oui ou non ? », où l'élève ne voit que Oui et Non. Le plafond des propositions était celui de tout l'exercice (trois marches, dont une à quatre réponses). Chaque marche dit maintenant ce qu'elle sait faire (`formesDeLaMarche`, configUI.js) : la marche Oui/Non reste en QCM 2, les deux autres gardent QCM 2 → 4 → clavier.

**Donner à une classe.**
- Remplacer une séance en direct se demande, en la nommant : « 6e B est en direct sur « Relatifs ». La remplacer par « … » ? ».
- Maison fermée et rien en direct : l'alerte rouge est dans le panneau, sur la ligne de la classe.
- « ⏰ à une heure… » : la séance se met en direct toute seule à l'heure choisie (demain 8 h 30 proposé), jusqu'au lendemain matin ; « annuler » la retire. Au serveur, trois colonnes de `classes` ; le premier élève qui se synchronise après l'heure l'allume (`allumerLaSeanceProgrammee`, appelée par `imposeEncoreValide`), compte à rebours et profils remis comme pour « Mettre en direct ».
- Le panneau relit les classes à chaque ouverture : un souvenir de quinze secondes ne voyait pas la séance qu'on venait d'imposer.

**Les bilans.**
- « Exporter ▾ » commence par l'export de l'onglet ouvert : le bilan de la séance (Par séance), le tableau des automatismes, le journal des connexions (CSV, depuis les données), les notes Pronote de chaque QCM ; « Toute la classe » dessous.
- Le Résumé : « ⚡ La réviser maintenant » sous chaque notion à réviser — une séance express de trois exercices calmes de la notion, cinq questions chacun, donnée et mise en direct.
- « Jamais venu » : sans connexion notée, la dernière réponse en tient lieu, au serveur.

**Le téléphone.** L'étoile du professeur passe dans le menu ⋯ (« Mes étoiles ») ; l'en-tête de classe reste collé en haut et se replie en une ligne dès qu'on défile (117 → 55 px), l'onglet ouvert en vue.

**L'aperçu du volet.** La petite fenêtre a le contour de l'appareil choisi (moniteur, tablette, téléphone) ; un clic dessus est « ▶ Voir comme l'élève », en grand, sans contour.

**Pas fait : les jeux lancés par le robot dans l'aperçu.** Mesuré : Bomber-Math vit dans une racine d'ombre, MultiKart n'a pas de bouton « Jouer », Le Pousseur n'a que « Recommencer ». Il n'y a pas de geste commun ; c'est un travail jeu par jeu, à décider avec Rémy.

Mesuré au navigateur :
- tools/sondeDonnerProgrammer.mjs : confirmation nommant « Relatifs », puis « ● En direct » ; alerte maison fermée ; heure proposée 2026-12-18T08:30, « ⏰ En direct demain à 8 h 30 », annulée ; programmée à +4 s, l'élève passe de « C'est fermé » à la séance ; 0 erreur ;
- php tools/testApi.php : heure passée refusée, heure à venir gardée, rien avant l'heure, allumée par le premier élève après ;
- tools/sondeBilansLotB.mjs : menus par onglet, CSV des connexions téléchargé, ⚡ → l'élève entre dans « Révision — Additionner des entiers », aucun « jamais venu » à côté de questions ; 0 erreur ;
- aperçu : moniteur 339 × 218, téléphone 186 × 368 ; le clic ouvre « 25 est-il divisible par 3 ? » en grand ; en-tête replié 55 px à 390 px.

## 223. Les jeux de l'aperçu joués par le robot, et l'orientation de l'aperçu — 17 décembre

> « oui commence par Bomber-Math et MultiKart et pour la vue, on n'a pas l'orientation de la tablette et du téléphone »

**L'orientation.** Un bouton « ⟲ » à côté de Tablette et Téléphone tourne l'appareil, dans la petite fenêtre du volet comme dans « Voir comme l'élève ». Il se retient d'une séance à l'autre. La tablette est maintenant en portrait par défaut (768 × 1024) ; l'ordinateur ne tourne pas.

**Bomber-Math joué par le robot.** Dans l'aperçu, la partie démarre seule et le robot joue avec les touches d'un élève (`js/games/bomberMathRobot.js`) : il ne fait sauter que les caisses valides, fuit le souffle de ses bombes, va au portail quand il s'ouvre, et relance une partie après la dernière vie. Le calcul est pur et s'éprouve sous Node (tests/robotBomber.test.mjs).

Trois défauts trouvés en le regardant jouer :
- l'arène ne montrait que trois cases au milieu d'un écran vide : le jeu se mesurait par `getBoundingClientRect`, qui rend la taille RÉDUITE par l'aperçu ; il se croyait au téléphone. Il se mesure maintenant à sa taille de mise en page (`offsetWidth`) ;
- le robot s'arrêtait dès que son centre passait la ligne, le corps encore à moitié dans la flamme : il juge maintenant toutes les cases que son corps touche, et attend au centre de sa case ;
- il posait sa bombe loin de tout abri, ou fuyait par une flamme encore allumée : l'abri est à cinq cases au plus, la fuite contourne les flammes, les monstres ont deux cases de marge.

**MultiKart** avait déjà son pilote : dans l'aperçu, le kart roule et répond seul.

Mesuré au navigateur (volet de Préparer, 1440 × 1000) :
- orientation : tablette 277 × 362 → 339 × 260, téléphone 186 × 368 → 339 × 190, « Voir comme l'élève » en paysage 820 × 400 ;
- Bomber-Math : 13 × 11 cases visibles ; la partie passe au stage 2 en 24 s, puis au stage 3 ; blessures sur une minute et demie : 5 ou 6 avant les retouches (4 par une flamme), 4 après (1 par une flamme) ;
- 0 erreur de page.

## 224. Trois écrans relus : Préparer, Mes classes, la fiche d'une classe — 17 décembre

> Sur trois captures : « qu'en penses-tu ? », puis, la liste faite : « fais tout ».

**Préparer.**
- La pastille de réglage affichait le code enregistré : « ⚙ Répartition : 5:2,7:4/2,3:k/42 ». Elle dit maintenant ce que l'élève rencontre : « ⚙ Aide : QCM 2 → QCM 4 → clavier » (`direLaRepartition`, core/aide.js) ; les frises retouchées marche par marche se disent « Aide réglée marche par marche ».
- Le nom de l'exercice passe avant la pastille : le titre garde sa largeur, la pastille prend la place qui reste et se replie en « ⚙ … » (texte entier en bulle). Elle se pose entre le titre et la durée, qui garde sa colonne.
- Le nom du parcours prend la largeur de son texte (« Séance 6 ème avant les vacances » entier).
- L'étape montrée dans l'aperçu se met en vue dans la liste quand l'aperçu change.
- La palette d'auteur repliée devient translucide et reprend sa couleur au survol ; on ne la déplace pas, c'est toi qui l'as posée là.

**Mes classes.**
- « ● En direct » en vert sur la carte d'une classe en direct, avec le nombre d'élèves en ligne.
- La maison : 🏠 en vert quand elle est ouverte, 🔒 en rouge quand elle est fermée ; le clic change l'état, la bulle le dit.
- « ⏸ en pause » a sa bulle : les élèves voient un écran d'attente et ne peuvent pas répondre.
- Les cartes se rangent : en direct d'abord, puis par nom (4A, 4C, 6A, 6B, 6E, Famille).
- « Bonjour DEVODDERE ! » devient « Bonjour Devoddere ! » ; un nom de compte « DUPONT Marie » dit « Bonjour Marie ! ».

**La fiche d'une classe.** « Modifier cette séance » passe au bout de la rangée des réglages ; « Voir ses jeux » prend la voix de ses voisins ; « Les élèves » n'a plus l'air désactivé (plus d'opacité, un filet le sépare).

Mesuré au navigateur (tools/sondeRetouches224.mjs, 1440 px) :
- pastille « ⚙ Aide : QCM 2 → QCM 4 → … », « 2. Divisible, oui ou non ? » entier (168/168 px) — avant : « 2. Divisible, oui ou no… » ;
- nom du parcours : 361 px de texte dans 361 px de champ ;
- l'étape 12 hors de la liste, puis l'aperçu redessiné : elle revient en vue ; avec l'ancien builder.js, elle restait cachée (tools/avantApres.mjs) ;
- « ● En direct Relatifs », « Bonjour Rémy ! », maison ouverte en vert, « Modifier » dans la rangée des réglages, opacité de « Les élèves » : 1 ; 0 erreur de page.

## 225. Prévenir le professeur quand l'élève quitte la page — 17 décembre

> « j'ai eu cela : L'élève est prévenu dès le départ : s'il change d'onglet ou quitte la page, son enseignant le verra. C'est possible ça ? » — puis, les limites dites : « tu le mets en option ».

**Le réglage.** Dans « Mode & barème », sous le robot : « Me prévenir quand l'élève change d'onglet ou quitte la page ». Éteint par défaut, dans les trois modes ; il voyage avec la séance (code court `so`), et un parcours qui ne l'allume pas garde son empreinte.

**Chez l'élève.**
- La carte de la séance le dit avant tout : « Quitter la page ou changer d'onglet est signalé au professeur. »
- Au lancement, une fenêtre : « 👀 Si tu changes d'onglet ou quittes cette page pendant la séance, ton professeur le verra. » — « J'ai compris ». Une fois par séance et par jour.
- Chaque sortie de deux secondes au moins (page cachée, ou fenêtre qui perd la main) part au journal avec sa durée (`sortie_page`, js/core/sortiesDePage.js). Une page fermée ou rechargée pendant la séance compte au retour.

**Dans le direct.** « ↗ 2 sorties » à côté du prénom (liste et grille) ; la bulle : « 2 sorties · 1 min 40 hors de la page pendant cette séance. Un indice, pas une preuve : une notification ou une tablette en veille comptent aussi. » Le compte suit le chemin des pauses de lecture (remarque 165) : journal → projections (JS et PHP) → avancement → direct.

**Les limites, dites aussi dans le réglage.** On sait qu'il est sorti, jamais ce qu'il a fait ailleurs ; ni un téléphone sous la table ni une seconde fenêtre regardée sans clic ne se voient.

Mesuré au navigateur (tools/sondeSortiesDePage.mjs), élève par sa porte :
- avec l'option : la carte le dit, l'avertissement s'ouvre au départ, une sortie de 3,2 s est notée (3204 ms), une de 0,6 s ne l'est pas ; le direct montre « ↗ 1 sortie » ;
- sans l'option : rien sur la carte, pas d'avertissement, aucune marque ;
- la sortie est ANNONCÉE à la page comme le fait le navigateur (`visibilitychange`) : Chromium sans écran laisse un onglet « visible » même quand un autre passe devant (mesuré) ;
- 0 erreur de page.

## 226. Le tri « du plus récent », les parcours supprimés qui reviennent, le direct programmé — 17 décembre

> « 2 choses à corriger. Le tri par récent ne fonctionne pas. Ce serait bien que dans le direct, si un direct est planifié, on puisse le voir » — puis : « et certains parcours que j'avais supprimés sur un autre poste reviennent ici ».

**Le tri.** Deux causes, mesurées (tools/sondeTriRecent.mjs) :
- « Tout sur papier », recalculé par le logiciel à chaque démarrage, recevait l'heure du démarrage : il passait toujours en tête. Il garde maintenant sa date (`updateTeacherPath(…, { garderLaDate: true })`).
- un parcours redescendu du serveur sans date dans son enveloppe recevait l'heure du chargement : toute la bibliothèque disait « aujourd'hui », et le tri n'avait plus rien à départager. Il prend la date du serveur (`updated_at`).
Avant : Tout sur papier, Gamma, Beta, Alpha. Après : Gamma, Beta, Alpha, Tout sur papier.

**Les parcours supprimés qui reviennent.** Mesuré (tools/sondeParcoursRessuscite.mjs) : le collège jette un parcours et vide sa corbeille ; la maison, qui l'avait reçu, le gardait pour toujours — le serveur ne le nommait plus nulle part, il ne pouvait donc pas le lui dire. Chaque poste sait ce qu'il a déjà échangé avec le serveur : un parcours qu'il a envoyé et que le serveur n'a plus (ni vivant, ni à la corbeille) a été effacé ailleurs, il l'oublie à son tour. Un parcours jamais envoyé (fait hors ligne) n'est pas touché ; une liste vide au serveur n'efface rien. Avant : encore chez la maison ; après : oublié, « À garder » toujours là.

**Le direct programmé se voit.** La fiche de la classe porte maintenant le direct programmé (`programme`), et il se dit : « ⏰ « Les relatifs » se mettra en direct demain à 8 h 30 » — dans le bandeau du direct, dans Les séances, sur la carte de la classe et sur l'écran « Rien en direct ». Mesuré (tools/sondeDirectProgramme.mjs) aux trois premiers endroits ; 0 erreur de page.

## 227. Un élève test par classe : voir ce que voit l'élève — 17 décembre

> « je sais ce qui manque c'est un élève test par classe, la possibilité de voir ce que voit l'élève d'une classe […] ça peut s'ouvrir en popup ou en plein écran » — puis, au choix de l'ouverture : « Les deux et en plus une sorte d'écran virtuel qui se met au-dessus et qu'on peut redimensionner et qui peut rester sur l'écran ». Au direct : « Oui, marqué « test » ».

**Un vrai élève, qui ne compte nulle part.** Chaque classe a son « Élève-test » (colonne `est_test`), créé à la première demande. Il entre par la vraie porte (`/login`), avec un code que le serveur refait à chaque ouverture : l'ancien ne sert plus. Il est écarté de l'effectif, de la liste, du bilan, de la ligue, des cartes, des équipes, des codes refaits et du rattachement par prénom. Au direct, il paraît en dernier, marqué « test », et ne compte pas dans « en ligne sur 6 ».

**Le professeur reste professeur.** L'espace de l'élève test (`?eleveTest=<classe>`) range tout à part : chaque clé porte son préfixe (rangement, magasin, canal du journal), et « repartir de zéro » n'y vide que les siennes (js/core/espaceEleveTest.js, premier module chargé). Les deux sessions vivent donc dans le même navigateur.

**« 👁 Voir comme un élève »**, dans l'en-tête de la classe, l'ouvre de trois façons :
- **écran flottant** : au-dessus de tout, déplaçable par sa barre, redimensionnable par son coin ; il garde sa place et sa taille, et RESTE quand on passe dans Préparer ou au direct ;
- **plein écran**, dans la page (et le flottant y bascule par ⤢) ;
- **nouvelle fenêtre**.
« Remettre à zéro » efface l'élève test et tout ce qu'il a fait.

Mesuré au navigateur (tools/sondeEleveTest.mjs) :
- le flottant montre « Bonjour Élève-test ! » et la séance de la classe ; déplacé de 400 px ; toujours là dans Préparer ; plein écran 1440 × 900 ; nouvelle fenêtre ouverte sur l'espace de l'élève, le code retiré de l'adresse ;
- après tout cela, la page rechargée est toujours celle du professeur ;
- 0 erreur de page, 0 fenêtre native.
API (tools/testApi.php) : billet, entrée, un seul par classe, ancien code refusé, absent de la liste, « test » au direct, refusé à un élève, remise à zéro.

## 228. « Lancer le tutoriel » du Plateau, envoyé à toute la classe — 18 décembre

> « ah d'accord par contre si je lance le plateau tel quel, il n'y a pas d'entraînement » — puis : « tu me rajoutes juste une option lancer le tutoriel pour le jeu ».

La leçon pas à pas du Plateau (remarque 194) n'arrivait que par une étape de parcours. Lancée depuis **Jeux de classe**, la partie ouvrait directement le terrain.

**Dans le pilotage du Plateau, un bouton « 📘 Lancer le tutoriel »**, à côté de « Lancer à la classe ». Il envoie à toutes les tablettes la même leçon que l'étape : la règle, « 7 × ? = 56 », la prise du 56 avec Léo, le 45 qu'on ne peut pas prendre, puis huit manches seul et sans chrono. Il prend l'opération et les tables réglées juste au-dessus.
- Le tutoriel emprunte le rail des jeux de classe (type `lecon`) : chaque élève le suit seul, sans pion ni monde au serveur, donc sans aucune requête de plus que son battement habituel.
- Pendant qu'il est ouvert, le pilotage le dit et propose « ■ Fermer le tutoriel ».
- **« Lancer à la classe » referme le tutoriel** sur chaque tablette et ouvre la vraie partie.

Mesuré (tools/sondeTutorielPlateau.mjs), professeur et élève dans deux navigateurs :
- l'élève, entré par sa porte, reçoit la leçon (« Leçon 1 / 7 ») 9 à 10 s après le clic ;
- le professeur voit « ■ Fermer le tutoriel » ;
- « Lancer à la classe » : la partie s'ouvre chez l'élève 12 s plus tard, et la leçon a disparu ;
- 0 erreur de page, 0 fenêtre native.
Épreuves : tests/tutorielPlateau.test.mjs (vue tomber : sans la fermeture, la partie ne s'ouvrirait jamais), 2 vérifications de plus dans testApi.php.

## 229. Quitter un jeu de classe : un bouton qu'on voit, dans chaque jeu — 18 décembre

> « on ne peut pas quitter la course » — « non je n'ai pas vu le bouton quitter la course, peut-être trop discret » — « revérifie pour les jeux ».

Revérifié écran par écran :
- **Sprint** : un « Quitter la course » gris sur fond de nuit, en petits caractères. Il existait, personne ne le voyait.
- **MultiKart** et **Star Multi** : **aucune sortie** pendant la partie. Seul le bouton de l'écran de fin fermait le jeu.
- **Plateau** : une croix « × » grise dans le bandeau.
- **Tutoriel du Plateau** (remarque 228) : aucune sortie.

**Une seule sortie pour tous** (`js/ui/sortieDuJeu.js`) : une pastille blanche à bord rouge, « ✕ Quitter la course / la mission / la partie / le tutoriel », de 44 px de haut, au même endroit d'un jeu à l'autre. Elle est en haut à gauche, ou à mi-hauteur quand le haut est pris par le jeu (Sprint, MultiKart, Star).
- **Elle demande avant de sortir** : « Tu ne pourras pas revenir dans cette partie. Quitter / Rester ». Une partie quittée ne se rouvre pas sur l'ardoise, et un doigt qui frôle le bouton en pleine course ne doit pas coûter la partie. Sans réponse, la question s'efface au bout de 6 s. Le tutoriel sort sans question : il n'y a rien à perdre.
- La question se pose dans la pastille elle-même : la fenêtre de confirmation du site s'ouvrirait derrière le voile du jeu.

Mesuré (tools/sondeSortieDesJeux.mjs), le professeur lance chaque jeu, l'élève entre par sa porte, à 1366 px puis à 390 px :
- Plateau, tutoriel, MultiKart, Star, Sprint : la pastille se voit (rien ne la recouvre au centre), la question s'affiche, « Quitter » ferme le jeu, et il ne s'est pas rouvert 12 s plus tard ;
- en haut à gauche, elle couvrait la place dans MultiKart et l'escadron dans Star : les deux passent à mi-hauteur ;
- 0 erreur de page, 0 fenêtre native.
Épreuve : tests/sortieDesJeux.test.mjs (vue tomber : MultiKart sans sa sortie).

## 230. Après un jeu de classe, l'élève reprend là où il en était — 18 décembre

> « quand on fait un jeu de classe, il faut que l'élève reprenne à l'endroit dans l'exercice »

Mesuré d'abord (tools/sondeJeuPendantExercice.mjs) : un élève à la question 3 sur 10, le professeur lance le Plateau, l'élève joue, le professeur arrête.
- **La question l'attendait déjà** : « 3 / 10 », la même question, avant et après. Le jeu se pose par-dessus l'exercice sans le fermer.
- **Mais son chrono, lui, tournait sous le jeu** : 35 s avant l'annonce, 22 s à l'ouverture, et il continuait de descendre pendant la partie. Une question chronométrée aurait été comptée fausse pendant que l'élève jouait.
- **Et l'écran de fin ne proposait que « ✕ Quitter la partie »**, qui demandait encore « Tu ne pourras pas revenir » d'une partie terminée.

Corrigé :
- **Le chrono de l'exercice s'arrête** tant qu'un jeu de classe est à l'écran, et pendant les douze secondes du compte à rebours qui l'annonce. Il repart quand l'élève revient.
- **La partie finie, la sortie devient « ✓ Reprendre mon travail »** (verte, sans question), dans le Plateau, MultiKart, Star et le Sprint.

Remesuré : chrono à 35 s avant, 29 s à l'ouverture du jeu (les quelques secondes où la tablette ne sait pas encore qu'un jeu arrive, l'élève travaille encore), puis 29 s huit secondes plus tard ; après le jeu, la même question « 3 / 10 », et le chrono repart (25 s, puis 22 s) ; 0 erreur.
Épreuve : tests/repriseApresJeu.test.mjs (vue tomber : sans la garde, le chrono décompte).

## 231. Le direct pendant un jeu de classe : les équipes en grand, et les jeux sur toute la largeur — 18 décembre

> « dans les jeux de classe, j'aimerais bien voir les équipes ou l'arbre d'opposition selon le mode (et on voit leur score) » — « quand on choisit les jeux de classe, on n'est plus obligé de voir le tableau du direct » — « et toujours la possibilité de voir la course en grand » — « ok pour les 3 » — puis : « jeu de classe quand ça s'ouvre ça n'occupe pas tout l'écran comme on avait dit ? »

Premier des trois lots retenus sur maquette : le direct en mode jeu, et le suivi par équipes (Plateau, Star Multi). Le suivi des courses, l'arbre du Défi et la bulle « Encourager » viennent au lot suivant ; le chrono et le tableau en grand, au troisième.

**Les jeux de classe prennent tout l'écran.** Dès qu'on ouvre « 🎮 Jeux de classe », la galerie puis le pilotage du jeu s'étalent sur toute la largeur, à la place de la liste des élèves. Avant, c'était une colonne de 400 px à droite.

**Pendant une partie, le suivi remplace la liste**, au-dessus du pilotage :
- les deux équipes face à face, leur score en grand, la barre de qui mène (« Bleus devant de 21 ») ;
- chaque élève avec ses points et sa barre, les meilleurs en haut ;
- un élève qui ne bat plus depuis 15 s (page fermée, onglet quitté, réseau perdu) passe en gris avec « ⏸ 29 s », et une ligne d'alerte le nomme.

**L'interrupteur « 🎮 Jeu ⇄ 👥 Élèves »**, dans le bandeau, ramène la liste d'un clic ; une pastille rouge y compte les élèves qui ont décroché. Le choix vaut pour la partie en cours : la suivante rouvre sur le jeu.

**La partie finie**, le résultat reste une minute (« 🏆 Les Bleus gagnent, 86 à 65 », les trois meilleurs) avec « ✓ Les élèves ont repris leur exercice » ; puis la liste revient d'elle-même, ou tout de suite par « maintenant ».

**Les grands écrans restent** : « 👁 Voir la partie » (Plateau, Star) et la course projetée, à côté de « Arrêter ».

Au serveur, le résumé du jeu que lit le professeur donne maintenant chaque joueur (équipe, points, ce qu'il a fait perdre, mètres et arrivée pour une course, âge de son dernier battement) ; les tablettes n'en reçoivent rien de plus.

Mesuré (tools/sondeSceneDuJeu.mjs, pour le Plateau puis Star), professeur et élève dans deux navigateurs :
- au lancement, le direct passe sur les équipes, Tom dans la sienne ;
- « 👥 Élèves » ramène la liste, « 🎮 Jeu » les équipes ;
- l'élève ferme sa page : « Bernard Tom ne joue plus depuis 29 s », pastille « 1 » ;
- à l'arrêt, le résultat ; « maintenant » ramène la liste, l'interrupteur disparaît ;
- la galerie et le pilotage occupent 1388 px sur 1440 (avant : 400) ;
- 0 erreur, 0 fenêtre native.
Une alerte rouge était illisible (le rouge « danger » du thème est plein) : ses teintes sont écrites en dur.
Épreuves : tests/suiviDuJeu.test.mjs (vue tomber : sans l'âge du battement, personne ne décroche), une vérification de plus dans testApi.php.

**Ajouté en cours de route** — « pour les jeux de la classe, prends la même place pour chaque et tu peux peut-être inclure la ligue » :
- toutes les cartes de la galerie ont la même taille (le Défi prenait toute une rangée) : 263 × 235 px chacune à 1440 px, 161 px de large à 390 px ;
- **La Ligue** a sa carte (emblème 🏆, « Des duels quand on veut, pendant des semaines »), qui ouvre son panneau comme les autres jeux ; elle reste aussi dans « Outils ».
Deux anciennes épreuves lisaient une fenêtre de caractères que l'ajout débordait : l'une a vu son texte raccourci, l'autre sa borne portée de 2 400 à 3 000 caractères (elle le prévoit).

## 232. Les courses suivies dans le direct, et un mot d'encouragement qui arrive dans le jeu — 18 décembre

> « si je clique sur un élève, je peux l'encourager » — « et toujours la possibilité de voir la course en grand, le sprint etc » — « oui » (deuxième lot)

Deuxième des trois lots du direct en mode jeu.

**MultiKart et le Sprint ont leur suivi**, comme le Plateau et Star :
- un classement vivant : chaque coureur sur sa piste, sa place, ses mètres (Sprint) ou son pourcentage du circuit (MultiKart) ;
- les arrivés passent en vert, en tête, rangés par temps, avec 🥇🥈🥉 ;
- un coureur qui ne bat plus depuis 15 s est nommé dans l'alerte ; un arrivé, qui ne bat plus parce qu'il a fini, ne l'est pas ;
- à la fin, « Lucas gagne la course, en 38,4 s » et le podium, ou « Course terminée, personne à l'arrivée ».

**Le Défi qui tourne prend lui aussi toute la place**, avec son classement, ses duels ou son arbre, et l'interrupteur « 🎮 Jeu ⇄ 👥 Élèves ».

**La bulle « Encourager ».** Un clic sur un élève (dans une équipe ou dans une course) ouvre une bulle à côté de son nom :
- ce qu'il fait (« 73 m · 1er sur 4 », « rien depuis 29 s ») ;
- quatre mots tout faits qui changent avec la situation : « 💪 Allez, tu peux ! » pendant la course, « 🏆 Bravo, champion ! » au premier arrivé, « 💪 Reviens dans la partie ! » à celui qui a décroché ;
- ou une phrase à soi, et « Envoyer ».
La bulle vit hors du suivi : le battement de dix secondes la laisse tranquille pendant qu'on écrit.

**Côté élève, le mot s'affiche DANS le jeu.** La fenêtre ordinaire du mot s'ouvrait sous le voile du jeu, et l'élève ne l'aurait vue qu'après la partie. Pendant un jeu de classe, c'est maintenant un bandeau blanc « TON PROFESSEUR — 💪 Allez, tu peux ! », au-dessus de tout, qui ne met pas le jeu en pause. Il s'efface seul au bout de 6 s, ou au toucher. Le mot est marqué lu tout de suite. Dans le Sprint, il se pose sous la question, pour ne pas couvrir les scores.

**Réparé au passage** : le bouton « Fermer » de la course projetée du Sprint avait perdu son style en remarque 229, en même temps que l'ancien bouton de l'élève. Il a retrouvé sa place en haut à gauche.

Au serveur, le résumé du jeu donne aussi la distance de MultiKart, qui se range dans une autre colonne que celle du Sprint.

Mesuré (tools/sondeCourseEtEncourager.mjs, pour MultiKart puis le Sprint), professeur et élève dans deux navigateurs :
- le suivi de la course paraît (« 0 arrivé sur 1 · Bernard Tom · 1 % ») ;
- un clic sur Tom ouvre la bulle ; « 💪 Allez, tu peux ! » part, « Mot envoyé à Bernard Tom. » ;
- l'élève, dans son jeu, voit le bandeau en 5 s au plus, et c'est bien le bandeau qui est au premier plan (et non le voile du jeu) ;
- aucune fenêtre « Message » cachée sous le jeu ;
- la fin dit le résultat ; 0 erreur, 0 fenêtre native.
Le Défi lancé prend toute la largeur avec l'interrupteur (sonde jetable). Son classement s'affiche dès les premières réponses ; ce point n'a pas été remesuré ici, faute d'élève qui réponde dans la sonde.
Épreuves : tests/encouragerEnJeu.test.mjs. Deux ont été vues tomber : sans la garde, le mot repart dans la fenêtre cachée ; sans la règle, le « Fermer » projeté perd son style. La seconde ne gardait d'abord rien (elle ne cherchait que le nom de la règle) et a été resserrée.

## 233. Le compte à rebours et le mot au tableau en grand — 18 décembre

> « et pour les outils ? » — maquette B retenue : « Les outils qui occupent la classe plusieurs minutes — le chrono, le tableau — prennent la même grande place, avec le même interrupteur. » — « oui » (troisième lot)

Dernier des trois lots du direct en mode jeu.

**Le compte à rebours en grand.** Dès qu'il est lancé, le direct bascule dessus :
- des chiffres de 11 rem, lisibles du fond de la salle ;
- « À zéro, la classe se met en pause. » ou « … la séance se termine. » ;
- quatre gestes : −1 min, +1 min, ■ Arrêter, 📺 Projeter en plein écran ;
- l'interrupteur « ⏱ Chrono ⇄ 👥 Élèves » ramène la liste ; un nouveau compte à rebours rouvre sur le chrono ;
- à zéro ou à l'arrêt, la liste revient seule.

**« +1 min » et « −1 min » déplacent l'instant de fin**, ils ne relancent rien. Relancer « 4 min » à 3 min 24 aurait volé 24 secondes à la classe, ou lui en aurait donné. Au serveur, un geste nouveau (`ajouter`), refusé si aucun chrono ne tourne.

**« Le mot au tableau » s'ouvre en grand**, comme les jeux. Le mot affiché s'y lit en très gros (« Affiché chez tous les élèves »), au-dessus de son réglage, et se projette aussi.

**La projection** pose le cadre en plein écran, sur fond sombre. Les gestes du professeur disparaissent (la classe n'a pas à lire « Arrêter »). Il ne reste, discret, en haut à droite, que « ✕ Quitter le plein écran ».

**Deux défauts trouvés en route :**
- le panneau du chrono disait toujours « puis on termine », même pour un compte à rebours qui met la classe en pause : il lisait un champ que le serveur n'envoie pas (`quoi` au lieu de `aZero`) ;
- après « +1 min » ou « Arrêter », l'écran attendait le battement suivant (jusqu'à 10 s) pour l'apprendre. Mesuré avant : 295 s, puis 293, puis 292 après deux clics, et le chrono restait affiché après « Arrêter ». L'écran prend maintenant la réponse du serveur tout de suite.

Mesuré (tools/sondeChronoEtTableauEnGrand.mjs, à 1440 px puis à 390 px), avec un élève connecté :
- lancement de 5 min « puis on s'arrête » : le direct bascule, « 04:59 », « À zéro, la classe se met en pause. », le petit panneau dit « puis on s'arrête » ;
- +1 min puis −1 min : 299 s → 357 s → 296 s ;
- l'élève lit le même compte à rebours (04:56) ;
- « 👥 Élèves » ramène la liste, « ⏱ Chrono » le chrono ; « Arrêter » rend la liste et retire l'interrupteur ;
- « Le mot au tableau » ouvert prend 1388 px sur 1440 ; le mot affiché se lit en grand ; la projection met le cadre en plein écran ;
- 0 erreur, 0 fenêtre native, aux deux largeurs.
Épreuves : tests/chronoEnGrand.test.mjs, dont deux vues tomber (sans la réponse prise tout de suite ; avec l'ancien champ `quoi`), et deux vérifications de plus dans testApi.php (+1 min déplace la fin d'une minute ; on n'allonge pas un chrono écoulé).

## 234. Le mot ajouté au parcours se pose en haut — 18 décembre

> « par contre le message dans l'éditeur de parcours est mal situé, je l'aimerais en haut »

**Un clic sur « + un message » pose le mot en tête du parcours**, le curseur déjà dans son champ. Avant, il tombait à la fin, après le dernier exercice, c'est-à-dire là où l'élève a déjà fini. `tools/relireUneSeance.mjs` signalait justement « un mot resté en dernière position ». Le glisser, lui, pose toujours le mot à l'endroit où on le lâche, entre deux exercices.

**Deux défauts vus en le mesurant :**
- le bandeau comptait le mot comme un exercice : deux exercices et un mot s'annonçaient « 3 exercices ». Il dit maintenant « 2 exercices • 1 mot » ;
- la durée estimée comptait le mot comme dix questions d'une notion inconnue : un mot vide faisait passer « 4 à 8 min » à « 6 à 15 min ». Les mots sont écartés de l'estimation, comme la relecture des séances le faisait déjà.

Mesuré (tools/sondeMotEnHaut.mjs, avant puis après, par tools/avantApres.mjs) :
- ordre : « Additions | Chasse au chiffre | mot » → « mot | Additions | Chasse au chiffre » ;
- bandeau : « 3 exercices • 25 questions • ≈ 6 à 15 min » → « 2 exercices • 1 mot • 25 questions • ≈ 4 à 8 min ».
Épreuve : tests/motEnHaut.test.mjs, vue tomber deux fois (mot posé à la fin ; durée qui compte le mot).

## 235. Le message du professeur : en haut, lu, et une fenêtre d'accueil — 18 décembre

> « je voulais que ce qui permet de faire un message sorte en haut, on le glisse comme un exercice. Il apparaît en bouton. »
> « en fait ça apparaît mais l'élève ne le lit pas il faudrait que ça apparaisse et qu'on ait un décompte »
> « Je mettrais Tes points forts et À revoir. […] Cette popup fait partie du réglage de la séance et par défaut c'est activé. »
> « restons juste sur le message pour le moment » (les figures dans le message sont remises à plus tard)

**Le bouton « 💬 Un message » est en haut de Préparer**, dans la barre d'outils, avec une poignée ⠿. Il se clique (le mot se pose en tête du parcours) ou se glisse entre deux exercices, comme une carte du catalogue. Les exercices sont numérotés sans compter les mots : « 1. Additions Mystères », puis le mot, puis « 2. Chasse au Chiffre ».

**Le mot se lit avant de se fermer.** Le bouton « J'ai compris » reste gris quelques secondes, avec un anneau qui se vide et « Lis bien… encore N s ». La durée suit la longueur du texte : 2 s, plus une seconde par quatre mots, entre 4 et 15 s.

**Une barre d'écriture** au-dessus du champ : gras, fraction, x², x³, √, π. La fraction s'écrit `3/4` et s'affiche en colonnes chez l'élève (avant : à plat). Sous le champ, « L'élève lira » montre le rendu dès qu'il y a quelque chose à rendre.

**Le réglage « Fenêtre d'accueil »**, dans l'onglet « Le parcours » du volet, allumé par défaut, avec un « Message pour toute la séance ». Changer ce message ne crée pas une autre séance : les bilans restent ensemble.

**Chez l'élève, la fenêtre d'accueil s'ouvre au-dessus de son parcours**, une seule fois par séance :
- « Bonjour Tom » et une phrase, de curiosité ou d'encouragement, qui change d'une séance à l'autre ;
- « Tes points forts » et « À revoir » : deux notions au plus chacune, seulement celles qu'il a assez travaillées pour qu'on puisse le dire ; « À revoir aujourd'hui » quand la notion est dans la séance ;
- le message du professeur ;
- « ▶ C'est parti », gris pendant le décompte.
Pendant ce temps, le chrono de l'exercice ne décompte pas, et la bulle d'aide de la carte ne passe pas par-dessus. Elle ne s'ouvre jamais par-dessus un exercice déjà lancé : le bout en bout l'a montré, la fenêtre recouvrait le jeu et aucune question n'était posée. Elle attend alors le retour au parcours.

**Ce qui n'est PAS fait, et qu'annonçait la maquette :** dans le direct, la coche « lu » arrive toujours dès que le mot s'affiche, pas après le décompte.

Mesuré :
- bouton (tools/tmp/sondeBoutonMot.mjs) : en haut à 1440 px et à 390 px ; glissé entre deux exercices, il donne « calc-add | MOT | num-rang » ;
- mot (tools/entreeDansLaSeance.mjs) : bouton gris avec « Lis bien », actif après 3,1 s, puis « J'ai compris » ;
- accueil (tools/sondeAccueilSeance.mjs, à 1440 px puis à 390 px) : la fenêtre s'ouvre sur le parcours, « Bonjour Tom », la phrase, la fraction du professeur en colonnes, le bouton gris environ 11 s, rien ne la recouvre, elle se ferme et ne revient pas au rechargement ; réglage éteint, elle ne s'ouvre pas ;
- après 12 bonnes réponses sur 12 en additions : « Tes points forts : Additionner des entiers » ;
- 0 erreur, 0 fenêtre native.
Épreuve : tests/accueilSeance.test.mjs (8), vue tomber trois fois : sans le décompte du mot ; sans les fractions en colonnes ; avec l'accueil éteint par défaut.

## 236. Le fantôme du message — 18 décembre

> « j'aimerais bien voir le fantôme du message »

**Pendant qu'on glisse « 💬 Un message », une ligne ambre en pointillés, « Le message se posera ici », occupe la place exacte où le mot tombera.** Avant, le parcours n'allumait que son cadre : on lâchait sans savoir entre quels exercices le mot arriverait. Le fantôme suit la souris, respire doucement (immobile si l'ordinateur demande moins d'animations), et s'en va au dépôt comme quand on abandonne le glisser. Il n'est pas une étape : il ne décale ni le rang du dépôt ni la numérotation. Au doigt, rien ne change : on touche le bouton, le mot se pose en haut.

Mesuré (tools/sondeFantomeMot.mjs, à 1440 px) : le fantôme apparaît entre « 1. Additions Mystères » et « 2. Chasse au Chiffre » ; trois lignes d'exercice restent trois ; promené vers la fin, il suit sans se dédoubler ; lâché, le mot tombe à sa place (calc-add | MOT | num-rang | calc-add) ; il disparaît au dépôt et au glisser abandonné ; 0 erreur, 0 fenêtre native.
Épreuve : tests/fantomeMot.test.mjs, vue tomber deux fois (sans le retrait au glisser abandonné ; fantôme déclaré comme une étape).

## 237. Le mot du parcours : une simple ligne, la mise en forme dans une fenêtre — 19 décembre

> « je pense que pour tout ce qui est mise en forme il faut ouvrir qqch non ? là une simple ligne c'est bien maquette stp »
> Puis, sur la maquette : « 2B, sinon ligne simple »

**Au repos, le mot est une simple ligne** : ☰ 💬, le texte, « ✎ Mise en forme », la corbeille. On écrit dedans directement, et c'est enregistré sans bouton, comme avant. Hors du champ, la ligne montre ce que l'élève lira : fractions en colonnes, gras, le titre en gras devant. Un clic rend le texte brut à écrire, et Entrée valide. Le titre, la barre et l'aperçu ne sont plus dans la ligne. Au téléphone, le bouton se réduit à ✎ : entier, il ne laissait au texte que « Aujo… ».

**« ✎ Mise en forme » ouvre une fenêtre** (maquette 2B) :
- à gauche, le titre, la barre (gras, fraction, x², x³, √, π) et un grand champ ;
- à droite, « Ce que l'élève verra », avec le bouton gris « Lis bien… encore N s » à sa vraie durée, qui dit si le message est trop long ;
- rien n'est enregistré avant « Enregistrer » ; « Annuler » ne change rien.

**Un message de plusieurs lignes** se montre dans la ligne sur une seule ligne (les retours deviennent « · »), et le clic rouvre la fenêtre : un champ d'une ligne effacerait les retours sans rien dire.

Mesuré (tools/sondeMiseEnForme.mjs, à 1440 px puis à 390 px) :
- ligne vide : un seul champ, 46 px, curseur dedans ;
- « 3/4 » tapé puis Entrée : la ligne montre la fraction en colonnes, et c'est enregistré ;
- la fenêtre s'ouvre avec le texte et la barre, le rendu et « Lis bien… encore 4 s » ;
- titre et gras posés : rien d'enregistré avant « Enregistrer », puis titre et deux lignes enregistrés ;
- la ligne reste à 58 px avec titre et deux lignes (84 px avant la correction du « · ») ;
- 0 erreur, 0 fenêtre native, aux deux largeurs.

La vieille sonde tools/motDansLeParcours.mjs est alignée sur la ligne simple. Sa seconde moitié, côté élève (« le mot arrive en bulle »), échoue de la même façon avant et après cette retouche (tools/avantApres.mjs) : elle décrit l'ancienne bulle, remplacée depuis. Elle n'est pas corrigée ici.

Épreuves : tests/miseEnForme.test.mjs, vue tomber trois fois (texte sur plusieurs lignes envoyé au champ ; fenêtre qui enregistre avant « Enregistrer » ; ligne rendue sur plusieurs lignes). L'épreuve du clic sur un mot (tests/motDuProf.test.mjs) est élargie et vue tomber sans son `return`.

## 238. Les triangles particuliers : les coder, et les reconnaître à leur codage — 19 décembre

> « on n'a pas d'exercice de codage de triangle particulier ou réciproquement si ? »
> Puis, sur la proposition des deux exercices : « les 2 »

Il n'y en avait pas : « Code la figure » ne connaissait que les quadrilatères, et « Lire un codage » ne demandait jamais la nature d'une figure. Il y en a deux.

**« Code le Triangle »** (code KY). Le triangle est nommé : « isocèle en B », « rectangle en C », « équilatéral », « rectangle isocèle en A ». L'élève pose le codage avec la même palette que « Code la figure ».
- Le sommet principal est tiré au hasard : on apprend « les deux côtés qui partent de B », pas « [AB] et [AC] ».
- **Un côté égal à aucun autre ne se code pas** : la base d'un isocèle, l'hypoténuse. Le coder est compté faux, avec la raison : « [BC] n'a la même longueur qu'aucun autre côté : on ne le code pas. »
- Les dimensions ne mentent pas : un isocèle n'a jamais un angle au sommet proche de 60° ou de 90°.
- Fiche papier « Coder les triangles » : le nom sous la figure donne le sommet principal.

**« Quel est ce Triangle ? »** (code NY). Le triangle est codé, et l'élève choisit sa nature la plus précise, sommet compris.
- Les leurres sont les erreurs habituelles, et chacun dit pourquoi il est faux : « équilatéral » quand deux côtés seulement sont marqués, « isocèle » seul pour un rectangle isocèle, le mauvais sommet.
- **« Quelconque » est le piège** : un angle de 80 à 84° (ou de 96 à 100°) qui a l'air droit, sans petit carré. La figure est à l'échelle : il n'est vraiment pas droit. On lit le codage, pas l'impression.
- Fiche papier « Quel est ce triangle ? » : les triangles déjà codés, « Nature : ____ » à remplir, la nature au corrigé.

Le noyau du codage accepte maintenant trois sommets. Les quadrilatères ne changent pas : tout y va par paires, et leurs 34 épreuves restent vertes.

**Deux défauts trouvés en mesurant, avant de livrer :**
- un guillemet en trop dans le dessin (`viewBox=""0 0…`) laissait la figure sans proportions : 150 px de haut ;
- dans la disposition à deux colonnes (figure à gauche, réponses à droite), la figure n'avait pas de borne réelle. Un triangle haut montait à 832 px sur 830, et la question passait sous l'en-tête. Elle suit maintenant la borne des figures d'énoncé.

Mesuré :
- tools/sondeTriangles.mjs, à 1440 px puis à 390 px, comme un élève :
  - un isocèle tourné, la base codée par erreur puis retirée ;
  - un rectangle codé par le seul petit carré ;
  - le piège « quelconque », avec la correction si l'on choisit « rectangle » ;
  - un rectangle isocèle reconnu ;
  - huit triangles tournés : question sous l'en-tête, figure à 442 px au plus ;
  - 0 erreur, 0 fenêtre native.
- 1 300 graines des deux générateurs : aucun codage faux, aucune proposition en double.
- Les deux fiches et leurs corrigés, regardés en image (tools/ficheEnPdf.mjs).

Épreuve : tests/codageTriangle.test.mjs, vue tomber cinq fois :
- base marquée dans le codage attendu ;
- marque seule non signalée ;
- guillemet du viewBox ;
- sommet principal toujours A ;
- borne de la figure retirée.

## 239. La tablette tournée, et le passage en élève — 21 décembre

> « Pour une tablette en mode paysage est-ce bien pertinent d'avoir le tiroir en bas ? et aussi il n'y a pas la possibilité de passer en plein écran. En tout cas dans le mode prof. Et je pense qu'il y a un bug lorsque je passe du mode prof au mode élève »

**Non, le tiroir en bas n'avait rien à faire en paysage : c'était un défaut, pas un choix.** En paysage, la tablette doit avoir la bibliothèque en colonne à gauche et le bouton plein écran ⛶. C'est ce qu'elle obtient sur une page ouverte directement en paysage.

**La cause.** Un choix de présentation était mémorisé sur la tablette (« ordinateur », par la bascule de la palette). Ce choix ne s'applique qu'à un écran assez large : en portrait (625 px), la tablette prend la présentation du téléphone, et c'est voulu. Mais quand un choix était mémorisé, le logiciel ne suivait plus la rotation. Ouverte en portrait, la page restait donc « téléphone » une fois tournée : menu ☰, onglets sur une seconde ligne, tiroir en bas, plein écran retiré. La rotation repasse maintenant toujours par la règle, et la règle relit elle-même le choix mémorisé.

**Le passage en élève.** Depuis « Mes classes », toucher la pastille Prof faisait passer en élève, mais l'espace « Mes classes » restait ouvert. L'accueil de l'élève s'affichait sous les cartes des classes, avec leurs codes. Passer en élève referme maintenant cet espace.

Mesuré (tools/sondeTabletteRotation.mjs, au doigt, avant puis après par tools/avantApres.mjs) :
- portrait 625 px : téléphone (avant et après, voulu) ;
- tourné en 1000 × 478 : « téléphone » et plein écran caché, devenu « ordinateur » et plein écran visible (44 × 44 px) ;
- « Mes classes » puis la pastille : espace resté ouvert, devenu refermé ;
- 0 erreur, 0 fenêtre native.

Épreuve : tests/tabletteRotation.test.mjs, vue tomber deux fois (rotation ignorée quand un choix est mémorisé ; passage en élève qui ne referme rien).

**Ce qui reste :** en portrait, la tablette garde la présentation du téléphone, donc sans bouton plein écran. C'est la règle écrite pour les écrans de moins de 700 px.

## 240. Le plein écran du professeur sur la tablette en portrait — 21 décembre

> « je ne sais pas il faut tester » (à la question : le plein écran aussi en portrait sur la tablette ?)

**Le bouton ⛶ revient sur la tablette en portrait, pour que tu puisses l'essayer.** En portrait, la tablette (625 px) a la présentation du téléphone, et cette présentation retirait le plein écran au professeur. La raison était juste pour l'iPhone : à 390 px, le bouton faisait passer la barre sur trois rangées, et Safari n'y ouvre pas le plein écran. Sur la tablette, aucune des deux raisons ne tient. Le bouton n'est donc plus retiré que sous 600 px.

Mesuré (tools/sondePleinEcranPortrait.mjs, au doigt, avant puis après par tools/avantApres.mjs) :
- téléphone 390 px : bouton toujours retiré, barre à 103 px, rien ne déborde ;
- tablette 625 px : bouton caché, devenu visible, à 561-605 px ; la barre reste à 103 px, rien ne chevauche ;
- 0 erreur, 0 fenêtre native.

Épreuve : la garde ajoutée à tests/tabletteRotation.test.mjs, vue tomber (règle remise sans condition de largeur).

Si l'essai déplaît, il suffit de remettre la règle sans sa condition de largeur.

## 241. Le tiroir en paysage, encore : le choix « téléphone » mémorisé — 21 décembre

> « il y a tjs le tiroir du bas en paysage pour la tablette :-( » — « j'ai bien la version 1470 »

La remarque 239 corrigeait la rotation, mais pas ce cas. La pastille de la palette d'auteur (« v1467 › ») est visible sur ta tablette, et son bouton 📱 « Vue mobile » mémorise le choix « téléphone ». Ce choix était honoré **à toute largeur, toujours** : c'est voulu, pour voir la présentation du téléphone depuis un ordinateur. Sur la tablette, un seul appui suffisait donc à imposer le tiroir pour de bon, en portrait comme en paysage, après rotation ou rechargement.

**Au doigt, ce choix ne compte plus : c'est l'appareil qui décide.** Sous le doigt, on a déjà le vrai appareil, et le bouton n'a rien à montrer. À la souris, il garde son usage. Le bouton fait toujours effet tout de suite ; c'est seulement le choix mémorisé qui ne fige plus la tablette.

Mesuré (tools/sondeTabletteRotation.mjs, au doigt, avant puis après par tools/avantApres.mjs) : « téléphone » mémorisé, 1000 × 478 → présentation téléphone avant, deux colonnes après. Le reste de la sonde ne change pas (rotation, plein écran, passage en élève), 0 erreur.

Épreuve : tests/presentation.test.mjs, une épreuve de plus, vue tomber (choix « mobile » honoré au doigt).

Ce qui n'est pas sûr : je n'ai pas lu le stockage de ta tablette, je l'ai déduit de ta capture et reproduit. Si le tiroir est encore là en paysage après cette version, la cause est ailleurs.

## 242. Micro Math, lot 1 : ton jeu dans le catalogue, à côté de MultiKart — 21 décembre

> « J'aimerai que tu intègres ce jeu » — « A côté de multi kart », « Je suis ta proposition », « Appelle le Micro Math »

**Ton moteur est porté tel quel** (circuits, voitures, physique, rivaux, décors, sons). On n'a retiré que ce qui touchait au reste du monde : le générateur de calculs maison, l'enregistrement maison, l'achat de voitures et OpenStreetMap. Ces trois derniers reviennent dans les lots 3 et 4. Le tableau de bord, écrit en React, est récrit à la main : écran de départ (circuit, ambiance, règle en deux phrases), place, tour, justes, calcul et trois réponses à toucher, pause, son, volant et pédales au doigt, arrivée.

**Les calculs viennent de dix exercices du catalogue**, avec leurs leurres et leur compétence : tables, divisions, additions, soustractions, compléments, ordres de grandeur, priorités, relatifs, fractions, puissances. Chaque portique va au carnet sous la bonne compétence. Une étape est **une course** de trois tours, soit douze portiques, jugée sur les bonnes voies (70 % par défaut). La place est dite, mais elle ne compte pas. Une course ratée se rejoue, sauf en évaluation. Le son est coupé par défaut ; le choix de l'élève est retenu sur son appareil.

**Un défaut de ton jeu, trouvé et corrigé : aucun tour n'était jamais compté.** La voiture mettait à jour « le point le plus loin atteint » avant de tester la ligne d'arrivée ; au passage, il valait 2 au lieu de 236. Mesuré : quatre voitures, 90 s, toujours « tour 1 ». La course ne pouvait pas finir. Après correction, un tour prend environ 13 s à un rival.

Corrigé aussi en mesurant :
- fractions en colonnes partout : bandeau, réponses, panneaux de la piste, correction flottante, arrivée ;
- vrai signe moins et virgule décimale (« −9,4 », plus « −9.4 ») ;
- au poste, les pédales tactiles restaient affichées (« hidden » perdait contre display) ;
- le bandeau du calcul suivant se teintait en rouge avec la correction du précédent ;
- au téléphone, le volant et les pédales perdaient chacun une moitié : la mini-carte s'efface sous 640 px ;
- l'arrivée disait « Victoire ! » au-dessus de « Rejoue ! » : le titre suit maintenant la justesse ;
- Entrée relançait la course sous l'écran de départ ;
- le clavier agissait même quand on avait ouvert un autre exercice : la course se met désormais en pause ;
- les puissances posaient « peut-on l'écrire sous la forme d'UNE seule puissance ? », trop long à lire en roulant : on garde la valeur et le carré d'un négatif ;
- la vignette du catalogue était vide (hauteur nulle, puis 420 px imposés).

Mesuré (tools/sondeMicroMath.mjs, au poste 1280 et au doigt 390) :
- départ, choix du circuit et de l'ambiance, course, pause par Échap, reprise ;
- course ENTIÈRE jusqu'à l'arrivée : 12 portiques sur 12, verdict, calculs à revoir avec « ton choix » ;
- le carnet reçoit chaque portique avec sa compétence ;
- 0 erreur, 0 fenêtre native.

La sonde ne sait pas conduire : pour la course entière, elle confie le volant au pilote des rivaux.

Épreuves : tests/microMath.test.mjs, onze épreuves. Quatre ont été vues tomber : les tours, les puissances, « hidden » et le clavier caché.

**À venir, dans l'ordre convenu :**
- lot 2 : tutoriel, conduite à la souris, terrain plus grand, plus de décors ;
- lot 3 : garage payé en étoiles, ouvert par le travail réussi ;
- lot 4 : « notre quartier » ;
- lot 5 : course de classe.

**Remarque pour toi :** trois tours font environ 40 s pour un bon pilote, donc douze calculs en 40 s. C'est vif. Si c'est trop vif en classe, le lot 2 peut allonger la piste, ce que tu demandes de toute façon (« il faut que le terrain soit gros »).

## 243. Micro Math, lot 2 : le tour d'essai, la souris, la grande cour, plus de décors — 21 décembre

> « Oui go » — et, depuis le lot 1 : « il faut un tutorial avant de commencer », « ca peut aussi suivre la souris », « il faut que le terrain soit gros », « Rajoute plein de décor »

**Le tour d'essai.** Une page de règles ne se lit pas avec une voiture sous les doigts. Le tutoriel est donc un vrai tour de piste où une bulle donne une consigne à la fois :
- accélère ;
- tourne ;
- passe dans la voie de la bonne réponse ;
- ou touche la réponse ;
- turbo !

Une bulle ne cède la place qu'une fois la chose faite, et reste au moins 2,5 s pour être lue. Le tour ne va pas au carnet et ne clôt pas l'étape. La première fois sur l'appareil, le bouton principal est « Tour d'essai », avec « Passer, je sais jouer » à côté. Ensuite, « Départ ! », avec « Refaire le tour d'essai ».

**La souris.** On garde le clic enfoncé sur la piste : la voiture tourne vers le pointeur et avance. On lâche, elle roule sur son élan. Pourquoi faut-il garder le clic : une souris posée immobile pendant qu'on conduit au clavier serait sinon une cible que la voiture rejoindrait toute seule. Le même geste marche au doigt, sur la piste. Cliquer un panneau de réponse répond toujours, comme avant.

**La cour de récré, un grand circuit.**
- 16 400 px de piste contre 6 500 au bureau ;
- de l'herbe tondue en bandes, des fleurs, une marelle ;
- six portiques et deux tours, donc toujours une douzaine de calculs, mais plus de route entre deux ;
- taille choisie pour qu'un iPad puisse la dessiner (moins de 16,7 millions de pixels) ;
- deux portions de piste restent à 466 px l'une de l'autre au plus près, pour 436 px de murs.

**Plus de décor.** Quatre objets nouveaux, dessinés : l'arbre, le ballon, la pomme, la pile de livres. Les pommes et les livres vont sur tous les circuits, les arbres et les ballons sur l'herbe. Les objets semés au bord des pistes sont plus serrés qu'avant.

Corrigé en mesurant :
- les bulles « Le calcul » et « L'autre façon » étaient sautées : le premier portique arrivait pendant « Tourne ». « Tourne » se valide désormais avant le premier portique, et une seule étape avance à la fois ;
- la bulle était au milieu de l'écran, sur la voiture : elle est maintenant en bas.

Mesuré :
- tools/sondeMicroMathEssai.mjs, au poste 1280 sur la cour et au doigt 390 sur le bureau, conduite À LA SOURIS (bouton enfoncé, pointeur promené devant la voiture) ;
- les cinq bulles dans l'ordre, tour d'essai fini ;
- 0 tentative au carnet pendant l'essai ;
- « La vraie course ! » repasse à 2 tours (cour) ou 3 tours (bureau), sans bulle ;
- au retour, le bouton principal est « Départ ! » ;
- tools/sondeMicroMath.mjs (lot 1) : course entière toujours jusqu'à l'arrivée ;
- 0 erreur, 0 fenêtre native partout.

Épreuves : quatre de plus dans tests/microMath.test.mjs (souris, étapes, cour, tours), quinze en tout. Quatre ont été vues tomber : « Tourne » à 12 %, toutes les étapes d'un coup, l'essai au carnet, pas de freinage.

**À venir tout de suite : la balade dans la ville** (« Et la possibilité de se balader dans la ville »). Ton moteur sait déjà dessiner une ville (rues, bâtiments, parcs, eau, noms de rues), mais sa physique enferme la voiture dans une boucle. Il faut une conduite libre, où les bâtiments arrêtent la voiture. Elle servira ensuite à « notre quartier ».

## 244. Micro Math : la balade dans la ville — 21 décembre

> « Et la possibilité de se balader dans la ville » — « Go »

**« La ville » est un sixième choix sur l'écran de départ et dans le réglage « Circuit ».**
- Il n'y a ni rivaux ni tours : on va où l'on veut.
- Les maisons arrêtent la voiture ; l'herbe des parcs et l'étang la freinent.
- Un seul calcul à la fois, posé en travers d'une rue, à 70-170 m de la voiture. Une flèche jaune autour de la voiture le montre, avec la distance, et s'efface quand le portique est à l'écran.
- On le prend par un bout de la rue ou par l'autre. Le panneau touché est celui sous la voiture.
- La balade finit au douzième calcul (trois au tour d'essai). Elle se juge comme la course, sur les bonnes réponses. L'arrivée dit la durée au lieu de la place.

**La ville elle-même :**
- sept rues et six avenues, aux noms de mathématiciens et de notions (rue Pythagore, avenue Hypatie, boulevard des Fractions, rue des Relatifs…) ;
- 73 maisons, deux parcs, un étang ;
- 4 200 × 3 600 px : sous la limite des canevas d'iPad.

**Ton moteur savait déjà dessiner une ville ; il ne savait pas y rouler.** C'est le dessin de « Ma rue », ton circuit OpenStreetMap, qui sert. Ce qui est neuf, c'est une conduite libre : en ville, la physique n'a plus de murs de piste ni de tours, et les maisons repoussent la voiture comme le faisaient les murs. « Notre quartier » (lot 4) sera la même balade dans de vraies rues.

Corrigé en regardant :
- les rues étaient crème sur fond crème (le trait d'un plan, pas une route) : elles ont maintenant l'asphalte, la bordure et les tirets des circuits ;
- les nombres des panneaux se lisaient à l'envers (« 18 » devenait « 8L ») : en ville on arrive par tous les côtés et la caméra ne tourne pas, donc le texte des panneaux reste droit à l'écran.

Mesuré (tools/sondeMicroMathVille.mjs, conduite À LA SOURIS en suivant les rues jusqu'à la flèche, au poste 1280 et au doigt 390) :
- 12 calculs sur 12, balade finie en 30 à 35 s, de 3 à 7 s entre deux portiques ;
- les maisons heurtées sont repoussées ;
- 0 erreur, 0 fenêtre native.

Épreuves : deux de plus dans tests/microMath.test.mjs, dix-sept en tout. Trois ont été vues tomber : le texte des panneaux tourné, un portique trop près ou trop loin, les maisons traversables.

**À noter :** la sonde va vite ; un élève qui lit ses calculs mettra davantage. Si la balade est trop courte, je peux passer à 15 ou 20 calculs, ou en faire un réglage.

## 245. Micro Math, lot 3 : le garage, et le nombre de calculs de la balade — 21 décembre

> « oui go » (au réglage du nombre de calculs de la balade, et à la suite) — et, depuis le premier message : voitures achetées « avec les étoiles de l'élève », « la possibilité de personnaliser si le travail est bien réussi »

**La balade.** Nouveau réglage « Calculs de la balade en ville » : 12 (par défaut), 20 ou 30. Mesuré : avec 20, le compteur affiche « 0/20 ».

**Le garage.** Un bouton « 🚗 Le garage » sur l'écran de départ. On y trouve les six voitures de ton jeu :
- chacune avec son dessin, ses quatre barres (vitesse, accélération, adhérence, turbo) et son prix ;
- un état : au volant, prendre le volant, acheter, ou ce qui manque.

**Deux conditions pour acheter : des étoiles ET des courses réussies.**
- Coccinelle : 100 ⭐ et 1 course réussie.
- Pick-up : 200 ⭐ et 2 courses réussies.
- Muscle : 350 ⭐ et 3 courses réussies.
- Buggy : 500 ⭐ et 4 courses réussies.
- Formule : 800 ⭐ et 6 courses réussies.

Pourquoi deux conditions : les étoiles se gagnent partout dans le logiciel, alors qu'une course réussie ne s'obtient qu'en calculant juste dans Micro Math. Sans la seconde condition, un élève riche d'étoiles aurait la plus rapide sans avoir jamais réussi une course. **La peinture** (huit teintes) s'ouvre à la première course réussie. C'est ton « si le travail est bien réussi ».

**Les étoiles de la barre du haut ne baissent pas.** Elles disent le travail fait, pour l'élève, ses parents et toi. Le garage tient son propre registre dans le journal de l'élève : les courses finies, les achats, le choix de la voiture, la peinture. Ce registre ne contient aucun point, et il est synchronisé comme le reste. Le garage affiche « à dépenser = gagnées − dépensées ici ». L'élève retrouve donc sa voiture sur un autre appareil. Un achat compté deux fois, par deux appareils, ne se paie qu'une fois.

**L'achat se fait en deux clics** (« Acheter : 100 ⭐ », puis « Confirmer : 100 ⭐ »), car il ne se reprend pas.

Corrigé en mesurant : au téléphone, le premier clic redessinait la fenêtre, qui remontait en haut. « Confirmer » était alors hors de l'écran. Le défilement est maintenant gardé. Vérifié : sans la correction, « Confirmer » est hors de l'écran ; avec, il est visible et touchable.

Mesuré (tools/sondeMicroMathGarage.mjs, au poste 1280 et au doigt 390). Le passé de l'élève (2 courses réussies, 400 étoiles) est écrit dans son journal ; tout le reste se fait par les boutons :
- sans course réussie, la Coccinelle est fermée ;
- la Muscle demande « encore 1 course réussie » ;
- l'achat en deux clics, puis 300 ⭐ à dépenser, avec 100 dépensées ;
- les étoiles du haut restent à 400 ;
- la peinture verte, puis le départ en Coccinelle verte ;
- l'exercice rouvert retrouve la voiture ;
- 0 erreur, 0 fenêtre native.

Épreuves : deux de plus dans tests/microMath.test.mjs, dix-neuf en tout. Deux ont été vues tomber : l'achat sans course réussie, et l'achat payé deux fois.

**Ensuite :** « Notre quartier » (lot 4), la balade dans de vraies rues, puis la course de classe (lot 5).

## 246. Micro Math, lot 4 : « Notre quartier » — 21 décembre

> « J'aimerai bien un mode dans le paramètre où on peut avoir notre quartier. »

**Chez toi, dans les réglages de l'étape Micro Math** : une ligne « Notre quartier » et un bouton **« Choisir sur la carte… »**. Tu tapes l'adresse du collège, tu choisis le bon lieu dans la liste, et tu vois le plan en petit : les rues, les toits, les parcs, l'eau, un point rouge au lieu choisi. Tu donnes un nom affiché aux élèves (« Autour du collège »), puis « Garder ce quartier ». Le circuit passe tout seul sur « Notre quartier ». « Retirer » enlève le plan.

**La recherche et le plan viennent d'OpenStreetMap.** Ce sont les deux seuls appels du logiciel vers l'extérieur, et c'est toi seul qui les fais, une fois. La fenêtre le dit : ce que tu tapes part chez eux. **Les élèves n'appellent personne** : le plan est rangé dans l'étape (moins d'un kilo-octet pour le quartier d'essai, une quinzaine pour un centre-ville dense), et la balade marche hors ligne. Le jeu cite « Plan © les contributeurs d'OpenStreetMap », comme le demande leur licence.

**Chez l'élève** : la même balade que dans la ville, dans tes rues, avec leurs vrais noms. Le départ est sur la rue la plus proche du lieu choisi. Les portiques sont posés en travers des rues, loin des carrefours. Les maisons arrêtent la voiture. Le nombre de calculs se règle comme pour la ville (12, 20 ou 30).

**Trois choix, imposés par la taille du dessin.**
- Un carré de 380 m de côté, soit 180 m autour du lieu. Le quartier est dessiné d'un seul tenant, et un iPad refuse un dessin de plus de 16,7 millions de pixels. À 10 pixels par mètre, 380 m donnent 14,4 millions.
- Des rues de 22 m de large, pour que les trois voies d'un portique y tiennent.
- Une maison à moins de 8,5 m de l'axe d'une rue est rétrécie vers son centre, ou retirée si cela ne suffit pas. Sinon une rue de centre-ville serait un mur.

Les sentiers, les allées de parking et les escaliers ne sont pas des rues.

**Ce qui n'a pas pu être mesuré ici : le vrai OpenStreetMap.** Ce conteneur n'a pas le droit de l'appeler (réponse 403). J'ai donc fabriqué un quartier factice qui a la forme exacte d'une réponse d'OpenStreetMap, avec les pièges d'une vraie ville : des façades à 5 m de l'axe, un collège à cheval sur un boulevard, une allée de parking, un sentier, une rue en biais qui sort du carré, un parc, un étang. La sonde le sert à la place des deux adresses. Tout le reste est le vrai chemin : la politique de sécurité du site, la fenêtre, le champ caché, l'étape, le jeu.

**Ton premier essai avec ton collège sera donc la vraie première mesure.** Si une rue manque ou si un quartier est trop dense, envoie-moi l'adresse.

Mesuré (tools/sondeMicroMathQuartier.mjs, au poste 1280 et au doigt 390) :
- au départ, « Aucun quartier choisi » ;
- deux lieux proposés, l'aperçu dessiné en 24 teintes ;
- « Autour du collège — 7 rues, 11 bâtiments » ;
- le circuit réglé tout seul sur « Notre quartier » ;
- aucune requête refusée par la politique du site ;
- chez l'élève, le jeu part dans le quartier, sous le nom donné, avec OpenStreetMap cité ;
- la sonde conduit à la souris en cherchant son chemin dans le plan des rues : 12 calculs en 71 à 76 s, jusqu'à l'écran de fin ;
- **0 requête de l'élève vers OpenStreetMap**, 0 erreur, 0 fenêtre native.

Corrigé en regardant les photos : les deux boutons de la fenêtre n'avaient pas de style, et l'aperçu était flou sur un écran Retina.

**Trouvé en chemin, et corrigé : au téléphone, tu ne pouvais plus régler une étape.** Sous 820 px de large, la ligne d'une étape cache l'œil (« Aperçu ») et la roue (« Réglages ») pour laisser la place au titre, en comptant sur le détail ouvert pour les porter écrits. Mais le 17 décembre, on les avait retirés du détail pour supprimer le doublon que tu avais vu au poste. Résultat : au téléphone, ni roue ni « Réglages », nulle part. La sonde s'est arrêtée là en voulant choisir le quartier. « Aperçu » et « Réglages » sont revenus dans le détail, **au téléphone seulement** : au poste, pas de doublon. L'épreuve des lignes du parcours le garde, et elle a été vue tomber.

Épreuves : tests/microMathQuartier.test.mjs, dix épreuves.
- Aucune maison ne mange la rue.
- Le plan se relit, et un plan abîmé est refusé.
- Le dessin tient sur un iPad.
- Les portiques et leurs trois voies sont sur la chaussée.
- Les maisons arrêtent la voiture.
- L'élève n'appelle pas le réseau.
- La politique du site ne laisse passer que les deux adresses d'OpenStreetMap.

Trois épreuves ont été vues tomber : la maison gardée sur la rue, l'allée de parking devenue rue, et une maison en biais réduite à son rectangle.

**Ensuite :** la course de classe sur grande piste, par le relais (lot 5).

## 247. Micro Math : la vitesse réglable, la voiture qui tourne mieux à la souris, le quartier mis de côté — 21 décembre

> « je pense qu'il faudrait pouvoir régler la vitesse dans les réglages et aussi que ca tourne mieux quand ca suit la souris »
>
> « et pour l'instant on désactive le quartier »

**La vitesse, dans les réglages de l'étape** : « Vitesse des voitures », avec quatre choix : Très lente, Lente, Normale (par défaut) et Rapide. Elle vaut pour **toutes** les voitures, rivaux et turbo compris : la course reste juste, et seul change le temps qu'a l'élève pour lire le calcul et viser sa voie. Mesuré en jeu : en « Très lente », les rivaux plafonnent à 295 au lieu de 504, soit 0,58 de la vitesse normale.

**À la souris, la voiture tourne mieux.** Deux défauts, et leur correction :
- **Le volant était en tout-ou-rien**, comme une flèche du clavier : braqué à fond dès 4° d'écart, puis lâché, puis rebraqué. Il est maintenant proportionnel : un peu tourné pour un petit écart, à fond à partir de 26°.
- **La voiture ne levait jamais le pied.** Elle prenait un virage à angle droit à fond de train, et le rayon du virage croît avec la vitesse. Maintenant elle ralentit quand le pointeur est franchement de côté, et freine pour un virage serré. Elle ne dérape plus toute seule non plus.

Mesuré dans le navigateur, avant puis après, avec le même tirage des portiques des deux côtés : trois balades en ville conduites à la souris.
- Chocs contre les maisons : 12, 9 et 13 avant ; 6, 4 et 3 après. **34 → 13.**
- Durée de la balade : la même (36 à 41 s avant, 34 à 42 s après).

La simulation dit pareil : dans un virage en L, en S ou en épingle, l'écart à l'axe de la rue baisse de 20 à 30 %.

Les flèches du clavier et le volant au doigt ne changent pas : quand l'un d'eux est tenu, c'est lui qui décide.

**« Notre quartier » est retiré des réglages**, comme tu l'as demandé. Tout le code reste dans le logiciel, avec ses épreuves : pour le rendre, il suffira de remettre deux lignes dans le catalogue. La politique de sécurité du site referme aussi les deux adresses d'OpenStreetMap, puisque plus rien ne les appelle. Ce qui reste de la remarque 246 : les gestes « Aperçu » et « Réglages » d'une étape au téléphone.

Épreuves : deux de plus dans tests/microMath.test.mjs. La première garde le volant proportionnel et le frein dans les virages serrés ; la seconde, la vitesse réglée pour toutes les voitures. Toutes deux ont été vues tomber, avec l'ancien volant et sans le réglage. L'épreuve du quartier vérifie maintenant qu'il n'est **pas** proposé, et que le site ne laisse plus rien sortir vers OpenStreetMap.

## 248. Micro Math : trois grands circuits de plus — 21 décembre

> « tu peux faire d'autres circuits un peu plus grand »

Trois circuits, à choisir dans les réglages de l'étape comme sur l'écran de départ :
- **Le stade** : une piste rouge d'athlétisme sur la pelouse, une grande boucle et une épingle qui rentre sur l'herbe. Deux tours de six portiques.
- **La grande salle** : deux grands lobes sur un parquet ciré. Deux tours de six portiques.
- **Le tableau noir** : un serpentin sur quatre rangées, un seul tour de douze portiques, sans jamais repasser au même endroit.

Chacun pose **douze calculs**, comme les autres circuits : la réussite se juge donc pareil partout.

Ils sont de 2,6 à 3 fois plus longs que le bureau : 16 800 à 19 200 px de piste, contre 6 500 pour le bureau et 16 400 pour la cour. Chacun tient dans un dessin qu'un iPad accepte, moins de 16,7 millions de pixels.

Mesuré :
- **Par le calcul** : deux portions de piste ne s'approchent jamais à moins de 588 px. Il en faudrait 436 pour que leurs murs se touchent.
- **Dans le navigateur** (tools/sondeMicroMathCircuits.mjs) : chaque circuit couru jusqu'à l'arrivée par le pilote des rivaux, 12 calculs chacun. Le stade en 73 s, la grande salle en 66 s, le tableau noir en 44 s. 0 erreur, 0 fenêtre native.

Épreuve : une de plus dans tests/microMath.test.mjs (douze calculs, des portions qui ne se touchent pas, une piste dans le dessin, un canevas d'iPad). Vue tomber en rapprochant deux portions du stade.

Retouché en chemin : sur le tableau noir, le premier portique arrivait avant que le tour d'essai ait fini de dire « Tourne ». Il est décalé un peu plus loin.
