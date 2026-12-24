<?php
// LES JEUX DE CLASSE, JOUÉS POUR DE VRAI — à trente ardoises.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « Fais tout ». Les quatre jeux — le plateau des nombres, le chat
// perché, la ruée, la pluie — n'existaient qu'en mode démonstration, un seul
// navigateur contre des pions de l'ordinateur. Ce fichier est ce qui les fait
// jouer par une classe entière.
//
// ── CE QUE LE SERVEUR TIENT, ET CE QU'IL NE TIENT PAS ─────────────────────
//
// IL NE CONNAÎT PAS LES RÈGLES DU JEU, et c'est une décision, pas un oubli.
// Il ne sait pas ce qu'est un carré parfait, ni que 7 × 8 font 56, ni ce que
// vaut une prise à trois. Tout cela vit dans `js/core/plateau.js` et
// `js/core/consignes.js`, qui sont PURS et éprouvés sans navigateur — et
// réécrire ces règles en PHP, ce serait en faire une seconde vérité, qui
// finirait par ne plus dire la même chose que la première. Ce dépôt a payé
// cette leçon quatre fois cette semaine.
//
// IL TIENT DEUX CHOSES, ET ELLES SONT EXACTEMENT CELLES QU'UNE ARDOISE SEULE
// NE PEUT PAS TENIR :
//
//   1. OÙ EST TOUT LE MONDE. Trente positions, relues trente fois par seconde.
//   2. QUI EST ARRIVÉ LE PREMIER. Deux élèves ramassent le même nombre dans la
//      même demi-seconde — c'est la situation NORMALE d'un jeu à trente — et
//      il faut que l'un l'ait et l'autre non. C'est l'index d'unicité de
//      `jeu_prises` qui tranche, tout seul, sans course possible.
//
// ── CE QUE LE TERRAIN NE COÛTE PAS ────────────────────────────────────────
//
// RIEN. La graine suffit à le reconstruire : les nombres posés, leurs places,
// et la suite des consignes se recalculent à l'identique sur les trente
// ardoises. Le serveur ne range que ce qui CHANGE. C'est la décision déjà
// prise pour les questions du défi.

/** Les quatre jeux, et rien d'autre. */
// LE KART EST LE CINQUIÈME. Rémy, 1er décembre : « on pourrait jouer au multi
// kart à 15 ? ». Il emprunte les rails du plateau — un pion par élève, écrasé à
// chaque battement — et n'y ajoute qu'une colonne : le temps d'arrivée.
// STAR MULTI, LA MISSION DE LA CLASSE. Rémy, 4 décembre : « intègre moi cela
// et permet le multi joueur, toujours sur du calcul ». Elle emprunte les rails
// du plateau : un pion par élève, dont les POINTS sont ses calculs justes, et
// les deux équipes — ici les deux escadrons — en font la somme. Le serveur n'a
// rien de plus à savoir du jeu.
// LE SPRINT NUMÉRIQUE EST LE SEPTIÈME. Rémy, 16 décembre, de son propre jeu :
// « l'adapter […] à un jeu en groupe, où il faudrait aller le plus vite
// possible », « qu'on puisse courir en groupe et qu'on voie les joueurs ».
// Les rails de la course de karts : un pion par élève, ses MÈTRES dans `x`
// (en centaines de mètres, pour tenir dans la colonne), ses épreuves réussies
// dans `points`, son temps d'arrivée dans `temps`. Les positions passent par
// le relais Cloudflare (lib/relais.php) ; l'arrivée, elle, s'écrit ici.
// LA LEÇON DU PLATEAU N'EST PAS UN JEU, MAIS ELLE EMPRUNTE SON RAIL. Rémy,
// 18 décembre : « si je lance le plateau tel quel, il n'y a pas
// d'entraînement ». La leçon pas à pas existait (remarque 194), mais seulement
// en étape de parcours. Le professeur l'envoie maintenant aux trente ardoises
// comme il lance une partie ; chaque élève la suit seul, sans pion ni monde —
// le serveur ne range rien de plus que le type et l'opération. Le « Lancer »
// suivant la remplace par la vraie partie.
// MICRO MATH EST LE HUITIÈME. Rémy, 21 décembre : « on peut jouer façon jeu
// de plateau comme le kart ? ». Les rails du sprint : un pion par élève, sa
// POSITION sur le circuit dans `x` et `y` (en milliers de pixels), ses
// portiques passés dans `nombre`, ses bonnes voies dans `points`, son arrivée
// dans `temps`. Chacun a son calcul : rien de plus à arbitrer ici.
// LE MOT SECRET EST LE NEUVIÈME. Rémy, 24 décembre : « tu peux le rajouter aussi
// dans le direct pour que je puisse tester ». Un pion par élève : ses cadenas
// ouverts dans `points` (0 à 3), son avancement en pour cent dans `nombre`, son
// temps dans `temps`. La seule partie qui dure plus de dix minutes : voir
// `dureeLaPlusLongue`.
const JEUX_DE_CLASSE = ['plateau', 'chat', 'ruee', 'pluie', 'kart', 'star', 'sprint', 'micro', 'lecon', 'mot'];

/** Le plus longtemps qu'une partie de ce jeu peut durer, en secondes. */
function dureeLaPlusLongue(string $type): int
{
    return $type === 'mot' ? 3600 : 600;
}

/** Les jeux qui sont des COURSES : un pion par élève, une arrivée, un classement. */
const JEUX_DE_COURSE = ['kart', 'sprint', 'micro', 'mot'];

/** Les jeux dont on prend encore l'état cinq minutes après la fin : voir `courseEncoreOuverte`. */
const JEUX_A_RATTRAPAGE = ['kart', 'star', 'sprint', 'micro', 'mot'];

/**
 * COMBIEN DE TEMPS APRÈS LA FIN D'UNE COURSE ON PREND ENCORE UNE ARRIVÉE.
 *
 * RÉMY, 2 décembre : « Les jeux vifs dépendent trop du serveur et ca ne
 * fonctionne pas ». Puis « ok pour 2 » : la course sur le modèle du défi.
 *
 * LE DÉFI TIENT PARCE QUE SON SCORE EST ACCEPTÉ CINQ MINUTES APRÈS LA FIN
 * (`enregistrerScoreDefi`) : une ardoise qui a perdu le réseau au mauvais
 * moment le renvoie, et l'élève est classé. La course n'avait pas cette
 * marge — un temps d'arrivée qui n'avait pas pu partir pendant la course était
 * perdu, et l'élève arrivé n'était sur aucun podium. Les mêmes cinq minutes.
 */
const KART_APRES_LA_FIN = 300;

/** La course de karts vient-elle de finir, à l'heure — et non d'être arrêtée ? */
function courseEncoreOuverte(array $classe): bool
{
    $fin = (int) ($classe['jeu_fin'] ?? 0);
    // LA MISSION STAR AUSSI : ses derniers calculs justes partent au battement
    // suivant, qui tombe souvent APRÈS la fin. Sans la même porte ouverte, les
    // quatre dernières secondes de chaque élève manquaient au score de son
    // escadron — et deux tablettes ne lisaient pas le même vainqueur.
    return in_array(($classe['jeu_type'] ?? ''), JEUX_A_RATTRAPAGE, true) && (int) ($classe['jeu_debut'] ?? 0) > 0
        && $fin > 0 && $fin <= time() && time() <= $fin + KART_APRES_LA_FIN;
}

/**
 * LE JEU EN COURS DANS CETTE CLASSE, ou rien.
 *
 * ON NE REND QUE CE QUI EST VIVANT : une partie dont la fin est passée n'est
 * plus une partie. L'ardoise n'a donc aucune règle à appliquer — elle reçoit
 * un jeu, ou elle n'en reçoit pas.
 */
function jeuEnCours(array $classe): ?array
{
    $fin = (int) ($classe['jeu_fin'] ?? 0);
    $type = (string) ($classe['jeu_type'] ?? '');
    if (!$fin || $fin <= time() || !in_array($type, JEUX_DE_CLASSE, true)) {
        return null;
    }
    $reglages = json_decode((string) ($classe['jeu_reglages'] ?? ''), true);
    return [
        'type' => $type,
        'graine' => (string) ($classe['jeu_graine'] ?? ''),
        'debut' => (int) ($classe['jeu_debut'] ?? 0),
        'fin' => $fin,
        'reglages' => is_array($reglages) ? $reglages : [],
        // CE QUI RESTE, en secondes. L'ardoise ne compte pas toute seule : un
        // onglet mis en arrière-plan fige les minuteurs du navigateur, et deux
        // élèves finiraient à dix secondes d'écart.
        'reste' => max(0, $fin - time()),
        'avant' => max(0, ((int) ($classe['jeu_debut'] ?? 0)) - time()),
    ];
}

/**
 * LANCER UNE PARTIE.
 *
 * ON ANNONCE LE DÉPART DOUZE SECONDES PLUS TARD, exactement comme le défi, et
 * pour exactement la même raison : l'ardoise n'apprend qu'un jeu a commencé
 * QU'À SON BATTEMENT DE SÉANCE, qui passe toutes les dix secondes. Celle qui
 * vient de battre l'apprendrait dix secondes trop tard.
 *
 * J'AVAIS ÉCRIT HUIT, en me disant que le battement du jeu est à la seconde.
 * C'était faux : le battement à la seconde ne commence QU'UNE FOIS LE JEU
 * CONNU. C'est le battement lent qui l'annonce, et c'est donc lui qui commande
 * ce nombre-là.
 */
function lancerLeJeu(array $classe, string $type, int $secondes, array $reglages): array
{
    if (!in_array($type, JEUX_DE_CLASSE, true)) {
        return ['ok' => false, 'dit' => 'Ce jeu n\'existe pas.'];
    }
    $secondes = max(30, min(dureeLaPlusLongue($type), $secondes));
    $debut = time() + 12;
    $fin = $debut + $secondes;
    // LA GRAINE EST TIRÉE ICI, PAS PAR L'ÉCRAN : c'est la seule façon que le
    // terrain soit le même pour les trente, et personne ne peut la choisir
    // pour retomber sur un terrain qu'il connaît déjà.
    $graine = bin2hex(random_bytes(6));
    ecrireMalgreLaRuee(
        'UPDATE classes SET jeu_type = ?, jeu_graine = ?, jeu_debut = ?, jeu_fin = ?,
                jeu_reglages = ? WHERE id = ?',
        [$type, $graine, $debut, $fin, json_encode($reglages), $classe['id']]
    );
    // ON EFFACE CE QUI RESTAIT DE LA PARTIE D'AVANT. Sans cela, une prise de
    // la partie précédente porterait le même `quoi` qu'une cible de celle-ci
    // et paraîtrait déjà prise — un nombre invisible sur le terrain, et
    // personne pour comprendre pourquoi.
    ecrireMalgreLaRuee('DELETE FROM jeu_pions WHERE class_id = ?', [$classe['id']]);
    ecrireMalgreLaRuee('DELETE FROM jeu_prises WHERE class_id = ?', [$classe['id']]);
    // ET LES BONUS ET QUESTIONS DU PROFESSEUR : une étoile d'hier posée sur le
    // terrain d'aujourd'hui serait ramassable sans qu'il l'ait voulu.
    ecrireMalgreLaRuee('DELETE FROM jeu_coups WHERE class_id = ?', [$classe['id']]);
    return ['ok' => true, 'jeu' => [
        'type' => $type, 'graine' => $graine, 'debut' => $debut, 'fin' => $fin,
        'reglages' => $reglages,
    ]];
}

/** Arrêter la partie en cours. Le terrain s'efface avec elle. */
function arreterLeJeu(array $classe): array
{
    ecrireMalgreLaRuee(
        'UPDATE classes SET jeu_type = NULL, jeu_debut = NULL, jeu_fin = NULL WHERE id = ?',
        [$classe['id']]
    );
    return ['ok' => true, 'dit' => 'Jeu arrêté.'];
}

/**
 * OÙ EN EST CHAQUE JOUEUR, ET CE QUI A ÉTÉ PRIS.
 *
 * ── POURQUOI LES PRÉNOMS VOYAGENT, ET POURQUOI C'EST SANS DANGER ──────────
 *
 * Un élève voit les prénoms de SA classe, qu'il connaît déjà — il est assis
 * à côté d'eux. Rien d'autre ne descend : ni score individuel nommé, ni
 * historique. Et l'écran ne les montre que si le professeur l'a demandé.
 */
function mondeDuJeu(array $classe, string $eleveId): array
{
    $debut = (int) ($classe['jeu_debut'] ?? 0);
    $s = db()->prepare(
        'SELECT p.student_id, p.x, p.y, p.nombre, p.points, p.fige, p.malus, p.temps, p.maj,
                e.first_name
           FROM jeu_pions p JOIN students e ON e.id = p.student_id
          WHERE p.class_id = ? AND p.jeu_debut = ?'
    );
    $s->execute([$classe['id'], $debut]);
    $lignes = $s->fetchAll();
    $maintenant = time();
    $pions = [];
    $scores = [0, 0];
    $moi = null;
    $parLeRelais = function_exists('partieParLeRelais') && partieParLeRelais($classe);
    foreach ($lignes as $l) {
        $equipe = equipeDeLEleve((string) $classe['id'], (string) $l['student_id']);
        // LES POSITIONS SONT RANGÉES EN MILLIÈMES DE CASE : on les rend en
        // cases, comme l'écran les attend.
        $pion = [
            'id' => $l['student_id'],
            'prenom' => dechiffrer($l['first_name']),
            'equipe' => $equipe,
            'x' => ((int) $l['x']) / 1000,
            'y' => ((int) $l['y']) / 1000,
            'nombre' => (int) $l['nombre'],
            'fige' => max(0, ((int) $l['fige']) - $maintenant),
        ];
        // SA PLACE AU RELAIS : c'est sous ce nom-là, et non sous son
        // identifiant, que ses positions arrivent par Cloudflare. L'ardoise
        // fait le lien ; Cloudflare, lui, ne le peut pas (lib/relais.php).
        if ($parLeRelais) {
            $pion['r'] = placeDansLaPartie($classe, (string) $l['student_id']);
        }
        // LA COURSE A BESOIN DE DEUX NOMBRES DE PLUS PAR KART, et elle seule :
        // les bonnes réponses et le temps d'arrivée. Le plateau ne les reçoit
        // pas — sa route est appelée trente fois par seconde, et l'on n'y
        // ajoute rien qu'il ne lise.
        if (in_array(($classe['jeu_type'] ?? ''), JEUX_DE_COURSE, true)) {
            $pion['points'] = (int) $l['points'];
            $pion['temps'] = (int) $l['temps'];
            // DE QUAND DATE CETTE POSITION, en secondes. Les tablettes ne
            // battent plus à la seconde pendant la course (voir
            // `PAS_EN_COURSE_MS`, côté client) : une position peut avoir
            // quatre secondes, et un kart en parcourt quinze mille unités
            // dans ce temps-là. Celui qui la lit la prolonge de cet âge.
            $pion['age'] = max(0, $maintenant - (int) $l['maj']);
        }
        $scores[$equipe] += (int) $l['points'];
        // CE QU'IL A FAIT PERDRE À SON ÉQUIPE. Rémy : « si on ne trompe on a une
        // pénalité ». La pénalité en points est COLLECTIVE au plateau — c'est
        // son choix, et c'est ce qui rend l'erreur chère : on joue en équipe.
        $scores[$equipe] -= (int) $l['malus'];
        $pions[] = $pion;
        if ($l['student_id'] === $eleveId) {
            $moi = ['equipe' => $equipe, 'fige' => $pion['fige'], 'points' => (int) $l['points']];
        }
    }
    // ON NE REND AUCUN ORDRE, ET L'ARDOISE N'EN DEMANDE AUCUN.
    //
    // J'avais d'abord écrit `ORDER BY rowid` : l'ardoise fait réapparaître un
    // nombre ailleurs à chaque prise, et si cette place se calculait depuis le
    // RANG de la prise, deux ardoises servies dans un ordre différent
    // dessineraient deux terrains différents. Mais `rowid` n'existe pas en
    // MySQL, que ce dépôt sert aussi — la requête aurait rendu un 500 le jour
    // où Rémy changerait de base, et personne n'aurait relié les deux.
    //
    // CORRIGÉ DU BON CÔTÉ : la place du nombre neuf se calcule depuis la graine
    // ET L'IDENTIFIANT DE LA PRISE (`plateauUI.js`), jamais depuis son rang. Le
    // terrain ne dépend alors que de l'ENSEMBLE des prises, et deux ardoises
    // convergent même servies à l'envers. Une contrainte qu'on n'a plus besoin
    // de tenir vaut mieux qu'une contrainte qu'on tient bien.
    $q = db()->prepare(
        'SELECT quoi, equipe, points FROM jeu_prises WHERE class_id = ? AND jeu_debut = ?'
    );
    $q->execute([$classe['id'], $debut]);
    $prises = [];
    foreach ($q->fetchAll() as $l) {
        $prises[] = (string) $l['quoi'];
        $e = (int) $l['equipe'];
        $pts = (int) $l['points'];
        // L'ÉQUIPE −1 VEUT DIRE « PARTAGÉE ». C'est la règle de Rémy au
        // plateau : « Si c'est un rouge et un bleu qui se rejoignent les
        // points sont partagés » — la moitié à CHACUNE, et non la moitié à
        // l'une et rien à l'autre.
        if ($e < 0) {
            $scores[0] += intdiv($pts, 2);
            $scores[1] += intdiv($pts, 2);
        } elseif ($e === 0 || $e === 1) {
            $scores[$e] += $pts;
        }
    }
    if ($moi === null) {
        $moi = ['equipe' => equipeDeLEleve((string) $classe['id'], $eleveId),
                'fige' => 0, 'points' => 0];
    }
    // UN SCORE D'ÉQUIPE NE DESCEND PAS SOUS ZÉRO. C'est la règle déjà écrite
    // dans `scoreApresPenalite` côté règles ; elle vaut ici aussi, sans quoi
    // une équipe qui se trompe trois fois avant sa première prise afficherait
    // « −60 » au tableau devant la classe.
    $scores[0] = max(0, $scores[0]);
    $scores[1] = max(0, $scores[1]);
    $monde = ['pions' => $pions, 'prises' => $prises, 'scores' => $scores, 'moi' => $moi];
    // LES BONUS ET LA QUESTION DU PROFESSEUR, au plateau seulement : les jeux
    // vifs n'en ont pas, et leur route est appelée trente fois par seconde.
    if (($classe['jeu_type'] ?? '') === 'plateau') {
        $monde['coups'] = coupsVisibles($classe, $prises, $eleveId);
    }
    return $monde;
}

/**
 * JE POSE MON PION, ET JE DIS CE QUE J'AI MARQUÉ TOUT SEUL.
 *
 * ── CE QUE LE SERVEUR CROIT L'ÉLÈVE SUR PAROLE, ET POURQUOI ───────────────
 *
 * Sa position et ses points NON EXCLUSIFS — les secondes passées perché, au
 * chat perché — lui sont crus. Le serveur ne peut pas les vérifier sans
 * rejouer le jeu, c'est-à-dire sans le réécrire en PHP, ce qu'on refuse.
 *
 * CE N'EST PAS UN TROU DE SÉCURITÉ, C'EST UN CHOIX DE PÉRIMÈTRE : ces parties
 * durent trois minutes dans une salle de classe, devant le professeur, et
 * l'enjeu est un nombre au tableau. Ce qui COMPTE — qu'un nombre ne soit pris
 * qu'une fois — est arbitré pour de bon, plus bas. Et les points d'un pion
 * sont BORNÉS : un score qui ne peut pas dépasser le temps écoulé ferme la
 * porte aux bêtises visibles sans prétendre à autre chose.
 */
function poserMonPion(array $eleve, array $classe, array $corps): void
{
    $debut = (int) ($classe['jeu_debut'] ?? 0);
    if (!$debut) {
        return;
    }
    // CE PION EST-IL BIEN CELUI DE CETTE PARTIE-CI ? Une ardoise qui renvoie
    // son temps d'arrivée après la fin (voir `KART_APRES_LA_FIN`) peut le faire
    // alors que le professeur a déjà relancé une course : sans cette garde,
    // l'arrivée d'hier s'écrirait dans la course d'aujourd'hui. Quand
    // l'ardoise dit de quelle partie elle parle, on la croit — et on se tait
    // si ce n'est plus celle-là.
    if (isset($corps['debut']) && (int) $corps['debut'] !== $debut) {
        return;
    }
    $maintenant = time();
    // EN MILLIÈMES DE CASE, et bornées à un terrain plausible : une position
    // absurde ferait dessiner un rond hors de l'écran chez les vingt-neuf
    // autres.
    $x = max(0, min(30000, (int) round(((float) ($corps['x'] ?? 0)) * 1000)));
    $y = max(0, min(30000, (int) round(((float) ($corps['y'] ?? 0)) * 1000)));
    $nombre = max(0, min(999, (int) ($corps['nombre'] ?? 0)));
    // LE PLAFOND DES POINTS LIBRES : une seconde perché vaut un point, donc
    // le temps écoulé est la borne naturelle. Elle est large — on ne cherche
    // pas à mesurer, on cherche à ce qu'un chiffre impossible ne s'affiche
    // pas au tableau devant la classe.
    $plafond = max(0, $maintenant - $debut) + 10;
    $points = max(0, min($plafond, (int) ($corps['points'] ?? 0)));

    $deja = lireUne('SELECT id, fige, malus, temps FROM jeu_pions
                      WHERE class_id = ? AND jeu_debut = ? AND student_id = ?',
        [$classe['id'], $debut, $eleve['id']]);
    // LA PÉNALITÉ EST TENUE PAR LE SERVEUR, et elle ne fait que MONTER : une
    // punition qu'on efface en rechargeant sa page n'est pas une punition.
    $fige = (int) ($deja['fige'] ?? 0);
    $pour = max(0, min(30, (int) ($corps['figePour'] ?? 0)));
    if ($pour > 0) {
        $fige = max($fige, $maintenant + $pour);
    }
    // ET LE MALUS NON PLUS NE REDESCEND PAS. L'ardoise envoie ce qu'elle a
    // cumulé depuis le début de la partie, pas l'erreur du moment : un
    // battement perdu dans le réseau effacerait sinon la punition. On garde le
    // plus grand des deux, comme pour `fige`. Le plafond vaut quatre cents, soit
    // vingt erreurs à vingt points — au-delà, c'est une bêtise, pas une partie.
    $malus = (int) ($deja['malus'] ?? 0);
    $malus = max($malus, max(0, min(400, (int) ($corps['malus'] ?? 0))));
    // ── LE TEMPS D'ARRIVÉE : UNE FOIS, ET BORNÉ PAR L'HORLOGE D'ICI ───────
    //
    // L'ARDOISE LE MESURE, parce qu'elle seule le sait au centième : ici on
    // n'apprend l'arrivée qu'au battement, donc à la seconde près, et huit
    // élèves arrivés dans la même seconde seraient ex æquo.
    //
    // MAIS ON NE LA CROIT QUE DANS UNE FENÊTRE, ET SES DEUX BORDS NE SONT PLUS
    // LES MÊMES DEPUIS QUE LA COURSE NE BAT PLUS À LA SECONDE.
    //
    //   · LE HAUT : une course partie à `debut` ne peut pas avoir duré plus
    //     que « maintenant − debut ». Celui-là n'a pas bougé.
    //   · LE BAS était « dix secondes avant maintenant » : il supposait que
    //     l'arrivée s'annonce à la seconde où elle a lieu. Or elle peut
    //     désormais arriver quatre secondes plus tard, ou cinq minutes après
    //     la fin quand le réseau a manqué (`KART_APRES_LA_FIN`) — et l'ancien
    //     bord aurait changé un vrai 45 s en 4 min 50. Le bas est donc ce
    //     qu'AUCUN kart ne peut faire : deux secondes par portique. À l'allure
    //     la plus rapide et sous turbo tout du long, un portique en demande
    //     2,45 (16 800 unités à 6 850 par seconde).
    //
    // ON FAIT DONC AU TEMPS LA CONFIANCE QU'ON FAIT AU SCORE DU DÉFI : l'ardoise
    // le mesure, le serveur écarte ce qui est impossible.
    //
    // ET IL NE SE RÉÉCRIT PAS : une arrivée ne s'améliore pas en rechargeant.
    $temps = (int) ($deja['temps'] ?? 0);
    $annonce = (int) ($corps['temps'] ?? 0);
    if ($temps === 0 && $annonce > 0) {
        $ecoule = max(0, $maintenant - $debut) * 1000;
        $reglages = json_decode((string) ($classe['jeu_reglages'] ?? ''), true);
        $portiques = max(1, min(40, (int) (is_array($reglages) ? ($reglages['portiques'] ?? 10) : 10)));
        // AU SPRINT, LE BAS EST LA DISTANCE COURUE AU TURBO TOUT DU LONG : le
        // moteur de Rémy plafonne à 28,4 m/s, on arrondit à 30. Cent mètres ne
        // se courent pas en moins de 3,3 s.
        $plancher = ($classe['jeu_type'] ?? '') === 'sprint'
            ? (int) round(max(50, min(1000, (int) (is_array($reglages) ? ($reglages['distance'] ?? 200) : 200))) * 1000 / 30)
            : 2000 * $portiques;
        $temps = max(1, min($ecoule + 1000, max($plancher, $annonce)));
    }
    if ($deja) {
        ecrireMalgreLaRuee(
            'UPDATE jeu_pions SET x = ?, y = ?, nombre = ?, points = ?, fige = ?,
                    malus = ?, temps = ?, maj = ? WHERE id = ?',
            [$x, $y, $nombre, $points, $fige, $malus, $temps, $maintenant, $deja['id']]
        );
        return;
    }
    ecrireMalgreLaRuee(
        'INSERT INTO jeu_pions (id, class_id, student_id, jeu_debut, x, y, nombre,
                                points, fige, malus, temps, maj)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [uuidv4(), $classe['id'], $eleve['id'], $debut, $x, $y, $nombre,
         $points, $fige, $malus, $temps, $maintenant]
    );
}

/**
 * JE RÉCLAME UNE PRISE — et le premier arrivé l'emporte.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * C'EST LE SEUL ENDROIT OÙ LE SERVEUR ARBITRE VRAIMENT, et il le fait sans
 * connaître une seule règle du jeu : il regarde si ce `quoi`-là a déjà été
 * réclamé dans cette partie. L'index d'unicité de `jeu_prises` répond tout
 * seul — le second INSERT échoue, et c'est la réponse.
 *
 * ON N'INTERROGE PAS AVANT D'INSÉRER. « Est-ce déjà pris ? » puis « alors
 * j'insère » laisse passer les DEUX quand les deux requêtes s'entrelacent — et
 * elles s'entrelacent plusieurs fois par minute à trente joueurs. On insère, et
 * l'échec EST le refus.
 */
function reclamerUnePrise(array $eleve, array $classe, array $prise): array
{
    $debut = (int) ($classe['jeu_debut'] ?? 0);
    $quoi = trim((string) ($prise['quoi'] ?? ''));
    if (!$debut || $quoi === '' || strlen($quoi) > 60) {
        return ['ok' => false];
    }
    // UN BONUS DU PROFESSEUR : sa valeur est la sienne, pas celle de l'ardoise.
    if (str_starts_with($quoi, 'b:')) {
        return ramasserUnBonus($eleve, $classe, substr($quoi, 2));
    }
    // ET « e: » EST RÉSERVÉ AUX RÉPONSES ÉCLAIR, qui ne passent pas par ici :
    // une ardoise ne s'écrit pas une bonne réponse en la réclamant comme une prise.
    if (str_starts_with($quoi, 'e:')) {
        return ['ok' => false, 'quoi' => $quoi];
    }
    $equipe = (int) ($prise['equipe'] ?? 0);
    if ($equipe < -1 || $equipe > 1) {
        $equipe = 0;
    }
    // LES POINTS D'UNE PRISE SONT BORNÉS. Le plafond vaut le double du plus
    // gros carré du plateau (81 × 2 = 162, à trois pions) ; les jeux vifs
    // comptent par dizaines. Au-delà, c'est une faute de frappe ou une bêtise.
    $points = max(0, min(200, (int) ($prise['points'] ?? 0)));
    try {
        ecrireMalgreLaRuee(
            'INSERT INTO jeu_prises (id, class_id, student_id, jeu_debut, quoi, equipe, points)
             VALUES (?, ?, ?, ?, ?, ?, ?)',
            [uuidv4(), $classe['id'], $eleve['id'], $debut, $quoi, $equipe, $points]
        );
        return ['ok' => true, 'quoi' => $quoi];
    } catch (Throwable $t) {
        // L'UNICITÉ A PARLÉ : quelqu'un l'a pris avant. Ce n'est pas une
        // erreur, c'est le jeu.
        return ['ok' => false, 'quoi' => $quoi, 'dit' => 'Déjà pris.'];
    }
}

/**
 * CE QUE LE PROFESSEUR VOIT DE LA PARTIE, sur son écran du direct.
 *
 * Trois nombres : le score des deux équipes et combien d'élèves y sont. C'est
 * ce qu'il annonce à voix haute pendant que ça joue.
 */
function resumeDuJeu(array $classe): ?array
{
    $j = jeuEnCours($classe);
    if (!$j) {
        return null;
    }
    $debut = (int) ($classe['jeu_debut'] ?? 0);
    $n = lireUne('SELECT COUNT(*) AS n FROM jeu_pions WHERE class_id = ? AND jeu_debut = ?',
        [$classe['id'], $debut]);
    $monde = mondeDuJeu($classe, '');
    $arrives = 0;
    foreach ($monde['pions'] as $pion) {
        if (($pion['temps'] ?? 0) > 0) {
            $arrives++;
        }
    }
    // LE SUIVI DU PROFESSEUR (remarque 231). Rémy : « dans les jeux de
    // classe, j'aimerais bien voir les équipes […] et on voit leur score ».
    // Le résumé ne donnait que les deux totaux ; il donne maintenant chaque
    // joueur : son équipe, SES points (et ce qu'il a fait perdre), ses mètres
    // et son arrivée pour une course, et l'âge de son dernier battement — un
    // élève qui ne bat plus a décroché. C'est la route du PROFESSEUR, lue
    // toutes les dix secondes : les ardoises, elles, n'en reçoivent rien.
    $parId = [];
    foreach ($monde['pions'] as $pion) {
        $parId[(string) $pion['id']] = $pion;
    }
    $s = db()->prepare('SELECT student_id, points, malus, temps, x, y, nombre, maj FROM jeu_pions
                         WHERE class_id = ? AND jeu_debut = ?');
    $s->execute([$classe['id'], $debut]);
    $liste = [];
    $maintenant = time();
    foreach ($s->fetchAll() as $l) {
        $pion = $parId[(string) $l['student_id']] ?? null;
        if (!$pion) {
            continue;
        }
        $liste[] = [
            'id' => (string) $l['student_id'],
            'prenom' => (string) ($pion['prenom'] ?? ''),
            'equipe' => (int) ($pion['equipe'] ?? 0),
            'points' => (int) $l['points'],
            'malus' => (int) $l['malus'],
            'temps' => (int) $l['temps'],
            'x' => ((int) $l['x']) / 1000,
            // MULTIKART RANGE SA DISTANCE DANS `y` (multiKart.js, `kartVersLeFil`).
            'y' => ((int) $l['y']) / 1000,
            // MICRO MATH RANGE SES PORTIQUES PASSÉS DANS `nombre` : c'est son
            // avancement dans la course (x et y sont sa place sur le circuit).
            'nombre' => (int) $l['nombre'],
            'age' => max(0, $maintenant - (int) $l['maj']),
        ];
    }
    return [
        'arrives' => $arrives,
        'type' => $j['type'],
        'debut' => $debut,
        'reste' => $j['reste'],
        'avant' => $j['avant'],
        'joueurs' => (int) ($n['n'] ?? 0),
        'scores' => $monde['scores'],
        'prises' => count($monde['prises']),
        'liste' => $liste,
        'reglages' => $j['reglages'],
    ];
}

/**
 * LA COURSE, TELLE QUE LE PROFESSEUR LA PROJETTE.
 *
 * RÉMY, 1er décembre, à « un classement suffit-il, ou voulez-vous voir la
 * course ? » : « pour le 3 l'écran projeté ». Son écran lit donc, une fois par
 * seconde, où en est chaque kart — la même table que les ardoises, sans rien
 * y écrire.
 *
 * ELLE RÉPOND ENCORE APRÈS LA FIN, et c'est voulu : la course s'arrête à
 * l'heure dite, le tableau des arrivées reste au mur le temps de le commenter.
 * `jeu` vaut alors null et `finie` vrai. C'est « Arrêter » qui l'efface — il
 * vide `jeu_type`, et il n'y a plus de course à montrer.
 *
 * LES PRÉNOMS SEULS, comme au classement du défi : c'est ce qui s'écrit déjà
 * au tableau de cette classe.
 */
function courseDeLaClasse(array $classe): array
{
    $debut = (int) ($classe['jeu_debut'] ?? 0);
    if (!in_array(($classe['jeu_type'] ?? ''), JEUX_DE_COURSE, true) || !$debut) {
        return ['jeu' => null, 'finie' => false, 'karts' => [], 'maintenant' => time()];
    }
    $jeu = jeuEnCours($classe);
    $karts = [];
    foreach (mondeDuJeu($classe, '')['pions'] as $pion) {
        $karts[] = [
            'id' => $pion['id'],
            'prenom' => $pion['prenom'],
            'x' => $pion['x'],
            'y' => $pion['y'],
            'justes' => (int) ($pion['points'] ?? 0),
            'portiques' => (int) ($pion['nombre'] ?? 0),
            'temps' => (int) ($pion['temps'] ?? 0),
        ];
    }
    $reglages = json_decode((string) ($classe['jeu_reglages'] ?? ''), true);
    return [
        'jeu' => $jeu,
        'finie' => $jeu === null,
        'graine' => (string) ($classe['jeu_graine'] ?? ''),
        'reglages' => is_array($reglages) ? $reglages : [],
        'karts' => $karts,
        'maintenant' => time(),
    ];
}


// ══ LE PROFESSEUR INTERVIENT DANS LA PARTIE ═════════════════════════════════
//
// RÉMY : « on pourrait faire cela un jeu où je vois les joueurs et où je peux
// intervenir, déposer des bonus, poser des questions, on en discute », puis
// « oui pour le plateau ». Deux gestes, depuis la vue « Voir la partie » :
//
//   · UN BONUS POSÉ SUR UNE CASE. Le premier élève qui passe dessus le
//     ramasse pour son équipe. C'est une prise comme une autre : l'index
//     d'unicité de `jeu_prises` dit qui l'a eu, et personne d'autre.
//   · UNE QUESTION ÉCLAIR, posée à toute la classe. Chaque élève a UN essai,
//     et chaque bonne réponse rapporte à son équipe. La réponse reste ici :
//     elle ne descend jamais vers les ardoises, c'est le serveur qui corrige.
//
// LES DEUX NE VALENT QU'AU PLATEAU. Les jeux vifs n'ont ni cases à poser ni
// pause où lire une question ; on le dira quand quelqu'un le demandera.

/** Ce que rapporte un bonus ramassé, à l'équipe de celui qui passe dessus. */
const BONUS_VALEUR = 20;
/** Ce que rapporte chaque bonne réponse à une question éclair. */
const ECLAIR_VALEUR = 10;
/** Le temps laissé pour répondre — assez pour lire et calculer, pas pour copier. */
const ECLAIR_SECONDES = 25;
/** Au-delà, un plateau couvert d'étoiles n'est plus un jeu de calcul. */
const BONUS_VIVANTS_MAX = 3;
/** Quelques secondes de grâce : la réponse tapée à la dernière seconde voyage encore. */
const ECLAIR_GRACE = 3;
/**
 * COMBIEN DE TEMPS UN GEL FIGE L'ÉQUIPE D'EN FACE. Rémy : « fais le bonus gel ».
 * Cinq secondes : assez pour qu'un nombre change de mains, pas assez pour
 * qu'un élève figé décroche de la partie.
 */
const GEL_SECONDES = 5;

/** Les coups du professeur dans la partie en cours, du plus ancien au plus récent. */
function coupsDeLaPartie(array $classe): array
{
    $debut = (int) ($classe['jeu_debut'] ?? 0);
    if (!$debut) {
        return [];
    }
    $s = db()->prepare('SELECT * FROM jeu_coups WHERE class_id = ? AND jeu_debut = ?
                         ORDER BY created_at, id');
    $s->execute([$classe['id'], $debut]);
    return $s->fetchAll();
}

/**
 * CE QUE LES ARDOISES VOIENT DES COUPS : les bonus qui restent, et la question
 * en cours — SANS sa réponse.
 */
function coupsVisibles(array $classe, array $prises, string $eleveId = ''): array
{
    $pris = array_flip($prises);
    $maintenant = time();
    $bonus = [];
    $eclair = null;
    $eclairPourMoi = null;
    $gel = null;
    foreach (coupsDeLaPartie($classe) as $c) {
        if ($c['genre'] === 'bonus' && !isset($pris['b:' . $c['id']])) {
            $bonus[] = ['id' => $c['id'], 'x' => (int) $c['x'], 'y' => (int) $c['y'],
                        'valeur' => (int) $c['valeur'], 'sorte' => sorteDuBonus($c)];
        }
        // LE GEL EN COURS : l'équipe figée et le temps qui reste. Les ardoises
        // le disent en mots — un élève figé sans explication croit l'appli cassée.
        if ($c['genre'] === 'bonus' && ($c['gele'] ?? null) !== null && (int) $c['fin'] > $maintenant) {
            $gel = ['equipe' => (int) $c['gele'], 'reste' => (int) $c['fin'] - $maintenant];
        }
        if ($c['genre'] === 'eclair' && (int) $c['fin'] > $maintenant) {
            $pour = (string) ($c['pour'] ?? '');
            // UNE QUESTION POUR UN SEUL ÉLÈVE NE DESCEND QUE CHEZ LUI. Le
            // professeur (`$eleveId` vide) les voit toutes.
            if ($pour !== '' && $eleveId !== '' && $pour !== $eleveId) {
                continue;
            }
            $q = ['id' => $c['id'], 'texte' => (string) $c['texte'],
                  'reste' => (int) $c['fin'] - $maintenant, 'valeur' => (int) $c['valeur'],
                  'pourToi' => $pour !== '' && $pour === $eleveId];
            // LA SIENNE PASSE DEVANT celle de la classe : c'est à lui qu'on parle.
            if ($q['pourToi']) {
                $eclairPourMoi = $q;
            } else {
                $eclair = $q;
            }
        }
    }
    return ['bonus' => $bonus, 'eclair' => $eclairPourMoi ?? $eclair, 'gel' => $gel];
}

/** « points » ou « gel » — une ligne d'avant la colonne `sorte` vaut « points ». */
function sorteDuBonus(array $coup): string
{
    return ($coup['sorte'] ?? '') === 'gel' ? 'gel' : 'points';
}

/**
 * LE PROFESSEUR POSE UN BONUS OU UNE QUESTION.
 *
 * Rendu : `['ok' => true, 'dit' => …]`, ou `['ok' => false, 'dit' => …]` avec la
 * raison, en mots, pour la bulle qu'il lira.
 */
function intervenirDansLeJeu(array $classe, array $corps): array
{
    $jeu = jeuEnCours($classe);
    if (!$jeu || $jeu['type'] !== 'plateau') {
        return ['ok' => false, 'dit' => 'Aucune partie du plateau en cours.'];
    }
    $debut = (int) $classe['jeu_debut'];
    $genre = (string) ($corps['genre'] ?? '');
    $coups = coupsDeLaPartie($classe);

    if ($genre === 'bonus') {
        $x = (int) ($corps['x'] ?? -1);
        $y = (int) ($corps['y'] ?? -1);
        if ($x < 0 || $y < 0 || $x > 30 || $y > 30) {
            return ['ok' => false, 'dit' => 'Cette case n\'est pas sur le plateau.'];
        }
        $monde = mondeDuJeu($classe, '');
        $vivants = coupsVisibles($classe, $monde['prises'])['bonus'];
        if (count($vivants) >= BONUS_VIVANTS_MAX) {
            return ['ok' => false, 'dit' => 'Déjà ' . BONUS_VIVANTS_MAX
                . ' bonus sur le plateau : attendez qu\'on en ramasse un.'];
        }
        foreach ($vivants as $b) {
            if ($b['x'] === $x && $b['y'] === $y) {
                return ['ok' => false, 'dit' => 'Il y a déjà un bonus sur cette case.'];
            }
        }
        $sorte = ($corps['sorte'] ?? '') === 'gel' ? 'gel' : 'points';
        ecrireMalgreLaRuee('INSERT INTO jeu_coups (id, class_id, jeu_debut, genre, sorte, x, y, valeur, fin)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)',
            [uuidv4(), $classe['id'], $debut, 'bonus', $sorte, $x, $y,
             $sorte === 'gel' ? GEL_SECONDES : BONUS_VALEUR]);
        return ['ok' => true, 'dit' => $sorte === 'gel'
            ? 'Gel posé : le premier qui passe dessus fige l\'équipe d\'en face ' . GEL_SECONDES . ' secondes.'
            : 'Bonus posé : +' . BONUS_VALEUR . ' au premier qui passe dessus.'];
    }

    if ($genre === 'eclair') {
        $texte = trim((string) ($corps['texte'] ?? ''));
        $reponse = trim((string) ($corps['reponse'] ?? ''));
        if ($texte === '' || $reponse === '') {
            return ['ok' => false, 'dit' => 'Il faut une question et sa réponse.'];
        }
        // À TOUTE LA CLASSE, OU À UN SEUL ÉLÈVE. L'identifiant vient du
        // navigateur : on vérifie qu'il est bien de cette classe.
        $pour = trim((string) ($corps['pour'] ?? ''));
        $prenom = '';
        if ($pour !== '') {
            $e = lireUne('SELECT first_name FROM students WHERE id = ? AND class_id = ?', [$pour, $classe['id']]);
            if (!$e) {
                return ['ok' => false, 'dit' => 'Cet élève n\'est pas dans la classe.'];
            }
            $prenom = dechiffrer($e['first_name']);
        }
        // UNE QUESTION À LA FOIS PAR DESTINATAIRE. Deux questions superposées,
        // c'est un élève qui répond à l'une en lisant l'autre. Mais une question
        // à Léo n'empêche pas d'en poser une à Inès.
        foreach ($coups as $c) {
            if ($c['genre'] === 'eclair' && (int) $c['fin'] > time() && (string) ($c['pour'] ?? '') === $pour) {
                return ['ok' => false, 'dit' => ($pour === '' ? 'Une question est déjà posée'
                    : 'Une question est déjà posée à ' . $prenom) . ' : attendez la fin du compte à rebours.'];
            }
        }
        ecrireMalgreLaRuee('INSERT INTO jeu_coups (id, class_id, jeu_debut, genre, texte, reponse, valeur, fin, pour)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [uuidv4(), $classe['id'], $debut, 'eclair', mb_substr($texte, 0, 120),
             mb_substr($reponse, 0, 30), ECLAIR_VALEUR, time() + ECLAIR_SECONDES, $pour === '' ? null : $pour]);
        return ['ok' => true, 'dit' => ($pour === '' ? 'Question posée à la classe' : 'Question posée à ' . $prenom)
            . ' : ' . ECLAIR_SECONDES . ' secondes pour répondre.'];
    }
    return ['ok' => false, 'dit' => 'Geste inconnu.'];
}

/**
 * DEUX RÉPONSES SONT-ELLES LA MÊME ? « 56 », « 56,0 » et « 56.0 » oui ; « −3 »
 * tapé avec le vrai signe moins et « -3 » tapé au clavier aussi. Pour un mot,
 * on ignore la casse et les espaces autour.
 */
function memeReponse(string $donnee, string $attendue): bool
{
    $net = fn (string $s) => str_replace([' ', "\u{00A0}", "\u{202F}", ',', '−'], ['', '', '', '.', '-'],
        mb_strtolower(trim($s)));
    $a = $net($donnee);
    $b = $net($attendue);
    if ($a === '' ) {
        return false;
    }
    if (is_numeric($a) && is_numeric($b)) {
        return abs((float) $a - (float) $b) < 1e-9;
    }
    return $a === $b;
}

/**
 * UN ÉLÈVE RAMASSE UN BONUS. La case est vérifiée par l'ardoise, comme pour un
 * nombre ; ce que le serveur garde pour lui, c'est QUI l'a eu (l'unicité) et
 * COMBIEN il vaut (on ne croit pas le chiffre de l'ardoise).
 */
function ramasserUnBonus(array $eleve, array $classe, string $coupId): array
{
    $quoi = 'b:' . $coupId;
    $coup = lireUne('SELECT * FROM jeu_coups WHERE id = ? AND class_id = ? AND jeu_debut = ? AND genre = ?',
        [$coupId, $classe['id'], (int) $classe['jeu_debut'], 'bonus']);
    if (!$coup) {
        return ['ok' => false, 'quoi' => $quoi];
    }
    $equipe = equipeDeLEleve((string) $classe['id'], (string) $eleve['id']);
    $sorte = sorteDuBonus($coup);
    try {
        ecrireMalgreLaRuee(
            'INSERT INTO jeu_prises (id, class_id, student_id, jeu_debut, quoi, equipe, points)
             VALUES (?, ?, ?, ?, ?, ?, ?)',
            [uuidv4(), $classe['id'], $eleve['id'], (int) $classe['jeu_debut'], $quoi, $equipe,
             $sorte === 'gel' ? 0 : (int) $coup['valeur']]
        );
    } catch (Throwable $t) {
        return ['ok' => false, 'quoi' => $quoi, 'dit' => 'Déjà pris.'];
    }
    if ($sorte === 'gel') {
        return ['ok' => true, 'quoi' => $quoi, 'sorte' => 'gel', 'points' => 0,
                'secondes' => gelerLEquipe($classe, 1 - $equipe, (int) $coup['valeur'], (string) $coup['id'])];
    }
    return ['ok' => true, 'quoi' => $quoi, 'sorte' => 'points', 'points' => (int) $coup['valeur']];
}

/**
 * LE GEL : TOUTE L'ÉQUIPE D'EN FACE EST FIGÉE. On écrit le même `fige` que la
 * pénalité d'une erreur — il ne fait que monter, et il survit au rechargement
 * de la page —, donc l'ardoise figée n'a rien de neuf à apprendre : elle sait
 * déjà ne plus bouger. Le coup garde l'équipe et l'heure, pour que tout le
 * monde LISE pourquoi.
 */
function gelerLEquipe(array $classe, int $equipe, int $secondes, string $coupId): int
{
    $secondes = max(1, min(15, $secondes));
    $jusqua = time() + $secondes;
    $debut = (int) $classe['jeu_debut'];
    $s = db()->prepare('SELECT id, student_id, fige FROM jeu_pions WHERE class_id = ? AND jeu_debut = ?');
    $s->execute([$classe['id'], $debut]);
    foreach ($s->fetchAll() as $p) {
        if (equipeDeLEleve((string) $classe['id'], (string) $p['student_id']) !== $equipe) {
            continue;
        }
        ecrireMalgreLaRuee('UPDATE jeu_pions SET fige = ? WHERE id = ?',
            [max((int) $p['fige'], $jusqua), $p['id']]);
    }
    ecrireMalgreLaRuee('UPDATE jeu_coups SET fin = ?, gele = ? WHERE id = ?',
        [$jusqua, (string) $equipe, $coupId]);
    return $secondes;
}

/**
 * UN ÉLÈVE RÉPOND À LA QUESTION ÉCLAIR — une fois.
 *
 * L'ESSAI UNIQUE EST TENU PAR L'INDEX, comme une prise : la ligne
 * `e:<question>:<élève>` s'écrit à la première réponse, juste ou fausse (une
 * fausse vaut zéro point), et la seconde échoue. Une règle « un essai » tenue
 * par l'ardoise s'efface en rechargeant la page.
 */
function repondreALEclair(array $eleve, array $classe, array $r): array
{
    $coupId = (string) ($r['id'] ?? '');
    $coup = lireUne('SELECT * FROM jeu_coups WHERE id = ? AND class_id = ? AND jeu_debut = ? AND genre = ?',
        [$coupId, $classe['id'], (int) $classe['jeu_debut'], 'eclair']);
    if (!$coup || (int) $coup['fin'] + ECLAIR_GRACE < time()) {
        return ['ok' => false, 'id' => $coupId, 'dit' => 'Trop tard.'];
    }
    // UNE QUESTION POSÉE À UN AUTRE NE SE RÉPOND PAS À SA PLACE.
    if ((string) ($coup['pour'] ?? '') !== '' && (string) $coup['pour'] !== (string) $eleve['id']) {
        return ['ok' => false, 'id' => $coupId, 'dit' => 'Cette question était pour quelqu\'un d\'autre.'];
    }
    $juste = memeReponse((string) ($r['reponse'] ?? ''), (string) $coup['reponse']);
    $equipe = equipeDeLEleve((string) $classe['id'], (string) $eleve['id']);
    try {
        ecrireMalgreLaRuee(
            'INSERT INTO jeu_prises (id, class_id, student_id, jeu_debut, quoi, equipe, points)
             VALUES (?, ?, ?, ?, ?, ?, ?)',
            [uuidv4(), $classe['id'], $eleve['id'], (int) $classe['jeu_debut'],
             'e:' . $coupId . ':' . $eleve['id'], $equipe, $juste ? (int) $coup['valeur'] : 0]
        );
    } catch (Throwable $t) {
        return ['ok' => false, 'id' => $coupId, 'dit' => 'Tu as déjà répondu.'];
    }
    // LA BONNE RÉPONSE NE DESCEND QU'APRÈS L'ESSAI : avant, elle serait lisible
    // dans la réponse du réseau par qui sait l'ouvrir.
    return ['ok' => true, 'id' => $coupId, 'juste' => $juste, 'points' => $juste ? (int) $coup['valeur'] : 0,
            'attendue' => (string) $coup['reponse']];
}

/**
 * CE QUE LE PROFESSEUR VOIT DE SES QUESTIONS : chacune de celles qui courent
 * encore ou viennent de finir (une minute), avec combien ont répondu, combien
 * juste, et les prénoms de ceux qui ont trouvé — c'est ce qu'il dira à voix
 * haute.
 *
 * UNE LISTE ET NON « LA DERNIÈRE », et l'épreuve l'a dit : depuis qu'on pose
 * une question à un seul élève PENDANT celle de la classe, deux questions
 * naissent dans la même seconde, et « la dernière » se tirait alors au sort
 * entre elles — le professeur voyait l'une ou l'autre selon l'identifiant.
 */
function eclairsVusDuProf(array $classe): array
{
    $vus = [];
    $maintenant = time();
    foreach (coupsDeLaPartie($classe) as $c) {
        if ($c['genre'] !== 'eclair' || (int) $c['fin'] + 60 < $maintenant) {
            continue;
        }
        $s = db()->prepare('SELECT p.points, e.first_name FROM jeu_prises p
                              JOIN students e ON e.id = p.student_id
                             WHERE p.class_id = ? AND p.jeu_debut = ? AND p.quoi LIKE ?');
        $s->execute([$classe['id'], (int) $classe['jeu_debut'], 'e:' . $c['id'] . ':%']);
        $justes = [];
        $repondu = 0;
        foreach ($s->fetchAll() as $l) {
            $repondu++;
            if ((int) $l['points'] > 0) {
                $justes[] = dechiffrer($l['first_name']);
            }
        }
        sort($justes);
        $pour = null;
        if ((string) ($c['pour'] ?? '') !== '') {
            $e = lireUne('SELECT first_name FROM students WHERE id = ?', [$c['pour']]);
            $pour = $e ? dechiffrer($e['first_name']) : '?';
        }
        $vus[] = ['id' => $c['id'], 'texte' => (string) $c['texte'], 'pour' => $pour,
                  'reponse' => (string) $c['reponse'], 'reste' => max(0, (int) $c['fin'] - $maintenant),
                  'repondu' => $repondu, 'justes' => $justes];
    }
    // LA CLASSE D'ABORD, puis les questions personnelles par prénom : un ordre
    // qui ne dépend pas de l'heure, donc qui ne saute pas d'une seconde à l'autre.
    usort($vus, fn ($a, $b) => [$a['pour'] !== null, (string) $a['pour'], -$a['reste']]
        <=> [$b['pour'] !== null, (string) $b['pour'], -$b['reste']]);
    return $vus;
}
