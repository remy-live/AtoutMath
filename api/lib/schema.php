<?php
declare(strict_types=1);

/**
 * LE SCHÉMA, EN PHP PLUTÔT QU'EN .SQL.
 *
 * `schema.sql` disait le schéma en MySQL, et l'installation demandait de le
 * charger à la main avec le client `mysql`. Deux raisons de le déplacer ici.
 *
 * D'ABORD, DEUX MOTEURS. Le même schéma doit s'écrire en SQLite et en MySQL, et
 * les trois différences — le type d'une clé, l'auto-incrément, le « maintenant »
 * — se disent mieux dans un `if` que dans deux fichiers qu'on ferait diverger.
 *
 * ENSUITE, L'INSTALLATION. Rémy réserve son hébergement demain ; beaucoup
 * d'hébergements mutualisés ne donnent aucun accès en ligne de commande. Un
 * schéma qu'on applique depuis une page web est la seule installation possible
 * là-bas — et c'est aussi la plus simple partout ailleurs.
 *
 * `migrer()` est IDEMPOTENT : on peut l'appeler à chaque démarrage sans risque.
 *
 * CE COMMENTAIRE DISAIT « ET C'EST CE QU'ON FAIT ». C'ÉTAIT FAUX, ET ÇA A COÛTÉ
 * UNE HEURE DE COURS. `migrer()` n'était appelé que par `install.php`,
 * `motdepasse.php` et les pages d'administration — jamais par `api/index.php`,
 * c'est-à-dire jamais par l'application elle-même. Une mise à jour déposée qui
 * ajoutait une colonne laissait donc la base EN ARRIÈRE, et la première requête
 * qui nommait cette colonne partait en erreur SQL : le serveur répondait 500,
 * et l'élève lisait « Connexion impossible pour l'instant. Préviens ton
 * professeur. » Rémy l'a eu en classe.
 *
 * `migrerSiNecessaire()` répare cela, et se paie d'une seule lecture par
 * requête (voir plus bas).
 */

require_once __DIR__ . '/db.php';

/**
 * LA VERSION DU SCHÉMA — CALCULÉE, et non plus tenue à la main.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * IL Y AVAIT ICI `const VERSION_SCHEMA = 4;` et, juste au-dessus, la consigne :
 * « à monter dès qu'on touche aux tables ou aux colonnes. C'est le seul geste
 * qu'une modification de schéma demande ». Un seul geste, et il a été oublié
 * DEUX FOIS — pour `classes.bac_jeux`, puis pour `paths.supprime_le`.
 *
 * CE QUE L'OUBLI A COÛTÉ, ET IL FAUT L'ÉCRIRE EN ENTIER. `migrerSiNecessaire()`
 * compare la version stockée à celle-ci et REND LA MAIN si elles sont égales :
 * la base de Rémy, à jour de numéro, n'a donc jamais reçu les deux colonnes.
 * Résultat chez lui, en v909 :
 *
 *   · `/teacher/paths` nomme `supprime_le` → 500 → « Le serveur a refusé » sur
 *     la bibliothèque entière, pas seulement sur la corbeille ;
 *   · `etatDeSeance()` nomme `bac_jeux` → 500 sur `/login` et `/sync` → ses
 *     ÉLÈVES lisaient « Connexion impossible pour l'instant. Préviens ton
 *     professeur. »
 *
 * C'est mot pour mot la panne que l'en-tête de ce fichier raconte déjà, en
 * disant qu'elle est réparée. Elle l'était : on avait corrigé le déclencheur,
 * pas ce qui le commande.
 *
 * ON NE DEMANDE DONC PLUS DE S'EN SOUVENIR. La version est l'empreinte des
 * définitions elles-mêmes : ajouter, retirer ou retyper une colonne la change,
 * et la migration part toute seule. Reformuler un commentaire ne la change pas
 * — `colonnesDeLaDefinition()` les retire —, ce qui évite de faire migrer
 * trente bases pour une virgule.
 *
 * LA COLLISION EST SANS CONSÉQUENCE : deux schémas différents qui tomberaient
 * sur la même empreinte coûteraient une migration non faite, pas une base
 * abîmée — et une migration, ici, est idempotente.
 */
function versionDuSchema(): int
{
    static $vue = null;
    if ($vue !== null) return $vue;
    $signature = '';
    foreach (lesTablesDuSchema(dbPilote() === 'sqlite') as $table => $definition) {
        foreach (colonnesDeLaDefinition($definition) as $col => $type) {
            $signature .= "$table.$col:$type;";
        }
    }
    return $vue = (int) (crc32($signature) & 0x7fffffff);
}

/**
 * MIGRER, MAIS PAS À CHAQUE REQUÊTE.
 *
 * `migrer()` lance une quinzaine de `CREATE TABLE IF NOT EXISTS` et autant
 * d'`ALTER TABLE` qui échouent volontairement quand la colonne est déjà là.
 * C'est sans risque, mais le payer à chaque appel de l'API — trente élèves qui
 * se synchronisent toutes les dix secondes — serait absurde sur un hébergement
 * mutualisé.
 *
 * On garde donc la version appliquée dans `reglages`, et l'on ne migre que
 * lorsqu'elle diffère : une lecture d'une ligne, sur une table d'une poignée
 * d'entrées, en regard d'une mise à jour qui se fait toute seule.
 *
 * TOUTE ERREUR DE LECTURE VAUT « IL FAUT MIGRER ». Une base d'avant la table
 * `reglages` doit être rattrapée, pas contournée.
 */
function migrerSiNecessaire(?PDO $pdo = null): bool
{
    $pdo = $pdo ?: db();
    try {
        $s = $pdo->prepare('SELECT valeur FROM reglages WHERE cle = ?');
        $s->execute(['schema']);
        $vu = $s->fetchColumn();
        if ($vu !== false && (int) $vu === versionDuSchema()) return false;
    } catch (Throwable $t) {
        // Pas de table `reglages` : base d'avant, ou base vide. On migre.
    }

    migrer($pdo);

    try {
        $maj = $pdo->prepare('UPDATE reglages SET valeur = ? WHERE cle = ?');
        $maj->execute([(string) versionDuSchema(), 'schema']);
        if (!$maj->rowCount()) {
            $pdo->prepare(sqlInsereSansDoublon() . ' INTO reglages (cle, valeur) VALUES (?, ?)')
                ->execute(['schema', (string) versionDuSchema()]);
        }
    } catch (Throwable $t) {
        // On a migré, c'est l'essentiel. La marque se reposera au prochain coup.
    }
    return true;
}

function migrer(?PDO $pdo = null): void
{
    $pdo = $pdo ?: db();
    $sqlite = dbPilote() === 'sqlite';
    $moteur = $sqlite ? '' : ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
    $tables = lesTablesDuSchema($sqlite);

    foreach ($tables as $nom => $colonnes) {
        $pdo->exec("CREATE TABLE IF NOT EXISTS $nom ($colonnes)$moteur");
    }

    migrerLaSuite($pdo, $sqlite, $tables);
}

/**
 * LES DÉFINITIONS DES TABLES — une seule source, et elle est lisible d'ailleurs.
 *
 * ELLES ÉTAIENT ENFERMÉES DANS `migrer()`, et c'est ce qui a permis au défaut
 * de passer : rien, hors de cette fonction, ne pouvait vérifier qu'une base
 * porte bien toutes les colonnes qu'on déclare. Le harnais le fait maintenant
 * (`php tools/testApi.php`, « CHAQUE COLONNE DÉCLARÉE EXISTE VRAIMENT EN
 * BASE »), et il ne le pouvait pas avant.
 */
function lesTablesDuSchema(bool $sqlite): array
{
    // Le vocabulaire qui change d'un moteur à l'autre, dit une fois.
    $id      = $sqlite ? 'TEXT NOT NULL PRIMARY KEY' : 'CHAR(36) NOT NULL PRIMARY KEY';
    $ref     = $sqlite ? 'TEXT NOT NULL' : 'CHAR(36) NOT NULL';
    $refNull = $sqlite ? 'TEXT NULL' : 'CHAR(36) NULL';
    $txt     = $sqlite ? 'TEXT NOT NULL' : 'VARCHAR(190) NOT NULL';
    $txtNull = $sqlite ? 'TEXT NULL' : 'VARCHAR(190) NULL';
    $json    = $sqlite ? 'TEXT NOT NULL' : 'JSON NOT NULL';
    $date    = $sqlite ? "TEXT NOT NULL DEFAULT (datetime('now'))" : 'DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP';
    $dateN   = $sqlite ? 'TEXT NULL' : 'DATETIME NULL';
    $bool    = $sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'TINYINT(1) NOT NULL DEFAULT 0';
    $moteur  = $sqlite ? '' : ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
    // Le curseur monotone de la synchro. En SQLite, seul un INTEGER PRIMARY KEY
    // s'auto-incrémente : `seq` devient donc la clé primaire, et l'UUID du
    // client garde son unicité par un index — ce qui suffit à `INSERT OR
    // IGNORE`, qui déclenche sur n'importe quelle contrainte d'unicité.
    $tables = [];

    $tables['teachers'] = "
        id            $id,
        display_name  $txt,
        email         " . ($sqlite ? 'TEXT NOT NULL UNIQUE' : 'VARCHAR(190) NOT NULL UNIQUE') . ",
        password_hash $txt,
        created_at    $date";

    $tables['classes'] = "
        id         $id,
        teacher_id $ref,
        name       $txt,
        join_code  " . ($sqlite ? 'TEXT NOT NULL UNIQUE' : 'VARCHAR(12) NOT NULL UNIQUE') . ",
        level      $txtNull,
        archived   $bool,
        -- LE VERROU DE LA CLASSE. Rémy : « verrouiller la partie élève pour
        -- qu'il n'ait accès qu'à ce que je leur donne ». Quand il est posé,
        -- l'élève ne voit que les parcours qu'on lui a assignés — pas le
        -- catalogue, pas le mode libre.
        locked     $bool,
        -- Le mot affiché à toute la classe, ou vide.
        notice     $txtNull,
        -- LE MOMENT EN COURS. Rémy : « est-ce qu'il ne serait pas possible que
        -- lorsque les élèves se connectent, j'impose la séance, comme cela ils
        -- n'ont rien à lancer » et « pour le compte à rebours c'est pour
        -- terminer la séance ou mettre en pause ».
        --
        -- TROIS COLONNES, ET PAS UNE TABLE : ce sont trois valeurs par classe,
        -- qui ne s'empilent pas et dont on ne garde pas l'historique. Une table
        -- \u00ab moments \u00bb obligerait \u00e0 chercher \u00ab le dernier \u00bb \u00e0 chaque lecture,
        -- pour une information qui n'existe qu'au pr\u00e9sent.
        --
        --   · impose_path_id : le parcours que l'\u00e9l\u00e8ve ouvre TOUT SEUL en
        --     arrivant. Vide = il choisit ;
        --   · chrono_fin : quand le compte \u00e0 rebours atteint z\u00e9ro (UNIX) ;
        --   · chrono_a_zero : 'terminer' ou 'pause' \u2014 R\u00e9my voulait les deux,
        --     l'un pour ramasser les copies, l'autre pour reprendre la parole.
        impose_path_id $refNull,
        --   · impose_jusqu_a : JUSQU'À QUAND elle s'impose (UNIX).
        --
        --     Rémy : « si je ne clos pas une séance, à la maison l'élève aura
        --     toujours la séance en cours non ? » — oui, et sans fin. La
        --     séance en cours n'avait pas de date de péremption : posée un
        --     mardi matin et oubliée, elle s'ouvrait encore toute seule le
        --     samedi. Un instant, et non un drapeau : c'est la seule forme qui
        --     survit à un serveur qu'on ne redémarre jamais.
        impose_jusqu_a " . ($sqlite ? 'INTEGER' : 'BIGINT') . " NULL,
        --   · impose_ecran_seance : L'ÉCRAN DE SÉANCE, en un seul réglage —
        --     l'écran de départ que l'élève valide, le plein écran que son
        --     clic déclenche, et le profil fermé jusqu'à sa première étape
        --     finie.
        --
        --     ELLE S'APPELAIT `impose_plein_ecran` ET VALAIT ZÉRO PAR DÉFAUT.
        --     Rémy, 17 novembre : « une popup (en option chèck de base) ».
        --     « De base » veut dire COCHÉE, et une colonne à zéro par défaut ne
        --     sait pas l'être. D'où le défaut à UN, et le nom qui dit enfin
        --     tout ce que le réglage fait : le plein écran n'en est plus que
        --     le tiers visible.
        --
        --     L'ANCIENNE COLONNE RESTE DANS LES BASES DÉJÀ EN SERVICE, inerte :
        --     SQLite ne retire pas une colonne sans réécrire la table, et une
        --     réécriture pour gagner un entier par classe n'en vaut pas le
        --     risque. Les classes de Rémy repartent donc sur le défaut, qui est
        --     celui qu'il demande.
        --
        --     Rémy : « est ce que lorsque j'impose une séance, et que l'élève
        --     découvre la carte du monde je peux forcer le plein écran ? »,
        --     puis, une fois la contrainte du navigateur expliquée : « oui si
        --     la séance est imposée et laisse le bouton », et enfin « après
        --     peut être vaut il mieux le mettre en paramètre ».
        --
        --     IL A RAISON, ET MA PREMIÈRE ÉCRITURE ÉTAIT PIRE : le plein écran
        --     partait dès qu'une séance était imposée, sans qu'il puisse dire
        --     non. Or cela dépend de la salle — une 6e sur les postes de la
        --     salle informatique, oui ; une 3e sur ses propres téléphones,
        --     c'est à lui de voir.
        --
        --     PAR CLASSE ET AVEC LA SÉANCE IMPOSÉE, donc ici et non dans le
        --     parcours : un parcours donné par code dicté se fait aussi le
        --     soir à la maison, et personne n'a demandé le plein écran chez
        --     l'élève. C'est une décision de CONDUITE DE CLASSE, comme le
        --     verrou et le compte à rebours qui l'entourent.
        impose_ecran_seance INTEGER NOT NULL DEFAULT 1,
        --   · impose_profil_ouvert : le professeur A RENDU le profil à toute
        --     la classe, pour la séance imposée en cours.
        --
        --     Rémy, 17 novembre : « il ne peut accéder à son profil que si je
        --     l'y autorise ou qu'il a fini la séance ».
        --
        --     TROIS CHOSES OUVRENT LE PROFIL, ET ELLES NE SONT PAS AU MÊME
        --     ENDROIT. Le travail fait est décidé par l'ARDOISE de l'élève,
        --     qui le sait tout de suite et même hors ligne ; l'autorisation du
        --     professeur est décidée ICI, et elle a deux portées — toute la
        --     classe (cette colonne) ou un seul élève
        --     (`students.profil_ouvert`).
        --
        --     ELLE SE REMET À ZÉRO QUAND LA SÉANCE CHANGE, et c'est le point
        --     qui compte : une autorisation donnée mardi ne doit pas ouvrir le
        --     profil de jeudi. Voir `rendreLesProfils` dans api/index.php, qui
        --     suit le compte à rebours, éteint pour la même raison.
        --
        --     ET L'ON N'ÉCRIT PAS UN NOM DE VARIABLE PHP DANS CE COMMENTAIRE.
        --     Tout ce bloc est une chaîne PHP à GUILLEMETS : « dollar suivi
        --     d'un mot » y est interpolé, pas cité. La première écriture
        --     nommait la variable avec son dollar, et le serveur a crié
        --     « Undefined variable » à chaque migration — un avertissement
        --     dans un COMMENTAIRE SQL, que seul `php tools/testApi.php` a vu.
        impose_profil_ouvert $bool,
        --   · impose_profil_une_heure : QUAND LE PROFIL REVIENT TOUT SEUL.
        --
        --     Rémy, 8 décembre, après qu'un élève a retrouvé son profil en
        --     pleine heure : « Je vois bien qu'il faut le mettre en option.
        --     Quand une séance est lancée et que l'élève la commence, on peut
        --     se dire que ça va durer une heure et du coup après, on fait le
        --     1 » — le 1, c'est la règle du 17 novembre, « au moins un bout ».
        --
        --     À UN, le profil reste fermé UNE HEURE à partir du moment où
        --     l'élève commence, puis la première étape finie le rouvre. À
        --     ZÉRO, la première étape finie le rouvre tout de suite — la règle
        --     d'avant. Finir toute la séance, ou l'autorisation du
        --     professeur, l'ouvrent dans les deux cas.
        --
        --     UN PAR DÉFAUT, DANS LA COLONNE : c'est la règle qu'il propose,
        --     et mesuré le 8 décembre, une étape courte se finit en trois
        --     minutes — l'ancienne règle rendait le profil en plein cours.
        --
        --     L'HEURE SE COMPTE SUR L'ARDOISE, pas ici : c'est elle qui sait
        --     quand l'élève a commencé, et elle le sait hors ligne. Le serveur
        --     ne porte que le choix du professeur. Un réglage de CLASSE, comme
        --     la case de l'écran de séance juste au-dessus, et pour la même
        --     raison : il ne s'efface pas quand la séance change.
        impose_profil_une_heure INTEGER NOT NULL DEFAULT 1,
        --   · programme_path_id, programme_des, programme_ecran : LA SÉANCE QUI
        --     SE METTRA EN DIRECT TOUTE SEULE, à l'heure dite (remarque 222).
        --     Rémy : « Donner : oui pour les 3 », dont « mettre en direct demain
        --     à 8 h 30 ». Sans emploi du temps — il l'a dit : une heure, séance
        --     par séance. Le premier élève qui se synchronise après l'heure
        --     l'allume (voir imposeEncoreValide, api/lib/seance.php).
        programme_path_id $refNull,
        programme_des " . ($sqlite ? 'INTEGER' : 'BIGINT') . " NULL,
        programme_ecran INTEGER NOT NULL DEFAULT 0,
        --   · hors_seance : la classe est FERMÉE quand aucune séance n'est
        --     imposée, et l'élève ne voit alors que le mot du professeur.
        --
        --     RÉMY : « j'aimerai aussi le fait de bloquer les élèves chez eux.
        --     C'est à dire que juste la séance imposée fonctionne mais par
        --     contre si il se connecte, on leur dit que pour l'instant ce n'est
        --     disponible qu'au collège (je peux mettre le message de mon
        --     choix) », puis, sur ce qu'il veut vraiment : « Je peux choisir
        --     qu'il ne puisse avoir accès à rien à la maison pour la simple
        --     raison que pour le moment je veux suivre ce qu'ils font et voir
        --     le debug ».
        --
        --     C'EST LA SÉANCE IMPOSÉE QUI OUVRE LA PORTE, et non une heure ni
        --     une adresse réseau. Un horaire se trompe le jour où le cours
        --     tombe ailleurs, et une adresse réseau ne distingue pas le
        --     collège d'un téléphone posé dans la cour. La séance imposée, elle,
        --     dit exactement ce qu'on veut dire : « je suis là, et je regarde ».
        hors_seance    $bool,
        --   · hors_seance_mot : ce qu'on lit alors. « je peux mettre le message
        --     de mon choix » — c'est donc le sien, et il y a un défaut pour
        --     celui qui coche sans écrire.
        hors_seance_mot $txtNull,
        --   · hors_seance_exos : CE QU'ON LAISSE PASSER MALGRÉ LA PORTE FERMÉE.
        --
        --     RÉMY : « si il est bloqué chez lui car j'empêche l'accès, je
        --     peux laisser libre qqs exercices que j'aurais défini mais
        --     attention c'est la seule chose qu'il peut faire, il ne peut pas
        --     aller sur son profil ou autre », puis : « si j'empêche l'accès
        --     pour une classe, je peux autoriser des exercices spécifiquement
        --     pour cette classe ».
        --
        --     LA LISTE EST EXCLUSIVE, ET C'EST TOUT LE SUJET. Porte fermée ne
        --     devient pas porte entrouverte sur le logiciel : le voile reste,
        --     et il ne laisse passer que ce qu'il nomme. Pas de profil, pas de
        --     catalogue, pas de bac à sable — l'élève ouvre un de ces
        --     exercices, le fait, et revient au voile.
        --
        --     DES IDENTIFIANTS SÉPARÉS PAR DES VIRGULES, comme `bac_jeux` :
        --     on n'y range que des identifiants du catalogue, qui n'ont ni
        --     virgule ni espace.
        --
        --     NULL ET VIDE SONT LA MÊME CHOSE ICI, contrairement à `bac_jeux` :
        --     rien d'autorisé veut dire porte close, qui est le comportement
        --     d'avant et le défaut.
        hors_seance_exos $txtNull,
        chrono_fin     " . ($sqlite ? 'INTEGER' : 'BIGINT') . " NULL,
        chrono_a_zero  $txtNull,
        --   · pause_mot : LA CLASSE EST EN PAUSE, TOUT DE SUITE.
        --
        --     RÉMY : « je n'ai pas réussi à mettre toute la classe en pause ».
        --
        --     Il n'y arrivait pas parce que cela n'existait pas. Le voile de
        --     pause existait bien — celui qui couvre l'écran de l'élève et lui
        --     garde son travail dessous —, mais il ne pouvait être déclenché
        --     que par un COMPTE À REBOURS arrivé à zéro avec `chrono_a_zero =
        --     'pause'`. Pour reprendre la parole maintenant, il fallait donc
        --     lancer une minuterie et l'attendre. Et le bouton qui s'appelait
        --     « Mettre en pause » faisait tout autre chose : il fermait le
        --     catalogue (`locked`), ce qui ne se voit pas chez l'élève qui
        --     travaille déjà. Deux gestes, le même mot, et aucun des deux ne
        --     faisait ce qu'il demandait.
        --
        --     UNE COLONNE DE TEXTE ET NON UN DRAPEAU : la chaîne vide dit
        --     « pas en pause », et tout le reste est le mot qu'il veut y
        --     écrire — « on corrige au tableau », « rangez vos cahiers ». Un
        --     drapeau aurait demandé une seconde colonne le jour où il aurait
        --     voulu dire pourquoi, et il le veut toujours : c'est déjà vrai de
        --     `hors_seance_mot` juste au-dessus.
        pause_mot      $txtNull,
        --   · bac_ferme : le bac à sable de ceux qui ont fini. Ouvert par
        --     défaut — une fonction qu'il faut allumer pour la découvrir n'est
        --     jamais découverte. Il y a des heures où l'on veut que celui qui a
        --     fini relise ou aide son voisin : c'est ce que ferme ce drapeau.
        bac_ferme      $bool,
        --   · bac_minutes : combien de temps dure le bac à sable, en minutes.
        --     Rémy, interrogé sur ce qui doit borner les jeux du bac : « un
        --     temps, réglé par vous ». Le compte part quand l'ÉLÈVE ouvre le
        --     bac, pas à l'heure de la classe : celui qui finit dix minutes
        --     avant les autres a droit aux mêmes dix minutes de jeu. NULL ou 0
        --     veut dire « pas de limite », ce qui reste le défaut.
        bac_minutes    " . ($sqlite ? 'INTEGER' : 'INT NULL') . ",
        --   · tout_ouvert_jusqu_a : TOUS LES EXERCICES OUVERTS À CETTE CLASSE,
        --     jusqu'à cet instant (secondes). Rémy : « quand on est en direct,
        --     les élèves font leur exercice et j'aimerais par exemple 10 minutes
        --     avant la fin ouvrir tous les exercices ». Un INSTANT et non un
        --     drapeau : la porte se referme seule à la sonnerie, et l'élève qui
        --     rentre chez lui ne la trouve pas ouverte.
        tout_ouvert_jusqu_a " . ($sqlite ? 'INTEGER' : 'BIGINT NULL') . ",
        --   · bac_jeux : CE QU'IL Y A DEDANS, quand le professeur l'a choisi.
        --     Rémy : « pour le bac à sable j'aimerai quand même bien pouvoir
        --     éditer le contenu ». Le noyau savait déjà recevoir une liste —
        --     `jeuxDuBac(trouver, liste)`, « la liste du professeur, sinon
        --     celle par défaut » — mais rien ne la rangeait ni ne la portait
        --     jusqu'à l'élève. C'est cette colonne qui manquait, et elle seule.
        --
        --     DES IDENTIFIANTS SÉPARÉS PAR DES VIRGULES, et non du JSON : on
        --     n'y range que des identifiants d'exercice du catalogue, qui n'ont
        --     ni virgule ni espace. Une colonne JSON demanderait un décodage
        --     des deux côtés pour ranger une liste de mots.
        --
        --     NULL VEUT DIRE « CELLE PAR DÉFAUT », et c'est différent de la
        --     liste VIDE : vide, c'est un professeur qui a tout retiré, et son
        --     bac doit alors rester vide plutôt que de se remplir tout seul de
        --     ce qu'il vient d'enlever.
        bac_jeux       $txtNull,
        -- ── LE DÉFI CHRONOMÉTRÉ DE LA CLASSE ───────────────────────────────
        --
        -- RÉMY : « je peux lancer un challenge chronométré, le plus de calcul
        -- et toute la classe participe et au bout du challenge, un tableau de
        -- High score. Exemple : je lance le défi. Et là tous les élèves
        -- reçoivent des calculs, il faut taper la réponse ou QCM, aux choix,
        -- et au bout d'une minute, tableau de score pour tout le monde, et on
        -- reprend la suite des exercices normalement ».
        --
        -- CINQ COLONNES, ET PAS UNE TABLE : comme le moment en cours, un défi
        -- n'existe qu'au présent — il y en a un ou il n'y en a pas. Les SCORES,
        -- eux, s'empilent : ils ont leur table.
        --
        --   · defi_exo : l'exercice du catalogue qui fournit les questions.
        --     Rémy : « on pourrait faire cela avec les générateurs ». Rien à
        --     écrire à la volée, donc : il choisit, et le générateur fait la
        --     série.
        defi_exo       $txtNull,
        --   · defi_graine : LA MÊME SÉRIE POUR TOUT LE MONDE. Sans elle,
        --     chaque ardoise tirerait ses propres questions et le classement
        --     comparerait trente épreuves différentes. Les générateurs sont
        --     déjà déterministes : une graine suffit.
        defi_graine    $txtNull,
        --   · defi_mode : 'saisie' ou 'qcm' — « aux choix », et c'est le sien.
        defi_mode      $txtNull,
        --   · defi_debut et defi_fin : DEUX INSTANTS, jamais une durée (UNIX).
        --     C'est la règle du compte à rebours, et elle vaut doublement ici :
        --     une durée commence à vieillir dès qu'elle est écrite, et une
        --     ardoise qui interroge deux secondes plus tard aurait deux
        --     secondes de plus que les autres. `defi_debut` sert en plus
        --     d'identifiant du défi dans la table des scores.
        defi_debut     " . ($sqlite ? 'INTEGER' : 'BIGINT') . " NULL,
        defi_fin       " . ($sqlite ? 'INTEGER' : 'BIGINT') . " NULL,
        --   · defi_manches et defi_duree : LE DÉFI EN PLUSIEURS REPRISES.
        --
        --     RÉMY, après l'avoir lancé en classe : « Le défi ca cartonne, des
        --     idées dans ce style ». Une minute d'affilée ne laisse aucune
        --     place au professeur ; trois manches de quarante secondes lui
        --     donnent deux pauses pour commenter, sans rien démonter.
        --
        --     DEUX COLONNES ET NON UNE, parce que `defi_fin - defi_debut` ne
        --     suffit plus à dire la durée d'UNE manche : il faut en retrancher
        --     les pauses. L'ardoise a besoin des deux pour savoir dans quelle
        --     manche elle est, et elle ne doit pas avoir à le deviner.
        --
        --     NULLABLES : un défi d'une seule manche n'écrit rien ici, et les
        --     défis lancés avant cette version non plus. Une colonne vide se
        --     lit « une manche », ce qui est la verite.
        defi_manches   " . ($sqlite ? 'INTEGER' : 'INT') . " NULL,
        defi_duree     " . ($sqlite ? 'INTEGER' : 'INT') . " NULL,
        --   · defi_but : L'OBJECTIF COMMUN, en points, quand il y en a un.
        --
        --     RÉMY : « Le défi ca cartonne, des idées dans ce style ». Un
        --     classement récompense les RAPIDES — il l'avait déjà senti en
        --     choisissant « podium + ta place » plutôt que les trente prénoms.
        --     Un but commun est son contraire exact : la classe marque
        --     ENSEMBLE, celui qui fait deux points pousse la barre autant que
        --     les deux du plus rapide, et à la fin on gagne ou on perd tous.
        --
        --     NULL veut dire « pas de but » : c'est le défi ordinaire, avec son
        --     classement. La colonne ne décide donc de rien quand elle est vide.
        defi_but       " . ($sqlite ? 'INTEGER' : 'INT') . " NULL,
        --   · defi_equipes : DEUX ÉQUIPES, ou la classe entière.
        --
        --     Le tiers chemin entre le classement et le but commun : on garde
        --     la compétition, mais elle se joue entre GROUPES, et l'élève lent
        --     y pousse sa couleur comme les autres. Rien à régler : le serveur
        --     partage la classe en deux, une ligne sur deux, et la répartition
        --     ne bouge pas d'un défi à l'autre.
        defi_equipes   $bool,
        --   · defi_malus : CE QUE COÛTE UNE FAUTE, en points.
        --
        --     RÉMY : « j'ai un élève qui a cliqué n'importe quoi en qcm et aue
        --     plein de point, il faudrait faire qqch ». Puis, en proposant
        --     lui-même les leviers : « on peut mettre une option enelevr des
        --     points ou bloquer si trop de mauvais réponses ou mettre plus de
        --     case dans le qcm ». Il a choisi le premier.
        --
        --     C'EST LE SEUL LEVIER QUI ANNULE LE CALCUL SANS EXCLURE PERSONNE.
        --     Quatre propositions, une chance sur quatre, et la seule limite
        --     était la vitesse du doigt : marteler rapportait plus que
        --     réfléchir. À une faute = une bonne réponse, une réponse au hasard
        --     rapporte en moyenne (1/4 − 3/4) = −0,5 point. Marteler devient
        --     perdant tout seul, et celui qui cherche ne perd presque rien —
        --     il se trompe peu.
        --
        --     NULL VEUT DIRE « LE DÉFAUT », ET NON « SANS PÉNALITÉ » : les
        --     défis lancés avant cette version ne portent pas la colonne, et
        --     ils doivent se comporter comme les suivants. Zéro, lui, veut
        --     dire sans pénalité, et c'est un choix du professeur.
        defi_malus     " . ($sqlite ? 'INTEGER' : 'INT') . " NULL,
        --   · defi_params : LES RÉGLAGES DE L'EXERCICE, pour ce défi-là.
        --
        --     RÉMY : « pour le défi, quand ce sont des exercices à pas, je ne
        --     peux choisir le pas ». Le défi prenait l'exercice et ses
        --     réglages PAR DÉFAUT : sur un exercice à marches, il tirait dans
        --     toutes, alors que le professeur qui lance un défi vient de
        --     travailler UNE règle précise au tableau.
        --
        --     DU JSON, ET BORNÉ : il repart vers trente ardoises à chaque
        --     battement. Vide ou NULL veut dire « les réglages de l'exercice »,
        --     c'est-à-dire le défi d'avant cette version.
        defi_params    $txtNull,
        --   · defi_classement : SUR QUOI ON CLASSE, quand ce n'est pas le score.
        --
        --     RÉMY, 2 décembre : « Les défis de la classe ca cartonne, peut
        --     être améliorer ou mieux classer ». Puis « ok pour 3, 4 ».
        --
        --     LE CLASSEMENT AU SCORE MET LES TROIS MÊMES PRÉNOMS SUR LE PODIUM
        --     à chaque défi : c'est le plus rapide de la classe qui gagne, et
        --     il l'était déjà la semaine dernière.
        --       · 'progres' : chacun contre SON record sur ce défi-là. Le
        --         podium est celui des plus gros progrès — et l'élève passé de
        --         4 à 9 y monte devant celui qui est resté à 22.
        --       · 'paliers' : AUCUN classement. Trois seuils — bronze, argent,
        --         or — que tout le monde peut atteindre le même jour.
        --     NULL veut dire « au score », c'est-à-dire le défi d'avant.
        defi_classement $txtNull,
        --   · defi_or : LE SEUIL DE L'OR, en points, pour le défi à paliers.
        --     L'argent et le bronze s'en déduisent (deux tiers, un tiers) : un
        --     seul nombre à annoncer, donc un seul à choisir.
        defi_or        " . ($sqlite ? 'INTEGER' : 'INT') . " NULL,
        -- ── LE DUEL : un tournoi à la suisse, joué en défis ───────────────
        --
        -- RÉMY : « on oppose les élèves deux par deux, et ceux qui gagnent on
        -- les oppose aux gagnants et les perdants contre les perdants ».
        --
        --   · duel_json : tout le tournoi — les joueurs, chaque tour, ses
        --     paires et ses résultats. Voir lib/duel.php.
        --   · duel_tour : le tour en cours. C'est la colonne sur laquelle
        --     l'écriture se CONDITIONNE (`WHERE duel_tour = ?`) : trente
        --     battements arrivent dans la même seconde, un seul pose le tour
        --     suivant. Au-delà du dernier tour, le tournoi est clos.
        duel_json      $txtNull,
        duel_tour      " . ($sqlite ? 'INTEGER' : 'INT') . " NULL,
        -- ── LES AUTOMATISMES : ce que la classe a déjà vu ─────────────────
        --
        -- RÉMY : « il y a qqch à repenser dans ce que l'on met dedans, j'ai du
        -- mal », puis « Ok allons-y pour les automatismes je te fais
        -- confiance ». Le professeur coche un chapitre le jour où il est fait,
        -- UNE FOIS ; c'est gardé ICI, par classe, pour que la fenêtre se
        -- rouvre réglée la semaine suivante, sur n'importe quelle machine.
        --
        --   · auto_reglage : du JSON — { themes: { <thème>: 'AAAA-MM-JJ' },
        --     recentes: 0..10 }. La date est celle du jour où l'on a coché :
        --     c'est elle qui fait d'un chapitre une question « récente » ou
        --     une révision. NULL veut dire « rien de coché ».
        auto_reglage   $txtNull,
        -- ── LE JEU DE CLASSE EN COURS ─────────────────────────────────────
        --
        -- RÉMY : « Fais tout » — c'est-à-dire : les quatre jeux de classe,
        -- joués pour de vrai à trente ardoises, et non plus en démonstration.
        --
        --   · jeu_type : 'plateau', 'chat', 'ruee' ou 'pluie'.
        --   · jeu_graine : LA MÊME GRAINE POUR TOUT LE MONDE. Elle suffit à
        --     reconstruire le terrain, les nombres posés et la suite des
        --     consignes : les trente ardoises les recalculent chacune de leur
        --     côté, à l'identique, et le serveur n'en range RIEN. C'est la
        --     décision déjà prise pour les questions du défi, et pour la même
        --     raison : un terrain rangé en base serait une seconde vérité à
        --     tenir d'accord avec le code qui le dessine.
        --   · jeu_reglages : ce que le professeur a choisi (les familles de
        --     consignes, le style, l'opération). Du JSON, parce que les quatre
        --     jeux n'ont pas les mêmes réglages et qu'une colonne par réglage
        --     ferait quinze colonnes dont douze vides.
        jeu_type       $txtNull,
        jeu_graine     $txtNull,
        jeu_debut      " . ($sqlite ? 'INTEGER' : 'BIGINT') . " NULL,
        jeu_fin        " . ($sqlite ? 'INTEGER' : 'BIGINT') . " NULL,
        jeu_reglages   $txtNull,
        created_at $date,
        FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE";

    // `first_name` est CHIFFRÉ (voir lib/coffre.php) ; `first_name_key` est son
    // index aveugle, seule façon de retrouver « l'élève qui s'appelle Léa »
    // sans pouvoir lire le prénom. En SQLite, TEXT ne borne rien, mais le
    // chiffré est plus long que le clair : en MySQL il faut de la place.
    //
    // LA LISTE FOURNIE PAR LE PROFESSEUR. Rémy : « pour la connexion, fais aussi
    // une connexion avec identifiant et code élève, je fournirai la liste. »
    //
    // Deux façons d'entrer coexistent, et elles ne protègent pas la même chose :
    //
    //   · CODE DE CLASSE + PRÉNOM — l'élève se déclare. Rien à préparer, mais
    //     n'importe qui connaissant le code peut se dire « Léa ».
    //   · IDENTIFIANT + CODE — le professeur a écrit la liste. Seul celui qui
    //     est dessus entre, et sous le nom qu'on lui a donné.
    //
    // `login` est un nom de personne : il est CHIFFRÉ comme le prénom, et cherché
    // par son index aveugle `login_key`.
    //
    // LE CODE EST CHIFFRÉ, PAS HACHÉ, et c'est un choix qu'il faut assumer.
    // Haché, il serait plus orthodoxe — mais alors PERSONNE ne pourrait le
    // relire, y compris Rémy, et un élève qui perd son billet au milieu de
    // l'heure obligerait à en tirer un neuf, ce qui invalide le billet qu'il
    // retrouvera dans sa poche cinq minutes plus tard. Un professeur doit
    // pouvoir RÉIMPRIMER sa liste.
    //
    // Le prix est faible et il est connu : celui qui tient la base ET la clé
    // lit les codes. Mais celui-là lit déjà les prénoms, les réponses et les
    // messages — il a tout, et un code d'entrée de plus ne change pas sa
    // situation. Ce que le chiffrement protège ici, c'est le fichier qui part
    // seul, et de ce danger-là le code est protégé comme le reste.
    $tables['students'] = "
        id             $id,
        class_id       $ref,
        first_name     " . ($sqlite ? 'TEXT NOT NULL' : 'VARCHAR(255) NOT NULL') . ",
        first_name_key " . ($sqlite ? 'TEXT NULL' : 'CHAR(64) NULL') . ",
        login          " . ($sqlite ? 'TEXT NULL' : 'VARCHAR(255) NULL') . ",
        login_key      " . ($sqlite ? 'TEXT NULL' : 'CHAR(64) NULL') . ",
        access_code    $txtNull,
        token_hash   $txt,
        -- CE QU'IL A SOUS LES YEUX EN CE MOMENT — une ligne, pas un journal.
        --
        -- Rémy : « on ne peut jamais vraiment voir l'écran de l'élève, juste son
        -- exercice, car c'est créé de façon aléatoire. » Le relevé porte
        -- l'exercice, LA GRAINE (c'est elle qui manquait : elle rend la question
        -- reproductible à l'identique) et l'énoncé abrégé.
        --
        -- ÉCRASÉE À CHAQUE FOIS, et c'est le fond du choix. Un événement de
        -- journal par question aurait doublé le journal, et le direct ne lit que
        -- les quarante derniers événements de chaque élève : on aurait payé la
        -- question d'aujourd'hui avec la moitié de l'historique. Une colonne ne
        -- grandit pas.
        --
        -- CHIFFRÉE COMME LE PRÉNOM. Ce n'est pas la réponse de l'élève — elle,
        -- elle voyage par le journal —, mais c'est ce qu'un élève NOMMÉ est en
        -- train de faire, à la minute. Le fichier qui part seul ne doit pas le
        -- dire (voir « Le fichier tel qu'on l'emporterait » dans testApi).
        ecran        $txtNull,
        ecran_ts     $dateN,
        -- Un élève peut être mis de côté sans être effacé : il ne peut plus
        -- se rattacher, mais son travail reste lisible jusqu'à la purge.
        blocked      $bool,
        -- Le professeur a rendu SON profil à CET élève, pendant la séance
        -- imposée en cours — celui qui a fini en avance, celui qui a besoin de
        -- relire ses erreurs. Rémy : « si je l'y autorise ». Comme
        -- `classes.impose_profil_ouvert`, elle se remet à zéro quand la séance
        -- change : sans cela, l'autorisation d'une heure vaudrait pour toutes
        -- les suivantes, et le réglage serait à défaire élève par élève.
        profil_ouvert $bool,
        -- LE TEMPS MAJORÉ DE CET ÉLÈVE (remarque 107 : « configurer dans les
        -- classes en rajoutant un temps majoré pour certains élèves ») : un
        -- pourcentage EN PLUS, « 33 » pour le tiers-temps, de 1 à 300 au
        -- pour-cent près (remarque 108 : « le régler finement »), ou 'sans'
        -- (pas de chrono) ; NULL, le temps de tous. ON GARDE LE TEMPS, JAMAIS
        -- LA RAISON : un trouble dys est une donnée de santé, et le logiciel
        -- n'a pas à la connaître.
        temps_majore $txtNull,
        -- L'ÉLÈVE TEST DE LA CLASSE (remarque 227). Rémy : « un élève test par
        -- classe, la possibilité de voir ce que voit l'élève d'une classe ». Un
        -- par classe, créé à la demande du professeur ; il voit tout ce que
        -- la classe voit, apparaît au direct marqué « test », et ne compte
        -- NULLE PART : ni effectif, ni bilan, ni billet, ni ligue, ni cartes.
        est_test     $bool,
        created_at   $date,
        last_seen_at $dateN,
        FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE";

    // UN ÉLÈVE, PLUSIEURS APPAREILS — et c'est le fond de l'affaire.
    //
    // Le jeton vivait dans une colonne de `students`. Se rattacher en
    // délivrait un neuf ET ÉCRASAIT LE PRÉCÉDENT : l'ordinateur de la salle
    // informatique cessait de synchroniser dès que l'élève ouvrait
    // l'application chez lui. Sans un mot — la synchro traite un 401 comme une
    // panne de réseau, donc « on réessaiera plus tard », donc jamais. Le
    // travail restait sur la machine de l'école et le professeur ne le voyait
    // pas arriver.
    //
    // Mesuré en essayant : deuxième rattachement du même prénom, et le premier
    // jeton répond 401 pour toujours.
    //
    // Une ligne par jeton répare cela sans rien coûter, et l'effacement d'un
    // élève les emporte tous en cascade — donc « je détruirai la liste des
    // élèves » reste vrai.
    $tables['student_tokens'] = "
        token_hash   " . ($sqlite ? 'TEXT NOT NULL PRIMARY KEY' : 'CHAR(64) NOT NULL PRIMARY KEY') . ",
        student_id   $ref,
        created_at   $date,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE";

    $tables['events'] = $sqlite ? "
        seq        INTEGER PRIMARY KEY AUTOINCREMENT,
        id         TEXT NOT NULL UNIQUE,
        student_id $ref,
        device_id  $txt,
        type       $txt,
        ts         INTEGER NOT NULL,
        payload    $json,
        created_at $date,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE" : "
        id         CHAR(36) NOT NULL PRIMARY KEY,
        seq        BIGINT NOT NULL AUTO_INCREMENT UNIQUE,
        student_id CHAR(36) NOT NULL,
        device_id  VARCHAR(64) NOT NULL,
        type       VARCHAR(32) NOT NULL,
        ts         BIGINT NOT NULL,
        payload    JSON NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE";

    $tables['paths'] = "
        id         $id,
        teacher_id $ref,
        name       $txt,
        data       $json,
        updated_at $date,
        --   · folder_id : LE DOSSIER OÙ LE PROFESSEUR L'A RANGÉ.
        --
        --     Rémy : « j'ai créé des dossiers pour y mettre des parcours à ma
        --     session précédente, il ne sont pas restés ».
        --
        --     MESURÉ (tools/dossiersDeParcours.mjs) : on crée « Sixièmes », on
        --     y range un parcours, on vide le navigateur, on recharge — le
        --     dossier n'existe plus et le parcours est revenu à la racine. Le
        --     serveur ne rendait que `id, name, data, updated_at` : le
        --     rangement était un choix LOCAL, par décision explicite d'une
        --     version précédente (« des choix de rangement propres à chaque
        --     machine »).
        --
        --     CETTE DÉCISION ÉTAIT FAUSSE, et c'est Rémy qui l'a dit le
        --     premier, à propos des classes : « la référence est ce qui est
        --     sur la base de données prioritairement ». Un professeur qui
        --     range sa bibliothèque au collège la veut rangée chez lui. NULL
        --     ou 'root' = à la racine.
        folder_id  $txtNull,
        --   · supprime_le : LA CORBEILLE, et c'est une SUPPRESSION DOUCE.
        --
        --     Rémy : « supprimer en bloc, mettre dans la corbeille ».
        --
        --     POURQUOI UNE COLONNE ET NON UN `DELETE`. D'abord parce qu'une
        --     suppression en bloc sur une année de préparation est le genre de
        --     geste qu'on ne fait qu'une fois. Ensuite, et surtout, parce que
        --     `assignments.path_id` est en ON DELETE CASCADE : effacer vraiment
        --     un parcours emporterait SILENCIEUSEMENT la trace des séances
        --     qu'on a données avec. Rémy, interrogé : « on prévient, et on
        --     garde le bilan ».
        --
        --     NULL = vivant. Une date = dans la corbeille depuis ce jour-là.
        --     `purgerSiNecessaire()` efface pour de bon au-delà de trente
        --     jours — c'est le choix de Rémy : « il y reste 30 jours, puis part
        --     tout seul ». Une corbeille qu'il faut penser à vider est une
        --     seconde bibliothèque à gérer.
        supprime_le $dateN,
        FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE";

    // `path_identity` — L'IDENTITÉ DU TRAVAIL, FIGÉE AU MOMENT OÙ ON DONNE.
    //
    // Elle est calculée par le navigateur (`identiteDeParcours`, une empreinte
    // du CONTENU) et envoyée ici. Le serveur ne saurait pas la recalculer, et
    // c'est tant mieux : il n'a pas à connaître cette définition.
    //
    // POURQUOI ELLE DOIT VIVRE EN BASE. L'élève la recalculait chez lui, à la
    // réception. Tant que le parcours ne bougeait pas, tout le monde tombait
    // sur la même — mais dès qu'on COMPLÈTE une séance, celui qui l'avait déjà
    // garde l'ancienne et celui qui la reçoit après en obtient une neuve.
    // MESURÉ : Tom « path_cDPF7NX », Emma « path_cK8LZGE », même séance, même
    // contenu. Or le bilan de séance filtre les travaux sur cette identité
    // (`runsDeLaSeance`, js/core/bilanSeance.js) : l'un des deux élèves en
    // tombait, sans un mot. Une identité qu'on recalcule n'est pas une
    // identité.
    $tables['assignments'] = "
        id            $id,
        path_id       $ref,
        class_id      $refNull,
        student_id    $refNull,
        due_at        $dateN,
        path_identity $txtNull,
        created_at    $date,
        FOREIGN KEY (path_id) REFERENCES paths(id) ON DELETE CASCADE,
        FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE";

    // REMETTRE UN ÉLÈVE À ZÉRO SUR UNE SÉANCE.
    //
    // RÉMY : « j'ai créé un élève virtuel dans la classe puis je réinitialise
    // la séance depuis mon poste comme s'il ne l'avait jamais commencée ».
    //
    // POURQUOI UNE LIGNE EN BASE, ALORS QU'ON EFFACE DÉJÀ LES ÉVÉNEMENTS.
    // Effacer au serveur ne suffit pas : l'appareil de l'élève garde SON
    // journal, et c'est lui qui dessine l'écran. Comme ses événements sont
    // déjà synchronisés, il ne les repousse pas — mais il ne les oublie pas
    // non plus. Il faut donc le LUI DIRE, et cette ligne est le message :
    // `/sync` la lui rend, il oublie ce qui précède, et l'on ne la relit plus.
    //
    // ELLE NE S'EFFACE PAS APRÈS COUP, et c'est voulu : un élève qui ouvre son
    // poste trois jours plus tard doit l'apprendre aussi. Une ligne par remise
    // à zéro et par parcours, c'est quelques octets par an et par élève.
    // ── LE JOURNAL DES CONNEXIONS ─────────────────────────────────────────
    //
    // RÉMY : « J'aimerai aussi que tu enregistres les connexions que je puisse
    // suivre ce qu'ils font ».
    //
    // UNE LIGNE PAR ENTRÉE, ET SEULEMENT À L'ENTRÉE. Le battement de l'élève
    // frappe le serveur toutes les dix secondes : en écrire une ligne ferait
    // trois cent soixante lignes par heure et par élève, c'est-à-dire un
    // journal qu'on ne lit pas. On écrit donc quand il S'IDENTIFIE — le moment
    // qui répond à sa question.
    //
    // ET L'ON RANGE LE CONTEXTE, parce que c'est lui qui l'intéresse. « pour le
    // moment je veux suivre ce qu'ils font et voir le debug » : savoir que Tom
    // s'est connecté à 21 h 40 ne vaut que si l'on sait qu'il n'y avait pas
    // cours. Trois valeurs, décidées par le serveur au moment où il ouvre :
    //
    //     'seance'  une séance était imposée — il est en classe ;
    //     'maison'  la porte était fermée — il arrive de chez lui, et il n'a
    //               trouvé que le voile (ou les exercices laissés libres) ;
    //     'libre'   ni l'un ni l'autre — le cas ordinaire hors de l'heure.
    //
    // AUCUNE ADRESSE RÉSEAU, et c'est délibéré. Elle ne dirait pas « chez
    // lui » — un téléphone dans la cour sort par la 4G, et le collège entier
    // sort par une seule adresse — et elle serait une donnée personnelle de
    // plus à garder sur des mineurs. Le contexte répond à la question posée ;
    // l'adresse n'y répondrait pas, et coûterait cher.
    $tables['connexions'] = "
        id         $id,
        student_id $ref,
        class_id   $refNull,
        le         $date,
        contexte   $txtNull,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
        FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE";

    $tables['reinitialisations'] = "
        id         $id,
        student_id $ref,
        path_id    $txt,
        le         $date,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE";

    // --- Ce que Rémy a demandé en plus -----------------------------------

    // UN MOT À UN ÉLÈVE. « la possibilité d'envoyer un message
    // individuellement ». Le message est tiré par l'élève à sa prochaine
    // synchro ; `read_at` dit s'il l'a vu, ce qui évite au professeur de
    // répéter à voix haute ce qu'il vient d'écrire.
    //
    // `genre` DISTINGUE LE MOT DE L'INDICE, et ce n'est pas une nuance
    // d'affichage. Le mot prend l'écran et se ferme d'un bouton « J'ai lu » —
    // c'est ce qu'il faut pour « arrêtez tout ». L'indice se pose à CÔTÉ de la
    // question et n'interrompt rien — c'est ce qu'il faut pour « regarde la
    // retenue », où interrompre détruirait la pensée qu'on veut aider.
    $tables['messages'] = "
        id         $id,
        student_id $refNull,
        class_id   $refNull,
        body       TEXT NOT NULL,
        genre      $txtNull,
        created_at $date,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
        FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE";

    // QUI A LU QUOI — une table séparée, et non une colonne `read_at` sur le
    // message. La colonne suffisait tant qu'un message allait à UN élève ; dès
    // qu'il va à la classe entière, elle ne sait plus dire « lu par 22 sur 24 »,
    // et le premier élève qui lit marquerait le message lu pour tous. Une ligne
    // par lecteur répond aux deux cas avec la même requête.
    $tables['message_reads'] = "
        message_id $ref,
        student_id $ref,
        read_at    $date,
        PRIMARY KEY (message_id, student_id),
        FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE";

    // LE DÉBLOCAGE D'UN EXERCICE. « pouvoir supprimer ou autoriser le saut d'un
    // exercice au cas où un exercice plante et empêche la progression ».
    //
    // Deux gestes différents, et c'est pour cela qu'il y a une colonne `mode` :
    //   · `saut`     — l'élève voit un bouton « passer cet exercice » ;
    //   · `retire`   — l'exercice disparaît du parcours, comme s'il n'y était
    //                  pas ; c'est le geste quand un exercice plante vraiment.
    // La portée est la classe (tout le monde) ou un élève (lui seul).
    // UNE TABLE POUR RETENIR CE QUI A DÉJÀ ÉTÉ FAIT.
    //
    // Les migrations de STRUCTURE se rejouent sans risque : « ajoute cette
    // colonne » échoue proprement quand elle est là. Les migrations de DONNÉES,
    // non — recalculer trente empreintes est inutile la deuxième fois, et
    // certaines réparations seraient franchement fausses si on les rejouait.
    // D'où ce registre, minuscule et suffisant : une clé, une valeur.
    $tables['reglages'] = "
        cle    " . ($sqlite ? 'TEXT NOT NULL PRIMARY KEY' : 'VARCHAR(64) NOT NULL PRIMARY KEY') . ",
        valeur TEXT NOT NULL,
        maj    $date";

    // CE QUE L'ÉLÈVE SIGNALE QUAND ÇA NE MARCHE PAS.
    //
    // Rémy : « un bouton désactivable ou non qui permet à l'élève d'envoyer un
    // bug et de prendre une photo d'écran ».
    //
    // POURQUOI UNE TABLE ET PAS UN MESSAGE. `messages` va du professeur vers
    // l'élève : une ligne y porte un destinataire, pas un expéditeur, et sa
    // lecture s'accuse dans `message_reads`. Un signalement va dans l'autre
    // sens, porte un CONTEXTE que personne d'autre n'a, et se traite plutôt
    // qu'il ne se lit. Les deux auraient fini par se gêner dans la même table.
    //
    // `contexte` EST CE QUI VAUT LE PLUS ICI, et c'est le relevé d'écran de
    // `js/core/ecran.js` — exercice, GRAINE, énoncé abrégé, réglages. Le
    // professeur rouvre la question exacte, telle que l'élève l'avait sous les
    // yeux ; sans la graine, « ça bugue en calcul » ne se reproduit pas.
    //
    // `image` EST UNE PHOTO QUE L'ÉLÈVE JOINT, pas une capture que le logiciel
    // prend — voir `js/core/signalement.js`, qui explique pourquoi la seconde
    // n'existe pas sur un iPhone. Elle est donc facultative, et elle est BORNÉE
    // au serveur comme au client : ce qui vient d'un navigateur n'est jamais cru
    // sur parole.
    //
    // TOUT EST CHIFFRÉ, corps et contexte, pour la raison qui vaut déjà pour
    // `ecran` : c'est ce qu'un élève NOMMÉ était en train de faire. « Je ne
    // comprends rien à cet exercice » écrit par Léa n'a pas à se lire dans un
    // fichier de base qui part tout seul.
    $tables['signalements'] = "
        id         $id,
        student_id $refNull,
        class_id   $refNull,
        corps      TEXT NOT NULL,
        contexte   TEXT NULL,
        image      " . ($sqlite ? 'TEXT NULL' : 'LONGTEXT NULL') . ",
        traite     $bool,
        created_at $date,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
        FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE";

    // ── UN RÉGLAGE DE SÉANCE NE DOIT PAS SURVIVRE À LA SÉANCE ────────────────
    //
    // RÉMY : « est ce possible si sur un parcours, j'ai autorisé à passer
    // l'exercice, sur un autre parcours, cette même exercice peut se passer
    // aussi, j'ai l'impression que c'est ce qui est arrivé d'une séance sur
    // l'autre ? »
    //
    // MESURÉ SUR UN VRAI SERVEUR, et sa question était juste : la permission
    // n'était rattachée qu'à l'EXERCICE. On imposait la séance A, on autorisait
    // le saut de `calc-add`, on imposait la séance B et l'élève pouvait encore
    // le sauter. Même sans aucune séance imposée du tout.
    //
    // DEUX COLONNES Y METTENT FIN, ET ELLES DISENT « LA SÉANCE » À DEUX
    // ÉCHELLES. Rémy, qui s'est repris le soir même : « attache le à la séance,
    // pour le parcours on a déjà des sauts optionnels ». Il a raison, et c'est
    // une meilleure façon de le dire : un parcours a déjà ses étapes « non
    // obligatoires », réglées en le construisant. Ce qu'on accorde depuis le
    // direct n'est pas une propriété du parcours, c'est un geste de L'HEURE —
    // « laisse tomber celui-là, on avance ».
    //
    //   · `seance_id` : la séance IMPOSÉE au moment où on l'a accordé. Le
    //     professeur passe à une autre séance, la permission tombe. NULL quand
    //     rien n'était imposé — on ne s'accroche alors qu'à l'heure.
    //   · `expire_le` : la fin de la journée scolaire, la même que celle de la
    //     séance imposée (`finDeLaJourneeScolaire`). C'est le plancher : même
    //     sans séance imposée, une permission ne passe pas la nuit.
    //
    // PAS DE CLÉ ÉTRANGÈRE VERS `paths` : un parcours supprimé ne doit pas
    // emporter la ligne en silence, et un identifiant qui ne désigne plus rien
    // ferme la permission — ce qui est exactement le comportement voulu.
    // ── LES SCORES D'UN DÉFI ───────────────────────────────────────────────
    //
    // UNE LIGNE PAR ÉLÈVE ET PAR DÉFI. `defi_debut` identifie le défi avec la
    // classe : c'est l'instant que le serveur a écrit en le lançant, donc il
    // ne peut pas être deux fois le même pour une classe.
    //
    // ON GARDE LES ANCIENS. Rémy relance un défi sur le même exercice la
    // semaine suivante, et la question « est-ce qu'ils vont plus vite qu'avant »
    // est la plus intéressante qu'on puisse poser à ces chiffres.
    $tables['defi_scores'] = "
        id         $id,
        class_id   $ref,
        student_id $ref,
        defi_debut " . ($sqlite ? 'INTEGER NOT NULL' : 'BIGINT NOT NULL') . ",
        bonnes     " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'INT NOT NULL DEFAULT 0') . ",
        total      " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'INT NOT NULL DEFAULT 0') . ",
        -- LES POINTS, ET POURQUOI ILS NE SONT PAS LES BONNES RÉPONSES.
        --
        -- RÉMY, 5 novembre, sur l'estimation d'angle : « plus il est proche,
        -- plus il a de points et après si c'est une classe en séance, on peut
        -- récupérer les high score ». Un défi d'estimation ne compte pas des
        -- réponses justes : il compte des APPROCHES, et deux élèves à ±2° et
        -- ±9° ne valent pas la même chose alors qu'aucun n'est « juste ».
        --
        -- Pour tous les autres défis, les points VALENT les bonnes réponses —
        -- le client les envoie égaux — et rien ne change. Le classement a donc
        -- UNE seule clé de tri, et il n'y a pas deux façons d'être premier.
        --
        -- ELLE EST NULLABLE, ET CE N'EST PAS DE LA PRUDENCE DE PRINCIPE. Une
        -- colonne ajoutée après coup n'arrive chez ceux qui ont déjà installé
        -- le logiciel que par la boucle d'`ALTER TABLE` plus bas, et toutes
        -- leurs lignes la reçoivent alors à la valeur par défaut. Avec
        -- `DEFAULT 0`, les scores d'avant la mise à jour se mettent tous à
        -- ZÉRO POINT, et le tri les range derrière tout le monde : le podium
        -- d'un défi lancé juste avant afficherait trois prénoms au hasard.
        -- NULL dit « on ne me l'a pas donné », ce qui est la vérité, et le tri
        -- retombe alors sur les bonnes réponses (`COALESCE`, dans
        -- `classementDuDefi`). Un zéro VRAI reste distinct : on peut être dans
        -- la tolérance et marquer zéro point, à treize degrés d'écart.
        points     " . ($sqlite ? 'INTEGER NULL' : 'INT NULL') . ",
        -- LE TEMPS CUMULÉ DES BONNES RÉPONSES, en millisecondes. Il ne fait pas
        -- le score — Rémy veut « le plus de calculs » —, il DÉPARTAGE les
        -- égalités. Compter des points de vitesse récompenserait la frappe.
        ms         " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'INT NOT NULL DEFAULT 0') . ",
        -- L'EXERCICE DU DÉFI, ET C'EST LE RECORD DE LA CLASSE QUI LE DEMANDE.
        --
        -- RÉMY : « Le défi ca cartonne, des idées dans ce style ». Le record
        -- — « Record de la 6e B sur Détour Express : 1 240 points » — se lit en
        -- additionnant les scores d'un même défi, puis en gardant le meilleur
        -- total PAR EXERCICE. Sans cette colonne, on comparerait un défi de
        -- calcul mental à un défi d'estimation d'angle, dont les points ne se
        -- comptent pas du tout pareil.
        --
        -- ON L'ÉCRIT SUR LA LIGNE DE SCORE plutôt que dans une table de records
        -- à tenir à jour : un record n'est qu'une LECTURE de ce qu'on a déjà, et
        -- une table de plus serait une seconde vérité à garder d'accord.
        exo        $txtNull,
        -- AVEC QUELS RÉGLAGES CE SCORE A ÉTÉ FAIT — et c'est le classement AU
        -- PROGRÈS qui le demande. « Ton record : 22 » ne veut rien dire si les
        -- 22 ont été marqués en trois minutes et qu'on en joue une : l'élève
        -- lirait « −14 » le jour où il a le mieux travaillé. Une empreinte
        -- courte de la durée de jeu, du mode (QCM ou saisie), du prix d'une
        -- faute et de la marche choisie : voir `cleDeReglage`.
        --
        -- NULL POUR TOUT CE QUI A ÉTÉ JOUÉ AVANT CETTE COLONNE, et ces
        -- lignes-là ne servent JAMAIS de record personnel : on ne sait pas
        -- combien de temps elles ont duré. Le premier défi « au progrès » pose
        -- donc le record de chacun, et le dit.
        reglage    $txtNull,
        created_at $date,
        FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE";

    // ── OÙ EN EST CHAQUE JOUEUR, ET CE QU'IL A PRIS ────────────────────────
    //
    // RÉMY : « Fais tout ». Deux tables, et pas une de plus.
    //
    // `jeu_pions` EST ÉCRASÉE À CHAQUE BATTEMENT : une ligne par élève, où il
    // est, ce qu'il porte, ce qu'il a marqué. Elle ne garde pas d'historique —
    // la position d'il y a trois secondes n'intéresse personne, et trente
    // élèves qui écriraient une ligne par seconde pendant trois minutes en
    // feraient cinq mille quatre cents pour rien.
    $tables['jeu_pions'] = "
        id         $id,
        class_id   $ref,
        student_id $ref,
        jeu_debut  " . ($sqlite ? 'INTEGER NOT NULL' : 'BIGINT NOT NULL') . ",
        -- LES POSITIONS SONT CONTINUES : les pions sont des RONDS qui se
        -- déplacent librement, et non des jetons posés sur une grille. On les
        -- range donc en millièmes de case, en entier — un flottant en SQLite
        -- et en MySQL ne se compare pas de la même façon, et l'on n'a aucun
        -- besoin de cette précision-là.
        x          " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'INT NOT NULL DEFAULT 0') . ",
        y          " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'INT NOT NULL DEFAULT 0') . ",
        nombre     " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'INT NOT NULL DEFAULT 0') . ",
        points     " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'INT NOT NULL DEFAULT 0') . ",
        -- JUSQU'À QUAND IL EST FIGÉ, en instant serveur. C'est le serveur qui
        -- le dit, et non l'ardoise : une pénalité que l'on pourrait effacer en
        -- rechargeant sa page n'est pas une pénalité.
        fige       " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'BIGINT NOT NULL DEFAULT 0') . ",
        -- CE QU'IL A FAIT PERDRE À SON ÉQUIPE, cumulé. Il faut une colonne à
        -- part et non des points négatifs : `points` est PLAFONNÉ par le temps
        -- écoulé, et une pénalité rangée là serait effacée par le plafond au
        -- battement suivant. Comme `fige`, ce nombre ne fait que MONTER — sans
        -- quoi un élève figé effacerait sa punition en rechargeant sa page.
        malus      " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'INT NOT NULL DEFAULT 0') . ",
        -- LE TEMPS D'ARRIVÉE, en millièmes de seconde de course — la course de
        -- karts de la classe. Zéro tant que l'élève n'a pas franchi la ligne.
        -- IL NE S'ÉCRIT QU'UNE FOIS : une arrivée ne s'améliore pas en
        -- rechargeant sa page, et c'est sur lui que se fait le classement.
        temps      " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'INT NOT NULL DEFAULT 0') . ",
        maj        " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'BIGINT NOT NULL DEFAULT 0') . ",
        FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE";

    // ── CE QUI A ÉTÉ PRIS, ET PAR QUI — LA TABLE QUI ARBITRE ──────────────
    //
    // ELLE NE SERT QU'À UNE CHOSE : dire qui est arrivé le premier. Deux
    // élèves ramassent le même nombre dans la même demi-seconde — c'est la
    // situation NORMALE d'un jeu à trente, pas un cas limite — et il faut que
    // l'un des deux l'ait et l'autre non.
    //
    // C'EST L'INDEX D'UNICITÉ QUI TRANCHE, et non du code : `UNIQUE(class_id,
    // jeu_debut, quoi)` fait que le second INSERT échoue, tout seul, sans
    // course possible. Une vérification en PHP — « est-ce déjà pris ? » puis
    // « alors j'insère » — laisserait passer les deux à un cheveu près, et ce
    // cheveu arrive plusieurs fois par minute à trente joueurs.
    $tables['jeu_prises'] = "
        id         $id,
        class_id   $ref,
        student_id $ref,
        jeu_debut  " . ($sqlite ? 'INTEGER NOT NULL' : 'BIGINT NOT NULL') . ",
        -- CE QUI A ÉTÉ PRIS : l'identifiant de la cible ou du jeton, tel que
        -- l'ardoise le calcule depuis la graine. Le serveur n'a pas besoin de
        -- savoir ce que c'est — seulement que personne ne l'ait pris avant.
        quoi       $txt,
        -- L'ÉQUIPE QUI MARQUE, et combien. Une prise partagée entre deux
        -- couleurs (la règle de Rémy au plateau) écrit DEUX lignes de points —
        -- non, une seule : `equipe` vaut alors -1 et les deux se partagent.
        equipe     " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'INT NOT NULL DEFAULT 0') . ",
        points     " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'INT NOT NULL DEFAULT 0') . ",
        created_at $date,
        FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE";

    // ── CE QUE LE PROFESSEUR POSE DANS LA PARTIE ─────────────────────────
    //
    // RÉMY : « on pourrait faire cela un jeu où je vois les joueurs et où je
    // peux intervenir, déposer des bonus, poser des questions », puis « oui
    // pour le plateau ». Une ligne par geste du professeur : un BONUS posé sur
    // une case, ou une QUESTION ÉCLAIR posée à toute la classe.
    //
    // ON NE RANGE PAS LE RAMASSAGE ICI. Qui a eu le bonus, qui a bien répondu :
    // c'est `jeu_prises`, et son index d'unicité, qui le tranchent — la même
    // mécanique que pour un nombre, et non une seconde.
    $tables['jeu_coups'] = "
        id         $id,
        class_id   $ref,
        jeu_debut  " . ($sqlite ? 'INTEGER NOT NULL' : 'BIGINT NOT NULL') . ",
        -- « bonus » ou « eclair ».
        genre      $txt,
        -- LA CASE DU BONUS, en cases entières (rien pour une question).
        x          " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'INT NOT NULL DEFAULT 0') . ",
        y          " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'INT NOT NULL DEFAULT 0') . ",
        -- L'ÉNONCÉ ET LA RÉPONSE DE LA QUESTION. La réponse NE DESCEND JAMAIS
        -- vers les ardoises : c'est le serveur qui corrige.
        texte      $txtNull,
        reponse    $txtNull,
        -- CE QUE ÇA RAPPORTE à l'équipe de celui qui le gagne.
        valeur     " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'INT NOT NULL DEFAULT 0') . ",
        -- JUSQU'À QUAND ON PEUT RÉPONDRE, en instant serveur (zéro : un bonus
        -- reste jusqu'à ce qu'on le ramasse).
        fin        " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'BIGINT NOT NULL DEFAULT 0') . ",
        created_at $date,
        -- LA SORTE DU BONUS : « points » (+20 à son équipe) ou « gel » (l'équipe
        -- d'en face figée quelques secondes). Rémy : « fais le bonus gel ».
        sorte      $txtNull,
        -- L'ÉLÈVE À QUI LA QUESTION EST POSÉE, ou rien pour toute la classe.
        -- Rémy : « et la question à un seul élève ».
        pour       $txtNull,
        -- L'ÉQUIPE QU'UN GEL RAMASSÉ A FIGÉE (« 0 » ou « 1 ») ; `fin` dit
        -- alors jusqu'à quand, pour que les ardoises l'affichent.
        gele       $txtNull,
        FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE";

    // L'ESSAI DE CHARGE (voir `api/lib/essaiCharge.php`) : une ligne par
    // tablette SIMULÉE, effacée à la fin de l'essai. Rien d'élève.
    $tables['essai_charge'] = "
        id        $id,
        essai     $txt,
        tablette  " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'INT NOT NULL DEFAULT 0') . ",
        valeur    " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'INT NOT NULL DEFAULT 0') . ",
        maj       " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'BIGINT NOT NULL DEFAULT 0');

    // LES CARTES DE FIGURES — remarque 166. Une ligne par EXEMPLAIRE : deux
    // cubes, deux lignes. `run_id` dit la séance qui l'a fait gagner (une seule
    // carte par séance finie, voir l'index unique) ; `de_student_id`, l'ami qui
    // l'a donnée. Les cartes partent avec l'élève quand on le retire.
    $tables['cartes'] = "
        id            $id,
        student_id    $ref,
        carte_id      $txt,
        origine       $txt,
        run_id        $txtNull,
        de_student_id $refNull,
        created_at    $date,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE";

    $tables['overrides'] = "
        id          $id,
        class_id    $refNull,
        student_id  $refNull,
        exercise_id $txt,
        mode        $txt,
        seance_id   $txtNull,
        expire_le   " . ($sqlite ? 'INTEGER' : 'BIGINT') . " NULL,
        created_at  $date,
        FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE";

    // LES QCM DU PROFESSEUR, AVEC LEUR CLÉ. Rémy, remarque 100 : « On reste
    // connecté pas de hors ligne » — la clé ne part jamais chez l'élève, elle
    // vit ici, et c'est le serveur qui corrige (docs/qcm.md). `data` porte
    // les questions, leurs propositions, les bonnes réponses et les réglages ;
    // `titre` est à part pour lister sans tout relire.
    $tables['qcms'] = "
        id          $id,
        teacher_id  $ref,
        titre       $txt,
        data        $json,
        created_at  $date,
        updated_at  $date,
        FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE";

    // LES LIENS COURTS (lib/liens.php). `empreinte` est unique : le même
    // travail partagé deux fois rend la même clé. Pas de colonne « professeur » :
    // rien ne la lirait, et un lien doit survivre à celui qui l'a donné.
    $tables['liens'] = "
        cle         " . ($sqlite ? 'TEXT NOT NULL PRIMARY KEY' : 'VARCHAR(8) NOT NULL PRIMARY KEY') . ",
        empreinte   " . ($sqlite ? 'TEXT NOT NULL UNIQUE' : 'CHAR(64) NOT NULL UNIQUE') . ",
        code        " . ($sqlite ? 'TEXT NOT NULL' : 'MEDIUMTEXT NOT NULL') . ",
        created_at  $date";

    // LA PREMIÈRE COPIE RENDUE, ET ELLE SEULE. Si la correction se redonnait à
    // chaque rendu, une copie bidon rendue d'abord montrerait les bonnes
    // réponses, et la vraie viendrait ensuite. Le serveur garde donc la
    // première, renvoie SA correction à toute nouvelle demande, et c'est sur
    // elle — pas sur ce que dit le navigateur — que la note est rejugée
    // (`gradeRun`, docs/qcm.md).
    $tables['qcm_copies'] = "
        id          $id,
        qcm_id      $ref,
        student_id  $ref,
        corrige     $json,
        created_at  $date,
        FOREIGN KEY (qcm_id) REFERENCES qcms(id) ON DELETE CASCADE,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE";

    // ── LA LIGUE DE LA CLASSE (api/lib/ligue.php) ─────────────────────────
    //
    // RÉMY : « je sens que les élèves adorent s'affronter […] il faut vraiment
    // axer la motivation sur l'apprentissage ». Cinq tables, et AUCUNE colonne
    // ajoutée à `classes` : la ligue est un monde à part, qu'une classe a ou
    // n'a pas, et `etatDeSeance` n'a pas à relire ses réglages dans son SELECT
    // déjà long. Les instants sont des secondes Unix (`time()`), comme ceux du
    // défi : on les compare à « maintenant » sans passer par le texte d'une date.
    $entier0  = $sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'INT NOT NULL DEFAULT 0';
    $entierN  = $sqlite ? 'INTEGER NULL' : 'BIGINT NULL';
    $instant  = $sqlite ? 'INTEGER NOT NULL DEFAULT 0' : 'BIGINT NOT NULL DEFAULT 0';
    $long     = $sqlite ? 'TEXT NULL' : 'TEXT NULL';

    // LA LIGUE D'UNE CLASSE : allumée ou non, et ses notions (une liste
    // d'identifiants d'exercices, en JSON). La clé EST l'identifiant de la classe.
    $tables['ligue_classes'] = "
        id         $id,
        active     $bool,
        notions    $long,
        created_at $date,
        FOREIGN KEY (id) REFERENCES classes(id) ON DELETE CASCADE";

    // LA COTE D'UN ÉLÈVE. La clé est l'identifiant de l'élève ; `class_id` dit
    // dans quelle classe elle a été gagnée (un élève qui change de classe
    // repart de 1000, voir `ligueCote`).
    $tables['ligue_joueurs'] = "
        id         $id,
        class_id   $ref,
        cote       " . ($sqlite ? 'INTEGER NOT NULL DEFAULT 1000' : 'INT NOT NULL DEFAULT 1000') . ",
        duels      $entier0,
        created_at $date,
        FOREIGN KEY (id) REFERENCES students(id) ON DELETE CASCADE";

    // UN DUEL : deux élèves, une série de cinq specs {ex, graine, n} la même
    // pour les deux, et ce que CHACUN a rendu. `a_joue` / `b_joue` disent
    // quand ; tant que l'un est vide, le duel est « ouvert ». `revanche_de`
    // désigne le duel dont celui-ci est la revanche (le mur dit alors « Sami a
    // gagné sa revanche »).
    $tables['ligue_duels'] = "
        id          $id,
        class_id    $ref,
        a_id        $ref,
        b_id        $ref,
        notion      $txt,
        serie       $json,
        cree        $instant,
        expire      $instant,
        statut      " . ($sqlite ? "TEXT NOT NULL DEFAULT 'ouvert'" : "VARCHAR(12) NOT NULL DEFAULT 'ouvert'") . ",
        a_bonnes    $entierN,
        a_ms        $entierN,
        a_reponses  $long,
        a_joue      $entierN,
        b_bonnes    $entierN,
        b_ms        $entierN,
        b_reponses  $long,
        b_joue      $entierN,
        vainqueur   $refNull,
        delta_a     $entierN,
        delta_b     $entierN,
        fini        $entierN,
        revanche_de $refNull,
        manche_id   $refNull,
        fantome_de  $refNull,
        created_at  $date,
        FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE";

    // UNE MANCHE : le professeur apparie d'un coup la salle en ligne (Rémy :
    // « je suis souvent en salle informatique avec 15 ou 25 élèves. Je peux
    // lancer une ligue avec tout le monde ? »). Ses duels portent `manche_id`.
    // `seul_id` : l'élève resté seul (nombre impair) ; `attente_id` : le même,
    // TANT QUE son fantôme n'est pas arrivé — le duel contre le fantôme d'un
    // camarade se crée au premier résultat de la manche, et porte alors
    // `fantome_de` (le duel dont il rejoue la série et les réponses).
    // `fini` vide : la manche est en cours ; il n'y en a qu'une à la fois.
    $tables['ligue_manches'] = "
        id         $id,
        class_id   $ref,
        numero     $entier0,
        cree       $instant,
        fini       $entierN,
        seul_id    $refNull,
        attente_id $refNull,
        created_at $date,
        -- LE DUEL S'OUVRE-T-IL DE LUI-MÊME chez l'élève (1), ou par un bandeau
        -- (rien) ? Rémy, à qui l'on demandait de choisir : « au choix ».
        imposer    $entierN,
        FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE";

    // LA REVANCHE SE MÉRITE. Une ligne par duel perdu : le perdant s'entraîne
    // sur `notion` ; `serie` compte ses bonnes réponses DE SUITE, `question` le
    // numéro de la question en cours (une réponse renvoyée deux fois ne compte
    // qu'une fois), `dernier` l'instant en MILLISECONDES de la dernière
    // réponse. `ouverte_le` : il a réussi ; `utilisee_le` : il l'a jouée.
    $tables['ligue_revanches'] = "
        id          $id,
        class_id    $ref,
        duel_id     $ref,
        perdant_id  $ref,
        gagnant_id  $ref,
        notion      $txt,
        serie       $entier0,
        question    $entier0,
        dernier     $entierN,
        ouverte_le  $entierN,
        utilisee_le $entierN,
        created_at  $date,
        FOREIGN KEY (perdant_id) REFERENCES students(id) ON DELETE CASCADE";

    // LE RAPPEL : une question ratée en duel, rangée pour revenir. `ex`,
    // `graine` et `n` suffisent à la refabriquer à l'identique sur n'importe
    // quelle tablette. `place_dans` : le duel où elle a été glissée (elle n'en
    // est pas tirée une seconde fois tant qu'il n'est pas joué) ; `solde_le` :
    // réussie, elle ne revient plus.
    $tables['ligue_rappels'] = "
        id         $id,
        class_id   $ref,
        student_id $ref,
        ex         $txt,
        graine     $txt,
        n          $entier0,
        echeance   $instant,
        solde_le   $entierN,
        duel_id    $refNull,
        place_dans $refNull,
        created_at $date,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE";

    return $tables;
}

/** Les index, les colonnes rattrapées, les réparations. */
function migrerLaSuite(PDO $pdo, bool $sqlite, array $tables): void
{

    // L'INDEX D'UNICITÉ QUI ARBITRE LES PRISES. Il est à part des autres
    // parce qu'il n'est PAS une commodité de lecture : c'est lui qui décide
    // qui a pris le nombre quand deux élèves le ramassent dans la même
    // demi-seconde. Sans lui, les deux marqueraient, et le total de la classe
    // dépasserait ce qu'il y avait à prendre.
    try {
        $pdo->exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_jeu_prise_unique'
            . ' ON jeu_prises(class_id, jeu_debut, quoi)');
    } catch (Throwable $t) {
        // Il existe déjà, et c'est très bien.
    }

    // UNE SEULE CARTE PAR SÉANCE FINIE (remarque 166) : c'est l'index qui le
    // garantit, pas la lecture d'avant — deux appels dans la même seconde ne
    // font pas deux cartes.
    try {
        $pdo->exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_cartes_run'
            . ' ON cartes(student_id, run_id)');
    } catch (Throwable $t) {
        // Il existe déjà.
    }

    // UNE SEULE MANCHE PAR NUMÉRO ET PAR CLASSE : deux clics sur « Lancer une
    // manche » dans la même seconde lisent tous deux « aucune en cours » ; c'est
    // l'index qui refuse la seconde, pas la lecture d'avant.
    try {
        $pdo->exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_ligue_manche_num'
            . ' ON ligue_manches(class_id, numero)');
    } catch (Throwable $t) {
        // Il existe déjà.
    }

    foreach ([
        'idx_students_class'   => 'students(class_id)',
        'idx_students_prenom'  => 'students(class_id, first_name_key)',
        // L'identifiant se cherche SANS code de classe : c'est tout l'intérêt
        // pour l'élève, deux champs au lieu de trois. L'index est donc global.
        'idx_students_login'   => 'students(login_key)',
        'idx_students_token'   => 'students(token_hash)',
        'idx_tokens_student'   => 'student_tokens(student_id)',
        'idx_events_student'   => 'events(student_id, seq)',
        'idx_events_type'      => 'events(student_id, type, ts)',
        'idx_paths_teacher'    => 'paths(teacher_id)',
        'idx_assign_class'     => 'assignments(class_id)',
        'idx_assign_student'   => 'assignments(student_id)',
        'idx_messages_student' => 'messages(student_id)',
        'idx_messages_class'   => 'messages(class_id)',
        'idx_reads_student'    => 'message_reads(student_id)',
        // Le professeur lit ses signalements par classe, du plus récent au plus
        // ancien : c'est la seule lecture de cette table, et c'est celle-là
        // qu'on indexe.
        'idx_signal_class'     => 'signalements(class_id, created_at)',
        'idx_over_class'       => 'overrides(class_id)',
        'idx_over_student'     => 'overrides(student_id)',
        'idx_cartes_eleve'     => 'cartes(student_id)',
        // Le journal des connexions se lit PAR CLASSE et du plus récent au
        // plus ancien — c'est sa seule lecture, comme pour les signalements.
        'idx_cnx_class'        => 'connexions(class_id, le)',
        // LES JEUX DE CLASSE. On lit toujours « tous les pions de cette
        // partie » et « tout ce qui a été pris dans cette partie » : c'est la
        // seule lecture des deux tables, trente fois par seconde.
        'idx_jeu_pions'        => 'jeu_pions(class_id, jeu_debut)',
        'idx_jeu_prises'       => 'jeu_prises(class_id, jeu_debut)',
        'idx_jeu_coups'        => 'jeu_coups(class_id, jeu_debut)',
        // LA LIGUE. Le battement de chaque élève compte « ses duels à jouer »
        // (par joueur) ; le mur lit les duels finis du jour (par classe) ; le
        // rappel cherche la plus vieille question échue d'un élève.
        'idx_ligue_duels_a'    => 'ligue_duels(a_id, statut)',
        'idx_ligue_duels_b'    => 'ligue_duels(b_id, statut)',
        'idx_ligue_duels_cl'   => 'ligue_duels(class_id, statut, fini)',
        'idx_ligue_joueurs_cl' => 'ligue_joueurs(class_id)',
        'idx_ligue_rev_perdant' => 'ligue_revanches(perdant_id, gagnant_id)',
        'idx_ligue_rappels'    => 'ligue_rappels(student_id, echeance)',
        // LA MANCHE : l'avancement du professeur et le battement de chaque
        // élève lisent « les duels de cette manche ».
        'idx_ligue_duels_manche' => 'ligue_duels(manche_id)',
    ] as $nom => $cible) {
        try {
            $pdo->exec("CREATE INDEX IF NOT EXISTS $nom ON $cible");
        } catch (Throwable $t) {
            // MySQL < 8.0.29 ne connaît pas « IF NOT EXISTS » sur un index :
            // l'index existe déjà, et c'est très bien.
        }
    }

    // ─── LES COLONNES D'UNE BASE DÉJÀ INSTALLÉE ───────────────────────────
    //
    // `CREATE TABLE IF NOT EXISTS` ne touche pas à une table qui existe. Toute
    // colonne ajoutée à une définition ci-dessus n'arrive donc JAMAIS chez
    // quelqu'un qui a installé le logiciel avant. Il faut la demander
    // explicitement, et c'est ce que fait cette boucle.
    //
    // ── IL Y AVAIT ICI UNE SECONDE LISTE, TENUE À LA MAIN. ON L'A SUPPRIMÉE ─
    //
    // Elle nommait les colonnes une par une — `classes.locked`, `students.
    // ecran`… — et il fallait penser à l'allonger à chaque fois. MESURÉ le jour
    // où cela a coûté : la base de Rémy, installée à la rentrée, n'avait reçu
    // NI `assignments.path_identity`, NI `classes.bac_jeux`, NI
    // `paths.supprime_le`. Les trois étaient dans les `CREATE TABLE` ci-dessus,
    // et aucune n'arrivait chez lui.
    //
    // CE QUE ÇA DONNAIT À L'ÉCRAN : « Le serveur a refusé (code 500) ». Pas sur
    // la corbeille seule — la requête qui LISTE les parcours nomme
    // `supprime_le`, donc toute la bibliothèque tombait. Un professeur qui met
    // à jour perd l'écran entier, et rien ne lui dit pourquoi.
    //
    // ON DÉRIVE DONC LA MIGRATION DES DÉFINITIONS ELLES-MÊMES. Il n'y a plus
    // deux listes à tenir d'accord, donc plus de divergence possible : une
    // colonne écrite dans un `CREATE TABLE` est, par construction, une colonne
    // que les bases existantes recevront.
    //
    // CE QU'ON ACCEPTE : une colonne `NOT NULL` sans valeur par défaut échoue
    // sur une table non vide, et l'échec est silencieux — comme avec l'ancienne
    // liste. C'est pourquoi toute colonne ajoutée après coup doit être NULLable
    // ou porter un défaut. Les types `$txtNull`, `$dateN`, `$refNull` et `$bool`
    // sont là pour cela.
    foreach ($tables as $table => $definition) {
        foreach (colonnesDeLaDefinition($definition) as $col => $type) {
            try {
                $pdo->exec("ALTER TABLE $table ADD COLUMN $col $type");
            } catch (Throwable $t) { /* déjà là, ou impossible à ajouter après coup */ }
        }
    }

    reparerEmpreintesPrenom($pdo);
}


/**
 * LES COLONNES D'UNE DÉFINITION DE TABLE, lues telles qu'on les a écrites.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * ON NE LIT PAS DU SQL EN GÉNÉRAL, on lit NOS définitions — celles du tableau
 * `$tables` juste au-dessus, écrites une colonne par ligne. C'est ce qui rend
 * l'exercice sûr : la forme est connue, et elle est à nous.
 *
 * CE QU'ON ÉCARTE, ET POURQUOI :
 *   · les lignes de commentaire `--`, qui portent ici la moitié du sens ;
 *   · les contraintes de table — `FOREIGN KEY`, `PRIMARY KEY`, `UNIQUE`,
 *     `CHECK` — qui ne sont pas des colonnes ;
 *   · la clé primaire elle-même : on ne l'ajoute pas après coup, et l'essayer
 *     ne ferait qu'un échec de plus à avaler en silence.
 *
 * @param string $definition le corps d'un `CREATE TABLE`, sans les parenthèses
 * @return array<string,string> nom de colonne → type
 */
function colonnesDeLaDefinition(string $definition): array
{
    $out = [];
    foreach (explode("\n", $definition) as $ligne) {
        $ligne = trim($ligne);
        if ($ligne === '' || str_starts_with($ligne, '--')) {
            continue;
        }
        $ligne = rtrim($ligne, ',');
        // Un commentaire en fin de ligne ne fait pas partie du type.
        $ligne = preg_split('/\s--\s/', $ligne)[0];
        if (preg_match('/^(FOREIGN|PRIMARY|UNIQUE|CHECK|CONSTRAINT)\b/i', $ligne)) {
            continue;
        }
        $bouts = preg_split('/\s+/', trim($ligne), 2);
        if (count($bouts) !== 2) {
            continue;
        }
        [$nom, $type] = $bouts;
        if (!preg_match('/^[a-z_][a-z0-9_]*$/i', $nom)) {
            continue;
        }
        // LA CLÉ PRIMAIRE NE S'AJOUTE PAS APRÈS COUP.
        if (stripos($type, 'PRIMARY KEY') !== false) {
            continue;
        }
        $out[$nom] = trim($type);
    }
    return $out;
}

/**
 * REMETTRE À JOUR LES EMPREINTES DE PRÉNOM D'UNE BASE DÉJÀ INSTALLÉE.
 *
 * `empreintePrenom()` trie désormais les mots du nom avant de calculer, pour
 * que « NGUYÊN Maëlle » et « Maëlle Nguyên » désignent la même élève — c'est ce
 * qui empêche l'import d'une liste Pronote de dédoubler celles qui étaient
 * entrées par le code de la classe.
 *
 * MAIS LES EMPREINTES DÉJÀ ÉCRITES, ELLES, ONT ÉTÉ CALCULÉES AUTREMENT. Sans
 * cette réparation, une base installée avant la mise à jour se retrouve avec
 * des empreintes que plus aucune recherche ne retrouve : l'élève qui se
 * rattache avec son prénom n'est pas reconnu, et l'on crée un second compte,
 * vierge, à côté de celui qui a travaillé. C'est EXACTEMENT le bogue qu'on
 * venait de corriger, ressuscité par la correction elle-même — et sur les
 * données réelles, pas sur une base d'essai.
 *
 * On recalcule donc, une fois, à la première migration qui suit la mise à
 * jour. C'est possible parce que le prénom est CHIFFRÉ et non haché : on peut
 * le relire. Ce choix, fait pour que le professeur puisse réimprimer un billet,
 * rend aussi ses données réparables — un hachage, lui, aurait condamné cette
 * base à rester incohérente.
 */
function reparerEmpreintesPrenom(PDO $pdo): void
{
    require_once __DIR__ . '/coffre.php';
    $marque = 'empreintes_prenom_triees';

    try {
        $s = $pdo->prepare('SELECT valeur FROM reglages WHERE cle = ?');
        $s->execute([$marque]);
        if ($s->fetchAll()) {
            return;   // déjà fait
        }
    } catch (Throwable $t) {
        return;   // pas de table `reglages` : rien à réparer non plus
    }

    $faits = 0;
    try {
        $lignes = $pdo->query('SELECT id, first_name FROM students')->fetchAll();
        $maj = $pdo->prepare('UPDATE students SET first_name_key = ? WHERE id = ?');
        foreach ($lignes as $l) {
            $clair = dechiffrer($l['first_name']);
            if ($clair === null || $clair === '') {
                continue;
            }
            $maj->execute([empreintePrenom($clair), $l['id']]);
            $faits++;
        }
    } catch (Throwable $t) {
        // Une base illisible ne doit pas empêcher le reste de fonctionner : on
        // ne pose pas la marque, la réparation sera retentée au prochain coup.
        return;
    }

    $pdo->prepare(sqlInsereSansDoublon() . ' INTO reglages (cle, valeur) VALUES (?, ?)')
        ->execute([$marque, (string) $faits]);
}
