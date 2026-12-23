<?php
declare(strict_types=1);

/**
 * LE PETIT SERVEUR DES PROBLÈMES EN ÉQUIPE — à part, et qui s'efface.
 *
 * Rémy : « j'aimerai que tu me le fasses à part pour voir ». Il ne touche donc
 * NI à la base du logiciel, NI à ses comptes : une partie est UN fichier, dans
 * `equipe/data/`, effacé au bout de douze heures ou d'un clic du professeur.
 *
 * IL NE CONNAÎT AUCUNE RÈGLE DU JEU. Il range les gestes de chaque équipe dans
 * l'ordre et les redonne ; les règles sont dans `js/partie.js`, une seule fois.
 * Il vérifie en revanche la FORME de chaque geste : une carte, un nombre, un
 * calcul en chiffres. Aucun texte libre ne passe — c'est la promesse « pas de
 * chat », et elle se tient ici, pas dans l'écran.
 *
 * CE QU'IL GARDE D'UN ÉLÈVE : le prénom qu'il a tapé, et ses gestes de la partie.
 */

const DUREE_DE_VIE = 43200;        // douze heures
const MAX_PARTIES = 150;
const MAX_ELEVES = 40;
const MAX_GESTES = 900;
// Sans nouvelles pendant vingt secondes : connexion perdue. La sonde l'abrège.
define('SECONDES_ABSENT', max(3, (int) (getenv('EQUIPE_ABSENT') ?: 20)));
const GARDE = "<?php http_response_code(404); exit; ?>\n";
const LETTRES = 'BCDFGHJKLMNPRSTVWXZ';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function rendre(array $d, int $statut = 200): void
{
    http_response_code($statut);
    echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function refuser(string $erreur, string $message, int $statut = 400): void
{
    rendre(['erreur' => $erreur, 'message' => $message], $statut);
}

function dossier(): string
{
    // Les épreuves rangent ailleurs, pour ne pas écrire dans le dossier du site.
    $d = getenv('EQUIPE_DATA') ?: __DIR__ . '/data';
    if (!is_dir($d) && !@mkdir($d, 0700, true) && !is_dir($d)) {
        refuser('dossier', "Le dossier equipe/data ne peut pas être créé : vérifiez les droits d'écriture.", 500);
    }
    // DEUX SERRURES. Le `.htaccess` refuse le dossier ; et chaque partie commence
    // par une ligne PHP qui répond 404, au cas où le premier ne serait pas lu.
    if (!is_file("$d/.htaccess")) {
        @file_put_contents("$d/.htaccess", "Require all denied\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
    }
    return $d;
}

function chemin(string $code): string
{
    if (!preg_match('/^[' . LETTRES . ']{4}$/', $code)) refuser('code', 'Ce code a quatre lettres.', 404);
    return dossier() . "/$code.php";
}

function menage(): int
{
    $reste = 0;
    foreach (glob(dossier() . '/????.php') ?: [] as $f) {
        if (@filemtime($f) < time() - DUREE_DE_VIE) @unlink($f); else $reste++;
    }
    return $reste;
}

/**
 * OUVRIR, CHANGER, RANGER — sous un seul verrou.
 *
 * Trois élèves d'une équipe touchent leur écran dans la même seconde : sans
 * verrou, chacun relirait la partie d'AVANT et effacerait le geste des deux
 * autres. On garde donc le fichier fermé de la lecture à l'écriture.
 *
 * @param callable(array&):array $faire rend la réponse ; pose `$p['_change']` pour écrire
 */
function avecLaPartie(string $code, callable $faire): void
{
    $f = @fopen(chemin($code), 'r+');
    if (!$f) refuser('inconnue', 'Aucune partie ne porte ce code.', 404);
    if (!flock($f, LOCK_EX)) refuser('occupe', 'Le serveur est occupé, je réessaie.', 503);
    $texte = (string) stream_get_contents($f);
    $p = json_decode(substr($texte, strlen(GARDE)), true);
    if (!is_array($p)) refuser('abimee', 'Cette partie ne se lit plus. Créez-en une autre.', 500);
    $reponse = $faire($p);
    if (!empty($p['_change'])) {
        unset($p['_change']);
        $neuf = GARDE . json_encode($p, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        rewind($f);
        fwrite($f, $neuf);
        ftruncate($f, strlen($neuf));
        fflush($f);
    }
    flock($f, LOCK_UN);
    fclose($f);
    rendre($reponse);
}

function secondes(array $p): int
{
    return $p['debut'] ? max(0, time() - $p['debut']) : 0;
}

/** L'équipe d'un élève, ou -1. */
function equipeDe(array $p, string $id): int
{
    foreach ($p['equipes'] as $i => $e) if (in_array($id, $e['membres'], true)) return $i;
    return -1;
}

function ajouter(array &$p, int $i, string $qui, string $quoi, mixed $avec = null): void
{
    if (count($p['equipes'][$i]['gestes']) >= MAX_GESTES) return;
    $p['equipes'][$i]['gestes'][] = [secondes($p), $qui, $quoi, $avec];
    $p['_change'] = true;
}

/** Note qui est là, et écrit dans le journal de l'équipe les départs et les retours. */
function presences(array &$p, ?string $moi): void
{
    $t = time();
    if ($moi !== null) {
        $e = &$p['eleves'][$moi];
        // ON N'ÉCRIT PAS À CHAQUE BATTEMENT : cinq secondes de grain suffisent
        // pour un seuil à vingt, et divisent les écritures par trois. Le quart du
        // seuil, et non « 5 » : avec un seuil abrégé, un élève bien là passait
        // pour parti entre deux notes.
        if ($t - $e['vu'] >= intdiv(SECONDES_ABSENT, 4)) { $e['vu'] = $t; $p['_change'] = true; }
        unset($e);
    }
    if ($p['phase'] !== 'jeu' || $p['pause']) return;
    foreach ($p['equipes'] as $i => $eq) {
        foreach ($eq['membres'] as $id) {
            $loin = $t - ($p['eleves'][$id]['vu'] ?? 0) > SECONDES_ABSENT;
            $dit = in_array($id, $eq['loin'] ?? [], true);
            if ($loin && !$dit) {
                $p['equipes'][$i]['loin'][] = $id;
                ajouter($p, $i, $id, 'parti');
            } elseif (!$loin && $dit) {
                $p['equipes'][$i]['loin'] = array_values(array_diff($p['equipes'][$i]['loin'], [$id]));
                ajouter($p, $i, $id, 'revenu');
            }
        }
    }
}

/** Ce qu'un élève a le droit de voir : son équipe, et rien des autres. */
function vueEleve(array $p, string $moi, int $depuis, int $manche): array
{
    $v = ['phase' => $p['phase'], 'pause' => $p['pause'], 'mode' => $p['mode'], 'manche' => $p['manche'],
        't' => secondes($p), 'moi' => ['id' => $moi, 'p' => $p['eleves'][$moi]['p']], 'nb' => count($p['eleves'])];
    $i = equipeDe($p, $moi);
    if ($p['phase'] === 'salon' || $i < 0) return $v;
    $eq = $p['equipes'][$i];
    if ($manche !== $p['manche']) $depuis = 0;
    $v['equipe'] = ['i' => $i, 'pb' => $p['pb'], 'graine' => $p['graine'] + $i * 7919,
        'membres' => array_map(fn ($id) => ['id' => $id, 'p' => $eq['noms'][$id]], $eq['membres']),
        'gestes' => array_slice($eq['gestes'], $depuis), 'depuis' => $depuis];
    return $v;
}

function vueProf(array $p, array $depuis, int $manche): array
{
    $t = time();
    $eleves = [];
    foreach ($p['eleves'] as $id => $e) {
        $eleves[] = ['id' => (string) $id, 'p' => $e['p'], 'niv' => $e['niv'], 'la' => $t - $e['vu'] <= SECONDES_ABSENT];
    }
    $memes = $manche === $p['manche'];
    return ['code' => $p['code'], 'phase' => $p['phase'], 'pause' => $p['pause'], 'mode' => $p['mode'], 'manche' => $p['manche'],
        'pb' => $p['pb'], 'graine' => $p['graine'], 't' => secondes($p), 'eleves' => $eleves,
        'equipes' => array_map(function ($eq, $i) use ($p, $depuis, $memes) {
            $n = $memes ? max(0, (int) ($depuis[$i] ?? 0)) : 0;
            return ['membres' => array_map(fn ($id) => ['id' => $id, 'p' => $eq['noms'][$id]], $eq['membres']),
                'depuis' => $n, 'gestes' => array_slice($eq['gestes'], $n)];
        }, $p['equipes'], array_keys($p['equipes']))];
}

/** Un geste n'est accepté que s'il a EXACTEMENT la forme attendue. */
function gesteValable(string $quoi, mixed $a): bool
{
    return match ($quoi) {
        'poser' => is_string($a) && preg_match('/^[a-z0-9]{1,12}$/', $a) === 1,
        'demander', 'oui' => is_int($a) && $a >= 0 && $a < 10000,
        'non' => is_array($a) && count($a) === 2 && is_int($a[0] ?? null) && is_int($a[1] ?? null) && $a[1] >= 0 && $a[1] < 10,
        'proposer' => is_array($a) && count($a) === 2 && is_string($a[0] ?? null) && is_string($a[1] ?? null)
            && preg_match('/^[0-9,+−×÷()]{1,40}$/u', $a[0]) === 1 && preg_match('/^\d{1,8}(,\d{1,3})?$/', $a[1]) === 1,
        'main' => $a === null,
        default => false
    };
}

function prenomPropre(mixed $t): string
{
    $t = trim((string) preg_replace('/\s+/u', ' ', is_string($t) ? $t : ''));
    $t = (string) preg_replace("/[^\\p{L}\\p{M} .'’-]/u", '', $t);
    return mb_substr($t, 0, 16);
}

function eleveReconnu(array $p, array $c): string
{
    foreach ($p['eleves'] as $id => $e) if (hash_equals($e['jeton'], (string) ($c['jeton'] ?? ''))) return (string) $id;
    refuser('jeton', 'Tu n\'es plus dans cette partie. Entre de nouveau ton prénom.', 403);
}

function reserveAuProf(array $p, array $c): void
{
    if (!hash_equals($p['cle'], (string) ($c['cle'] ?? ''))) refuser('cle', 'Cette partie n\'est pas la vôtre.', 403);
}

// ─── La demande ──────────────────────────────────────────────────────────────

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') refuser('methode', 'Cette adresse ne se visite pas.', 405);
$brut = (string) file_get_contents('php://input', false, null, 0, 30000);
$c = json_decode($brut, true);
if (!is_array($c)) refuser('corps', 'Demande illisible.');
$ordre = is_string($c['ordre'] ?? null) ? $c['ordre'] : '';
$code = strtoupper(is_string($c['code'] ?? null) ? $c['code'] : '');

if ($ordre === 'creer') {
    if (menage() >= MAX_PARTIES) refuser('plein', 'Trop de parties ouvertes en même temps. Réessayez plus tard.', 503);
    for ($k = 0; $k < 40; $k++) {
        $code = '';
        for ($i = 0; $i < 4; $i++) $code .= LETTRES[random_int(0, strlen(LETTRES) - 1)];
        // « x » : refuse d'ouvrir si le code sert déjà — sans se demander avant.
        $f = @fopen(chemin($code), 'x');
        if (!$f) continue;
        $p = ['code' => $code, 'cle' => bin2hex(random_bytes(12)), 'phase' => 'salon', 'pause' => false, 'mode' => 'silence',
            'manche' => 0, 'pb' => 'chambre', 'graine' => 1, 'debut' => 0, 'eleves' => new stdClass(), 'equipes' => [], 'suivant' => 1];
        fwrite($f, GARDE . json_encode($p, JSON_UNESCAPED_UNICODE));
        fclose($f);
        rendre(['code' => $code, 'cle' => $p['cle']]);
    }
    refuser('plein', 'Aucun code libre. Réessayez.', 503);
}

if ($ordre === 'entrer') {
    $prenom = prenomPropre($c['prenom'] ?? '');
    if ($prenom === '') refuser('prenom', 'Écris ton prénom.');
    avecLaPartie($code, function (array &$p) use ($prenom): array {
        $jeton = bin2hex(random_bytes(12));
        // LE MÊME PRÉNOM, DONT LA TABLETTE NE RÉPOND PLUS : c'est lui qui revient,
        // sur une autre machine peut-être. Il reprend sa place et ses cartes.
        foreach ($p['eleves'] as $id => $e) {
            if (mb_strtolower($e['p']) !== mb_strtolower($prenom)) continue;
            if (time() - $e['vu'] <= SECONDES_ABSENT) refuser('pris', 'Ce prénom est déjà pris. Ajoute la première lettre de ton nom.', 409);
            $p['eleves'][$id]['jeton'] = $jeton;
            $p['eleves'][$id]['vu'] = time();
            $p['_change'] = true;
            return ['id' => (string) $id, 'jeton' => $jeton];
        }
        if (count($p['eleves']) >= MAX_ELEVES) refuser('plein', 'Cette partie est complète.', 409);
        $id = 'e' . $p['suivant']++;
        $p['eleves'][$id] = ['p' => $prenom, 'jeton' => $jeton, 'niv' => 1, 'vu' => time()];
        $p['_change'] = true;
        return ['id' => $id, 'jeton' => $jeton];
    });
}

if ($ordre === 'etat' || $ordre === 'agir') {
    avecLaPartie($code, function (array &$p) use ($c, $ordre): array {
        $moi = eleveReconnu($p, $c);
        presences($p, $moi);
        $manche = (int) ($c['manche'] ?? -1);
        if ($ordre === 'agir') {
            $i = equipeDe($p, $moi);
            $quoi = is_string($c['quoi'] ?? null) ? $c['quoi'] : '';
            $avec = $c['avec'] ?? null;
            if (!gesteValable($quoi, $avec)) refuser('geste', 'Geste refusé.');
            // Un geste parti juste avant la pause, ou pour la manche d'avant : on
            // l'oublie sans bruit, et la réponse remet l'écran à jour.
            if ($i >= 0 && $p['phase'] === 'jeu' && !$p['pause'] && $manche === $p['manche']) ajouter($p, $i, $moi, $quoi, $avec);
        }
        return vueEleve($p, $moi, max(0, (int) ($c['depuis'] ?? 0)), $manche);
    });
}

if ($ordre === 'prof') {
    avecLaPartie($code, function (array &$p) use ($c): array {
        reserveAuProf($p, $c);
        presences($p, null);
        $a = is_array($c['avec'] ?? null) ? $c['avec'] : [];
        $id = is_string($a['id'] ?? null) ? $a['id'] : '';
        switch ($c['quoi'] ?? '') {
            case 'etat':
                break;
            case 'niveau':
                if (isset($p['eleves'][$id])) { $p['eleves'][$id]['niv'] = max(0, min(2, (int) ($a['niv'] ?? 1))); $p['_change'] = true; }
                break;
            case 'retirer':
                if ($p['phase'] === 'salon' && isset($p['eleves'][$id])) { unset($p['eleves'][$id]); $p['_change'] = true; }
                break;
            case 'lancer':
                $equipes = [];
                $vus = [];
                foreach (is_array($a['equipes'] ?? null) ? $a['equipes'] : [] as $e) {
                    $m = [];
                    foreach (is_array($e) ? $e : [] as $x) {
                        if (is_string($x) && isset($p['eleves'][$x]) && !isset($vus[$x])) { $m[] = $x; $vus[$x] = true; }
                    }
                    // LE PRÉNOM EST RECOPIÉ DANS L'ÉQUIPE : un élève retiré ensuite
                    // garde un nom dans le journal de ceux qui ont joué avec lui.
                    if ($m) $equipes[] = ['membres' => $m, 'noms' => array_combine($m, array_map(fn ($x) => $p['eleves'][$x]['p'], $m)), 'gestes' => [], 'loin' => []];
                }
                if (!$equipes) refuser('equipes', 'Il faut au moins une équipe.');
                $p['equipes'] = array_slice($equipes, 0, 13);
                $p['pb'] = preg_match('/^[a-z]{2,12}$/', (string) ($a['pb'] ?? '')) ? $a['pb'] : 'chambre';
                $p['mode'] = ($a['mode'] ?? '') === 'voix' ? 'voix' : 'silence';
                $p['graine'] = random_int(1, 1000000);
                $p['manche']++;
                $p['debut'] = time();
                $p['phase'] = 'jeu';
                $p['pause'] = false;
                $p['_change'] = true;
                break;
            case 'pause':
                // L'HORLOGE S'ARRÊTE AVEC LA PARTIE : on repousse le début d'autant,
                // sinon la pause compterait comme de l'inactivité.
                $oui = !empty($a['oui']);
                if ($oui && !$p['pause']) $p['arret'] = time();
                if (!$oui && $p['pause'] && !empty($p['arret'])) $p['debut'] += time() - $p['arret'];
                $p['pause'] = $oui;
                $p['_change'] = true;
                break;
            case 'indice':
            case 'signe':
                $i = (int) ($a['i'] ?? -1);
                if (isset($p['equipes'][$i]) && $p['phase'] === 'jeu') {
                    if ($c['quoi'] === 'indice') ajouter($p, $i, 'prof', 'indice');
                    elseif (in_array($id, $p['equipes'][$i]['membres'], true)) ajouter($p, $i, $id, 'signe');
                }
                break;
            case 'finir':
                $p['phase'] = 'fini';
                $p['pause'] = false;
                $p['_change'] = true;
                break;
            case 'salon':
                $p['phase'] = 'salon';
                $p['pause'] = false;
                $p['equipes'] = [];
                $p['_change'] = true;
                break;
            case 'effacer':
                @unlink(chemin($p['code']));
                return ['efface' => true];
            default:
                refuser('ordre', 'Ordre inconnu.');
        }
        return vueProf($p, is_array($c['depuis'] ?? null) ? $c['depuis'] : [], (int) ($c['manche'] ?? -1));
    });
}

refuser('ordre', 'Ordre inconnu.');
