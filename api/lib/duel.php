<?php
// LE DUEL — un tournoi à la suisse, joué en défis.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 29 novembre : « On pourrait faire un mode défi où on oppose les élèves
// deux par deux, et ceux qui gagnent on les oppose aux gagnants et les
// perdants contre les perdants, et on fait un classement. Ce serait un mode du
// défi. On peut donner le nom de l'adversaire. » Puis, sur nos deux
// questions : « Le même » (un seul exercice pour tout le tournoi) et « un
// moment de jeu à part » (aucun point de classe).
//
// ── CE QU'IL DÉCRIT A UN NOM : LE SYSTÈME SUISSE ──────────────────────────
//
// À chaque tour, on range les joueurs par victoires et l'on apparie les
// voisins de rang. Au deuxième tour, chacun affronte quelqu'un qui a fait
// comme lui ; au troisième, à peu près son niveau. Le plus faible de la classe
// n'enchaîne pas cinq défaites contre les meilleurs : il finit par rencontrer
// quelqu'un de sa force, et par gagner. C'est la raison de le préférer à
// l'élimination directe, où la moitié de la classe regarde dès le tour deux.
//
// ── CHAQUE TOUR EST UN DÉFI ORDINAIRE ─────────────────────────────────────
//
// On ne réécrit ni l'annonce, ni la minute commune, ni l'envoi des scores, ni
// leurs reprises : tout cela est payé, mesuré à trente ardoises, et vit dans
// `defi_*`. Un tour de duel POSE un défi d'une manche dans ces colonnes, et
// `defi_scores` range ses scores comme d'habitude. Le duel ne fait que trois
// choses de plus : APPARIER, JUGER chaque match, et LANCER le tour suivant.
//
// LES MÊMES QUESTIONS POUR LES DEUX ADVERSAIRES — et pour toute la classe :
// une graine par tour. Un match se joue donc sur exactement la même série.
//
// ── QUI LANCE LE TOUR SUIVANT ? LE PREMIER QUI DEMANDE ────────────────────
//
// Il n'y a pas de minuteur au serveur. Le battement des ardoises (toutes les
// dix secondes, et tout de suite après l'envoi d'un score) appelle
// `avancerLeDuel` : si le tour est fini depuis assez longtemps pour que les
// scores soient arrivés, il juge les matchs et pose le tour suivant. Trente
// battements peuvent arriver dans la même seconde ; l'écriture est donc
// CONDITIONNELLE (`WHERE duel_tour = ?`) et une seule passe.
//
// L'état entier tient dans `classes.duel_json` : une classe ne joue qu'un duel
// à la fois, et ce qu'il faut savoir d'un tournoi de trente élèves en cinq
// tours tient en quelques kilo-octets.

/** Le délai, après la fin d'un tour, pour laisser arriver les scores. */
const DUEL_GRACE = 4;

/** L'annonce d'un tour : le résultat du précédent, puis le nom de l'adversaire. */
const DUEL_ANNONCE = 15;

/** Un élève vu dans les deux dernières minutes est dans la classe. */
const DUEL_PRESENCE = 120;

/** Le tournoi fini reste à l'écran cinq minutes, comme le tableau du défi. */
const DUEL_AFFICHAGE = 300;

/** L'état du duel de cette classe, ou null. */
function duelDe(array $classe): ?array
{
    $d = json_decode((string) ($classe['duel_json'] ?? ''), true);
    return is_array($d) && !empty($d['rondes']) ? $d : null;
}

/**
 * COMBIEN DE TOURS ? Ce que demande le professeur, et sinon assez pour que le
 * classement se décide : 2^tours ≥ joueurs (cinq pour trente). Jamais plus que
 * de joueurs moins un — au-delà, on se rencontrerait forcément deux fois.
 */
function toursDuDuel(int $demande, int $joueurs): int
{
    $auto = (int) ceil(log(max(2, $joueurs), 2));
    $n = $demande > 1 ? $demande : $auto;
    return max(1, min(7, $n, max(1, $joueurs - 1)));
}

/**
 * LE BILAN DE CHAQUE JOUEUR après les rondes jugées.
 *
 * VICTOIRES d'abord (un nul vaut une demie), puis le BUCHHOLZ — la somme des
 * victoires de ses adversaires : deux élèves à trois victoires ne se valent pas
 * si l'un les a prises aux meilleurs —, puis les POINTS marqués, qui
 * départagent ce qui reste.
 *
 * @return array<string, array{v:float, pts:int, adv:array, exempt:int}>
 */
function bilanDuDuel(array $duel): array
{
    $b = [];
    foreach ($duel['joueurs'] as $id) {
        $b[$id] = ['v' => 0.0, 'pts' => 0, 'adv' => [], 'exempt' => 0, 'buch' => 0.0];
    }
    foreach ($duel['rondes'] as $r) {
        if (empty($r['juge'])) {
            continue;
        }
        foreach ($r['resultats'] as $id => $res) {
            if (!isset($b[$id])) {
                continue;
            }
            $b[$id]['v'] += (float) $res['res'];
            $b[$id]['pts'] += max(0, (int) ($res['pts'] ?? 0));
            if ($res['contre'] === null) {
                $b[$id]['exempt']++;
            } else {
                $b[$id]['adv'][] = $res['contre'];
            }
        }
    }
    foreach ($b as $id => $x) {
        foreach ($x['adv'] as $a) {
            $b[$id]['buch'] += $b[$a]['v'] ?? 0;
        }
    }
    return $b;
}

/**
 * LE RANG DE CHACUN : victoires, Buchholz, points, puis le tirage du tournoi
 * (stable : le même ordre sur tous les écrans, et à chaque relecture).
 *
 * @return string[] les identifiants, du premier au dernier
 */
function classementDuDuel(array $duel, ?array $bilan = null): array
{
    $b = $bilan ?? bilanDuDuel($duel);
    $ids = array_keys($b);
    $sel = (string) ($duel['id'] ?? '');
    if (($duel['forme'] ?? 'suisse') === 'arbre') {
        // LA PLACE D'UN TABLEAU DE CLASSEMENT : le parcours se lit de gauche
        // à droite, et le premier tour pèse plus que tous les suivants — « G »
        // avant « P », donc l'ordre alphabétique. Puis les points.
        $ch = parcoursDuDuel($duel);
        usort($ids, function ($x, $y) use ($b, $ch, $sel) {
            return [$ch[$x] ?? '', $b[$y]['pts'], md5($sel . $x)]
               <=> [$ch[$y] ?? '', $b[$x]['pts'], md5($sel . $y)];
        });
        return $ids;
    }
    usort($ids, function ($x, $y) use ($b, $sel) {
        return [$b[$y]['v'], $b[$y]['buch'], $b[$y]['pts'], md5($sel . $x)]
           <=> [$b[$x]['v'], $b[$x]['buch'], $b[$x]['pts'], md5($sel . $y)];
    });
    return $ids;
}

/**
 * LES PAIRES D'UN TOUR, À LA SUISSE.
 *
 * Rangés par victoires (puis points, puis le tirage), on apparie le premier au
 * suivant qu'il n'a PAS encore rencontré — en revenant en arrière si le bas du
 * tableau se retrouve coincé. Faute de solution sans revanche (une petite
 * classe, un long tournoi), on accepte la revanche plutôt que de laisser un
 * élève sans adversaire.
 *
 * IMPAIR : le dernier classé qui n'a pas encore été exempt reçoit l'exemption,
 * comptée comme une victoire. Jamais deux fois le même tant que c'est possible.
 *
 * @return array<int, array{0:string, 1:?string}>
 */
function appariementsDuDuel(array $duel, int $tour): array
{
    if (($duel['forme'] ?? 'suisse') === 'arbre') {
        return appariementsDeLArbre($duel, $tour);
    }
    $b = bilanDuDuel($duel);
    $sel = (string) ($duel['id'] ?? '') . ':' . $tour;
    $ids = array_keys($b);
    usort($ids, function ($x, $y) use ($b, $sel) {
        return [$b[$y]['v'], $b[$y]['pts'], md5($sel . $x)]
           <=> [$b[$x]['v'], $b[$x]['pts'], md5($sel . $y)];
    });
    $paires = [];
    if (count($ids) % 2 === 1) {
        $exempt = null;
        for ($i = count($ids) - 1; $i >= 0; $i--) {
            if ($b[$ids[$i]]['exempt'] === 0) { $exempt = $i; break; }
        }
        $exempt = $exempt ?? count($ids) - 1;
        $paires[] = [$ids[$exempt], null];
        array_splice($ids, $exempt, 1);
    }
    $dejaVus = fn (string $a, string $c) => in_array($c, $b[$a]['adv'], true);
    // UN PLAFOND D'ESSAIS : trente élèves au cinquième tour se rangent en
    // quelques centaines de pas, mais un tableau coincé pourrait en demander
    // des millions. Au-delà, on accepte une revanche (voir plus bas).
    $pas = 0;
    $apparier = function (array $reste) use (&$apparier, &$pas, $dejaVus): ?array {
        if (!$reste) {
            return [];
        }
        if (++$pas > 20000) {
            return null;
        }
        $a = array_shift($reste);
        foreach ($reste as $i => $c) {
            if ($dejaVus($a, $c)) {
                continue;
            }
            $sans = $reste;
            array_splice($sans, $i, 1);
            $suite = $apparier($sans);
            if ($suite !== null) {
                return array_merge([[$a, $c]], $suite);
            }
        }
        return null;
    };
    $sansRevanche = count($ids) <= 40 ? $apparier($ids) : null;
    if ($sansRevanche === null) {
        $sansRevanche = [];
        for ($i = 0; $i + 1 < count($ids); $i += 2) {
            $sansRevanche[] = [$ids[$i], $ids[$i + 1]];
        }
    }
    // L'EXEMPT EN DERNIER : c'est une ligne à part dans l'écran du professeur.
    return array_merge($sansRevanche, $paires);
}

/**
 * LE JUGEMENT D'UN TOUR : pour chaque match, qui l'emporte.
 *
 * LE PLUS DE POINTS GAGNE (les points du défi, malus des fautes compris — sans
 * quoi marteler le QCM gagnerait des duels). À ÉGALITÉ, LE PLUS RAPIDE : le
 * même départage que le tableau du défi. À égalité parfaite, un nul.
 *
 * UN ÉLÈVE SANS SCORE (parti, réseau perdu) PERD contre celui qui a joué ; deux
 * absents font un nul. On ne déclare pas forfait celui qui a joué et marqué
 * zéro : il a joué.
 */
function jugerLeTour(array $duel, array $ronde, string $classeId): array
{
    $s = db()->prepare('SELECT student_id, COALESCE(points, bonnes) AS points, ms
                          FROM defi_scores WHERE class_id = ? AND defi_debut = ?');
    $s->execute([$classeId, (int) $ronde['debut']]);
    $scores = [];
    foreach ($s->fetchAll() as $l) {
        $scores[$l['student_id']] = ['pts' => (int) $l['points'], 'ms' => (int) $l['ms']];
    }
    $res = [];
    foreach ($ronde['paires'] as [$a, $c]) {
        if ($c === null) {
            $res[$a] = ['contre' => null, 'res' => 1, 'pts' => $scores[$a]['pts'] ?? null, 'lui' => null];
            continue;
        }
        $sa = $scores[$a] ?? null;
        $sc = $scores[$c] ?? null;
        if ($sa === null && $sc === null) {
            $ra = 0.5;
        } elseif ($sc === null) {
            $ra = 1;
        } elseif ($sa === null) {
            $ra = 0;
        } elseif ($sa['pts'] !== $sc['pts']) {
            $ra = $sa['pts'] > $sc['pts'] ? 1 : 0;
        } elseif ($sa['ms'] !== $sc['ms'] && $sa['ms'] > 0 && $sc['ms'] > 0) {
            $ra = $sa['ms'] < $sc['ms'] ? 1 : 0;
        } else {
            $ra = 0.5;
        }
        // DANS L'ARBRE, PAS DE NUL : la branche doit se partager en deux. À
        // égalité parfaite (ou deux absents), le tirage du tournoi tranche —
        // le même sur tous les écrans, et à chaque relecture.
        if ($ra === 0.5 && ($duel['forme'] ?? 'suisse') === 'arbre') {
            $ra = strcmp(md5($duel['id'] . $a), md5($duel['id'] . $c)) < 0 ? 1 : 0;
        }
        $res[$a] = ['contre' => $c, 'res' => $ra, 'pts' => $sa['pts'] ?? null, 'lui' => $sc['pts'] ?? null];
        $res[$c] = ['contre' => $a, 'res' => 1 - $ra, 'pts' => $sc['pts'] ?? null, 'lui' => $sa['pts'] ?? null];
    }
    return $res;
}

/** Poser le défi d'un tour dans les colonnes `defi_*`, et l'état du duel. */
function poserLeTour(array $classe, array $duel, int $tour, ?int $attendu): bool
{
    // UN DÉPART STRICTEMENT APRÈS CELUI DU TOUR D'AVANT : les scores se
    // rangent par `defi_debut`, et deux tours posés dans la même seconde (ce
    // que fait `testApi.php`) auraient partagé les mêmes lignes.
    $avant = $duel['rondes'] ? (int) end($duel['rondes'])['debut'] : 0;
    $debut = max(time() + DUEL_ANNONCE, $avant + 1);
    $fin = $debut + (int) $duel['secondes'];
    $duel['rondes'][] = [
        'tour' => $tour, 'debut' => $debut, 'fin' => $fin,
        'paires' => appariementsDuDuel($duel, $tour), 'juge' => false, 'resultats' => [],
    ];
    $sql = 'UPDATE classes SET duel_json = ?, duel_tour = ?,
                   defi_exo = ?, defi_graine = ?, defi_mode = ?, defi_debut = ?, defi_fin = ?,
                   defi_manches = 1, defi_duree = ?, defi_but = NULL, defi_equipes = 0,
                   defi_classement = NULL, defi_or = NULL,
                   defi_malus = ?, defi_params = ?
             WHERE id = ? AND ' . ($attendu === null ? 'duel_tour IS NULL' : 'duel_tour = ?');
    $valeurs = [json_encode($duel), $tour,
        $duel['exo'], $duel['id'] . '-' . $tour, $duel['mode'], $debut, $fin,
        (int) $duel['secondes'], (int) $duel['malus'],
        $duel['params'] ? json_encode($duel['params']) : null, $classe['id']];
    if ($attendu !== null) {
        $valeurs[] = $attendu;
    }
    return ecrireMalgreLaRuee($sql, $valeurs)->rowCount() === 1;
}

/**
 * LE PARCOURS DE CHAQUE JOUEUR dans l'arbre : une lettre par tour jugé, « G »
 * gagné (l'exemption compte comme gagnée), « P » perdu.
 *
 * @return array<string, string>
 */
function parcoursDuDuel(array $duel): array
{
    $ch = array_fill_keys($duel['joueurs'], '');
    foreach ($duel['rondes'] as $r) {
        if (empty($r['juge'])) {
            continue;
        }
        foreach ($r['resultats'] as $id => $x) {
            if (isset($ch[$id])) {
                $ch[$id] .= ((float) $x['res'] >= 1) ? 'G' : 'P';
            }
        }
    }
    return $ch;
}

/**
 * L'ARBRE QUI SE PARTAGE — les paires d'un tour.
 *
 * RÉMY, 12 décembre, devant la maquette : « J'aimerai que tout le monde joue
 * tout le temps », puis « c'est brillant l'arbre, et de faire affronter par
 * niveau selon le niveau d'avant ».
 *
 * AU TOUR 1, LES NIVEAUX PROCHES : rangés d'après les défis passés de la
 * classe (`niveau`, posé au lancement), on apparie le 1er au 2e, le 3e au 4e…
 * Personne ne commence par un duel perdu d'avance.
 *
 * ENSUITE, LES BRANCHES : on groupe par PARCOURS (« GG », « GP »…) et l'on
 * apparie dans chaque branche. Deux élèves d'une même branche ne se sont
 * jamais rencontrés : celui qui a gagné leur duel serait dans une autre.
 *
 * UNE BRANCHE IMPAIRE NE LAISSE PERSONNE SUR LE CÔTÉ : son dernier descend
 * jouer dans la branche suivante. C'est ce qui tient « tout le monde joue tout
 * le temps » — sauf, dans une classe impaire, UN exempt par tour, jamais deux
 * fois le même tant que c'est possible.
 *
 * @return array<int, array{0:string, 1:?string}>
 */
function appariementsDeLArbre(array $duel, int $tour): array
{
    $b = bilanDuDuel($duel);
    $ch = parcoursDuDuel($duel);
    $niveau = $duel['niveau'] ?? [];
    $sel = (string) ($duel['id'] ?? '') . ':' . $tour;
    // Dans une branche : le plus fort d'abord (niveau d'avant, puis points du
    // tournoi), pour que les voisins soient de force proche.
    $rang = fn (string $id) => [-(float) ($niveau[$id] ?? 0.5), -$b[$id]['pts'], md5($sel . $id)];
    $branches = [];
    foreach ($ch as $id => $c) {
        $branches[$c][] = $id;
    }
    ksort($branches, SORT_STRING);
    $paires = [];
    $reste = null;
    foreach ($branches as $ids) {
        usort($ids, fn ($x, $y) => $rang($x) <=> $rang($y));
        if ($reste !== null) {
            array_unshift($ids, $reste);
            $reste = null;
        }
        if (count($ids) % 2 === 1) {
            $reste = array_pop($ids);
        }
        for ($i = 0; $i + 1 < count($ids); $i += 2) {
            $paires[] = [$ids[$i], $ids[$i + 1]];
        }
    }
    if ($reste !== null) {
        // L'EXEMPT : le dernier de la dernière branche — sauf s'il l'a déjà
        // été ; on prend alors, en remontant, le premier qui ne l'a jamais été,
        // et son adversaire prévu joue à sa place.
        if ($b[$reste]['exempt'] > 0) {
            for ($i = count($paires) - 1; $i >= 0; $i--) {
                foreach ([1, 0] as $k) {
                    $x = $paires[$i][$k];
                    if ($b[$x]['exempt'] === 0) {
                        $paires[$i][$k] = $reste;
                        $reste = $x;
                        break 2;
                    }
                }
            }
        }
        $paires[] = [$reste, null];
    }
    return $paires;
}

/**
 * LE NIVEAU D'AVANT, pour le premier tour de l'arbre : la place moyenne de
 * chacun dans les trente derniers défis de la classe, ramenée entre 0 (dernier)
 * et 1 (premier). Une place et non des points : un défi de tables et un défi de
 * fractions ne se comptent pas pareil. Celui qui n'a jamais joué est au milieu.
 *
 * @return array<string, float>
 */
function niveauxDAvant(string $classeId, array $joueurs): array
{
    $s = db()->prepare('SELECT defi_debut, student_id, COALESCE(points, bonnes) AS p, ms
                          FROM defi_scores WHERE class_id = ?
                           AND defi_debut IN (SELECT DISTINCT defi_debut FROM defi_scores
                                               WHERE class_id = ? ORDER BY defi_debut DESC LIMIT 30)');
    $s->execute([$classeId, $classeId]);
    $parDefi = [];
    foreach ($s->fetchAll() as $l) {
        $parDefi[$l['defi_debut']][] = $l;
    }
    $somme = [];
    $nombre = [];
    foreach ($parDefi as $lignes) {
        $n = count($lignes);
        if ($n < 2) {
            continue;
        }
        usort($lignes, fn ($x, $y) => [(int) $y['p'], (int) $x['ms']] <=> [(int) $x['p'], (int) $y['ms']]);
        foreach ($lignes as $i => $l) {
            $id = (string) $l['student_id'];
            $somme[$id] = ($somme[$id] ?? 0) + 1 - $i / ($n - 1);
            $nombre[$id] = ($nombre[$id] ?? 0) + 1;
        }
    }
    $niveau = [];
    foreach ($joueurs as $id) {
        $niveau[$id] = isset($nombre[$id]) ? round($somme[$id] / $nombre[$id], 4) : 0.5;
    }
    return $niveau;
}

/**
 * LES BRANCHES DE L'ARBRE, tour par tour, pour le mur : à chaque tour, les
 * parcours qui le jouent, combien d'élèves, et leurs victoires. Aucun prénom :
 * le mur montre l'arbre, chacun voit son chemin sur son ardoise.
 */
function branchesDeLArbre(array $duel): array
{
    $tours = [];
    $parcours = array_fill_keys($duel['joueurs'], '');
    foreach ($duel['rondes'] as $r) {
        $groupes = [];
        foreach ($parcours as $c) {
            $groupes[$c] = ($groupes[$c] ?? 0) + 1;
        }
        ksort($groupes, SORT_STRING);
        $tours[] = [
            'tour' => (int) $r['tour'], 'juge' => !empty($r['juge']),
            'branches' => array_map(fn ($c, $n) => ['parcours' => $c, 'eleves' => $n,
                'victoires' => substr_count($c, 'G')], array_keys($groupes), $groupes),
        ];
        if (!empty($r['juge'])) {
            foreach ($r['resultats'] as $id => $x) {
                if (isset($parcours[$id])) {
                    $parcours[$id] .= ((float) $x['res'] >= 1) ? 'G' : 'P';
                }
            }
        }
    }
    return $tours;
}

/**
 * LANCER UN DUEL : les présents, le premier tour, et c'est parti.
 *
 * LES JOUEURS SONT CEUX QUI SONT LÀ — vus dans les deux dernières minutes, et
 * non mis de côté. Un élève absent apparié perdrait cinq fois par forfait, et
 * son adversaire gagnerait sans jouer : le tournoi ne compterait plus que les
 * présents de l'autre moitié.
 */
function lancerUnDuel(array $classe, string $exo, int $secondes, int $tours, string $mode,
                      int $malus, array $params, string $forme = 'suisse'): array
{
    $joueurs = [];
    foreach (elevesDeLaClasse((string) $classe['id']) as $e) {
        $vu = instantDe($e['last_seen_at'] ?? null);
        if (empty($e['blocked']) && $vu !== null && $vu >= time() - DUEL_PRESENCE) {
            $joueurs[] = (string) $e['id'];
        }
    }
    if (count($joueurs) < 2) {
        return ['ok' => false, 'dit' => 'Il faut au moins deux élèves connectés pour un duel.'];
    }
    $duel = [
        'id' => bin2hex(random_bytes(5)), 'exo' => $exo, 'mode' => $mode, 'params' => $params,
        'secondes' => $secondes, 'malus' => $malus,
        'tours' => toursDuDuel($tours, count($joueurs)),
        'joueurs' => $joueurs, 'rondes' => [], 'fini' => null,
        'forme' => $forme === 'arbre' ? 'arbre' : 'suisse',
    ];
    if ($duel['forme'] === 'arbre') {
        $duel['niveau'] = niveauxDAvant((string) $classe['id'], $joueurs);
    }
    // ON EFFACE L'ANCIEN DUEL D'ABORD : `poserLeTour` n'écrit que si
    // `duel_tour` est vide, ce qui ferme la porte à un double clic.
    db()->prepare('UPDATE classes SET duel_json = NULL, duel_tour = NULL WHERE id = ?')
        ->execute([$classe['id']]);
    if (!poserLeTour($classe, $duel, 1, null)) {
        return ['ok' => false, 'dit' => 'Un duel vient d\'être lancé.'];
    }
    return ['ok' => true, 'duel' => ['tours' => $duel['tours'], 'joueurs' => count($joueurs)],
            'dit' => 'Duel lancé : ' . count($joueurs) . ' élèves, ' . $duel['tours']
                   . ' tours de ' . $secondes . ' secondes. Départ dans ' . DUEL_ANNONCE . ' secondes.'];
}

/**
 * LE TOUR EST-IL FINI ? Alors on le juge, et l'on pose le suivant — ou l'on
 * clôt le tournoi. Appelé par chaque battement ; une seule passe écrit.
 */
function avancerLeDuel(string $classeId): void
{
    $classe = lireUne('SELECT id, duel_json, duel_tour, defi_fin FROM classes WHERE id = ?', [$classeId]);
    if (!$classe || $classe['duel_tour'] === null) {
        return;
    }
    $duel = duelDe($classe);
    if (!$duel || $duel['fini']) {
        return;
    }
    $k = (int) $classe['duel_tour'];
    $i = count($duel['rondes']) - 1;
    $ronde = $duel['rondes'][$i];
    if ((int) $ronde['tour'] !== $k || time() < (int) $ronde['fin'] + DUEL_GRACE) {
        return;
    }
    $duel['rondes'][$i]['resultats'] = jugerLeTour($duel, $ronde, $classeId);
    $duel['rondes'][$i]['juge'] = true;
    if ($k < (int) $duel['tours']) {
        poserLeTour($classe, $duel, $k + 1, $k);
        return;
    }
    // LE TOURNOI EST FINI. `duel_tour` passe au-delà du dernier tour : c'est
    // ce qui empêche une seconde passe de le clore une seconde fois.
    $duel['fini'] = time();
    ecrireMalgreLaRuee('UPDATE classes SET duel_json = ?, duel_tour = ? WHERE id = ? AND duel_tour = ?',
        [json_encode($duel), $k + 1, $classeId, $k]);
}

/** Les prénoms des joueurs, déchiffrés une fois. */
function prenomsDuDuel(string $classeId): array
{
    $p = [];
    foreach (elevesDeLaClasse($classeId) as $e) {
        $p[(string) $e['id']] = (string) $e['first_name'];
    }
    return $p;
}

/**
 * CE QUE L'ÉLÈVE EN VOIT.
 *
 * Son tour, son adversaire NOMMÉ (Rémy : « on peut donner le nom de
 * l'adversaire »), le résultat de son dernier match, son bilan — et, à la fin,
 * le PODIUM ET SA PLACE : la règle que Rémy a choisie pour le défi, « afficher
 * les trente prénoms classés devant toute la classe désignerait le dernier ».
 */
function duelPourLEleve(array $classe, string $eleveId): ?array
{
    $duel = duelDe($classe);
    if (!$duel || ($duel['fini'] && time() > $duel['fini'] + DUEL_AFFICHAGE)) {
        return null;
    }
    if (!in_array($eleveId, $duel['joueurs'], true)) {
        return ['spectateur' => true, 'id' => (string) $duel['id'], 'tours' => (int) $duel['tours'],
                'tour' => count($duel['rondes'])];
    }
    $noms = prenomsDuDuel((string) $classe['id']);
    $bilan = bilanDuDuel($duel);
    $moi = $bilan[$eleveId];
    $courante = end($duel['rondes']);
    $adversaire = null;
    $exempt = false;
    foreach ($courante['paires'] as [$a, $c]) {
        if ($a === $eleveId || $c === $eleveId) {
            $autre = $a === $eleveId ? $c : $a;
            $exempt = $autre === null;
            $adversaire = $autre === null ? null : ($noms[$autre] ?? '?');
        }
    }
    $dernier = null;
    foreach (array_reverse($duel['rondes']) as $r) {
        if (!empty($r['juge']) && isset($r['resultats'][$eleveId])) {
            $x = $r['resultats'][$eleveId];
            $dernier = [
                'tour' => (int) $r['tour'],
                'res' => $x['res'] >= 1 ? 'gagne' : ($x['res'] <= 0 ? 'perdu' : 'nul'),
                'exempt' => $x['contre'] === null,
                'adversaire' => $x['contre'] === null ? null : ($noms[$x['contre']] ?? '?'),
                'moi' => $x['pts'], 'lui' => $x['lui'],
            ];
            break;
        }
    }
    $out = [
        // L'IDENTITÉ DU TOURNOI : l'ardoise s'en sert pour ne pas rouvrir la
        // carte de fin qu'on vient de fermer.
        'id' => (string) $duel['id'],
        'tours' => (int) $duel['tours'],
        'tour' => (int) $courante['tour'],
        'tourJuge' => !empty($courante['juge']),
        'adversaire' => $adversaire,
        'exempt' => $exempt,
        'victoires' => $moi['v'],
        'joues' => count(array_filter($duel['rondes'], fn ($r) => !empty($r['juge']))),
        'dernier' => $dernier,
        'fini' => (bool) $duel['fini'],
        'forme' => (string) ($duel['forme'] ?? 'suisse'),
        // SON CHEMIN, tour par tour : ce que l'ardoise dessine sous « Ton
        // chemin ». Les scores de ses propres duels seulement.
        'chemin' => array_values(array_filter(array_map(function ($r) use ($eleveId, $noms) {
            $x = $r['resultats'][$eleveId] ?? null;
            if (empty($r['juge']) || $x === null) {
                return null;
            }
            return ['tour' => (int) $r['tour'], 'gagne' => (float) $x['res'] >= 1,
                    'exempt' => $x['contre'] === null,
                    'adversaire' => $x['contre'] === null ? null : ($noms[$x['contre']] ?? '?'),
                    'moi' => $x['pts'], 'lui' => $x['lui']];
        }, $duel['rondes']))),
    ];
    if ($duel['fini']) {
        $ordre = classementDuDuel($duel, $bilan);
        $out['podium'] = array_map(fn ($id) => ['prenom' => $noms[$id] ?? '?', 'victoires' => $bilan[$id]['v']],
            array_slice($ordre, 0, 3));
        $out['rang'] = array_search($eleveId, $ordre, true) + 1;
        $out['joueurs'] = count($ordre);
    }
    return $out;
}

/** CE QUE LE PROFESSEUR EN VOIT : chaque match de chaque tour, et le classement ENTIER. */
function duelPourLeProf(array $classe): ?array
{
    $duel = duelDe($classe);
    if (!$duel) {
        return null;
    }
    $noms = prenomsDuDuel((string) $classe['id']);
    $bilan = bilanDuDuel($duel);
    $rondes = array_map(function ($r) use ($noms) {
        return [
            'tour' => (int) $r['tour'], 'juge' => !empty($r['juge']),
            'debut' => (int) $r['debut'], 'fin' => (int) $r['fin'],
            'matchs' => array_map(function ($p) use ($r, $noms) {
                [$a, $c] = $p;
                $x = $r['resultats'][$a] ?? null;
                return [
                    'a' => $noms[$a] ?? '?', 'b' => $c === null ? null : ($noms[$c] ?? '?'),
                    'pa' => $x['pts'] ?? null, 'pb' => $x['lui'] ?? null,
                    'res' => $x === null ? null : (float) $x['res'],
                ];
            }, $r['paires']),
        ];
    }, $duel['rondes']);
    $ordre = classementDuDuel($duel, $bilan);
    return [
        'exo' => $duel['exo'], 'tours' => (int) $duel['tours'], 'fini' => (bool) $duel['fini'],
        'forme' => (string) ($duel['forme'] ?? 'suisse'),
        'branches' => ($duel['forme'] ?? 'suisse') === 'arbre' ? branchesDeLArbre($duel) : null,
        'rondes' => $rondes,
        'classement' => array_map(fn ($id, $i) => [
            'rang' => $i + 1, 'prenom' => $noms[$id] ?? '?',
            'victoires' => $bilan[$id]['v'], 'buchholz' => $bilan[$id]['buch'],
            'points' => $bilan[$id]['pts'],
        ], $ordre, array_keys($ordre)),
    ];
}
