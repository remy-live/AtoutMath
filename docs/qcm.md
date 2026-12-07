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

Restent : l'éditeur question par question, Mes questions et les questions du
catalogue figées (lot 2) ; neutraliser une question, la colonne Pronote et
« refaire pour ceux qui ont raté » (lot 3) ; le papier (lot 4).

