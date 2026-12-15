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

/**
 * Les n camarades de cote la plus proche ; à écart égal, par identifiant —
 * l'ordre exact de `adversairesALaMesure` côté écran.
 *
 * @param array $autres [['id' => …, 'cote' => …], …]
 */
function ligueALaMesure(string $moiId, int $maCote, array $autres, int $n = LIGUE_ADVERSAIRES): array
{
    $l = [];
    foreach ($autres as $x) {
        if (($x['id'] ?? '') === '' || $x['id'] === $moiId) continue;
        $x['ecart'] = abs((int) $x['cote'] - $maCote);
        $l[] = $x;
    }
    usort($l, fn ($x, $y) => [$x['ecart'], $x['id']] <=> [$y['ecart'], $y['id']]);
    return array_slice($l, 0, $n);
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
          WHERE s.class_id = ?'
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

/** Le duel encore ouvert entre ces deux-là, dans un sens ou dans l'autre. */
function ligueDuelOuvertEntre(string $x, string $y): ?array
{
    $l = lireUne("SELECT * FROM ligue_duels WHERE statut = 'ouvert'
                    AND ((a_id = ? AND b_id = ?) OR (a_id = ? AND b_id = ?)) LIMIT 1", [$x, $y, $y, $x]);
    return $l ?: null;
}

/**
 * CRÉER UN DUEL — le serveur tire la notion et la graine, et glisse jusqu'à
 * une question de rappel échue de CHACUN des deux joueurs.
 */
function ligueCreerDuel(array $classe, string $aId, string $bId, ?string $revancheDe = null): array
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
    db()->prepare('INSERT INTO ligue_duels (id, class_id, a_id, b_id, notion, serie, cree, expire, statut, revanche_de)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        ->execute([$id, $classe['id'], $aId, $bId, $notion, json_encode($serie), $now, $now + LIGUE_DUREE_S,
                   'ouvert', $revancheDe]);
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
    $s = db()->prepare("UPDATE ligue_duels SET statut = 'fini', vainqueur = ?, delta_a = ?, delta_b = ?, fini = ?
                         WHERE id = ? AND statut = 'ouvert'");
    $s->execute([$gagnant, $delta, -$delta, time(), $duelId]);
    if ($s->rowCount() !== 1) return;
    db()->prepare('UPDATE ligue_joueurs SET cote = cote + ?, duels = duels + 1 WHERE id = ?')->execute([$delta, $d['a_id']]);
    db()->prepare('UPDATE ligue_joueurs SET cote = cote + ?, duels = duels + 1 WHERE id = ?')->execute([-$delta, $d['b_id']]);
    if ($gagnant === null) return;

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

    $q = db()->prepare("SELECT * FROM ligue_duels WHERE class_id = ? AND (a_id = ? OR b_id = ?)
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
        return ['active' => true, 'aJouer' => (int) ($n['n'] ?? 0)];
    } catch (Throwable $t) {
        // UNE BASE PAS ENCORE MIGRÉE ne doit pas faire tomber le battement :
        // la ligue n'existe simplement pas encore pour elle.
        return null;
    }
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
        $lances = lireUne("SELECT COUNT(*) n FROM ligue_duels WHERE a_id = ? AND statut = 'ouvert'", [$eleve['id']]);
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
            'revues' => (int) ($r['n'] ?? 0), 'entrainements' => (int) ($e['n'] ?? 0), 'maintenant' => time()];
}

function ligueRangDiv(string $d): int
{
    return ['bronze' => 0, 'argent' => 1, 'or' => 2][$d] ?? 0;
}
