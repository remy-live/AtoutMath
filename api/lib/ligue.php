<?php
/**
 * LA LIGUE DE LA CLASSE, CÔTÉ SERVEUR — premier lot.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * RÉMY : « je sens que les élèves adorent s'affronter, je pense qu'il faut
 * creuser là bas car il y a une vraie motivation à apprendre », « que pourrait
 * on mettre en place pour "forcer" à apprendre », « Si un élève se plante, on
 * lui explique comment se corriger », « il faut vraiment axer la motivation
 * sur l'apprentissage ». Les maquettes validées : tools/tmp/ligue/maquettes.html.
 *
 * ── CE QUE LE SERVEUR TIENT, ET POURQUOI LUI ─────────────────────────────
 *
 *   · LA COTE de chacun (Elo, K = 24, départ 1000), mise à jour quand les DEUX
 *     joueurs ont rendu leur duel ;
 *   · LA SÉRIE d'un duel : cinq « specs » {ex, graine, n} — la même pour les
 *     deux. Le serveur ne fabrique aucune question : il ne connaît pas les
 *     maths, il tire une notion et une graine, et chaque tablette fabrique la
 *     question exactement comme le défi le fait ;
 *   · LE VERROU DE LA REVANCHE et la série de l'entraînement. Un verrou qui
 *     s'efface en rechargeant la page n'en est pas un ;
 *   · LE RAPPEL : chaque question ratée est rangée avec une échéance, et
 *     revient dans un duel suivant.
 *
 * ── CE QU'IL NE PEUT PAS SAVOIR, ET CE QU'IL BORNE ───────────────────────
 *
 * Il ne sait pas si la réponse était juste — l'ardoise l'annonce, comme pour
 * le défi (`enregistrerScoreDefi`) et le plateau. Il borne donc ce qui peut
 * l'être : cinq réponses au plus, un temps qui ne peut pas descendre sous ce
 * qu'il faut pour lire cinq questions, un seul envoi par joueur, une réponse
 * d'entraînement par question et pas plus vite qu'un élève ne lit.
 *
 * ── LE MIROIR ─────────────────────────────────────────────────────────────
 *
 * `js/core/ligue.js` redit les mêmes règles (Elo, divisions, vainqueur,
 * adversaires, série, revanche) pour que l'écran les MONTRE. C'est ici qu'elles
 * DÉCIDENT. `tests/ligue.test.mjs` fait calculer l'Elo aux deux fichiers et les
 * compare : qui touche à l'un touche à l'autre.
 */

const LIGUE_COTE_DEPART = 1000;
const LIGUE_K = 24;
const LIGUE_SEUIL_ARGENT = 1100;
const LIGUE_SEUIL_OR = 1200;
const LIGUE_QUESTIONS = 5;
const LIGUE_ADVERSAIRES = 3;
const LIGUE_DE_SUITE = 3;
const LIGUE_BONUS_ENTRAINEMENT = 6;
const LIGUE_RAPPEL_S = 2 * 86400;
const LIGUE_DUREE_S = 48 * 3600;
const LIGUE_PLACES_RAPPEL = [1, 3];
/**
 * LE PLUS PETIT TEMPS CROYABLE POUR UNE QUESTION : six dixièmes de seconde
 * pour lire « 8 × 7 », trouver 56 parmi quatre et toucher. En dessous, ce
 * n'est plus un élève qui répond, c'est une console qui envoie. Le temps
 * annoncé est RELEVÉ à ce plancher, pas refusé : c'est la même philosophie que
 * le défi, qui borne au lieu de punir — un élève honnête très rapide ne doit
 * pas voir son duel rejeté.
 */
const LIGUE_MS_MIN_PAR_QUESTION = 600;
/** Au plus trois duels lancés et pas encore joués par l'adversaire. */
const LIGUE_DUELS_OUVERTS = 3;
/** Entre deux réponses d'entraînement : le temps de lire une question. */
const LIGUE_ENTRAINEMENT_MS = 1200;

// ── LES RÈGLES PURES (miroir de js/core/ligue.js) ───────────────────────────

/** `floor(x + 0,5)` et non `round()` : voir `arrondi` dans js/core/ligue.js. */
function ligueArrondi(float $x): int
{
    return (int) floor($x + 0.5);
}

/** Ce que gagne A (B prend l'opposé exact). */
function ligueDeltaElo(float $ca, float $cb, float $sa): int
{
    $attendu = 1 / (1 + pow(10, ($cb - $ca) / 400));
    return ligueArrondi(LIGUE_K * ($sa - $attendu));
}

function ligueDivision(int $cote): string
{
    if ($cote >= LIGUE_SEUIL_OR) return 'or';
    if ($cote >= LIGUE_SEUIL_ARGENT) return 'argent';
    return 'bronze';
}

/** 'a', 'b' ou 'nul' : bonnes réponses, puis le temps le plus court. */
function ligueVainqueur(int $ba, int $ma, int $bb, int $mb): string
{
    if ($ba !== $bb) return $ba > $bb ? 'a' : 'b';
    if ($ma !== $mb) return $ma < $mb ? 'a' : 'b';
    return 'nul';
}

/** FNV-1a sur 32 bits, octet par octet : le même nombre que `brassage` en JS. */
function ligueBrassage(string $t): int
{
    $h = 0x811c9dc5;
    $n = strlen($t);
    for ($i = 0; $i < $n; $i++) {
        $h = (($h ^ ord($t[$i])) * 0x01000193) & 0xffffffff;
    }
    return $h;
}

/** Le jour du serveur, « AAAA-MM-JJ » : la graine du tirage du jour. */
function ligueJour(): string
{
    return date('Y-m-d');
}

/**
 * Les n camarades de cote la plus proche ; à écart égal, un TIRAGE PROPRE À
 * CET ÉLÈVE ET À CE JOUR (voir `adversairesALaMesure` côté écran, qui dit
 * pourquoi : au premier cours, les vingt-cinq voyaient les mêmes trois).
 *
 * @param array $autres [['id' => …, 'cote' => …], …]
 */
function ligueALaMesure(string $moiId, int $maCote, array $autres, int $n = LIGUE_ADVERSAIRES,
                        ?string $jour = null): array
{
    $jour = $jour ?? ligueJour();
    $l = [];
    foreach ($autres as $x) {
        if (($x['id'] ?? '') === '' || $x['id'] === $moiId) continue;
        $x['ecart'] = abs((int) $x['cote'] - $maCote);
        $x['tirage'] = ligueBrassage($moiId . '|' . $x['id'] . '|' . $jour);
        $l[] = $x;
    }
    usort($l, fn ($x, $y) => [$x['ecart'], $x['tirage'], $x['id']] <=> [$y['ecart'], $y['tirage'], $y['id']]);
    return array_map(function ($x) { unset($x['tirage']); return $x; }, array_slice($l, 0, $n));
}

function ligueCleDePaire(string $x, string $y): string
{
    // `strcmp` et non `<` : PHP compare en NOMBRES deux chaînes qui en ont
    // l'air, JavaScript jamais.
    return strcmp($x, $y) < 0 ? "$x|$y" : "$y|$x";
}

/**
 * LES PAIRES D'UNE MANCHE — miroir exact de `apparierLaManche` (js/core/ligue.js),
 * qui explique la règle : par cote, égalités au tirage du jour, sans remettre
 * ensemble ceux de la manche d'avant quand on peut l'éviter, et le dernier seul
 * quand le nombre est impair.
 *
 * @param array $joueurs [['id' => …, 'cote' => …], …]
 * @param array $evite   [[x, y], …] les paires de la manche précédente
 * @return array ['paires' => [[a, b], …], 'seul' => id|null]
 */
function ligueApparier(array $joueurs, string $jour, array $evite = [], ?string $dejaSeul = null): array
{
    $interdites = [];
    foreach ($evite as $p) $interdites[ligueCleDePaire((string) $p[0], (string) $p[1])] = true;
    $interdite = fn (string $x, string $y) => isset($interdites[ligueCleDePaire($x, $y)]);
    $l = [];
    foreach ($joueurs as $x) {
        if (($x['id'] ?? '') === '') continue;
        $l[] = ['id' => (string) $x['id'], 'cote' => (int) ($x['cote'] ?? LIGUE_COTE_DEPART),
                'tirage' => ligueBrassage($x['id'] . '|' . $jour)];
    }
    usort($l, fn ($x, $y) => [$y['cote'], $x['tirage'], $x['id']] <=> [$x['cote'], $y['tirage'], $y['id']]);
    $seul = null;
    if (count($l) % 2) {
        $k = count($l) - 1;
        if ($dejaSeul !== null && $l[$k]['id'] === $dejaSeul && count($l) > 1) $k--;
        $seul = $l[$k]['id'];
        array_splice($l, $k, 1);
    }
    $libres = array_column($l, 'id');
    $paires = [];
    while (count($libres) >= 2) {
        $a = array_shift($libres);
        $j = 0;
        foreach ($libres as $i => $b) {
            if (!$interdite($a, $b)) { $j = $i; break; }
        }
        $b = $libres[$j];
        array_splice($libres, $j, 1);
        $paires[] = [$a, $b];
    }
    $n = count($paires);
    for ($i = 0; $i < $n; $i++) {
        if (!$interdite($paires[$i][0], $paires[$i][1])) continue;
        for ($k = 0; $k < $n; $k++) {
            if ($k === $i) continue;
            [$a, $b] = $paires[$i];
            [$c, $d] = $paires[$k];
            if (!$interdite($a, $c) && !$interdite($b, $d)) { $paires[$i] = [$a, $c]; $paires[$k] = [$b, $d]; break; }
            if (!$interdite($a, $d) && !$interdite($b, $c)) { $paires[$i] = [$a, $d]; $paires[$k] = [$b, $c]; break; }
        }
    }
    return ['paires' => $paires, 'seul' => $seul];
}

/** La série : cinq specs, et les rappels glissés à la 2ᵉ puis à la 4ᵉ place. */
function ligueComposerSerie(string $notion, string $graine, array $rappels): array
{
    $serie = [];
    for ($n = 0; $n < LIGUE_QUESTIONS; $n++) $serie[] = ['ex' => $notion, 'graine' => $graine, 'n' => $n];
    $i = 0;
    foreach ($rappels as $r) {
        if (!$r || $i >= count(LIGUE_PLACES_RAPPEL)) continue;
        $serie[LIGUE_PLACES_RAPPEL[$i++]] = ['ex' => (string) $r['ex'], 'graine' => (string) $r['graine'],
            'n' => (int) $r['n'], 'pour' => (string) $r['student_id'], 'rappel' => (string) $r['id']];
    }
    return $serie;
}

/** Trois de suite, une erreur remet à zéro (miroir de `serieDeRevanche`). */
function ligueSerieDeRevanche(int $serie, bool $juste): array
{
    $s = $juste ? $serie + 1 : 0;
    return ['serie' => $s, 'ouverte' => $s >= LIGUE_DE_SUITE];
}

// ── LA BASE ─────────────────────────────────────────────────────────────────

function ligueReglages(string $classId): array
{
    $l = lireUne('SELECT active, notions FROM ligue_classes WHERE id = ?', [$classId]);
    $notions = $l ? json_decode((string) ($l['notions'] ?? '[]'), true) : [];
    return ['active' => (bool) ($l['active'] ?? false), 'notions' => is_array($notions) ? array_values($notions) : []];
}

/**
 * ACTIVER, CHOISIR SES NOTIONS. Le serveur ne connaît pas le catalogue : il
 * garde des identifiants qui ont la forme d'un identifiant, et l'écran du
 * professeur ne propose que ceux que le défi accepte en QCM. Un exercice
 * disparu du catalogue serait simplement sauté par les tablettes.
 */
function ligueEcrireReglages(string $classId, array $body): array
{
    $avant = ligueReglages($classId);
    $active = array_key_exists('active', $body) ? (bool) $body['active'] : $avant['active'];
    $notions = $avant['notions'];
    if (is_array($body['notions'] ?? null)) {
        $notions = [];
        foreach ($body['notions'] as $id) {
            $id = (string) $id;
            if (preg_match('/^[a-z0-9][a-z0-9_-]{0,60}$/i', $id) && !in_array($id, $notions, true)) $notions[] = $id;
            if (count($notions) >= 60) break;
        }
    }
    $json = json_encode($notions);
    $maj = db()->prepare('UPDATE ligue_classes SET active = ?, notions = ? WHERE id = ?');
    $maj->execute([$active ? 1 : 0, $json, $classId]);
    if (!$maj->rowCount()) {
        db()->prepare(sqlInsereSansDoublon() . ' INTO ligue_classes (id, active, notions) VALUES (?, ?, ?)')
            ->execute([$classId, $active ? 1 : 0, $json]);
    }
    return ['active' => $active, 'notions' => $notions];
}

/** Les élèves de la classe, avec leur prénom et leur cote (1000 s'ils n'ont jamais joué). */
function ligueJoueursDeLaClasse(string $classId): array
{
    $q = db()->prepare(
        'SELECT s.id, s.first_name, j.cote, j.duels FROM students s
           LEFT JOIN ligue_joueurs j ON j.id = s.id AND j.class_id = s.class_id
          WHERE s.class_id = ? AND s.est_test = 0'
    );
    $q->execute([$classId]);
    $out = [];
    foreach ($q->fetchAll() as $l) {
        $out[$l['id']] = ['id' => $l['id'], 'prenom' => (string) dechiffrer($l['first_name']),
            'cote' => $l['cote'] === null ? LIGUE_COTE_DEPART : (int) $l['cote'],
            'duels' => (int) ($l['duels'] ?? 0)];
    }
    return $out;
}

/** La cote d'un élève, en créant sa ligne s'il n'en a pas. */
function ligueCote(string $eleveId, string $classId): int
{
    db()->prepare(sqlInsereSansDoublon() . ' INTO ligue_joueurs (id, class_id, cote) VALUES (?, ?, ?)')
        ->execute([$eleveId, $classId, LIGUE_COTE_DEPART]);
    $l = lireUne('SELECT cote, class_id FROM ligue_joueurs WHERE id = ?', [$eleveId]);
    // UN ÉLÈVE QUI A CHANGÉ DE CLASSE repart de la cote de départ dans la
    // nouvelle : sa cote d'avant se mesurait contre d'autres camarades.
    if ($l && $l['class_id'] !== $classId) {
        db()->prepare('UPDATE ligue_joueurs SET class_id = ?, cote = ?, duels = 0 WHERE id = ?')
            ->execute([$classId, LIGUE_COTE_DEPART, $eleveId]);
        return LIGUE_COTE_DEPART;
    }
    return (int) ($l['cote'] ?? LIGUE_COTE_DEPART);
}

/**
 * LES DUELS DE PLUS DE 48 H S'ÉTEIGNENT, sans toucher aux cotes : on ne perd
 * pas de points parce qu'un camarade était absent deux jours. Les questions
 * de rappel qu'on y avait glissées retournent dans la file.
 */
function ligueExpirer(string $classId): void
{
    $now = time();
    $q = db()->prepare("SELECT id FROM ligue_duels WHERE class_id = ? AND statut = 'ouvert' AND expire < ?");
    $q->execute([$classId, $now]);
    $ids = array_column($q->fetchAll(), 'id');
    foreach ($ids as $id) {
        db()->prepare("UPDATE ligue_duels SET statut = 'expire' WHERE id = ? AND statut = 'ouvert'")->execute([$id]);
        db()->prepare('UPDATE ligue_rappels SET place_dans = NULL WHERE place_dans = ?')->execute([$id]);
    }
}

function ligueDuel(string $id): ?array
{
    $l = lireUne('SELECT * FROM ligue_duels WHERE id = ?', [$id]);
    return $l ?: null;
}

/** La revanche à mériter ou ouverte, de $perdant contre $gagnant, encore inutilisée. */
function ligueRevancheEnCours(string $perdant, string $gagnant): ?array
{
    $l = lireUne('SELECT * FROM ligue_revanches WHERE perdant_id = ? AND gagnant_id = ? AND utilisee_le IS NULL
                   ORDER BY created_at DESC, id DESC LIMIT 1', [$perdant, $gagnant]);
    return $l ?: null;
}

/**
 * Le duel encore ouvert entre ces deux-là, dans un sens ou dans l'autre. UN
 * DUEL CONTRE UN FANTÔME N'EN EST PAS UN : le camarade dont on rejoue les
 * réponses n'y joue pas, et « Défier » ne doit pas le lui rendre.
 */
function ligueDuelOuvertEntre(string $x, string $y): ?array
{
    $l = lireUne("SELECT * FROM ligue_duels WHERE statut = 'ouvert' AND fantome_de IS NULL
                    AND ((a_id = ? AND b_id = ?) OR (a_id = ? AND b_id = ?)) LIMIT 1", [$x, $y, $y, $x]);
    return $l ?: null;
}

/**
 * CRÉER UN DUEL — le serveur tire la notion et la graine, et glisse jusqu'à
 * une question de rappel échue de CHACUN des deux joueurs.
 */
function ligueCreerDuel(array $classe, string $aId, string $bId, ?string $revancheDe = null,
                        ?string $mancheId = null, ?int $expire = null): array
{
    $reglages = ligueReglages($classe['id']);
    if (!$reglages['notions']) fail(400, 'sans_notion', 'Ton professeur n\'a pas encore choisi les notions de la ligue.');
    $notion = $reglages['notions'][random_int(0, count($reglages['notions']) - 1)];
    $graine = bin2hex(random_bytes(6));
    $id = uuidv4();
    $now = time();
    $rappels = [];
    foreach ([$aId, $bId] as $qui) {
        $r = lireUne('SELECT * FROM ligue_rappels WHERE student_id = ? AND class_id = ? AND solde_le IS NULL
                        AND place_dans IS NULL AND echeance <= ? ORDER BY echeance, id LIMIT 1',
            [$qui, $classe['id'], $now]);
        if ($r) $rappels[] = $r;
    }
    $serie = ligueComposerSerie($notion, $graine, $rappels);
    db()->prepare('INSERT INTO ligue_duels (id, class_id, a_id, b_id, notion, serie, cree, expire, statut, revanche_de, manche_id)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        ->execute([$id, $classe['id'], $aId, $bId, $notion, json_encode($serie), $now, $expire ?? $now + LIGUE_DUREE_S,
                   'ouvert', $revancheDe, $mancheId]);
    foreach ($rappels as $r) {
        db()->prepare('UPDATE ligue_rappels SET place_dans = ? WHERE id = ?')->execute([$id, $r['id']]);
    }
    ligueCote($aId, $classe['id']);
    ligueCote($bId, $classe['id']);
    return ligueDuel($id);
}

/**
 * LE RÉSULTAT D'UN JOUEUR, BORNÉ.
 *
 * Le nombre de bonnes réponses est RECOMPTÉ sur la liste des réponses : une
 * ardoise qui dirait « 5 » avec trois croix dans sa liste ne serait pas
 * crue. Le temps est relevé au plancher de six dixièmes par question.
 */
function ligueBornerResultat(array $body): array
{
    $reponses = [];
    $brut = is_array($body['reponses'] ?? null) ? array_values($body['reponses']) : [];
    for ($i = 0; $i < LIGUE_QUESTIONS; $i++) {
        $r = is_array($brut[$i] ?? null) ? $brut[$i] : [];
        $d = $r['donnee'] ?? null;
        $reponses[] = ['juste' => !empty($r['juste']),
                       'donnee' => is_int($d) || (is_numeric($d) && (int) $d == $d) ? max(-1, min(11, (int) $d)) : -1];
    }
    $bonnes = count(array_filter($reponses, fn ($r) => $r['juste']));
    $bonnes = min($bonnes, LIGUE_QUESTIONS, max(0, (int) ($body['bonnes'] ?? $bonnes)));
    $ms = (int) ($body['ms'] ?? 0);
    $ms = max(LIGUE_QUESTIONS * LIGUE_MS_MIN_PAR_QUESTION, min(30 * 60 * 1000, $ms));
    return ['bonnes' => $bonnes, 'ms' => $ms, 'reponses' => $reponses];
}

/**
 * LE RAPPEL, AU MOMENT OÙ LE JOUEUR REND SON DUEL — pas quand l'autre a joué :
 * ses erreurs sont les siennes, et elles doivent revenir même si l'adversaire
 * ne joue jamais.
 *
 *   · une question de SON rappel, réussie : soldée ;
 *   · une question de son rappel, ratée : elle revient dans deux jours ;
 *   · toute autre question ratée : rangée, pour dans deux jours.
 */
function ligueRanger(array $duel, string $eleveId, array $reponses): void
{
    $serie = json_decode((string) $duel['serie'], true) ?: [];
    $now = time();
    foreach ($serie as $i => $spec) {
        $juste = !empty($reponses[$i]['juste']);
        if (($spec['pour'] ?? '') === $eleveId && !empty($spec['rappel'])) {
            if ($juste) {
                db()->prepare('UPDATE ligue_rappels SET solde_le = ?, place_dans = NULL WHERE id = ? AND student_id = ?')
                    ->execute([$now, $spec['rappel'], $eleveId]);
            } else {
                db()->prepare('UPDATE ligue_rappels SET echeance = ?, place_dans = NULL WHERE id = ? AND student_id = ?')
                    ->execute([$now + LIGUE_RAPPEL_S, $spec['rappel'], $eleveId]);
            }
            continue;
        }
        if ($juste) continue;
        db()->prepare('INSERT INTO ligue_rappels (id, class_id, student_id, ex, graine, n, echeance, duel_id)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
            ->execute([uuidv4(), $duel['class_id'], $eleveId, (string) $spec['ex'], (string) $spec['graine'],
                       (int) $spec['n'], $now + LIGUE_RAPPEL_S, $duel['id']]);
    }
    // ET CE QUI ÉTAIT PLACÉ DANS CE DUEL POUR LUI, sans y être (cas d'une série
    // abîmée), retourne dans la file plutôt que d'y rester bloqué.
    db()->prepare('UPDATE ligue_rappels SET place_dans = NULL WHERE place_dans = ? AND student_id = ? AND solde_le IS NULL')
        ->execute([$duel['id'], $eleveId]);
}

/**
 * LES DEUX ONT JOUÉ : on juge, on bouge les cotes, et le perdant reçoit sa
 * revanche à mériter. L'écriture est CONDITIONNELLE (`statut = 'ouvert'`) : les
 * deux envois peuvent arriver dans la même seconde, et un duel ne se juge
 * qu'une fois.
 */
function ligueFinaliser(string $duelId): void
{
    $d = ligueDuel($duelId);
    if (!$d || $d['statut'] !== 'ouvert' || $d['a_joue'] === null || $d['b_joue'] === null) return;
    $qui = ligueVainqueur((int) $d['a_bonnes'], (int) $d['a_ms'], (int) $d['b_bonnes'], (int) $d['b_ms']);
    $ca = ligueCote($d['a_id'], $d['class_id']);
    $cb = ligueCote($d['b_id'], $d['class_id']);
    $sa = $qui === 'a' ? 1.0 : ($qui === 'b' ? 0.0 : 0.5);
    $delta = ligueDeltaElo($ca, $cb, $sa);
    $gagnant = $qui === 'a' ? $d['a_id'] : ($qui === 'b' ? $d['b_id'] : null);
    // CONTRE UN FANTÔME, LE DUEL NE COMPTE QUE POUR CELUI QUI L'A JOUÉ : le
    // camarade dont on a repris les réponses n'a rien joué de plus, sa cote ne
    // bouge pas, et il ne doit pas de revanche à un duel qu'il n'a pas vu.
    $fantome = !empty($d['fantome_de']);
    $deltaB = $fantome ? 0 : -$delta;
    $s = db()->prepare("UPDATE ligue_duels SET statut = 'fini', vainqueur = ?, delta_a = ?, delta_b = ?, fini = ?
                         WHERE id = ? AND statut = 'ouvert'");
    $s->execute([$gagnant, $delta, $deltaB, time(), $duelId]);
    if ($s->rowCount() !== 1) return;
    db()->prepare('UPDATE ligue_joueurs SET cote = cote + ?, duels = duels + 1 WHERE id = ?')->execute([$delta, $d['a_id']]);
    if (!$fantome) {
        db()->prepare('UPDATE ligue_joueurs SET cote = cote + ?, duels = duels + 1 WHERE id = ?')->execute([$deltaB, $d['b_id']]);
    }
    if ($gagnant === null) return;
    if ($fantome && $gagnant === $d['a_id']) return;

    // LA REVANCHE SE MÉRITE, SUR LA NOTION DE SA PREMIÈRE QUESTION RATÉE. Celui
    // qui a perdu au temps sans erreur s'entraîne sur la notion du duel.
    $perdant = $qui === 'a' ? 'b' : 'a';
    $serie = json_decode((string) $d['serie'], true) ?: [];
    $reps = json_decode((string) $d[$perdant . '_reponses'], true) ?: [];
    $notion = (string) $d['notion'];
    foreach ($serie as $i => $spec) {
        if (empty($reps[$i]['juste'])) { $notion = (string) $spec['ex']; break; }
    }
    // UNE SEULE REVANCHE EN ATTENTE contre le même camarade : la nouvelle
    // remplace l'ancienne, qui portait sur un duel plus vieux.
    db()->prepare('UPDATE ligue_revanches SET utilisee_le = ? WHERE perdant_id = ? AND gagnant_id = ? AND utilisee_le IS NULL')
        ->execute([time(), $d[$perdant . '_id'], $gagnant]);
    db()->prepare('INSERT INTO ligue_revanches (id, class_id, duel_id, perdant_id, gagnant_id, notion)
                   VALUES (?, ?, ?, ?, ?, ?)')
        ->execute([uuidv4(), $d['class_id'], $duelId, $d[$perdant . '_id'], $gagnant, $notion]);
}

/** La question d'entraînement numéro `question` d'une revanche : une graine neuve. */
function ligueSpecEntrainement(array $rev): array
{
    return ['ex' => (string) $rev['notion'], 'graine' => 'rv' . substr(str_replace('-', '', (string) $rev['id']), 0, 10),
            'n' => (int) $rev['question']];
}

function ligueRevancheVue(array $rev, array $joueurs): array
{
    return ['id' => $rev['id'], 'duelId' => $rev['duel_id'], 'notion' => $rev['notion'],
            'adversaire' => ['id' => $rev['gagnant_id'], 'prenom' => $joueurs[$rev['gagnant_id']]['prenom'] ?? '?'],
            'serie' => (int) $rev['serie'], 'ouverte' => $rev['ouverte_le'] !== null,
            'question' => ligueSpecEntrainement($rev)];
}

/** Un duel tel que CET élève a le droit de le voir. */
function ligueDuelVue(array $d, string $moiId, array $joueurs): array
{
    $moi = $d['a_id'] === $moiId ? 'a' : 'b';
    $lui = $moi === 'a' ? 'b' : 'a';
    $resultat = function (string $c) use ($d) {
        if ($d[$c . '_joue'] === null) return null;
        return ['bonnes' => (int) $d[$c . '_bonnes'], 'ms' => (int) $d[$c . '_ms'],
                'reponses' => json_decode((string) $d[$c . '_reponses'], true) ?: []];
    };
    $sien = $resultat($lui);
    // LE FANTÔME : ce que l'adversaire a fait, question par question — juste
    // ou faux, jamais CE QU'IL A RÉPONDU, qui donnerait la réponse à la
    // question qu'on n'a pas encore jouée.
    if ($sien) $sien['reponses'] = array_map(fn ($r) => ['juste' => !empty($r['juste'])], $sien['reponses']);
    $rev = null;
    if ($d['statut'] === 'fini' && $d['vainqueur'] !== null && $d['vainqueur'] !== $moiId) {
        $l = lireUne('SELECT * FROM ligue_revanches WHERE duel_id = ? AND perdant_id = ?', [$d['id'], $moiId]);
        if ($l && $l['utilisee_le'] === null) $rev = ligueRevancheVue($l, $joueurs);
    }
    $adv = $d[$lui . '_id'];
    return [
        'id' => $d['id'], 'notion' => $d['notion'], 'statut' => $d['statut'],
        'serie' => json_decode((string) $d['serie'], true) ?: [],
        'adversaire' => ['id' => $adv, 'prenom' => $joueurs[$adv]['prenom'] ?? '?',
                         'cote' => $joueurs[$adv]['cote'] ?? LIGUE_COTE_DEPART],
        'moi' => $resultat($moi), 'lui' => $sien,
        'gagne' => $d['statut'] !== 'fini' ? null
            : ($d['vainqueur'] === null ? 'nul' : ($d['vainqueur'] === $moiId ? 'moi' : 'lui')),
        'delta' => $d['statut'] === 'fini' ? (int) $d['delta_' . $moi] : null,
        'expire' => (int) $d['expire'], 'revancheDe' => $d['revanche_de'],
        'revanche' => $rev,
        // UN DUEL DE MANCHE, et CONTRE UN FANTÔME : l'écran le dit (« 👻 le
        // fantôme d'Inès ») plutôt que de laisser croire qu'Inès joue.
        'mancheId' => $d['manche_id'] ?? null,
        'fantome' => !empty($d['fantome_de']),
    ];
}

/** « Ma ligue » : tout ce que l'écran de l'élève montre, en une lecture. */
function ligueEtat(array $eleve): array
{
    $classId = (string) $eleve['class_id'];
    $reglages = ligueReglages($classId);
    if (!$reglages['active']) return ['active' => false];
    ligueExpirer($classId);
    $joueurs = ligueJoueursDeLaClasse($classId);
    $moi = $joueurs[$eleve['id']] ?? ['id' => $eleve['id'], 'cote' => LIGUE_COTE_DEPART, 'prenom' => '', 'duels' => 0];
    $division = ligueDivision($moi['cote']);
    $memes = array_values(array_filter($joueurs, fn ($j) => ligueDivision($j['cote']) === $division));
    usort($memes, fn ($x, $y) => [$y['cote'], $x['id']] <=> [$x['cote'], $y['id']]);
    $rang = 1 + (int) array_search($eleve['id'], array_column($memes, 'id'), true);

    $adversaires = array_map(fn ($x) => ['id' => $x['id'], 'prenom' => $x['prenom'], 'cote' => $x['cote'],
        'division' => ligueDivision($x['cote'])], ligueALaMesure($eleve['id'], $moi['cote'], array_values($joueurs)));

    $q = db()->prepare('SELECT * FROM ligue_revanches WHERE perdant_id = ? AND class_id = ? AND utilisee_le IS NULL
                         ORDER BY created_at DESC');
    $q->execute([$eleve['id'], $classId]);
    $revanches = [];
    foreach ($q->fetchAll() as $r) {
        if (isset($joueurs[$r['gagnant_id']])) $revanches[] = ligueRevancheVue($r, $joueurs);
    }

    // LE CAMARADE DONT ON A REPRIS LE FANTÔME ne voit pas ce duel : il ne l'a
    // ni lancé ni joué, et un « en attente » qu'il n'a pas demandé l'égarerait.
    $q = db()->prepare("SELECT * FROM ligue_duels WHERE class_id = ? AND (a_id = ? OR (b_id = ? AND fantome_de IS NULL))
                          AND (statut = 'ouvert' OR (statut = 'fini' AND fini >= ?)) ORDER BY cree DESC LIMIT 30");
    $q->execute([$classId, $eleve['id'], $eleve['id'], time() - 7 * 86400]);
    $ouverts = []; $finis = [];
    foreach ($q->fetchAll() as $d) {
        $v = ligueDuelVue($d, $eleve['id'], $joueurs);
        if ($d['statut'] === 'ouvert') $ouverts[] = $v; elseif (count($finis) < 5) $finis[] = $v;
    }
    $r = lireUne('SELECT COUNT(*) n, SUM(CASE WHEN echeance <= ? THEN 1 ELSE 0 END) echus
                    FROM ligue_rappels WHERE student_id = ? AND class_id = ? AND solde_le IS NULL',
        [time(), $eleve['id'], $classId]);

    return [
        'active' => true, 'notions' => count($reglages['notions']),
        'moi' => ['id' => $eleve['id'], 'prenom' => $moi['prenom'], 'cote' => $moi['cote'], 'division' => $division,
                  'rang' => $rang, 'surCombien' => count($memes), 'duels' => $moi['duels']],
        'adversaires' => $adversaires, 'revanches' => $revanches,
        'duels' => $ouverts, 'recents' => $finis,
        'rappels' => ['attente' => (int) ($r['n'] ?? 0), 'echus' => (int) ($r['echus'] ?? 0)],
        'manche' => ligueMancheDeLEleve($classId, (string) $eleve['id']),
        'maintenant' => time(),
    ];
}

/**
 * CE QUE LE BATTEMENT EMPORTE : la ligue est-elle ouverte, et combien de duels
 * attendent cet élève. Une lecture par battement, sur deux index — c'est ce qui
 * fait paraître l'onglet « ⚔ La Ligue » sans que l'élève ait à le chercher.
 */
function liguePourLeBattement(array $eleve): ?array
{
    try {
        $l = lireUne('SELECT active FROM ligue_classes WHERE id = ?', [(string) $eleve['class_id']]);
        if (!$l || !(int) $l['active']) return null;
        $n = lireUne("SELECT COUNT(*) n FROM ligue_duels WHERE statut = 'ouvert' AND expire >= ?
                        AND ((a_id = ? AND a_joue IS NULL) OR (b_id = ? AND b_joue IS NULL))",
            [time(), $eleve['id'], $eleve['id']]);
        // LA MANCHE EN COURS, quand il y joue : c'est ce qui fait arriver son
        // duel sur son écran sans qu'il recharge — voir ui/ligueMancheUI.js.
        return ['active' => true, 'aJouer' => (int) ($n['n'] ?? 0),
                'manche' => ligueMancheDeLEleve((string) $eleve['class_id'], (string) $eleve['id'])];
    } catch (Throwable $t) {
        // UNE BASE PAS ENCORE MIGRÉE ne doit pas faire tomber le battement :
        // la ligue n'existe simplement pas encore pour elle.
        return null;
    }
}

// ── LA MANCHE : TOUTE LA SALLE D'UN COUP ────────────────────────────────────
//
// RÉMY : « je suis souvent en salle informatique avec 15 ou 25 élèves. Je peux
// lancer une ligue avec tout le monde ? », « Pour l'instant, Atout Math ne sert
// qu'en cours », « je travaille par demi groupe ». Puis, pour les trois points
// proposés : « oui je pense qu'il faut faire cela ».
//
// AU PREMIER LOT, IL N'Y AVAIT RIEN À LANCER : les élèves se défiaient entre
// eux. C'est vrai hors du cours ; en cours, le défi libre laisse vingt-cinq
// élèves chercher leur adversaire, et trois d'entre eux en recevoir dix. La
// manche est le geste du professeur : UN clic, et chacun reçoit SON duel.
//
//   · SEULS LES ÉLÈVES EN LIGNE sont appariés — le demi-groupe resté chez lui
//     ne doit pas recevoir un duel qu'il ne jouera pas, ni faire attendre un
//     camarade. Le critère est celui de l'écran du direct (« en ligne » :
//     vu dans les quatre-vingt-dix dernières secondes, `EN_LIGNE_SECONDES`
//     dans js/core/espaceProf.js), et non celui du tournoi (deux minutes) :
//     ce que le professeur VOIT en ligne doit être ce qui est apparié ;
//   · LE NOMBRE IMPAIR : le dernier joue contre LE FANTÔME d'un camarade —
//     la série et les réponses d'un duel déjà joué dans la manche. Il arrive au
//     premier résultat ; d'ici là, son écran le dit ;
//   · UNE SEULE MANCHE À LA FOIS, et elle se termine seule quand tout est
//     joué — ou quand le professeur la termine : les duels non joués expirent
//     alors SANS TOUCHER AUX COTES, comme au bout de 48 h ;
//   · UNE MANCHE OUBLIÉE se ferme d'elle-même au bout de trois heures (une
//     séance, largement) : sans quoi l'élève retrouverait la semaine suivante
//     un bandeau « ton duel est prêt » d'un cours fini.

const LIGUE_PRESENCE_S = 90;
const LIGUE_MANCHE_S = 3 * 3600;

/** Les élèves EN LIGNE de la classe : vus depuis 90 s, et non mis de côté. */
function ligueEnLigne(string $classId): array
{
    $q = db()->prepare('SELECT id, last_seen_at, blocked FROM students WHERE class_id = ? AND est_test = 0');
    $q->execute([$classId]);
    $ids = [];
    foreach ($q->fetchAll() as $e) {
        $vu = instantDe($e['last_seen_at'] ?? null);
        if (empty($e['blocked']) && $vu !== null && $vu >= time() - LIGUE_PRESENCE_S) $ids[] = (string) $e['id'];
    }
    return $ids;
}

function ligueManche(string $id): ?array
{
    $l = lireUne('SELECT * FROM ligue_manches WHERE id = ?', [$id]);
    return $l ?: null;
}

/** La manche en cours de la classe — et celle qui a dépassé trois heures se ferme ici. */
function ligueMancheEnCours(string $classId): ?array
{
    $m = lireUne('SELECT * FROM ligue_manches WHERE class_id = ? AND fini IS NULL ORDER BY numero DESC LIMIT 1', [$classId]);
    if (!$m) return null;
    if ((int) $m['cree'] < time() - LIGUE_MANCHE_S) {
        ligueTerminerManche((string) $m['id']);
        return null;
    }
    return $m;
}

/**
 * TERMINER UNE MANCHE : les duels non joués expirent, sans toucher aux cotes
 * (les questions de rappel qu'on y avait glissées retournent dans la file), et
 * l'élève qui attendait son fantôme n'attend plus.
 */
function ligueTerminerManche(string $mancheId): void
{
    $q = db()->prepare("SELECT id FROM ligue_duels WHERE manche_id = ? AND statut = 'ouvert'");
    $q->execute([$mancheId]);
    foreach (array_column($q->fetchAll(), 'id') as $id) {
        db()->prepare("UPDATE ligue_duels SET statut = 'expire' WHERE id = ? AND statut = 'ouvert'")->execute([$id]);
        db()->prepare('UPDATE ligue_rappels SET place_dans = NULL WHERE place_dans = ?')->execute([$id]);
    }
    db()->prepare('UPDATE ligue_manches SET fini = ?, attente_id = NULL WHERE id = ? AND fini IS NULL')
        ->execute([time(), $mancheId]);
}

/**
 * LANCER UNE MANCHE. Rend ['ok' => bool, 'dit' => phrase] : un refus n'est pas
 * une panne, il dit au professeur pourquoi.
 */
function ligueLancerManche(array $classe, bool $imposer = false): array
{
    $classId = (string) $classe['id'];
    $reglages = ligueReglages($classId);
    if (!$reglages['active']) return ['ok' => false, 'dit' => 'Ouvrez d\'abord la ligue de cette classe.'];
    if (!$reglages['notions']) return ['ok' => false, 'dit' => 'Cochez d\'abord au moins une notion : les duels y piochent leurs questions.'];
    if (ligueMancheEnCours($classId)) return ['ok' => false, 'dit' => 'Une manche est déjà en cours : terminez-la d\'abord.'];
    ligueExpirer($classId);
    $joueurs = ligueJoueursDeLaClasse($classId);
    $presents = [];
    foreach (ligueEnLigne($classId) as $id) if (isset($joueurs[$id])) $presents[] = $joueurs[$id];
    if (count($presents) < 2) {
        return ['ok' => false, 'dit' => 'Il faut au moins deux élèves en ligne pour une manche ('
            . count($presents) . ' en ce moment).'];
    }
    // LA MANCHE D'AVANT : ses paires à ne pas remettre, et celui qui était seul.
    $avant = lireUne('SELECT * FROM ligue_manches WHERE class_id = ? ORDER BY numero DESC LIMIT 1', [$classId]);
    $evite = [];
    if ($avant) {
        $q = db()->prepare('SELECT a_id, b_id FROM ligue_duels WHERE manche_id = ? AND fantome_de IS NULL');
        $q->execute([$avant['id']]);
        foreach ($q->fetchAll() as $p) $evite[] = [(string) $p['a_id'], (string) $p['b_id']];
    }
    $app = ligueApparier($presents, ligueJour(), $evite, $avant ? ($avant['seul_id'] ?? null) : null);

    $id = uuidv4();
    $now = time();
    try {
        db()->prepare('INSERT INTO ligue_manches (id, class_id, numero, cree, seul_id, attente_id, imposer) VALUES (?, ?, ?, ?, ?, ?, ?)')
            ->execute([$id, $classId, $avant ? (int) $avant['numero'] + 1 : 1, $now, $app['seul'], $app['seul'], $imposer ? 1 : null]);
    } catch (Throwable $t) {
        // L'INDEX D'UNICITÉ a refusé : un second clic, dans la même seconde,
        // a lancé la même manche. Ce n'est pas une panne.
        return ['ok' => false, 'dit' => 'Une manche est déjà en cours : terminez-la d\'abord.'];
    }
    foreach ($app['paires'] as [$a, $b]) {
        ligueCreerDuel($classe, $a, $b, null, $id, $now + LIGUE_MANCHE_S);
    }
    if ($app['seul'] !== null) ligueCote($app['seul'], $classId);
    return ['ok' => true, 'dit' => ''];
}

/**
 * APRÈS UN RÉSULTAT DE MANCHE.
 *
 * LE FANTÔME : si un élève attend, il reçoit le fantôme de celui qui vient de
 * rendre — la MÊME série, ses réponses (juste ou faux) et son temps. L'écriture
 * est CONDITIONNELLE (`attente_id = ?`) : deux résultats dans la même seconde ne
 * font qu'un fantôme.
 *
 * PUIS LA MANCHE SE TERMINE SEULE quand plus rien n'est ouvert ni attendu.
 */
function ligueApresUnResultat(string $mancheId, string $duelId, string $cote): void
{
    $m = ligueManche($mancheId);
    if (!$m || $m['fini'] !== null) return;
    $d = ligueDuel($duelId);
    if ($d && empty($d['fantome_de']) && !empty($m['attente_id']) && $d[$cote . '_joue'] !== null) {
        $seul = (string) $m['attente_id'];
        $s = db()->prepare('UPDATE ligue_manches SET attente_id = NULL WHERE id = ? AND attente_id = ?');
        $s->execute([$mancheId, $seul]);
        if ($s->rowCount() === 1) {
            $id = uuidv4();
            $now = time();
            db()->prepare('INSERT INTO ligue_duels (id, class_id, a_id, b_id, notion, serie, cree, expire, statut,
                               b_bonnes, b_ms, b_reponses, b_joue, manche_id, fantome_de)
                           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
                ->execute([$id, $d['class_id'], $seul, $d[$cote . '_id'], $d['notion'], $d['serie'], $now,
                           (int) $m['cree'] + LIGUE_MANCHE_S, 'ouvert',
                           $d[$cote . '_bonnes'], $d[$cote . '_ms'], $d[$cote . '_reponses'], $now,
                           $mancheId, $duelId]);
        }
    }
    $m = ligueManche($mancheId);
    $ouverts = lireUne("SELECT COUNT(*) n FROM ligue_duels WHERE manche_id = ? AND statut = 'ouvert'", [$mancheId]);
    if ((int) ($ouverts['n'] ?? 0) === 0 && empty($m['attente_id'])) {
        db()->prepare('UPDATE ligue_manches SET fini = ? WHERE id = ? AND fini IS NULL')->execute([time(), $mancheId]);
    }
}

/**
 * CE QUE L'ÉLÈVE SAIT DE LA MANCHE EN COURS — ou null s'il n'y joue pas.
 *
 * `duelId` : son duel ; `joue` : il l'a rendu ; `attente` : il attend le
 * fantôme d'un camarade. Lu à chaque battement : deux lectures sur index.
 */
function ligueMancheDeLEleve(string $classId, string $eleveId): ?array
{
    $m = lireUne('SELECT * FROM ligue_manches WHERE class_id = ? AND fini IS NULL AND cree >= ?
                   ORDER BY numero DESC LIMIT 1', [$classId, time() - LIGUE_MANCHE_S]);
    if (!$m) return null;
    // `imposer` : le professeur a choisi que le duel s'ouvre de lui-même.
    $base = ['id' => $m['id'], 'numero' => (int) $m['numero'], 'imposer' => (int) ($m['imposer'] ?? 0) === 1];
    if (($m['attente_id'] ?? null) === $eleveId) {
        return $base + ['duelId' => null, 'attente' => true, 'joue' => false, 'adversaire' => null, 'fantome' => false];
    }
    $d = lireUne("SELECT * FROM ligue_duels WHERE manche_id = ? AND (a_id = ? OR (b_id = ? AND fantome_de IS NULL))
                   LIMIT 1", [$m['id'], $eleveId, $eleveId]);
    if (!$d) return null;
    $c = $d['a_id'] === $eleveId ? 'a' : 'b';
    $adv = $c === 'a' ? $d['b_id'] : $d['a_id'];
    $p = lireUne('SELECT first_name FROM students WHERE id = ?', [$adv]);
    return $base + ['duelId' => $d['id'], 'attente' => false, 'joue' => $d[$c . '_joue'] !== null,
        'statut' => $d['statut'], 'fantome' => !empty($d['fantome_de']),
        'adversaire' => $p ? (string) dechiffrer($p['first_name']) : '?'];
}

/**
 * CE QUE LE PROFESSEUR VOIT DE LA MANCHE : « Manche 2 · 9 duels sur 12 joués »,
 * qui n'a pas fini, et chaque duel. Le duel attendu contre le fantôme compte
 * dans le total dès le départ : « 12 » ne doit pas devenir « 13 » en route.
 */
function ligueMancheVue(array $m, array $joueurs): array
{
    $q = db()->prepare('SELECT * FROM ligue_duels WHERE manche_id = ? ORDER BY fantome_de IS NOT NULL, cree, id');
    $q->execute([$m['id']]);
    $prenom = fn ($id) => $joueurs[$id]['prenom'] ?? '?';
    $duels = [];
    $pasFini = [];
    foreach ($q->fetchAll() as $d) {
        $fantome = !empty($d['fantome_de']);
        $duels[] = [
            'a' => $prenom($d['a_id']), 'b' => $prenom($d['b_id']), 'fantome' => $fantome,
            'aJoue' => $d['a_joue'] !== null, 'bJoue' => $d['b_joue'] !== null, 'statut' => $d['statut'],
            'bonnesA' => $d['a_bonnes'] === null ? null : (int) $d['a_bonnes'],
            'bonnesB' => $d['b_bonnes'] === null ? null : (int) $d['b_bonnes'],
            'gagnant' => $d['vainqueur'] === null ? null : $prenom($d['vainqueur']),
            'delta' => $d['delta_a'] === null ? null : (int) $d['delta_a'],
        ];
        if ($d['statut'] === 'ouvert') {
            if ($d['a_joue'] === null) $pasFini[] = $prenom($d['a_id']);
            if (!$fantome && $d['b_joue'] === null) $pasFini[] = $prenom($d['b_id']);
        }
    }
    $attente = !empty($m['attente_id']) ? $prenom($m['attente_id']) : null;
    $joues = count(array_filter($duels, fn ($d) => $d['statut'] === 'fini'));
    return ['id' => $m['id'], 'numero' => (int) $m['numero'], 'enCours' => $m['fini'] === null,
            'cree' => (int) $m['cree'], 'fini' => $m['fini'] === null ? null : (int) $m['fini'],
            'joues' => $joues, 'total' => count($duels) + ($attente !== null ? 1 : 0),
            'attente' => $attente, 'pasFini' => $pasFini, 'duels' => $duels];
}

/** La manche à montrer au professeur : celle en cours, sinon la dernière d'aujourd'hui. */
function ligueMancheDuProf(string $classId): ?array
{
    $m = ligueMancheEnCours($classId)
        ?: lireUne('SELECT * FROM ligue_manches WHERE class_id = ? AND cree >= ? ORDER BY numero DESC LIMIT 1',
            [$classId, strtotime('today')]);
    return $m ? ligueMancheVue($m, ligueJoueursDeLaClasse($classId)) : null;
}

/** La route du professeur : lire, lancer, terminer. */
function ligueMancheDuProfesseur(array $classe, array $body): array
{
    $classId = (string) $classe['id'];
    $quoi = (string) ($body['quoi'] ?? '');
    $dit = '';
    if ($quoi === 'lancer') {
        $r = ligueLancerManche($classe, !empty($body['imposer']));
        if (!$r['ok']) $dit = $r['dit'];
    } elseif ($quoi === 'terminer') {
        $m = ligueMancheEnCours($classId);
        if ($m) ligueTerminerManche((string) $m['id']);
    }
    return ['manche' => ligueMancheDuProf($classId), 'enLigne' => count(ligueEnLigne($classId)), 'dit' => $dit];
}

// ── LA ROUTE DE L'ÉLÈVE ─────────────────────────────────────────────────────

function handleLigue(): void
{
    $eleve = requireStudent();
    $body = jsonBody();
    $action = (string) ($body['action'] ?? 'etat');
    $classe = ['id' => (string) $eleve['class_id']];
    rateLimit('ligue_' . $eleve['id'], 90);

    if (!ligueReglages($classe['id'])['active']) {
        if ($action === 'etat') respond(['active' => false]);
        fail(403, 'ligue_fermee', 'La ligue n\'est pas ouverte pour ta classe.');
    }
    ligueExpirer($classe['id']);
    $joueurs = ligueJoueursDeLaClasse($classe['id']);

    if ($action === 'defier') {
        $adv = (string) ($body['adversaireId'] ?? '');
        // UN ÉLÈVE D'UNE AUTRE CLASSE N'EXISTE PAS ICI : la liste des joueurs
        // est celle de SA classe, lue au serveur.
        if (!isset($joueurs[$adv]) || $adv === $eleve['id']) {
            fail(404, 'pas_dans_la_classe', 'Cet élève n\'est pas dans ta classe.');
        }
        if ($deja = ligueDuelOuvertEntre($eleve['id'], $adv)) {
            respond(['duel' => ligueDuelVue($deja, $eleve['id'], $joueurs), 'deja' => true]);
        }
        // LE VERROU DE LA REVANCHE TIENT : on ne contourne pas l'entraînement
        // en redéfiant celui qui vient de nous battre.
        $rev = ligueRevancheEnCours($eleve['id'], $adv);
        if ($rev && $rev['ouverte_le'] === null) {
            fail(403, 'revanche_verrouillee', 'Pour rejouer contre ' . ($joueurs[$adv]['prenom'] ?? 'lui')
                . ', mérite ta revanche : réussis 3 questions de suite à l\'entraînement.');
        }
        // À SA MESURE : l'un des trois camarades de cote la plus proche — ou
        // celui contre qui on a une revanche ouverte.
        $moiCote = $joueurs[$eleve['id']]['cote'] ?? LIGUE_COTE_DEPART;
        $proches = array_column(ligueALaMesure($eleve['id'], $moiCote, array_values($joueurs)), 'id');
        if (!in_array($adv, $proches, true) && !($rev && $rev['ouverte_le'] !== null)) {
            fail(403, 'pas_a_ta_mesure', 'Défie un des camarades proposés : ils sont à ta mesure.');
        }
        // LES DUELS DE MANCHE NE COMPTENT PAS : c'est le professeur qui les a
        // lancés, et ils ne doivent pas fermer les défis libres.
        $lances = lireUne("SELECT COUNT(*) n FROM ligue_duels WHERE a_id = ? AND statut = 'ouvert' AND manche_id IS NULL", [$eleve['id']]);
        if ((int) ($lances['n'] ?? 0) >= LIGUE_DUELS_OUVERTS) {
            fail(429, 'trop_de_duels', 'Tu as déjà ' . LIGUE_DUELS_OUVERTS . ' duels en attente : joue-les d\'abord.');
        }
        $d = ligueCreerDuel($classe, $eleve['id'], $adv, $rev ? (string) $rev['duel_id'] : null);
        if ($rev) {
            db()->prepare('UPDATE ligue_revanches SET utilisee_le = ? WHERE id = ?')->execute([time(), $rev['id']]);
        }
        respond(['duel' => ligueDuelVue($d, $eleve['id'], $joueurs)]);
    }

    if ($action === 'duel' || $action === 'resultat') {
        $d = ligueDuel((string) ($body['duelId'] ?? ''));
        if (!$d || $d['class_id'] !== $classe['id'] || ($d['a_id'] !== $eleve['id'] && $d['b_id'] !== $eleve['id'])) {
            fail(404, 'duel_inconnu', 'Ce duel n\'est pas le tien.');
        }
        if ($action === 'resultat') {
            $c = $d['a_id'] === $eleve['id'] ? 'a' : 'b';
            if ($d[$c . '_joue'] !== null) fail(409, 'deja_joue', 'Tu as déjà joué ce duel.');
            if ($d['statut'] !== 'ouvert') fail(410, 'duel_expire', 'Ce duel a expiré : il fallait le jouer dans les 48 heures.');
            $r = ligueBornerResultat($body);
            // CONDITIONNELLE : deux envois de la même tablette dans la même
            // seconde n'écrivent qu'une fois, et le second est refusé.
            $s = db()->prepare("UPDATE ligue_duels SET {$c}_bonnes = ?, {$c}_ms = ?, {$c}_reponses = ?, {$c}_joue = ?
                                 WHERE id = ? AND {$c}_joue IS NULL AND statut = 'ouvert'");
            $s->execute([$r['bonnes'], $r['ms'], json_encode($r['reponses']), time(), $d['id']]);
            if ($s->rowCount() !== 1) fail(409, 'deja_joue', 'Tu as déjà joué ce duel.');
            ligueRanger($d, $eleve['id'], $r['reponses']);
            ligueFinaliser($d['id']);
            // UN RÉSULTAT DE MANCHE peut faire naître le fantôme qu'attend
            // l'élève resté seul, et clore la manche si c'était le dernier.
            if (!empty($d['manche_id'])) ligueApresUnResultat((string) $d['manche_id'], (string) $d['id'], $c);
            $joueurs = ligueJoueursDeLaClasse($classe['id']);
            $d = ligueDuel($d['id']);
        }
        respond(['duel' => ligueDuelVue($d, $eleve['id'], $joueurs),
                 'cote' => $joueurs[$eleve['id']]['cote'] ?? LIGUE_COTE_DEPART]);
    }

    if ($action === 'entrainement' || $action === 'revanche') {
        $rev = lireUne('SELECT * FROM ligue_revanches WHERE id = ? AND perdant_id = ?',
            [(string) ($body['revancheId'] ?? ''), $eleve['id']]);
        if (!$rev || $rev['utilisee_le'] !== null) fail(404, 'revanche_inconnue', 'Cette revanche n\'existe plus.');

        if ($action === 'revanche') {
            if ($rev['ouverte_le'] === null) {
                fail(403, 'revanche_verrouillee', 'Réussis d\'abord 3 questions de suite à l\'entraînement.');
            }
            if (!isset($joueurs[$rev['gagnant_id']])) fail(404, 'pas_dans_la_classe', 'Cet élève n\'est plus dans ta classe.');
            $d = ligueDuelOuvertEntre($eleve['id'], $rev['gagnant_id'])
                ?: ligueCreerDuel($classe, $eleve['id'], $rev['gagnant_id'], (string) $rev['duel_id']);
            db()->prepare('UPDATE ligue_revanches SET utilisee_le = ? WHERE id = ?')->execute([time(), $rev['id']]);
            respond(['duel' => ligueDuelVue($d, $eleve['id'], $joueurs)]);
        }

        // UNE RÉPONSE D'ENTRAÎNEMENT. `question` dit à quelle question elle
        // répond : une réponse renvoyée deux fois (le réseau a hoqueté) ne
        // compte pas deux fois — elle rend l'état tel quel.
        if ($rev['ouverte_le'] !== null) respond(['revanche' => ligueRevancheVue($rev, $joueurs)]);
        $q = (int) ($body['question'] ?? -1);
        if ($q !== (int) $rev['question']) respond(['revanche' => ligueRevancheVue($rev, $joueurs), 'ignore' => true]);
        $ms = (int) floor(microtime(true) * 1000);
        if ($rev['dernier'] !== null && $ms - (int) $rev['dernier'] < LIGUE_ENTRAINEMENT_MS) {
            fail(429, 'trop_vite', 'Prends le temps de lire la question.');
        }
        $n = ligueSerieDeRevanche((int) $rev['serie'], !empty($body['juste']));
        $s = db()->prepare('UPDATE ligue_revanches SET serie = ?, question = question + 1, dernier = ?, ouverte_le = ?
                             WHERE id = ? AND question = ? AND ouverte_le IS NULL');
        $s->execute([$n['serie'], $ms, $n['ouverte'] ? time() : null, $rev['id'], $q]);
        if ($s->rowCount() === 1 && $n['ouverte']) {
            // L'ENTRAÎNEMENT RÉUSSI REND SIX POINTS. Ce n'est pas une
            // consolation : c'est la ligue qui dit, en points, que réviser
            // rapporte autant qu'un demi-duel gagné.
            ligueCote($eleve['id'], $classe['id']);
            db()->prepare('UPDATE ligue_joueurs SET cote = cote + ? WHERE id = ?')
                ->execute([LIGUE_BONUS_ENTRAINEMENT, $eleve['id']]);
        }
        $rev = lireUne('SELECT * FROM ligue_revanches WHERE id = ?', [$rev['id']]);
        respond(['revanche' => ligueRevancheVue($rev, ligueJoueursDeLaClasse($classe['id']))]);
    }

    respond(ligueEtat($eleve));
}

// ── LE MUR DU PROFESSEUR ────────────────────────────────────────────────────

/**
 * LE MUR, À PROJETER. Une colonne par division, et chacune ne montre QUE les
 * siens : la note des maquettes le dit — « personne n'est le dernier de la
 * classe, au plus le dernier de son groupe de niveau ». Ceux qui n'ont pas
 * encore joué ne sont pas listés (ils seraient tous à 1 000, en bas du
 * Bronze) : on les compte.
 *
 * « AUJOURD'HUI » : les duels finis depuis minuit, les revanches gagnées, et
 * le nombre de questions ratées revues (soldées au rappel).
 */
function ligueMur(string $classId): array
{
    ligueExpirer($classId);
    $joueurs = ligueJoueursDeLaClasse($classId);
    $minuit = strtotime('today');
    $q = db()->prepare("SELECT * FROM ligue_duels WHERE class_id = ? AND statut = 'fini' AND fini >= ? ORDER BY fini DESC");
    $q->execute([$classId, $minuit]);
    $duels = $q->fetchAll();
    $ecart = [];
    $fil = [];
    foreach ($duels as $d) {
        $ecart[$d['a_id']] = ($ecart[$d['a_id']] ?? 0) + (int) $d['delta_a'];
        $ecart[$d['b_id']] = ($ecart[$d['b_id']] ?? 0) + (int) $d['delta_b'];
        if (!isset($joueurs[$d['a_id']], $joueurs[$d['b_id']])) continue;
        $g = $d['vainqueur'] === $d['b_id'] ? 'b' : 'a';
        $p = $g === 'a' ? 'b' : 'a';
        $revanche = false;
        if ($d['revanche_de'] !== null && $d['vainqueur'] !== null) {
            $avant = ligueDuel((string) $d['revanche_de']);
            $revanche = $avant && $avant['vainqueur'] !== null && $avant['vainqueur'] !== $d['vainqueur'];
        }
        if (count($fil) < 12) {
            $fil[] = ['nul' => $d['vainqueur'] === null, 'revanche' => $revanche,
                      // CONTRE UN FANTÔME : le mur dit « bat le fantôme de Léo »,
                      // et non « bat Léo », qui n'a rien joué de plus.
                      'fantome' => !empty($d['fantome_de']) ? $joueurs[$d['b_id']]['prenom'] : null,
                      'gagneFantome' => !empty($d['fantome_de']) && $d['vainqueur'] === $d['b_id'],
                      'gagnant' => $joueurs[$d[$g . '_id']]['prenom'], 'perdant' => $joueurs[$d[$p . '_id']]['prenom'],
                      'bonnesG' => (int) $d[$g . '_bonnes'], 'bonnesP' => (int) $d[$p . '_bonnes'],
                      'notion' => $d['notion'], 'quand' => (int) $d['fini']];
        }
    }
    $divisions = ['or' => [], 'argent' => [], 'bronze' => []];
    $pasEncore = 0;
    foreach ($joueurs as $j) {
        if (!$j['duels'] && !isset($ecart[$j['id']]) && $j['cote'] === LIGUE_COTE_DEPART) { $pasEncore++; continue; }
        $div = ligueDivision($j['cote']);
        $e = $ecart[$j['id']] ?? 0;
        $divisions[$div][] = ['prenom' => $j['prenom'], 'cote' => $j['cote'], 'ecart' => $e,
            // PROMU AUJOURD'HUI : la division de la cote d'avant les duels du
            // jour était plus basse. On ne dit pas « relégué » : le mur se lit
            // devant toute la classe.
            'promu' => ligueRangDiv(ligueDivision($j['cote'] - $e)) < ligueRangDiv($div)];
    }
    foreach ($divisions as &$l) usort($l, fn ($x, $y) => [$y['cote'], $x['prenom']] <=> [$x['cote'], $y['prenom']]);
    unset($l);
    $r = lireUne('SELECT COUNT(*) n FROM ligue_rappels WHERE class_id = ? AND solde_le >= ?', [$classId, $minuit]);
    $e = lireUne('SELECT COUNT(*) n FROM ligue_revanches WHERE class_id = ? AND ouverte_le >= ?', [$classId, $minuit]);
    return ['divisions' => $divisions, 'pasEncore' => $pasEncore, 'fil' => $fil,
            // LA MANCHE EN COURS (ou la dernière du jour) : le mur l'annonce au
            // tableau, et ses résultats s'y inscrivent un à un.
            'manche' => ligueMancheDuProf($classId),
            'revues' => (int) ($r['n'] ?? 0), 'entrainements' => (int) ($e['n'] ?? 0), 'maintenant' => time()];
}

function ligueRangDiv(string $d): int
{
    return ['bronze' => 0, 'argent' => 1, 'or' => 2][$d] ?? 0;
}
