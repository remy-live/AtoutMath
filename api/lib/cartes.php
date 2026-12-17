<?php
/**
 * LES CARTES DE FIGURES, CÔTÉ SERVEUR — remarque 166.
 *
 * Rémy : « chaque élève a une collection. Et on peut donner la carte à un ami
 * de la classe », et, pour les gagner : « Finir une séance ».
 *
 * LE SERVEUR TIRE LA CARTE, PAS L'APPAREIL. Une carte tirée sur la tablette se
 * tricherait d'une ligne dans la console, et l'album de la classe ne voudrait
 * plus rien dire. La tablette dit seulement « j'ai fini ce run » ; on vérifie
 * au journal qu'il est bien fini — et pas abandonné, ni une partie du bac à
 * sable —, et c'est ici qu'on tire.
 *
 * LA LISTE DES CARTES DOIT ÊTRE CELLE DE js/core/cartesFigures.js : une épreuve
 * (tests/cartesFigures.test.mjs) compare les deux.
 */

const CARTES_FIGURES = [
    'tri-q' => 'commune', 'tri-iso' => 'commune', 'tri-equi' => 'rare',
    'tri-rect' => 'commune', 'tri-isorect' => 'rare',
    'trapeze' => 'commune', 'parallelo' => 'commune', 'rect' => 'commune',
    'losange' => 'rare', 'carre' => 'commune', 'cerf' => 'rare',
    'cube' => 'commune', 'pave' => 'commune', 'prisme' => 'commune',
    'cylindre' => 'commune', 'pyramide' => 'commune', 'cone' => 'rare', 'boule' => 'rare',
];

/** { carteId: nombre d'exemplaires } */
function cartesPossedees(string $eleveId): array
{
    $q = db()->prepare('SELECT carte_id, COUNT(*) n FROM cartes WHERE student_id = ? GROUP BY carte_id');
    $q->execute([$eleveId]);
    $out = [];
    foreach ($q->fetchAll() as $l) $out[$l['carte_id']] = (int) $l['n'];
    return $out;
}

/**
 * LE TIRAGE. Une carte qui MANQUE pèse trois fois plus qu'un doublon — sinon,
 * au bout de dix séances, on n'ouvre plus que des cartes qu'on a — et une rare
 * pèse trois fois moins qu'une commune. Personne n'est privé de rien : tout se
 * gagne, plus ou moins vite.
 */
function tirerUneCarte(array $possede): string
{
    $poids = [];
    foreach (CARTES_FIGURES as $id => $rarete) {
        $p = $rarete === 'rare' ? 1 : 3;
        if (empty($possede[$id])) $p *= 3;
        $poids[$id] = $p;
    }
    $t = random_int(1, array_sum($poids));
    foreach ($poids as $id => $p) {
        $t -= $p;
        if ($t <= 0) return $id;
    }
    return array_key_first($poids);
}

/** Ce run est-il FINI, pour cet élève — pas abandonné, pas une partie du bac ? */
function runFiniPourLaCarte(string $eleveId, string $runId): bool
{
    $q = db()->prepare(
        "SELECT type, payload FROM events WHERE student_id = ?
           AND type IN ('run_started', 'run_finished') ORDER BY seq DESC LIMIT 200"
    );
    $q->execute([$eleveId]);
    $fini = false; $bac = false; $vu = false;
    foreach ($q->fetchAll() as $l) {
        $p = json_decode((string) dechiffrer($l['payload']), true) ?: [];
        if (($p['runId'] ?? '') !== $runId) continue;
        if ($l['type'] === 'run_finished' && empty($p['aborted'])) $fini = true;
        if ($l['type'] === 'run_started') { $vu = true; $bac = !empty($p['bac']); }
    }
    return $fini && $vu && !$bac;
}

function handleCartes(): void
{
    $eleve = requireStudent();
    $body = jsonBody();
    $action = (string) ($body['action'] ?? 'album');

    if ($action === 'gagner') {
        $runId = mb_substr(trim((string) ($body['runId'] ?? '')), 0, 80);
        if ($runId === '') fail(400, 'bad_run', 'Quelle séance ?');
        // DÉJÀ GAGNÉE POUR CE RUN : on rend la même, sans en tirer une autre.
        $q = db()->prepare('SELECT carte_id FROM cartes WHERE student_id = ? AND run_id = ?');
        $q->execute([$eleve['id'], $runId]);
        if ($deja = $q->fetch()) {
            respond(['carte' => $deja['carte_id'], 'nouvelle' => false] + albumDe($eleve['id']));
        }
        if (!runFiniPourLaCarte($eleve['id'], $runId)) {
            // PAS ENCORE ARRIVÉ, le plus souvent : la fin de séance voyage avec la
            // synchro. La tablette réessaie après l'avoir poussée.
            respond(['carte' => null, 'nouvelle' => false, 'pourquoi' => 'pas_fini'] + albumDe($eleve['id']));
        }
        $id = tirerUneCarte(cartesPossedees($eleve['id']));
        try {
            db()->prepare('INSERT INTO cartes (id, student_id, carte_id, origine, run_id) VALUES (?, ?, ?, ?, ?)')
                ->execute([uuidv4(), $eleve['id'], $id, 'seance', $runId]);
        } catch (PDOException $e) {
            // DEUX APPELS DANS LA MÊME SECONDE : l'index unique a tranché, on
            // rend celle qui a été écrite.
            $q->execute([$eleve['id'], $runId]);
            $id = ($q->fetch() ?: ['carte_id' => $id])['carte_id'];
        }
        respond(['carte' => $id, 'nouvelle' => true] + albumDe($eleve['id']));
    }

    if ($action === 'amis') {
        // À QUI PEUT-ON DONNER CETTE CARTE ? Les camarades de la classe ; ceux
        // qui l'ont déjà sont rendus aussi, pour que l'écran les montre grisés.
        $carte = (string) ($body['carteId'] ?? '');
        if (!isset(CARTES_FIGURES[$carte])) fail(400, 'bad_carte', 'Carte inconnue.');
        $q = db()->prepare(
            "SELECT s.id, s.first_name,
                    (SELECT COUNT(*) FROM cartes c WHERE c.student_id = s.id AND c.carte_id = ?) n
               FROM students s WHERE s.class_id = ? AND s.id <> ? AND s.est_test = 0"
        );
        $q->execute([$carte, $eleve['class_id'], $eleve['id']]);
        $amis = array_map(fn ($l) => ['id' => $l['id'], 'prenom' => (string) dechiffrer($l['first_name']),
                                      'manque' => (int) $l['n'] === 0], $q->fetchAll());
        usort($amis, fn ($a, $b) => [!$a['manque'], $a['prenom']] <=> [!$b['manque'], $b['prenom']]);
        respond(['amis' => $amis]);
    }

    if ($action === 'donner') {
        // UN DOUBLON, À QUELQU'UN DE SA CLASSE À QUI ELLE MANQUE — les trois
        // règles validées avec Rémy, vérifiées ici et non sur la tablette.
        $carte = (string) ($body['carteId'] ?? '');
        $a = (string) ($body['aStudentId'] ?? '');
        if (!isset(CARTES_FIGURES[$carte])) fail(400, 'bad_carte', 'Carte inconnue.');
        $mes = cartesPossedees($eleve['id']);
        if (($mes[$carte] ?? 0) < 2) fail(400, 'pas_de_doublon', 'On ne donne qu\'un doublon : garde ta carte.');
        $q = db()->prepare('SELECT id, first_name FROM students WHERE id = ? AND class_id = ?');
        $q->execute([$a, $eleve['class_id']]);
        $ami = $q->fetch();
        if (!$ami || $a === $eleve['id']) fail(404, 'pas_dans_la_classe', 'Cet élève n\'est pas dans ta classe.');
        if ((cartesPossedees($a)[$carte] ?? 0) > 0) fail(400, 'deja', 'Il l\'a déjà.');
        // LE PLUS RÉCENT EXEMPLAIRE PART ; le premier gagné reste.
        $q = db()->prepare('SELECT id FROM cartes WHERE student_id = ? AND carte_id = ? ORDER BY created_at DESC, id DESC LIMIT 1');
        $q->execute([$eleve['id'], $carte]);
        $ligne = $q->fetch();
        db()->prepare("UPDATE cartes SET student_id = ?, origine = 'don', de_student_id = ?, run_id = NULL WHERE id = ?")
            ->execute([$a, $eleve['id'], $ligne['id']]);
        respond(['ok' => true, 'a' => (string) dechiffrer($ami['first_name'])] + albumDe($eleve['id']));
    }

    respond(albumDe($eleve['id']));
}

/**
 * L'ALBUM : ce qu'il possède, combien il en a donné (le tampon « Généreux »),
 * et les cadeaux reçus, avec le prénom de qui les a faits.
 */
function albumDe(string $eleveId): array
{
    $q = db()->prepare('SELECT COUNT(*) n FROM cartes WHERE de_student_id = ?');
    $q->execute([$eleveId]);
    $donnees = (int) $q->fetch()['n'];
    $q = db()->prepare(
        "SELECT c.carte_id, s.first_name FROM cartes c JOIN students s ON s.id = c.de_student_id
          WHERE c.student_id = ? AND c.origine = 'don' ORDER BY c.created_at DESC LIMIT 20"
    );
    $q->execute([$eleveId]);
    $cadeaux = array_map(fn ($l) => ['carte' => $l['carte_id'], 'de' => (string) dechiffrer($l['first_name'])],
        $q->fetchAll());
    return ['possede' => cartesPossedees($eleveId) ?: new stdClass(), 'donnees' => $donnees, 'cadeaux' => $cadeaux];
}
