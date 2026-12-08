# Le QCM du professeur — la conception

> Rémy, remarque 95 : « la possibilité de générer facilement un qcm pour un
> prof et que ça puisse être noté ou les questions et les réponses sont définis
> et on peut les piocher aussi dans une banque ».

Les décisions sont celles des remarques 97 et 100 (`docs/remarques-2026-10-15.md`),
l'étude est la partie H de `docs/audit-2026-12.md`.

## Ce que Rémy a tranché

| Question | Décision |
|---|---|
| Plusieurs bonnes réponses | **Note partielle** : (bonnes cochées − fausses cochées) / bonnes, jamais sous zéro. L'élève lit « plusieurs réponses possibles », la case est carrée. |
| Pénalité | **Aucune par défaut.** En option, la règle du défi : une faute coûte la moitié ou toute la question, et une case « Je ne sais pas » ne coûte rien. |
| Hors ligne | **Non** : « on est encore connecté ». Le QCM est rangé au serveur. |
| Ordre | **Un réglage** ; le même sujet pour toute la classe par défaut. |
| Banque partagée | **Pas tout de suite.** |
| La clé | **Gardée au serveur** (remarque 100, qui change la 97) : « On reste connecté pas de hors ligne ». Les bonnes réponses ne partent jamais dans la page de l'élève ; le serveur corrige au rendu et renvoie ce que le réglage du professeur permet de montrer. |

## Le principe

Un QCM du professeur est **une épreuve d'automatismes dont il écrit les
questions** — une copie unique, dans l'ordre libre, rendue en deux touchers,
corrigée d'un coup. Il devient une **étape ordinaire** d'un parcours
(exercice `qcm-prof`, paramètre `qcm` = son identifiant), et hérite de tout ce
qu'une étape sait faire : devoir daté, séance imposée, verrou en classe, note,
colonne Pronote.

## Le chemin d'une copie

1. Le professeur écrit (ou colle) son QCM ; il est **rangé au serveur**
   (table `qcms`), avec sa clé. L'étape du parcours ne porte que son
   identifiant et son nombre de questions.
2. L'élève ouvre l'étape : l'activité `qcm-copie` demande le **sujet** au
   serveur (`/qcm`, `sujet`) — énoncés et propositions, **sans** la clé,
   mélangés si le réglage le demande (graine = l'élève). Chaque proposition
   garde son identifiant d'origine : la réponse se rend par identifiant, et
   l'identifiant ne dit rien de la clé.
3. Il rend sa copie : le serveur **corrige** (`/qcm`, `rendre`) et renvoie,
   question par question, le crédit (0 à 1, négatif avec pénalité), et selon le
   réglage : rien, la bonne réponse, ou la bonne réponse et le « pourquoi » de
   la proposition choisie.
4. L'activité inscrit chaque question à la session avec le **verdict du
   serveur** (`submit(…, { verdict, credit, qcm })`) : les tentatives portent
   `qcm: { id, rang, choix }` et `credit`.
5. La note : le navigateur lit `credit` ; **le serveur le rejuge** à partir de
   `qcm.choix` et de la clé qu'il garde (`gradeRun` PHP). Une tentative
   trafiquée ne change donc pas la note du professeur.

## Le crédit d'une question (PHP seulement : la clé n'existe que là)

- Une seule bonne réponse : juste → 1 ; faux → −pénalité ; vide ou
  « Je ne sais pas » → 0.
- Plusieurs : (bonnes cochées − fausses cochées) / nombre de bonnes, borné à
  [−pénalité, 1] (donc à [0, 1] sans pénalité).
- La note d'ensemble ne descend jamais sous zéro.

## Les lots

1. **Le modèle et la copie** : table et bibliothèque PHP, routes `/teacher/qcm`
   et `/qcm`, rejugement dans `gradeRun`, l'exercice `qcm-prof`, l'activité de
   la copie à cocher, et une première fenêtre du professeur : « Coller une
   liste » avec son aperçu.
2. **Écrire vite** : l'éditeur question par question, Mes questions au serveur,
   les questions du catalogue figées.
3. **Le bilan** : répartition des choix (« A 3 · B 17 ✓ · C 6 »), neutraliser
   une question, Pronote, refaire pour ceux qui ont raté.
4. **Le papier** : grille-réponse, sujets A et B.

## « Coller une liste »

```
1. Combien font 3/4 + 1/4 ?
A. 1 *
B. 4/8 // tu as additionné les dénominateurs
C. 3/16
Explication : le dénominateur reste 4.
```

L'étoile marque une bonne réponse (plusieurs étoiles : plusieurs bonnes) ;
`//` introduit le « pourquoi » d'une proposition fausse ; « Réponse : A »
ou « Réponses : A, C » remplace les étoiles (la forme des documents Word).
On devine, on montre, le professeur corrige ; rien n'est jeté en silence.

## Où l'on en est

**Lot 1, fait (7 décembre).** Mesuré au navigateur (`tools/tmp/qcm/sonde-qcm.mjs`) :
le professeur ajoute « QCM du Professeur » dans Préparer, colle sa liste,
l'aperçu montre 2 questions et les bonnes réponses cochées, fractions en
colonnes ; l'étape est posée (son QCM, 2 questions, aucun seuil). L'élève,
au téléphone, connecté par son billet : case ronde pour une réponse, carrée et
« Plusieurs réponses possibles » pour plusieurs, cibles de 44 px, aucun
débordement ; rendue, la copie revient corrigée par le serveur (« 0,5 / 2 »,
le pourquoi, l'explication, les bonnes marquées). La clé n'apparaît jamais
dans les réponses du serveur avant le rendu. Gardé par `tests/qcm.test.mjs`
et par la section « LE QCM DU PROFESSEUR » de `tools/testApi.php` (sujet sans
clé, correction, note partielle, pénalité, seconde copie qui renvoie la
première, accès refusé à un autre professeur, note rejugée : 20/20 dit par le
navigateur, 5/20 rejugé).

Ce qui manque encore au lot 1, et vient avec le lot 2 : modifier un QCM déjà
rangé (on peut en coller un nouveau), et un chronomètre facultatif.

**Puis (7 décembre, même soir).** Deux pièces des lots suivants, mesurées au
navigateur :

- **Le bilan proposition par proposition** (lot 3) : un onglet « QCM » dans
  Les bilans de la classe. « 1 copie rendue — moyenne 0,5 / 2. À reprendre
  d'abord : question 1 », puis sous chaque question « A 0 ✓ · B 1 · C 0 » et
  « 1 élève a choisi B (4/8) : tu as additionné les dénominateurs ». Une
  question réussie à moitié se colore « moyen », pas « acquis ».
- **Modifier un QCM rangé** (lot 2) : « Modifier » le recharge dans la zone de
  collage, sous la forme où on l'avait écrit, et l'enregistre sous le même
  identifiant ; les copies déjà rendues gardent leur correction, et la
  fenêtre le dit.

**Puis (8 décembre) — les lots 2, 3 et 4.** Rémy, remarque 101 : « Bah non
il faut faire 2,3,4 » ; remarque 102, devant la fenêtre du lot 1 : « parce que
là c'est léger quand même... ».

- **Lot 2, la fenêtre refaite** (`ui/fenetreQcm.js`, modèle dans
  `core/qcm.js`). « Mes QCM » en accueil : questions, copies rendues, date, et
  Ajouter à la séance · Modifier · Dupliquer · Imprimer · Retirer. Le
  compositeur : une CARTE par question, la lettre d'une proposition se touche
  pour la marquer bonne (verte), le « pourquoi » à côté de chaque leurre,
  monter, descendre, dupliquer, retirer ; « Voir comme l'élève ». À droite,
  trois sources : Coller une liste (le geste du lot 1), Mes questions (toutes
  celles de vos QCM, une fois chacune — action `banque`), Du catalogue (on
  tire des questions d'un exercice et on les FIGE ; seuls sont proposés les
  exercices qui donnent des questions à choix sans dessin). Le pied reste
  visible : réglages, état, enregistrer.
- **Lot 3, après le bilan** (`ui/bilanQcm.js`). « Neutraliser cette question »
  sous chaque question du bilan : elle sort du barème pour toutes les copies,
  déjà rendues comprises — le serveur RELIT chaque copie à travers la liste
  (`neutraliserCopie`), donc « Remettre dans la note » rend la note d'avant ;
  la note rejugée l'exclut (`rejugeurQcm` rend null, `gradeRun` la sort),
  l'élève la voit en pointillés, « neutralisée par ton professeur ». « Notes
  pour Pronote » : la colonne dans l'ordre de Pronote (nom de famille
  d'abord), sur 20, 10 ou le total, « Abs » sans copie, à copier ou en CSV.
  « Refaire pour ceux qui ont raté » : sous un seuil (10/20), pas ceux qui
  n'ont pas rendu ; les questions ratées par la classe ou tout le QCM ; un QCM
  « — reprise » donné à chacun par son nom.
- **Lot 4, le papier** (`ui/impressionQcm.js`). Le sujet (fractions
  empilées, comme sur toutes les fiches), sa grille-réponse sur une page à
  part (case ronde : une bonne réponse, carrée : plusieurs), les sujets A et
  B (questions et propositions mélangées, même clé — `sujetsPapier`), et le
  corrigé du professeur, bonnes cases noircies, avec le barème.

Mesuré au navigateur (`tools/tmp/qcm2/`) : composer à la main, coller,
reprendre, tirer du catalogue, enregistrer ; au téléphone, rien ne déborde et
le bouton reste visible ; neutraliser (2/4 → 2/3), Pronote (DURAND 6,67 · MARTIN
Abs · ROUX 20), la reprise qui n'arrive qu'à Léa ; le PDF de huit pages,
regardé page par page.

**Puis (8 décembre) — le logiciel génère.** Rémy, remarque 103 : « Le
logiciel pourrait même générer de questions non ? », puis « 1,2,3 ».

- **Générer un QCM en un geste** (`core/qcmGenere.js`, onglet « Générer » et
  bouton « Générer un QCM » de Mes QCM). Un niveau, des thèmes — les
  chapitres de Rémy en 6e, 5e, 4e, les sous-domaines du catalogue ailleurs —,
  un nombre de questions. On alterne les exercices (une question chacun, puis
  un autre tour), on fige, on propose un titre. Les questions à saisie qui
  nomment au moins deux fautes deviennent des QCM (`questionDepuisUneSaisie`).
- **Des leurres pour SES questions** (`core/qcmLeurres.js`). Sous l'énoncé
  d'une carte : « Je sais calculer 3/4 + 1/4 : 1 », et « Proposer les
  réponses » remplit 4/8, 4/16, 3/16 avec leur pourquoi — les fautes telles
  que l'élève les écrit, non réduites. Fractions, pourcentage, priorités,
  puissances, relatifs ; rien ailleurs, et rien n'est inventé.
- **Un sujet B avec d'autres nombres.** Chaque question tirée d'un exercice
  garde son ORIGINE (exercice, rang), au serveur mais jamais chez l'élève ;
  le sujet B la retire au même rang avec une autre graine. Une question
  retouchée perd son origine : elle est alors seulement mélangée.

**Puis (8 décembre) — le papier en trois présentations, les réglages, le
chrono.** Remarques 104 à 109.

- **Trois présentations du sujet imprimé** (`ui/impressionQcm.js`) : une
  proposition par ligne, « à la suite » (le défaut, remarque 105 : « J'aime
  bien la 2 » — les lettres en colonnes alignées d'une question à l'autre,
  deux colonnes quand une proposition est longue), en tableau. Et l'élève
  coche sur une grille-réponse à part ou sur le sujet. La fenêtre les montre
  en miniature et retient le dernier choix.
- **Quatre propositions partout** (remarque 105 : « j'ai jamais vu des qcm où
  il y avait 4 réponses puis 3 ») : un réglage, 4 par défaut ou 3. Les
  questions générées s'y plient (`auNombreDePropositions`) : trop, on garde
  la bonne et les leurres qui disent pourquoi ; pas assez, on complète avec
  le calcul quand il se lit, sinon la question est écartée — les Oui / Non
  le sont d'eux-mêmes.
- **« Plusieurs bonnes réponses » en option** (remarque 106), fermée par
  défaut : une seule bonne, cocher une lettre décoche l'autre. Ouverte : case
  carrée, note partielle — ce qui existait.
- **Le chrono par question et le temps majoré** (remarques 106 à 108) : à la
  seconde dans les réglages du QCM (5 s à 10 min), au pour-cent dans « ⋯
  gérer » de chaque élève (+ 0 à 300 %, ou « sans chrono »). L'élève ne
  reçoit que des secondes, calculées au serveur ; sa copie passe à une
  question à la fois, sans retour, et part seule après la dernière. Le temps
  majoré ne touche pas les exercices chronométrés (remarque 109 : « non »).

- **Les grilles papier, saisies au clavier** (remarque 110) : Les bilans →
  QCM → « Saisir des grilles papier ». L'élève, le sujet (A, B, B « avec
  d'autres nombres »), ses lettres ; la note dite avant d'enregistrer ; le
  serveur corrige avec sa clé (action `saisir`), la copie « papier » entre au
  bilan et dans Pronote. La traduction des lettres est `lireUneGrille`
  (core/qcm.js).

Reste, si Rémy le veut : la banque partagée entre professeurs (« pas tout de
suite », remarque 100).

