<?php
declare(strict_types=1);

/**
 * Notation serveur — miroir de js/core/grading.js.
 *
 * La note d'un élève n'est jamais celle envoyée par son navigateur : elle est
 * recalculée ici, à partir des tentatives enregistrées. C'est la seule façon
 * d'avoir des notes fiables sans faire confiance au client.
 *
 * LE MIROIR S'ÉTAIT FÊLÉ. Le navigateur avait appris quatre règles que ce
 * fichier ignorait : les MORCEAUX (`partiel`) ne sont pas des questions, un
 * JEU DE RÉCOMPENSE ne se note pas, « PAS DE NOTE » veut dire pas de note, et
 * une pause de cinq minutes n'est pas du travail. Mesuré sur les mêmes
 * événements (balayage de décembre, ligne B1) : 20/20 chez l'élève, 8/20 chez
 * le professeur ; 20/20 contre 10/20 ; « pas de note » contre 10/20. Les
 * quatre règles sont recopiées ici, et `tests/notesCroisees.test.mjs` donne
 * le même journal aux deux pour qu'il ne se refêle pas.
 */

/** Au-delà de cinq minutes sur une question, c'est un onglet resté ouvert. */
const PAUSE_MAX_MS = 5 * 60 * 1000;

/**
 * CE RUN ENTRE-T-IL AU BILAN DE CLASSE ? Fini, et pas abandonné par l'élève.
 *
 * UNE INTERROGATION ARRÊTÉE PAR LA SONNERIE Y RESTE. Elle en disparaissait,
 * comme celle que l'élève ferme lui-même (balayage de décembre, ligne B3 ;
 * Rémy : « oui ») : l'élève n'a rien choisi, et ses questions jamais posées
 * comptent 0 (voir plus bas).
 */
function runAuBilan(array $run): bool
{
    if (empty($run['finishedAt'])) return false;
    return empty($run['aborted']) || ($run['arrete'] ?? null) === 'sonnerie';
}

require_once __DIR__ . '/projections.php';

function defaultPolicyArray(): array
{
    return [
        'mode' => 'entrainement',
        'maxAttemptsPerItem' => 2,
        'hints' => true,
        'grading' => null,
    ];
}

/**
 * @param callable|null $creditQcm (qcmId, rang) → crédit lu sur la copie gardée
 *   au serveur (`rejugeurQcm`). LE QCM DU PROFESSEUR SE REJUGE : sa clé n'est
 *   qu'ici, et le crédit que dit le navigateur n'entre pas dans la note du
 *   professeur (docs/qcm.md). Sans rejugeur — une épreuve isolée —, on lit
 *   celui de la tentative.
 */
function gradeRun(array $run, ?array $policyOverride = null, ?callable $creditQcm = null): array
{
    $policy  = $policyOverride ?? $run['policy'] ?? defaultPolicyArray();
    $grading = $policy['grading'] ?? null;
    $rule    = $grading['rule'] ?? 'firstTry';

    // Regroupement par question : plusieurs tentatives sur le même item ne
    // comptent que pour une question.
    $items = [];
    foreach ($run['attempts'] as $a) {
        $key = $a['itemSeed'] ?? (($a['stepId'] ?? '') . '|' . ($a['questionText'] ?? ''));
        if (!isset($items[$key])) {
            $items[$key] = [
                'stepId' => $a['stepId'] ?? null,
                'skillId' => $a['skillId'] ?? null,
                'questionText' => $a['questionText'] ?? '',
                'expected' => $a['expected'] ?? null,
                'given' => $a['given'] ?? null,
                'misconception' => null,
                'tries' => 0, 'hintsUsed' => 0, 'msElapsed' => 0,
                'solved' => false, 'firstTry' => false,
                // Un morceau tant que TOUTES ses tentatives le sont.
                'partiel' => true,
            ];
        }
        $it = &$items[$key];
        if (empty($a['partiel'])) $it['partiel'] = false;
        $it['tries']++;
        $it['hintsUsed'] = max($it['hintsUsed'], (int) ($a['hintsUsed'] ?? 0));
        $it['msElapsed'] += min(max(0, (int) ($a['msElapsed'] ?? 0)), PAUSE_MAX_MS);
        // UNE QUESTION DE QCM porte son QCM, son rang, et un crédit qui peut
        // être partiel (plusieurs bonnes réponses) ou négatif (pénalité).
        if (is_array($a['qcm'] ?? null) && isset($a['qcm']['id'])) {
            $it['qcm'] = ['id' => (string) $a['qcm']['id'], 'rang' => (int) ($a['qcm']['rang'] ?? 0)];
            $it['creditDit'] = (float) ($a['credit'] ?? (!empty($a['correct']) ? 1 : 0));
        }
        if (!empty($a['correct'])) {
            $it['solved'] = true;
            if ((int) ($a['attemptIndex'] ?? 0) === 0) $it['firstTry'] = true;
        } else {
            $it['given'] = $a['given'] ?? $it['given'];
            if (!empty($a['misconception'])) $it['misconception'] = $a['misconception'];
        }
        unset($it);
    }

    $credit = function (array $it) use ($rule, $grading, $creditQcm): float {
        if (isset($it['qcm'])) {
            return $creditQcm ? (float) $creditQcm($it['qcm']['id'], $it['qcm']['rang']) : $it['creditDit'];
        }
        if (!$it['solved']) return 0.0;
        if ($rule === 'ratio') return 1.0;
        if ($rule === 'ponderee') {
            $pen = $grading['penalties'] ?? [];
            $retry = max(0, $it['tries'] - 1) * (float) ($pen['retry'] ?? 0);
            $hint  = $it['hintsUsed'] * (float) ($pen['hint'] ?? 0);
            return max(0.0, 1.0 - $retry - $hint);
        }
        return ($it['firstTry'] && $it['hintsUsed'] === 0) ? 1.0 : 0.0;
    };

    // CE QUI EST UNE QUESTION DE LA NOTE : ni un morceau, ni un jeu bonus.
    // Le reste (`$items`) garde tout, pour la compétence et le carnet.
    $plan = is_array($run['plan'] ?? null) ? $run['plan'] : [];
    $estBonus = function ($stepId) use ($run, $plan): bool {
        foreach ($run['steps'] ?? [] as $s) {
            if (($s['stepId'] ?? null) === $stepId && !empty($s['bonus'])) return true;
        }
        foreach ($plan as $e) {
            if (($e['stepId'] ?? null) === $stepId && !empty($e['bonus'])) return true;
        }
        return false;
    };
    // UNE QUESTION DE QCM NEUTRALISÉE SORT DU BARÈME : le juge rend null pour
    // elle (`rejugeurQcm`), et on ne la compte ni juste ni fausse — sur cinq
    // questions dont une neutralisée, quatre sur quatre fait 20/20.
    $neutralisee = fn(array $i): bool => isset($i['qcm']) && $creditQcm
        && $creditQcm($i['qcm']['id'], $i['qcm']['rang']) === null;
    $items = array_filter($items, fn($i) => !$neutralisee($i));
    $questions = array_values(array_filter($items,
        fn($i) => !$i['partiel'] && !$estBonus($i['stepId'])));

    // LES QUESTIONS QUE LA SONNERIE A EMPÊCHÉ DE POSER comptent 0, en
    // évaluation, d'après un plan qui dit quelles étapes comptent. Voir
    // `gradeRun` dans js/core/grading.js (Rémy : « oui »).
    if (($policy['mode'] ?? 'entrainement') === 'evaluation') {
        foreach ($plan as $e) {
            if (($e['compte'] ?? null) !== true) continue;
            $sid = $e['stepId'] ?? '_';
            $posees = count(array_filter($questions, fn($i) => ($i['stepId'] ?? '_') === $sid));
            for ($n = $posees; $n < (int) ($e['questions'] ?? 0); $n++) {
                $questions[] = [
                    'stepId' => $sid, 'skillId' => null, 'questionText' => '',
                    'expected' => null, 'given' => null, 'misconception' => null,
                    'tries' => 0, 'hintsUsed' => 0, 'msElapsed' => 0,
                    'solved' => false, 'firstTry' => false, 'partiel' => false,
                    'jamaisPosee' => true,
                ];
            }
        }
    }

    // Agrégation par étape, pondérée.
    $stepWeights = $grading['stepWeights'] ?? [];
    $byStep = [];
    foreach ($questions as $it) {
        $sid = $it['stepId'] ?? '_';
        $byStep[$sid][] = $it;
    }

    $parEtape = [];
    foreach ($byStep as $sid => $list) {
        $sum = 0.0;
        foreach ($list as $it) $sum += $credit($it);
        $weight = $stepWeights[$sid] ?? 1;
        foreach ($run['steps'] as $s) {
            if (($s['stepId'] ?? null) === $sid && isset($s['weight'])) $weight = (int) $s['weight'];
        }
        $parEtape[] = [
            'stepId' => $sid,
            'weight' => $weight,
            'questions' => count($list),
            'reussies' => count(array_filter($list, fn($i) => $i['solved'])),
            'credit' => $sum,
            'ratio' => count($list) ? $sum / count($list) : 0.0,
        ];
    }

    $totalWeight = array_sum(array_column($parEtape, 'weight')) ?: 1;
    $ratioPondere = 0.0;
    foreach ($parEtape as $e) $ratioPondere += $e['weight'] * $e['ratio'];
    $ratioPondere /= $totalWeight;

    // Bilan par compétence.
    $bySkill = [];
    foreach ($items as $it) {
        if (!$it['skillId']) continue;
        $bySkill[$it['skillId']] ??= ['skillId' => $it['skillId'], 'questions' => 0, 'credit' => 0.0, 'reussies' => 0];
        $bySkill[$it['skillId']]['questions']++;
        $bySkill[$it['skillId']]['credit'] += $credit($it);
        if ($it['solved']) $bySkill[$it['skillId']]['reussies']++;
    }
    $parCompetence = [];
    foreach ($bySkill as $s) {
        $taux = $s['questions'] ? $s['credit'] / $s['questions'] : 0.0;
        $parCompetence[] = $s + ['taux' => round($taux, 4), 'niveau' => levelFor($taux)];
    }
    usort($parCompetence, fn($a, $b) => $a['taux'] <=> $b['taux']);

    // Note. « Pas de note » ne se calcule pas : le professeur la lisait quand
    // même, à 10/20, sous un réglage qui la refusait.
    $note = null;
    $sur = null;
    if ($grading && !empty($grading['scale']) && ($grading['note'] ?? 'affichee') !== 'aucune') {
        $sur = (int) $grading['scale'];
        $pas = (float) ($grading['arrondi'] ?? 0.5);
        $note = round(($ratioPondere * $sur) / $pas) * $pas;
        $note = max(0, min($sur, round($note, 2)));
    }

    $total = count($questions);
    $reussies = count(array_filter($questions, fn($i) => $i['solved']));

    return [
        'runId' => $run['runId'],
        'pathId' => $run['pathId'],
        'pathName' => $run['pathName'],
        'mode' => $policy['mode'] ?? 'entrainement',
        'note' => $note,
        'sur' => $sur,
        'regle' => $grading ? $rule : null,
        'ratio' => $total ? $reussies / $total : 0.0,
        'ratioPondere' => round($ratioPondere, 4),
        'totalQuestions' => $total,
        'totalReussies' => $reussies,
        'premierEssai' => count(array_filter($questions, fn($i) => $i['firstTry'])),
        'jamaisPosees' => count(array_filter($questions, fn($i) => !empty($i['jamaisPosee']))),
        'tempsTotal' => (int) round(array_sum(array_column($questions, 'msElapsed')) / 1000),
        'parEtape' => $parEtape,
        'parCompetence' => $parCompetence,
        'aRetravailler' => array_values(array_map(
            fn($i) => [
                'questionText' => $i['questionText'],
                'attendu' => $i['expected'],
                'donne' => $i['given'],
                'skillId' => $i['skillId'],
                'diagnostic' => $i['misconception'],
                'essais' => $i['tries'],
                'resolue' => $i['solved'],
            ],
            array_filter($items, fn($i) => !$i['solved'] || !$i['firstTry'])
        )),
    ];
}
