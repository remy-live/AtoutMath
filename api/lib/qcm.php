<?php
declare(strict_types=1);

/**
 * LE QCM DU PROFESSEUR — ce que le serveur sait, et que l'élève ne voit pas.
 *
 * Rémy, remarque 95 : « la possibilité de générer facilement un qcm pour un
 * prof et que ça puisse être noté » ; remarque 100 : « On reste connecté pas
 * de hors ligne ». LA CLÉ VIT ICI ET NULLE PART AILLEURS : le sujet part chez
 * l'élève sans elle, la copie revient, et c'est ce fichier qui la corrige.
 * Voir docs/qcm.md pour le chemin entier.
 */

/** Les trois façons de montrer la correction, de la plus sobre à la plus parlante. */
const QCM_MONTRER = ['rien', 'bonne', 'pourquoi'];
/** Ce qu'une faute coûte : rien (défaut), la moitié, ou toute la question. */
const QCM_PENALITES = [0.0, 0.5, 1.0];

/**
 * LE TEMPS PAR QUESTION, À LA SECONDE (remarque 108 : « qu'on puisse le
 * régler finement ») : 0, pas de chrono ; sinon de 5 s à 10 min. Des crans
 * tout faits (15, 30, 45, 60, 90) ne suffisaient pas.
 */
const QCM_CHRONO_MIN = 5;
const QCM_CHRONO_MAX = 600;

/** Un temps par question reçu, ramené dans les bornes ; 0 : pas de chrono. */
function qcmChronoValide($v): int
{
    $n = is_numeric($v) ? (int) round((float) $v) : 0;
    return $n <= 0 ? 0 : max(QCM_CHRONO_MIN, min(QCM_CHRONO_MAX, $n));
}

/**
 * LE TEMPS MAJORÉ D'UN ÉLÈVE (remarques 107 et 108), rangé tel quel dans
 * `students.temps_majore` : NULL, le temps de tous ; 'sans', pas de chrono ;
 * sinon un POURCENTAGE EN PLUS, de 1 à 300 — « 33 » pour le tiers-temps des
 * examens, « 50 », « 100 » pour le double, ou tout autre au pour-cent près.
 */
const TEMPS_MAJORE_MAX = 300;

/** Un temps majoré reçu : '' (aucun), 'sans', ou un pourcentage en chaîne ; null s'il n'a pas de sens. */
function tempsMajoreValide($v): ?string
{
    $t = trim((string) $v);
    if ($t === '' || $t === '0') return '';
    if ($t === 'sans') return 'sans';
    if (!preg_match('/^\d{1,3}$/', $t)) return null;
    $n = (int) $t;
    return ($n >= 1 && $n <= TEMPS_MAJORE_MAX) ? (string) $n : null;
}

/**
 * LE TEMPS PAR QUESTION QUE CET ÉLÈVE AURA, en secondes ; 0 : pas de chrono.
 *
 * CALCULÉ ICI, ET C'EST TOUT CE QUI PART : l'élève reçoit un nombre de
 * secondes, pas son « temps majoré » — rien sur son écran ne le distingue de
 * son voisin, sinon une barre qui se vide plus lentement. Le professeur qui
 * essaie son QCM a le temps de tous.
 */
function chronoDuQcmPour(array $qcm, ?array $eleve): int
{
    $base = (int) ($qcm['reglages']['chrono'] ?? 0);
    if ($base <= 0) return 0;
    $code = $eleve ? (string) ($eleve['temps_majore'] ?? '') : '';
    if ($code === 'sans') return 0;
    $enPlus = ctype_digit($code) ? min(TEMPS_MAJORE_MAX, (int) $code) : 0;
    return (int) ceil($base * (100 + $enPlus) / 100);
}

/** Un texte nettoyé : espaces resserrés, longueur bornée, jamais null. */
function qcmTexte($v, int $max): string
{
    $t = trim(preg_replace('/[ \t]+/u', ' ', (string) ($v ?? '')) ?? '');
    return mb_substr($t, 0, $max);
}

/**
 * VÉRIFIER CE QU'ENVOIE LE PROFESSEUR, et le ranger sous une seule forme.
 *
 * On ne range que ce qu'on saura relire : un QCM sans question, une question
 * sans bonne réponse, une proposition vide sont REFUSÉS avec une phrase qui
 * dit laquelle — l'écran les montre avant d'envoyer, et un QCM rangé à moitié
 * serait pire qu'un refus.
 *
 * @return array{qcm:?array, erreur:?string}
 */
function normaliserQcm(array $brut): array
{
    $titre = qcmTexte($brut['titre'] ?? '', 120);
    if ($titre === '') return ['qcm' => null, 'erreur' => 'Il faut un titre.'];
    $questions = [];
    foreach (array_values((array) ($brut['questions'] ?? [])) as $n => $q) {
        if (count($questions) >= 60) break;
        $num = $n + 1;
        $texte = qcmTexte(is_array($q) ? ($q['texte'] ?? '') : '', 1000);
        if ($texte === '') return ['qcm' => null, 'erreur' => "La question $num n'a pas d'énoncé."];
        $props = [];
        foreach (array_values((array) ($q['propositions'] ?? [])) as $p) {
            if (count($props) >= 8) break;
            $t = qcmTexte(is_array($p) ? ($p['texte'] ?? '') : '', 300);
            if ($t === '') continue;
            $props[] = ['texte' => $t, 'juste' => !empty($p['juste']),
                        'pourquoi' => qcmTexte($p['pourquoi'] ?? '', 300)];
        }
        if (count($props) < 2) {
            return ['qcm' => null, 'erreur' => "La question $num a besoin d'au moins deux propositions."];
        }
        if (!array_filter($props, fn ($p) => $p['juste'])) {
            return ['qcm' => null, 'erreur' => "La question $num n'a pas de bonne réponse."];
        }
        $points = (float) ($q['points'] ?? 1);
        $propre = [
            'texte' => $texte,
            'propositions' => $props,
            'explication' => qcmTexte($q['explication'] ?? '', 1000),
            'points' => ($points > 0 && $points <= 20) ? round($points * 2) / 2 : 1.0,
        ];
        // L'ORIGINE D'UNE QUESTION TIRÉE D'UN EXERCICE (remarque 103) : son
        // identifiant et son rang, rien d'autre. Elle ne part jamais chez
        // l'élève (`sujetDuQcm` ne la recopie pas) ; elle sert au sujet B
        // imprimé, qui reprend la même question avec d'autres nombres.
        $o = is_array($q['origine'] ?? null) ? $q['origine'] : null;
        if ($o && is_string($o['exo'] ?? null) && preg_match('/^[a-z0-9][a-z0-9-]{0,59}$/', $o['exo'])
            && is_numeric($o['index'] ?? null) && is_numeric($o['total'] ?? null)) {
            $propre['origine'] = ['exo' => $o['exo'], 'index' => max(0, min(999, (int) $o['index'])),
                                  'total' => max(1, min(999, (int) $o['total']))];
        }
        $questions[] = $propre;
    }
    if (!$questions) return ['qcm' => null, 'erreur' => 'Il faut au moins une question.'];
    $r = (array) ($brut['reglages'] ?? []);
    $penalite = (float) ($r['penalite'] ?? 0);
    $montrer = (string) ($r['montrer'] ?? 'pourquoi');
    // LE NOMBRE DE PROPOSITIONS ET « PLUSIEURS BONNES RÉPONSES » (remarques
    // 105 et 106 : « 4 par défaut. Et une option pour dire qu'il y a
    // plusieurs réponses »). Ce sont des réglages de COMPOSITION : la
    // correction ne les lit pas, elle lit la clé de chaque question.
    //
    // `plusieurs` NE PEUT PAS MENTIR : un QCM qui porte une question à
    // plusieurs bonnes réponses l'a, quoi qu'on envoie — l'élève y voit une
    // case carrée et le serveur y met une note partielle. Un QCM rangé avant
    // ce réglage le reçoit donc de ses questions, comme dans `reglagesDuQcm`
    // (js/core/qcm.js), et l'écran, lui, refuse d'enregistrer l'inverse.
    $nProps = (int) ($r['propositions'] ?? 4);
    // LE TEMPS PAR QUESTION, EN SECONDES (remarques 106 à 108) : 0, pas de
    // chrono — le réglage par défaut. En ligne seulement ; le papier l'ignore.
    $chrono = qcmChronoValide($r['chrono'] ?? 0);
    $avecPlusieurs = false;
    foreach ($questions as $q) {
        if (count(array_filter($q['propositions'], fn ($p) => !empty($p['juste']))) > 1) { $avecPlusieurs = true; break; }
    }
    return ['qcm' => [
        'titre' => $titre,
        'questions' => $questions,
        'reglages' => [
            'melange' => !empty($r['melange']),
            'penalite' => in_array($penalite, QCM_PENALITES, true) ? $penalite : 0.0,
            'montrer' => in_array($montrer, QCM_MONTRER, true) ? $montrer : 'pourquoi',
            'propositions' => in_array($nProps, [3, 4], true) ? $nProps : 4,
            'plusieurs' => $avecPlusieurs || !empty($r['plusieurs']),
            'chrono' => $chrono,
        ],
    ], 'erreur' => null];
}

/**
 * LA SIGNATURE D'UNE QUESTION : l'énoncé et les propositions, sans la casse ni
 * les espaces. La même que `signatureDe` dans js/core/qcm.js — c'est elle qui
 * dit « déjà dans ce QCM » à l'écran.
 */
function signatureQuestionQcm(array $q): string
{
    $n = fn ($t) => trim(preg_replace('/\s+/u', ' ', mb_strtolower((string) $t)) ?? '');
    $props = array_map(fn ($p) => $n($p['texte'] ?? ''), array_values(array_filter(
        (array) ($q['propositions'] ?? []), fn ($p) => trim((string) ($p['texte'] ?? '')) !== '')));
    return $n($q['texte'] ?? '') . '|' . implode('|', $props);
}

/** Un ordre tiré d'une graine, stable : la même élève revoit le même sujet. */
function qcmOrdre(int $n, string $graine): array
{
    $ordre = range(0, $n - 1);
    usort($ordre, fn ($a, $b) => strcmp(hash('sha256', "$graine|$a"), hash('sha256', "$graine|$b")));
    return $ordre;
}

/**
 * LE SUJET, SANS LA CLÉ. Ce qui part chez l'élève : les énoncés, les
 * propositions avec leur identifiant d'ORIGINE (la place qu'elles avaient chez
 * le professeur — l'identifiant ne dit donc rien de la bonne réponse), et si
 * la question attend plusieurs réponses : cela, l'élève doit le savoir
 * (Rémy : la case est carrée, et c'est écrit).
 *
 * MÉLANGÉ SEULEMENT SI LE RÉGLAGE LE DEMANDE (Rémy : « un réglage », le même
 * sujet par défaut). La graine est l'élève : il retrouve son ordre en
 * rechargeant, son voisin en a un autre.
 */
function sujetDuQcm(array $qcm, string $graine): array
{
    $melange = !empty($qcm['reglages']['melange']);
    $rangs = $melange ? qcmOrdre(count($qcm['questions']), "q|$graine") : array_keys($qcm['questions']);
    $questions = [];
    foreach ($rangs as $rang) {
        $q = $qcm['questions'][$rang];
        $ids = $melange ? qcmOrdre(count($q['propositions']), "p|$graine|$rang") : array_keys($q['propositions']);
        $bonnes = count(array_filter($q['propositions'], fn ($p) => $p['juste']));
        $questions[] = [
            'rang' => $rang,
            'texte' => $q['texte'],
            'points' => $q['points'],
            'plusieurs' => $bonnes > 1,
            'propositions' => array_map(fn ($id) => ['id' => $id, 'texte' => $q['propositions'][$id]['texte']], $ids),
        ];
    }
    return [
        'titre' => $qcm['titre'],
        'questions' => $questions,
        // LE « JE NE SAIS PAS » N'EXISTE QU'AVEC UNE PÉNALITÉ : sans elle, ne
        // rien cocher ne coûte déjà rien, et la case serait un bruit de plus.
        'penalite' => $qcm['reglages']['penalite'],
        'jeNeSaisPas' => $qcm['reglages']['penalite'] > 0,
    ];
}

/**
 * LE CRÉDIT D'UNE QUESTION — Rémy, remarques 97 et 100.
 *
 *   · une seule bonne réponse : juste → 1 ; faux → −pénalité ; rien coché ou
 *     « Je ne sais pas » → 0 ;
 *   · plusieurs : (bonnes cochées − fausses cochées) / nombre de bonnes,
 *     borné à [−pénalité, 1] — donc jamais sous zéro sans pénalité.
 *
 * Les identifiants inconnus sont ignorés : ce n'est pas à une copie trafiquée
 * de décider ce qui compte.
 *
 * @param array $choix  identifiants des propositions cochées, ou ['nsp']
 */
function creditDeQuestion(array $question, array $choix, float $penalite = 0.0): float
{
    if (in_array('nsp', $choix, true)) return 0.0;
    $props = $question['propositions'];
    $coches = [];
    foreach ($choix as $c) {
        if (is_int($c) || ctype_digit((string) $c)) {
            $i = (int) $c;
            if (isset($props[$i])) $coches[$i] = true;
        }
    }
    if (!$coches) return 0.0;
    $bonnes = array_keys(array_filter($props, fn ($p) => $p['juste']));
    $nb = count($bonnes);
    if ($nb === 1) {
        return (count($coches) === 1 && isset($coches[$bonnes[0]])) ? 1.0 : -$penalite;
    }
    $justes = count(array_filter(array_keys($coches), fn ($i) => $props[$i]['juste']));
    $fausses = count($coches) - $justes;
    return max(-$penalite, min(1.0, ($justes - $fausses) / $nb));
}

/**
 * CORRIGER UNE COPIE. `reponses` : rang d'origine → identifiants cochés.
 *
 * Ce qu'on renvoie dépend du réglage `montrer` : rien que juste/faux, la bonne
 * réponse, ou la bonne réponse avec le « pourquoi » de chaque proposition
 * fausse que l'élève a cochée, et l'explication de la question.
 */
function corrigerCopieQcm(array $qcm, array $reponses): array
{
    $penalite = (float) $qcm['reglages']['penalite'];
    $montrer = $qcm['reglages']['montrer'];
    $questions = [];
    $points = 0.0;
    $total = 0.0;
    foreach ($qcm['questions'] as $rang => $q) {
        $choix = array_values((array) ($reponses[$rang] ?? $reponses[(string) $rang] ?? []));
        $credit = creditDeQuestion($q, $choix, $penalite);
        $points += $credit * $q['points'];
        $total += $q['points'];
        $c = ['rang' => $rang, 'credit' => round($credit, 4), 'juste' => $credit >= 1.0, 'choix' => $choix];
        if ($montrer !== 'rien') {
            $c['bonnes'] = array_keys(array_filter($q['propositions'], fn ($p) => $p['juste']));
        }
        if ($montrer === 'pourquoi') {
            $pourquoi = [];
            foreach ($choix as $id) {
                $p = $q['propositions'][(int) $id] ?? null;
                if ($p && !$p['juste'] && $p['pourquoi'] !== '') $pourquoi[(string) (int) $id] = $p['pourquoi'];
            }
            $c['pourquoi'] = (object) $pourquoi;
            $c['explication'] = $q['explication'];
        }
        $questions[] = $c;
    }
    // LA NOTE NE DESCEND JAMAIS SOUS ZÉRO, même quand les fautes coûtent.
    return neutraliserCopie($qcm, ['questions' => $questions, 'points' => max(0.0, round($points, 2)), 'total' => $total]);
}

/** Les rangs des questions neutralisées de ce QCM. */
function rangsNeutralises(array $qcm): array
{
    return array_values(array_unique(array_map('intval', (array) ($qcm['reglages']['neutralisees'] ?? []))));
}

/**
 * NEUTRALISER, C'EST RETIRER UNE QUESTION DU BARÈME — après coup, pour tous.
 *
 * Remarque 101 (lot 3) : une question mal posée — deux bonnes réponses quand
 * on en attendait une, un énoncé ambigu — ne doit plus compter, et cela pour
 * TOUTES les copies, celles déjà rendues comprises. On ne touche pas à la
 * copie gardée : on la RELIT à travers la liste des questions neutralisées,
 * chaque fois qu'on la lit. Défaire la neutralisation rend donc la note
 * d'avant, sans rien avoir perdu.
 *
 * La question reste dans la copie, marquée : l'élève la voit, et lit
 * pourquoi elle ne compte pas. Les points et le total se recalculent sur les
 * autres.
 */
function neutraliserCopie(array $qcm, array $corrige): array
{
    $neutres = rangsNeutralises($qcm);
    if (!$neutres) return $corrige;
    $points = 0.0;
    $total = 0.0;
    foreach ($corrige['questions'] ?? [] as $i => $q) {
        $rang = (int) ($q['rang'] ?? -1);
        $pts = (float) ($qcm['questions'][$rang]['points'] ?? 1);
        if (in_array($rang, $neutres, true)) {
            $corrige['questions'][$i]['neutralisee'] = true;
            continue;
        }
        $points += (float) ($q['credit'] ?? 0) * $pts;
        $total += $pts;
    }
    $corrige['points'] = max(0.0, round($points, 2));
    $corrige['total'] = $total;
    return $corrige;
}

/**
 * LE BILAN D'UN QCM POUR UNE CLASSE, PROPOSITION PAR PROPOSITION.
 *
 * L'étude du QCM (docs/audit-2026-12.md, partie H) : « Question par question,
 * la répartition des choix : A 3 · B 17 ✓ · C 6, et sous la proposition
 * fausse la plus choisie : 6 élèves ont choisi C : tu as additionné les
 * dénominateurs ». C'est ce qui dit QUELLE erreur reprendre au tableau, et
 * aucun nombre de réussite ne le dit.
 *
 * Les copies sont celles que le serveur a gardées (la première de chaque
 * élève) : ce sont elles qui font la note, ce sont elles qu'on compte.
 *
 * @param array $qcm     le QCM rangé (avec sa clé : c'est le professeur qui lit)
 * @param array $copies  les corrections gardées, une par élève
 */
function bilanDUnQcm(array $qcm, array $copies): array
{
    $questions = [];
    foreach ($qcm['questions'] as $rang => $q) {
        $questions[$rang] = [
            'rang' => $rang, 'texte' => $q['texte'], 'points' => $q['points'],
            'propositions' => array_map(fn ($p, $id) => ['id' => $id, 'texte' => $p['texte'],
                'juste' => $p['juste'], 'pourquoi' => $p['pourquoi'], 'n' => 0],
                $q['propositions'], array_keys($q['propositions'])),
            'copies' => 0, 'vides' => 0, 'nsp' => 0, 'credit' => 0.0,
            'neutralisee' => in_array((int) $rang, rangsNeutralises($qcm), true),
        ];
    }
    $points = 0.0;
    $total = 0.0;
    foreach ($copies as $c) {
        // CHAQUE COPIE RELUE À TRAVERS LES NEUTRALISATIONS : la moyenne de la
        // classe est celle des notes que les élèves lisent.
        $c = neutraliserCopie($qcm, $c);
        $points += (float) ($c['points'] ?? 0);
        $total = (float) ($c['total'] ?? $total);
        foreach ($c['questions'] ?? [] as $cq) {
            $rang = (int) ($cq['rang'] ?? -1);
            if (!isset($questions[$rang])) continue;
            $questions[$rang]['copies']++;
            $questions[$rang]['credit'] += (float) ($cq['credit'] ?? 0);
            $choix = (array) ($cq['choix'] ?? []);
            if (!$choix) $questions[$rang]['vides']++;
            foreach ($choix as $id) {
                if ($id === 'nsp') { $questions[$rang]['nsp']++; continue; }
                $i = (int) $id;
                if (isset($questions[$rang]['propositions'][$i])) $questions[$rang]['propositions'][$i]['n']++;
            }
        }
    }
    foreach ($questions as &$q) {
        $q['reussite'] = $q['copies'] ? round($q['credit'] / $q['copies'], 3) : null;
        unset($q['credit']);
    }
    unset($q);
    $n = count($copies);
    return ['id' => $qcm['id'] ?? null, 'titre' => $qcm['titre'] ?? '', 'copies' => $n,
            'moyenne' => $n ? round($points / $n, 2) : null, 'total' => $total,
            'questions' => array_values($questions)];
}
