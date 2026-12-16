# Essayer le relais Cloudflare — la notice

> Rémy : « il faudrait que je puisse tester les deux, serveur et cloudflare »,
> et « j'ai pas envie de payer sans tester ».

Le relais tient dans l'offre **gratuite** de Cloudflare. Il ne garde rien : il
fait passer des positions d'une tablette aux autres, et c'est tout. **Tes
identifiants restent chez toi** : ils vont dans les secrets GitHub, que toi seul
remplis.

Compte dix minutes, une seule fois.

## 1. Chez Cloudflare : un jeton, et l'identifiant du compte

1. Connecte-toi sur **dash.cloudflare.com**.
2. Menu de gauche **Workers & Pages**. La première fois, Cloudflare te fait
   choisir un **sous-domaine** `workers.dev` (par exemple `atoutmath`) : accepte.
3. Sur cette même page, dans la colonne de droite, copie l'**Account ID**
   (une longue suite de chiffres et de lettres). Garde-le de côté.
4. En haut à droite : ton profil → **My Profile** → **API Tokens** →
   **Create Token**.
5. Choisis le modèle **« Edit Cloudflare Workers »** → **Use template**.
6. Dans *Account Resources*, choisis ton compte. Dans *Zone Resources*, laisse
   « All zones ». → **Continue to summary** → **Create Token**.
7. Copie le jeton affiché. **Il ne sera montré qu'une fois.**

## 2. Chez GitHub : les deux secrets

Sur la page du dépôt AtoutMath : **Settings** → **Secrets and variables** →
**Actions** → **New repository secret**, deux fois :

| Nom (à recopier exactement) | Valeur |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | le jeton de l'étape 1.7 |
| `CLOUDFLARE_ACCOUNT_ID` | l'Account ID de l'étape 1.3 |

## 3. Déposer le relais

1. Onglet **Actions** du dépôt → à gauche **Relais Cloudflare**.
2. Ouvre la dernière exécution. Elle a tourné **avant** que les clés existent
   et a simplement dit « Pas de clé Cloudflare ».
3. En haut à droite : **Re-run jobs** → **Re-run all jobs**.
4. Une minute plus tard, l'étape « Déposer le relais » est verte. Son journal
   donne l'adresse du relais, du genre
   `https://atoutmath-relais.TON-SOUS-DOMAINE.workers.dev`.
5. Ouvre cette adresse dans ton navigateur : elle doit afficher
   **« Relais AtoutMath : en service. »**

## 4. La mesure, depuis un poste de la salle informatique

Dans AtoutMath, connecté comme professeur : **Préparer → l'engrenage →
Espace d'essais** (toutes les mesures sont là, et nulle part ailleurs).

- **« Vérifier le relais »** dit en cinq secondes si ce poste joint le relais.
- **« Lancer l'essai »** mesure ton serveur OVH (1, 2, 4 puis 6 échanges par
  seconde demandés, et le rythme vraiment tenu à côté).
- **« Mesurer le relais »** fait la même chose par Cloudflare (5, 10 puis 20).
  L'adresse est déjà remplie.

Fais les deux **depuis un poste de la salle**, sur le réseau du collège :
c'est lui qui compte. Si le relais répond « 0 ligne ouverte sur 25 », c'est que
le réseau de l'établissement bloque ce type de connexion — c'est exactement ce
qu'on veut savoir avant d'aller plus loin.

Envoie-moi les deux tableaux (une capture suffit) : on décidera sur les
chiffres.

## Ce que ça coûte

Rien à cette échelle : l'offre gratuite de Cloudflare compte 100 000 requêtes
par jour, et un message de jeu en vaut un vingtième. Une partie de trois
minutes à 25 élèves et 10 échanges par seconde fait environ 2 000 requêtes.

## 5. Ce que le relais fait aujourd'hui (v1436)

Mesuré par toi le 16 décembre : OVH 46 à 120 ms de médiane, avec des pointes
près d'une seconde ; le relais 28 ms, 40 ms au pire. Depuis :

- **Le Plateau des nombres** fait passer les positions par le relais, dix fois
  par seconde. Mesuré en local (`tools/relaisEnClasse.mjs`) : le rond d'un
  élève bouge chez l'autre en **81 ms** par le relais, contre **1 064 ms** par
  OVH seul.
- **Tout ce qui compte reste chez OVH** : qui est dans la partie, qui a pris
  un nombre, les scores, le gel.
- **Si le relais ne répond pas** (réseau du collège, panne), le jeu continue
  par OVH, à la seconde, sans rien dire. Mesuré aussi.
- **Il n'entre qu'avec une clé** que ton site délivre à chaque élève, pour une
  partie, et qu'il fait vérifier par ton site. Sans clé, ou avec une clé
  retouchée : refusé.
- **Cloudflare ne voit rien d'élève** : ni prénom, ni identifiant, ni note.
  Une salle au nom tiré d'une empreinte, une « place » de huit signes qui
  change à chaque partie, et des coordonnées.

### Le jour où un collègue installe son propre AtoutMath

Il n'a rien à régler chez lui. Il faut seulement ajouter l'adresse de son site
dans `relais/cloudflare/wrangler.toml`, ligne `SITES`, séparée par une
virgule — sinon le relais refusera de demander à son site si les clés sont
bonnes. GitHub redéposera le relais tout seul.
