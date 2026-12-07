<?php
/**
 * LA NOTE DU SERVEUR, POUR LA COMPARER À CELLE DU NAVIGATEUR.
 *
 * `api/lib/grading.php` se dit « miroir de js/core/grading.js ». Le miroir
 * s'était fêlé sans que personne ne le voie : 20/20 chez l'élève, 8/20 chez le
 * professeur, sur les mêmes réponses (balayage de décembre, ligne B1). Cet
 * outil lit des événements sur l'entrée standard et rend, pour chaque run, la
 * note que calcule le serveur et s'il entre au bilan de classe ;
 * `tests/notesCroisees.test.mjs` donne les mêmes événements au module JS.
 *
 * Il ne sert qu'aux essais : il n'est pas dans le paquet déposé.
 */

require_once __DIR__ . '/../api/lib/grading.php';

$events = json_decode(stream_get_contents(STDIN), true);
if (!is_array($events)) {
    fwrite(STDERR, "entrée illisible\n");
    exit(1);
}
$out = [];
foreach (runsOf($events) as $run) {
    $b = gradeRun($run);
    $out[$run['runId']] = [
        'note' => $b['note'], 'sur' => $b['sur'],
        'totalQuestions' => $b['totalQuestions'], 'totalReussies' => $b['totalReussies'],
        'premierEssai' => $b['premierEssai'], 'tempsTotal' => $b['tempsTotal'],
        'auBilan' => runAuBilan($run),
    ];
}
echo json_encode($out);
