<?php
declare(strict_types=1);

/**
 * L'ERREUR FRÉQUENTE DE L'HEURE — ce que le direct montre sous son résumé.
 *
 * Rémy, devant la maquette du direct : la ligne « Erreur fréquente : −3 + 5 =
 * −8 (6 élèves) · la poser à tous ». Puis, interrogé sur le seuil : « Ok » —
 * À PARTIR DE TROIS ÉLÈVES. Une erreur que deux élèves font est leur affaire,
 * et la fiche de chacun la montre déjà ; à trois, c'est une explication au
 * tableau qui manque.
 *
 * DEUX FAÇONS D'ÊTRE « LA MÊME ERREUR » :
 *   · l'exercice la nomme (`misconception`, par exemple « signe inversé » dans
 *     l'addition des relatifs) : six élèves qui inversent le signe font la même
 *     erreur, même si chacun avait ses nombres ;
 *   · sinon, la même question et la même réponse fausse, mot pour mot.
 *
 * ON COMPTE DES ÉLÈVES, PAS DES ESSAIS : un élève qui se trompe dix fois n'est
 * pas une classe qui se trompe.
 */

const ERREUR_FREQUENTE_SEUIL = 3;
const ERREUR_FREQUENTE_FENETRE = 900;   // secondes : le quart d'heure qui vient de passer
const ERREUR_FREQUENTE_ESSAIS = 400;    // au plus, les plus récents : le battement reste léger

/**
 * Regroupe des essais faux. Pure : éprouvée par tools/testApi.php sans base.
 *
 * @param array $essais [{eleve, exerciseId, misconception?, questionText, given, expected}]
 * @return array|null   {exerciseId, eleves, exemple:{question, donne, attendu}, nommee}
 */
function erreurLaPlusFrequente(array $essais, int $seuil = ERREUR_FREQUENTE_SEUIL): ?array
{
    $groupes = [];
    foreach ($essais as $e) {
        $exo = (string) ($e['exerciseId'] ?? '');
        $eleve = (string) ($e['eleve'] ?? '');
        if ($exo === '' || $eleve === '') continue;
        $mc = trim((string) ($e['misconception'] ?? ''));
        $question = trim((string) ($e['questionText'] ?? ''));
        $donne = is_scalar($e['given'] ?? null) ? trim((string) $e['given']) : '';
        if ($mc === '' && ($question === '' || $donne === '')) continue;
        $cle = $mc !== '' ? "$exo|m|$mc" : "$exo|q|$question|$donne";
        if (!isset($groupes[$cle])) {
            $groupes[$cle] = ['exerciseId' => $exo, 'nommee' => $mc !== '' ? $mc : null,
                'eleves' => [], 'exemple' => null];
        }
        $groupes[$cle]['eleves'][$eleve] = true;
        // L'EXEMPLE EST LE PLUS RÉCENT (les essais arrivent du plus ancien au
        // plus récent) : c'est celui qu'on vient de voir passer.
        if ($question !== '' && $donne !== '') {
            $attendu = $e['expected'] ?? null;
            $groupes[$cle]['exemple'] = ['question' => mb_substr($question, 0, 160),
                'donne' => mb_substr($donne, 0, 60),
                'attendu' => is_scalar($attendu) ? mb_substr((string) $attendu, 0, 60) : null];
        }
    }
    $meilleur = null;
    foreach ($groupes as $g) {
        $n = count($g['eleves']);
        if ($n < $seuil || !$g['exemple']) continue;
        if (!$meilleur || $n > $meilleur['eleves']) {
            $meilleur = ['exerciseId' => $g['exerciseId'], 'eleves' => $n,
                'nommee' => $g['nommee'], 'exemple' => $g['exemple']];
        }
    }
    return $meilleur;
}

/** Les essais faux de la classe dans le dernier quart d'heure, puis le regroupement. */
function erreurFrequenteDeLaClasse(string $classeId): ?array
{
    $depuis = (time() - ERREUR_FREQUENTE_FENETRE) * 1000;   // `ts` est en millisecondes (l'horloge de l'élève)
    $q = db()->prepare('SELECT e.student_id, e.payload FROM events e '
        . 'JOIN students s ON s.id = e.student_id '
        . "WHERE s.class_id = ? AND e.type = 'attempt' AND e.ts > ? "
        . 'ORDER BY e.ts DESC LIMIT ' . ERREUR_FREQUENTE_ESSAIS);
    $q->execute([$classeId, $depuis]);
    $essais = [];
    foreach (array_reverse($q->fetchAll()) as $l) {
        $p = json_decode((string) dechiffrer($l['payload']), true);
        if (!is_array($p) || !empty($p['correct']) || !empty($p['memoire'])) continue;
        $essais[] = ['eleve' => $l['student_id'], 'exerciseId' => $p['exerciseId'] ?? '',
            'misconception' => $p['misconception'] ?? null, 'questionText' => $p['questionText'] ?? '',
            'given' => $p['given'] ?? null, 'expected' => $p['expected'] ?? null];
    }
    return erreurLaPlusFrequente($essais);
}
