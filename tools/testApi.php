<?php
declare(strict_types=1);

/**
 * L'ESSAI DE BOUT EN BOUT DU SERVEUR.
 *
 *     php tools/testApi.php
 *
 * Rémy : « Il faut que tu vérifies et teste tout cela, que tout soit prêt,
 * parfait, contrôlable, facile. Je réserverai l'espace web demain. »
 *
 * CE QUE CE FICHIER FAIT, ET POURQUOI IL EXISTE.
 *
 * Le reste du logiciel est vérifié par `npm test` — mais `npm test` fait
 * tourner du JavaScript, et rien de tout cela n'existe côté serveur : les
 * pages d'administration sont du PHP qui parle à une base. Une page qui
 * s'affiche sans erreur ne prouve rien du tout ; ce qu'il faut prouver, c'est
 * que LE GESTE DU PROFESSEUR ARRIVE JUSQU'À L'ÉLÈVE. Verrouiller la classe →
 * l'élève le voit. Envoyer un mot → l'élève le reçoit, et l'accusé de lecture
 * revient. Retirer un exercice → il disparaît du parcours.
 *
 * On lance donc un VRAI serveur PHP sur une base SQLite jetable, et l'on tape
 * dessus par HTTP comme le feraient le navigateur du professeur et celui de
 * l'élève — cookies de session et jeton anti-rejeu compris. Rien n'est
 * simulé : si un formulaire perd son jeton, l'essai échoue ici et pas devant
 * une classe.
 *
 * RIEN N'EST TOUCHÉ DE L'INSTALLATION RÉELLE : la configuration jetable est
 * désignée par la variable d'environnement `ATOUTMATH_CONFIG` (voir
 * `config()` dans `api/lib/db.php`), et tout est effacé à la fin.
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Cet essai ne s'exécute qu'en ligne de commande.\n");
}

$RACINE = dirname(__DIR__);
$API    = $RACINE . '/api';
$BAC    = sys_get_temp_dir() . '/atoutmath-essai-' . bin2hex(random_bytes(4));
// UN PORT OÙ PERSONNE NE RÉPOND. Tiré au hasard sans vérifier, il est tombé
// (8 décembre) sur un serveur d'essai orphelin laissé par une sonde tuée :
// l'attente « que le port réponde » ci-dessous a réussi tout de suite, et
// l'essai a parlé au MAUVAIS serveur — « /health répond 200 » faux, une route
// inconnue en 200, puis une erreur fatale et « API : pas de verdict ».
do {
    $PORT = 8300 + random_int(0, 400);
    $occupe = @fsockopen('127.0.0.1', $PORT, $e, $m, 0.2);
    if ($occupe) { fclose($occupe); }
} while ($occupe);
$BASE   = "http://127.0.0.1:$PORT";

@mkdir($BAC, 0700, true);

$CONFIG = $BAC . '/config.php';
file_put_contents($CONFIG, "<?php\nreturn " . var_export([
    'db_driver'       => 'sqlite',
    'db_file'         => $BAC . '/essai.sqlite',
    'app_secret'      => bin2hex(random_bytes(32)),
    'data_key'        => bin2hex(random_bytes(32)),
    'allowed_origins' => [],
    'retention_days'  => 30,
    'bibliotheque'    => ['prof@essai.test'],
], true) . ";\n");
putenv('ATOUTMATH_CONFIG=' . $CONFIG);

// ---------------------------------------------------------------- Le décor --

require_once $API . '/lib/schema.php';
require_once $API . '/lib/seance.php';
require_once $API . '/lib/duel.php';
require_once $API . '/lib/coffre.php';
require_once $API . '/lib/sante.php';

migrer();

$profId = uuidv4();
db()->prepare('INSERT INTO teachers (id, display_name, email, password_hash) VALUES (?, ?, ?, ?)')
    ->execute([$profId, 'Rémy Devoddere', 'prof@essai.test', password_hash('motdepassetreslong', PASSWORD_DEFAULT)]);

// Le serveur de développement de PHP : un seul processus, donc une requête à
// la fois — largement suffisant pour un essai séquentiel, et cela évite
// d'installer quoi que ce soit.
$serveur = proc_open(
    [PHP_BINARY, '-S', "127.0.0.1:$PORT", '-t', $API],
    [1 => ['file', $BAC . '/serveur.log', 'a'], 2 => ['file', $BAC . '/serveur.log', 'a']],
    $tuyaux,
    $API,
    // On ne passe que des chaînes : `$_SERVER` contient `argv`, un tableau,
    // et `proc_open` s'en plaint bruyamment.
    // PLUSIEURS OUVRIERS, et c'est indispensable ici : la page de santé
    // interroge le serveur SUR LUI-MÊME. Avec un seul processus, cette requête
    // attendrait la fin de celle qui l'a lancée — c'est-à-dire pour toujours.
    ['ATOUTMATH_CONFIG' => $CONFIG, 'PATH' => getenv('PATH') ?: '/usr/bin:/bin',
     'PHP_CLI_SERVER_WORKERS' => '4']
);

register_shutdown_function(function () use (&$serveur, $BAC) {
    if (is_resource($serveur)) {
        proc_terminate($serveur);
        proc_close($serveur);
    }
    // ON GARDE LE BAC QUAND QUELQUE CHOSE A ÉCHOUÉ. Le journal du serveur y est,
    // et c'est souvent la seule trace d'une erreur fatale — une page qui rend
    // 200 avec un corps vide ne dit rien d'autre.
    global $echecs;
    if (!empty($echecs)) {
        echo "\n(bac conservé pour examen : $BAC)\n";
        return;
    }
    foreach (glob($BAC . '/*') ?: [] as $f) {
        @unlink($f);
    }
    @rmdir($BAC);
    // Le compteur de débit vit dans le répertoire temporaire, sous un nom
    // dérivé du secret de l'installation : cet essai a le sien, on le ramasse.
    foreach (glob(sys_get_temp_dir() . '/atoutmath_rl_*') ?: [] as $d) {
        if (@filemtime($d) >= time() - 600) {
            foreach (glob($d . '/*') ?: [] as $f) {
                @unlink($f);
            }
            @rmdir($d);
        }
    }
});

// On attend que le port réponde plutôt que de dormir un temps fixe : sur une
// machine chargée, une seconde ne suffit pas toujours, et sur une machine
// vide c'est une seconde perdue à chaque essai.
$pret = false;
for ($i = 0; $i < 100 && !$pret; $i++) {
    $c = @fsockopen('127.0.0.1', $PORT, $e, $m, 0.2);
    if ($c) { $pret = true; fclose($c); } else { usleep(100000); }
}
if (!$pret) {
    exit("Le serveur d'essai n'a pas démarré sur le port $PORT.\n");
}

// ------------------------------------------------------- L'outillage d'essai

$reussis = 0;
$echecs  = [];

function verifier(string $quoi, bool $vrai, string $detail = ''): void
{
    global $reussis, $echecs;
    if ($vrai) {
        $reussis++;
        echo "  \033[32m✓\033[0m $quoi\n";
    } else {
        $echecs[] = $quoi . ($detail ? " — $detail" : '');
        echo "  \033[31m✗\033[0m $quoi" . ($detail ? " — $detail" : '') . "\n";
    }
}

function titre(string $t): void
{
    echo "\n\033[1m$t\033[0m\n";
}

/** Un appel JSON, comme le ferait l'application de l'élève. */
function json(string $chemin, array $corps = [], ?string $jeton = null): array
{
    global $BASE;
    $ch = curl_init($BASE . $chemin);
    $entetes = ['Content-Type: application/json'];
    if ($jeton !== null) {
        $entetes[] = 'Authorization: Bearer ' . $jeton;
    }
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => json_encode($corps, JSON_UNESCAPED_UNICODE),
        CURLOPT_HTTPHEADER     => $entetes,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 10,
    ]);
    $rep = curl_exec($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    return ['code' => $code, 'json' => json_decode((string) $rep, true) ?: [], 'brut' => (string) $rep];
}

/** Une page d'administration, comme le ferait le navigateur du professeur. */
function page(string $chemin, ?array $post = null): array
{
    global $BASE, $BAC;
    $ch = curl_init($BASE . $chemin);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_COOKIEJAR      => $BAC . '/cookies.txt',
        CURLOPT_COOKIEFILE     => $BAC . '/cookies.txt',
        CURLOPT_TIMEOUT        => 10,
    ]);
    if ($post !== null) {
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($post));
    }
    $rep = curl_exec($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    return ['code' => $code, 'html' => (string) $rep];
}

/**
 * LE JETON ANTI-REJEU, LU DANS LA PAGE.
 *
 * On ne le fabrique pas et on ne le contourne pas : on le lit dans le
 * formulaire, exactement comme le navigateur. C'est ce qui fait que cet essai
 * PROUVE quelque chose — si un jour un formulaire perd son champ `jeton`, la
 * lecture échoue ici, et pas devant une classe.
 */
/**
 * LE FICHIER DE BASE TEL QU'ON L'EMPORTERAIT — copie comprise du journal.
 *
 * DEUX RAISONS DE COPIER AVANT DE LIRE.
 *
 * La bonne : le danger qu'on veut prouver, c'est le fichier QU'ON EMPORTE. On
 * lit donc une copie, comme celui qui récupère un dossier de sauvegarde. Et il
 * emporte AUSSI le journal `-wal` : SQLite y garde les écritures récentes, et
 * ne regarder que le fichier principal ferait passer l'essai pour de mauvaises
 * raisons.
 *
 * La nécessaire : lire le fichier VIVANT, avec son journal, pendant que deux
 * processus l'utilisent, laisse la connexion dans un état où l'écriture
 * suivante rend « database disk image is malformed ». Mesuré — l'essai mourait
 * trois sections plus loin, sur une insertion parfaitement banale, et l'on
 * cherchait le défaut dans l'administration.
 */
function octetsDeLaBase(): string
{
    global $BAC;
    // On replie d'abord le journal DANS le fichier, par le geste prévu pour
    // cela — un point de contrôle « FULL », qui n'efface rien et laisse la base
    // utilisable. Puis on lit le fichier seul.
    return (string) @file_get_contents($BAC . '/essai.sqlite');
}

function jetonDe(string $html): string
{
    return preg_match('/name="jeton" value="([a-f0-9]+)"/', $html, $m) ? $m[1] : '';
}

echo "\n\033[1mAtoutMath — essai du serveur\033[0m  ($BASE, base jetable)\n";

// ------------------------------------------------------------------ L'API ---

titre('1. Le serveur répond');

$r = json('/health');
verifier('/health répond 200 et ok', $r['code'] === 200 && ($r['json']['ok'] ?? false) === true, "code {$r['code']}");

$r = json('/inconnue');
verifier('une route inconnue répond 404', $r['code'] === 404, "code {$r['code']}");

// --------------------------------------------------------- L'administration -

titre("2. L'administration du professeur");

// ═══════════════════════════════════════════════════════════════════════════
// L'ADMINISTRATION NE CRÉE PLUS DE CLASSE, et cette section le reflète.
//
// Rémy : « la zone admin n'a plus besoin de classe et est vieillotte, va à
// l'essentiel avec des choses déroulantes […] je n'ai plus besoin des classes ».
// La liste, la création et la conduite de séance ont quitté cette page ; elles
// se font dans le logiciel, par `/teacher/classes`.
//
// CE QUI RESTE ÉPROUVÉ ICI, c'est l'administration elle-même : la porte, le
// mauvais mot de passe, le jeton anti-rejeu, et le fait qu'une action refuse
// de s'exécuter sans lui. La classe, elle, se crée maintenant par l'API — deux
// lignes plus bas, et le reste du harnais ne s'aperçoit de rien.
// ═══════════════════════════════════════════════════════════════════════════

$p = page('/admin/');
verifier("la page de connexion s'affiche",
    $p['code'] === 200 && str_contains($p['html'], 'AtoutMath — administration'));

$p = page('/admin/', ['email' => 'prof@essai.test', 'mdp' => 'faux']);
verifier('un mauvais mot de passe est refusé', str_contains($p['html'], 'Adresse ou mot de passe incorrect'));

$p = page('/admin/', ['email' => 'prof@essai.test', 'mdp' => 'motdepassetreslong']);
verifier('le bon mot de passe ouvre l\'administration',
    str_contains($p['html'], 'Déposer une mise à jour') && !str_contains($p['html'], 'incorrect'));

// LES CLASSES N'Y SONT PLUS, et on le vérifie : une page qu'on croit avoir
// vidée et qui garde un formulaire oublié est pire qu'une page qu'on n'a pas
// touchée, parce que plus personne ne le regarde.
// ON CHERCHE CE QUE SEULE L'ANCIENNE INTERFACE POUVAIT ÉCRIRE, et non des
// mots qui peuvent se trouver ailleurs : « Mes classes » apparaît dans un
// COMMENTAIRE CSS de _socle.php, celui-là même qui explique que la barre de
// navigation a été retirée. Une épreuve qui lit la source plutôt que l'écran
// accuse le code de dire ce qu'il explique ne plus faire.
$tracesClasses = array_values(array_filter([
    'Conduire la séance', 'Code à dicter', 'value="creer"', 'Nouvelle classe'],
    fn ($t) => str_contains($p['html'], $t)));
verifier('aucune trace de l\'ancienne interface des classes', $tracesClasses === [],
    implode(' · ', $tracesClasses));
// RÉMY : « j'aimerai en une seule page même pour le déposer ». Ce qu'on garde
// est donc QU'IL N'Y AIT QU'UNE PAGE, et que chaque morceau soit une section
// dépliable — pas qu'il y en ait exactement cinq.
//
// LE COMPTE SEUL S'EST RETOURNÉ CONTRE MOI : en ajoutant la section des
// blocages, l'épreuve est tombée en annonçant « 6 section(s) » — ce qui ne dit
// ni quelle section est apparue, ni si c'est voulu. On NOMME donc les sections,
// comme ailleurs dans ce dépôt : une liste qu'on lit vaut mieux qu'un seuil
// qu'on monte d'un cran à chaque fois.
$sectionsVues = [];
if (preg_match_all('/<details class="bloc" id="([a-z-]+)"/', $p['html'], $m)) {
    $sectionsVues = $m[1];
}
sort($sectionsVues);
$sectionsVoulues = ['apropos', 'blocages', 'compte', 'depot', 'ranger', 'rapport', 'sante'];
verifier('et la page tient en une seule, à sections dépliables nommées',
    $sectionsVues === $sectionsVoulues,
    'vues : ' . implode(', ', $sectionsVues));

$jeton = jetonDe($p['html']);
verifier('le formulaire porte un jeton anti-rejeu', $jeton !== '');

// UNE ACTION SANS JETON EST REFUSÉE. On le vérifie sur le guichet des mises à
// jour, qui est l'action la plus lourde de conséquence de cette page : elle
// ouvre l'écriture de fichiers sur le serveur.
$p = page('/admin/index.php', ['guichet' => 'ouvrir']);
verifier('ouvrir le guichet SANS jeton est refusé', str_contains($p['html'], 'Formulaire expiré'));

// --- La classe se crée dans le logiciel, par l'API ---------------------------
$jetonProf = json('/teacher/login',
    ['email' => 'prof@essai.test', 'password' => 'motdepassetreslong'])['json']['token'] ?? '';
verifier('le professeur obtient son jeton d\'application', $jetonProf !== '');

$r = json('/teacher/classes', ['action' => 'create', 'name' => '6e B', 'level' => '6e'], $jetonProf);
verifier('la classe se crée depuis le logiciel', $r['code'] === 200, $r['brut']);

$classe = db()->query("SELECT * FROM classes WHERE name = '6e B'")->fetch();
verifier('la classe existe en base', (bool) $classe);
$code = $classe['join_code'] ?? '';
verifier('le code fait six signes sans 0/O ni 1/I',
    (bool) preg_match('/^[2-9A-HJ-NP-Z]{6}$/', $code), "code « $code »");


// -------------------------------------------------------------- Les élèves --

titre('3. Les élèves se rattachent');

// ── L'INSCRIPTION LIBRE EST FERMÉE PAR DÉFAUT ────────────────────────────────
//
// Rémy : « je pense qu'il faut le fermer, mais permettre la réouverture ». On
// vérifie les deux états AVANT tout le reste : la suite de ce fichier rattache
// une douzaine d'élèves par cette porte, et elle ne le pourrait pas si la porte
// restait close. C'est aussi la preuve que le réglage commande vraiment.
$r = json('/join', ['classCode' => $code, 'firstName' => 'Léa']);
verifier('PORTE FERMÉE : un élève inconnu ne se crée pas',
    $r['code'] === 403 && ($r['json']['error'] ?? '') === 'inscription_fermee', $r['brut']);
verifier('et on lui dit quoi faire, en français d\'élève',
    str_contains($r['json']['message'] ?? '', 'billet'), $r['brut']);

$r = json('/teacher/reglages', ['inscriptionLibre' => true], $jetonProf);
verifier('le professeur rouvre l\'inscription',
    $r['code'] === 200 && ($r['json']['reglages']['inscriptionLibre'] ?? false) === true, $r['brut']);
$r = json('/reglages');
verifier('et la porte d\'entrée le sait, sans jeton',
    ($r['json']['reglages']['inscriptionLibre'] ?? false) === true);

$r = json('/join', ['classCode' => $code, 'firstName' => 'Léa']);
verifier('Léa se rattache', $r['code'] === 200 && !empty($r['json']['token']), $r['brut']);
$lea = $r['json']['token'] ?? '';
$leaId = $r['json']['studentId'] ?? '';

$r = json('/join', ['classCode' => $code, 'firstName' => 'Sacha']);
$sacha = $r['json']['token'] ?? '';
$sachaId = $r['json']['studentId'] ?? '';
verifier('Sacha se rattache', $sacha !== '');

$r = json('/join', ['classCode' => 'ZZZZZZ', 'firstName' => 'Personne']);
verifier('un code inconnu est refusé', $r['code'] === 404);

$r = json('/join', ['classCode' => $code, 'firstName' => 'Léa']);
verifier('Léa qui revient retrouve son compte',
    ($r['json']['studentId'] ?? '') === $leaId);

// L'ÉCOLE ET LA MAISON EN MÊME TEMPS. Le second rattachement délivre un
// deuxième jeton ; le premier doit rester valable, sans quoi l'ordinateur de
// la salle informatique cesse de remonter le travail sans rien dire.
$leaMaison = $r['json']['token'];
verifier('le deuxième appareil a un autre jeton', $leaMaison !== $lea);
verifier('LE PREMIER APPAREIL CONTINUE DE FONCTIONNER',
    json('/session', [], $lea)['code'] === 200);
verifier('et le second aussi', json('/session', [], $leaMaison)['code'] === 200);

// Mais on n'en garde pas une collection : au-delà de cinq, le plus ancien tombe.
$jetons = [];
for ($i = 0; $i < 6; $i++) {
    $jetons[] = json('/join', ['classCode' => $code, 'firstName' => 'Léa'])['json']['token'];
    // `created_at` a la seconde pour précision : sans cette pause, les six
    // rattachements portent la même et l'ordre d'élagage devient arbitraire.
    sleep(1);
}
verifier('au-delà de cinq appareils, le plus ancien est oublié',
    json('/session', [], $lea)['code'] === 401);
verifier('les cinq derniers valent toujours',
    json('/session', [], $jetons[5])['code'] === 200
    && json('/session', [], $jetons[1])['code'] === 200);
$lea = $jetons[5];

$r = json('/session', [], 'jeton-invente');
verifier('un jeton inventé est refusé', $r['code'] === 401);

// ------------------------------------------------------------- La synchro ---

titre('4. Le travail remonte');

$evenements = [];
for ($i = 0; $i < 5; $i++) {
    $evenements[] = [
        'id' => sprintf('%08x-1111-4222-8333-%012x', $i, $i),
        'type' => 'attempt',
        'ts' => (int) (microtime(true) * 1000),
        'payload' => ['exerciseId' => 'num-rang', 'skillId' => 'num.rang',
                      'correct' => $i < 3, 'runId' => 'run-1'],
    ];
}
$r = json('/sync', ['deviceId' => 'essai', 'cursor' => 0, 'events' => $evenements], $lea);
verifier('les cinq événements sont acceptés', count($r['json']['accepted'] ?? []) === 5);
verifier('la réponse porte un état de séance', isset($r['json']['session']));

// LA CLÉ DE TOUTE LA SYNCHRO : renvoyer deux fois le même lot ne double rien.
$r = json('/sync', ['deviceId' => 'essai', 'cursor' => 0, 'events' => $evenements], $lea);
$combien = (int) db()->query("SELECT COUNT(*) c FROM events")->fetch()['c'];
verifier('renvoyer le même lot ne crée pas de doublon', $combien === 5, "$combien en base");

$r = json('/sync', ['deviceId' => 'essai', 'cursor' => 0, 'events' => [
    ['id' => 'pas-un-uuid', 'type' => 'attempt', 'ts' => 1, 'payload' => []],
]], $lea);
verifier('un événement malformé est ignoré sans casser la synchro', $r['code'] === 200);

// ── LE BILAN DIT MAINTENANT LES DEUX MOITIÉS ────────────────────────────────
//
// RÉMY : « au début du bilan, mettre ce qu'il faut revoir ET CE QUI A ÉTÉ
// COMPRIS pour la classe ».
//
// La route n'envoyait que `weakSkills`, depuis toujours : l'écran ne POUVAIT
// pas dire ce qui tenait, même en le voulant. Cet essai le vérifie de bout en
// bout, avec les deux cas dans la même élève — c'est la seule façon de voir que
// les deux listes se partagent les notions au lieu de les répéter.
//
// SIX RÉPONSES, ET NON CINQ — MESURÉ, APRÈS M'ÊTRE TROMPÉ.
//
// `RELIABLE_MIN_ATTEMPTS` vaut 5, et j'en avais donc poussé cinq. Les deux
// listes sont revenues VIDES. La raison est que le seuil ne porte pas sur le
// nombre de réponses mais sur leur POIDS : `masteryOf` pèse chacune par
// `pow(0.5, (maintenant - ts) / 21 jours)`, et une réponse enregistrée il y a
// une milliseconde pèse un cheveu de moins que 1. Cinq d'entre elles font donc
// 4,999… — juste en dessous de 5, et la notion est déclarée NON FIABLE. Le
// seuil est donc atteint à six réponses, jamais à cinq.
// ET LES RÉPONSES APPARTIENNENT À UN RUN QUI PORTE UN PARCOURS.
//
// C'est ce qui rend le tableau à double entrée possible : `parSeance` croise
// l'`exerciseId` de la tentative avec le `pathId` de son run. Sans
// `run_started`, `runsOf` fabrique bien le run — mais avec `pathId` à `null`,
// et les réponses n'appartiennent alors à AUCUNE séance. Je l'ai découvert en
// écrivant cet essai : les six premières réponses de ce fichier n'ont pas de
// `run_started`, et leur colonne n'existe donc pas. C'est juste, et c'est
// pourquoi on en pousse d'autres ici, avec leur run déclaré.
$aPousser = [[
    'id' => '00000000-4444-4222-8333-000000000000',
    'type' => 'run_started',
    'ts' => (int) (microtime(true) * 1000),
    'payload' => ['runId' => 'run-detail', 'pathId' => 'p-essai',
                  'pathName' => 'Devoir du mardi', 'mode' => 'entrainement'],
]];
for ($i = 0; $i < 6; $i++) {
    $aPousser[] = [
        'id' => sprintf('%08x-2222-4222-8333-%012x', $i, $i),
        'type' => 'attempt',
        'ts' => (int) (microtime(true) * 1000),
        'payload' => ['exerciseId' => 'calc-add', 'skillId' => 'calc.add.entiers',
                      'correct' => true, 'attemptIndex' => 0, 'runId' => 'run-detail'],
    ];
    $aPousser[] = [
        'id' => sprintf('%08x-3333-4222-8333-%012x', $i, $i),
        'type' => 'attempt',
        'ts' => (int) (microtime(true) * 1000),
        'payload' => ['exerciseId' => 'num-frac', 'skillId' => 'num.frac.comparer',
                      'correct' => $i < 2, 'attemptIndex' => 0, 'runId' => 'run-detail'],
    ];
}
// UNE QUESTION RATTRAPÉE AU SECOND ESSAI : elle ne doit compter ni comme une
// question de plus, ni comme une réussite du premier coup. C'est le mensonge
// qu'on a corrigé sur l'écran de fin d'étape, et il ne doit pas revenir par le
// bilan.
$aPousser[] = [
    'id' => '00000000-5555-4222-8333-000000000000',
    'type' => 'attempt',
    'ts' => (int) (microtime(true) * 1000),
    'payload' => ['exerciseId' => 'num-frac', 'skillId' => 'num.frac.comparer',
                  'correct' => true, 'attemptIndex' => 1, 'runId' => 'run-detail'],
];
// DEUX ÉPREUVES D'AUTOMATISMES : le bilan doit compter THÈME PAR THÈME, toutes
// épreuves ensemble. Rémy : « reprends », sur le tableau élèves × thèmes.
// Fractions : juste à la première, fausse à la seconde ; Volumes : faux une fois.
foreach ([['run-auto-1', 'fractions', true], ['run-auto-1', 'volumes', false],
          ['run-auto-2', 'fractions', false]] as $k => [$run, $theme, $juste]) {
    $aPousser[] = [
        'id' => sprintf('%08x-6666-4222-8333-%012x', $k, $k),
        'type' => 'attempt',
        'ts' => (int) (microtime(true) * 1000),
        'payload' => ['exerciseId' => 'auto-epreuve', 'skillId' => 'num.frac.comparer',
                      'correct' => $juste, 'attemptIndex' => 0, 'runId' => $run,
                      'theme' => $theme, 'definitif' => true, 'given' => $juste ? '1/2' : '3/11',
                      'automatisme' => ['theme' => $theme, 'rang' => $k, 'graine' => $run === 'run-auto-1' ? 'sujet-a' : 'sujet-b',
                                        'niveau' => '5ème', 'exercice' => 'frac-add']],
    ];
}
json('/sync', ['deviceId' => 'essai', 'cursor' => 0, 'events' => $aPousser], $lea);

$bilan = json('/teacher/report', ['classId' => $classe['id']], $jetonProf);
$sienne = null;
foreach ($bilan['json']['students'] ?? [] as $ligne) {
    if (($ligne['firstName'] ?? '') === 'Léa') { $sienne = $ligne; break; }
}
$faibles = array_column($sienne['weakSkills'] ?? [], 'skillId');
$fortes  = array_column($sienne['strongSkills'] ?? [], 'skillId');
$auto = $sienne['automatismes'] ?? [];
verifier('les automatismes se comptent thème par thème, d\'une épreuve à l\'autre',
    ($auto['epreuves'] ?? 0) === 2
    && ($auto['themes']['fractions'] ?? null) === ['posees' => 2, 'justes' => 1]
    && ($auto['themes']['volumes'] ?? null) === ['posees' => 1, 'justes' => 0],
    json_encode($auto));
// ET LES COPIES, SUJET PAR SUJET — la correction au tableau en a besoin.
$graines = array_column($auto['copies'] ?? [], 'graine');
sort($graines);
verifier('les copies se rangent par sujet, question par question',
    $graines === ['sujet-a', 'sujet-b']
    && count(array_values(array_filter($auto['copies'], fn ($c) => $c['graine'] === 'sujet-a'))[0]['reponses'] ?? []) === 2,
    json_encode($auto['copies'] ?? null));
// ET LA RÉPONSE FAUSSE DONNÉE, que la correction au tableau compte
// (balayage de décembre, ligne F6) — la juste, elle, n'a pas à voyager.
$copieA = array_values(array_filter($auto['copies'] ?? [], fn ($c) => $c['graine'] === 'sujet-a'))[0] ?? [];
$repsA = array_values((array) ($copieA['reponses'] ?? []));
verifier('LA COPIE GARDE LA RÉPONSE FAUSSE DONNÉE, PAS LA JUSTE',
    count(array_filter($repsA, fn ($r) => ($r['donnee'] ?? null) === '3/11')) === 1
    && count(array_filter($repsA, fn ($r) => array_key_exists('donnee', $r))) === 1,
    json_encode($repsA));
verifier('le bilan rend aussi les notions SOLIDES, pas seulement les fragiles',
    in_array('calc.add.entiers', $fortes, true),
    'solides : ' . implode(', ', $fortes));
verifier('deux réussites sur six restent une notion fragile',
    in_array('num.frac.comparer', $faibles, true),
    'fragiles : ' . implode(', ', $faibles));
verifier('AUCUNE NOTION N\'EST DANS LES DEUX LISTES',
    // Le seuil est le même des deux côtés (0,7) : une notion qui paraîtrait
    // dans les deux rendrait l'écran contradictoire, « compris » et « à
    // reprendre » pour le même mot.
    array_intersect($faibles, $fortes) === []);

// ── ET LE DÉTAIL PAR EXERCICE, CROISÉ AVEC LA SÉANCE ────────────────────────
//
// RÉMY : « un tableau des exercices (double entrée donc) et leur détail de
// réussite par exercice », « pour le 4 colonne séance choisie ».
//
// AUCUNE DONNÉE NOUVELLE N'A ÉTÉ DEMANDÉE AUX ÉLÈVES : les tentatives portaient
// déjà leur exercice, les runs déjà leur parcours. Cet essai vérifie que le
// serveur croise bien les deux, et qu'il compte les QUESTIONS et non les
// tentatives.
$detail = $sienne['parSeance']['p-essai'] ?? [];
verifier('le bilan rend le détail par exercice, croisé avec la séance',
    isset($detail['calc-add']) && isset($detail['num-frac']),
    'colonnes : ' . implode(', ', array_keys($detail)));
verifier('six réponses justes font six questions et six réussites',
    ($detail['calc-add']['posees'] ?? 0) === 6
    && ($detail['calc-add']['justes'] ?? 0) === 6,
    json_encode($detail['calc-add'] ?? null));
verifier('UNE QUESTION RATTRAPÉE N\'EST NI UNE QUESTION DE PLUS NI UNE RÉUSSITE',
    ($detail['num-frac']['posees'] ?? 0) === 6
    && ($detail['num-frac']['justes'] ?? 0) === 2
    && ($detail['num-frac']['reprises'] ?? 0) === 1,
    json_encode($detail['num-frac'] ?? null));
verifier('les réponses d\'un run SANS parcours n\'entrent dans aucune colonne',
    // Les six premières réponses de ce fichier (« run-1 ») n'ont pas de
    // `run_started` : elles n'appartiennent à aucune séance, et aucune colonne
    // ne doit les réclamer. Un entraînement libre, c'est exactement ce cas.
    !isset($sienne['parSeance']['']) && !isset($detail['num-rang']),
    implode(', ', array_keys($sienne['parSeance'] ?? [])));

// --------------------------------------------------- Ce que le prof pilote --

titre('5. Le professeur conduit la séance');

// ═══════════════════════════════════════════════════════════════════════════
// CETTE SECTION PASSE MAINTENANT PAR L'API, ET NON PLUS PAR UNE PAGE.
//
// Rémy : « la zone admin n'a plus besoin de classe […] je n'ai plus besoin des
// classes ». La console de séance (`api/admin/classe.php`) a donc disparu :
// tout cela se conduit depuis le logiciel, par `/teacher/class` et
// `/teacher/message`.
//
// CE QUI EST ÉPROUVÉ ICI N'A PAS CHANGÉ D'UN POUCE, et c'est le point : le
// verrou qui arrive jusqu'à l'élève, la consigne, le mot privé que le voisin ne
// voit pas, l'accusé de lecture qui ne vaut que pour celui qui a lu. C'est du
// comportement de SERVEUR ; la page n'en était qu'une des deux télécommandes.
// Les seules assertions perdues sont celles qui lisaient le HTML d'une page qui
// n'existe plus — et une épreuve qui garde une page supprimée ne garde rien.
// ═══════════════════════════════════════════════════════════════════════════

$classId = $classe['id'];

// --- Le verrou
$r = json('/teacher/class', ['classId' => $classId, 'action' => 'lock', 'locked' => true], $jetonProf);
verifier('le professeur verrouille sa classe', $r['code'] === 200, $r['brut']);
$r = json('/session', [], $lea);
verifier('LE VERROU ARRIVE JUSQU\'À L\'ÉLÈVE', ($r['json']['session']['locked'] ?? null) === true);

json('/teacher/class', ['classId' => $classId, 'action' => 'lock', 'locked' => false], $jetonProf);
$r = json('/session', [], $lea);
verifier('et le déverrouillage aussi', ($r['json']['session']['locked'] ?? null) === false);

// ── L'ÉLÈVE TEST (remarque 227) ─────────────────────────────────────────────
//
// Rémy : « un élève test par classe, la possibilité de voir ce que voit l'élève
// d'une classe ». Un vrai élève, qui entre par la vraie porte avec un code
// refait à chaque demande, et qui ne compte NULLE PART.
$avant = count(json('/teacher/roster', ['classId' => $classId, 'action' => 'list'], $jetonProf)['json']['eleves'] ?? []);
$b1 = json('/teacher/class', ['classId' => $classId, 'action' => 'eleveTest'], $jetonProf);
verifier('LE PROFESSEUR REÇOIT LE BILLET DE SON ÉLÈVE TEST',
    $b1['code'] === 200 && str_starts_with($b1['json']['login'] ?? '', 'test.') && ($b1['json']['code'] ?? '') !== '', $b1['brut']);
$entree = json('/login', ['login' => $b1['json']['login'] ?? '', 'code' => $b1['json']['code'] ?? '']);
verifier('l\'élève test entre par la vraie porte', $entree['code'] === 200 && !empty($entree['json']['token']), $entree['brut']);
$b2 = json('/teacher/class', ['classId' => $classId, 'action' => 'eleveTest'], $jetonProf);
verifier('UN SEUL ÉLÈVE TEST PAR CLASSE, avec un code refait à chaque billet',
    ($b2['json']['studentId'] ?? 1) === ($b1['json']['studentId'] ?? 2) && ($b2['json']['code'] ?? '') !== ($b1['json']['code'] ?? ''), $b2['brut']);
verifier('L\'ANCIEN CODE NE SERT PLUS',
    json('/login', ['login' => $b1['json']['login'] ?? '', 'code' => $b1['json']['code'] ?? ''])['code'] !== 200);
verifier('IL NE COMPTE PAS DANS LA LISTE DE LA CLASSE',
    count(json('/teacher/roster', ['classId' => $classId, 'action' => 'list'], $jetonProf)['json']['eleves'] ?? []) === $avant);
$dir = json('/teacher/live', ['classId' => $classId], $jetonProf)['json']['eleves'] ?? [];
verifier('LE DIRECT LE MONTRE, marqué « test »',
    count(array_filter($dir, fn($x) => !empty($x['test']))) === 1);
$r = json('/teacher/class', ['classId' => $classId, 'action' => 'eleveTest'], $lea);
verifier('UN ÉLÈVE NE PEUT PAS DEMANDER LE BILLET', $r['code'] !== 200, $r['brut']);
$r = json('/teacher/class', ['classId' => $classId, 'action' => 'eleveTest', 'quoi' => 'remettre'], $jetonProf);
verifier('le professeur le remet à zéro', $r['code'] === 200, $r['brut']);
verifier('ET IL A DISPARU DU DIRECT',
    count(array_filter(json('/teacher/live', ['classId' => $classId], $jetonProf)['json']['eleves'] ?? [], fn($x) => !empty($x['test']))) === 0);

// ── LES AUTOMATISMES : CE QUE LA CLASSE A DÉJÀ VU ──────────────────────────
//
// RÉMY : « Ok allons-y pour les automatismes je te fais confiance ». Le
// professeur coche un chapitre une fois ; c'est gardé pour la classe, avec la
// date du jour. On vérifie que c'est gardé, rendu avec la liste, et que ce qui
// n'a pas la forme attendue n'est jamais écrit.
$r = json('/teacher/roster', ['classId' => $classId, 'action' => 'list'], $jetonProf);
verifier('une classe neuve n\'a rien de coché', array_key_exists('automatismes', $r['json']['classe'] ?? [])
    && $r['json']['classe']['automatismes'] === null, $r['brut']);
$r = json('/teacher/class', ['classId' => $classId, 'action' => 'automatismes', 'reglage' => [
    'recentes' => 4,
    'themes' => ['fractions' => '2026-11-12', 'durees' => '2026-11-20',
        'volumes' => 'demain', 'Pas Un Thème' => '2026-11-12', 'angles' => '2026-13-99x']]], $jetonProf);
verifier('le professeur garde ce que la classe a vu', $r['code'] === 200 && ($r['json']['ok'] ?? false) === true, $r['brut']);
verifier('SEULS LES THÈMES DATÉS SONT ÉCRITS : ni « demain », ni un nom avec des espaces',
    ($r['json']['reglage']['themes'] ?? null) === ['fractions' => '2026-11-12', 'durees' => '2026-11-20']
    && ($r['json']['reglage']['recentes'] ?? null) === 4, $r['brut']);
$r = json('/teacher/roster', ['classId' => $classId, 'action' => 'list'], $jetonProf);
verifier('LA LISTE DE LA CLASSE REND CE QUI A ÉTÉ GARDÉ — la fenêtre se rouvre réglée',
    ($r['json']['classe']['automatismes']['themes'] ?? null) === ['fractions' => '2026-11-12', 'durees' => '2026-11-20']);
$r = json('/teacher/class', ['classId' => $classId, 'action' => 'automatismes', 'reglage' => ['recentes' => 99, 'themes' => 'tout']], $jetonProf);
verifier('un réglage abîmé ne casse rien : dosage borné, aucun thème',
    $r['code'] === 200 && ($r['json']['reglage']['recentes'] ?? null) === 10 && empty((array) ($r['json']['reglage']['themes'] ?? ['x'])), $r['brut']);
$r = json('/teacher/class', ['classId' => $classId, 'action' => 'automatismes', 'reglage' => ['themes' => ['fractions' => '2026-11-12']]], $lea);
verifier('UN ÉLÈVE NE PEUT PAS L\'ÉCRIRE', $r['code'] !== 200, $r['brut']);
json('/teacher/class', ['classId' => $classId, 'action' => 'automatismes', 'reglage' => ['themes' => []]], $jetonProf);

// ── TOUT OUVRIR, POUR QUELQUES MINUTES ─────────────────────────────────────
//
// Rémy : « 10 minutes avant la fin ouvrir tous les exercices » — ceux du
// parcours. Le serveur porte l'heure de fin ; zéro referme ; et l'heure de fin
// est bornée à une heure.
json('/teacher/class', ['classId' => $classId, 'action' => 'lock', 'locked' => true], $jetonProf);
$r = json('/teacher/class', ['classId' => $classId, 'action' => 'toutOuvrir', 'minutes' => 10], $jetonProf);
$fin = (int) ($r['json']['jusqua'] ?? 0);
verifier('le professeur ouvre tout pour dix minutes', $r['code'] === 200 && abs($fin - (time() + 600)) <= 2, $r['brut']);
$s = json('/session', [], $lea)['json']['session'] ?? [];
verifier('L\'OUVERTURE ARRIVE À L\'ÉLÈVE, avec son heure de fin',
    (int) ($s['toutOuvertJusqua'] ?? 0) === $fin);
// LE 1er DÉCEMBRE, RÉMY : « en fait le tout ouvrir ca voulait dire autoriser
// tous les exercices du parcours pas rouvrir leur session ». L'ouverture ne
// touche donc plus au catalogue : il reste fermé s'il l'était.
verifier('MAIS ELLE NE ROUVRE PLUS LE CATALOGUE : ce sont les étapes du parcours qui s\'ouvrent',
    ($s['locked'] ?? null) === true);
$r = json('/teacher/class', ['classId' => $classId, 'action' => 'toutOuvrir', 'minutes' => 500], $jetonProf);
verifier('une ouverture ne dure pas plus d\'une heure',
    (int) ($r['json']['jusqua'] ?? 0) <= time() + 3600);
json('/teacher/class', ['classId' => $classId, 'action' => 'toutOuvrir', 'minutes' => 0], $jetonProf);
$s = json('/session', [], $lea)['json']['session'] ?? [];
// `??` PREND UN NULL POUR UNE ABSENCE : on demande donc la clef, puis sa valeur.
verifier('zéro minute referme : le verrou revient', array_key_exists('toutOuvertJusqua', $s)
    && $s['toutOuvertJusqua'] === null && ($s['locked'] ?? null) === true);
json('/teacher/class', ['classId' => $classId, 'action' => 'lock', 'locked' => false], $jetonProf);

// ── METTRE TOUTE LA CLASSE EN PAUSE, MAINTENANT ────────────────────────────
//
// RÉMY : « je n'ai pas réussi à mettre toute la classe en pause ».
//
// IL N'Y ARRIVAIT PAS PARCE QUE CELA N'EXISTAIT PAS. Le voile de pause — celui
// qui couvre l'écran de l'élève en lui gardant son travail dessous — ne pouvait
// être déclenché que par un COMPTE À REBOURS arrivé à zéro. Et le bouton qui
// portait les mots « Mettre en pause » faisait tout autre chose : il fermait le
// CATALOGUE (le verrou ci-dessus), ce qui ne se voit pas chez l'élève qui
// travaille déjà. Deux gestes, le même mot, et aucun des deux ne faisait ce
// qu'il demandait.
$pauseDe = fn () => json('/session', [], $lea)['json']['session']['pause'] ?? null;
verifier('AU DÉPART, LA CLASSE N\'EST PAS EN PAUSE', $pauseDe() === null, json_encode($pauseDe()));

$r = json('/teacher/class', ['classId' => $classId, 'action' => 'pause',
                             'on' => true, 'mot' => 'On corrige au tableau.'], $jetonProf);
verifier('le professeur met toute la classe en pause', $r['code'] === 200, $r['brut']);
$p = $pauseDe();
verifier('ET LA PAUSE ARRIVE JUSQU\'À L\'ÉLÈVE',
    is_array($p) && str_contains($p['mot'] ?? '', 'corrige au tableau'), json_encode($p));

// LE VERROU ET LA PAUSE SONT DEUX CHOSES, et c'est tout le sujet de la
// remarque : mettre en pause ne doit pas fermer le catalogue au passage, sans
// quoi on aurait seulement renommé l'ancien geste.
verifier('ET ELLE N\'A PAS FERMÉ LE CATALOGUE AU PASSAGE',
    (json('/session', [], $lea)['json']['session']['locked'] ?? null) === false);

// UN VOILE MUET SE LIT COMME UNE PANNE : il y a donc un défaut.
json('/teacher/class', ['classId' => $classId, 'action' => 'pause', 'on' => false], $jetonProf);
json('/teacher/class', ['classId' => $classId, 'action' => 'pause', 'on' => true, 'mot' => ''], $jetonProf);
$p = $pauseDe();
verifier('UNE PAUSE SANS MOT EN PORTE UN QUAND MÊME',
    is_array($p) && trim($p['mot'] ?? '') !== '', json_encode($p));

$r = json('/teacher/class', ['classId' => $classId, 'action' => 'pause', 'on' => false], $jetonProf);
verifier('ET LE PROFESSEUR REND LA MAIN', $pauseDe() === null, json_encode($pauseDe()));

// ET ELLE VOYAGE AVEC LE DIRECT, parce que c'est l'écran où il la pose : un
// bouton qui ne dit pas son état se presse deux fois.
json('/teacher/class', ['classId' => $classId, 'action' => 'pause', 'on' => true,
                        'mot' => 'Rangez vos cahiers.'], $jetonProf);
$direct = json('/teacher/live', ['classId' => $classId], $jetonProf)['json'];
verifier('LE DIRECT DIT QUE LA CLASSE EST EN PAUSE',
    is_array($direct['pause'] ?? null)
    && str_contains($direct['pause']['mot'] ?? '', 'Rangez'), json_encode($direct['pause'] ?? null));
json('/teacher/class', ['classId' => $classId, 'action' => 'pause', 'on' => false], $jetonProf);

// --- La consigne
json('/teacher/class', ['classId' => $classId, 'action' => 'notice',
                        'notice' => 'Aujourd\'hui : les fractions.'], $jetonProf);
$r = json('/session', [], $lea);
verifier('LA CONSIGNE ARRIVE JUSQU\'À L\'ÉLÈVE',
    str_contains((string) ($r['json']['session']['notice'] ?? ''), 'fractions'));

// --- Le mot à un seul élève
json('/teacher/message', ['classId' => $classId, 'studentId' => $leaId,
                          'body' => 'Regarde les dixièmes.'], $jetonProf);
$r = json('/session', [], $lea);
$mots = $r['json']['session']['messages'] ?? [];
verifier('LE MOT ARRIVE À LÉA', count($mots) === 1 && str_contains($mots[0]['body'] ?? '', 'dixièmes'));
verifier('le mot est marqué « pour elle »', ($mots[0]['scope'] ?? '') === 'student');

$r2 = json('/session', [], $sacha);
verifier('SACHA NE VOIT PAS LE MOT DE LÉA', count($r2['json']['session']['messages'] ?? []) === 0);

$idMot = $mots[0]['id'] ?? '';
$r = json('/messages/read', ['ids' => [$idMot]], $lea);
verifier('Léa accuse réception', ($r['json']['read'] ?? 0) === 1);
$r = json('/session', [], $lea);
verifier('le mot lu ne revient plus', count($r['json']['session']['messages'] ?? []) === 0);

// LE PROFESSEUR VOIT LA COCHE — depuis le logiciel, maintenant.
$r = json('/teacher/message', ['classId' => $classId, 'action' => 'list'], $jetonProf);
$liste = $r['json']['messages'] ?? [];
$vu = null;
foreach ($liste as $m) {
    if (($m['id'] ?? '') === $idMot) { $vu = $m; }
}
verifier('le professeur retrouve son mot', $vu !== null, $r['brut']);
verifier('et il voit qu\'il a été lu', (int) ($vu['lus'] ?? 0) === 1,
    json_encode($vu, JSON_UNESCAPED_UNICODE));

// --- Le mot à toute la classe
json('/teacher/message', ['classId' => $classId, 'studentId' => '',
                          'body' => 'On se retrouve tous sur l\'exercice 5.'], $jetonProf);
$a = json('/session', [], $lea)['json']['session']['messages'] ?? [];
$b = json('/session', [], $sacha)['json']['session']['messages'] ?? [];
verifier('LE MOT À LA CLASSE ARRIVE AUX DEUX', count($a) === 1 && count($b) === 1);
verifier('c\'est bien le même mot', ($a[0]['id'] ?? 'x') === ($b[0]['id'] ?? 'y'));
verifier('il est marqué « à la classe »', ($a[0]['scope'] ?? '') === 'class');

json('/messages/read', ['ids' => [$a[0]['id']]], $lea);
$b = json('/session', [], $sacha)['json']['session']['messages'] ?? [];
verifier('LÉA QUI LIT NE LIT PAS POUR SACHA', count($b) === 1);

// --- Un élève ne peut pas marquer lu ce qui ne lui est pas destiné
$autreProf = uuidv4();
db()->prepare('INSERT INTO teachers (id, display_name, email, password_hash) VALUES (?, ?, ?, ?)')
    ->execute([$autreProf, 'Autre', 'autre@essai.test', password_hash('x', PASSWORD_DEFAULT)]);
$autreClasse = uuidv4();
db()->prepare('INSERT INTO classes (id, teacher_id, name, join_code) VALUES (?, ?, ?, ?)')
    ->execute([$autreClasse, $autreProf, 'Ailleurs', 'AILLRS']);
$motAilleurs = uuidv4();
db()->prepare('INSERT INTO messages (id, class_id, body) VALUES (?, ?, ?)')
    ->execute([$motAilleurs, $autreClasse, 'Pas pour vous.']);
$r = json('/messages/read', ['ids' => [$motAilleurs]], $lea);
verifier('un élève ne marque pas lu le mot d\'une autre classe', ($r['json']['read'] ?? 1) === 0);
$r = json('/session', [], $lea);
verifier('et il ne le reçoit pas non plus',
    !in_array($motAilleurs, array_column($r['json']['session']['messages'] ?? [], 'id'), true));



// ------------------------------------------------ Ce qu'il a sous les yeux ----

titre('5 bis. Ce que l\'élève a sous les yeux');

// Rémy : « on ne peut jamais vraiment voir l'écran de l'élève, juste son
// exercice, car c'est créé de façon aléatoire. » Ce qui manquait n'était pas le
// bouton du direct — il existe — mais LA GRAINE, qui rend la question
// reproductible. Elle voyage désormais avec le battement de cœur `/session`,
// qui partait le corps vide toutes les dix secondes.

$r = json('/session', ['ecran' => [
    'exerciseId' => 'num-rang', 'graine' => 'ab12cd34',
    'question' => 'Quel est le chiffre des dizaines dans 4 572 ?',
    'etape' => 'Le rang des chiffres', 'fait' => 3, 'total' => 10,
]], $lea);
verifier('le relevé d\'écran part avec le battement de cœur', $r['code'] === 200);

$r = json('/teacher/live', ['classId' => $classe['id']], $jetonProf);
$rangs = $r['json']['eleves'] ?? [];
$deLea = null;
foreach ($rangs as $x) {
    if (($x['prenom'] ?? '') === 'Léa') $deLea = $x;
}
verifier('LE PROFESSEUR VOIT LA QUESTION DE LÉA',
    ($deLea['ecran']['question'] ?? '') === 'Quel est le chiffre des dizaines dans 4 572 ?');
verifier('ET SA GRAINE — c\'est elle qui rouvre la même question chez lui',
    ($deLea['ecran']['graine'] ?? '') === 'ab12cd34');
verifier('avec l\'avancement qu\'elle a annoncé',
    ($deLea['ecran']['fait'] ?? null) === 3 && ($deLea['ecran']['total'] ?? null) === 10);
verifier('et l\'heure du relevé, qui vient du SERVEUR et non de la tablette',
    ($deLea['ecran']['ts'] ?? 0) > 1000000000);

// SACHA N'A RIEN DIT : son relevé est vide, et ce n'est pas une panne.
$deSacha = null;
foreach ($rangs as $x) {
    if (($x['prenom'] ?? '') === 'Sacha') $deSacha = $x;
}
verifier('celui qui n\'a rien dit n\'a pas d\'écran',
    is_array($deSacha) && array_key_exists('ecran', $deSacha) && $deSacha['ecran'] === null);

// ON NE CROIT RIEN DE CE QUI ARRIVE. Le relevé vient d'un client : chaque champ
// est borné, et un relevé difforme vaut « rien à l'écran » — pas une erreur, car
// un navigateur qui bafouille ne doit pas cesser de synchroniser son travail.
json('/session', ['ecran' => [
    'exerciseId' => str_repeat('x', 500),
    'question' => str_repeat('a', 5000),
    'graine' => str_repeat('g', 500),
    'fait' => 'beaucoup', 'total' => ['pas', 'un', 'nombre'],
]], $lea);
$r = json('/teacher/live', ['classId' => $classe['id']], $jetonProf);
$deLea = null;
foreach ($r['json']['eleves'] ?? [] as $x) {
    if (($x['prenom'] ?? '') === 'Léa') $deLea = $x;
}
verifier('un relevé difforme est BORNÉ, pas refusé',
    mb_strlen($deLea['ecran']['exerciseId'] ?? '') === 80
    && mb_strlen($deLea['ecran']['question'] ?? '') === 240
    && mb_strlen($deLea['ecran']['graine'] ?? '') === 64);
verifier('et ce qui n\'est pas un nombre ne devient pas un nombre',
    $deLea['ecran']['fait'] === null && $deLea['ecran']['total'] === null);

// IL REVIENT AU MENU : il faut l'ÉCRIRE, et pas laisser le relevé vieillir
// trois minutes — sinon le professeur conseille sur une question quittée.
json('/session', ['ecran' => null], $lea);
$r = json('/teacher/live', ['classId' => $classe['id']], $jetonProf);
$deLea = null;
foreach ($r['json']['eleves'] ?? [] as $x) {
    if (($x['prenom'] ?? '') === 'Léa') $deLea = $x;
}
verifier('QUAND IL QUITTE, L\'ÉCRAN S\'EFFACE TOUT DE SUITE',
    is_array($deLea) && array_key_exists('ecran', $deLea) && $deLea['ecran'] === null);

// UNE APPLICATION QUI NE CONNAÎT PAS LE RELEVÉ NE DOIT RIEN EFFACER. Un élève
// qui n'a pas encore rechargé sa page envoie `/session` sans champ `ecran` ; si
// l'absence valait « rien à l'écran », le professeur ne verrait jamais celui-là.
json('/session', ['ecran' => [
    'exerciseId' => 'num-rang', 'graine' => 'zz99', 'question' => 'Et celle-ci ?',
]], $lea);
json('/session', [], $lea);            // l'ancienne application, corps vide
$r = json('/teacher/live', ['classId' => $classe['id']], $jetonProf);
$deLea = null;
foreach ($r['json']['eleves'] ?? [] as $x) {
    if (($x['prenom'] ?? '') === 'Léa') $deLea = $x;
}
verifier('un battement sans champ « ecran » NE L\'EFFACE PAS',
    ($deLea['ecran']['graine'] ?? '') === 'zz99');

// ET LE RELEVÉ EST CHIFFRÉ DANS LA BASE, comme le prénom. Ce n'est pas la
// réponse de l'élève — elle voyage par le journal —, mais c'est ce qu'un élève
// NOMMÉ fait à la minute : le fichier qui part seul ne doit pas le dire.
$brut = db()->query('SELECT ecran FROM students WHERE ecran IS NOT NULL LIMIT 1')->fetchColumn();
verifier('le relevé est chiffré sur le disque',
    is_string($brut) && $brut !== '' && !str_contains($brut, 'num-rang'));

// --- SES RÉGLAGES À LUI, et pas ceux qu'on devine ---
//
// Rémy : « ce serait aussi vraiment cool dans le direct de pouvoir avoir le même
// exercice avec les mêmes paramètres que l'élève ». La graine ne rejoue une
// question qu'à réglages ÉGAUX : le générateur lit les deux.

json('/session', ['ecran' => [
    'exerciseId' => 'logi-serpents', 'graine' => 'rr77',
    'reglages' => ['palier' => 'difficile', 'niveaux' => ['cm2', 'sixieme'],
                   'avecZero' => true, 'taille' => 5],
]], $lea);
$r = json('/teacher/live', ['classId' => $classe['id']], $jetonProf);
$deLea = null;
foreach ($r['json']['eleves'] ?? [] as $x) {
    if (($x['prenom'] ?? '') === 'Léa') $deLea = $x;
}
verifier('LES RÉGLAGES DE L\'ÉLÈVE ARRIVENT AU PROFESSEUR',
    ($deLea['ecran']['reglages']['palier'] ?? '') === 'difficile');
verifier('une liste de paliers cochés passe aussi',
    ($deLea['ecran']['reglages']['niveaux'] ?? []) === ['cm2', 'sixieme']);
verifier('et les booléens restent des booléens',
    ($deLea['ecran']['reglages']['avecZero'] ?? null) === true
    && ($deLea['ecran']['reglages']['taille'] ?? null) === 5);

// ON NE CROIT RIEN DE CE QUI ARRIVE, ICI NON PLUS. Le client a déjà taillé,
// mais rien n'oblige un client à être le nôtre.
$enorme = [];
for ($i = 0; $i < 200; $i++) $enorme['c' . $i] = str_repeat('x', 50);
json('/session', ['ecran' => [
    'exerciseId' => 'logi-serpents', 'graine' => 'rr77', 'reglages' => $enorme,
]], $lea);
$r = json('/teacher/live', ['classId' => $classe['id']], $jetonProf);
foreach ($r['json']['eleves'] ?? [] as $x) {
    if (($x['prenom'] ?? '') === 'Léa') $deLea = $x;
}
verifier('des réglages démesurés valent AUCUN réglage, pas une erreur',
    $deLea['ecran']['reglages'] === null && ($deLea['ecran']['graine'] ?? '') === 'rr77');

json('/session', ['ecran' => [
    'exerciseId' => 'logi-serpents', 'graine' => 'rr77',
    'reglages' => ['bon' => 1, 'imbrique' => ['a' => ['b' => 1]], 'liste' => [1, 2, 3]],
]], $lea);
$r = json('/teacher/live', ['classId' => $classe['id']], $jetonProf);
foreach ($r['json']['eleves'] ?? [] as $x) {
    if (($x['prenom'] ?? '') === 'Léa') $deLea = $x;
}
verifier('un réglage imbriqué est écarté, les voisins restent',
    ($deLea['ecran']['reglages'] ?? []) === ['bon' => 1, 'liste' => [1, 2, 3]]);

// ------------------------------------------------- L'exercice qui bloque ----

titre('6. Un exercice plante et bloque la progression');

// MÊME RAISON QUE LA SECTION 5 : ces gestes se faisaient depuis la console de
// séance de l'administration, qui a disparu à la demande de Rémy. Ils se font
// maintenant par `/teacher/override`, et c'est le SERVEUR qu'on éprouve ici —
// il n'a pas changé d'une ligne.

$sauteur = fn (array $s, string $exo) => in_array($exo, $s['skippable'] ?? [], true);

json('/teacher/override', ['classId' => $classId, 'exerciseId' => 'num-egypte',
                           'mode' => 'saut'], $jetonProf);
$s = json('/session', [], $lea)['json']['session'];
verifier('LE SAUT EST AUTORISÉ POUR TOUTE LA CLASSE', $sauteur($s, 'num-egypte'));
$s2 = json('/session', [], $sacha)['json']['session'];
verifier('Sacha aussi', $sauteur($s2, 'num-egypte'));

// ── ET IL S'ÉTEINT AVEC LA SÉANCE ──────────────────────────────────────────
//
// RÉMY : « est ce possible si sur un parcours, j'ai autorisé à passer
// l'exercice, sur un autre parcours, cette même exercice peut se passer aussi,
// j'ai l'impression que c'est ce qui est arrivé d'une séance sur l'autre ? »
//
// C'ÉTAIT MESURÉ, ET C'ÉTAIT OUI : la table ne portait que l'exercice, sans
// séance ni échéance. Première correction : rattacher au PARCOURS. Il s'est
// repris le soir même — « attache le à la séance, pour le parcours on a déjà
// des sauts optionnels » — et il avait raison deux fois : un parcours a déjà
// ses étapes « non obligatoires », et ce qu'on accorde au direct est un geste
// de l'heure.
//
// DEUX FAÇONS DE FINIR UNE SÉANCE, DONC DEUX VÉRIFICATIONS : on en impose une
// autre, ou l'heure passe. C'est le SERVEUR qui tranche les deux — l'ardoise de
// l'élève ne lit ni l'échéance de la séance imposée ni l'horloge de l'école.
$unParcours = fn (string $nom) => json('/teacher/paths', ['action' => 'save',
    'path' => ['name' => $nom, 'steps' => [['stepId' => 'z1', 'exerciseId' => 'calc-add']]]],
    $jetonProf)['json']['pathId'] ?? '';
$premiereSeance = $unParcours('La séance de ce matin');
$deuxiemeParcours = $unParcours('La séance d\'après');

json('/teacher/class', ['classId' => $classId, 'action' => 'imposer',
                        'pathId' => $premiereSeance], $jetonProf);
json('/teacher/override', ['classId' => $classId, 'exerciseId' => 'calc-sous',
                           'mode' => 'saut', 'studentId' => $leaId], $jetonProf);
$s = json('/session', [], $lea)['json']['session'];
verifier('UN SAUT ACCORDÉ PENDANT LA SÉANCE VAUT PENDANT LA SÉANCE',
    $sauteur($s, 'calc-sous'), json_encode($s['skippable'] ?? null));

json('/teacher/class', ['classId' => $classId, 'action' => 'imposer',
                        'pathId' => $deuxiemeParcours], $jetonProf);
$s = json('/session', [], $lea)['json']['session'];
verifier('ET IL TOMBE DÈS QU\'ON IMPOSE UNE AUTRE SÉANCE',
    !$sauteur($s, 'calc-sous'), json_encode($s['skippable'] ?? null));

// ── MAIS « RETIRER » NE S'ÉTEINT PAS, ET IL TRAVERSE LES PARCOURS ──────────
//
// RÉMY : « il faut que des exercices dispensé sur un parcours soient dispensé
// dans un autre parcours. Parfois un exercice bugge et je ne peux pas le
// retirer dans dispenser toute la classe d'un exercice car il n'apparait pas
// dans la liste déroulante ».
//
// LA RÈGLE QU'IL DEMANDE EXISTAIT DÉJÀ, et c'est ce qui rendait sa remarque
// difficile à lire : le saut et la calculatrice sont des gestes de l'heure,
// « retirer » non — un exercice qu'on retire parce qu'il PLANTE plante aussi
// la semaine prochaine. Ce qui manquait n'était pas la règle, c'était le
// MOYEN DE L'ATTEINDRE : la liste déroulante ne proposait que les exercices de
// la séance en cours, donc jamais celui d'un parcours qu'on n'a pas encore
// donné. Voir `groupesDExercices` dans js/ui/espaceClasses.js.
//
// ON LE MESURE QUAND MÊME, parce qu'une règle qu'on croit acquise est une
// règle que personne ne garde : celle-ci tient à une seule ligne
// (`$deLHeure`), et la prochaine demande d'échéance l'emporterait sans bruit.
$retire = fn (array $s, string $exo) => in_array($exo, $s['removed'] ?? [], true);
json('/teacher/class', ['classId' => $classId, 'action' => 'imposer',
                        'pathId' => $premiereSeance], $jetonProf);
json('/teacher/override', ['classId' => $classId, 'exerciseId' => 'num-egypte',
                           'mode' => 'retire'], $jetonProf);
verifier('UN EXERCICE RETIRÉ L\'EST POUR LA CLASSE',
    $retire(json('/session', [], $lea)['json']['session'], 'num-egypte'));

json('/teacher/class', ['classId' => $classId, 'action' => 'imposer',
                        'pathId' => $deuxiemeParcours], $jetonProf);
verifier('ET IL LE RESTE SUR LE PARCOURS SUIVANT — il bugge aussi là-bas',
    $retire(json('/session', [], $lea)['json']['session'], 'num-egypte'),
    json_encode(json('/session', [], $lea)['json']['session']['removed'] ?? null));

json('/teacher/class', ['classId' => $classId, 'action' => 'imposer', 'pathId' => ''], $jetonProf);
verifier('ET MÊME SANS AUCUNE SÉANCE IMPOSÉE',
    $retire(json('/session', [], $lea)['json']['session'], 'num-egypte'));

// ET IL S'ANNULE, SINON ce serait un aller sans retour : l'exercice corrigé
// resterait retiré pour toujours.
$laLigne = null;
foreach (json('/teacher/override', ['classId' => $classId, 'action' => 'list'],
              $jetonProf)['json']['reglages'] ?? [] as $x) {
    if (($x['mode'] ?? '') === 'retire' && ($x['exerciseId'] ?? '') === 'num-egypte') $laLigne = $x;
}
verifier('IL FIGURE DANS LA LISTE DU PROFESSEUR, AVEC SA CROIX',
    is_array($laLigne) && ($laLigne['id'] ?? '') !== '', json_encode($laLigne));
json('/teacher/override', ['classId' => $classId, 'action' => 'cancel',
                           'overrideId' => $laLigne['id'] ?? ''], $jetonProf);
verifier('ET L\'ANNULER LE REND À LA CLASSE',
    !$retire(json('/session', [], $lea)['json']['session'], 'num-egypte'));

// ── LA MISE EN DIRECT PROGRAMMÉE (remarque 222) ────────────────────────────
//
// RÉMY : « oui » à « mettre en direct demain à 8 h 30 ». Le serveur la garde,
// la refuse dans le passé, et c'est le premier élève qui se synchronise après
// l'heure qui l'allume — on avance l'heure à la main plutôt que d'attendre.
$refus = json('/teacher/class', ['classId' => $classId, 'action' => 'programmer',
    'pathId' => $deuxiemeParcours, 'des' => time() - 60], $jetonProf);
verifier('UNE HEURE PASSÉE EST REFUSÉE', ($refus['code'] ?? 0) === 400, json_encode($refus['json'] ?? null));
$ok = json('/teacher/class', ['classId' => $classId, 'action' => 'programmer',
    'pathId' => $deuxiemeParcours, 'des' => time() + 3600], $jetonProf);
verifier('UNE HEURE À VENIR EST GARDÉE', !empty($ok['json']['ok']), json_encode($ok['json'] ?? null));
$avant = lireUne('SELECT impose_path_id FROM classes WHERE id = ?', [$classId]) ?: [];
verifier('ET RIEN NE S\'ALLUME AVANT L\'HEURE',
    (string) ($avant['impose_path_id'] ?? '') !== $deuxiemeParcours, json_encode($avant));
db()->prepare('UPDATE classes SET programme_des = ? WHERE id = ?')->execute([time() - 5, $classId]);
json('/session', [], $lea);
$apres = lireUne('SELECT impose_path_id, programme_path_id FROM classes WHERE id = ?', [$classId]) ?: [];
verifier('L\'HEURE VENUE, LE PREMIER ÉLÈVE QUI SE SYNCHRONISE L\'ALLUME',
    (string) ($apres['impose_path_id'] ?? '') === $deuxiemeParcours && empty($apres['programme_path_id']),
    json_encode($apres));
json('/teacher/class', ['classId' => $classId, 'action' => 'imposer', 'pathId' => ''], $jetonProf);

// ── ENVOYER UN ÉLÈVE À UNE ÉTAPE (remarque 162) ─────────────────────────────
//
// RÉMY : « je débloque facilement ou j'envoie à un exercice », et il y va
// « Tout de suite ». C'est un réglage d'un genre nouveau, `aller`, qui porte
// l'identifiant d'ÉTAPE ; et la première version le refusait toujours — la
// garde lisait une variable avant qu'elle soit calculée (vu dans le navigateur
// par tools/sondeGrilleDuDirect.mjs). On garde ici ce que le serveur promet.
json('/teacher/class', ['classId' => $classId, 'action' => 'imposer',
                        'pathId' => $premiereSeance], $jetonProf);
$classe = json('/teacher/override', ['classId' => $classId, 'exerciseId' => 'z1',
                                     'mode' => 'aller'], $jetonProf);
verifier('ON N\'ENVOIE PAS LA CLASSE ENTIÈRE — c\'est imposer une séance',
    $classe['code'] === 400, $classe['brut']);
$premier = json('/teacher/override', ['classId' => $classId, 'exerciseId' => 'z1',
                                      'mode' => 'aller', 'studentIds' => [$leaId]], $jetonProf);
$sl = json('/session', [], $lea)['json']['session'];
verifier('LÉA REÇOIT L\'ENVOI, AVEC L\'ÉTAPE ET UN IDENTIFIANT',
    ($sl['allerA']['stepId'] ?? '') === 'z1' && ($sl['allerA']['id'] ?? '') !== '',
    json_encode($sl['allerA'] ?? null) . ' · ' . $premier['brut']);
verifier('SACHA, NON', (json('/session', [], $sacha)['json']['session']['allerA'] ?? null) === null);
json('/teacher/override', ['classId' => $classId, 'exerciseId' => 'z1',
                           'mode' => 'aller', 'studentIds' => [$leaId]], $jetonProf);
$sl2 = json('/session', [], $lea)['json']['session'];
verifier('UN SECOND ENVOI REMPLACE LE PREMIER — un nouvel identifiant, à suivre',
    ($sl2['allerA']['id'] ?? '') !== '' && ($sl2['allerA']['id'] ?? '') !== ($sl['allerA']['id'] ?? ''));
$envois = array_filter(json('/teacher/override', ['classId' => $classId, 'action' => 'list'],
    $jetonProf)['json']['reglages'] ?? [], fn ($x) => ($x['mode'] ?? '') === 'aller');
verifier('IL NE S\'AJOUTE PAS À LA LISTE DES RÉGLAGES', !$envois, json_encode(array_values($envois)));
json('/teacher/class', ['classId' => $classId, 'action' => 'imposer',
                        'pathId' => $deuxiemeParcours], $jetonProf);
verifier('ET IL TOMBE AVEC LA SÉANCE, COMME LE SAUT',
    (json('/session', [], $lea)['json']['session']['allerA'] ?? null) === null);

// ── LA DURÉE D'UNE QUESTION, MESURÉE SUR SES CLASSES (remarque 163) ─────────
//
// RÉMY : « le temps passé par les élèves au prorata des questions. On pourrait
// enregistrer cela ». Sept réponses de Léa à un même exercice, de 2 à 8 s,
// plus une de dix minutes (elle est partie) : la médiane doit être de 5 s, sur
// sept mesures — la réponse de dix minutes ne compte pas.
$duree = [];
foreach ([2000, 3000, 4000, 5000, 6000, 7000, 8000, 600000] as $i => $ms) {
    $duree[] = ['id' => sprintf('%08x-2222-4333-8444-%012x', 900 + $i, $i), 'type' => 'attempt',
        'ts' => (int) (microtime(true) * 1000),
        'payload' => ['exerciseId' => 'calc-duree', 'correct' => true, 'msElapsed' => $ms, 'runId' => 'run-duree']];
}
json('/sync', ['deviceId' => 'essai', 'cursor' => 0, 'events' => $duree], $lea);
$mesures = json('/teacher/durees', [], $jetonProf)['json']['mesures'] ?? [];
verifier('« PRÉPARER » LIT LA DURÉE D\'UNE QUESTION CHEZ SES ÉLÈVES',
    (int) ($mesures['calc-duree']['medianeMs'] ?? 0) === 5000 && (int) ($mesures['calc-duree']['nombre'] ?? 0) === 7,
    json_encode($mesures['calc-duree'] ?? null));
verifier('ET IL FAUT SIX MESURES : num-rang (cinq réponses) n\'en a pas',
    !isset($mesures['num-rang']), json_encode(array_keys((array) $mesures)));

// ── LES CARTES DE FIGURES (remarque 166) ────────────────────────────────────
//
// RÉMY : « chaque élève a une collection. Et on peut donner la carte à un ami
// de la classe », et pour les gagner : « Finir une séance ». C'est le SERVEUR
// qui tire : on éprouve ici qu'il ne donne qu'une carte par séance FINIE, rien
// pour une séance abandonnée, et qu'un don obéit à ses trois règles.
$unRun = function (string $runId, bool $abandon) use ($lea) {
    $t = (int) (microtime(true) * 1000);
    $h = substr(md5($runId), 0, 12);
    json('/sync', ['deviceId' => 'essai', 'cursor' => 0, 'events' => [
        ['id' => "a0000001-0000-4000-8000-$h", 'type' => 'run_started', 'ts' => $t,
         'payload' => ['runId' => $runId, 'pathId' => 'p-cartes', 'plan' => []]],
        ['id' => "a0000002-0000-4000-8000-$h", 'type' => 'run_finished', 'ts' => $t + 1000,
         'payload' => ['runId' => $runId, 'pathId' => 'p-cartes', 'aborted' => $abandon]],
    ]], $lea);
};
$unRun('run-carte-1', false);
$g1 = json('/cartes', ['action' => 'gagner', 'runId' => 'run-carte-1'], $lea)['json'];
verifier('UNE SÉANCE FINIE DONNE UNE CARTE, TIRÉE PAR LE SERVEUR',
    !empty($g1['nouvelle']) && is_string($g1['carte'] ?? null) && ($g1['possede'][$g1['carte']] ?? 0) === 1,
    json_encode($g1));
$g1bis = json('/cartes', ['action' => 'gagner', 'runId' => 'run-carte-1'], $lea)['json'];
verifier('LA MÊME SÉANCE NE LA DONNE PAS DEUX FOIS',
    empty($g1bis['nouvelle']) && ($g1bis['carte'] ?? '') === ($g1['carte'] ?? '-')
    && array_sum((array) $g1bis['possede']) === 1, json_encode($g1bis));
$unRun('run-carte-abandon', true);
$ga = json('/cartes', ['action' => 'gagner', 'runId' => 'run-carte-abandon'], $lea)['json'];
verifier('UNE SÉANCE ABANDONNÉE NE DONNE RIEN', ($ga['carte'] ?? null) === null, json_encode($ga));
$gx = json('/cartes', ['action' => 'gagner', 'runId' => 'run-inconnu'], $lea)['json'];
verifier('NI UNE SÉANCE QUI N\'A JAMAIS EU LIEU', ($gx['carte'] ?? null) === null);

// LE DON. Léa n'a qu'un exemplaire : elle ne peut pas le donner.
$c = $g1['carte'];
$sachaPour = fn () => json('/cartes', [], $sacha)['json']['possede'][$c] ?? 0;
$refus = json('/cartes', ['action' => 'donner', 'carteId' => $c, 'aStudentId' => $sachaId], $lea);
verifier('ON NE DONNE PAS SA SEULE CARTE', $refus['code'] === 400 && $sachaPour() === 0, $refus['brut']);
// Un doublon, écrit directement : le tirage est au hasard, on ne l'attend pas.
db()->prepare("INSERT INTO cartes (id, student_id, carte_id, origine) VALUES (?, ?, ?, 'seance')")
    ->execute([uuidv4(), $leaId, $c]);
$amis = json('/cartes', ['action' => 'amis', 'carteId' => $c], $lea)['json']['amis'] ?? [];
verifier('SACHA EST DANS LA LISTE, À QUI ELLE MANQUE',
    (bool) array_filter($amis, fn ($a) => $a['id'] === $sachaId && $a['manque']), json_encode($amis));
$don = json('/cartes', ['action' => 'donner', 'carteId' => $c, 'aStudentId' => $sachaId], $lea)['json'];
verifier('UN DOUBLON PART CHEZ SACHA', !empty($don['ok']) && $sachaPour() === 1
    && ($don['possede'][$c] ?? 0) === 1 && ($don['donnees'] ?? 0) === 1, json_encode($don));
$chezSacha = json('/cartes', [], $sacha)['json'];
verifier('ET SACHA SAIT DE QUI ELLE VIENT', ($chezSacha['cadeaux'][0]['carte'] ?? '') === $c
    && ($chezSacha['cadeaux'][0]['de'] ?? '') !== '', json_encode($chezSacha['cadeaux'] ?? null));
db()->prepare("INSERT INTO cartes (id, student_id, carte_id, origine) VALUES (?, ?, ?, 'seance')")
    ->execute([uuidv4(), $leaId, $c]);
$deja = json('/cartes', ['action' => 'donner', 'carteId' => $c, 'aStudentId' => $sachaId], $lea);
verifier('ON NE DONNE PAS À QUI L\'A DÉJÀ', $deja['code'] === 400, $deja['brut']);

// ── LA CALCULATRICE AUSSI S'ÉTEINT AVEC LA SÉANCE ───────────────────────────
//
// RÉMY, capture à l'appui : « pour une séance nouvelle, il faut réinitialiser
// les exercices que j'ai autorisé à passer ». Sur son écran, trois vignettes se
// suivaient : deux calculatrices « pour toute la séance » accordées un autre
// jour, et un saut déjà mort. La règle n'était posée que sur le saut — et la
// liste du professeur, elle, montrait TOUT, vivant ou mort.
$calculette = fn (array $s) => in_array('*', $s['calculatrice'] ?? [], true);
// LA LISTE DU PROFESSEUR PASSE PAR `/teacher/override`, pas par
// `/teacher/reglages` — qui, lui, porte les réglages du SITE. L'essai s'y est
// trompé une fois, et a cru mesurer une liste vide.
$lesReglagesDe = fn () => json('/teacher/override',
    ['classId' => $classId, 'action' => 'list'], $jetonProf)['json']['reglages'] ?? [];
$combienDeReglages = fn () => count($lesReglagesDe());

json('/teacher/class', ['classId' => $classId, 'action' => 'imposer',
                        'pathId' => $premiereSeance], $jetonProf);
json('/teacher/override', ['classId' => $classId, 'exerciseId' => '*',
                           'mode' => 'calculatrice'], $jetonProf);
verifier('LA CALCULATRICE ACCORDÉE PENDANT LA SÉANCE VAUT PENDANT LA SÉANCE',
    $calculette(json('/session', [], $lea)['json']['session']));
$avecCalculette = $combienDeReglages();
verifier('et le professeur la voit dans sa liste', $avecCalculette >= 1, (string) $avecCalculette);

json('/teacher/class', ['classId' => $classId, 'action' => 'imposer',
                        'pathId' => $deuxiemeParcours], $jetonProf);
verifier('ET ELLE TOMBE DÈS QU\'ON IMPOSE UNE AUTRE SÉANCE',
    !$calculette(json('/session', [], $lea)['json']['session']));
$apresLaSeance = $lesReglagesDe();
verifier('ET ELLE QUITTE LA LISTE DU PROFESSEUR AVEC ELLE',
    count($apresLaSeance) < $avecCalculette,
    'avant ' . $avecCalculette . ' · après ' . json_encode(array_map(
        fn ($x) => $x['mode'] . ':' . $x['exerciseId'], $apresLaSeance)));
json('/teacher/class', ['classId' => $classId, 'action' => 'imposer', 'pathId' => ''], $jetonProf);

// ── LE DIRECT MONTRE LA SÉANCE EN COURS, PAS CELLE D'HIER ───────────────────
//
// RÉMY : « quand je mets une nouvelle séance en cours, pour le direct, ce sont
// les progressions de la séance d'avant qui apparaissent, toutes les élèves
// devraient être à 0 ».
//
// Le direct prenait le run le PLUS RÉCENT de l'élève, sans regarder à quel
// travail il appartient : celui qui n'a pas encore ouvert la séance du jour
// montrait son devoir d'hier, barre pleine, sur le tableau de bord de l'heure
// en cours. C'est la décision « puis-je passer à la suite ? » qui était faussée.
$hier = $unParcours('La séance d\'hier');
$duJour = $unParcours('La séance d\'aujourd\'hui');
json('/teacher/assign', ['pathId' => $hier, 'classId' => $classId,
                         'pathIdentity' => 'path_cHIER'], $jetonProf);
json('/teacher/assign', ['pathId' => $duJour, 'classId' => $classId,
                         'pathIdentity' => 'path_cDUJOUR'], $jetonProf);
$msNow = (int) (microtime(true) * 1000);
$unRun = fn (string $cle, string $identite, string $nom) => [
    ['id' => sprintf('%s-7777-4222-8333-000000000001', substr(md5($cle), 0, 8)),
     'type' => 'run_started', 'ts' => $msNow,
     'payload' => ['runId' => 'run-' . $cle, 'pathId' => $identite, 'pathName' => $nom,
                   'mode' => 'entrainement', 'stepCount' => 2,
                   'plan' => [['questions' => 2, 'requis' => 2, 'titre' => 'Un'],
                              ['questions' => 2, 'requis' => 2, 'titre' => 'Deux']]]],
    ['id' => sprintf('%s-7777-4222-8333-000000000002', substr(md5($cle), 0, 8)),
     'type' => 'step_completed', 'ts' => $msNow + 1,
     'payload' => ['runId' => 'run-' . $cle, 'stepId' => 'z1', 'passed' => true,
                   'exerciseId' => 'calc-add']],
];
json('/sync', ['deviceId' => 'sien', 'cursor' => 0,
               'events' => $unRun('hier', 'path_cHIER', 'La séance d\'hier')], $lea);
json('/teacher/class', ['classId' => $classId, 'action' => 'imposer',
                        'pathId' => $duJour], $jetonProf);
$ligneDeLea = function () use ($classId, $jetonProf) {
    $r = json('/teacher/live', ['classId' => $classId], $jetonProf);
    foreach ($r['json']['eleves'] ?? [] as $x) {
        if (($x['prenom'] ?? '') === 'Léa') return $x;
    }
    return [];
};
$avDeLea = fn () => $ligneDeLea()['avancement'] ?? null;
verifier('LE DIRECT NE MONTRE PAS LA PROGRESSION DE LA SÉANCE D\'AVANT',
    $avDeLea() === null, json_encode($avDeLea()));

// ET PAS DAVANTAGE L'EXERCICE ET LE SCORE D'HIER.
//
// RÉMY, deuxième passe : « tjs un bug pour la séance en cours il me montre
// l'ancienne ». La barre disait « Pas commencé » et la colonne d'à côté
// montrait « Nova · 2 / 6 » — l'exercice d'hier, pour un élève vu hier. Une
// ligne qui raconte deux séances à la fois ne se lit pas.
$laLigne = $ligneDeLea();
verifier('NI L\'EXERCICE D\'HIER À CÔTÉ DE « PAS COMMENCÉ »',
    ($laLigne['exo'] ?? null) === null, json_encode($laLigne['exo'] ?? null));
verifier('NI LE SCORE D\'HIER',
    (int) ($laLigne['total'] ?? -1) === 0 && (int) ($laLigne['justes'] ?? -1) === 0,
    json_encode([$laLigne['justes'] ?? null, $laLigne['total'] ?? null]));

// ET DÈS QU'ELLE OUVRE CELLE DU JOUR, LE DIRECT LA SUIT : sans quoi on aurait
// corrigé en cachant tout, ce qui serait pire que le défaut.
json('/sync', ['deviceId' => 'sien', 'cursor' => 0,
               'events' => $unRun('jour', 'path_cDUJOUR', 'La séance d\'aujourd\'hui')], $lea);
$apres = $avDeLea();
verifier('ET IL SUIT CELLE DU JOUR DÈS QU\'ELLE L\'OUVRE',
    is_array($apres) && ($apres['pathName'] ?? '') === 'La séance d\'aujourd\'hui',
    json_encode($apres));

// ── LE TABLEAU « PAR SÉANCE » RANGE SOUS LE NOM QUE L'ÉCRAN CHERCHE ────────
//
// RÉMY, capture de son onglet « Les bilans » → « Par séance » : « aucun retour
// sur cette page ». Trente élèves, huit colonnes, pas une case remplie.
//
// LES DEUX CÔTÉS NE PARLAIENT PAS DU MÊME NOM. L'élève range son travail sous
// l'identité du CONTENU (`path_cDUJOUR` ici, `identiteDeParcours` chez lui) ;
// l'écran interroge `parSeance[seance.pathId]`, où `pathId` est
// `assignments.path_id` — l'identifiant du parcours du professeur. Pour une
// séance DONNÉE les deux coïncidaient ; pour une séance IMPOSÉE, jamais. Et
// imposer est la façon dont il travaille en classe.
//
// LE PONT EXISTAIT DÉJÀ EN BASE : `assignments.path_identity`. Le serveur
// traduit maintenant à l'écriture, une fois, plutôt que dans chaque écran qui
// lira ce tableau.
json('/sync', ['deviceId' => 'sien', 'cursor' => 0, 'events' => [[
    'id' => 'aaaaaaaa-8888-4222-8333-000000000001',
    'type' => 'attempt', 'ts' => $msNow + 2,
    'payload' => ['runId' => 'run-jour', 'exerciseId' => 'calc-add',
                  'skillId' => 'calc.add.entiers', 'correct' => true,
                  'attemptIndex' => 0],
]]], $lea);
$rapport = json('/teacher/report', ['classId' => $classId], $jetonProf);
$saLigne = [];
foreach ($rapport['json']['students'] ?? [] as $x) {
    if (($x['firstName'] ?? '') === 'Léa') { $saLigne = $x; break; }
}
$clefs = array_keys($saLigne['parSeance'] ?? []);
verifier('LE DÉTAIL PAR SÉANCE EST RANGÉ SOUS L\'IDENTIFIANT DU PARCOURS',
    isset($saLigne['parSeance'][$duJour]['calc-add']),
    'cherché ' . $duJour . ' · rangé sous ' . implode(', ', $clefs));
verifier('ET PLUS SOUS L\'EMPREINTE DU CONTENU, que l\'écran ne connaît pas',
    !in_array('path_cDUJOUR', $clefs, true),
    implode(', ', $clefs));

// ── CELUI QUI A FINI ET QUI JOUE À AUTRE CHOSE N'A PAS « RIEN COMMENCÉ » ───
//
// RÉMY : « j'ai l'impression que quand un élève a fini et qu'il joue à autre
// chose cela marque pas commencé sur le direct ».
//
// C'EST LE REVERS DE LA CORRECTION DE LA VEILLE. Le direct ne regarde plus que
// les travaux DE LA SÉANCE en cours — il le fallait, « tjs un bug pour la
// séance en cours il me montre l'ancienne » —, et il les cherche dans les deux
// cents derniers événements de l'élève. Celui qui a FINI sa séance puis joue
// pousse son propre travail hors de cette fenêtre : le serveur ne trouve plus
// rien de la séance, et la barre retombe à « Pas commencé ». L'élève qui a tout
// fait est le dernier qu'on doive afficher comme n'ayant rien fait.
//
// ON FABRIQUE EXACTEMENT CELA : une séance terminée, puis du bruit.
$seanceFinie = $unParcours('La séance qu\'on termine');
json('/teacher/assign', ['pathId' => $seanceFinie, 'classId' => $classId,
                         'pathIdentity' => 'path_cFINIE'], $jetonProf);
json('/teacher/class', ['classId' => $classId, 'action' => 'imposer',
                        'pathId' => $seanceFinie], $jetonProf);

$ev = [];
$num = 0;
$unId = function () use (&$num) {
    $num++;
    return sprintf('%08d-7777-4222-8333-%012d', $num, $num);
};
$ev[] = ['id' => $unId(), 'type' => 'run_started', 'ts' => $msNow + 1000,
         'payload' => ['runId' => 'run-fini', 'pathId' => 'path_cFINIE',
                       'pathName' => 'La séance qu\'on termine', 'mode' => 'entrainement',
                       'stepCount' => 1,
                       'plan' => [['questions' => 2, 'requis' => 2, 'titre' => 'Un']]]];
$ev[] = ['id' => $unId(), 'type' => 'step_completed', 'ts' => $msNow + 1001,
         'payload' => ['runId' => 'run-fini', 'stepId' => 'z1', 'passed' => true,
                       'exerciseId' => 'calc-add']];
$ev[] = ['id' => $unId(), 'type' => 'run_finished', 'ts' => $msNow + 1002,
         'payload' => ['runId' => 'run-fini', 'pathId' => 'path_cFINIE', 'aborted' => false]];
// PUIS IL JOUE : deux cent cinquante événements d'un autre travail, ce qui est
// une fin d'heure ordinaire pour celui qui a terminé avant les autres.
$ev[] = ['id' => $unId(), 'type' => 'run_started', 'ts' => $msNow + 2000,
         'payload' => ['runId' => 'run-apres', 'pathId' => 'path_cAILLEURS',
                       'pathName' => 'Ses exercices à lui', 'mode' => 'entrainement',
                       'stepCount' => 1,
                       'plan' => [['questions' => 250, 'requis' => 1, 'titre' => 'Un']]]];
for ($i = 0; $i < 250; $i++) {
    $ev[] = ['id' => $unId(), 'type' => 'attempt', 'ts' => $msNow + 2001 + $i,
             'payload' => ['runId' => 'run-apres', 'exerciseId' => 'calc-prio',
                           'correct' => true, 'skillId' => 'num.priorites']];
}
// PAR PAQUETS : le serveur borne la taille d'un envoi, et une sonde qui
// l'ignore mesure un refus plutôt qu'un comportement.
foreach (array_chunk($ev, 100) as $paquet) {
    json('/sync', ['deviceId' => 'sien', 'cursor' => 0, 'events' => $paquet], $sacha);
}

$ligneDeSacha = function () use ($classId, $jetonProf) {
    $r = json('/teacher/live', ['classId' => $classId], $jetonProf);
    foreach ($r['json']['eleves'] ?? [] as $x) {
        if (($x['prenom'] ?? '') === 'Sacha') return $x;
    }
    return [];
};
$av = $ligneDeSacha()['avancement'] ?? null;
verifier('CELUI QUI A FINI SA SÉANCE EST MONTRÉ COMME AYANT FINI',
    is_array($av) && ($av['etat'] ?? '') === 'fini', json_encode($av));
json('/teacher/class', ['classId' => $classId, 'action' => 'imposer', 'pathId' => ''], $jetonProf);

// ── LES SÉANCES DÉJÀ FAITES SE SIGNALENT ───────────────────────────────────
//
// RÉMY, 7 décembre : « les séances déjà faite (donc faite au moins par un
// élève) dans la rubrique les séances dans une classe, il faut les signaler ».
// La liste porte désormais `faite` : combien d'élèves y ont clos une étape, et
// combien sont allés au bout. Léa a clos une étape d'« hier » sans finir ;
// Sacha a fini « celle qu'on termine » ; personne n'a ouvert la dernière.
$personne = $unParcours('Celle que personne n\'a ouverte');
json('/teacher/assign', ['pathId' => $personne, 'classId' => $classId,
                         'pathIdentity' => 'path_cPERSONNE'], $jetonProf);
// ET UNE QUE LÉA A SEULEMENT OUVERTE : une séance imposée s'ouvre toute seule,
// un « Jouer » se presse sans rien faire — ce n'est pas une séance faite.
$ouverte = $unParcours('Ouverte, rien de clos');
json('/teacher/assign', ['pathId' => $ouverte, 'classId' => $classId,
                         'pathIdentity' => 'path_cOUVERTE'], $jetonProf);
json('/sync', ['deviceId' => 'sien', 'cursor' => 0, 'events' => [
    ['id' => '0a0b0c0d-7777-4222-8333-0000000000a1', 'type' => 'run_started', 'ts' => $msNow + 5000,
     'payload' => ['runId' => 'run-ouverte', 'pathId' => 'path_cOUVERTE',
                   'pathName' => 'Ouverte, rien de clos', 'mode' => 'entrainement', 'stepCount' => 1]]]], $lea);
$fait = [];
foreach (json('/teacher/assign', ['classId' => $classId, 'action' => 'list'], $jetonProf)['json']['seances'] ?? [] as $x) {
    $fait[$x['nom']] = $x['faite'] ?? null;
}
verifier('UNE SÉANCE DONT UNE ÉTAPE EST CLOSE EST « FAITE »',
    ($fait['La séance d\'hier']['eleves'] ?? 0) === 1 && ($fait['La séance d\'hier']['finis'] ?? -1) === 0,
    json_encode($fait['La séance d\'hier'] ?? null));
verifier('ET CELLE QU\'UN ÉLÈVE A FINIE LE DIT AUSSI',
    ($fait['La séance qu\'on termine']['eleves'] ?? 0) === 1 && ($fait['La séance qu\'on termine']['finis'] ?? 0) === 1,
    json_encode($fait['La séance qu\'on termine'] ?? null));
verifier('CELLE QUE PERSONNE N\'A OUVERTE NE L\'EST PAS — et l\'effectif est là',
    ($fait['Celle que personne n\'a ouverte']['eleves'] ?? -1) === 0
        && ($fait['Celle que personne n\'a ouverte']['combien'] ?? 0) >= 2,
    json_encode($fait['Celle que personne n\'a ouverte'] ?? null));
verifier('OUVRIR SANS RIEN CLORE N\'EST PAS FAIRE',
    ($fait['Ouverte, rien de clos']['eleves'] ?? -1) === 0,
    json_encode($fait['Ouverte, rien de clos'] ?? null));
// LE TRAVAIL D'UNE SÉANCE NE COMPTE PAS POUR UNE AUTRE : les 250 réponses de
// Sacha sur « ses exercices à lui » ne font d'aucune séance une séance faite.
verifier('UN TRAVAIL HORS SÉANCE NE FAIT AUCUNE SÉANCE',
    count(array_filter($fait, fn ($f) => ($f['eleves'] ?? 0) > 1)) === 0,
    json_encode($fait));

// ── UNE SÉANCE NEUVE EFFACE LE COMPTE À REBOURS DE LA PRÉCÉDENTE ───────────
//
// RÉMY : « Les élèves ont fait une nouvelle séance. Certains étaient déjà
// connectés et malgré la nouvelle séance c'était donné temps écoulé ».
//
// CE QUI SE PASSAIT : le compte à rebours de l'heure d'avant tombait à zéro,
// et le serveur continuait de l'envoyer. L'élève DÉJÀ CONNECTÉ — celui qui l'a
// vu courir — gardait donc « Temps écoulé · On s'arrête là » en travers de sa
// séance NEUVE. Celui qui arrivait après ne voyait rien : la règle « on ne
// l'annonce qu'à ceux qui l'ont vu courir » existait déjà, mais elle ne
// protège pas celui qui ne s'est jamais déconnecté.
//
// ON NE TOUCHE NI À UN DÉLAI DE GRÂCE NI À L'HORLOGE DE L'ÉLÈVE : la réponse
// est écrite depuis la première fois, dans `tempsRestant` — « ce n'est pas une
// question de DURÉE, c'est une question de QUI ». Elle devient ici une question
// de QUELLE SÉANCE, qui est la même règle que pour les permissions
// (`reglageEnVigueur`) : ce qui a été réglé pour l'heure d'avant ne vaut plus.
//
// ON RECULE L'ÉCHÉANCE EN BASE pour avancer l'horloge sans attendre dix minutes.
json('/teacher/class', ['classId' => $classId, 'action' => 'imposer',
                        'pathId' => $premiereSeance], $jetonProf);
$lance = json('/teacher/class', ['classId' => $classId, 'action' => 'chrono',
                        'minutes' => 10, 'aZero' => 'terminer'], $jetonProf);
// « +1 MIN » DÉPLACE LA FIN, il ne relance pas (remarque 232, lot 3).
$plus = json('/teacher/class', ['classId' => $classId, 'action' => 'chrono', 'ajouter' => 60], $jetonProf);
verifier('+1 MIN DÉPLACE LA FIN D\'UNE MINUTE, ET GARDE CE QUI SE PASSE À ZÉRO',
    ($plus['json']['chrono']['finAt'] ?? 0) === ($lance['json']['chrono']['finAt'] ?? -1) + 60
    && ($plus['json']['chrono']['aZero'] ?? '') === 'terminer', $plus['brut']);
enBase()->prepare('UPDATE classes SET chrono_fin = ? WHERE id = ?')
    ->execute([time() - 300, $classId]);
$chronoDe = fn () => json('/session', [], $lea)['json']['session']['chrono'] ?? null;
verifier('UN COMPTE À REBOURS ÉCOULÉ CONTINUE D\'ÊTRE ENVOYÉ',
    is_array($chronoDe()), json_encode($chronoDe()));
$fini = json('/teacher/class', ['classId' => $classId, 'action' => 'chrono', 'ajouter' => 60], $jetonProf);
verifier('ON N\'ALLONGE PAS UN COMPTE À REBOURS ÉCOULÉ', $fini['code'] === 409, $fini['brut']);

// ET IL DOIT LE RESTER TANT QUE C'EST LA MÊME SÉANCE : « Temps écoulé » a un
// sens pour celui qui a vu les minutes descendre, et c'est encore son heure.
//
// CELLE-CI GARDE LA CORRECTION D'ÊTRE TROP LARGE, et ce n'est pas une crainte
// en l'air : la case « plein écran » repasse par `imposer` AVEC LA MÊME SÉANCE
// (js/ui/espaceClasses.js, branche `d.ecranSeance`). Effacer le compte à
// rebours à chaque appel le ferait donc disparaître parce qu'on a coché une
// case au milieu de l'heure.
json('/teacher/class', ['classId' => $classId, 'action' => 'imposer',
                        'pathId' => $premiereSeance, 'pleinEcran' => true], $jetonProf);
verifier('COCHER LE PLEIN ÉCRAN NE L\'EFFACE PAS',
    is_array($chronoDe()), json_encode($chronoDe()));

json('/teacher/class', ['classId' => $classId, 'action' => 'imposer',
                        'pathId' => $deuxiemeParcours], $jetonProf);
verifier('MAIS UNE SÉANCE NEUVE L\'EFFACE',
    $chronoDe() === null, json_encode($chronoDe()));

// ET RETIRER LA SÉANCE L'EFFACE AUSSI : « plus de séance » est la fin de
// l'heure, pas une heure qui continue sans séance.
json('/teacher/class', ['classId' => $classId, 'action' => 'chrono',
                        'minutes' => 10, 'aZero' => 'terminer'], $jetonProf);
json('/teacher/class', ['classId' => $classId, 'action' => 'imposer', 'pathId' => ''], $jetonProf);
verifier('ET RETIRER LA SÉANCE L\'EFFACE AUSSI',
    $chronoDe() === null, json_encode($chronoDe()));

// ON REMET LA SÉANCE DU JOUR EN COURS : ce qui suit mesure le direct, qui n'a
// de séance à montrer que s'il y en a une.
json('/teacher/class', ['classId' => $classId, 'action' => 'imposer',
                        'pathId' => $duJour], $jetonProf);

// ET UNE SÉANCE COMPLÉTÉE EN ROUTE RESTE LA MÊME SÉANCE.
//
// « + un exercice » en pleine heure change le CONTENU du parcours, donc son
// empreinte : l'élève qui l'ouvre après l'ajout en calcule une autre que celle
// figée dans `assignments` — figée exprès, pour que le bilan continue de
// compter le même travail. Sans le NOM comme seconde clef, cet élève-là
// passerait pour n'ayant rien commencé, et c'est l'heure entière qui serait
// fausse sur l'écran du professeur.
json('/sync', ['deviceId' => 'sien', 'cursor' => 0,
               'events' => [
    // PLUS TARD QUE LE PRÉCÉDENT, sinon les deux runs portent le même instant
    // et c'est l'ordre d'arrivée qui tranche — l'essai mesurerait alors le
    // hasard plutôt que la règle.
    ['id' => 'aaaaaaaa-7777-4222-8333-000000000011',
     'type' => 'run_started', 'ts' => $msNow + 60000,
     'payload' => ['runId' => 'run-complete', 'pathId' => 'path_cAUTRE',
                   'pathName' => 'La séance d\'aujourd\'hui', 'mode' => 'entrainement',
                   'stepCount' => 3, 'plan' => [['questions' => 2, 'requis' => 2, 'titre' => 'Un'],
                                                ['questions' => 2, 'requis' => 2, 'titre' => 'Deux'],
                                                ['questions' => 2, 'requis' => 2, 'titre' => 'Trois']]]],
    ['id' => 'aaaaaaaa-7777-4222-8333-000000000012',
     'type' => 'step_completed', 'ts' => $msNow + 60001,
     'payload' => ['runId' => 'run-complete', 'stepId' => 'z1', 'passed' => true,
                   'exerciseId' => 'calc-add']],
]], $lea);
$complete = $avDeLea();
verifier('UNE SÉANCE COMPLÉTÉE EN ROUTE RESTE LA MÊME SÉANCE',
    is_array($complete) && ($complete['runId'] ?? '') === 'run-complete',
    json_encode($complete['runId'] ?? $complete));

// SANS SÉANCE IMPOSÉE, ON NE CACHE RIEN : chacun choisit dans sa liste, et le
// direct montre son dernier travail — c'est ce qu'il a toujours fait.
json('/teacher/class', ['classId' => $classId, 'action' => 'imposer', 'pathId' => ''], $jetonProf);
verifier('SANS SÉANCE IMPOSÉE, LE DIRECT MONTRE LE DERNIER TRAVAIL',
    is_array($avDeLea()));

// L'AUTRE FAÇON : personne ne touche à rien, et l'heure passe. On recule
// l'échéance en base, ce qui est la seule façon d'avancer l'horloge.
json('/teacher/class', ['classId' => $classId, 'action' => 'imposer', 'pathId' => ''], $jetonProf);
json('/teacher/override', ['classId' => $classId, 'exerciseId' => 'calc-sous',
                           'mode' => 'saut', 'studentId' => $leaId], $jetonProf);
verifier('SANS SÉANCE IMPOSÉE, LE SAUT VAUT QUAND MÊME',
    $sauteur(json('/session', [], $lea)['json']['session'], 'calc-sous'));
enBase()->prepare("UPDATE overrides SET expire_le = ? WHERE exercise_id = 'calc-sous'")
    ->execute([time() - 60]);
verifier('MAIS IL NE PASSE PAS LA NUIT',
    !$sauteur(json('/session', [], $lea)['json']['session'], 'calc-sous'));

// ET UNE LIGNE SANS ÉCHÉANCE VAUT ENCORE : ce sont celles d'avant la règle, et
// les éteindre d'un coup retirerait à une classe une permission qu'elle est en
// train d'utiliser.
enBase()->prepare("UPDATE overrides SET expire_le = NULL WHERE exercise_id = 'calc-sous'")
    ->execute();
verifier('UNE PERMISSION D\'AVANT LA RÈGLE N\'EST PAS ÉTEINTE PAR LA MISE À JOUR',
    $sauteur(json('/session', [], $lea)['json']['session'], 'calc-sous'));
json('/teacher/override', ['classId' => $classId, 'action' => 'cancel',
                           'mode' => 'saut'], $jetonProf);

json('/teacher/override', ['classId' => $classId, 'exerciseId' => 'geo-thales',
                           'mode' => 'retire', 'studentId' => $leaId], $jetonProf);
$s = json('/session', [], $lea)['json']['session'];
verifier('L\'EXERCICE EST RETIRÉ, POUR LÉA SEULE', in_array('geo-thales', $s['removed'], true));
$s2 = json('/session', [], $sacha)['json']['session'];
verifier('et Sacha le garde', !in_array('geo-thales', $s2['removed'], true));

// « retire » l'emporte sur « saut » : le professeur qui retire a constaté que
// l'exercice plante, il ne veut pas que l'élève retombe dessus.
json('/teacher/override', ['classId' => $classId, 'exerciseId' => 'num-egypte',
                           'mode' => 'retire', 'studentId' => $leaId], $jetonProf);
$s = json('/session', [], $lea)['json']['session'];
verifier('« retiré » l\'emporte sur « saut autorisé »',
    in_array('num-egypte', $s['removed'], true) && !$sauteur($s, 'num-egypte'));

// ── « TOUT DÉBLOQUER », MAIS POUR QUELQU'UN ─────────────────────────────────
//
// RÉMY : « il faudrait aussi pouvoir mais seulement pour le direct permettre de
// débloquer tous les exercices (et aussi au cas par cas pour l'élève) quand on
// clique dessus », et, sur la portée : « Pour la séance en cours ».
//
// LA GARDE D'ORIGINE TIENT TOUJOURS, et elle avait raison : sauter TOUS les
// exercices pour la CLASSE, ce n'est pas un réglage, c'est annuler la séance.
// La distinction est le DESTINATAIRE, pas le mode.

$r = json('/teacher/override', ['classId' => $classId, 'exerciseId' => '*',
                                'mode' => 'saut'], $jetonProf);
verifier('TOUT DÉBLOQUER POUR LA CLASSE EST REFUSÉ', $r['code'] === 400);

json('/teacher/override', ['classId' => $classId, 'exerciseId' => '*',
                           'mode' => 'saut', 'studentId' => $sachaId], $jetonProf);
$s2 = json('/session', [], $sacha)['json']['session'];
verifier('MAIS ACCORDÉ À UN ÉLÈVE NOMMÉ', $sauteur($s2, '*'));
$s = json('/session', [], $lea)['json']['session'];
verifier('et Léa suit toujours son parcours dans l\'ordre', !$sauteur($s, '*'));

// ── LE RÉGLAGE DIT À QUI IL EST, PAR SON IDENTIFIANT ────────────────────────
//
// La fiche d'un élève doit savoir si c'est LUI qui a la calculatrice. Il y a
// deux Lucas dans la classe de Rémy : un prénom ne désigne personne.
json('/teacher/override', ['classId' => $classId, 'exerciseId' => '*',
                           'mode' => 'calculatrice', 'studentId' => $leaId], $jetonProf);
$liste = json('/teacher/override', ['classId' => $classId, 'action' => 'list'],
              $jetonProf)['json']['reglages'];
$saCalc = null;
foreach ($liste as $x) {
    if ($x['mode'] === 'calculatrice' && $x['exerciseId'] === '*') $saCalc = $x;
}
verifier('LE RÉGLAGE PORTE L\'IDENTIFIANT DE SON ÉLÈVE',
    $saCalc && ($saCalc['pourId'] ?? null) === $leaId);

// Et on le retire par cet identifiant-là : c'est ce que fait sa fiche.
json('/teacher/override', ['classId' => $classId, 'action' => 'cancel',
                           'overrideId' => $saCalc['id']], $jetonProf);
$s = json('/session', [], $lea)['json']['session'];
verifier('et il se retire depuis la fiche, sans toucher aux autres',
    !in_array('*', $s['calculatrice'] ?? [], true));

// --- Annuler un réglage
$over = db()->query("SELECT id FROM overrides WHERE exercise_id = 'geo-thales'")->fetch();
json('/teacher/override', ['classId' => $classId, 'action' => 'cancel',
                           'overrideId' => $over['id']], $jetonProf);
$s = json('/session', [], $lea)['json']['session'];
verifier('annuler un réglage rend l\'exercice obligatoire',
    !in_array('geo-thales', $s['removed'], true));

// ------------------------------------------------------- Mettre de côté -----

titre('7. Mettre un élève de côté, puis tout effacer');

// CE QU'ON COMPTE, ON LE COMPTE AVANT — ET NON PAR CŒUR.
//
// Cette vérification attendait « 5 événements en base », le nombre que la
// section de la synchro poussait ce jour-là. Ajouter six réponses ailleurs dans
// ce fichier la faisait donc tomber, pour une raison qui n'a RIEN à voir avec
// ce qu'elle garde : écarter un élève n'efface pas son travail. C'est la
// quatrième fois qu'un nombre écrit à la main dans une épreuve de ce dépôt se
// retourne contre le travail suivant (voir `docs/frictions.md`). On mesure
// donc l'avant et l'après.
$avantEcart = (int) db()->query('SELECT COUNT(*) c FROM events')->fetch()['c'];

json('/teacher/roster', ['classId' => $classId, 'action' => 'bloquer',
                         'studentId' => $leaId, 'blocked' => true], $jetonProf);

$r = json('/join', ['classCode' => $code, 'firstName' => 'Léa']);
verifier('L\'ÉLÈVE ÉCARTÉ NE SE RATTACHE PLUS', $r['code'] === 403, "code {$r['code']}");

$s = json('/session', [], $lea)['json']['session'];
verifier('son application le sait', ($s['blocked'] ?? null) === true);
$apresEcart = (int) db()->query('SELECT COUNT(*) c FROM events')->fetch()['c'];
verifier('mais son travail n\'est pas perdu',
    $apresEcart === $avantEcart && $avantEcart > 0, "$avantEcart puis $apresEcart");

json('/teacher/roster', ['classId' => $classId, 'action' => 'bloquer',
                         'studentId' => $leaId, 'blocked' => false], $jetonProf);
$r = json('/join', ['classCode' => $code, 'firstName' => 'Léa']);
verifier('réactivé, il se rattache de nouveau', $r['code'] === 200);
$lea = $r['json']['token'];

// --- Le professeur d'à côté ne voit rien
$jetonAutre = json('/teacher/login',
    ['email' => 'autre@essai.test', 'password' => 'x'])['json']['token'] ?? '';
$r = json('/teacher/live', ['classId' => $classId], $jetonAutre);
verifier('UN AUTRE PROFESSEUR N\'OUVRE PAS CETTE CLASSE', $r['code'] >= 400,
    "code {$r['code']}");

// --- Effacer, avec la confirmation écrite
$r = json('/teacher/class', ['classId' => $classId, 'action' => 'empty',
                             'confirmation' => 'oui'], $jetonProf);
verifier('sans écrire EFFACER, rien n\'est effacé',
    (int) db()->query('SELECT COUNT(*) c FROM students')->fetch()['c'] === 2, $r['brut']);

json('/teacher/class', ['classId' => $classId, 'action' => 'empty',
                        'confirmation' => 'EFFACER'], $jetonProf);
verifier('EFFACER efface les élèves',
    (int) db()->query('SELECT COUNT(*) c FROM students')->fetch()['c'] === 0);
verifier('LA CASCADE EMPORTE LEUR TRAVAIL',
    (int) db()->query('SELECT COUNT(*) c FROM events')->fetch()['c'] === 0);
verifier('et leurs messages', (int) db()->query(
    "SELECT COUNT(*) c FROM messages WHERE student_id IS NOT NULL")->fetch()['c'] === 0);

$r = json('/sync', ['deviceId' => 'essai', 'cursor' => 0, 'events' => []], $lea);
verifier('le jeton d\'un élève effacé ne vaut plus rien', $r['code'] === 401);

// --- Supprimer la classe
json('/teacher/class', ['classId' => $classId, 'action' => 'delete',
                        'confirmation' => 'EFFACER'], $jetonProf);
verifier('la classe est supprimée',
    (int) db()->query("SELECT COUNT(*) c FROM classes WHERE name = '6e B'")->fetch()['c'] === 0);


// ------------------------------------------------------------- La purge -----

titre('8. Le coffre : ce qui est écrit sur le disque');

// LA VÉRIFICATION QUI COMPTE, ET LA SEULE QUI PROUVE QUELQUE CHOSE : on ouvre
// le fichier de base avec un éditeur de texte, comme le ferait celui qui l'a
// récupéré, et l'on cherche les prénoms. S'ils y sont, tout le reste du
// chiffrement est décoratif.
$eleveCoffre = uuidv4();
$classeCoffre = uuidv4();
db()->prepare('INSERT INTO classes (id, teacher_id, name, join_code) VALUES (?, ?, ?, ?)')
    ->execute([$classeCoffre, $profId, 'Coffre', 'COFFRE']);
$r = json('/join', ['classCode' => 'COFFRE', 'firstName' => 'Anastasia']);
$jetonCoffre = $r['json']['token'] ?? '';
verifier('une élève se rattache à la classe d\'essai', $jetonCoffre !== '');

json('/sync', ['deviceId' => 'd', 'cursor' => 0, 'events' => [[
    'id' => uuidv4(), 'type' => 'attempt', 'ts' => (int) (microtime(true) * 1000),
    'payload' => ['exerciseId' => 'num-rang', 'reponseEleve' => 'quarante-deux-mille'],
]]], $jetonCoffre);

$eleveC = db()->query("SELECT id FROM students WHERE first_name_key IS NOT NULL
                       AND class_id = '$classeCoffre'")->fetch();
db()->prepare('INSERT INTO messages (id, student_id, body) VALUES (?, ?, ?)')
    ->execute([uuidv4(), $eleveC['id'], chiffrer('Anastasia, revois la soustraction posée.')]);

// … mais l'application, elle, lit tout normalement.
// UN CURSEUR OUVERT GÈLE LA BASE POUR TOUT LE MONDE — le piège de cet essai.
//
// On écrivait ici `$s->fetch()` et l'on gardait `$s` en vie. Une seule ligne
// lue, curseur non épuisé : SQLite tient alors une transaction de lecture sur
// cette connexion, et TOUT CE QU'ON ÉCRIT ENSUITE cesse d'être visible aux
// autres processus. Le serveur d'essai continuait donc de voir une classe
// effacée et pas une classe créée — trois quarts d'heure à chercher un bug
// dans l'administration qui n'y était pas.
//
// `fetchAll()` épuise le curseur et referme la lecture. La règle vaut pour tout
// ce fichier : on ne garde jamais un `PDOStatement` à moitié lu.
$s = db()->prepare('SELECT first_name FROM students WHERE id = ?');
$s->execute([$eleveC['id']]);
$lu = $s->fetchAll();
verifier('le serveur relit le prénom sans peine',
    dechiffrer($lu[0]['first_name'] ?? '') === 'Anastasia');

$msg = json('/session', [], $jetonCoffre)['json']['session']['messages'] ?? [];
verifier('et l\'élève reçoit le mot en clair',
    str_contains($msg[0]['body'] ?? '', 'soustraction'), json_encode($msg));

// L'index aveugle : on retrouve l'élève sans savoir lire son prénom, et les
// majuscules et les accents ne créent plus de doublons.
$r = json('/join', ['classCode' => 'COFFRE', 'firstName' => 'ANASTASIA']);
verifier('« ANASTASIA » RETROUVE LE COMPTE DE « Anastasia »',
    ($r['json']['studentId'] ?? '') === $eleveC['id']);
$r = json('/join', ['classCode' => 'COFFRE', 'firstName' => '  anastasia ']);
verifier('les espaces en trop et la casse aussi',
    ($r['json']['studentId'] ?? '') === $eleveC['id']);
verifier('et cela n\'a créé qu\'une seule élève',
    (int) db()->query("SELECT COUNT(*) c FROM students WHERE class_id = '$classeCoffre'")
        ->fetch()['c'] === 1);

$r = json('/join', ['classCode' => 'COFFRE', 'firstName' => 'Anastasia B.']);
verifier('mais « Anastasia B. » reste une autre élève',
    ($r['json']['studentId'] ?? '') !== $eleveC['id']);

// Une clé qui change ne doit pas rendre du charabia lisible.
verifier('un bloc modifié ne se déchiffre pas silencieusement',
    dechiffrer('v1:' . base64_encode(random_bytes(60))) === null);
verifier('un texte en clair d\'avant le coffre se relit tel quel',
    dechiffrer('Léa') === 'Léa');

titre('9. La liste du professeur : identifiant et code');

// Rémy : « pour la connexion, fais aussi une connexion avec identifiant et code
// élève, je fournirai la liste. » On colle la liste, on ouvre avec un billet.
$classeL = uuidv4();
db()->prepare('INSERT INTO classes (id, teacher_id, name, join_code) VALUES (?, ?, ?, ?)')
    ->execute([$classeL, $profId, 'Liste', 'LISTE1']);
// LA LISTE SE COLLE DEPUIS LE LOGICIEL, par `/teacher/roster`. Elle passait
// par `api/admin/eleves.php`, qui a disparu avec les classes — mais c'est la
// MÊME mise en œuvre qui travaille : `lib/eleves.php`, pas une copie. Ce que
// cette section éprouve n'a donc pas bougé d'une ligne.
$r = json('/teacher/roster', ['classId' => $classeL, 'action' => 'importer',
    'liste' => "Léa Durand\nJean-Luc Martin ; jeanluc.martin\nEmma Dupont ; emma.dupont ; 4KP2"],
    $jetonProf);
verifier('la liste collée est acceptée', $r['code'] === 200, $r['brut']);

$s = db()->prepare('SELECT first_name, login, access_code FROM students WHERE class_id = ?');
$s->execute([$classeL]);
$liste = [];
foreach ($s->fetchAll() as $e) {
    $liste[(string) dechiffrer($e['login'])] = [dechiffrer($e['first_name']), dechiffrer($e['access_code'])];
}
verifier('trois élèves sont entrés dans la liste', count($liste) === 3, implode(', ', array_keys($liste)));
verifier('L\'IDENTIFIANT SE FABRIQUE DEPUIS LE NOM',
    isset($liste['lea.durand']), implode(', ', array_keys($liste)));
verifier('un identifiant donné à la main est respecté', isset($liste['jeanluc.martin']));
verifier('un code donné à la main aussi', ($liste['emma.dupont'][1] ?? '') === '4KP2');
verifier('les codes fabriqués font quatre signes dictables',
    (bool) preg_match('/^[2-9A-HJ-NP-Z]{4}$/', $liste['lea.durand'][1] ?? ''), $liste['lea.durand'][1] ?? '');

// --- Les identifiants trop longs (balayage de décembre, ligne D12)
require_once $API . '/lib/liste.php';
verifier('UN NOM COMPOSÉ DE PRONOTE DONNE UN IDENTIFIANT COURT',
    identifiantFabrique('DE LA FONTAINE Jean-Baptiste') === 'fontaine.jean',
    identifiantFabrique('DE LA FONTAINE Jean-Baptiste'));
verifier('un nom court ne change pas',
    identifiantFabrique('MARTIN Léa') === 'martin.lea' && identifiantFabrique('NGUYEN Thi Mai') === 'nguyen.thi.mai');
verifier('« LE Minh » garde son nom, qui n\'est fait que d\'une particule',
    identifiantFabrique('LE Minh-Châu Bao-Ngoc Thanh') === 'le.minh',
    identifiantFabrique('LE Minh-Châu Bao-Ngoc Thanh'));
verifier('sans capitales, on ne devine pas où est le nom',
    identifiantFabrique('Jean-Baptiste de la Fontaine') === 'jean-baptiste.de.la.fontaine');
$classeD12 = uuidv4();
db()->prepare('INSERT INTO classes (id, teacher_id, name, join_code) VALUES (?, ?, ?, ?)')
    ->execute([$classeD12, $profId, 'Longs', 'LONGS1']);
json('/teacher/roster', ['classId' => $classeD12, 'action' => 'importer',
    'liste' => "DE LA FONTAINE Jean-Baptiste ; de.la.fontaine.jean-baptiste ; 7KQ3\nMARTIN-DUPONT Marie-Charlotte"],
    $jetonProf);
$ap = json('/teacher/roster', ['classId' => $classeD12, 'action' => 'apercu',
    'texte' => "DE LA FONTAINE Jean-Baptiste\nMARTIN-DUPONT Marie-Charlotte"], $jetonProf);
$sorts = array_map(static fn ($l) => $l['login'] . ':' . $l['sort'], $ap['json']['apercu']['lignes'] ?? []);
verifier('RECOLLÉ, L\'ÉLÈVE INSCRIT SOUS L\'IDENTIFIANT LONG EST CONNU, PAS UN HOMONYME',
    in_array('fontaine.jean:connu', $sorts, true), implode(', ', $sorts) ?: $ap['brut']);
verifier('et celui entré sous la règle courte est reconnu sous « martin-dupont.marie »',
    in_array('martin-dupont.marie:connu', $sorts, true), implode(', ', $sorts));
verifier('l\'ancien billet ouvre toujours',
    json('/login', ['login' => 'de.la.fontaine.jean-baptiste', 'code' => '7KQ3'])['code'] === 200);

// --- LE QCM DU PROFESSEUR (docs/qcm.md ; Rémy, remarques 95, 97 et 100)
require_once $API . '/lib/qcm.php';
require_once $API . '/lib/grading.php';
$unQcm = ['titre' => 'Fractions', 'questions' => [
    ['texte' => 'Combien font 3/4 + 1/4 ?', 'propositions' => [
        ['texte' => '1', 'juste' => true],
        ['texte' => '4/8', 'juste' => false, 'pourquoi' => 'tu as additionné les dénominateurs'],
        ['texte' => '3/16', 'juste' => false]], 'explication' => 'Le dénominateur reste 4.'],
    ['texte' => 'Quels nombres sont pairs ?', 'propositions' => [
        ['texte' => '12', 'juste' => true], ['texte' => '7', 'juste' => false], ['texte' => '30', 'juste' => true]]],
], 'reglages' => ['montrer' => 'pourquoi', 'penalite' => 0, 'melange' => false]];
$r = json('/teacher/qcm', ['action' => 'enregistrer', 'qcm' => $unQcm], $jetonProf);
verifier('LE PROFESSEUR RANGE SON QCM AU SERVEUR', $r['code'] === 200 && !empty($r['json']['id'])
    && ($r['json']['questions'] ?? 0) === 2, $r['brut']);
$idQcm = (string) ($r['json']['id'] ?? '');
// LE NOMBRE DE PROPOSITIONS ET « PLUSIEURS BONNES RÉPONSES » (remarques 105 et
// 106 : « 4 par défaut. Et une option pour dire qu'il y a plusieurs réponses »).
$regLu = json('/teacher/qcm', ['action' => 'lire', 'id' => $idQcm], $jetonProf)['json']['qcm']['reglages'] ?? [];
verifier('UN QCM RANGÉ SANS CES RÉGLAGES les reçoit : 4 propositions, et « plusieurs » puisqu\'il en porte une',
    ($regLu['propositions'] ?? null) === 4 && ($regLu['plusieurs'] ?? null) === true, json_encode($regLu));
$uneSeule = ['titre' => 't', 'questions' => [['texte' => 'a', 'propositions' => [
    ['texte' => '1', 'juste' => true], ['texte' => '2', 'juste' => false], ['texte' => '3', 'juste' => false]]]]];
$reg = fn ($r) => normaliserQcm($uneSeule + ['reglages' => $r])['qcm']['reglages'];
verifier('« plusieurs » est faux par défaut quand aucune question n\'en a deux, et 3 propositions restent 3',
    $reg([])['plusieurs'] === false && $reg(['propositions' => 3])['propositions'] === 3
    && $reg(['plusieurs' => true])['plusieurs'] === true);
verifier('un nombre de propositions inconnu revient à 4',
    $reg(['propositions' => 7])['propositions'] === 4 && $reg(['propositions' => 'x'])['propositions'] === 4);
$avecDeux = $unQcm;
$avecDeux['reglages']['plusieurs'] = false;
verifier('« plusieurs » NE MENT PAS : un QCM qui porte une question à deux bonnes réponses l\'a, quoi qu\'on envoie',
    normaliserQcm($avecDeux)['qcm']['reglages']['plusieurs'] === true);
$sansBonne = $unQcm;
$sansBonne['questions'][1]['propositions'][0]['juste'] = false;
$sansBonne['questions'][1]['propositions'][2]['juste'] = false;
$r = json('/teacher/qcm', ['action' => 'enregistrer', 'qcm' => $sansBonne], $jetonProf);
verifier('un QCM dont une question n\'a pas de bonne réponse est refusé, et la question est nommée',
    $r['code'] === 400 && str_contains((string) ($r['json']['message'] ?? ''), 'question 2'), $r['brut']);
verifier('un autre professeur ne lit pas ce QCM — sa clé non plus',
    json('/teacher/qcm', ['action' => 'lire', 'id' => $idQcm], $jetonAutre)['code'] === 403);

$jetonQcm = json('/login', ['login' => 'emma.dupont', 'code' => '4KP2'])['json']['token'] ?? '';
$sujetQcm = json('/qcm', ['action' => 'sujet', 'id' => $idQcm], $jetonQcm);
verifier('L\'ÉLÈVE REÇOIT LE SUJET SANS LA CLÉ — ni « juste », ni le pourquoi, ni l\'explication',
    $sujetQcm['code'] === 200 && !str_contains($sujetQcm['brut'], 'juste') && !str_contains($sujetQcm['brut'], 'dénominateurs')
    && !str_contains($sujetQcm['brut'], 'reste 4'), $sujetQcm['brut']);
verifier('et il sait qu\'une question attend plusieurs réponses',
    ($sujetQcm['json']['sujet']['questions'][1]['plusieurs'] ?? null) === true
    && ($sujetQcm['json']['sujet']['questions'][0]['plusieurs'] ?? null) === false);
$c = json('/qcm', ['action' => 'rendre', 'id' => $idQcm, 'reponses' => ['0' => [1], '1' => [0]]], $jetonQcm);
$credits = array_map(fn ($q) => $q['credit'], $c['json']['corrige']['questions'] ?? []);
verifier('LE SERVEUR CORRIGE : faux à la première, la moitié à la seconde (une bonne cochée sur deux)',
    $credits === [0, 0.5] || $credits === [0.0, 0.5], json_encode($credits));
verifier('et il dit pourquoi la proposition cochée était fausse, et quelles étaient les bonnes',
    (($c['json']['corrige']['questions'][0]['pourquoi'] ?? [])['1'] ?? '') === 'tu as additionné les dénominateurs'
    && ($c['json']['corrige']['questions'][1]['bonnes'] ?? null) === [0, 2], $c['brut']);
$c2 = json('/qcm', ['action' => 'rendre', 'id' => $idQcm, 'reponses' => ['0' => [0], '1' => [0, 2]]], $jetonQcm);
verifier('UNE SECONDE COPIE NE SE CORRIGE PAS : la première reste, et c\'est elle qu\'on renvoie',
    !empty($c2['json']['dejaRendue'])
    && array_map(fn ($q) => $q['credit'], $c2['json']['corrige']['questions'] ?? []) == [0, 0.5], $c2['brut']);
verifier('le sujet redemandé porte la correction de la copie rendue',
    !empty(json('/qcm', ['action' => 'sujet', 'id' => $idQcm], $jetonQcm)['json']['corrige']));
verifier('le professeur essaie son QCM : corrigé, et rien n\'est gardé',
    json('/qcm', ['action' => 'rendre', 'id' => $idQcm, 'reponses' => ['0' => [0]]], $jetonProf)['json']['dejaRendue'] === false
    && json('/qcm', ['action' => 'rendre', 'id' => $idQcm, 'reponses' => ['0' => [1]]], $jetonProf)['json']['corrige']['questions'][0]['credit'] == 0);

// LE CHRONO PAR QUESTION ET LE TEMPS MAJORÉ (remarques 106 et 107 : « un
// chrono par question avec temps supplémentaire pour certains élèves si dys »,
// « configurer dans les classes »).
$chronoQcm = $unQcm;
$chronoQcm['titre'] = 'Chronométré';
$chronoQcm['reglages']['chrono'] = 15;
$idChrono = (string) (json('/teacher/qcm', ['action' => 'enregistrer', 'qcm' => $chronoQcm], $jetonProf)['json']['id'] ?? '');
$secondes = fn () => json('/qcm', ['action' => 'sujet', 'id' => $idChrono], $jetonQcm)['json']['sujet']['chrono'] ?? null;
verifier('UN QCM CHRONOMÉTRÉ : l\'élève reçoit ses secondes par question avec le sujet', $secondes() === 15);
$chronoDe = fn ($v) => normaliserQcm(['reglages' => ['chrono' => $v]] + $chronoQcm)['qcm']['reglages']['chrono'];
verifier('un QCM sans chrono en donne 0 ; le temps se règle À LA SECONDE (remarque 108), de 5 s à 10 min',
    ($sujetQcm['json']['sujet']['chrono'] ?? null) === 0
    && $chronoDe(17) === 17 && $chronoDe(3) === 5 && $chronoDe(900) === 600 && $chronoDe(0) === 0 && $chronoDe('x') === 0,
    json_encode([$chronoDe(17), $chronoDe(3), $chronoDe(900)]));
$emma = array_values(array_filter(json('/teacher/roster', ['classId' => $classeL, 'action' => 'list'], $jetonProf)['json']['eleves'] ?? [],
    fn ($e) => $e['login'] === 'emma.dupont'))[0] ?? [];
$temps = fn ($t, $jeton = null) => json('/teacher/roster',
    ['classId' => $classeL, 'action' => 'temps', 'studentId' => $emma['id'] ?? '', 'temps' => $t], $jeton ?? $jetonProf);
$r = $temps('33');
verifier('LE PROFESSEUR DONNE UN TIERS-TEMPS À EMMA (+ 33 %), dans sa classe : 15 s deviennent 20',
    $r['code'] === 200 && $secondes() === 20, $r['brut']);
$emmaLue = array_values(array_filter($r['json']['eleves'] ?? [], fn ($e) => $e['login'] === 'emma.dupont'))[0] ?? [];
verifier('et la liste de la classe le lui dit, à lui seul', ($emmaLue['tempsMajore'] ?? '') === '33');
$sujetEmma = json('/qcm', ['action' => 'sujet', 'id' => $idChrono], $jetonQcm)['brut'];
verifier('L\'ÉLÈVE NE REÇOIT QUE DES SECONDES : ni « tiers », ni « majoré » dans son sujet',
    !preg_match('/tiers|major|temps_/i', $sujetEmma), $sujetEmma);
$temps('100');
$double = $secondes();
$temps('50');
$moitie = $secondes();
$temps('7');
$fin = $secondes();
$temps('sans');
$sans = $secondes();
verifier('AU POUR-CENT PRÈS (remarque 108) : + 50 %, + 100 %, + 7 %, et « sans chrono »',
    $moitie === 23 && $double === 30 && $fin === 17 && $sans === 0, json_encode([$moitie, $double, $fin, $sans]));
$temps('');
verifier('rendue au temps de tous', $secondes() === 15);
// ── ET SES JEUX CHRONOMÉTRÉS (Micro-Défis, remarque 115 : « 5. ok ») ──────
// Le même chemin : le professeur règle, l'élève reçoit un NOMBRE — le
// facteur de ses délais —, jamais l'étiquette.
$coef = fn () => json('/sync', ['deviceId' => 'emma-jeux', 'cursor' => 0, 'events' => []],
    $jetonQcm)['json']['session']['coefTemps'] ?? null;
$c1 = $coef();
$temps('33');
$c133 = $coef();
$temps('sans');
$c0 = $coef();
$temps('');
verifier('SES JEUX AUSSI : facteur 1 pour tous, 1,33 pour un tiers-temps, 0 pour « sans chrono »',
    $c1 == 1 && abs((float) $c133 - 1.33) < 0.001 && $c0 == 0 && $coef() == 1,
    json_encode([$c1, $c133, $c0]));
verifier('un temps inconnu est refusé, et au-delà de + 300 % aussi',
    $temps('triple')['code'] === 400 && $temps('400')['code'] === 400 && $temps('-5')['code'] === 400 && $secondes() === 15);
verifier('un autre professeur ne règle pas le temps d\'un élève qui n\'est pas à lui', $temps('100', $jetonAutre)['code'] !== 200
    && $secondes() === 15);
// PAR UNE AUTRE DE SES CLASSES non plus : l'élève doit être DANS la classe
// qu'on nomme — sans quoi « Coffre » réglerait le temps d'Emma.
$parAilleurs = json('/teacher/roster',
    ['classId' => $classeCoffre, 'action' => 'temps', 'studentId' => $emma['id'] ?? '', 'temps' => '100'], $jetonProf);
verifier('ni par une autre classe du même professeur', $parAilleurs['code'] === 404 && $secondes() === 15, $parAilleurs['brut']);
verifier('le professeur qui essaie son QCM a le temps de tous',
    (json('/qcm', ['action' => 'sujet', 'id' => $idChrono], $jetonProf)['json']['sujet']['chrono'] ?? null) === 15);
// IL PORTE LES MÊMES QUESTIONS QUE « Fractions » : on le retire, sans quoi
// « Mes questions », plus bas, compterait un QCM de plus.
json('/teacher/qcm', ['action' => 'supprimer', 'id' => $idChrono], $jetonProf);

// LES GRILLES PAPIER SAISIES PAR LE PROFESSEUR (remarques 109 et 110 :
// « saisir au clavier les réponses d'une grille papier »).
$papierQcm = ['titre' => 'Sur feuille', 'questions' => [
    ['texte' => 'p ?', 'propositions' => [['texte' => 'p1', 'juste' => true], ['texte' => 'p2', 'juste' => false]]],
    ['texte' => 'q ?', 'propositions' => [['texte' => 'q1', 'juste' => false], ['texte' => 'q2', 'juste' => true]]],
], 'reglages' => []];
$idPapier = (string) (json('/teacher/qcm', ['action' => 'enregistrer', 'qcm' => $papierQcm], $jetonProf)['json']['id'] ?? '');
$saisir = fn ($id, $sid, $rep, $extra = [], $jeton = null) => json('/teacher/qcm',
    ['action' => 'saisir', 'id' => $id, 'classId' => $classeL, 'studentId' => $sid, 'reponses' => $rep] + $extra, $jeton ?? $jetonProf);
$r = $saisir($idPapier, $emma['id'] ?? '', ['0' => [0], '1' => [0]]);
verifier('LA GRILLE PAPIER D\'EMMA, SAISIE : le serveur la corrige avec sa clé (1 / 2) et la marque « papier »',
    $r['code'] === 200 && ($r['json']['corrige']['points'] ?? null) == 1 && !empty($r['json']['corrige']['papier']), $r['brut']);
$notesPapier = json('/teacher/qcm', ['action' => 'notes', 'id' => $idPapier, 'classId' => $classeL], $jetonProf)['json']['eleves'] ?? [];
$emmaNote = array_values(array_filter($notesPapier, fn ($e) => $e['id'] === ($emma['id'] ?? '')))[0]['points'] ?? null;
verifier('elle entre dans la colonne Pronote', $emmaNote == 1, json_encode($notesPapier));
verifier('une seconde saisie sans « remplacer » est refusée — une faute de frappe se corrige exprès',
    $saisir($idPapier, $emma['id'] ?? '', ['0' => [0], '1' => [1]])['code'] === 409);
$r = $saisir($idPapier, $emma['id'] ?? '', ['0' => [0], '1' => [1]], ['remplacer' => true]);
verifier('« remplacer » la refait : 2 / 2, et une seule copie',
    $r['code'] === 200 && ($r['json']['corrige']['points'] ?? null) == 2 && !empty($r['json']['remplacee'])
    && db()->query("SELECT COUNT(*) FROM qcm_copies WHERE qcm_id = " . db()->quote($idPapier))->fetchColumn() == 1, $r['brut']);
$r = $saisir($idQcm, $emma['id'] ?? '', ['0' => [0]], ['remplacer' => true]);
verifier('UNE COPIE RENDUE EN LIGNE NE SE REMPLACE PAS par une grille papier, même « remplacer »',
    $r['code'] === 409 && ($r['json']['error'] ?? '') === 'deja_rendue', $r['brut']);
verifier('un autre professeur ne saisit rien dans un QCM qui n\'est pas le sien',
    $saisir($idPapier, $emma['id'] ?? '', ['0' => [0]], ['remplacer' => true], $jetonAutre)['code'] === 403);
verifier('ni pour un élève d\'une autre classe',
    json('/teacher/qcm', ['action' => 'saisir', 'id' => $idPapier, 'classId' => $classeCoffre, 'studentId' => $emma['id'] ?? '',
        'reponses' => ['0' => [0]]], $jetonProf)['code'] === 404);
$copies = json('/teacher/qcm', ['action' => 'copies', 'id' => $idQcm, 'classId' => $classeL], $jetonProf)['json']['eleves'] ?? [];
$copiesP = json('/teacher/qcm', ['action' => 'copies', 'id' => $idPapier, 'classId' => $classeL], $jetonProf)['json']['eleves'] ?? [];
$de = fn ($l) => array_values(array_filter($l, fn ($e) => $e['id'] === ($emma['id'] ?? '')))[0]['copie'] ?? null;
verifier('la liste des copies dit « en ligne » ou « papier », élève par élève',
    $de($copies) === 'en ligne' && $de($copiesP) === 'papier', json_encode([$de($copies), $de($copiesP)]));
// IL PORTE UNE COPIE : on le retire, pour ne pas changer les comptes plus bas.
json('/teacher/qcm', ['action' => 'supprimer', 'id' => $idPapier], $jetonProf);

// LE BILAN PROPOSITION PAR PROPOSITION (lot 3 de docs/qcm.md).
$bq = json('/teacher/qcm', ['action' => 'bilanClasse', 'classId' => $classeL], $jetonProf);
$fractions = array_values(array_filter($bq['json']['qcms'] ?? [], fn ($x) => $x['id'] === $idQcm))[0] ?? [];
$n = fn ($rang, $id) => $fractions['questions'][$rang]['propositions'][$id]['n'] ?? -1;
verifier('LE BILAN COMPTE CHAQUE PROPOSITION : une copie, B choisie à la 1, A à la 2',
    ($fractions['copies'] ?? 0) === 1 && $n(0, 1) === 1 && $n(0, 0) === 0 && $n(1, 0) === 1
    && ($fractions['questions'][0]['propositions'][1]['pourquoi'] ?? '') === 'tu as additionné les dénominateurs'
    && ($fractions['questions'][1]['reussite'] ?? null) == 0.5, $bq['brut']);
verifier('et un autre professeur n\'y lit rien',
    json('/teacher/qcm', ['action' => 'bilanClasse', 'classId' => $classeL], $jetonAutre)['code'] !== 200);

// LOT 2 : « MES QCM » DIT SES COPIES, « MES QUESTIONS » NE SE RÉPÈTE PAS (remarques 101, 102).
$liste = json('/teacher/qcm', ['action' => 'lister'], $jetonProf)['json']['qcms'] ?? [];
$ligne = array_values(array_filter($liste, fn ($x) => $x['id'] === $idQcm))[0] ?? [];
verifier('« MES QCM » COMPTE LES COPIES RENDUES', ($ligne['copies'] ?? -1) === 1, json_encode($ligne));
$autre = ['titre' => 'Fractions bis', 'questions' => [$unQcm['questions'][0],
    ['texte' => 'Combien font 1/2 + 1/2 ?', 'propositions' => [['texte' => '1', 'juste' => true], ['texte' => '2/4', 'juste' => false]]]],
    'reglages' => $unQcm['reglages']];
$idBis = (string) (json('/teacher/qcm', ['action' => 'enregistrer', 'qcm' => $autre], $jetonProf)['json']['id'] ?? '');
$banque = json('/teacher/qcm', ['action' => 'banque'], $jetonProf)['json']['questions'] ?? [];
$troisQuarts = array_values(array_filter($banque, fn ($q) => $q['texte'] === 'Combien font 3/4 + 1/4 ?'));
verifier('« MES QUESTIONS » : trois questions et non quatre — la même ne revient pas, elle dit ses deux QCM',
    count($banque) === 3 && count($troisQuarts) === 1 && count($troisQuarts[0]['depuis'] ?? []) === 2
    && ($troisQuarts[0]['propositions'][0]['juste'] ?? null) === true, json_encode($banque));
verifier('et un autre professeur n\'y voit rien du nôtre',
    (json('/teacher/qcm', ['action' => 'banque'], $jetonAutre)['json']['questions'] ?? null) === []);

// LOT 3 : NEUTRALISER, LES NOTES DE LA CLASSE (remarque 101).
$copieEmma = fn () => json('/qcm', ['action' => 'sujet', 'id' => $idQcm], $jetonQcm)['json']['corrige'] ?? [];
$r = json('/teacher/qcm', ['action' => 'neutraliser', 'id' => $idQcm, 'rang' => 0, 'neutre' => true], $jetonProf);
$ce = $copieEmma();
verifier('NEUTRALISER LA QUESTION 1 : la copie déjà rendue se relit sur 1 point — 0,5 / 1 au lieu de 0,5 / 2',
    $r['code'] === 200 && ($ce['points'] ?? null) == 0.5 && ($ce['total'] ?? null) == 1
    && !empty($ce['questions'][0]['neutralisee']) && empty($ce['questions'][1]['neutralisee']), json_encode($ce));
$bq = json('/teacher/qcm', ['action' => 'bilanClasse', 'classId' => $classeL], $jetonProf)['json']['qcms'] ?? [];
$f = array_values(array_filter($bq, fn ($x) => $x['id'] === $idQcm))[0] ?? [];
verifier('le bilan la marque, et sa moyenne est celle des notes relues',
    !empty($f['questions'][0]['neutralisee']) && ($f['moyenne'] ?? null) == 0.5 && ($f['total'] ?? null) == 1, json_encode($f));
$notes = json('/teacher/qcm', ['action' => 'notes', 'id' => $idQcm, 'classId' => $classeL], $jetonProf);
$emma = array_values(array_filter($notes['json']['eleves'] ?? [], fn ($e) => $e['nom'] === 'Emma Dupont'))[0] ?? [];
$sansCopie = array_filter($notes['json']['eleves'] ?? [], fn ($e) => $e['points'] === null);
verifier('LES NOTES DE LA CLASSE : Emma 0,5 sur 1, et les élèves sans copie sont là, sans note',
    $notes['code'] === 200 && ($emma['points'] ?? null) == 0.5 && ($emma['total'] ?? null) == 1 && count($sansCopie) >= 1,
    $notes['brut']);
$modifie = $unQcm;
$modifie['id'] = $idQcm;
$modifie['titre'] = 'Fractions (retouché)';
json('/teacher/qcm', ['action' => 'enregistrer', 'qcm' => $modifie], $jetonProf);
verifier('la neutralisation survit à une modification du QCM (elle se règle dans Les bilans)',
    (json('/teacher/qcm', ['action' => 'lire', 'id' => $idQcm], $jetonProf)['json']['qcm']['reglages']['neutralisees'] ?? null) === [0]);
verifier('on ne neutralise pas toutes les questions — il doit en rester une qui compte',
    json('/teacher/qcm', ['action' => 'neutraliser', 'id' => $idQcm, 'rang' => 1, 'neutre' => true], $jetonProf)['code'] === 400);
verifier('un autre professeur ne neutralise rien',
    json('/teacher/qcm', ['action' => 'neutraliser', 'id' => $idQcm, 'rang' => 0, 'neutre' => false], $jetonAutre)['code'] === 403);
$rejugeNeutre = gradeRun(['runId' => 'r', 'pathId' => 'p', 'pathName' => 'QCM', 'steps' => [], 'plan' => [],
    'policy' => ['mode' => 'evaluation', 'grading' => ['rule' => 'firstTry', 'scale' => 20, 'arrondi' => 0.5]],
    'attempts' => [
        ['itemSeed' => "qcm|$idQcm|0", 'stepId' => 's', 'correct' => false, 'attemptIndex' => 0, 'credit' => 0,
         'qcm' => ['id' => $idQcm, 'rang' => 0]],
        ['itemSeed' => "qcm|$idQcm|1", 'stepId' => 's', 'correct' => false, 'attemptIndex' => 0, 'credit' => 0.5,
         'qcm' => ['id' => $idQcm, 'rang' => 1]]]], null, fn ($id, $rang) => $rang === 0 ? null : 0.5);
verifier('LE REJUGEMENT SORT LA QUESTION NEUTRALISÉE DU BARÈME : 0,5 sur 1 fait 10/20, et non 5/20',
    $rejugeNeutre['note'] == 10, json_encode($rejugeNeutre['note']));
$r = json('/teacher/qcm', ['action' => 'neutraliser', 'id' => $idQcm, 'rang' => 0, 'neutre' => false], $jetonProf);
verifier('REMETTRE LA QUESTION rend la note d\'avant, rien n\'a été perdu',
    $r['code'] === 200 && ($copieEmma()['total'] ?? null) == 2 && ($copieEmma()['points'] ?? null) == 0.5);
json('/teacher/qcm', ['action' => 'supprimer', 'id' => $idBis], $jetonProf);

// REMARQUE 103 : L'ORIGINE D'UNE QUESTION TIRÉE D'UN EXERCICE — gardée, vérifiée, jamais chez l'élève.
$genere = $unQcm;
$genere['titre'] = 'Généré';
$genere['questions'][0]['origine'] = ['exo' => 'frac-add', 'index' => 12, 'total' => 40];
$genere['questions'][1]['origine'] = ['exo' => '../../etc/passwd', 'index' => 'x', 'total' => 40];
$idGen = (string) (json('/teacher/qcm', ['action' => 'enregistrer', 'qcm' => $genere], $jetonProf)['json']['id'] ?? '');
$luGen = json('/teacher/qcm', ['action' => 'lire', 'id' => $idGen], $jetonProf)['json']['qcm']['questions'] ?? [];
verifier('L\'ORIGINE D\'UNE QUESTION GÉNÉRÉE EST GARDÉE — et une origine trafiquée est jetée',
    ($luGen[0]['origine'] ?? null) === ['exo' => 'frac-add', 'index' => 12, 'total' => 40]
    && !isset($luGen[1]['origine']), json_encode($luGen));
verifier('l\'élève ne la reçoit pas avec le sujet',
    !str_contains(json('/qcm', ['action' => 'sujet', 'id' => $idGen], $jetonQcm)['brut'], 'origine'));
json('/teacher/qcm', ['action' => 'supprimer', 'id' => $idGen], $jetonProf);

// LE CRÉDIT, RÈGLE PAR RÈGLE (remarques 97 et 100).
$q1 = normaliserQcm($unQcm)['qcm']['questions'][0];
$q2 = normaliserQcm($unQcm)['qcm']['questions'][1];
verifier('une seule bonne : juste 1, faux 0 sans pénalité, −0,5 avec, « Je ne sais pas » 0',
    creditDeQuestion($q1, [0]) === 1.0 && creditDeQuestion($q1, [1]) === 0.0
    && creditDeQuestion($q1, [1], 0.5) === -0.5 && creditDeQuestion($q1, ['nsp'], 1.0) === 0.0);
verifier('plusieurs bonnes : partielle, jamais sous zéro sans pénalité, bornée à −pénalité avec',
    creditDeQuestion($q2, [0, 2]) === 1.0 && creditDeQuestion($q2, [0]) === 0.5
    && creditDeQuestion($q2, [1]) === 0.0 && creditDeQuestion($q2, [1], 1.0) === -0.5
    && creditDeQuestion($q2, [0, 1]) === 0.0);
verifier('un identifiant inventé ne compte pas', creditDeQuestion($q1, [0, 9]) === 1.0 && creditDeQuestion($q1, [9]) === 0.0);

// LE REJUGEMENT : un navigateur qui se dit 1 sur 1 partout ne change pas la note.
$runQcm = ['runId' => 'r-qcm', 'pathId' => 'p', 'pathName' => 'QCM', 'steps' => [], 'plan' => [],
    'policy' => ['mode' => 'evaluation', 'grading' => ['rule' => 'firstTry', 'scale' => 20, 'arrondi' => 0.5]],
    'attempts' => [
        ['itemSeed' => "qcm|$idQcm|0", 'stepId' => 's', 'correct' => true, 'attemptIndex' => 0,
         'credit' => 1, 'qcm' => ['id' => $idQcm, 'rang' => 0, 'choix' => [0]]],
        ['itemSeed' => "qcm|$idQcm|1", 'stepId' => 's', 'correct' => true, 'attemptIndex' => 0,
         'credit' => 1, 'qcm' => ['id' => $idQcm, 'rang' => 1, 'choix' => [0, 2]]]]];
$lu = gradeRun($runQcm);
$rejuge = gradeRun($runQcm, null, fn ($id, $rang) => [0 => 0.0, 1 => 0.5][$rang]);
verifier('LE SERVEUR REJUGE SUR LA COPIE GARDÉE : 20/20 dit par le navigateur, 5/20 rejugé',
    $lu['note'] == 20 && $rejuge['note'] == 5, json_encode([$lu['note'], $rejuge['note']]));

// --- La connexion
$r = json('/login', ['login' => 'emma.dupont', 'code' => '4KP2']);
verifier('LE BILLET OUVRE', $r['code'] === 200 && !empty($r['json']['token']), $r['brut']);
verifier('et le serveur rend le prénom de la LISTE, pas un prénom déclaré',
    ($r['json']['firstName'] ?? '') === 'Emma Dupont', $r['json']['firstName'] ?? '');
$jetonEmma = $r['json']['token'];
verifier('le jeton obtenu vaut pour la synchro',
    json('/session', [], $jetonEmma)['code'] === 200);

verifier('la casse ne compte pas — ni pour l\'identifiant ni pour le code',
    json('/login', ['login' => 'EMMA.Dupont', 'code' => '4kp2'])['code'] === 200);

// Balayage de décembre, ligne D9 : l'import écrit le nom dans l'ordre de la
// liste, l'élève tape son prénom d'abord.
verifier('L\'IDENTIFIANT À L\'ENVERS OUVRE AUSSI — « dupont.emma » pour « emma.dupont »',
    json('/login', ['login' => 'dupont.emma', 'code' => '4KP2'])['code'] === 200);
verifier('mais à l\'envers, un mauvais code reste refusé',
    json('/login', ['login' => 'dupont.emma', 'code' => 'ZZZZ'])['code'] === 401);

$mauvais = json('/login', ['login' => 'emma.dupont', 'code' => 'ZZZZ']);
$inconnu = json('/login', ['login' => 'personne.ici', 'code' => '4KP2']);
verifier('un mauvais code est refusé', $mauvais['code'] === 401);
verifier('un identifiant inconnu aussi', $inconnu['code'] === 401);
verifier('LES DEUX ÉCHECS DISENT EXACTEMENT LA MÊME CHOSE',
    ($mauvais['json']['message'] ?? 'a') === ($inconnu['json']['message'] ?? 'b'),
    'sinon on apprend quels identifiants existent');

// --- Recoller la liste ne périme pas les billets distribués
json('/teacher/roster', ['classId' => $classeL, 'action' => 'importer',
    'liste' => "Léa Durand\nEmma Dupont\nTom Bernard"], $jetonProf);
verifier('RECOLLER LA LISTE NE CHANGE PAS LES CODES DÉJÀ DONNÉS',
    json('/login', ['login' => 'emma.dupont', 'code' => '4KP2'])['code'] === 200);
$s->execute([$classeL]);
verifier('et le nouveau venu est ajouté', count($s->fetchAll()) === 4);

// --- Un élève écarté ne se connecte plus
$idEmma = json('/login', ['login' => 'emma.dupont', 'code' => '4KP2'])['json']['studentId'];
db()->prepare('UPDATE students SET blocked = 1 WHERE id = ?')->execute([$idEmma]);
verifier('un élève mis de côté ne se connecte plus avec son billet',
    json('/login', ['login' => 'emma.dupont', 'code' => '4KP2'])['code'] === 403);
db()->prepare('UPDATE students SET blocked = 0 WHERE id = ?')->execute([$idEmma]);

// --- RENOMMER UN ÉLÈVE, ET LE CHOIX DE SON CODE
//
// RÉMY : « j'aimerais aussi pouvoir modifier le pseudo d'un élève et son mot
// de passe », puis « il faut que ce soit simple de le renommer ».
//
// CE QUE CETTE ÉPREUVE GARDE, ET QU'UN APPEL QUI REND « ok » NE PROUVE PAS :
// un renommage n'a de sens que si l'élève entre avec le NOUVEAU nom et plus
// avec l'ancien. On écrit donc les deux connexions, pas la réponse de l'API.
$r = json('/teacher/roster', ['classId' => $classeL, 'action' => 'pseudo',
                              'studentId' => $idEmma, 'pseudo' => 'emma.d'], $jetonProf);
verifier('le professeur renomme un élève', $r['code'] === 200);
verifier('ET L\'ÉLÈVE ENTRE AVEC SON NOUVEAU NOM',
    json('/login', ['login' => 'emma.d', 'code' => '4KP2'])['code'] === 200);
verifier('et plus avec l\'ancien',
    json('/login', ['login' => 'emma.dupont', 'code' => '4KP2'])['code'] === 401);

// SON CODE N'A PAS BOUGÉ, et c'est la moitié qu'on oublie : un billet
// distribué ne se périme pas parce qu'on corrige une faute de frappe. La
// connexion ci-dessus le prouve déjà — elle emploie le code d'avant.

// --- CORRIGER LE PRÉNOM
//
// RÉMY : « il faudrait aussi pouvoir changer le nom et le mdp avec un double
// clic ». Le NOM — et c'était le seul des trois champs de la ligne que rien ne
// changeait : il fallait recoller toute la liste pour une faute de frappe.
$r = json('/teacher/roster', ['classId' => $classeL, 'action' => 'prenom',
                              'studentId' => $idEmma, 'prenom' => '  Emma   Dupont-Léger '],
          $jetonProf);
verifier('le professeur corrige un prénom', $r['code'] === 200);
$ligne = null;
foreach (($r['json']['eleves'] ?? []) as $e) {
    if (($e['id'] ?? '') === $idEmma) $ligne = $e;
}
verifier('ET LA LISTE PORTE LE NOUVEAU PRÉNOM, les espaces en trop rangés',
    $ligne !== null && ($ligne['prenom'] ?? '') === 'Emma Dupont-Léger');
verifier('son identifiant n\'a pas bougé', ($ligne['login'] ?? '') === 'emma.d');
verifier('ET IL SE CONNECTE TOUJOURS',
    json('/login', ['login' => 'emma.d', 'code' => '4KP2'])['code'] === 200);

// L'EMPREINTE DU PRÉNOM DOIT SUIVRE, et c'est la moitié invisible : c'est par
// elle que l'import reconnaît un élève déjà là. La laisser derrière, c'est
// préparer un DOUBLON au prochain collage de liste — un second compte qui
// n'aurait fait aucun exercice.
// `fetchAll()` ET NON `fetchColumn()` : la règle est écrite plus haut dans ce
// fichier — « on ne garde jamais un PDOStatement à moitié lu ». Un curseur
// laissé ouvert verrouille la base, et l'écriture SUIVANTE meurt sur
// « database is locked », à cinquante lignes de là. C'est ce qui vient
// d'arriver.
$s = db()->prepare('SELECT first_name_key FROM students WHERE id = ?');
$s->execute([$idEmma]);
$lu = $s->fetchAll();
verifier('et l\'empreinte du prénom a suivi',
    (string) ($lu[0]['first_name_key'] ?? '') === empreintePrenom('Emma Dupont-Léger'));

verifier('un prénom vide est refusé',
    json('/teacher/roster', ['classId' => $classeL, 'action' => 'prenom',
                             'studentId' => $idEmma, 'prenom' => '   '], $jetonProf)['code'] === 400);

// UN IDENTIFIANT DÉJÀ PRIS EST REFUSÉ, sans quoi deux élèves entreraient l'un
// chez l'autre. La liste importée plus haut porte « jeanluc.martin ».
$r = json('/teacher/roster', ['classId' => $classeL, 'action' => 'pseudo',
                              'studentId' => $idEmma, 'pseudo' => 'jeanluc.martin'], $jetonProf);
verifier('un identifiant déjà pris est refusé', $r['code'] === 400);
verifier('et le refus dit pourquoi, en français',
    str_contains(mb_strtolower((string) ($r['json']['message'] ?? '')), 'déjà pris'));
verifier('ET L\'ÉLÈVE RENOMMÉ GARDE SON NOM après un refus',
    json('/login', ['login' => 'emma.d', 'code' => '4KP2'])['code'] === 200);

// SE RENOMMER COMME ON S'APPELLE DÉJÀ n'est pas un conflit avec soi-même.
// L'empreinte est la même, et le code comparait les empreintes : « Emma.D »
// aurait été refusé parce qu'« emma.d » est pris — par lui.
$r = json('/teacher/roster', ['classId' => $classeL, 'action' => 'pseudo',
                              'studentId' => $idEmma, 'pseudo' => 'Emma.D'], $jetonProf);
verifier('on peut se renommer comme on s\'appelle déjà', $r['code'] === 200);

// UN IDENTIFIANT VIDE NE PERMET DE SE CONNECTER À RIEN.
verifier('un identifiant vide est refusé',
    json('/teacher/roster', ['classId' => $classeL, 'action' => 'pseudo',
                             'studentId' => $idEmma, 'pseudo' => '   '], $jetonProf)['code'] === 400);

// LE CODE CHOISI PAR LE PROFESSEUR — « modifier […] son mot de passe ».
$r = json('/teacher/roster', ['classId' => $classeL, 'action' => 'code',
                              'studentId' => $idEmma, 'codeChoisi' => 'zb7k'], $jetonProf);
verifier('le professeur choisit le code d\'un élève', $r['code'] === 200);
verifier('ET IL ENTRE AVEC, MÊME ÉCRIT EN MINUSCULES',
    json('/login', ['login' => 'emma.d', 'code' => 'zb7k'])['code'] === 200);
// LE CODE EST RANGÉ EN MAJUSCULES, et ce n'est pas pour la connexion : celle-ci
// marche dans les deux cas, `/login` comparant après `strtoupper`. C'est pour
// le BILLET. Le code s'imprime et se lit à côté de ceux des camarades, tous en
// majuscules ; un « zb7k » au milieu de vingt-neuf « 4KP2 » se recopie de
// travers. Écrit ainsi après que `epreuveTombe` a montré que la version
// précédente de cette vérification ne gardait RIEN.
$ligne = null;
foreach (($r['json']['eleves'] ?? []) as $e) {
    if (($e['id'] ?? '') === $idEmma) $ligne = $e;
}
verifier('et le code s\'affiche en majuscules sur sa ligne',
    $ligne !== null && ($ligne['code'] ?? '') === 'ZB7K');
verifier('un code choisi avec un espace est refusé',
    json('/teacher/roster', ['classId' => $classeL, 'action' => 'code',
                             'studentId' => $idEmma, 'codeChoisi' => 'a b'], $jetonProf)['code'] === 400);

// LE POINT EST ACCEPTÉ DANS UN CODE. Rémy : « que ça accepte aussi le point ».
// Un professeur qui donne « 6e.2 » à sa classe se faisait renvoyer un refus
// sans comprendre lequel des signes gênait.
$r = json('/teacher/roster', ['classId' => $classeL, 'action' => 'code',
                              'studentId' => $idEmma, 'codeChoisi' => '6e.2'], $jetonProf);
verifier('UN CODE AVEC UN POINT EST ACCEPTÉ', $r['code'] === 200);
// ET IL LAISSE ENTRER : un code accepté qui ne connecte personne serait pire
// que refusé — on ne s'en apercevrait qu'en classe, trente élèves devant.
verifier('ET L\'ÉLÈVE ENTRE AVEC',
    json('/login', ['login' => 'emma.d', 'code' => '6e.2'])['code'] === 200);
verifier('le tiret et le souligné aussi',
    json('/teacher/roster', ['classId' => $classeL, 'action' => 'code',
                             'studentId' => $idEmma, 'codeChoisi' => 'a-b_2'], $jetonProf)['code'] === 200);
// UN CODE COMMUN SUIT LE MÊME ALPHABET : deux règles pour le même objet
// divergent toujours, et c'est le professeur qui paie la différence.
verifier('un code COMMUN avec un point est accepté lui aussi',
    json('/teacher/roster', ['classId' => $classeL, 'action' => 'codes',
                             'codeCommun' => '6e.2'], $jetonProf)['code'] === 200);
verifier('mais une apostrophe reste refusée',
    json('/teacher/roster', ['classId' => $classeL, 'action' => 'code',
                             'studentId' => $idEmma, 'codeChoisi' => "a'b"], $jetonProf)['code'] === 400);

// --- Un nouveau code invalide l'ancien billet
json('/teacher/roster', ['classId' => $classeL, 'action' => 'code',
                         'studentId' => $idEmma], $jetonProf);
verifier('un nouveau code périme l\'ancien billet',
    json('/login', ['login' => 'emma.d', 'code' => 'zb7k'])['code'] === 401);

titre('10. La page de santé sait reconnaître une fuite');

// CETTE PAGE EST UN DÉTECTEUR, et un détecteur qui ne détecte rien est pire
// qu'aucun détecteur : il rassure. On le met donc devant une vraie fuite.
//
// Le serveur d'essai est le serveur intégré de PHP : il ne lit aucun
// `.htaccess` et sert donc TOUT, fichier de base compris. C'est exactement le
// cas d'un hébergement mal réglé — et la page doit le dire en rouge.
$p = page('/admin/sante.php');
// ON NE CHERCHE PLUS UN TEXTE À APOSTROPHE : `h()` l'échappe en `&#039;`, et
// l'épreuve cherchait la forme non échappée. C'est l'échappement qui avait
// raison. On vise donc l'ancre de la section, qui ne peut pas changer sans
// qu'on le veuille — les liens de `deposer.php` et du README pointent dessus.
verifier('la santé s\'ouvre, à son ancre', str_contains($p['html'], 'id="sante"'));
verifier('elle rend compte du chiffrement', str_contains($p['html'], 'AES-256-GCM actif'));
verifier('elle voit que la page d\'installation n\'est pas là',
    str_contains($p['html'], 'effacée'));

// ── ON MET LE DÉTECTEUR DEVANT DE VRAIES FUITES ──────────────────────────
//
// Fabriquer un hébergement mal réglé pour de bon coûterait un serveur de plus
// à chaque essai. On donne donc au raisonnement la réponse HTTP qu'un tel
// serveur rendrait, et l'on regarde ce qu'il en conclut. C'est possible parce
// que la décision vit dans `lib/sante.php`, séparée de la page qui l'affiche.

$fuite = verdictBase(['code' => 200, 'corps' => "SQLite format 3\0…", 'erreur' => ''], 'http://x/data/b.sqlite');
verifier('UNE BASE SERVIE EN 200 EST CRIÉE EN ROUGE',
    $fuite['etat'] === 'x' && str_contains($fuite['dit'], 'REPARTIR AVEC LA BASE'), $fuite['etat']);

$refus = verdictBase(['code' => 403, 'corps' => '', 'erreur' => ''], 'http://x/data/b.sqlite');
verifier('un 403 est vert', $refus['etat'] === 'ok');

$muet = verdictBase(['code' => 0, 'corps' => '', 'erreur' => 'timeout'], 'http://x/data/b.sqlite');
verifier('UNE VÉRIFICATION IMPOSSIBLE NE VERDIT PAS', $muet['etat'] === '?', $muet['etat']);
verifier('et elle dit à l\'utilisateur comment vérifier lui-même',
    str_contains($muet['faire'], 'dans un navigateur'));

$ailleurs = verdictBase([], '', false);
verifier('une base rangée hors du web est verte, et pour la bonne raison',
    $ailleurs['etat'] === 'ok' && str_contains($ailleurs['dit'], 'hors du dossier'));

$source = verdictConfig(['code' => 200, 'corps' => "<?php\nreturn ['app_secret'…", 'erreur' => ''], 'http://x/config.php');
verifier('UNE CONFIGURATION SERVIE EN SOURCE EST CRIÉE EN ROUGE', $source['etat'] === 'x');

$execute = verdictConfig(['code' => 200, 'corps' => '', 'erreur' => ''], 'http://x/config.php');
verifier('une configuration exécutée par PHP est orange, ni verte ni rouge',
    $execute['etat'] === '!', $execute['etat']);

$bloque = verdictConfig(['code' => 403, 'corps' => '', 'erreur' => ''], 'http://x/config.php');
verifier('une configuration refusée est verte', $bloque['etat'] === 'ok');

verifier('le code source d\'une bibliothèque servie est signalé',
    verdictInterne(['code' => 200, 'corps' => '<?php declare', 'erreur' => ''])['etat'] === '!');

// Et elle est bien derrière la connexion : c'est une carte des faiblesses.
page('/admin/index.php?deconnexion=1');
$p = page('/admin/sante.php');
verifier('SANS ÊTRE CONNECTÉ, ON NE LA VOIT PAS',
    !str_contains($p['html'], 'Le fichier de base est-il téléchargeable'));
page('/admin/', ['email' => 'prof@essai.test', 'mdp' => 'motdepassetreslong']);

titre('11. La conservation limitée');

$vieux = uuidv4();
$eleveTest = uuidv4();
db()->prepare('INSERT INTO classes (id, teacher_id, name, join_code) VALUES (?, ?, ?, ?)')
    ->execute([$vieux, $profId, 'Purge', 'PURGE1']);
db()->prepare('INSERT INTO students (id, class_id, first_name, token_hash) VALUES (?, ?, ?, ?)')
    ->execute([$eleveTest, $vieux, 'Ancien', hash('sha256', 'x')]);
db()->prepare('INSERT INTO events (id, student_id, device_id, type, ts, payload) VALUES (?, ?, ?, ?, ?, ?)')
    ->execute([uuidv4(), $eleveTest, 'd', 'attempt', (int) ((time() - 400 * 86400) * 1000), '{}']);
db()->prepare('INSERT INTO events (id, student_id, device_id, type, ts, payload) VALUES (?, ?, ?, ?, ?, ?)')
    ->execute([uuidv4(), $eleveTest, 'd', 'attempt', (int) (time() * 1000), '{}']);

@unlink($API . '/.derniere-purge');
$efface = purgerSiNecessaire();
verifier('la purge supprime le vieil événement', $efface === 1, "$efface supprimé(s)");
$s = db()->prepare('SELECT COUNT(*) c FROM events WHERE student_id = ?');
$s->execute([$eleveTest]);
verifier('et garde le récent', (int) $s->fetchAll()[0]['c'] === 1);
verifier('elle ne repasse pas le même jour', purgerSiNecessaire() === 0);
@unlink($API . '/.derniere-purge');

// ------------------------------------------------------- Les signalements ---

titre('11 bis. « Ça ne marche pas » : de l\'élève au professeur');

// Rémy : « un bouton désactivable ou non qui permet à l'élève d'envoyer un bug
// et de prendre une photo d'écran ».
//
// LE RÉGLAGE EST UNE PORTE, PAS UNE DÉCORATION. Cacher le bouton empêche
// d'appuyer ; cela n'empêche personne d'appeler la route à la main. On commence
// donc par vérifier que la route refuse quand le professeur n'a rien ouvert —
// c'est le seul essai de cette section qui garde une règle plutôt qu'un usage.

// UNE CLASSE ET UNE ÉLÈVE À NOUS. Le jeton de Léa ne vaut plus rien depuis la
// section 7, qui vide sa classe exprès : s'en servir ici ferait refuser la
// route pour une raison qui n'a rien à voir avec ce qu'on mesure.
$classeSignal = uuidv4();
db()->prepare('INSERT INTO classes (id, teacher_id, name, join_code) VALUES (?, ?, ?, ?)')
    ->execute([$classeSignal, $profId, 'Signaux', 'SIGNAL']);
$r = json('/join', ['classCode' => 'SIGNAL', 'firstName' => 'Awa']);
$awa = $r['json']['token'] ?? '';
verifier('une élève se rattache pour cette section', $awa !== '');

$r = json('/reglages');
verifier('le signalement est ÉTEINT par défaut',
    ($r['json']['reglages']['signalement'] ?? null) === false);

$r = json('/signalement', ['corps' => 'Le bouton ne marche pas.'], $awa);
verifier('ET LA ROUTE REFUSE TANT QU\'IL EST ÉTEINT', $r['code'] === 403, (string) $r['code']);

$r = json('/teacher/reglages', ['signalement' => true], $jetonProf);
verifier('le professeur l\'allume', ($r['json']['reglages']['signalement'] ?? null) === true);
verifier('et l\'élève le voit dans les réglages publics',
    (json('/reglages')['json']['reglages']['signalement'] ?? null) === true);

// LE CONTEXTE EST CE QUI VAUT LE PLUS : c'est la graine qui rouvre la question.
$photo = 'data:image/jpeg;base64,' . base64_encode(str_repeat('P', 900));
$r = json('/signalement', [
    'corps' => 'Le clavier cache la question, je ne vois pas ce qu\'il faut taper.',
    'contexte' => ['ecran' => ['exerciseId' => 'num-rang', 'graine' => 'ab12cd34',
                               'question' => 'Quel est le chiffre des dizaines ?'],
                   'theme' => 'dark', 'largeur' => 390, 'hauteur' => 844, 'version' => 'v874'],
    'image' => $photo,
], $awa);
verifier('l\'élève envoie son signalement', $r['code'] === 200);
verifier('et le serveur dit qu\'il a gardé la photo', ($r['json']['photo'] ?? null) === true);

$r = json('/teacher/signalements', ['action' => 'list'], $jetonProf);
$sig = $r['json']['signalements'][0] ?? null;
verifier('LE PROFESSEUR LE LIT', is_array($sig)
    && str_contains($sig['corps'] ?? '', 'Le clavier cache la question'));
verifier('AVEC LA GRAINE — sans elle, « ça bugue » ne se reproduit pas',
    ($sig['contexte']['ecran']['graine'] ?? '') === 'ab12cd34');
verifier('et le thème, qui explique la moitié des défauts d\'affichage',
    ($sig['contexte']['theme'] ?? '') === 'dark');
verifier('il sait qui l\'a écrit', ($sig['qui'] ?? '') === 'Awa');
// LA PHOTO NE VOYAGE PAS AVEC LA LISTE : on dit seulement qu'elle existe.
verifier('la liste annonce la photo sans la porter',
    ($sig['photo'] ?? null) === true && !array_key_exists('image', $sig));
$r = json('/teacher/signalements', ['action' => 'photo', 'id' => $sig['id']], $jetonProf);
verifier('et elle s\'ouvre à la demande', ($r['json']['image'] ?? '') === $photo);

// ON NE CROIT RIEN DE CE QUI ARRIVE D'UN NAVIGATEUR. Une image trop lourde ou
// qui n'en est pas une est ÉCARTÉE — jamais refusée : le texte et le contexte
// valent plus qu'elle, et les perdre pour une photo serait perdre le plus.
$r = json('/signalement', [
    'corps' => 'Deuxième essai.',
    'image' => 'data:image/jpeg;base64,' . base64_encode(str_repeat('Z', 500000)),
], $awa);
verifier('UNE PHOTO TROP LOURDE EST ÉCARTÉE, PAS REFUSÉE',
    $r['code'] === 200 && ($r['json']['photo'] ?? null) === false);
$r = json('/signalement', ['corps' => 'Troisième.', 'image' => 'javascript:alert(1)'], $awa);
verifier('et ce qui n\'est pas une image non plus',
    $r['code'] === 200 && ($r['json']['photo'] ?? null) === false);
verifier('un signalement vide est refusé',
    json('/signalement', ['corps' => '   '], $awa)['code'] === 400);

// CLASSER N'EST PAS EFFACER — le même défaut signalé trois fois dit quelque
// chose que le premier signalement tout seul ne dit pas.
json('/teacher/signalements', ['action' => 'traite', 'id' => $sig['id'], 'traite' => true], $jetonProf);
$liste = json('/teacher/signalements', ['action' => 'list'], $jetonProf)['json']['signalements'] ?? [];
$lui = null;
foreach ($liste as $x) { if (($x['id'] ?? '') === $sig['id']) $lui = $x; }
verifier('classé, il reste dans la liste', is_array($lui) && ($lui['traite'] ?? null) === true);
verifier('et il descend sous ceux qui attendent',
    count($liste) > 1 && ($liste[count($liste) - 1]['id'] ?? '') === $sig['id']);

json('/teacher/signalements', ['action' => 'supprimer', 'id' => $sig['id']], $jetonProf);
$restants = json('/teacher/signalements', ['action' => 'list'], $jetonProf)['json']['signalements'] ?? [];
verifier('effacé, il n\'y est plus',
    !array_filter($restants, fn ($x) => ($x['id'] ?? '') === $sig['id']));

// LE FICHIER QUI PART SEUL NE DOIT PAS PARLER — un signalement porte ce qu'un
// élève NOMMÉ était en train de faire, et sa phrase à lui. La vérification est
// en SECTION 13 et non ici : lire le fichier pendant que deux processus
// l'utilisent laisse la connexion dans un état où l'écriture suivante rend
// « database disk image is malformed », trois sections plus loin, sur une
// insertion banale. On laisse donc « Deuxième essai » dans la base pour qu'elle
// ait quelque chose à chercher.

// ET L'ON REFERME, pour que la suite des essais retrouve le site tel qu'il
// était : ce réglage vaut pour tout le serveur.
json('/teacher/reglages', ['signalement' => false], $jetonProf);

// ------------------------------------------------------------ Le schéma -----

titre('12. Le schéma se remet à niveau sans rien casser');

$avant = (int) db()->query('SELECT COUNT(*) c FROM events')->fetch()['c'];
migrer();
migrer();
verifier('migrer() est idempotent', (int) db()->query('SELECT COUNT(*) c FROM events')->fetch()['c'] === $avant);

$tables = array_column(db()->query(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
)->fetchAll(), 'name');
// LA LISTE EST ÉCRITE EN ENTIER, ET ELLE DOIT L'ÊTRE : une table oubliée au
// déploiement ne se voit qu'au moment où une route l'interroge — c'est-à-dire
// en classe. On la met à jour à la main à chaque table neuve, et c'est le prix
// à payer pour que l'oubli crie ici plutôt que là-bas.
$attendues = ['assignments', 'cartes', 'classes', 'connexions', 'defi_scores', 'essai_charge', 'events',
              'jeu_coups', 'jeu_pions', 'jeu_prises', 'liens',
              'ligue_classes', 'ligue_duels', 'ligue_joueurs', 'ligue_manches', 'ligue_rappels',
              'ligue_revanches',
              'message_reads', 'messages', 'overrides', 'paths', 'qcm_copies', 'qcms', 'reglages',
              'reinitialisations', 'signalements', 'student_tokens', 'students',
              'teachers'];
// ON NOMME CE QUI MANQUE OU CE QUI ARRIVE, plutôt que de compter.
//
// La version d'avant disait « les quinze tables sont là » et rendait la liste
// entière : il fallait la comparer à l'œil pour voir laquelle avait bougé. La
// différence, elle, se lit en une seconde — et c'est elle qu'on veut sous les
// yeux le jour où un déploiement oublie une table.
verifier(count($attendues) . ' tables, exactement celles qu\'on attend',
    $tables === $attendues,
    'en trop : ' . (implode(', ', array_diff($tables, $attendues)) ?: 'aucune')
    . ' · manquantes : ' . (implode(', ', array_diff($attendues, $tables)) ?: 'aucune'));

titre('12 bis. La liste : lire un vrai fichier de professeur');

// Rémy : « j'espère qu'on pourra importer des CSV et ou du presse-papier et je
// peux choisir un mdp générique pour tous mes élèves et je peux leur recréer un
// mdp », « il faut qqch de confortable et facile ».
//
// CONFORTABLE, ÇA SE PROUVE AVEC DE VRAIS FORMATS. On ne lui donne pas une
// liste écrite pour l'occasion : on lui donne ce que crachent Pronote et Excel,
// point-virgule, en-tête, guillemets, BOM et accents Windows-1252 compris.

require_once $API . '/lib/liste.php';

$formats = [
    'un nom par ligne'          => ["Léa Durand\nTom Bernard", ['lea.durand', 'tom.bernard']],
    'la forme de Pronote'       => ["NOM;Prénom\nDURAND;Léa\nBERNARD;Tom", ['durand.lea', 'bernard.tom']],
    'un CSV anglais à virgules' => ["name,login\nLea Durand,lea.durand", ['lea.durand']],
    'des tabulations'           => ["Léa Durand\tlea.durand\t4KP2", ['lea.durand']],
    'une cellule entre guillemets' => ["\"Martin, Jean\";jean.martin", ['jean.martin']],
    'un BOM et des accents Excel'  => ["\xEF\xBB\xBFL\xE9a Durand", ['lea.durand']],
    'des lignes vides et un commentaire' => ["# ma classe\n\nLéa Durand\n\n", ['lea.durand']],
];
foreach ($formats as $quoi => [$texte, $attendus]) {
    $lu = lireListe($texte);
    verifier("elle lit $quoi",
        array_column($lu['lignes'], 'login') === $attendus,
        implode(', ', array_column($lu['lignes'], 'login')));
}
verifier("l'en-tête n'entre pas dans la classe comme un élève",
    array_column(lireListe("Élève\nLéa Durand")['lignes'], 'login') === ['lea.durand']);
verifier('deux fois le même nom donnent deux identifiants distincts',
    array_column(lireListe("Léa Durand\nLéa Durand")['lignes'], 'login') === ['lea.durand', 'lea.durand2']);

// L'ALLER-RETOUR DE L'APERÇU. Ce qui est montré est réécrit sous forme
// normalisée, puis relu à la confirmation : si les deux lectures divergeaient,
// l'aperçu mentirait — il annoncerait une chose et l'import en ferait une autre.
$a = lireListe("NOM;Prénom\nDURAND;Léa\nBERNARD;Tom")['lignes'];
verifier("CE QUE L'APERÇU MONTRE EST EXACTEMENT CE QUI SERA ÉCRIT",
    lireListe(ecrireListe($a))['lignes'] === $a);

// --- Par la page, maintenant : l'aperçu n'écrit rien, la confirmation écrit.
$classeF = uuidv4();
db()->prepare('INSERT INTO classes (id, teacher_id, name, join_code) VALUES (?, ?, ?, ?)')
    ->execute([$classeF, $profId, 'Fichiers', 'FICHI1']);
// L'APERÇU ET L'IMPORT PASSENT PAR L'API. Deux raccourcis, pour que la
// suite de la section se lise comme avant.
$apercuF = fn (array $corps) => json('/teacher/roster',
    ['classId' => $classeF, 'action' => 'apercu'] + $corps, $jetonProf);
$importF = fn (string $liste) => json('/teacher/roster',
    ['classId' => $classeF, 'action' => 'importer', 'liste' => $liste], $jetonProf);
/** Ce que l'aperçu a dit de chaque ligne, sort par sort. */
$sortsDe = fn (array $r) => array_column($r['json']['apercu']['lignes'] ?? [], 'sort');
$compteF = function () use ($classeF) {
    $s = db()->prepare('SELECT COUNT(*) c FROM students WHERE class_id = ?');
    $s->execute([$classeF]);
    return (int) $s->fetchAll()[0]['c'];
};

// DES NOMS QUI N'EXISTENT NULLE PART AILLEURS dans cet essai — la section 9 a
// déjà une Léa Durand dans une autre classe, et l'aperçu proposerait alors de
// la déplacer. C'est le bon comportement, mais ce n'est pas ce qu'on mesure ici.
$r = $apercuF(['texte' => "Élise Vasseur\nNoé Perrin"]);
verifier("L'APERÇU MONTRE AVANT D'ÉCRIRE",
    count($r['json']['apercu']['lignes'] ?? []) === 2, $r['brut']);
verifier("et il n'a rien écrit", $compteF() === 0);
verifier('il annonce les deux élèves comme nouveaux',
    $sortsDe($r) === ['nouveau', 'nouveau'], implode(' ', $sortsDe($r)));

$importF("Élise Vasseur;elise.vasseur;\nNoé Perrin;noe.perrin;");
verifier('la confirmation écrit les deux élèves', $compteF() === 2);

// --- LE DOUBLON D'AUTREFOIS. Une élève entrée par le code de la classe, puis
//     ajoutée à la liste : l'ancienne page en faisait DEUX, le travail sur
//     l'une et le billet sur l'autre. Mesuré à l'époque, vérifié ici.
$r = json('/join', ['classCode' => 'FICHI1', 'firstName' => 'Maëlle Nguyên']);
$idMaelle = $r['json']['studentId'] ?? '';
json('/sync', ['events' => [['id' => uuidv4(), 'type' => 'ATTEMPT', 'ts' => time() * 1000,
    'deviceId' => 'pc', 'payload' => ['exerciseId' => 'x', 'correct' => true]]]], $r['json']['token']);
verifier('une élève entre par le code de la classe et travaille', $compteF() === 3);

$r = $apercuF(['texte' => 'Maëlle Nguyên']);
verifier("L'APERÇU ANNONCE LE RATTACHEMENT, pas une création",
    $sortsDe($r) === ['rattache'], 'sinon on recrée un doublon : ' . implode(' ', $sortsDe($r)));
verifier('et il dit pourquoi, en français de professeur',
    str_contains($r['json']['apercu']['lignes'][0]['dit'] ?? '', 'garde son travail'),
    $r['json']['apercu']['lignes'][0]['dit'] ?? '');
$importF("Maëlle Nguyên;maelle.nguyen;");
verifier('ELLE N\'EST PAS DÉDOUBLÉE', $compteF() === 3);
$s = db()->prepare('SELECT id, login FROM students WHERE class_id = ? AND first_name_key = ?');
$s->execute([$classeF, empreintePrenom('Maëlle Nguyên')]);
$m = $s->fetchAll();
verifier('c\'est bien LA MÊME élève qui reçoit le billet',
    count($m) === 1 && $m[0]['id'] === $idMaelle);
$s = db()->prepare('SELECT COUNT(*) c FROM events WHERE student_id = ?');
$s->execute([$idMaelle]);
verifier('et son travail est toujours là', (int) $s->fetchAll()[0]['c'] >= 1);

// --- LE CODE COMMUN. Rémy : « je peux choisir un mdp générique pour tous mes
//     élèves ». Il l'a demandé, il l'a — avec un mot de prudence dans la page.
$apercuF(['texte' => "Sacha Roy\nYanis Ferrand", 'codeCommun' => 'sixieme']);
$importF("Sacha Roy;sacha.roy;SIXIEME\nYanis Ferrand;yanis.ferrand;SIXIEME");
verifier('LE CODE COMMUN OUVRE POUR L\'UN', json('/login', ['login' => 'sacha.roy', 'code' => 'SIXIEME'])['code'] === 200);
verifier('et pour l\'autre', json('/login', ['login' => 'yanis.ferrand', 'code' => 'sixieme'])['code'] === 200);
// L'AVERTISSEMENT A FAILLI PARTIR AVEC LA PAGE. Il vivait dans
// `api/admin/eleves.php` : « entre à sa place ». En retirant les classes de
// l'administration, on l'aurait perdu sans s'en apercevoir — un code commun
// veut dire que n'importe quel élève peut entrer à la place d'un autre, et
// c'est une mise en garde, pas une formulation. Il est maintenant dans le
// logiciel, là où le geste se fait.
verifier('le logiciel prévient de ce que le code commun coûte',
    str_contains(file_get_contents(dirname(__DIR__) . '/js/ui/espaceClasses.js'),
        'entrer à la place d'));

// --- REFAIRE TOUS LES CODES D'UN COUP.
json('/teacher/roster', ['classId' => $classeF, 'action' => 'codes'], $jetonProf);
verifier('REFAIRE LES CODES PÉRIME TOUS LES ANCIENS BILLETS',
    json('/login', ['login' => 'sacha.roy', 'code' => 'SIXIEME'])['code'] === 401);
$s = db()->prepare('SELECT access_code FROM students WHERE class_id = ? AND login_key IS NOT NULL AND login_key <> \'\'');
$s->execute([$classeF]);
$codes = array_map(fn ($e) => dechiffrer($e['access_code']), $s->fetchAll());
verifier('et « un code différent pour chacun » en donne bien autant que d\'élèves',
    count(array_unique($codes)) === count($codes), implode(' ', $codes));

json('/teacher/roster', ['classId' => $classeF, 'action' => 'codes',
                         'codeCommun' => 'CLASSE6'], $jetonProf);
verifier('« le même pour tous » donne bien le même à tous',
    json('/login', ['login' => 'sacha.roy', 'code' => 'CLASSE6'])['code'] === 200
    && json('/login', ['login' => 'yanis.ferrand', 'code' => 'CLASSE6'])['code'] === 200);

// --- AJOUTER UN SEUL ÉLÈVE, SANS TOUCHER AUX AUTRES.
//
// Rémy : « j'ai l'impression qu'on ne peut pas ajouter un élève dans une
// classe, idem pour l'enlever ? ». Retirer, il pouvait (c'est la section
// suivante, et elle est plus vieille que sa question). Ajouter aussi — mais le
// seul chemin était « Coller une liste d'élèves », dont la fenêtre dit
// « collez le fichier ENTIER ». Un professeur qui lit cela n'y colle pas un nom
// le 15 novembre quand un élève arrive : il croit qu'il va écraser sa classe.
//
// LE LOGICIEL PORTE MAINTENANT « + Ajouter un élève », qui envoie une liste
// d'UNE LIGNE par le même chemin. C'est donc cette promesse-là qu'on mesure
// ici : une ligne de plus n'enlève rien et ne change AUCUN code déjà
// distribué. Si l'import devenait un jour un remplacement, trente billets
// cesseraient de valoir d'un coup, en pleine année.
$codesDe = function () use ($classeF) {
    $s = db()->prepare('SELECT login, access_code FROM students WHERE class_id = ?');
    $s->execute([$classeF]);
    $m = [];
    foreach ($s->fetchAll() as $e) {
        $m[dechiffrer($e['login'])] = dechiffrer($e['access_code']);
    }
    return $m;
};
$avantAjout = $codesDe();
$r = $apercuF(['texte' => 'Camille Thibault']);
verifier("AJOUTER UN SEUL ÉLÈVE : l'aperçu l'annonce comme nouveau",
    $sortsDe($r) === ['nouveau'], implode(' ', $sortsDe($r)));
$importF($r['json']['apercu']['texte']);
$apresAjout = $codesDe();
verifier('la classe a UN élève de plus', count($apresAjout) === count($avantAjout) + 1);
verifier('et pas un seul code déjà distribué n\'a changé',
    array_intersect_key($apresAjout, $avantAjout) == $avantAjout,
    'un import qui rebat les codes périme tous les billets de la classe');
verifier('le nouvel élève a reçu un identifiant et un code',
    (bool) preg_match('/^[a-z0-9._-]+$/', array_key_last(array_diff_key($apresAjout, $avantAjout)) ?? ''),
    implode(' ', array_keys(array_diff_key($apresAjout, $avantAjout))));

// --- L'IDENTITÉ DU TRAVAIL EST FIGÉE AU MOMENT OÙ LA SÉANCE EST DONNÉE.
//
// Rémy : « si je me rends compte qu'une séance est trop courte […] puis-je la
// compléter ? ». Oui — et compléter touche à une chose qu'on ne voit pas :
// l'identité sous laquelle les élèves rangent leur travail.
//
// Elle est calculée par le NAVIGATEUR (une empreinte du contenu) et chaque
// élève la recalculait chez lui, à la réception. Tant que le parcours ne
// bougeait pas, tout le monde tombait sur la même — mais dès qu'on complète,
// celui qui avait déjà la séance garde l'ancienne et celui qui la reçoit après
// en obtient une neuve. MESURÉ au navigateur : Tom « path_cDPF7NX », Emma
// « path_cK8LZGE », même séance, même contenu. Le bilan de séance filtre les
// travaux là-dessus : l'un des deux en tombait, sans un mot.
//
// Le serveur la range donc une fois et la rend à tout le monde. CE QU'ON
// MESURE ICI : qu'il la garde, et surtout qu'il NE LA RÉÉCRIVE PAS quand le
// professeur redonne le même parcours — ce qu'il fait à chaque retouche.
$classeI = uuidv4();
db()->prepare('INSERT INTO classes (id, teacher_id, name, join_code) VALUES (?, ?, ?, ?)')
    ->execute([$classeI, $profId, '6e Identité', 'IDENTI']);
$parcoursI = uuidv4();
db()->prepare('INSERT INTO paths (id, teacher_id, name, data) VALUES (?, ?, ?, ?)')
    ->execute([$parcoursI, $profId, 'Séance du lundi',
               json_encode(['id' => $parcoursI, 'version' => 2, 'name' => 'Séance du lundi',
                            'steps' => [['stepId' => 's0', 'exerciseId' => 'calc-add']]])]);
json('/teacher/assign', ['pathId' => $parcoursI, 'classId' => $classeI,
                         'pathIdentity' => 'path_PREMIERE'], $jetonProf);
$lire = function () use ($classeI) {
    $s = db()->prepare('SELECT path_identity FROM assignments WHERE class_id = ?');
    $s->execute([$classeI]);
    return (string) ($s->fetchAll()[0]['path_identity'] ?? '');
};
verifier("L'IDENTITÉ DU TRAVAIL EST RANGÉE EN BASE", $lire() === 'path_PREMIERE', $lire());

// On redonne le même parcours, avec une identité DIFFÉRENTE — c'est très
// exactement ce qui arrive quand le professeur complète sa séance puis renvoie.
json('/teacher/assign', ['pathId' => $parcoursI, 'classId' => $classeI,
                         'pathIdentity' => 'path_SECONDE'], $jetonProf);
verifier('ET REDONNER NE LA RÉÉCRIT PAS',
    $lire() === 'path_PREMIERE',
    'sinon le travail déjà fait change de nom et le bilan le perd : ' . $lire());

// Et l'élève la reçoit, plutôt que de la recalculer chez lui.
$eleveI = uuidv4();
db()->prepare('INSERT INTO students (id, class_id, first_name, first_name_key, login, login_key,
                                     access_code, token_hash)
               VALUES (?,?,?,?,?,?,?,?)')
    ->execute([$eleveI, $classeI, chiffrer('Tom Identité'), empreintePrenom('Tom Identité'),
               chiffrer('tom.identite'), empreinteLogin('tom.identite'),
               chiffrer('IDTOM1'), hash('sha256', uuidv4())]);
$cx = json('/login', ['login' => 'tom.identite', 'code' => 'IDTOM1']);
// LES ASSIGNATIONS VOYAGENT AVEC /sync, PAS AVEC /session : ma première
// version interrogeait /session, qui ne porte que l'état de séance, et
// concluait que l'élève ne recevait rien. C'est la vérification qui avait
// tort, pas le serveur.
$sess = json('/sync', ['deviceId' => 'd', 'cursor' => 0, 'events' => []],
              $cx['json']['token'] ?? '');
$a = ($sess['json']['assignments'] ?? [])[0] ?? [];
verifier("ET L'ÉLÈVE LA REÇOIT AU LIEU DE LA RECALCULER",
    ($a['pathIdentity'] ?? '') === 'path_PREMIERE',
    json_encode($a['pathIdentity'] ?? null));

// ── LE DEVOIR À LA MAISON : SA DATE, ET QUI L'A RENDU ───────────────────────
//
// RÉMY, 18 novembre : « une séance qui s'ouvre et se ferme toute seule à une
// date, et le tableau de qui l'a faite. »
//
// TOUT LE TUYAU EXISTAIT, VIDE : la colonne `due_at` est là depuis le premier
// jour, le serveur la rend au professeur sous le nom `pourLe` et à l'élève sous
// le nom `dueAt`, et PERSONNE NE LA REMPLISSAIT. Ce qu'on mesure ici est ce
// qu'elle doit faire maintenant qu'elle sert.
titre('LE DEVOIR À LA MAISON');

json('/teacher/assign', ['pathId' => $parcoursI, 'classId' => $classeI,
                         'dueAt' => '2026-11-22 19:00:00'], $jetonProf);
$laDate = function () use ($classeI) {
    $s = db()->prepare('SELECT due_at FROM assignments WHERE class_id = ?');
    $s->execute([$classeI]);
    return (string) ($s->fetchAll()[0]['due_at'] ?? '');
};
verifier("L'ÉCHÉANCE SE POSE SUR UNE SÉANCE DÉJÀ DONNÉE",
    str_starts_with($laDate(), '2026-11-22'), $laDate());

// ── ET REDONNER LA SÉANCE NE L'EFFACE PAS ──────────────────────────────────
//
// LE DÉFAUT ÉVITÉ, ET IL ÉTAIT CERTAIN : `$body['dueAt'] ?? null` écrivait
// NULL à chaque fois que la clef manquait — c'est-à-dire à CHAQUE redonnage,
// puisque le panneau des classes n'en envoie pas. Le professeur pose un devoir
// pour dimanche, ajoute un exercice en cours de semaine, et la date disparaît
// sans un mot.
json('/teacher/assign', ['pathId' => $parcoursI, 'classId' => $classeI,
                         'pathIdentity' => 'path_TROISIEME'], $jetonProf);
verifier('ET REDONNER LA SÉANCE NE L\'EFFACE PAS',
    str_starts_with($laDate(), '2026-11-22'),
    'la date a été perdue en complétant la séance : ' . $laDate());

// ── MAIS « PLUS DE DATE » L'EFFACE, lui ────────────────────────────────────
//
// La clef ABSENTE garde, la clef à NULL efface : c'est ce qui distingue
// « je complète la séance » de « ce n'est plus un devoir ».
json('/teacher/assign', ['pathId' => $parcoursI, 'classId' => $classeI,
                         'dueAt' => null], $jetonProf);
verifier('et « plus de date » l\'efface', $laDate() === '', $laDate());

// On la repose pour la suite.
json('/teacher/assign', ['pathId' => $parcoursI, 'classId' => $classeI,
                         'dueAt' => '2026-11-22 19:00:00'], $jetonProf);

// ── L'ÉLÈVE LA REÇOIT ──────────────────────────────────────────────────────
$sess2 = json('/sync', ['deviceId' => 'd', 'cursor' => 0, 'events' => []],
              $cx['json']['token'] ?? '');
$a2 = ($sess2['json']['assignments'] ?? [])[0] ?? [];
verifier("L'ÉLÈVE REÇOIT L'ÉCHÉANCE AVEC SA SÉANCE",
    str_starts_with((string) ($a2['dueAt'] ?? ''), '2026-11-22'),
    json_encode($a2['dueAt'] ?? null));

// ── ET LE PROFESSEUR VOIT QUI L'A RENDU ────────────────────────────────────
//
// `rendus` n'est calculé QUE pour les séances qui ont une date : lire deux
// cents événements par élève pour les vingt séances de l'année coûterait six
// cents lectures à chaque ouverture de l'onglet, pour une question que
// personne ne pose.
// LA ROUTE EST `/teacher/assign` AVEC `action: list` — la même que
// `seancesDeLaClasse` dans `js/core/espaceProf.js`. Premier jet :
// `/teacher/classes` avec `action: seances`, qui n'existe pas : le serveur
// répondait sans séances, et l'épreuve accusait le code d'avoir perdu la date.
$vues = json('/teacher/assign', ['classId' => $classeI, 'action' => 'list'],
             $jetonProf);
$ligne = ($vues['json']['seances'] ?? [])[0] ?? [];
verifier('LA LIGNE DE LA SÉANCE PORTE SON ÉCHÉANCE',
    str_starts_with((string) ($ligne['pourLe'] ?? ''), '2026-11-22'),
    json_encode($ligne['pourLe'] ?? null));
verifier('ET LE COMPTE DE CEUX QUI L\'ONT RENDU',
    is_array($ligne['rendus'] ?? null)
    && ($ligne['rendus']['combien'] ?? 0) === 1
    && ($ligne['rendus']['rendus'] ?? -1) === 0,
    json_encode($ligne['rendus'] ?? null));

// --- RETIRER UN ÉLÈVE. Impossible avant : un départ en cours d'année restait
//     dans la liste pour toujours.
$idSacha = json('/login', ['login' => 'sacha.roy', 'code' => 'CLASSE6'])['json']['studentId'];
$avant = $compteF();
json('/teacher/roster', ['classId' => $classeF, 'action' => 'retirer',
                         'studentId' => $idSacha], $jetonProf);
verifier('UN ÉLÈVE PEUT ÊTRE RETIRÉ', $compteF() === $avant - 1);
verifier('et son billet ne vaut plus rien',
    json('/login', ['login' => 'sacha.roy', 'code' => 'CLASSE6'])['code'] === 401);
$s = db()->prepare('SELECT COUNT(*) c FROM student_tokens WHERE student_id = ?');
$s->execute([$idSacha]);
verifier('ses jetons sont partis avec lui', (int) $s->fetchAll()[0]['c'] === 0);

// --- DÉPLACER UN ÉLÈVE D'UNE CLASSE À L'AUTRE. Refusé sans recours avant.
$classeG = uuidv4();
db()->prepare('INSERT INTO classes (id, teacher_id, name, join_code) VALUES (?, ?, ?, ?)')
    ->execute([$classeG, $profId, 'Cinquième', 'CINQU1']);
$r = json('/teacher/roster', ['classId' => $classeG, 'action' => 'apercu',
                              'texte' => 'Yanis Ferrand;yanis.ferrand'], $jetonProf);
verifier('L\'APERÇU PROPOSE DE DÉPLACER, il ne refuse plus',
    ($r['json']['apercu']['lignes'][0]['sort'] ?? '') === 'deplace',
    'sinon un changement de classe est sans issue : ' . $r['brut']);
verifier('et il dit d\'où vient l\'élève',
    str_contains($r['json']['apercu']['lignes'][0]['dit'] ?? '', 'sera déplacé ici'),
    $r['json']['apercu']['lignes'][0]['dit'] ?? '');
json('/teacher/roster', ['classId' => $classeG, 'action' => 'importer',
                         'liste' => 'Yanis Ferrand;yanis.ferrand;'], $jetonProf);
$s = db()->prepare('SELECT class_id FROM students WHERE login_key = ?');
$s->execute([empreinteLogin('yanis.ferrand')]);
$ou = $s->fetchAll();
verifier('et il change bien de classe, sans doublon',
    count($ou) === 1 && $ou[0]['class_id'] === $classeG);
verifier('son billet marche toujours après le déplacement',
    json('/login', ['login' => 'yanis.ferrand', 'code' => 'CLASSE6'])['code'] === 200);

titre('12 septies. Le guichet des mises à jour reste fermé');

// Rémy : « deposer.php n'est pas sécurisé ? »
//
// Il l'était — et c'était insuffisant. Cette page écrit des fichiers PHP :
// qui la tient tient le serveur. Toute sa sécurité reposait sur UN mot de
// passe, le même que celui de l'administration. Volé, on ne perdait plus
// seulement les données des élèves : on perdait le site, avec de quoi y
// installer n'importe quoi.

require_once $API . '/lib/guichet.php';

fermerGuichet();
verifier('par défaut, le guichet est FERMÉ', !guichetOuvert(),
    'une porte ouverte toute l\'année n\'a jamais servi à personne');
verifier('et il ne reste aucune minute', guichetMinutes() === 0);

ouvrirGuichet();
verifier('le professeur peut l\'ouvrir', guichetOuvert());
$m = guichetMinutes();
verifier('pour une demi-heure, pas davantage', $m > 25 && $m <= 30, (string) $m);

// LE TEMPS QUI PASSE LE REFERME. C'est la moitié de l'intérêt : on oublie
// toujours de refermer, et une porte qu'on oublie n'est plus une porte.
ecrireReglage(GUICHET_CLE, (string) (time() - 10));
verifier('IL SE REFERME TOUT SEUL quand l\'heure est passée', !guichetOuvert());

ouvrirGuichet();
fermerGuichet();
verifier('et l\'on peut le refermer à la main', !guichetOuvert());

// LE JOURNAL. Il ne sert pas à surveiller Rémy : il sert à ce qu'il VOIE un
// dépôt qu'il n'a pas fait.
inscrireDepot('atoutmath-maj-v679.zip', 14);
$j = derniersDepots();
verifier('chaque dépôt laisse une trace',
    count($j) >= 1 && ($j[0]['quoi'] ?? '') === 'atoutmath-maj-v679.zip'
    && (int) ($j[0]['n'] ?? 0) === 14);
verifier('avec l\'adresse d\'où il vient — la seule chose qui distingue « moi » de « pas moi »',
    ($j[0]['ou'] ?? '') !== '');

for ($i = 0; $i < 25; $i++) {
    inscrireDepot("essai-$i.zip", $i);
}
verifier('le journal ne garde que les vingt derniers', count(derniersDepots()) === 20,
    (string) count(derniersDepots()));

// ET DEPOSER.PHP EN TIENT COMPTE. On relit le fichier plutôt que de le
// charger : il s'exécute entièrement, et l'on veut vérifier la RÈGLE, pas
// jouer la page.
$depose = (string) file_get_contents(dirname(__DIR__) . '/deposer.php');
verifier('deposer.php consulte le guichet',
    str_contains($depose, 'guichetOuvert()')
    && str_contains($depose, '($connecte && $guichet)'),
    'sinon le second tour de clef ne sert à rien');
verifier('et il inscrit ce qu\'il a posé', str_contains($depose, 'inscrireDepot('));

fermerGuichet();

titre('12 sexies. Se connecter, et rentrer quand on est enfermé dehors');

// Rémy, enfermé dehors sur son propre site : « mon mail et code ne
// fonctionnent pas ».

// LA CASSE DE L'ADRESSE. Personne au monde ne considère « Prof@College.fr » et
// « prof@college.fr » comme deux boîtes différentes — mais `WHERE email = ?` le
// faisait. Et comme le refus dit la même phrase dans les deux cas, exprès, il
// était impossible de comprendre qu'on s'était trompé de majuscule.
$r = json('/teacher/login', ['email' => 'prof@essai.test', 'password' => 'motdepassetreslong']);
verifier('la connexion du professeur fonctionne', $r['code'] === 200, $r['brut']);
$r = json('/teacher/login', ['email' => 'PROF@Essai.TEST', 'password' => 'motdepassetreslong']);
verifier('L\'ADRESSE NE DISTINGUE PLUS LES MAJUSCULES', $r['code'] === 200, $r['brut']);
$r = json('/teacher/login', ['email' => 'prof@essai.test', 'password' => 'MOTDEPASSETRESLONG']);
verifier('mais le mot de passe, lui, les distingue toujours', $r['code'] === 401);

// LA PAGE DE DÉPANNAGE. Elle ne fait rien tant qu'un fichier témoin n'est pas
// posé À LA MAIN dans api/ — ce qui demande le FTP, donc les identifiants de
// l'hébergement. Celui qui les a peut déjà tout écrire sur ce site : on
// n'ouvre aucune porte qui ne le soit déjà pour lui.
$temoin = $API . '/MOTDEPASSE-OUI';
@unlink($temoin);
$p = page('/motdepasse.php');
verifier('SANS LE TÉMOIN, la page de dépannage ne montre aucun compte',
    !str_contains($p['html'], 'Le compte à dépanner')
    && str_contains($p['html'], 'Prouvez d\'abord'));
verifier('et elle prévient du piège qui détruirait la base',
    str_contains($p['html'], 'Cela détruirait tout'),
    '« effacez config.php et réinstallez » perd la clé, donc toutes les données');

// Une tentative de changement SANS témoin ne doit rien changer.
$s = db()->prepare('SELECT password_hash FROM teachers WHERE id = ?');
$s->execute([$profId]);
$avant = (string) $s->fetchAll()[0]['password_hash'];
page('/motdepasse.php', ['prof' => $profId, 'mdp' => 'pirate123456', 'mdp2' => 'pirate123456']);
$s->execute([$profId]);
verifier('ET UNE DEMANDE ENVOYÉE À LA MAIN NE CHANGE RIEN NON PLUS',
    (string) $s->fetchAll()[0]['password_hash'] === $avant);

// Avec le témoin, en revanche, on peut se dépanner.
touch($temoin);
$p = page('/motdepasse.php');
verifier('avec le témoin, la page propose les comptes',
    str_contains($p['html'], 'Le compte à dépanner')
    && str_contains($p['html'], 'prof@essai.test'));
page('/motdepasse.php', ['prof' => $profId, 'mdp' => 'unmotdepasseneuf', 'mdp2' => 'unmotdepasseneuf']);

verifier('LE NOUVEAU MOT DE PASSE OUVRE',
    json('/teacher/login', ['email' => 'prof@essai.test', 'password' => 'unmotdepasseneuf'])['code'] === 200);
verifier('et l\'ancien ne vaut plus rien',
    json('/teacher/login', ['email' => 'prof@essai.test', 'password' => 'motdepassetreslong'])['code'] === 401);
verifier('LE TÉMOIN EST EFFACÉ — la porte se referme derrière soi',
    !is_file($temoin), 'sinon elle resterait entrebâillée et l\'on n\'y penserait plus');

// Ce qui compte le plus : la clé n'a pas bougé, donc les données se relisent.
$s = db()->prepare('SELECT first_name FROM students WHERE class_id = ? LIMIT 1');
$s->execute([$classeL]);
$prenom = $s->fetchAll()[0]['first_name'] ?? '';
verifier('ET LES DONNÉES SE DÉCHIFFRENT TOUJOURS',
    $prenom !== '' && dechiffrer($prenom) !== null,
    'un dépannage qui perd la clé rend la base illisible pour toujours');

// On remet le mot de passe d'origine : les sections suivantes s'en servent.
db()->prepare('UPDATE teachers SET password_hash = ? WHERE id = ?')
    ->execute([password_hash('motdepassetreslong', PASSWORD_DEFAULT), $profId]);

titre('12 quinquies. Le rapport ne dit aucun secret');

// Rémy : « fais une page avec toutes les infos dont tu as besoin ».
//
// UN RAPPORT DE DIAGNOSTIC EST FAIT POUR ÊTRE ENVOYÉ — par courriel, dans une
// conversation, peut-être à quelqu'un d'autre un jour. C'est précisément ce qui
// le rend dangereux : la page la plus utile du logiciel est aussi celle qui,
// mal écrite, publierait la clé de chiffrement en un clic.
//
// On ne relit donc pas le code pour s'en assurer : on OUVRE LA PAGE et l'on
// cherche les secrets dedans. La configuration d'essai porte des valeurs
// reconnaissables, et un élève au prénom improbable est en base.

$p = page('/admin/rapport.php');
verifier('la page de rapport s\'ouvre', str_contains($p['html'], 'RAPPORT ATOUTMATH'),
    'code ' . $p['code']);

// ─────────────────────────────────────────────────────────────────────────
// ON CHERCHE LES SECRETS DANS CE QU'ON COLLE, pas dans la page entière.
//
// C'est une conséquence directe de la fusion demandée par Rémy : le rapport
// et le RANGEMENT DE LA BASE vivent maintenant sur la même page, et le
// rangement affiche forcément le chemin de la base — c'est tout son sujet.
// La page a donc le droit de le montrer à un professeur connecté ; le
// RAPPORT, lui, n'a pas le droit de l'emporter dans un courriel.
//
// La garantie porte sur le texte qu'on copie. On l'isole donc, au lieu de
// mesurer la page — sinon l'épreuve accuse le rangement de dire ce qu'il est
// là pour dire.
$aCopier = '';
if (preg_match('/<textarea[^>]*id="rapport"[^>]*>(.*?)<\/textarea>/s', $p['html'], $m)) {
    $aCopier = html_entity_decode($m[1], ENT_QUOTES, 'UTF-8');
}
verifier('le texte à copier se lit dans la page', $aCopier !== '');

$secret = (string) (config()['app_secret'] ?? '');
$cle    = (string) (config()['data_key'] ?? '');
verifier('LE SECRET DE SIGNATURE N\'Y EST PAS',
    $secret !== '' && !str_contains($aCopier, $secret));
verifier('LA CLÉ DE CHIFFREMENT N\'Y EST PAS',
    $cle === '' || !str_contains($aCopier, $cle));
verifier('mais leur LONGUEUR y est — c\'est ce qu\'on veut savoir',
    (bool) preg_match('/app_secret\s*:\s*\d+ signes/', $aCopier));

// Un prénom d'élève : le rapport compte, il ne nomme pas.
$r = json('/join', ['classCode' => 'FICHI1', 'firstName' => 'Zéphyrin Kwiatkowski']);
verifier('un élève au prénom reconnaissable est en base', ($r['json']['studentId'] ?? '') !== '');
$p = page('/admin/rapport.php');
verifier('AUCUN PRÉNOM D\'ÉLÈVE N\'Y EST',
    !str_contains($aCopier, 'Zéphyrin') && !str_contains($aCopier, 'Kwiatkowski'));
verifier('mais le NOMBRE d\'élèves y est',
    (bool) preg_match('/élèves\s*:\s*\d+/u', $aCopier));

// Le nom du fichier de base est tiré au hasard EXPRÈS : l'écrire dans un
// rapport qu'on colle quelque part annulerait cette précaution.
$fichier = basename((string) (config()['db_file'] ?? ''));
verifier('LE NOM DU FICHIER DE BASE N\'Y EST PAS',
    $fichier === '' || !str_contains($aCopier, $fichier), $fichier);

// Et ce qu'on lui demande vraiment doit y être.
foreach (['PHP', 'upload_max_filesize', 'pdo_sqlite', 'racine web', 'moteur de base'] as $attendu) {
    verifier("le rapport dit « $attendu »", str_contains($p['html'], $attendu));
}

// La page est réservée au professeur : la liste des extensions et des chemins
// d'un serveur est ce qu'un intrus regarde en premier.
$avant = $BAC . '/cookies.txt';
$garde = @file_get_contents($avant);
@unlink($avant);
$anonyme = page('/admin/rapport.php');
verifier('SANS CONNEXION, ON N\'OBTIENT PAS LE RAPPORT',
    !str_contains($anonyme['html'], 'RAPPORT ATOUTMATH'));
if ($garde !== false) {
    file_put_contents($avant, $garde);
}

titre('12 quater. La mise à jour répare une base déjà installée');

// L'EMPREINTE DU PRÉNOM A CHANGÉ DE DÉFINITION — elle trie les mots, pour que
// « NGUYÊN Maëlle » et « Maëlle Nguyên » désignent la même élève. Les
// empreintes DÉJÀ ÉCRITES, elles, ont été calculées autrement.
//
// Sans réparation, une base installée avant la mise à jour se retrouve avec des
// empreintes que plus aucune recherche ne retrouve : l'élève qui se rattache
// avec son prénom n'est pas reconnu, et l'on crée un second compte vierge à
// côté de celui qui a travaillé. C'est le bogue du doublon, ressuscité par sa
// propre correction — et cette fois sur les données réelles.

$classeM = uuidv4();
db()->prepare('INSERT INTO classes (id, teacher_id, name, join_code) VALUES (?, ?, ?, ?)')
    ->execute([$classeM, $profId, 'Migration', 'MIGRE1']);

// L'ancienne empreinte : la même, SANS le tri des mots.
$ancienne = static fn (string $nom): string => hash_hmac(
    'sha256', normaliserPrenom($nom),
    hash_hmac('sha256', 'index', cleDonnees(), true)
);

$idsM = [];
foreach (['Léa Durand', 'Tom Bernard', 'Maëlle Nguyên'] as $nom) {
    $idsM[$nom] = uuidv4();
    db()->prepare('INSERT INTO students (id, class_id, first_name, first_name_key, token_hash)
                   VALUES (?, ?, ?, ?, ?)')
        ->execute([$idsM[$nom], $classeM, chiffrer($nom), $ancienne($nom), hash('sha256', uuidv4())]);
}
// On efface la marque : la base redevient « celle d'avant la mise à jour ».
db()->prepare('DELETE FROM reglages WHERE cle = ?')->execute(['empreintes_prenom_triees']);

$retrouve = static function (string $nom) use ($classeM): int {
    $s = db()->prepare('SELECT COUNT(*) c FROM students WHERE class_id = ? AND first_name_key = ?');
    $s->execute([$classeM, empreintePrenom($nom)]);
    return (int) $s->fetchAll()[0]['c'];
};

verifier('AVANT, une base d\'hier a des empreintes introuvables',
    $retrouve('Léa Durand') === 0, 'sinon cet essai ne prouve rien');

migrer();   // c'est ce que fait la mise à jour, à la première visite

verifier('LA MISE À JOUR RÉPARE LES EMPREINTES', $retrouve('Léa Durand') === 1);
verifier('et les autres avec', $retrouve('Tom Bernard') === 1 && $retrouve('Maëlle Nguyên') === 1);
verifier('L\'ORDRE DES MOTS NE COMPTE PLUS — c\'était tout l\'objet',
    $retrouve('NGUYÊN Maëlle') === 1, 'la forme de Pronote doit retrouver l\'élève');

$s = db()->prepare('SELECT COUNT(*) c FROM students WHERE class_id = ?');
$s->execute([$classeM]);
verifier('aucun élève n\'a été dédoublé', (int) $s->fetchAll()[0]['c'] === 3);

// La réparation ne doit pas se rejouer : recalculer trente empreintes à chaque
// visite de l'administration serait du gaspillage, et la marque est là pour ça.
$s = db()->prepare('SELECT valeur FROM reglages WHERE cle = ?');
$s->execute(['empreintes_prenom_triees']);
verifier('la marque dit que c\'est fait, et combien', ($s->fetchAll()[0]['valeur'] ?? '') !== '');

migrer(); migrer();
$s = db()->prepare('SELECT COUNT(*) c FROM students WHERE class_id = ?');
$s->execute([$classeM]);
verifier('DEUX MIGRATIONS DE PLUS NE CASSENT RIEN', (int) $s->fetchAll()[0]['c'] === 3,
    'une migration doit pouvoir se rejouer sans fin');

titre('12 ter. Le dépôt d\'archive : ce qu\'il refuse d\'écrire');

// Rémy : « sur ovh j'ai une interface web pour le transfert de fichiers ? »
//
// `deposer.php` existe pour qu'un seul fichier passe par cette interface au
// lieu de cinq cents. Il écrit donc des fichiers PHP sur un site public — ce
// qu'un intrus rêve de trouver. Ses refus sont la seule chose qui le rende
// acceptable, et ils se vérifient ici plutôt que dans un navigateur.
//
// `DEPOSER_SANS_PAGE` charge ses décisions sans afficher la page : un fichier qui
// ne s'exécute que tout entier ne se met pas à l'épreuve.
define('DEPOSER_SANS_PAGE', true);
require_once dirname(__DIR__) . '/deposer.php';

$acceptes = [
    'index.html'               => 'index.html',
    'js/ui/fiches/nombres.js'  => 'js/ui/fiches/nombres.js',
    './api/index.php'          => 'api/index.php',
];
foreach ($acceptes as $donne => $attendu) {
    verifier("il accepte $donne", cheminSur($donne) === $attendu, (string) cheminSur($donne));
}

// LA FAILLE DITE « ZIP SLIP » : une entrée d'archive dont le nom remonte hors
// du dossier prévu. Elle a déjà servi à déposer des fichiers dans des dossiers
// système par de simples archives.
$refuses = [
    'la remontée par ../'        => '../../../etc/passwd',
    'un chemin absolu'           => '/etc/passwd',
    'une lettre de lecteur'      => 'C:\\windows\\x',
    'la remontée déguisée'       => 'a/../../b',
    'la remontée au milieu'      => 'api/../config.php',
    'LA CLÉ DE CHIFFREMENT'      => 'api/config.php',
    'LA BASE DES ÉLÈVES'         => 'api/data/atoutmath-1234.sqlite',
    'un nom vide'                => '',
];
foreach ($refuses as $quoi => $donne) {
    verifier("il refuse $quoi", cheminSur($donne) === null, (string) cheminSur($donne));
}

// Et il le fait aussi À L'ÉCRITURE, pas seulement à la lecture : on pose une
// vraie archive piégée dans un vrai dossier, et l'on regarde les dégâts.
if (class_exists('ZipArchive')) {
    $bacDepot = $BAC . '/depot';
    @mkdir($bacDepot . '/api/data', 0777, true);
    file_put_contents($bacDepot . '/api/config.php', 'LA VRAIE CONFIG');
    file_put_contents($bacDepot . '/api/data/base.sqlite', 'LA VRAIE BASE');

    $piege = $BAC . '/piege.zip';
    $z = new ZipArchive();
    $z->open($piege, ZipArchive::CREATE | ZipArchive::OVERWRITE);
    $z->addFromString('../evasion.txt', 'je suis sorti');
    $z->addFromString('api/config.php', 'volé');
    $z->addFromString('api/data/base.sqlite', 'écrasée');
    $z->addFromString('legitime.txt', 'ok');
    $z->close();

    $lu = lireArchive($piege);
    verifier("l'aperçu ne retient qu'une entrée sur quatre",
        count($lu['fichiers']) === 1 && count($lu['refuses']) === 3,
        count($lu['fichiers']) . ' gardée(s), ' . count($lu['refuses']) . ' refusée(s)');

    // `poserArchive` écrit dans RACINE_SITE, qui est le dépôt lui-même : on ne
    // peut donc pas la lancer telle quelle ici. On rejoue la même boucle, avec
    // la même fonction de décision — c'est elle qui protège, et c'est elle
    // qu'on met à l'épreuve.
    $z = new ZipArchive();
    $z->open($piege);
    $ecrits = 0;
    for ($i = 0; $i < $z->numFiles; $i++) {
        $sur = cheminSur((string) $z->getNameIndex($i));
        if ($sur === null) {
            continue;
        }
        @mkdir(dirname($bacDepot . '/' . $sur), 0777, true);
        file_put_contents($bacDepot . '/' . $sur, (string) $z->getFromIndex($i));
        $ecrits++;
    }
    $z->close();

    verifier('un seul fichier est écrit', $ecrits === 1, (string) $ecrits);
    verifier("AUCUNE ÉVASION hors du dossier", !is_file(dirname($bacDepot) . '/evasion.txt'));
    verifier('LA CLÉ DE CHIFFREMENT EST INTACTE',
        file_get_contents($bacDepot . '/api/config.php') === 'LA VRAIE CONFIG');
    verifier('LA BASE DES ÉLÈVES EST INTACTE',
        file_get_contents($bacDepot . '/api/data/base.sqlite') === 'LA VRAIE BASE');
    verifier('et le fichier légitime, lui, est bien écrit',
        is_file($bacDepot . '/legitime.txt'));
}

// Une archive qui n'en est pas une ne doit pas faire tomber la page.
file_put_contents($BAC . '/pasunzip.zip', 'ceci est du texte');
$lu = lireArchive($BAC . '/pasunzip.zip');
verifier("une archive abîmée est refusée avec une phrase, pas une erreur",
    $lu['erreur'] !== '' && $lu['fichiers'] === [], $lu['erreur']);

// ── APRÈS LA POSE, LE SITE ──────────────────────────────────────────────────
//
// RÉMY : « et aussi pour l'admin, une fois qu'on a posé ça va sur le site pour
// tester ». La page disait d'ouvrir install.php, puis « revenez ici et regardez
// la santé » — elle renvoyait donc vers ELLE-MÊME, et jamais vers le site qu'on
// venait de mettre à jour. Il fallait retaper l'adresse à la main.
//
// `RACINE_SITE` est le dépôt lui-même pendant ces épreuves : `versionDuSite()`
// lit donc le VRAI `index.html`, celui que `tools/version.mjs` numérote.
$vueParLaFonction = versionDuSite();
$dansLePage = (string) file_get_contents(RACINE_SITE . '/index.html');
preg_match('/\?v=(\d+)/', $dansLePage, $mV);
verifier('le site sait dire quelle version il porte',
    $vueParLaFonction !== '' && $vueParLaFonction === ($mV[1] ?? 'rien'),
    'lu « ' . $vueParLaFonction . ' », le fichier porte « ' . ($mV[1] ?? '') . ' »');

// ET LA MARGE, PAS SEULEMENT LE RÉSULTAT.
//
// Les deux lecteurs du marqueur — `versionDuSite` ici, `lireArchive` pour
// l'aperçu d'une archive — n'en lisent que le début du fichier. Le jour où
// l'en-tête d'`index.html` dépasse cette fenêtre, la version disparaît SANS
// UN MOT : l'aperçu n'affiche plus rien, et l'administration ne sait plus
// dire ce qu'elle vient de poser. C'est arrivé en écrivant `versionDuSite` —
// quatre kilo-octets pour un marqueur qui est à 4907. On garde donc le
// DOUBLE de marge, pour être prévenu longtemps avant la panne.
// LA FENÊTRE EST LUE DANS `deposer.php`, pas recopiée ici : une épreuve qui
// garde un nombre qu'elle a elle-même écrit ne garde rien.
$ouEstLeMarqueur = strpos($dansLePage, '?v=');
preg_match('/fread\(\$f, (\d+)\)/', $depose, $mF);
$fenetre = (int) ($mF[1] ?? 0);
verifier('et la fenêtre de lecture garde le double de marge',
    $ouEstLeMarqueur !== false && $fenetre > 0 && $ouEstLeMarqueur * 2 < $fenetre,
    'le marqueur est à l\'octet ' . (string) $ouEstLeMarqueur
        . ' ; on en lit ' . (string) $fenetre);

$sectionDepot = (string) file_get_contents(dirname(__DIR__) . '/api/admin/sections/depot.php');
verifier('et l\'administration mène au site après la pose',
    str_contains($sectionDepot, 'versionDuSite()')
    && str_contains($sectionDepot, 'href="../../"'),
    'sinon il faut retaper l\'adresse à la main');

titre('12 octies. Deux professeurs sur le même serveur');

// LA CLOISON ENTRE COLLÈGUES, ET POURQUOI ELLE SE VÉRIFIE MAINTENANT.
//
// Rémy : « Ce serait quoi idéalement pour toi, le modèle, un prof qui gère un
// établissement, une équipe, on se répartit les classes ou quoi faire dans un
// premier temps ». Il est seul sur son serveur aujourd'hui. Le jour où un
// collègue s'y installe, la question devient : que peut-il voir, et que
// peut-il changer, de ce qui n'est pas à lui ?
//
// TROIS PORTES ÉTAIENT OUVERTES, mesurées sur ce serveur-ci :
//   · `/teacher/assign` vérifiait que le PARCOURS était à nous, jamais la
//     CLASSE ni l'ÉLÈVE à qui on le donnait — donc B pouvait poser du travail
//     dans la classe de A, et les élèves de A l'auraient reçu à la synchro
//     suivante sans que personne ne puisse dire d'où il venait ;
//   · `/teacher/paths` en `save` faisait un `ON CONFLICT(id) DO UPDATE` qui ne
//     regardait que l'identifiant : B, connaissant l'identifiant d'un parcours
//     de A, en réécrivait le contenu — et `teacher_id` ne bougeant pas, A
//     restait propriétaire d'un parcours qui n'était plus le sien ;
//   · `/teacher/student` rendait 500 (et non 404) sur l'élève d'un autre :
//     `fetch()` rend `false`, que `eleveLisible(?array)` refuse en mode strict.
//     Rien ne fuyait, mais « le serveur est cassé » n'est pas la réponse à
//     « cet élève n'est pas le vôtre ».
//
// Ces vérifications ne coûtent rien à un professeur seul. Elles coûteraient
// très cher à ne pas avoir le premier jour où ils sont deux.

$autreId = uuidv4();
db()->prepare('INSERT INTO teachers (id, display_name, email, password_hash) VALUES (?, ?, ?, ?)')
    ->execute([$autreId, 'Collègue', 'collegue@essai.test',
               password_hash('unautremotdepasse', PASSWORD_DEFAULT)]);

// LE COMPTEUR DE DÉBIT N'EST PAS CE QU'ON MESURE ICI. `/teacher/login` est
// limité à dix appels par minute et par adresse (api/index.php), et les
// sections précédentes en ont déjà usé — dont trois exprès avec de mauvais mots
// de passe. Sans ce coup d'éponge, les deux connexions ci-dessous rendaient 429
// et toute la section échouait pour une raison qui n'a rien à voir avec les
// cloisons. On remet donc le compteur à zéro, et on le laisse compter la suite.
$tribu = substr(hash('sha256', (string) (config()['app_secret'] ?? '')), 0, 12);
foreach (glob(sys_get_temp_dir() . '/atoutmath_rl_' . $tribu . '/*') ?: [] as $f) {
    @unlink($f);
}

$jetonNotre = json('/teacher/login',
    ['email' => 'prof@essai.test', 'password' => 'motdepassetreslong'])['json']['token'] ?? '';
$jetonAutre = json('/teacher/login',
    ['email' => 'collegue@essai.test', 'password' => 'unautremotdepasse'])['json']['token'] ?? '';
verifier('les deux professeurs obtiennent chacun leur jeton',
    $jetonNotre !== '' && $jetonAutre !== '');

// Le décor : une classe et un parcours à NOUS, un parcours à LUI.
$notreClasse = json('/teacher/classes',
    ['action' => 'create', 'name' => 'Classe à garder'], $jetonNotre)['json']['classes'][0]['id'] ?? '';
$notreParcours = json('/teacher/paths', ['action' => 'save',
    'path' => ['name' => 'Parcours à garder', 'version' => 2, 'steps' => []]],
    $jetonNotre)['json']['pathId'] ?? '';
$sonParcours = json('/teacher/paths', ['action' => 'save',
    'path' => ['name' => 'Parcours du collègue', 'version' => 2, 'steps' => []]],
    $jetonAutre)['json']['pathId'] ?? '';
verifier('le décor est planté (une classe, deux parcours)',
    $notreClasse !== '' && $notreParcours !== '' && $sonParcours !== '');

verifier('le collègue ne lit pas le bilan de notre classe',
    json('/teacher/report', ['classId' => $notreClasse], $jetonAutre)['code'] === 404);

verifier('le collègue ne donne pas de travail à notre classe',
    json('/teacher/assign',
        ['pathId' => $sonParcours, 'classId' => $notreClasse], $jetonAutre)['code'] === 404);

// L'élève existe vraiment : c'est le sien qu'on protège, pas une ligne vide.
$eleveATester = db()->query(
    "SELECT s.id FROM students s LIMIT 1")->fetchColumn();
if ($eleveATester) {
    verifier('le collègue ne lit pas le détail d\'un de nos élèves',
        json('/teacher/student', ['studentId' => $eleveATester], $jetonAutre)['code'] === 404);
    verifier('le collègue ne donne pas de travail à un de nos élèves',
        json('/teacher/assign',
            ['pathId' => $sonParcours, 'studentId' => $eleveATester], $jetonAutre)['code'] === 404);
}

// L'écrasement par identifiant : la porte la plus discrète des trois.
json('/teacher/paths', ['action' => 'save',
    'path' => ['id' => $notreParcours, 'name' => 'ÉCRASÉ', 'version' => 2, 'steps' => []]],
    $jetonAutre);
$s = db()->prepare('SELECT name, teacher_id FROM paths WHERE id = ?');
$s->execute([$notreParcours]);
$apres = $s->fetch() ?: [];
// ON REFERME LE CURSEUR, ET CE N'EST PAS DE LA POLITESSE.
//
// Mesuré : les vérifications suivantes lisaient une base VIDE pendant que le
// serveur y écrivait. En SQLite, une requête dont on n'a pas lu la dernière
// ligne garde sa transaction de lecture ouverte ; en mode WAL, cela ÉPINGLE
// l'instantané de la base sur cette connexion. `$s` restant en portée pour
// tout le reste du fichier, le harnais voyait la base telle qu'elle était ici
// — et il l'aurait affirmé en vert.
$s->closeCursor();
verifier('le collègue n\'écrase pas notre parcours par son identifiant',
    ($apres['name'] ?? '') === 'Parcours à garder', 'nom en base : ' . ($apres['name'] ?? '?'));

// Et l'on vérifie que la fermeture n'a rien cassé pour le professeur légitime.
verifier('nous, en revanche, donnons bien du travail à notre classe',
    json('/teacher/assign',
        ['pathId' => $notreParcours, 'classId' => $notreClasse], $jetonNotre)['code'] === 200);
verifier('et nous modifions bien notre propre parcours',
    json('/teacher/paths', ['action' => 'save',
        'path' => ['id' => $notreParcours, 'name' => 'Parcours retouché',
                   'version' => 2, 'steps' => []]], $jetonNotre)['code'] === 200);

// ─── LE PARCOURS REDESCEND DÉCODÉ, ET AVEC SES ÉTAPES ──────────────────────
//
// Rémy : « le parcours que j'ai créé au collège sur mon compte, je ne l'ai pas
// sur mon mac chez moi !!!! »
//
// LE PIÈGE TENAIT EN UN CARACTÈRE. La route rendait la liste avec
// `$r + ['data' => json_decode(...)]`, et l'opérateur `+` sur deux tableaux PHP
// NE REMPLACE PAS une clef que la gauche porte déjà : la ligne sortie de la
// base a une colonne `data`, donc le tableau décodé était calculé puis JETÉ, et
// la route rendait la CHAÎNE JSON BRUTE sous le même nom. Le champ existait, il
// avait le bon nom, il contenait bien le parcours — en texte.
//
// CÔTÉ NAVIGATEUR, `ramenerLaBibliotheque` fait `if (!p || !p.id) continue` :
// sur une chaîne, `p.id` est `undefined`, donc TOUTES les lignes étaient
// sautées. La bibliothèque du serveur ne redescendait jamais, en silence.
//
// ON MESURE LE TYPE, et pas seulement la présence : c'est exactement ce que
// personne ne regardait.
json('/teacher/paths', ['action' => 'save',
    'path' => ['id' => 'path_essai_forme', 'name' => 'ENVELOPPE À DÉBALLER',
               'data' => ['id' => 'path_dedans', 'version' => 2,
                          'name' => 'ENVELOPPE À DÉBALLER',
                          'steps' => [['stepId' => 'a', 'exerciseId' => 'calc-add'],
                                      ['stepId' => 'b', 'exerciseId' => 'calc-prio']]],
               'folderId' => 'root', 'timestamp' => 1700000000000]], $jetonNotre);
$laListe = json('/teacher/paths', ['action' => 'list'], $jetonNotre)['json']['paths'] ?? [];
$laLigne = null;
foreach ($laListe as $l) {
    if (($l['id'] ?? '') === 'path_essai_forme') { $laLigne = $l; break; }
}
verifier('le parcours est bien dans la liste', $laLigne !== null);
verifier('ET SON `data` EST UN TABLEAU, PAS UNE CHAÎNE JSON',
    is_array($laLigne['data'] ?? null),
    'reçu : ' . gettype($laLigne['data'] ?? null));
verifier('IL PORTE SES DEUX ÉTAPES, UN NIVEAU PLUS BAS',
    count($laLigne['data']['data']['steps'] ?? []) === 2,
    (string) count($laLigne['data']['data']['steps'] ?? []) . ' étape(s)');
// ET LES AUTRES CHAMPS DE LA LIGNE N'ONT PAS DISPARU en changeant d'opérateur :
// `array_merge` remplace `data` et garde le reste.
verifier('et la ligne garde son nom et sa date',
    ($laLigne['name'] ?? '') === 'ENVELOPPE À DÉBALLER' && !empty($laLigne['updated_at']));

// ─────────────────────────── LES DOSSIERS DE LA BIBLIOTHÈQUE ────────────────
//
// RÉMY : « j'ai créé des dossiers pour y mettre des parcours à ma session
// précédente, il ne sont pas restés ».
//
// MESURÉ avant (tools/dossiersDeParcours.mjs) : le serveur ne rendait que
// `id, name, data, updated_at` — le rangement de la bibliothèque n'existait
// que dans le navigateur. Vider le navigateur, c'était perdre une année de
// classement. Ces vérifications gardent le trajet complet.
json('/teacher/paths', ['action' => 'save',
    'path' => ['id' => 'path_dans_un_dossier', 'name' => 'RANGÉ',
               'data' => ['id' => 'p_in', 'version' => 2, 'name' => 'RANGÉ', 'steps' => []]],
    'folderId' => 'folder_6e'], $jetonNotre);
$avecDossier = null;
foreach (json('/teacher/paths', ['action' => 'list'], $jetonNotre)['json']['paths'] ?? [] as $l) {
    if (($l['id'] ?? '') === 'path_dans_un_dossier') { $avecDossier = $l; break; }
}
verifier('UN PARCOURS GARDE SON DOSSIER', ($avecDossier['folder_id'] ?? null) === 'folder_6e',
    'reçu : ' . var_export($avecDossier['folder_id'] ?? null, true));

// LA RACINE N'EST PAS UN DOSSIER : on range `null`, et non la chaîne « root ».
// Deux écritures pour « nulle part » donneraient deux racines à l'écran.
json('/teacher/paths', ['action' => 'save',
    'path' => ['id' => 'path_a_la_racine', 'name' => 'RACINE',
               'data' => ['id' => 'p_root', 'version' => 2, 'name' => 'RACINE', 'steps' => []]],
    'folderId' => 'root'], $jetonNotre);
$aLaRacine = null;
foreach (json('/teacher/paths', ['action' => 'list'], $jetonNotre)['json']['paths'] ?? [] as $l) {
    if (($l['id'] ?? '') === 'path_a_la_racine') { $aLaRacine = $l; break; }
}
// `??` NE DISTINGUE PAS « NUL » DE « ABSENT », et c'est précisément ce qu'on
// mesure ici : `$ligne['folder_id'] ?? 'x'` rend 'x' quand la colonne vaut
// NULL, c'est-à-dire quand le logiciel a RAISON. L'épreuve échouait sur la
// bonne valeur. Même famille que le `+` au lieu d'`array_merge` plus haut :
// un opérateur qui a l'air de dire ce qu'on pense, et qui dit autre chose.
verifier('ET « root » SE RANGE COMME UNE ABSENCE DE DOSSIER',
    $aLaRacine !== null && array_key_exists('folder_id', $aLaRacine)
        && $aLaRacine['folder_id'] === null,
    'reçu : ' . var_export($aLaRacine === null ? 'ligne absente' : $aLaRacine['folder_id'], true));

// DÉPLACER, C'EST RÉÉCRIRE : le parcours change de dossier et non de contenu.
json('/teacher/paths', ['action' => 'save',
    'path' => ['id' => 'path_dans_un_dossier', 'name' => 'RANGÉ',
               'data' => ['id' => 'p_in', 'version' => 2, 'name' => 'RANGÉ', 'steps' => []]],
    'folderId' => 'folder_5e'], $jetonNotre);
$deplace = null;
foreach (json('/teacher/paths', ['action' => 'list'], $jetonNotre)['json']['paths'] ?? [] as $l) {
    if (($l['id'] ?? '') === 'path_dans_un_dossier') { $deplace = $l; break; }
}
verifier('UN PARCOURS DÉPLACÉ CHANGE DE DOSSIER AU SERVEUR',
    ($deplace['folder_id'] ?? null) === 'folder_5e',
    'reçu : ' . var_export($deplace['folder_id'] ?? null, true));

// LA LISTE DES DOSSIERS, qui n'a pas de table à elle : voir la route.
json('/teacher/paths', ['action' => 'dossiers', 'dossiers' => [
    ['id' => 'folder_6e', 'name' => 'Sixièmes', 'timestamp' => 1700000000000],
    ['id' => 'folder_5e', 'name' => 'Cinquièmes', 'timestamp' => 1700000000001, 'replie' => true],
]], $jetonNotre);
$rendus = json('/teacher/paths', ['action' => 'list'], $jetonNotre)['json']['dossiers'] ?? [];
verifier('LA LISTE DES DOSSIERS REDESCEND AVEC LA BIBLIOTHÈQUE', count($rendus) === 2,
    count($rendus) . ' dossier(s)');
verifier('ET ELLE GARDE LE NOM ET LE PLI',
    ($rendus[0]['name'] ?? '') === 'Sixièmes' && ($rendus[1]['replie'] ?? false) === true);

// LES DOSSIERS D'UN PROFESSEUR NE SONT PAS CEUX D'UN AUTRE. Le réglage est
// rangé sous son identifiant ; sans cela, un second professeur sur ce serveur
// hériterait du classement du premier.
$siens = json('/teacher/paths', ['action' => 'list'], $jetonAutre)['json']['dossiers'] ?? [];
verifier('UN AUTRE PROFESSEUR N\'HÉRITE PAS DES DOSSIERS', count($siens) === 0,
    count($siens) . ' dossier(s) chez l\'autre');

// UNE LISTE QUI ARRIVE ABÎMÉE NE CASSE RIEN : on garde ce qui a un
// identifiant et un nom, on jette le reste, et l'on borne.
json('/teacher/paths', ['action' => 'dossiers', 'dossiers' => [
    ['id' => 'folder_ok', 'name' => 'Bon'],
    ['name' => 'sans identifiant'],
    'pas un objet',
    ['id' => 'folder_sans_nom'],
]], $jetonNotre);
$filtres = json('/teacher/paths', ['action' => 'list'], $jetonNotre)['json']['dossiers'] ?? [];
verifier('UNE LISTE DE DOSSIERS ABÎMÉE EST FILTRÉE, PAS REFUSÉE',
    count($filtres) === 1 && ($filtres[0]['id'] ?? '') === 'folder_ok',
    count($filtres) . ' gardé(s)');

// ─────────────────────────── LE DÉCOR DU MOMENT ─────────────────────────────
//
// RÉMY : « j'aimerai bien que ce soit moi qui choissisent le thème » — et, au
// choix proposé : « Les deux : un réglage global, et l'élève peut encore
// jouer. » Un réglage de SITE, donc, qui s'applique aux séances DÉJÀ DONNÉES
// sans en rouvrir aucune.
json('/teacher/reglages', ['decorDuMoment' => 'noel'], $jetonNotre);
$pub = json('/reglages', [])['json']['reglages'] ?? [];
verifier('LE DÉCOR DU MOMENT EST PUBLIC — c\'est l\'élève qui doit le lire',
    ($pub['decorDuMoment'] ?? '') === 'noel',
    'reçu : ' . var_export($pub['decorDuMoment'] ?? null, true));

// UNE VALEUR INCONNUE N'ENTRE PAS. La liste est écrite au SERVEUR : un réglage
// qu'on accepte sans le lire finit par porter ce qu'un autre a voulu, et le
// nom du décor devient une classe CSS sur l'écran de trente élèves.
json('/teacher/reglages', ['decorDuMoment' => 'pirate'], $jetonNotre);
$pub2 = json('/reglages', [])['json']['reglages'] ?? [];
verifier('ET UNE VALEUR INCONNUE L\'EFFACE PLUTÔT QUE DE S\'INSTALLER',
    ($pub2['decorDuMoment'] ?? 'x') === '',
    'reçu : ' . var_export($pub2['decorDuMoment'] ?? null, true));

// ET IL SE RETIRE. « Aucun décor » est un choix, pas une absence de choix.
json('/teacher/reglages', ['decorDuMoment' => 'paques'], $jetonNotre);
json('/teacher/reglages', ['decorDuMoment' => ''], $jetonNotre);
verifier('LE DÉCOR SE RETIRE',
    ((json('/reglages', [])['json']['reglages'] ?? [])['decorDuMoment'] ?? 'x') === '');

// ─────────────────── LE DESSIN DES BOUTONS DE RÉPONSE ───────────────────────
//
// Remarque 139. Rémy : « par défaut je suis ton conseil mais on pourrait
// mettre le réglage dans le mode prof au final ». La chaîne vide EST le
// conseil : une installation neuve le montre sans que personne ait rien réglé.
$pub0 = json('/reglages', [])['json']['reglages'] ?? [];
verifier('LE DESSIN DES BOUTONS EST PUBLIC, ET VIDE (le conseil) SUR UN SITE NEUF',
    array_key_exists('boutonsReponse', $pub0) && $pub0['boutonsReponse'] === '',
    'reçu : ' . var_export($pub0['boutonsReponse'] ?? null, true));
$ecrit = json('/teacher/reglages', ['boutonsReponse' => 'classique'], $jetonNotre);
verifier('LE PROFESSEUR CHOISIT « classique », ET LA ROUTE REND CE QU\'ELLE A ÉCRIT',
    (($ecrit['json']['reglages'] ?? [])['boutonsReponse'] ?? '') === 'classique'
        && ((json('/reglages', [])['json']['reglages'] ?? [])['boutonsReponse'] ?? '') === 'classique');
json('/teacher/reglages', ['boutonsReponse' => 'arc-en-ciel'], $jetonNotre);
verifier('UN DESSIN INCONNU RAMÈNE LE CONSEIL PLUTÔT QUE DE S\'INSTALLER',
    ((json('/reglages', [])['json']['reglages'] ?? [])['boutonsReponse'] ?? 'x') === '');
$sansJeton = json('/teacher/reglages', ['boutonsReponse' => 'encre']);
verifier('SANS JETON DE PROFESSEUR, LE DESSIN NE CHANGE PAS',
    ((json('/reglages', [])['json']['reglages'] ?? [])['boutonsReponse'] ?? 'x') === '',
    'code ' . $sansJeton['code']);



// ─────────────── LE STYLE DES ÉCRANS, GARDÉ AVEC LE COMPTE ───────────────────
//
// Rémy : « l'utilisateur décidera (et il faut que ça se sauvegarde) ».
$style = fn (array $corps, ?string $jeton = null) => json('/teacher/style', $corps, $jeton);
verifier('SANS CHOIX, LE COMPTE NE PORTE AUCUN STYLE',
    ($style([], $jetonNotre)['json']['style'] ?? null) === '');
$style(['style' => 'mac-uni'], $jetonNotre);
verifier('LE STYLE CHOISI SE RELIT DEPUIS UN AUTRE APPAREIL (une demande neuve, le même compte)',
    ($style([], $jetonNotre)['json']['style'] ?? null) === 'mac-uni');
verifier('LE COLLÈGUE GARDE LE SIEN : le choix est à un compte, pas au site',
    ($style([], $jetonAutre)['json']['style'] ?? null) === '');
verifier('LES ÉLÈVES N\'EN SAVENT RIEN : la page publique des réglages n\'en dit pas un mot',
    !str_contains(json_encode(json('/reglages', [])['json']) ?: '', 'mac-uni'));
$style(['style' => ['cabane']], $jetonNotre);
verifier('UN STYLE INCONNU RAMÈNE LE DESSIN D\'ORIGINE PLUTÔT QUE DE S\'INSTALLER',
    ($style([], $jetonNotre)['json']['style'] ?? null) === ''
        && ($style(['style' => 'arc-en-ciel'], $jetonNotre)['json']['style'] ?? null) === '');
$style(['style' => 'cabane'], $jetonNotre);
$refus = $style(['style' => 'papier']);
verifier('SANS JETON DE PROFESSEUR, ON N\'ÉCRIT PAS',
    $refus['code'] === 401 && ($style([], $jetonNotre)['json']['style'] ?? null) === 'cabane',
    'code ' . $refus['code']);
$style(['style' => ''], $jetonNotre);
verifier('« Aujourd\'hui » SE GARDE AUSSI : on revient au dessin d\'origine partout',
    ($style([], $jetonNotre)['json']['style'] ?? null) === '');

// ─── LA CORBEILLE : JETER, RESTAURER, VIDER ────────────────────────────────
//
// Rémy : « supprimer en bloc, mettre dans la corbeille ».
//
// MESURÉ AVANT (tools/parcoursSupprime.mjs) : on supprimait un parcours, on
// rechargeait la page, IL REVENAIT. La route n'acceptait que `save` et `list` ;
// le navigateur effaçait sa copie, le serveur gardait la sienne, et le
// rapatriement du démarrage suivant la redescendait. Le bouton disait
// « définitivement ».
$lesVivants = fn () => array_column(
    json('/teacher/paths', ['action' => 'list'], $jetonNotre)['json']['paths'] ?? [], 'name');
$laCorbeille = fn () => array_column(
    json('/teacher/paths', ['action' => 'list'], $jetonNotre)['json']['corbeille'] ?? [], 'name');

verifier('avant de jeter, le parcours est parmi les vivants',
    in_array('ENVELOPPE À DÉBALLER', $lesVivants(), true));
$jete = json('/teacher/paths',
    ['action' => 'corbeille', 'ids' => ['path_essai_forme']], $jetonNotre);
verifier('JETER LE MET À LA CORBEILLE', ($jete['json']['combien'] ?? 0) === 1);
verifier('il quitte la liste des vivants',
    !in_array('ENVELOPPE À DÉBALLER', $lesVivants(), true));
verifier('ET IL EST DANS LA CORBEILLE, PAS EFFACÉ',
    in_array('ENVELOPPE À DÉBALLER', $laCorbeille(), true));
verifier('le serveur dit lui-même combien de jours il le garde',
    (json('/teacher/paths', ['action' => 'list'], $jetonNotre)['json']['joursCorbeille'] ?? 0) === 30);

// UN COLLÈGUE NE JETTE PAS NOS PARCOURS. C'est la seule chose qui compte
// vraiment dans cette route : sans `AND teacher_id = ?`, un identifiant deviné
// suffirait.
json('/teacher/paths', ['action' => 'restaurer', 'ids' => ['path_essai_forme']], $jetonNotre);
$volé = json('/teacher/paths',
    ['action' => 'corbeille', 'ids' => ['path_essai_forme']], $jetonAutre);
verifier('UN COLLÈGUE NE JETTE PAS NOTRE PARCOURS',
    ($volé['json']['combien'] ?? -1) === 0,
    'lignes touchées : ' . (string) ($volé['json']['combien'] ?? '?'));
verifier('et il est toujours vivant chez nous',
    in_array('ENVELOPPE À DÉBALLER', $lesVivants(), true));

// RESTAURER LE REMET PARMI LES VIVANTS — c'est la moitié qui rend la corbeille
// utile : une suppression dont on ne revient pas n'est pas une corbeille.
json('/teacher/paths', ['action' => 'corbeille', 'ids' => ['path_essai_forme']], $jetonNotre);
$remis = json('/teacher/paths',
    ['action' => 'restaurer', 'ids' => ['path_essai_forme']], $jetonNotre);
verifier('RESTAURER LE REMET PARMI LES VIVANTS',
    ($remis['json']['combien'] ?? 0) === 1
    && in_array('ENVELOPPE À DÉBALLER', $lesVivants(), true)
    && !in_array('ENVELOPPE À DÉBALLER', $laCorbeille(), true));

// EN BLOC, parce que c'est le geste demandé : trente parcours à jeter, c'est
// UNE requête et non trente.
json('/teacher/paths', ['action' => 'save',
    'path' => ['id' => 'path_jeter_1', 'name' => 'JETABLE 1', 'version' => 2, 'steps' => []]],
    $jetonNotre);
json('/teacher/paths', ['action' => 'save',
    'path' => ['id' => 'path_jeter_2', 'name' => 'JETABLE 2', 'version' => 2, 'steps' => []]],
    $jetonNotre);
$bloc = json('/teacher/paths',
    ['action' => 'corbeille', 'ids' => ['path_jeter_1', 'path_jeter_2']], $jetonNotre);
verifier('ON EN JETTE DEUX D\'UN COUP', ($bloc['json']['combien'] ?? 0) === 2);
verifier('une liste vide est refusée plutôt que de ne rien faire en silence',
    json('/teacher/paths', ['action' => 'corbeille', 'ids' => []], $jetonNotre)['code'] === 400);

// VIDER EFFACE POUR DE BON, et seulement ce qui est à la corbeille.
$vide = json('/teacher/paths', ['action' => 'vider'], $jetonNotre);
verifier('VIDER LA CORBEILLE EFFACE POUR DE BON', ($vide['json']['combien'] ?? 0) === 2);
verifier('et la corbeille est vide', count($laCorbeille()) === 0);
verifier('MAIS LES VIVANTS N\'ONT PAS BOUGÉ',
    in_array('ENVELOPPE À DÉBALLER', $lesVivants(), true));

// Une assignation qui ne vise personne n'a jamais servi à rien : elle restait
// en base sans jamais être lue, et l'écran disait pourtant « donné ».
verifier('une assignation sans classe ni élève est refusée',
    json('/teacher/assign', ['pathId' => $notreParcours], $jetonNotre)['code'] === 400);

// ─────────────── DONNER, ET REPRENDRE — les deux moitiés du geste ──────────
//
// Rémy, deux captures côte à côte : « il y a une incohérence ». Le panneau
// « À qui ce parcours est donné » disait « 4C · En cours » ; l'onglet
// « Les séances » de la même 4C disait « Aucune séance donnée à cette classe ».
//
// Les deux disaient vrai : cocher une classe n'écrivait que dans le navigateur
// du professeur, et personne n'appelait cette route. La table restait vide —
// donc `/sync` ne servait rien aux élèves, et le travail n'arrivait chez
// PERSONNE. Ce qui suit tient les deux moitiés du geste.

// UNE CONNEXION NEUVE POUR COMPTER. Voir `closeCursor` plus haut : une lecture
// de vérification qui se ferait fouler par un curseur oublié ailleurs dans ce
// fichier rendrait un compte faux — et un harnais qui se trompe en vert est
// pire que pas de harnais. Une connexion qui naît et meurt ici ne peut porter
// aucun instantané d'avant.
// TOUCHER LA BASE SANS RIEN LAISSER OUVERT.
//
// Deux fois dans ce fichier, une lecture directe a coûté cher : une requête
// dont on n'avait pas lu la dernière ligne gardait sa transaction ouverte, et
// en WAL cela ÉPINGLE l'instantané (le harnais lisait alors une base vide) ou
// BLOQUE l'écriture suivante (« database is locked »). Une connexion qui naît
// et meurt à l'appel ne peut faire ni l'un ni l'autre.
function enBase(): PDO
{
    return new PDO('sqlite:' . config()['db_file'], null, null,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
         PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
         PDO::ATTR_TIMEOUT => 5]);
}

$compterAssign = function (string $pathId, string $classId): int {
    $q = enBase()->prepare('SELECT COUNT(*) FROM assignments WHERE path_id = ? AND class_id = ?');
    $q->execute([$pathId, $classId]);
    return (int) $q->fetchColumn();
};

// DONNER DEUX FOIS NE DONNE PAS DEUX FOIS. La case du panneau se décoche et se
// recoche ; chaque coche insérait une ligne. L'élève recevait le même travail
// en double, et retirer n'en enlevait qu'un — l'autre restait, invisible.
json('/teacher/assign', ['pathId' => $notreParcours, 'classId' => $notreClasse], $jetonNotre);
json('/teacher/assign', ['pathId' => $notreParcours, 'classId' => $notreClasse], $jetonNotre);
verifier('DONNER DEUX FOIS NE CRÉE QU\'UNE SÉANCE',
    $compterAssign($notreParcours, $notreClasse) === 1,
    $compterAssign($notreParcours, $notreClasse) . ' assignation(s)');

// RETIRER, C'EST RETIRER DE CHEZ LES ÉLÈVES. Sans cette route, la séance
// quittait l'écran du professeur et restait en base.
$r = json('/teacher/assign',
    ['action' => 'retirer', 'pathId' => $notreParcours, 'classId' => $notreClasse], $jetonNotre);
verifier('RETIRER ENLÈVE LA SÉANCE POUR DE BON',
    $r['code'] === 200 && $compterAssign($notreParcours, $notreClasse) === 0,
    'retirées : ' . ($r['json']['retirees'] ?? '?'));

verifier('retirer ce qui n\'est plus là ne casse rien',
    json('/teacher/assign',
        ['action' => 'retirer', 'pathId' => $notreParcours, 'classId' => $notreClasse],
        $jetonNotre)['code'] === 200);

// LA MÊME PORTE QUE POUR DONNER. Un collègue qui ne peut pas donner du travail
// à notre classe ne doit pas non plus pouvoir lui en reprendre.
json('/teacher/assign', ['pathId' => $notreParcours, 'classId' => $notreClasse], $jetonNotre);
verifier('LE COLLÈGUE NE REPREND PAS LE TRAVAIL DE NOTRE CLASSE',
    json('/teacher/assign',
        ['action' => 'retirer', 'pathId' => $notreParcours, 'classId' => $notreClasse],
        $jetonAutre)['code'] === 404
    && $compterAssign($notreParcours, $notreClasse) === 1);

verifier('retirer sans dire quelle classe est refusé',
    json('/teacher/assign', ['action' => 'retirer', 'pathId' => $notreParcours],
        $jetonNotre)['code'] === 400);

titre('12 nonies. L\'espace professeur, depuis l\'application');

// TOUT CE QUI SE FAISAIT DANS `api/admin/` SE FAIT MAINTENANT AUSSI D'ICI.
//
// Rémy : « en fait j'aimerai ne pas passer par admin et dans atout math sans
// passer par la zone admin ». Il ne le pouvait pas : les pages
// d'administration s'ouvrent avec un cookie de session PHP, que le jeton de
// l'application n'obtient pas — et surtout, TOUS les gestes qui écrivent
// n'existaient que là-bas. L'API savait créer une classe, et rien d'autre.
//
// CE QUI COMPTE ICI N'EST PAS QUE LES ROUTES RÉPONDENT : c'est qu'elles
// répondent LA MÊME CHOSE que les pages. Elles appellent les mêmes fonctions —
// `lib/eleves.php` — et ces vérifications-là sont ce qui empêchera qu'un jour
// l'une des deux se mette à faire autrement.

// ON PREND LA CLASSE QUE LE SERVEUR DIT AVOIR CRÉÉE, et non la première de la
// liste : le tri se fait sur une date à la seconde, et deux classes créées dans
// la même seconde se départagent au hasard. Mesuré ici même — l'essai collait
// ses trente élèves dans la classe d'une section précédente.
$cl = json('/teacher/classes', ['action' => 'create', 'name' => 'Classe de l\'app'],
    $jetonNotre)['json']['creee'] ?? [];
$idApp = $cl['id'] ?? '';
verifier('l\'application crée une classe et reçoit son code', $idApp !== '' && !empty($cl['join_code']));

// --- La liste : coller, prévoir, écrire ---
$r = json('/teacher/roster', ['classId' => $idApp, 'action' => 'list'], $jetonNotre);
verifier('la liste part vide, avec un code proposé d\'avance',
    $r['code'] === 200 && $r['json']['eleves'] === [] && !empty($r['json']['codePropose']));

$colle = "DUPONT;Emma\nNGUYÊN;Maëlle\nBernard Tom;tom.b;7777\n";
$ap = json('/teacher/roster',
    ['classId' => $idApp, 'action' => 'apercu', 'texte' => $colle], $jetonNotre)['json']['apercu'] ?? [];
verifier('l\'aperçu lit les trois lignes et fabrique les identifiants',
    count($ap['lignes'] ?? []) === 3
    && ($ap['lignes'][0]['login'] ?? '') !== '' && ($ap['lignes'][0]['sort'] ?? '') === 'nouveau');
verifier('L\'APERÇU N\'ÉCRIT RIEN',
    json('/teacher/roster', ['classId' => $idApp, 'action' => 'list'], $jetonNotre)['json']['eleves'] === []);

$r = json('/teacher/roster',
    ['classId' => $idApp, 'action' => 'importer', 'liste' => $ap['texte']], $jetonNotre);
$listeApp = $r['json']['eleves'] ?? [];
verifier('l\'import écrit les trois élèves, chacun avec son billet',
    count($listeApp) === 3
    && !array_filter($listeApp, fn ($e) => $e['login'] === '' || $e['code'] === ''),
    $r['json']['dit'] ?? '');
verifier('le code écrit dans la liste est respecté',
    (bool) array_filter($listeApp, fn ($e) => $e['login'] === 'tom.b' && $e['code'] === '7777'));

// Recoller la même liste : c'est le geste qu'un professeur fait sans y penser,
// et il ne doit rien casser — ni doubler les élèves, ni refaire leurs codes.
$ap2 = json('/teacher/roster',
    ['classId' => $idApp, 'action' => 'apercu', 'texte' => $colle], $jetonNotre)['json']['apercu'];
verifier('recoller la même liste annonce « déjà là » pour les trois',
    count(array_filter($ap2['lignes'], fn ($l) => $l['sort'] === 'connu')) === 3);

$avant = $listeApp[0]['code'];
$r = json('/teacher/roster',
    ['classId' => $idApp, 'action' => 'code', 'studentId' => $listeApp[0]['id']], $jetonNotre);
verifier('un nouveau code pour un seul élève',
    (($r['json']['eleves'][0]['code'] ?? '') !== $avant));

$r = json('/teacher/roster',
    ['classId' => $idApp, 'action' => 'codes', 'codeCommun' => 'RENTREE'], $jetonNotre);
verifier('le même code pour toute la classe — « un mdp générique pour tous mes élèves »',
    count(array_unique(array_column($r['json']['eleves'], 'code'))) === 1
    && $r['json']['eleves'][0]['code'] === 'RENTREE');
verifier('un code commun impossible est refusé',
    json('/teacher/roster',
        ['classId' => $idApp, 'action' => 'codes', 'codeCommun' => 'a b'], $jetonNotre)['code'] === 400);

verifier('retirer un élève le retire vraiment',
    count(json('/teacher/roster',
        ['classId' => $idApp, 'action' => 'retirer', 'studentId' => $listeApp[2]['id']],
        $jetonNotre)['json']['eleves']) === 2);

// ────────── LA SÉANCE ARRIVE-T-ELLE CHEZ L'ÉLÈVE ? — la seule question ────────
//
// C'est le bout du fil que Rémy a tiré : « il y a une incohérence ». Tout le
// reste — la case cochée, la pastille « En cours », la liste des séances —
// n'est que de l'affichage. Ce qui compte est qu'un élève, sur SA machine,
// reçoive le travail. On le vérifie donc par la porte qu'il emprunte vraiment.

$leParcours = json('/teacher/paths', ['action' => 'save',
    'path' => ['name' => 'Le devoir du mardi', 'version' => 2,
               'steps' => [['stepId' => 'a', 'exerciseId' => 'calc-add', 'nbItems' => 4]]]],
    $jetonNotre)['json']['pathId'] ?? '';
json('/teacher/class', ['classId' => $idApp, 'action' => 'lock', 'locked' => false], $jetonNotre);
$billet = $listeApp[1];
$jetonEleve = json('/login',
    ['login' => $billet['login'], 'code' => 'RENTREE'])['json']['token'] ?? '';
verifier('l\'élève entre avec son billet', $jetonEleve !== '');

$vu = fn () => array_column(
    json('/sync', ['deviceId' => 'sien', 'cursor' => 0, 'events' => []],
        $jetonEleve)['json']['assignments'] ?? [], 'name');

verifier('avant d\'avoir donné, l\'élève ne reçoit pas ce devoir',
    !in_array('Le devoir du mardi', $vu(), true));

json('/teacher/assign', ['pathId' => $leParcours, 'classId' => $idApp], $jetonNotre);
verifier('DONNER LE PARCOURS LE FAIT ARRIVER CHEZ L\'ÉLÈVE',
    in_array('Le devoir du mardi', $vu(), true), implode(' · ', $vu()));

json('/teacher/assign',
    ['action' => 'retirer', 'pathId' => $leParcours, 'classId' => $idApp], $jetonNotre);
verifier('LE RETIRER LE FAIT DISPARAÎTRE DE CHEZ LUI',
    !in_array('Le devoir du mardi', $vu(), true), implode(' · ', $vu()));

// ────────── LA SÉANCE EN COURS S'ÉTEINT TOUTE SEULE ────────────────────────
//
// Rémy : « si je ne clos pas une séance, à la maison l'élève aura toujours la
// séance en cours non ? » — oui, et sans fin. La séance imposée était une
// propriété de la classe qui ne périmait jamais : posée un mardi matin et
// oubliée, elle s'ouvrait encore toute seule le samedi.

// LA RÈGLE D'ABORD, SANS BASE NI RÉSEAU. « Jusqu'à trois heures du matin » se
// vérifie sur des instants choisis, et non sur l'heure qu'il est pendant
// l'essai — sans quoi il passerait ou tomberait selon le moment de la journée.
$fuseau = fuseauDeLEcole();
$a = fn (string $quand) => (new DateTimeImmutable($quand, $fuseau))->getTimestamp();
$ditH = fn (int $t) => (new DateTimeImmutable('@' . $t))->setTimezone($fuseau)->format('Y-m-d H:i');

verifier('POSÉE EN JOURNÉE, ELLE VAUT JUSQU\'AU LENDEMAIN 3 H',
    $ditH(finDeLaJourneeScolaire($a('2026-09-15 10:30'))) === '2026-09-16 03:00',
    $ditH(finDeLaJourneeScolaire($a('2026-09-15 10:30'))));

verifier('l\'élève qui finit à 23 h 50 n\'est pas coupé à minuit',
    finDeLaJourneeScolaire($a('2026-09-15 10:30')) > $a('2026-09-16 00:00'));

verifier('préparée à 1 h du matin, elle vaut pour LA journée qui commence',
    $ditH(finDeLaJourneeScolaire($a('2026-09-16 01:00'))) === '2026-09-16 03:00',
    $ditH(finDeLaJourneeScolaire($a('2026-09-16 01:00'))));

// PUIS LA RÈGLE APPLIQUÉE, PAR LA PORTE QUE L'ÉLÈVE EMPRUNTE VRAIMENT.
json('/teacher/assign', ['pathId' => $leParcours, 'classId' => $idApp], $jetonNotre);
$rImp = json('/teacher/class',
    ['classId' => $idApp, 'action' => 'imposer', 'pathId' => $leParcours], $jetonNotre);
verifier('IMPOSER POSE UNE ÉCHÉANCE, ET LE DIT',
    ($rImp['json']['jusqua'] ?? 0) > time()
    && str_contains($rImp['json']['dit'] ?? '', 'demain matin'),
    $rImp['json']['dit'] ?? '?');

$laSienne = fn () => json('/sync', ['deviceId' => 'sien', 'cursor' => 0, 'events' => []],
    $jetonEleve)['json']['session']['impose']['name'] ?? '';
verifier('la séance imposée s\'ouvre bien toute seule chez lui',
    $laSienne() === 'Le devoir du mardi', $laSienne() ?: '(rien)');

// On avance l'horloge en reculant l'échéance : c'est le lendemain.
enBase()->prepare('UPDATE classes SET impose_jusqu_a = ? WHERE id = ?')
    ->execute([time() - 60, $idApp]);
verifier('PASSÉE L\'ÉCHÉANCE, ELLE NE S\'OUVRE PLUS CHEZ LUI',
    $laSienne() === '', $laSienne() ?: '(rien)');

// ET LA BASE NE GARDE PAS UNE VALEUR PÉRIMÉE : sans cela, l'écran du
// professeur afficherait encore « en cours » pour une séance que ses élèves ne
// reçoivent plus depuis ce matin.
$qImp = enBase()->prepare('SELECT impose_path_id FROM classes WHERE id = ?');
$qImp->execute([$idApp]);
verifier('ET LA BASE EST NETTOYÉE, elle ne ment plus au professeur',
    ($qImp->fetchColumn() ?: null) === null);
// ON INTERROGE `/teacher/roster`, ET ON EXIGE QUE LA RÉPONSE ARRIVE.
//
// Cette vérification visait `/teacher/class`, qui ne connaît pas d'action
// `list` et répond 400 : `['classe']['impose_path_id'] ?? null` valait donc
// `null` quoi qu'il arrive, et elle était verte sans rien garder. Trouvée en
// écrivant la même ligne pour le plein écran, qui attendait `true` et ne l'a
// jamais reçu — c'est l'attente d'une valeur NON NULLE qui a révélé les deux.
// ET `??` NE SAIT PAS DISTINGUER « ABSENTE » DE « NULLE » — c'est le piège qui
// rendait cette vérification creuse, et mon premier détecteur y est tombé à son
// tour : `$x['clef'] ?? 'absent'` rend « absent » AUSSI quand la clef existe et
// vaut null. On demande donc la présence à `array_key_exists`, qui, elle, fait
// la différence.
$vuApres = json('/teacher/roster', ['classId' => $idApp, 'action' => 'list'], $jetonNotre);
$classeApres = $vuApres['json']['classe'] ?? [];
verifier('l\'écran du professeur le dit comme l\'élève le vit',
    $vuApres['code'] === 200
    && array_key_exists('impose_path_id', $classeApres)
    && $classeApres['impose_path_id'] === null,
    'code ' . $vuApres['code'] . ' · la clef est '
        . (array_key_exists('impose_path_id', $classeApres) ? 'là' : 'ABSENTE')
        . ' et vaut ' . var_export($classeApres['impose_path_id'] ?? null, true));

// UNE SÉANCE SANS ÉCHÉANCE N'EST PAS PÉRIMÉE D'UN COUP. C'est le cas des
// séances posées avant que cette règle existe : les éteindre toutes à la mise
// à jour retirerait à une classe le travail qu'elle est en train de faire.
json('/teacher/class', ['classId' => $idApp, 'action' => 'imposer', 'pathId' => $leParcours],
    $jetonNotre);
enBase()->prepare('UPDATE classes SET impose_jusqu_a = NULL WHERE id = ?')->execute([$idApp]);
verifier('UNE SÉANCE D\'AVANT LA RÈGLE N\'EST PAS ÉTEINTE PAR LA MISE À JOUR',
    $laSienne() === 'Le devoir du mardi', $laSienne() ?: '(rien)');
json('/teacher/class', ['classId' => $idApp, 'action' => 'imposer', 'pathId' => ''], $jetonNotre);

// ────────── FERMÉ EN DEHORS D'UNE SÉANCE IMPOSÉE ──────────────────────────
//
// RÉMY : « j'aimerai aussi le fait de bloquer les élèves chez eux. C'est à dire
// que juste la séance imposée fonctionne mais par contre si il se connecte, on
// leur dit que pour l'instant ce n'est disponible qu'au collège (je peux mettre
// le message de mon choix) », puis : « Je peux choisir qu'il ne puisse avoir
// accès à rien à la maison pour la simple raison que pour le moment je veux
// suivre ce qu'ils font et voir le debug ».
//
// C'EST LE SERVEUR QUI TRANCHE, et c'est ce qu'on garde ici : il connaît le
// réglage de la classe ET la séance imposée — y compris son échéance, que le
// navigateur ne sait pas lire. L'écran de l'élève ne fait qu'obéir à
// `horsSeance`, et le voile se mesure au navigateur
// (`node tools/fermeHorsSeance.mjs`).
$saSeance = fn () => json('/session', [], $jetonEleve)['json']['session'];

$rFerme = json('/teacher/class', ['classId' => $idApp, 'action' => 'maison',
                                  'ferme' => true, 'mot' => 'On se voit au collège.'], $jetonNotre);
verifier('LA CLASSE SE FERME HORS SÉANCE, ET LE SERVEUR LE DIT',
    ($rFerme['json']['ferme'] ?? null) === true
    && str_contains($rFerme['json']['dit'] ?? '', 'séance'), $rFerme['brut']);

$s = $saSeance();
verifier('SANS SÉANCE IMPOSÉE, C\'EST FERMÉ POUR L\'ÉLÈVE',
    ($s['horsSeance'] ?? null) === true, json_encode($s['horsSeance'] ?? null));
verifier('et il lit LE MOT DU PROFESSEUR, pas le nôtre',
    ($s['horsSeanceMot'] ?? '') === 'On se voit au collège.', $s['horsSeanceMot'] ?? '(rien)');

// LA SÉANCE IMPOSÉE OUVRE LA PORTE, et c'est tout le sens du réglage : « juste
// la séance imposée fonctionne ».
json('/teacher/class', ['classId' => $idApp, 'action' => 'imposer', 'pathId' => $leParcours],
    $jetonNotre);
$s = $saSeance();
verifier('LA SÉANCE IMPOSÉE ROUVRE LA PORTE', ($s['horsSeance'] ?? null) === false,
    json_encode($s['horsSeance'] ?? null));

// ET QUAND LA SÉANCE EXPIRE, LA PORTE SE REFERME TOUTE SEULE. C'est la raison
// pour laquelle le serveur tranche : l'échéance du lendemain matin est à lui,
// et un navigateur qui recalculerait « une séance est imposée » rouvrirait la
// maison toute la nuit.
enBase()->prepare('UPDATE classes SET impose_jusqu_a = ? WHERE id = ?')
    ->execute([time() - 60, $idApp]);
$s = $saSeance();
verifier('UNE SÉANCE PÉRIMÉE NE TIENT PLUS LA PORTE OUVERTE',
    ($s['horsSeance'] ?? null) === true, json_encode($s['horsSeance'] ?? null));

// ON ROUVRE, ET LE MOT PAR DÉFAUT EXISTE POUR CELUI QUI COCHE SANS ÉCRIRE :
// une porte fermée sans un mot est un écran muet.
json('/teacher/class', ['classId' => $idApp, 'action' => 'maison',
                        'ferme' => true, 'mot' => ''], $jetonNotre);
$s = $saSeance();
verifier('COCHER SANS ÉCRIRE LAISSE QUAND MÊME UNE PHRASE',
    mb_strlen((string) ($s['horsSeanceMot'] ?? '')) > 20, $s['horsSeanceMot'] ?? '(rien)');

// ── LA PORTE ENTROUVERTE : CE QU'ON LAISSE PASSER MALGRÉ TOUT ──────────────
//
// RÉMY : « si il est bloqué chez lui car j'empêche l'accès, je peux laisser
// libre qqs exercices que j'aurais défini mais ATTENTION C'EST LA SEULE CHOSE
// QU'IL PEUT FAIRE », puis : « si j'empêche l'accès pour une classe, je peux
// autoriser des exercices spécifiquement pour cette classe ».
$rLibre = json('/teacher/class', ['classId' => $idApp, 'action' => 'maison',
                                  'ferme' => true, 'mot' => 'On se voit au collège.',
                                  'exos' => ['calc-add', 'num-frac']], $jetonNotre);
verifier('ON LAISSE DES EXERCICES LIBRES MALGRÉ LA PORTE FERMÉE',
    ($rLibre['json']['exos'] ?? []) === ['calc-add', 'num-frac'],
    json_encode($rLibre['json']['exos'] ?? null));
$s = $saSeance();
verifier('ET L\'ÉLÈVE LES REÇOIT',
    ($s['horsSeanceExos'] ?? []) === ['calc-add', 'num-frac'],
    json_encode($s['horsSeanceExos'] ?? null));

// RÉENREGISTRER LE MESSAGE NE DOIT PAS EFFACER LA LISTE. L'écran du direct
// envoie la case et le mot sans connaître les exercices : si l'absence valait
// « plus aucun », changer une virgule au message les perdrait tous.
$rMot = json('/teacher/class', ['classId' => $idApp, 'action' => 'maison',
                                'ferme' => true, 'mot' => 'Autre mot.'], $jetonNotre);
verifier('RÉENREGISTRER LE MESSAGE NE TOUCHE PAS À LA LISTE',
    ($rMot['json']['exos'] ?? []) === ['calc-add', 'num-frac'],
    json_encode($rMot['json']['exos'] ?? null));

// MAIS UNE LISTE VIDE EXPLICITE REFERME POUR DE BON : c'est le geste « je
// retire le dernier », et il doit valoir.
$rVide = json('/teacher/class', ['classId' => $idApp, 'action' => 'maison',
                                 'ferme' => true, 'mot' => 'Autre mot.',
                                 'exos' => []], $jetonNotre);
verifier('UNE LISTE VIDE EXPLICITE REFERME LA PORTE EN ENTIER',
    ($rVide['json']['exos'] ?? null) === [], json_encode($rVide['json']['exos'] ?? null));

// ET PORTE OUVERTE, LA LISTE NE VEUT RIEN DIRE : on ne l'envoie pas, sans quoi
// le navigateur en déduirait une restriction qui n'existe pas.
json('/teacher/class', ['classId' => $idApp, 'action' => 'maison',
                        'ferme' => true, 'exos' => ['calc-add']], $jetonNotre);
json('/teacher/class', ['classId' => $idApp, 'action' => 'imposer', 'pathId' => $leParcours],
    $jetonNotre);
enBase()->prepare('UPDATE classes SET impose_jusqu_a = NULL WHERE id = ?')->execute([$idApp]);
$s = $saSeance();
verifier('PORTE OUVERTE, AUCUNE LISTE N\'EST ENVOYÉE',
    ($s['horsSeance'] ?? null) === false && ($s['horsSeanceExos'] ?? null) === [],
    json_encode([$s['horsSeance'] ?? null, $s['horsSeanceExos'] ?? null]));
json('/teacher/class', ['classId' => $idApp, 'action' => 'imposer', 'pathId' => ''], $jetonNotre);

json('/teacher/class', ['classId' => $idApp, 'action' => 'maison', 'ferme' => false], $jetonNotre);
$s = $saSeance();
verifier('et décocher rouvre pour de bon', ($s['horsSeance'] ?? null) === false);

// ── LE JOURNAL DES CONNEXIONS ──────────────────────────────────────────────
//
// RÉMY : « J'aimerai aussi que tu enregistres les connexions que je puisse
// suivre ce qu'ils font ».
//
// CE QUI L'INTÉRESSE N'EST PAS L'HEURE, C'EST LE CONTEXTE : savoir que Tom
// s'est connecté à 21 h 40 ne vaut que si l'on sait qu'il n'y avait pas cours.
// On éprouve donc les trois cas, et surtout qu'ils ne se confondent pas.
$billetApp = json('/teacher/roster', ['classId' => $idApp, 'action' => 'list'], $jetonNotre);
$unEleve = ($billetApp['json']['eleves'] ?? [])[0] ?? null;
$entrer = function () use ($unEleve) {
    if (!$unEleve) return null;
    return json('/login', ['login' => $unEleve['login'], 'code' => $unEleve['code']]);
};
$journal = fn () => json('/teacher/connexions', ['classId' => $idApp], $jetonNotre)
    ['json']['connexions'] ?? [];

// ON RETIENT LES LIGNES D'AVANT PAR LEUR IDENTIFIANT, et non par leur nombre :
// `le` est à la seconde, et trois identifications dans la même seconde ne se
// départagent pas. C'est sans importance pour Rémy — il lit des heures et des
// minutes — mais une épreuve qui compterait sur cet ordre serait verte ou rouge
// au hasard.
$avantIds = array_flip(array_column($journal(), 'id'));
// 1. PORTE OUVERTE, PAS DE SÉANCE : « hors séance », le cas ordinaire.
$entrer();
// 2. PORTE FERMÉE : « à la maison » — la ligne qu'il cherche.
json('/teacher/class', ['classId' => $idApp, 'action' => 'maison', 'ferme' => true], $jetonNotre);
$entrer();
// 3. SÉANCE IMPOSÉE : « en classe ».
json('/teacher/class', ['classId' => $idApp, 'action' => 'imposer', 'pathId' => $leParcours],
    $jetonNotre);
enBase()->prepare('UPDATE classes SET impose_jusqu_a = NULL WHERE id = ?')->execute([$idApp]);
$entrer();

$cnx = $journal();
$neuves = array_values(array_filter($cnx, fn($l) => !isset($avantIds[$l['id']])));
verifier('CHAQUE IDENTIFICATION LAISSE UNE LIGNE', count($neuves) === 3,
    count($neuves) . ' ligne(s) neuve(s) pour 3 attendues');
$contextes = array_column($neuves, 'contexte');
sort($contextes);
verifier('ET ELLE DIT D\'OÙ IL VENAIT — en classe, à la maison, hors séance',
    $contextes === ['libre', 'maison', 'seance'], implode(', ', $contextes));
verifier('le prénom est déchiffré, comme partout ailleurs',
    ($neuves[0]['prenom'] ?? '') !== ''
    && !str_contains((string) ($neuves[0]['prenom'] ?? ''), '{'),
    (string) ($neuves[0]['prenom'] ?? '(rien)'));

// ET LE JOURNAL D'UNE AUTRE CLASSE N'EXISTE PAS POUR CE PROFESSEUR-CI.
verifier('un professeur ne lit pas les connexions d\'une autre classe',
    json('/teacher/connexions', ['classId' => $notreClasse], $jetonAutre)['code'] === 404);

json('/teacher/class', ['classId' => $idApp, 'action' => 'imposer', 'pathId' => ''], $jetonNotre);
json('/teacher/class', ['classId' => $idApp, 'action' => 'maison', 'ferme' => false], $jetonNotre);
json('/teacher/class', ['classId' => $idApp, 'action' => 'imposer', 'pathId' => ''], $jetonNotre);

// ────────── LE PLEIN ÉCRAN DE LA SÉANCE IMPOSÉE ───────────────────────────
//
// RÉMY : « est ce que lorsque j'impose une séance, et que l'élève découvre la
// carte du monde je peux forcer le plein écran ? », puis « oui si la séance est
// imposée et laisse le bouton », puis « après peut être vaut il mieux le mettre
// en paramètre ».
//
// ON NE PEUT PAS LE FORCER — un navigateur n'accorde le plein écran qu'à la
// suite d'un geste de l'élève, et c'est une règle du web. Ce qui part au
// PREMIER APPUI, lui, s'accroche à ce geste : mesuré au navigateur par
// `node tools/ecranDeSeance.mjs`, qui obtient un vrai
// `document.fullscreenElement`.
//
// CE QUI SE GARDE ICI EST LE CHEMIN DU RÉGLAGE, et il traverse trois couches :
// la case du professeur, la colonne en base, et ce que l'élève reçoit. Un
// drapeau qui s'arrête en route ne casse rien et ne fait rien — le professeur
// coche, et l'écran de ses élèves ne bouge pas.
$avecEcran = json('/teacher/class',
    ['classId' => $idApp, 'action' => 'imposer', 'pathId' => $leParcours,
     'pleinEcran' => true], $jetonNotre);
verifier('IMPOSER AVEC LE PLEIN ÉCRAN LE DIT EN RETOUR',
    ($avecEcran['json']['pleinEcran'] ?? null) === true
    && str_contains($avecEcran['json']['dit'] ?? '', 'plein écran'),
    $avecEcran['json']['dit'] ?? '?');

$sonEcran = fn () => json('/sync', ['deviceId' => 'sien', 'cursor' => 0, 'events' => []],
    $jetonEleve)['json']['session']['impose']['pleinEcran'] ?? null;
verifier('ET L\'ÉLÈVE LE REÇOIT AVEC SA SÉANCE', $sonEcran() === true,
    var_export($sonEcran(), true));
// LA ROUTE EST `/teacher/roster`, ET NON `/teacher/class`.
//
// C'est `roster` qui rend le bloc `classe` avec l'état du moment ; `class` ne
// connaît pas d'action `list` et répond 400. Ma première écriture visait
// `class`, obtenait une erreur, lisait `['classe']['...'] ?? null` — donc
// `null` — et aurait pu passer sans rien garder. Elle est tombée par chance :
// `null !== true`.
//
// ET LA VÉRIFICATION VOISINE, VERTE DEPUIS TOUJOURS, FAISAIT EXACTEMENT CELA
// (voir « l'écran du professeur le dit comme l'élève le vit », corrigée avec
// celle-ci) : elle attendait `null` et le recevait d'une erreur 400. Elle ne
// gardait rien. On exige donc aussi que la réponse ARRIVE.
$repProf = json('/teacher/roster', ['classId' => $idApp, 'action' => 'list'], $jetonNotre);
$vuProf = $repProf['json']['classe'] ?? [];
verifier('l\'écran du professeur montre la case cochée',
    $repProf['code'] === 200 && ($vuProf['impose_ecran_seance'] ?? null) === true,
    'code ' . $repProf['code'] . ' · reçu : '
        . var_export($vuProf['impose_ecran_seance'] ?? null, true));

// LA CASE SE DÉCOCHE SANS LEVER L'IMPOSITION — c'est tout l'intérêt d'un
// réglage : il doit pouvoir revenir en arrière tout seul.
json('/teacher/class',
    ['classId' => $idApp, 'action' => 'imposer', 'pathId' => $leParcours,
     'pleinEcran' => false], $jetonNotre);
verifier('DÉCOCHÉE, LA SÉANCE RESTE IMPOSÉE ET L\'ÉCRAN NE BOUGE PLUS',
    $laSienne() === 'Le devoir du mardi' && $sonEcran() === false,
    $laSienne() . ' / ' . var_export($sonEcran(), true));

// ── ET IL NE S'ÉTEINT PLUS AVEC LA SÉANCE. LA RÈGLE A CHANGÉ, EXPRÈS. ──────
//
// Cette vérification gardait l'inverse, et sa raison était juste à l'époque :
// « un drapeau qui lui survivrait reviendrait tout seul la semaine suivante
// sur une séance qui ne l'a pas demandé ».
//
// RÉMY, 17 NOVEMBRE : « une popup (en option chèck de base) ». « De base » veut
// dire COCHÉE — c'est-à-dire que revenir tout seul la semaine suivante est
// désormais ce qu'on VEUT. Et une case cochée par défaut, qu'on décoche, et qui
// se recoche toute seule au retrait de la séance, n'est pas un réglage : c'est
// un piège. On garde donc le choix du professeur, dans les deux sens.
//
// LE DRAPEAU NE FAIT RIEN SANS SÉANCE IMPOSÉE — il n'y a pas d'écran de séance
// à éteindre, seulement un choix à se rappeler. C'est pourquoi le garder ne
// change rien à ce que vivent les élèves entre deux heures.
json('/teacher/class',
    ['classId' => $idApp, 'action' => 'imposer', 'pathId' => $leParcours,
     'pleinEcran' => false], $jetonNotre);
json('/teacher/class', ['classId' => $idApp, 'action' => 'imposer', 'pathId' => ''], $jetonNotre);
$qEcr = enBase()->prepare('SELECT impose_ecran_seance FROM classes WHERE id = ?');
$qEcr->execute([$idApp]);
// UNE SEULE LECTURE : `fetchColumn()` AVANCE LE CURSEUR. L'appeler une
// deuxième fois pour le message rendrait `false`, et le message dirait le
// contraire de ce que la vérification a mesuré.
$luApresDecoche = (int) $qEcr->fetchColumn();
verifier('DÉCOCHÉ, L\'ÉCRAN DE SÉANCE LE RESTE APRÈS LE RETRAIT DE LA SÉANCE',
    $luApresDecoche === 0, 'colonne : ' . $luApresDecoche);

// ET COCHÉ, IL LE RESTE AUSSI : le réglage se souvient dans les deux sens, ce
// qui est la définition même d'un réglage.
json('/teacher/class',
    ['classId' => $idApp, 'action' => 'imposer', 'pathId' => $leParcours,
     'pleinEcran' => true], $jetonNotre);
json('/teacher/class', ['classId' => $idApp, 'action' => 'imposer', 'pathId' => ''], $jetonNotre);
$qEcr2 = enBase()->prepare('SELECT impose_ecran_seance FROM classes WHERE id = ?');
$qEcr2->execute([$idApp]);
verifier('COCHÉ, IL LE RESTE AUSSI — un réglage se souvient dans les deux sens',
    (int) $qEcr2->fetchColumn() === 1);

// ── QUAND LE PROFIL REVIENT TOUT SEUL : UNE HEURE, PUIS « UN BOUT » ────────
//
// Rémy, remarque 116 : « Je vois bien qu'il faut le mettre en option. Quand une
// séance est lancée et que l'élève la commence, on peut se dire que ça va durer
// une heure et du coup après, on fait le 1 ». Le même chemin en trois couches
// que la case juste au-dessus : le choix du professeur, la colonne, ce que
// l'élève reçoit — et l'heure se compte ensuite sur son ardoise.
$saRegle = fn () => json('/sync', ['deviceId' => 'sien', 'cursor' => 0, 'events' => []],
    $jetonEleve)['json']['session']['impose'] ?? [];
json('/teacher/class',
    ['classId' => $idApp, 'action' => 'imposer', 'pathId' => $leParcours,
     'pleinEcran' => true], $jetonNotre);
$recu = $saRegle();
verifier('PAR DÉFAUT, LE PROFIL ATTEND UNE HEURE — c\'est la règle que Rémy propose',
    ($recu['profilUneHeure'] ?? null) === true, var_export($recu['profilUneHeure'] ?? null, true));
// L'ARDOISE RANGE L'INSTANT OÙ L'ÉLÈVE COMMENCE SOUS CETTE IMPOSITION-CI : sans
// la fin de l'imposition, la même séance remise en cours jeudi continuerait
// l'heure commencée mardi.
verifier('ET L\'ÉLÈVE SAIT JUSQU\'À QUAND LA SÉANCE S\'IMPOSE',
    ($recu['jusqua'] ?? 0) > time(), var_export($recu['jusqua'] ?? null, true));
$repRegle = json('/teacher/class',
    ['classId' => $idApp, 'action' => 'profilHeure', 'uneHeure' => false], $jetonNotre);
verifier('« DÈS UNE ÉTAPE » SE CHOISIT, ET L\'ÉLÈVE LE REÇOIT',
    $repRegle['code'] === 200 && ($saRegle()['profilUneHeure'] ?? null) === false,
    'code ' . $repRegle['code'] . ' · ' . ($repRegle['json']['dit'] ?? ''));
$vuRegle = json('/teacher/roster', ['classId' => $idApp, 'action' => 'list'], $jetonNotre);
verifier('le menu du professeur montre ce qui est posé',
    $vuRegle['code'] === 200 && ($vuRegle['json']['classe']['impose_profil_une_heure'] ?? null) === false,
    var_export($vuRegle['json']['classe']['impose_profil_une_heure'] ?? null, true));
// UN RÉGLAGE DE CLASSE NE S'EFFACE PAS AVEC LA SÉANCE — l'inverse des
// autorisations, qui ne valent que pour l'heure.
json('/teacher/class', ['classId' => $idApp, 'action' => 'imposer', 'pathId' => ''], $jetonNotre);
json('/teacher/class',
    ['classId' => $idApp, 'action' => 'imposer', 'pathId' => $leParcours,
     'pleinEcran' => true], $jetonNotre);
verifier('LE CHOIX SURVIT AU RETRAIT DE LA SÉANCE',
    ($saRegle()['profilUneHeure'] ?? null) === false);
json('/teacher/class', ['classId' => $idApp, 'action' => 'profilHeure', 'uneHeure' => true], $jetonNotre);
verifier('et il revient à « une heure » dans l\'autre sens',
    ($saRegle()['profilUneHeure'] ?? null) === true);
json('/teacher/class', ['classId' => $idApp, 'action' => 'imposer', 'pathId' => ''], $jetonNotre);

// ── ET IL EST COCHÉ DE BASE SUR UNE CLASSE NEUVE ───────────────────────────
//
// Rémy : « en option chèck de base ». Une colonne à zéro par défaut ne sait pas
// l'être — c'est pour cela que `impose_plein_ecran` est devenue
// `impose_ecran_seance INTEGER NOT NULL DEFAULT 1`. Sans cette vérification, le
// jour où quelqu'un remet un `$bool` par commodité, la case redeviendrait vide
// et personne ne le verrait avant la rentrée.
json('/teacher/classes', ['action' => 'create', 'name' => 'Classe toute neuve'], $jetonNotre);
$qId = enBase()->prepare('SELECT id FROM classes WHERE name = ?');
$qId->execute(['Classe toute neuve']);
$idNeuve = (string) $qId->fetchColumn();
$qNeuve = enBase()->prepare('SELECT impose_ecran_seance FROM classes WHERE id = ?');
$qNeuve->execute([$idNeuve]);
verifier('UNE CLASSE NEUVE A L\'ÉCRAN DE SÉANCE DÉJÀ COCHÉ',
    $idNeuve !== '' && (int) $qNeuve->fetchColumn() === 1,
    'classe ' . var_export($idNeuve, true));

// ────────── DONNER À UN ÉLÈVE, ET À LUI SEUL ───────────────────────────────
//
// Rémy : « quand on donne la séance on le donne à la classe ; il faudrait
// pouvoir, en cliquant sur la classe, ne le donner qu'à certains élèves. En
// fait pour l'instant on ne peut donner une séance qu'à une classe, ni à un
// groupe ni à un élève spécifique. »
//
// Le serveur savait viser un élève depuis le début (`assignments.student_id`,
// et `/sync` sert déjà « ma classe OU moi ») ; ce qui manquait tenait aux
// bords : reprendre à un seul, et le voir dans la liste de la classe.

$leSien = json('/teacher/paths', ['action' => 'save',
    'path' => ['name' => 'Le rattrapage de Léa', 'version' => 2,
               'steps' => [['stepId' => 'a', 'exerciseId' => 'calc-add', 'nbItems' => 3]]]],
    $jetonNotre)['json']['pathId'] ?? '';

// $billet est l'élève connecté plus haut ; on donne au SEUL autre.
$unAutre = null;
foreach ($listeApp as $x) { if ($x['id'] !== $billet['id']) { $unAutre = $x; break; } }

json('/teacher/assign', ['pathId' => $leSien, 'studentId' => $billet['id']], $jetonNotre);
verifier('DONNER À UN ÉLÈVE LE FAIT ARRIVER CHEZ LUI',
    in_array('Le rattrapage de Léa', $vu(), true), implode(' · ', $vu()));

// ET PAS CHEZ SON VOISIN. C'est le seul point qui distingue « donner à un
// élève » de « donner à la classe » — et celui qu'on ne voit pas en essayant.
$jetonVoisin = json('/login',
    ['login' => $unAutre['login'], 'code' => 'RENTREE'])['json']['token'] ?? '';
$vuVoisin = fn () => array_column(
    json('/sync', ['deviceId' => 'voisin', 'cursor' => 0, 'events' => []],
        $jetonVoisin)['json']['assignments'] ?? [], 'name');
verifier('ET SON VOISIN NE LE REÇOIT PAS',
    $jetonVoisin !== '' && !in_array('Le rattrapage de Léa', $vuVoisin(), true),
    implode(' · ', $vuVoisin()) ?: '(rien)');

// ────────── LE DÉFI CHRONOMÉTRÉ DE LA CLASSE ───────────────────────────────
//
// RÉMY : « je peux lancer un challenge chronométré, le plus de calcul et toute
// la classe participe et au bout du challenge, un tableau de High score […] et
// on reprend la suite des exercices normalement ».
//
// CE QUI SE GARDE ICI, ET QU'AUCUNE ÉPREUVE DE NAVIGATEUR NE PEUT GARDER : que
// les trente ardoises reçoivent LA MÊME SÉRIE et LA MÊME MINUTE. Les deux
// viennent du serveur, et d'aucun autre endroit.
//
// UNE CLASSE À PART, ET C'EST UNE LEÇON PAYÉE : la première écriture ajoutait
// quatre élèves à la classe du Direct pour que le podium ait de quoi déborder,
// et cassait une épreuve écrite deux cents lignes plus bas qui comptait « deux
// élèves ». Un décor partagé se paie toujours, et jamais là où on l'a touché.

json('/teacher/classes', ['action' => 'create', 'name' => 'Les défis'], $jetonNotre);
$idDefi = (string) enBase()->query(
    "SELECT id FROM classes WHERE name = 'Les défis'")->fetchColumn();
json('/teacher/roster', ['classId' => $idDefi, 'action' => 'importer',
    'liste' => "Zoe Defi ; zoe.defi ; DEFI01\nYanis Defi ; yanis.defi ; DEFI02\n"
             . "Xavier Defi ; xavier.defi ; DEFI03\nWassim Defi ; wassim.defi ; DEFI04\n"
             . "Victor Defi ; victor.defi ; DEFI05"], $jetonNotre);
$jetonZoe = json('/login', ['login' => 'zoe.defi', 'code' => 'DEFI01'])['json']['token'] ?? '';
$jetonYanis = json('/login', ['login' => 'yanis.defi', 'code' => 'DEFI02'])['json']['token'] ?? '';
verifier('les deux élèves du défi sont entrés', $jetonZoe !== '' && $jetonYanis !== '');

$defiProf = fn (array $corps) => json('/teacher/class',
    array_merge(['classId' => $idDefi, 'action' => 'defi'], $corps), $jetonNotre);

$r = $defiProf(['exo' => 'calc-add', 'secondes' => 60, 'mode' => 'qcm']);
verifier('LE PROFESSEUR LANCE UN DÉFI', ($r['json']['ok'] ?? false) === true,
    json_encode($r['json']));

$vuPar = fn (string $jeton) => json('/session', [], $jeton)['json']['session']['defi'] ?? null;
$chezZoe = $vuPar($jetonZoe);
$chezYanis = $vuPar($jetonYanis);
verifier('IL ARRIVE CHEZ L\'ÉLÈVE, AVEC SON EXERCICE ET SA FIN',
    ($chezZoe['exo'] ?? '') === 'calc-add' && ($chezZoe['fin'] ?? 0) > time(),
    json_encode($chezZoe));
verifier('ET LES DEUX ÉLÈVES REÇOIVENT LA MÊME GRAINE ET LA MÊME MINUTE',
    ($chezZoe['graine'] ?? 'a') === ($chezYanis['graine'] ?? 'b')
    && ($chezZoe['fin'] ?? 0) === ($chezYanis['fin'] ?? -1),
    json_encode([$chezZoe['graine'] ?? null, $chezYanis['graine'] ?? null]));
verifier('LE SERVEUR ÉCRIT LES DEUX INSTANTS, PAS UNE DURÉE',
    ($chezZoe['fin'] ?? 0) - ($chezZoe['debut'] ?? 0) === 60,
    ($chezZoe['fin'] ?? 0) - ($chezZoe['debut'] ?? 0) . ' s');
// ── LE DÉPART EST ANNONCÉ, IL N'EST PAS IMMÉDIAT ───────────────────────────
//
// RÉMY : « ça se lance pareil pour tout le monde ? au même moment ? ». Sans
// annonce, non : l'ardoise interroge le serveur toutes les dix secondes, et
// celle qui vient de le faire apprend le défi dix secondes après celle du
// voisin — avec une fin commune, elle a dix secondes de MOINS.
verifier('LE DÉPART EST ANNONCÉ À L\'AVANCE, POUR QUE TOUS COMMENCENT ENSEMBLE',
    ($chezZoe['debut'] ?? 0) > time() + 5,
    'départ dans ' . (($chezZoe['debut'] ?? 0) - time()) . ' s');
verifier('UNE DURÉE ABSURDE EST REFUSÉE',
    ($defiProf(['exo' => 'calc-add', 'secondes' => 4000])['code'] ?? 0) === 400);
verifier('PENDANT, IL N\'Y A PAS DE TABLEAU DE SCORES',
    (json('/session', [], $jetonZoe)['json']['session']['defiTableau'] ?? null) === null);

// ── LES SCORES ─────────────────────────────────────────────────────────────
json('/defi/score', ['bonnes' => 12, 'total' => 15, 'ms' => 40000], $jetonZoe);
json('/defi/score', ['bonnes' => 12, 'total' => 14, 'ms' => 31000], $jetonYanis);
// LE RENVOI D'UN SCORE PLUS FAIBLE NE DOIT RIEN DÉTRUIRE : une ardoise qui a
// perdu le réseau renvoie son score en se reconnectant.
json('/defi/score', ['bonnes' => 3, 'total' => 3, 'ms' => 9000], $jetonZoe);
$qScore = enBase()->prepare('SELECT bonnes FROM defi_scores WHERE class_id = ? ORDER BY bonnes DESC');
$qScore->execute([$idDefi]);
verifier('UN RENVOI PLUS FAIBLE NE DÉTRUIT PAS LE MEILLEUR',
    array_map('intval', array_column($qScore->fetchAll(), 'bonnes')) === [12, 12],
    'scores en base');

// LES TROIS AUTRES, POUR QUE LE PODIUM AIT DE QUOI DÉBORDER. À trois
// participants, « au plus trois » est vrai quelle que soit la coupe —
// l'épreuve ne garderait rien, et `tools/epreuveTombe.mjs` l'a dit.
$debutDuDefi = (int) enBase()->query(
    'SELECT defi_debut FROM classes WHERE id = ' . enBase()->quote($idDefi))->fetchColumn();
$qIns = enBase()->prepare('INSERT INTO defi_scores (id, class_id, student_id, defi_debut,
                                                    bonnes, total, ms)
                            VALUES (?, ?, ?, ?, ?, ?, ?)');
$autres = enBase()->prepare('SELECT id FROM students WHERE class_id = ?');
$autres->execute([$idDefi]);
$dejaNotes = 0;
foreach ($autres->fetchAll() as $x) {
    $q = enBase()->prepare('SELECT COUNT(*) FROM defi_scores WHERE student_id = ?');
    $q->execute([$x['id']]);
    if ((int) $q->fetchColumn() > 0) {
        continue;
    }
    $qIns->execute([bin2hex(random_bytes(16)), $idDefi, $x['id'], $debutDuDefi,
                    20 + $dejaNotes, 25, 10000]);
    $dejaNotes++;
}

// ── LA MINUTE PASSE : on recule la fin en base, seule façon d'avancer l'horloge
enBase()->prepare('UPDATE classes SET defi_fin = ? WHERE id = ?')
    ->execute([time() - 5, $idDefi]);
$s = json('/session', [], $jetonZoe)['json']['session'];
verifier('LA MINUTE PASSÉE, LE DÉFI S\'EFFACE ET LE TABLEAU ARRIVE',
    ($s['defi'] ?? null) === null && is_array($s['defiTableau'] ?? null),
    json_encode($s['defiTableau'] ?? null));
// RÉMY A CHOISI « PODIUM + TA PLACE » : l'élève ne voit pas les trente prénoms
// classés devant toute la classe, il voit les trois premiers et sa ligne.
verifier('AU PLUS TROIS PRÉNOMS DESCENDENT CHEZ L\'ÉLÈVE',
    $dejaNotes >= 2 && count($s['defiTableau']['podium'] ?? []) === 3,
    $dejaNotes . ' autre(s), podium de ' . count($s['defiTableau']['podium'] ?? []));
verifier('ET IL VOIT SA PLACE MÊME HORS DU PODIUM',
    ($s['defiTableau']['moi']['rang'] ?? 0) > 3
    && ($s['defiTableau']['moi']['bonnes'] ?? 0) === 12,
    json_encode($s['defiTableau']['moi'] ?? null));

// ── ET LE PROFESSEUR, LUI, VOIT TOUT LE MONDE ──────────────────────────────
$classementProf = json('/teacher/live', ['classId' => $idDefi], $jetonNotre)['json']['classement'] ?? [];
verifier('LE PROFESSEUR A LE CLASSEMENT ENTIER',
    count($classementProf) === 5 && ($classementProf[0]['bonnes'] ?? 0) === 22,
    json_encode(array_column($classementProf, 'bonnes')));
// À ÉGALITÉ DE BONNES RÉPONSES, LE PLUS RAPIDE PASSE DEVANT. Le temps ne fait
// pas le score — Rémy veut « le plus de calcul » — il départage.
$exAequo = array_values(array_filter($classementProf, fn ($l) => $l['bonnes'] === 12));
verifier('À ÉGALITÉ, LE PLUS RAPIDE EST DEVANT',
    count($exAequo) === 2 && str_contains($exAequo[0]['prenom'] ?? '', 'Yanis'),
    json_encode(array_column($exAequo, 'prenom')));

// ── UN DÉFI D'ESTIMATION SE CLASSE EN POINTS, PAS EN BONNES RÉPONSES ───────
//
// RÉMY, 5 novembre : « j'aimerai bien un exercice où l'élève doit deviner la
// mesure d'un angle et plus il est proche, plus il a de points et après si
// c'est une classe en séance, on peut récupérer les high score, c'est
// motivant ».
//
// CE QUE ÇA CHANGE AU SERVEUR, ET C'EST TOUT CE QUE ÇA CHANGE : le classement
// trie sur `points`. LES DEUX ORDRES NE DISENT PAS LA MÊME CHOSE, et c'est
// précisément pourquoi l'épreuve existe — Zoe a CINQ estimations dans la
// tolérance et Yanis DEUX, mais Yanis a visé plus juste sur l'ensemble. Un tri
// resté sur `bonnes` mettrait Zoe première, et le podium de la classe
// récompenserait l'élève qui s'est le moins approché.
$defiProf(['exo' => 'geo-estimer-angle', 'secondes' => 60, 'mode' => 'qcm']);
// LES DEUX DÉFIS ONT LE MÊME `defi_debut`, ET C'EST L'ÉPREUVE QUI L'A DIT.
//
// Le serveur date le départ à `time() + 12` ; une épreuve qui tourne en
// quelques millisecondes lance donc son second défi DANS LA MÊME SECONDE que
// le premier, et les deux reçoivent la même date. Or `defi_debut` est la clé
// qui range les scores : les cinq lignes du défi de calcul se retrouvaient
// dans le classement du défi d'estimation, et l'épreuve lisait un podium à
// vingt-deux points de bonnes réponses. On décale donc le second à la main —
// c'est la seule façon d'avoir deux défis distincts sans dormir une seconde.
$debut2 = $debutDuDefi + 1000;
enBase()->prepare('UPDATE classes SET defi_debut = ?, defi_fin = ? WHERE id = ?')
    ->execute([$debut2, $debut2 + 60, $idDefi]);
// Zoe : cinq paris à cinq degrés près ou moins, trois complètement à côté.
json('/defi/score', ['bonnes' => 5, 'total' => 8, 'ms' => 30000, 'points' => 324], $jetonZoe);
// Yanis : deux paris au degré près, trois à six degrés — aucun des trois n'est
// « juste », et ce sont eux qui font la différence.
json('/defi/score', ['bonnes' => 2, 'total' => 5, 'ms' => 8000, 'points' => 348], $jetonYanis);
// ── ET UNE LIGNE SANS POINTS DU TOUT, qui est le cas de tous les scores
// écrits avant que la colonne n'existe, et de toute ardoise qui n'a pas encore
// reçu la mise à jour. Elle doit se classer sur ses bonnes réponses, et non
// passer dernière à zéro : c'est ce que `COALESCE(points, bonnes)` achète, et
// sans lui le podium d'un défi lancé juste avant la mise à jour afficherait
// trois prénoms au hasard.
$sansPoints = enBase()->prepare(
    'SELECT id FROM students WHERE class_id = ?
       AND id NOT IN (SELECT student_id FROM defi_scores WHERE defi_debut = ?)
     LIMIT 1'
);
$sansPoints->execute([$idDefi, $debut2]);
$ancien = (string) $sansPoints->fetchColumn();
enBase()->prepare('INSERT INTO defi_scores (id, class_id, student_id, defi_debut,
                                            bonnes, total, ms)
                   VALUES (?, ?, ?, ?, ?, ?, ?)')
    ->execute([bin2hex(random_bytes(16)), $idDefi, $ancien, $debut2, 4, 6, 12000]);
$qVide = enBase()->prepare('SELECT COUNT(*) FROM defi_scores
                            WHERE defi_debut = ? AND points IS NULL');
$qVide->execute([$debut2]);
verifier('UNE LIGNE SANS POINTS RESTE VIDE EN BASE, et ne vaut pas zéro',
    ((int) $qVide->fetchColumn()) === 1, 'élève ' . substr($ancien, 0, 8));

enBase()->prepare('UPDATE classes SET defi_fin = ? WHERE id = ?')
    ->execute([time() - 5, $idDefi]);
$tEstim = json('/session', [], $jetonZoe)['json']['session']['defiTableau'] ?? [];
$pod = $tEstim['podium'] ?? [];
verifier('LE PODIUM D\'UN DÉFI D\'ESTIMATION EST CELUI DES POINTS',
    count($pod) === 3 && ($pod[0]['points'] ?? 0) === 348 && ($pod[0]['bonnes'] ?? 0) === 2
    && ($pod[1]['points'] ?? 0) === 324 && ($pod[1]['bonnes'] ?? 0) === 5,
    json_encode($pod));
verifier('ET UNE LIGNE SANS POINTS SE CLASSE SUR SES BONNES RÉPONSES',
    ($pod[2]['points'] ?? -1) === 4, json_encode($pod[2] ?? null));
verifier('L\'ÉLÈVE VOIT SA PLACE EN POINTS, ET NON EN BONNES RÉPONSES',
    ($tEstim['moi']['rang'] ?? 0) === 2 && ($tEstim['moi']['points'] ?? 0) === 324,
    json_encode($tEstim['moi'] ?? null));
$classEstim = json('/teacher/live', ['classId' => $idDefi], $jetonNotre)['json']['classement'] ?? [];
verifier('LE PROFESSEUR A LE MÊME ORDRE QUE SES ÉLÈVES',
    array_map(fn ($l) => (int) $l['points'], $classEstim) === [348, 324, 4],
    json_encode(array_column($classEstim, 'points')));
// ET LE RENVOI D'UN SCORE PLUS FAIBLE NE DÉTRUIT TOUJOURS RIEN — mais c'est
// sur les POINTS qu'on compare maintenant, pas sur les bonnes réponses : Zoe
// renvoie un score avec PLUS de bonnes réponses et MOINS de points.
json('/defi/score', ['bonnes' => 7, 'total' => 8, 'ms' => 1000, 'points' => 90], $jetonZoe);
$qP = enBase()->prepare('SELECT bonnes, points FROM defi_scores
                          WHERE defi_debut = ? AND points = 324');
$qP->execute([$debut2]);
verifier('UN RENVOI À MOINS DE POINTS NE DÉTRUIT PAS LE MEILLEUR',
    ((int) ($qP->fetch()['bonnes'] ?? 0)) === 5);

// ══ LES JEUX DE CLASSE, JOUÉS À PLUSIEURS ═══════════════════════════════
//
// RÉMY : « Fais tout ». Les quatre jeux — le plateau, le chat perché, la ruée,
// la pluie — passaient par un seul navigateur. Ce qui suit garde le seul
// endroit où le SERVEUR tranche vraiment : qui est arrivé le premier.

titre('14 ter. Les jeux de classe : le monde partagé et son arbitre');

$jeuProf = fn (array $corps) => json('/teacher/class',
    array_merge(['classId' => $idDefi, 'action' => 'jeu'], $corps), $jetonNotre);
$battre = fn (string $jeton, array $corps = []) => json('/jeu', $corps, $jeton);

// LE TUTORIEL DU PLATEAU (remarque 228) emprunte le même rail : Rémy, « tu me
// rajoutes juste une option lancer le tutoriel pour le jeu ».
$r = $jeuProf(['jeu' => 'lecon', 'secondes' => 600, 'reglages' => ['operation' => '×']]);
verifier('LE PROFESSEUR LANCE LE TUTORIEL DU PLATEAU, et le message le nomme',
    ($r['json']['ok'] ?? false) === true && str_contains((string) ($r['json']['dit'] ?? ''), 'Tutoriel'), $r['brut']);
$s = json('/session', [], $jetonZoe)['json']['session'] ?? [];
verifier('L\'ÉLÈVE L\'APPREND À SON BATTEMENT', ($s['jeu']['type'] ?? '') === 'lecon', json_encode($s['jeu'] ?? null));

$r = $jeuProf(['jeu' => 'plateau', 'secondes' => 120,
               'reglages' => ['operation' => '×', 'style' => 'question']]);
verifier('LE PROFESSEUR LANCE UN JEU DE CLASSE', ($r['json']['ok'] ?? false) === true,
    json_encode($r['json']['jeu'] ?? $r['json']));
$graineDuJeu = $r['json']['jeu']['graine'] ?? '';
verifier('ET LA GRAINE VIENT DU SERVEUR, pas de l\'écran',
    strlen($graineDuJeu) >= 8, $graineDuJeu);

// UN JEU INCONNU EST REFUSÉ : un réglage mal recopié ne doit pas ouvrir un
// terrain que personne ne sait dessiner.
verifier('UN JEU QUI N\'EXISTE PAS EST REFUSÉ',
    ($jeuProf(['jeu' => 'marelle', 'secondes' => 60])['code'] ?? 0) === 400);

// ── LE MONDE PARTAGÉ ─────────────────────────────────────────────────────
$a = $battre($jetonZoe, ['x' => 3.5, 'y' => 2.25, 'nombre' => 7, 'points' => 0]);
$b = $battre($jetonYanis, ['x' => 9.0, 'y' => 5.5, 'nombre' => 8, 'points' => 0]);
verifier('CHACUN POSE SON PION, ET VOIT CELUI DE L\'AUTRE',
    count($b['json']['pions'] ?? []) === 2,
    count($b['json']['pions'] ?? []) . ' pion(s)');
// LE SUIVI DU PROFESSEUR (remarque 231) : chaque joueur, son équipe, ses
// points et l'âge de son battement, dans le direct.
$suivi = json('/teacher/live', ['classId' => $idDefi], $jetonNotre)['json']['jeu'] ?? [];
$prenomsDuSuivi = array_map(fn($x) => $x['prenom'] ?? '', $suivi['liste'] ?? []);
verifier('LE DIRECT DU PROFESSEUR NOMME CHAQUE JOUEUR, avec son équipe et son battement',
    count($suivi['liste'] ?? []) === 2 && isset($suivi['liste'][0]['equipe'], $suivi['liste'][0]['age'], $suivi['debut']),
    json_encode($suivi['liste'] ?? null));
$zoeVuParYanis = null;
foreach (($b['json']['pions'] ?? []) as $p) {
    if (abs(($p['x'] ?? 0) - 3.5) < 0.01) { $zoeVuParYanis = $p; }
}
// LES POSITIONS SONT RANGÉES EN MILLIÈMES DE CASE : elles doivent revenir en
// cases, au millième près, sinon les ronds dérivent d'une ardoise à l'autre.
verifier('ET LA POSITION REVIENT INTACTE, au millième de case',
    $zoeVuParYanis && abs($zoeVuParYanis['y'] - 2.25) < 0.001
    && ($zoeVuParYanis['nombre'] ?? 0) === 7,
    json_encode($zoeVuParYanis));
verifier('CHACUN SAIT DANS QUELLE ÉQUIPE IL EST',
    in_array($a['json']['moi']['equipe'] ?? null, [0, 1], true)
    && in_array($b['json']['moi']['equipe'] ?? null, [0, 1], true),
    'Zoe ' . json_encode($a['json']['moi']['equipe'] ?? null)
    . ', Yanis ' . json_encode($b['json']['moi']['equipe'] ?? null));

// ── LA CLÉ DU RELAIS CLOUDFLARE ─────────────────────────────────────────
//
// RÉMY a mesuré OVH et Cloudflare le 16 décembre, et dit « oui » au relais.
// Ce qui doit tenir : chaque élève reçoit SA clé, la même salle que les
// autres, une place qui ne dit rien de lui ; le relais peut la faire vérifier
// ici ; une clé retouchée ne passe pas.
$cleZoe = $a['json']['relais'] ?? null;
$cleYanis = $b['json']['relais'] ?? null;
verifier('AU PLATEAU, CHAQUE ÉLÈVE REÇOIT UNE CLÉ DU RELAIS',
    is_array($cleZoe) && is_array($cleYanis)
    && str_starts_with((string) ($cleZoe['adresse'] ?? ''), 'wss://'),
    json_encode($cleZoe));
verifier('LA MÊME SALLE POUR LES DEUX, DEUX PLACES DIFFÉRENTES',
    ($cleZoe['salle'] ?? 'a') === ($cleYanis['salle'] ?? 'b')
    && ($cleZoe['place'] ?? 'a') !== ($cleYanis['place'] ?? 'a'));
$placesVues = array_column($b['json']['pions'] ?? [], 'r');
verifier('ET LE MONDE DIT LA PLACE DE CHAQUE ROND, pour relier ce qui arrive du relais',
    in_array($cleZoe['place'] ?? '?', $placesVues, true)
    && in_array($cleYanis['place'] ?? '?', $placesVues, true), json_encode($placesVues));
// RIEN D'ÉLÈVE NE PART VERS CLOUDFLARE : ni prénom, ni identifiant.
$ceQuiPart = json_encode($cleZoe);
verifier('LA CLÉ NE PORTE NI PRÉNOM NI IDENTIFIANT D\'ÉLÈVE',
    stripos($ceQuiPart, 'zoe') === false
    && !str_contains($ceQuiPart, (string) ($zoeVuParYanis['id'] ?? 'inconnu')), $ceQuiPart);
$verifierCle = function (string $jeton) {
    global $BASE;
    $ch = curl_init($BASE . '/relais/verifier?jeton=' . rawurlencode($jeton));
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10]);
    $rep = curl_exec($ch);
    curl_close($ch);
    return json_decode((string) $rep, true) ?: [];
};
$v = $verifierCle((string) ($cleZoe['jeton'] ?? ''));
verifier('LE RELAIS PEUT FAIRE VÉRIFIER LA CLÉ, SANS COMPTE',
    ($v['ok'] ?? false) === true && ($v['place'] ?? '') === ($cleZoe['place'] ?? '?')
    && ($v['salle'] ?? '') === ($cleZoe['salle'] ?? '?'), json_encode($v));
// UNE CLÉ RETOUCHÉE — la place de Yanis glissée dans celle de Zoe, pour
// faire bouger son rond — ne passe pas.
$falsifiee = str_replace((string) ($cleZoe['place'] ?? 'x'), (string) ($cleYanis['place'] ?? 'y'),
    (string) ($cleZoe['jeton'] ?? ''));
verifier('UNE CLÉ RETOUCHÉE EST REFUSÉE',
    ($verifierCle($falsifiee)['ok'] ?? true) === false);
verifier('UNE CLÉ INVENTÉE AUSSI', ($verifierCle('p-123.abc.9.sig')['ok'] ?? true) === false);

// ── L'ARBITRAGE : LE PREMIER ARRIVÉ L'EMPORTE ───────────────────────────
//
// C'EST LE SEUL ENDROIT OÙ LE SERVEUR TRANCHE, et c'est la situation NORMALE
// d'un jeu à trente : deux élèves ramassent le même nombre dans la même
// demi-seconde. Il faut que l'un l'ait et l'autre non.
$p1 = $battre($jetonZoe, ['x' => 3.5, 'y' => 2.25, 'nombre' => 7,
    'prise' => ['quoi' => 'cible-4', 'equipe' => 0, 'points' => 56]]);
$p2 = $battre($jetonYanis, ['x' => 9.0, 'y' => 5.5, 'nombre' => 8,
    'prise' => ['quoi' => 'cible-4', 'equipe' => 1, 'points' => 56]]);
verifier('LE PREMIER QUI RÉCLAME UNE PRISE L\'OBTIENT',
    ($p1['json']['prise']['ok'] ?? false) === true, json_encode($p1['json']['prise'] ?? null));
verifier('ET LE SECOND SE LA VOIT REFUSER',
    ($p2['json']['prise']['ok'] ?? true) === false, json_encode($p2['json']['prise'] ?? null));
verifier('LE NOMBRE PRIS N\'APPARAÎT QU\'UNE FOIS DANS LE MONDE',
    count(array_filter($p2['json']['prises'] ?? [], fn ($q) => $q === 'cible-4')) === 1,
    json_encode($p2['json']['prises'] ?? []));
// ET LES POINTS NE SONT COMPTÉS QU'UNE FOIS : sans l'unicité, le total de la
// classe dépasserait ce qu'il y avait à prendre, et le tableau mentirait.
verifier('ET SES POINTS NE SONT COMPTÉS QU\'UNE FOIS',
    array_sum($p2['json']['scores'] ?? []) === 56,
    json_encode($p2['json']['scores'] ?? null));

// UNE PRISE PARTAGÉE DONNE LA MOITIÉ À CHACUNE DES DEUX ÉQUIPES — la règle de
// Rémy au plateau, et non la moitié à l'une et rien à l'autre.
$pp = $battre($jetonZoe, ['x' => 3.5, 'y' => 2.25, 'nombre' => 7,
    'prise' => ['quoi' => 'cible-9', 'equipe' => -1, 'points' => 40]]);
verifier('UNE PRISE PARTAGÉE DONNE LA MOITIÉ À CHACUNE',
    ($pp['json']['scores'][0] ?? 0) - ($p2['json']['scores'][0] ?? 0) === 20
    && ($pp['json']['scores'][1] ?? 0) - ($p2['json']['scores'][1] ?? 0) === 20,
    json_encode($pp['json']['scores'] ?? null));

// ── LE PROFESSEUR INTERVIENT : BONUS ET QUESTION ÉCLAIR ─────────────────
//
// RÉMY : « un jeu où je vois les joueurs et où je peux intervenir, déposer des
// bonus, poser des questions », puis « oui pour le plateau ». Ce qui suit garde
// les trois choses que seul le serveur peut tenir : un bonus ne se ramasse
// qu'une fois et vaut ce que LUI dit ; une question n'a qu'un essai par élève ;
// sa réponse ne descend jamais vers les ardoises avant qu'on ait répondu.
$intervenir = fn (array $corps) => json('/teacher/class',
    array_merge(['classId' => $idDefi, 'action' => 'jeuIntervenir'], $corps), $jetonNotre);
$voirProf = fn () => json('/teacher/class', ['classId' => $idDefi, 'action' => 'jeuVoir'], $jetonNotre)['json'];
$equipeZoe = (int) ($a['json']['moi']['equipe'] ?? 0);
$equipeYanis = (int) ($b['json']['moi']['equipe'] ?? 0);

$posé = $intervenir(['genre' => 'bonus', 'x' => 4, 'y' => 3]);
verifier('LE PROFESSEUR POSE UN BONUS SUR UNE CASE', ($posé['json']['ok'] ?? false) === true,
    json_encode($posé['json']));
$vuZoe = $battre($jetonZoe, ['x' => 3.5, 'y' => 2.25, 'nombre' => 7]);
$bonusVu = $vuZoe['json']['coups']['bonus'][0] ?? null;
verifier('L\'ARDOISE VOIT LE BONUS, À SA CASE',
    $bonusVu && $bonusVu['x'] === 4 && $bonusVu['y'] === 3 && $bonusVu['valeur'] === 20,
    json_encode($vuZoe['json']['coups'] ?? null));
$avantBonus = $vuZoe['json']['scores'] ?? [0, 0];
// L'ARDOISE ANNONCE 9999 : le serveur ne la croit pas, le bonus vaut ce qu'il vaut.
$ramasse = $battre($jetonZoe, ['x' => 4.5, 'y' => 3.5, 'nombre' => 7,
    'prise' => ['quoi' => 'b:' . ($bonusVu['id'] ?? ''), 'equipe' => 1 - $equipeZoe, 'points' => 9999]]);
verifier('LE PREMIER QUI PASSE SUR LE BONUS LE RAMASSE, POUR SON ÉQUIPE ET À SA VALEUR',
    ($ramasse['json']['prise']['ok'] ?? false) === true
    && ($ramasse['json']['scores'][$equipeZoe] ?? 0) - ($avantBonus[$equipeZoe] ?? 0) === 20
    && ($ramasse['json']['scores'][1 - $equipeZoe] ?? 0) === ($avantBonus[1 - $equipeZoe] ?? 0),
    json_encode([$avantBonus, $ramasse['json']['scores'] ?? null, $ramasse['json']['prise'] ?? null]));
$second = $battre($jetonYanis, ['x' => 4.5, 'y' => 3.5, 'nombre' => 8,
    'prise' => ['quoi' => 'b:' . ($bonusVu['id'] ?? ''), 'equipe' => $equipeYanis, 'points' => 20]]);
verifier('ET PERSONNE NE LE RAMASSE UNE SECONDE FOIS',
    ($second['json']['prise']['ok'] ?? true) === false
    && count($second['json']['coups']['bonus'] ?? [1]) === 0,
    json_encode([$second['json']['prise'] ?? null, $second['json']['coups'] ?? null]));
// TROIS AU PLUS À LA FOIS : un plateau couvert d'étoiles n'est plus un jeu de calcul.
$intervenir(['genre' => 'bonus', 'x' => 1, 'y' => 1]);
$intervenir(['genre' => 'bonus', 'x' => 2, 'y' => 1]);
$intervenir(['genre' => 'bonus', 'x' => 3, 'y' => 1]);
$quatrieme = $intervenir(['genre' => 'bonus', 'x' => 5, 'y' => 1]);
verifier('UN QUATRIÈME BONUS EN MÊME TEMPS EST REFUSÉ, ET LE REFUS DIT POURQUOI',
    ($quatrieme['code'] ?? 0) === 400 && str_contains(json_encode($quatrieme['json'], JSON_UNESCAPED_UNICODE), 'attendez'),
    json_encode($quatrieme['json'], JSON_UNESCAPED_UNICODE));

// ── LA QUESTION ÉCLAIR ──────────────────────────────────────────────────
$q = $intervenir(['genre' => 'eclair', 'texte' => '7 × 8', 'reponse' => '56']);
verifier('LE PROFESSEUR POSE UNE QUESTION ÉCLAIR', ($q['json']['ok'] ?? false) === true, json_encode($q['json']));
verifier('UNE SECONDE QUESTION PENDANT LA PREMIÈRE EST REFUSÉE',
    ($intervenir(['genre' => 'eclair', 'texte' => '6 × 9', 'reponse' => '54'])['code'] ?? 0) === 400);
$vuQ = $battre($jetonYanis, ['x' => 1, 'y' => 1, 'nombre' => 8]);
$eclairVu = $vuQ['json']['coups']['eclair'] ?? null;
verifier('LES ARDOISES VOIENT LA QUESTION ET SON COMPTE À REBOURS',
    $eclairVu && $eclairVu['texte'] === '7 × 8' && $eclairVu['reste'] > 20,
    json_encode($eclairVu, JSON_UNESCAPED_UNICODE));
// LA RÉPONSE NE DESCEND PAS : quelqu'un qui ouvre l'onglet « réseau » de son
// navigateur ne doit pas la lire.
verifier('MAIS PAS SA RÉPONSE',
    !str_contains(json_encode($vuQ['json']), '"reponse"') && !str_contains(json_encode($vuQ['json']), '"attendue"')
    && !in_array('56', array_map('strval', array_values($eclairVu ?? [])), true),
    json_encode($vuQ['json']['coups'] ?? null, JSON_UNESCAPED_UNICODE));
$avantQ = $vuQ['json']['scores'] ?? [0, 0];
$rZ = $battre($jetonZoe, ['x' => 1, 'y' => 1, 'nombre' => 7,
    'eclair' => ['id' => $eclairVu['id'] ?? '', 'reponse' => '56,0']]);
verifier('« 56,0 » EST UNE BONNE RÉPONSE À « 7 × 8 », ET RAPPORTE À SON ÉQUIPE',
    ($rZ['json']['eclair']['juste'] ?? false) === true
    && ($rZ['json']['scores'][$equipeZoe] ?? 0) - ($avantQ[$equipeZoe] ?? 0) === 10,
    json_encode([$avantQ, $rZ['json']['scores'] ?? null, $rZ['json']['eclair'] ?? null]));
$rZ2 = $battre($jetonZoe, ['x' => 1, 'y' => 1, 'nombre' => 7,
    'eclair' => ['id' => $eclairVu['id'] ?? '', 'reponse' => '56']]);
verifier('UN SEUL ESSAI PAR ÉLÈVE : LA SECONDE RÉPONSE NE COMPTE PAS',
    ($rZ2['json']['eclair']['ok'] ?? true) === false
    && ($rZ2['json']['scores'] ?? null) === ($rZ['json']['scores'] ?? []),
    json_encode([$rZ2['json']['eclair'] ?? null, $rZ2['json']['scores'] ?? null]));
$rY = $battre($jetonYanis, ['x' => 1, 'y' => 1, 'nombre' => 8,
    'eclair' => ['id' => $eclairVu['id'] ?? '', 'reponse' => '54']]);
verifier('UNE MAUVAISE RÉPONSE NE RAPPORTE RIEN, ET DIT LA BONNE APRÈS COUP',
    ($rY['json']['eclair']['juste'] ?? true) === false
    && ($rY['json']['eclair']['attendue'] ?? '') === '56'
    && ($rY['json']['scores'] ?? null) === ($rZ['json']['scores'] ?? []),
    json_encode($rY['json']['eclair'] ?? null));
// ON NE S'ÉCRIT PAS UNE BONNE RÉPONSE EN LA RÉCLAMANT COMME UNE PRISE.
$triche = $battre($jetonYanis, ['x' => 1, 'y' => 1, 'nombre' => 8,
    'prise' => ['quoi' => 'e:' . ($eclairVu['id'] ?? '') . ':x', 'equipe' => $equipeYanis, 'points' => 10]]);
verifier('UNE RÉPONSE ÉCLAIR NE SE RÉCLAME PAS COMME UNE PRISE',
    ($triche['json']['prise']['ok'] ?? true) === false
    && ($triche['json']['scores'] ?? null) === ($rZ['json']['scores'] ?? []),
    json_encode($triche['json']['prise'] ?? null));
$vuProf = $voirProf()['eclairsVus'][0] ?? [];
verifier('LE PROFESSEUR VOIT QUI A RÉPONDU, ET QUI A TROUVÉ',
    ($vuProf['repondu'] ?? 0) === 2 && count($vuProf['justes'] ?? []) === 1
    && ($vuProf['reponse'] ?? '') === '56',
    json_encode($vuProf, JSON_UNESCAPED_UNICODE));
verifier('UN GESTE INCONNU EST REFUSÉ', ($intervenir(['genre' => 'tornade'])['code'] ?? 0) === 400);

// ── LE GEL, ET LA QUESTION À UN SEUL ÉLÈVE ──────────────────────────────
//
// RÉMY : « fais le bonus gel et la question à un seul élève ».
$idZoe = (string) ($zoeVuParYanis['id'] ?? '');
$idYanis = '';
foreach (($b['json']['pions'] ?? []) as $p) {
    if (($p['id'] ?? '') !== $idZoe) { $idYanis = (string) $p['id']; }
}
// ON LIBÈRE UNE PLACE : trois bonus attendent encore sur le terrain.
$restants = $battre($jetonZoe, ['x' => 1, 'y' => 1, 'nombre' => 7])['json']['coups']['bonus'] ?? [];
$battre($jetonZoe, ['x' => 1.5, 'y' => 1.5, 'nombre' => 7,
    'prise' => ['quoi' => 'b:' . ($restants[0]['id'] ?? ''), 'equipe' => $equipeZoe, 'points' => 0]]);
$gelPose = $intervenir(['genre' => 'bonus', 'sorte' => 'gel', 'x' => 6, 'y' => 6]);
verifier('LE PROFESSEUR POSE UN GEL', ($gelPose['json']['ok'] ?? false) === true, json_encode($gelPose['json'], JSON_UNESCAPED_UNICODE));
$vuGel = $battre($jetonZoe, ['x' => 1, 'y' => 1, 'nombre' => 7]);
$gel = null;
foreach (($vuGel['json']['coups']['bonus'] ?? []) as $c) { if (($c['sorte'] ?? '') === 'gel') { $gel = $c; } }
verifier('L\'ARDOISE LE VOIT, ET SAIT QUE C\'EST UN GEL', $gel && $gel['x'] === 6 && $gel['y'] === 6,
    json_encode($vuGel['json']['coups']['bonus'] ?? null));
$avantGel = $vuGel['json']['scores'] ?? [0, 0];
$prisGel = $battre($jetonZoe, ['x' => 6.5, 'y' => 6.5, 'nombre' => 7,
    'prise' => ['quoi' => 'b:' . ($gel['id'] ?? ''), 'equipe' => $equipeZoe, 'points' => 50]]);
verifier('LE GEL RAMASSÉ NE RAPPORTE PAS DE POINTS, IL FIGE L\'ÉQUIPE D\'EN FACE',
    ($prisGel['json']['prise']['ok'] ?? false) === true && ($prisGel['json']['prise']['sorte'] ?? '') === 'gel'
    && ($prisGel['json']['scores'] ?? null) === $avantGel
    && ($prisGel['json']['coups']['gel']['equipe'] ?? -1) === 1 - $equipeZoe
    && ($prisGel['json']['coups']['gel']['reste'] ?? 0) >= 4,
    json_encode([$prisGel['json']['prise'] ?? null, $prisGel['json']['coups']['gel'] ?? null]));
// CELUI QUI L'A RAMASSÉ N'EST PAS FIGÉ ; un élève de l'autre équipe l'est —
// et il le reste après un battement, comme une pénalité.
$figeYanis = $battre($jetonYanis, ['x' => 1, 'y' => 1, 'nombre' => 8])['json']['moi']['fige'] ?? 0;
verifier('LE GEL FIGE LES AUTRES, PAS CELUI QUI L\'A PRIS',
    ($prisGel['json']['moi']['fige'] ?? 9) === 0
    && ($equipeYanis === $equipeZoe ? $figeYanis === 0 : $figeYanis >= 4),
    'Zoé ' . ($prisGel['json']['moi']['fige'] ?? '?') . ' s, Yanis ' . $figeYanis . ' s (équipes '
    . $equipeZoe . '/' . $equipeYanis . ')');

$perso = $intervenir(['genre' => 'eclair', 'texte' => '9 × 6', 'reponse' => '54', 'pour' => $idYanis]);
verifier('UNE QUESTION POSÉE À UN SEUL ÉLÈVE, PENDANT CELLE DE LA CLASSE',
    ($perso['json']['ok'] ?? false) === true, json_encode($perso['json'], JSON_UNESCAPED_UNICODE));
verifier('MAIS PAS DEUX AU MÊME ÉLÈVE EN MÊME TEMPS',
    ($intervenir(['genre' => 'eclair', 'texte' => '3 × 3', 'reponse' => '9', 'pour' => $idYanis])['code'] ?? 0) === 400);
verifier('ET PAS À UN ÉLÈVE D\'UNE AUTRE CLASSE',
    ($intervenir(['genre' => 'eclair', 'texte' => '3 × 3', 'reponse' => '9', 'pour' => 'inconnu'])['code'] ?? 0) === 400);
$chezYanis = $battre($jetonYanis, ['x' => 1, 'y' => 1, 'nombre' => 8])['json']['coups']['eclair'] ?? null;
$chezZoe = $battre($jetonZoe, ['x' => 1, 'y' => 1, 'nombre' => 7])['json']['coups']['eclair'] ?? null;
verifier('ELLE N\'ARRIVE QUE CHEZ LUI, ET PASSE DEVANT CELLE DE LA CLASSE',
    ($chezYanis['texte'] ?? '') === '9 × 6' && ($chezYanis['pourToi'] ?? false) === true
    && ($chezZoe['texte'] ?? '') === '7 × 8',
    json_encode([$chezYanis, $chezZoe], JSON_UNESCAPED_UNICODE));
$volee = $battre($jetonZoe, ['x' => 1, 'y' => 1, 'nombre' => 7,
    'eclair' => ['id' => $chezYanis['id'] ?? '', 'reponse' => '54']]);
verifier('PERSONNE NE RÉPOND À SA PLACE', ($volee['json']['eclair']['ok'] ?? true) === false,
    json_encode($volee['json']['eclair'] ?? null, JSON_UNESCAPED_UNICODE));
$luiRepond = $battre($jetonYanis, ['x' => 1, 'y' => 1, 'nombre' => 8,
    'eclair' => ['id' => $chezYanis['id'] ?? '', 'reponse' => '54']]);
verifier('LUI, IL Y RÉPOND', ($luiRepond['json']['eclair']['juste'] ?? false) === true,
    json_encode($luiRepond['json']['eclair'] ?? null));
$tous = $voirProf()['eclairsVus'] ?? [];
$vuPerso = $tous[1] ?? [];
verifier('LE PROFESSEUR VOIT SES DEUX QUESTIONS, LA CLASSE D\'ABORD, PUIS À QUI IL A POSÉ L\'AUTRE',
    count($tous) === 2 && array_key_exists('pour', $tous[0] ?? []) && $tous[0]['pour'] === null
    && is_string($vuPerso['pour'] ?? null) && ($vuPerso['repondu'] ?? 0) === 1,
    json_encode($tous, JSON_UNESCAPED_UNICODE));

// ── L'ESSAI DE CHARGE ───────────────────────────────────────────────────
//
// RÉMY : « j'ai pas envie de payer sans tester ». Le battement d'une tablette
// SIMULÉE : il écrit sa valeur et relit les autres, sans toucher à rien d'élève,
// et l'essai s'efface en finissant.
$essai = fn (array $c) => json('/teacher/essai-charge', $c, $jetonNotre);
$essai(['essai' => 'epreuve', 'tablette' => 0, 'debut' => true]);
$essai(['essai' => 'epreuve', 'tablette' => 1]);
$e3 = $essai(['essai' => 'epreuve', 'tablette' => 2]);
verifier('L\'ESSAI DE CHARGE RELIT LES TABLETTES SIMULÉES',
    ($e3['json']['tablettes'] ?? 0) === 3 && isset($e3['json']['serveurMs']), json_encode($e3['json']));
verifier('IL FAUT ÊTRE PROFESSEUR POUR LE LANCER',
    (json('/teacher/essai-charge', ['essai' => 'epreuve', 'tablette' => 0], $jetonZoe)['code'] ?? 0) === 401);
$essai(['essai' => 'epreuve', 'fin' => true]);
$apresEssai = $essai(['essai' => 'epreuve', 'tablette' => 9]);
verifier('ET IL S\'EFFACE EN FINISSANT',
    ($apresEssai['json']['tablettes'] ?? 0) === 1, json_encode($apresEssai['json']));
$essai(['essai' => 'epreuve', 'fin' => true]);

// ── QUI EST EN LIGNE : CE QUI ALLUME « LE DIRECT » ──────────────────────
//
// Rémy : « dès qu'un élève se connecte, l'interface doit être réactive et
// faire apparaitre le bouton direct ». Zoé et Yanis viennent de jouer : leur
// classe doit y être, avec au moins eux deux, et le voisin n'en voit rien.
$enLigne = json('/teacher/en-ligne', [], $jetonNotre);
$premiere = $enLigne['json']['classes'][0] ?? [];
verifier('LE PROFESSEUR VOIT SA CLASSE EN LIGNE, AVEC SES ÉLÈVES PRÉSENTS',
    ($enLigne['code'] ?? 0) === 200 && is_string($premiere['classId'] ?? null)
    && is_string($premiere['nom'] ?? null) && ($premiere['enLigne'] ?? 0) >= 2,
    json_encode($enLigne['json'], JSON_UNESCAPED_UNICODE));
$chezLautre = json('/teacher/en-ligne', [], $jetonAutre)['json']['classes'] ?? null;
verifier('UN AUTRE PROFESSEUR N\'Y VOIT PAS SES ÉLÈVES',
    is_array($chezLautre) && !in_array($premiere['classId'] ?? '?', array_column($chezLautre, 'classId'), true),
    json_encode($chezLautre));
verifier('UN ÉLÈVE NE PEUT PAS LE DEMANDER',
    (json('/teacher/en-ligne', [], $jetonZoe)['code'] ?? 0) === 401);
// MES CLASSES DIT OÙ EN EST CHACUNE (remarque 212) : la même présence, et la
// séance — imposée, ou la dernière donnée.
$liste = json('/teacher/classes', ['action' => 'list'], $jetonNotre)['json']['classes'] ?? [];
$laMeme = array_values(array_filter($liste, fn ($c) => ($c['id'] ?? '') === ($premiere['classId'] ?? '?')))[0] ?? [];
verifier('LA CARTE DE LA CLASSE DIT COMBIEN SONT EN LIGNE, COMME LE BOUTON « LE DIRECT »',
    ($laMeme['en_ligne'] ?? -1) === ($premiere['enLigne'] ?? -2)
    && array_key_exists('seance_imposee', $laMeme) && array_key_exists('seance_derniere', $laMeme),
    json_encode(array_intersect_key($laMeme, array_flip(['en_ligne', 'seance_imposee', 'seance_derniere'])), JSON_UNESCAPED_UNICODE));

// ── CE QUE LE SERVEUR REFUSE DE CROIRE ──────────────────────────────────
//
// Il ne connaît pas les règles du jeu — c'est une décision —, mais il borne ce
// qui s'affichera au tableau devant la classe.
$fou = $battre($jetonZoe, ['x' => 999999, 'y' => -5, 'nombre' => 7, 'points' => 99999,
    'prise' => ['quoi' => 'cible-7', 'equipe' => 0, 'points' => 99999]]);
$moiFou = null;
foreach (($fou['json']['pions'] ?? []) as $p) {
    if (($p['nombre'] ?? 0) === 7) { $moiFou = $p; }
}
verifier('UNE POSITION ABSURDE EST RAMENÉE SUR LE TERRAIN',
    $moiFou && $moiFou['x'] <= 30 && $moiFou['y'] >= 0, json_encode($moiFou));
verifier('ET UN SCORE IMPOSSIBLE EST BORNÉ',
    ($fou['json']['moi']['points'] ?? 0) < 1000
    && array_sum($fou['json']['scores'] ?? []) < 1000,
    'moi ' . ($fou['json']['moi']['points'] ?? 0)
    . ', total ' . array_sum($fou['json']['scores'] ?? []));

// ── LA PÉNALITÉ EST TENUE PAR LE SERVEUR ────────────────────────────────
//
// Une punition qu'on efface en rechargeant sa page n'est pas une punition.
$battre($jetonZoe, ['x' => 3, 'y' => 3, 'nombre' => 7, 'figePour' => 4]);
$encore = $battre($jetonZoe, ['x' => 3, 'y' => 3, 'nombre' => 7]);
verifier('LE GEL SURVIT AU BATTEMENT SUIVANT',
    ($encore['json']['moi']['fige'] ?? 0) >= 3, json_encode($encore['json']['moi'] ?? null));

// ── ET CE QU'UNE ERREUR FAIT PERDRE À L'ÉQUIPE ──────────────────────────
//
// RÉMY : « si on ne trompe on a une pénalité ». Au plateau, la pénalité en
// points est COLLECTIVE : on joue en équipe, et c'est ce qui rend l'erreur
// chère. Elle a besoin d'une colonne à part et non de points négatifs, parce
// que `points` est plafonné par le temps écoulé — une pénalité rangée là
// serait effacée par le plafond au battement suivant.
$avantMalus = array_sum($battre($jetonZoe, ['x' => 3, 'y' => 3, 'nombre' => 7])['json']['scores'] ?? []);
$puni = $battre($jetonZoe, ['x' => 3, 'y' => 3, 'nombre' => 7, 'malus' => 20]);
verifier('UNE ERREUR FAIT PERDRE DES POINTS À SON ÉQUIPE',
    array_sum($puni['json']['scores'] ?? []) === $avantMalus - 20,
    'avant ' . $avantMalus . ', après ' . array_sum($puni['json']['scores'] ?? []));
// ON ENVOIE LE CUMUL, ET LE SERVEUR GARDE LE PLUS GRAND DES DEUX : un
// battement perdu dans le réseau — ou une ardoise rechargée, qui repart de
// zéro — n'efface pas la punition.
$oublie = $battre($jetonZoe, ['x' => 3, 'y' => 3, 'nombre' => 7, 'malus' => 0]);
verifier('ET UN BATTEMENT QUI L\'OUBLIE NE L\'EFFACE PAS',
    array_sum($oublie['json']['scores'] ?? []) === $avantMalus - 20,
    json_encode($oublie['json']['scores'] ?? null));
// UN SCORE D'ÉQUIPE NE DESCEND PAS SOUS ZÉRO. C'est la règle de
// `scoreApresPenalite` côté règles ; elle vaut au serveur aussi, sans quoi une
// équipe qui se trompe avant sa première prise afficherait « −60 » au tableau.
$creuse = $battre($jetonYanis, ['x' => 3, 'y' => 3, 'nombre' => 8, 'malus' => 400]);
verifier('ET AUCUN SCORE D\'ÉQUIPE NE DESCEND SOUS ZÉRO',
    ($creuse['json']['scores'][0] ?? -1) >= 0 && ($creuse['json']['scores'][1] ?? -1) >= 0,
    json_encode($creuse['json']['scores'] ?? null));

// ── ET LE PROFESSEUR VOIT LA PARTIE DEPUIS SON DIRECT ───────────────────
$live = json('/teacher/live', ['classId' => $idDefi], $jetonNotre)['json'];
verifier('LE DIRECT DU PROFESSEUR PORTE LE JEU EN COURS',
    ($live['jeu']['type'] ?? '') === 'plateau'
    && ($live['jeu']['joueurs'] ?? 0) === 2
    && is_array($live['jeu']['scores'] ?? null),
    json_encode($live['jeu'] ?? null));

// ── ON ARRÊTE, ET LE MONDE SE RANGE ─────────────────────────────────────
$jeuProf(['secondes' => 0]);
$apres = $battre($jetonZoe, ['x' => 1, 'y' => 1, 'nombre' => 7]);
// `array_key_exists` ET NON `??`, ET C'EST MON ÉPREUVE QUI AVAIT TORT.
//
// `$x['jeu'] ?? 'rien'` rend 'rien' quand la clef vaut NULL — ce qui est
// précisément la réponse qu'on attend ici. L'épreuve accusait donc le serveur
// d'un défaut qu'il n'avait pas. C'est la même famille que le `|| 30` sur une
// durée dont zéro est une commande : un opérateur de repli posé sur une valeur
// qui veut dire quelque chose.
verifier('LE JEU ARRÊTÉ, L\'ARDOISE NE REÇOIT PLUS DE MONDE',
    array_key_exists('jeu', $apres['json'] ?? []) && $apres['json']['jeu'] === null
    && ($apres['code'] ?? 0) === 200,
    json_encode($apres['json']));
// ET RELANCER EFFACE LA PARTIE D'AVANT : sans cela, une prise de la partie
// précédente porterait le même nom qu'une cible de celle-ci et paraîtrait
// déjà prise — un nombre invisible, et personne pour comprendre pourquoi.
$jeuProf(['jeu' => 'ruee', 'secondes' => 60, 'reglages' => []]);
$neuf = $battre($jetonZoe, ['x' => 2, 'y' => 2, 'nombre' => 5]);
verifier('ET UNE PARTIE NEUVE REPART D\'UN TERRAIN VIERGE',
    count($neuf['json']['prises'] ?? []) === 0
    && array_sum($neuf['json']['scores'] ?? [1]) === 0,
    json_encode([$neuf['json']['prises'] ?? null, $neuf['json']['scores'] ?? null]));
$jeuProf(['secondes' => 0]);

// ── LA COURSE DE KARTS DE LA CLASSE ────────────────────────────────────────
//
// RÉMY, 1er décembre : « on pourrait jouer au multi kart à 15 ? ». Elle
// emprunte les rails du plateau et n'y ajoute qu'un nombre : le temps
// d'arrivée, que l'ardoise mesure et que le serveur borne.
$plateauSansTemps = !array_key_exists('temps', ($b['json']['pions'][0] ?? []));
verifier('LE PLATEAU, LUI, NE TRANSPORTE PAS DE TEMPS D\'ARRIVÉE', $plateauSansTemps,
    json_encode($b['json']['pions'][0] ?? null));
$r = $jeuProf(['jeu' => 'kart', 'secondes' => 120,
               'reglages' => ['operations' => ['mul'], 'portiques' => 12]]);
verifier('LE PROFESSEUR LANCE LA COURSE DE KARTS', ($r['json']['ok'] ?? false) === true
    && ($r['json']['jeu']['type'] ?? '') === 'kart', json_encode($r['json']));
$battre($jetonZoe, ['x' => 0.5, 'y' => 6.5, 'nombre' => 3, 'points' => 3]);
$vu = $battre($jetonYanis, ['x' => 0.25, 'y' => 4.0, 'nombre' => 2, 'points' => 1]);
$kartDeZoe = null;
foreach (($vu['json']['pions'] ?? []) as $pion) {
    if (abs(($pion['y'] ?? 0) - 6.5) < 0.01) { $kartDeZoe = $pion; }
}
// L'HEURE DU SERVEUR AU MILLIÈME : c'est elle qui fait passer trente tablettes
// au vert ensemble.
verifier('LE BATTEMENT REND L\'HEURE D\'ICI AU MILLIÈME',
    abs(($vu['json']['ms'] ?? 0) - microtime(true) * 1000) < 5000, (string) ($vu['json']['ms'] ?? 'rien'));
verifier('CHAQUE KART PORTE SES BONNES RÉPONSES, ET PAS ENCORE DE TEMPS',
    $kartDeZoe && ($kartDeZoe['points'] ?? -1) === 3 && ($kartDeZoe['temps'] ?? -1) === 0,
    json_encode($kartDeZoe));
// LA COURSE N'EST PAS ENCORE PARTIE (le départ est douze secondes après le
// lancement) : un temps de quarante-cinq secondes annoncé maintenant n'est pas
// un temps de course, et le serveur le ramène au bord de ce qu'il peut croire.
$arrive = $battre($jetonZoe, ['x' => 0.5, 'y' => 20.0, 'nombre' => 12, 'points' => 9, 'temps' => 45000]);
$tempsDeZoe = 0;
foreach (($arrive['json']['pions'] ?? []) as $pion) {
    if (($pion['temps'] ?? 0) > 0) { $tempsDeZoe = (int) $pion['temps']; }
}
verifier('UN TEMPS D\'ARRIVÉE EST BORNÉ PAR L\'HORLOGE DU SERVEUR',
    $tempsDeZoe > 0 && $tempsDeZoe <= 1000, (string) $tempsDeZoe);
$encore = $battre($jetonZoe, ['x' => 0.5, 'y' => 20.0, 'nombre' => 12, 'points' => 9, 'temps' => 1]);
$relu = 0;
foreach (($encore['json']['pions'] ?? []) as $pion) {
    if (($pion['temps'] ?? 0) > 0) { $relu = (int) $pion['temps']; }
}
verifier('ET IL NE S\'ÉCRIT QU\'UNE FOIS : on n\'améliore pas son arrivée', $relu === $tempsDeZoe,
    $relu . ' après ' . $tempsDeZoe);
// L'ÉCRAN PROJETÉ DU PROFESSEUR.
$course = json('/teacher/class', ['classId' => $idDefi, 'action' => 'course'], $jetonNotre)['json'];
$prenoms = array_map(fn ($k) => $k['prenom'] ?? '', $course['karts'] ?? []);
sort($prenoms);
verifier('LE PROFESSEUR LIT LA COURSE POUR LA PROJETER : deux karts, leurs prénoms, une arrivée',
    count($course['karts'] ?? []) === 2 && !in_array('', $prenoms, true)
    && count(array_filter($course['karts'], fn ($k) => ($k['temps'] ?? 0) > 0)) === 1
    && ($course['jeu']['type'] ?? '') === 'kart' && ($course['finie'] ?? true) === false,
    json_encode($course));
$live = json('/teacher/live', ['classId' => $idDefi], $jetonNotre)['json'];
verifier('ET SON DIRECT COMPTE LES ARRIVÉS', ($live['jeu']['type'] ?? '') === 'kart'
    && ($live['jeu']['joueurs'] ?? 0) === 2 && ($live['jeu']['arrives'] ?? -1) === 1,
    json_encode($live['jeu'] ?? null));
verifier('UN AUTRE PROFESSEUR NE LIT PAS CETTE COURSE',
    (json('/teacher/class', ['classId' => $idDefi, 'action' => 'course'], $jetonAutre)['code'] ?? 0) >= 400);
$jeuProf(['secondes' => 0]);
$course = json('/teacher/class', ['classId' => $idDefi, 'action' => 'course'], $jetonNotre)['json'];
verifier('ARRÊTÉE, IL N\'Y A PLUS DE COURSE À MONTRER',
    ($course['karts'] ?? null) === [] && array_key_exists('jeu', $course) && $course['jeu'] === null,
    json_encode($course));

// ── LA COURSE SUR LE MODÈLE DU DÉFI : ELLE NE BAT PLUS À LA SECONDE ───────
//
// RÉMY, 2 décembre : « Les jeux vifs dépendent trop du serveur et ca ne
// fonctionne pas ». Puis « ok pour 2 ». Les tablettes battent toutes les
// quatre secondes pendant la course, et renvoient leur arrivée jusqu'à cinq
// minutes après la fin. Trois choses doivent alors tenir AU SERVEUR, et aucune
// sonde de navigateur ne peut les garder :
//   · un temps annoncé TARD reste ce qu'il est (l'ancien bord le changeait) ;
//   · une arrivée est encore prise APRÈS la fin, et le classement final rendu ;
//   · l'arrivée d'une course ne s'écrit jamais dans la suivante.
$jetonXavier = json('/login', ['login' => 'xavier.defi', 'code' => 'DEFI03'])['json']['token'] ?? '';

// ── L'ERREUR FRÉQUENTE DE L'HEURE (remarque 209) ────────────────────────
//
// Rémy, sur la maquette du direct : « Erreur fréquente : −3 + 5 = −8
// (6 élèves) ». Seuil retenu avec lui : TROIS élèves.
require_once $API . '/lib/erreursDeLHeure.php';
$essai = fn ($qui, $mc = null, $q = '−3 + 5', $d = '−8') => ['eleve' => $qui, 'exerciseId' => 'calc-relatifs',
    'misconception' => $mc, 'questionText' => $q, 'given' => $d, 'expected' => '2'];
verifier('DEUX ÉLÈVES NE FONT PAS UNE ERREUR FRÉQUENTE',
    erreurLaPlusFrequente([$essai('a'), $essai('b'), $essai('a'), $essai('a')]) === null);
$trois = erreurLaPlusFrequente([$essai('a'), $essai('b'), $essai('c')]);
verifier('TROIS ÉLÈVES, LA MÊME QUESTION ET LA MÊME RÉPONSE : ELLE PARAÎT',
    ($trois['eleves'] ?? 0) === 3 && ($trois['exemple']['donne'] ?? '') === '−8', json_encode($trois, JSON_UNESCAPED_UNICODE));
$nommee = erreurLaPlusFrequente([$essai('a', 'relatifs:signe-inverse', '−4 + 7', '−3'),
    $essai('b', 'relatifs:signe-inverse', '2 + (−9)', '7'), $essai('c', 'relatifs:signe-inverse', '−1 + 6', '−5')]);
verifier('L\'ERREUR NOMMÉE PAR L\'EXERCICE REGROUPE DES QUESTIONS DIFFÉRENTES',
    ($nommee['eleves'] ?? 0) === 3 && ($nommee['exemple']['question'] ?? '') === '−1 + 6', json_encode($nommee, JSON_UNESCAPED_UNICODE));
// DE BOUT EN BOUT : trois élèves de la classe envoient la même erreur.
$maintenantMs = (int) (microtime(true) * 1000);
foreach ([$jetonZoe, $jetonYanis, $jetonXavier] as $i => $jet) {
    json('/sync', ['deviceId' => 'essai-erreur', 'cursor' => 0, 'events' => [[
        'id' => sprintf('e7e7e7e7-0000-4000-8000-%012d', $i + 1), 'type' => 'attempt', 'ts' => $maintenantMs - 1000 * $i,
        'payload' => ['exerciseId' => 'calc-relatifs', 'questionText' => '−3 + 5', 'given' => '−8',
            'expected' => '2', 'correct' => false]]]], $jet);
}
$ef = json('/teacher/live', ['classId' => $idDefi], $jetonNotre)['json']['erreurFrequente'] ?? null;
verifier('LE DIRECT MONTRE L\'ERREUR QUE TROIS ÉLÈVES VIENNENT DE FAIRE',
    ($ef['eleves'] ?? 0) === 3 && ($ef['exemple']['question'] ?? '') === '−3 + 5', json_encode($ef, JSON_UNESCAPED_UNICODE));
$jetonWassim = json('/login', ['login' => 'wassim.defi', 'code' => 'DEFI04'])['json']['token'] ?? '';
$jeuProf(['jeu' => 'kart', 'secondes' => 120,
          'reglages' => ['operations' => ['mul'], 'portiques' => 12]]);
// LA COURSE EST PARTIE DEPUIS CENT SECONDES : on recule ses instants en base,
// seule façon d'avancer l'horloge. Aucun kart n'a encore battu.
$debutKart = time() - 100;
enBase()->prepare('UPDATE classes SET jeu_debut = ?, jeu_fin = ? WHERE id = ?')
    ->execute([$debutKart, time() + 20, $idDefi]);
$tempsDe = function (array $reponse, string $prenom) {
    foreach (($reponse['json']['pions'] ?? []) as $pion) {
        if (str_contains((string) ($pion['prenom'] ?? ''), $prenom)) { return (int) ($pion['temps'] ?? -1); }
    }
    return null;
};
$r = $battre($jetonZoe, ['x' => 0.5, 'y' => 20.0, 'nombre' => 12, 'points' => 12, 'temps' => 45000]);
verifier('UN VRAI TEMPS ANNONCÉ TARD RESTE CE QU\'IL EST : 45 s dites à la centième seconde restent 45 s',
    $tempsDe($r, 'Zoe') === 45000, json_encode($tempsDe($r, 'Zoe')));
$r = $battre($jetonYanis, ['x' => 0.5, 'y' => 20.0, 'nombre' => 12, 'points' => 2, 'temps' => 5000]);
verifier('UN TEMPS QU\'AUCUN KART NE PEUT FAIRE EST RAMENÉ AU PLANCHER : deux secondes par portique',
    $tempsDe($r, 'Yanis') === 24000, json_encode($tempsDe($r, 'Yanis')));
// CHAQUE POSITION DIT SON ÂGE : à un battement toutes les quatre secondes,
// celui qui la lit doit savoir de combien la prolonger.
enBase()->prepare('UPDATE jeu_pions SET maj = maj - 4 WHERE class_id = ? AND temps = 45000')
    ->execute([$idDefi]);
$r = $battre($jetonYanis, ['x' => 0.5, 'y' => 20.0, 'nombre' => 12, 'points' => 2]);
$ages = [];
foreach (($r['json']['pions'] ?? []) as $pion) { $ages[(int) ($pion['temps'] ?? 0)] = $pion['age'] ?? null; }
verifier('CHAQUE KART DIT DE QUAND DATE SA POSITION, en secondes',
    ($ages[45000] ?? -1) >= 4 && ($ages[45000] ?? 99) <= 6 && ($ages[24000] ?? -1) >= 0 && ($ages[24000] ?? 99) <= 1,
    json_encode($ages));
// L'ARRIVÉE D'UNE AUTRE COURSE NE S'ÉCRIT PAS DANS CELLE-CI.
$r = $battre($jetonXavier, ['x' => 0.5, 'y' => 20.0, 'nombre' => 12, 'points' => 9,
                            'temps' => 50000, 'debut' => $debutKart - 7777]);
verifier('UN BATTEMENT QUI PARLE D\'UNE AUTRE COURSE NE POSE RIEN DANS CELLE-CI',
    count($r['json']['pions'] ?? []) === 2 && $tempsDe($r, 'Xavier') === null,
    json_encode(array_column($r['json']['pions'] ?? [], 'prenom')));

// LA COURSE FINIT À L'HEURE. Xavier, dont le réseau a manqué, dit son temps
// cinq secondes après.
enBase()->prepare('UPDATE classes SET jeu_fin = ? WHERE id = ?')->execute([time() - 5, $idDefi]);
$r = $battre($jetonXavier, ['x' => 0.5, 'y' => 20.0, 'nombre' => 12, 'points' => 9,
                            'temps' => 61000, 'debut' => $debutKart]);
verifier('APRÈS LA FIN, LE SERVEUR DIT « PLUS DE JEU » — ET PREND ENCORE L\'ARRIVÉE',
    array_key_exists('jeu', $r['json'] ?? []) && $r['json']['jeu'] === null
    && ($r['json']['encore'] ?? false) === true && $tempsDe($r, 'Xavier') === 61000,
    json_encode([$r['json']['jeu'] ?? 'x', $r['json']['encore'] ?? null, $tempsDe($r, 'Xavier')]));
verifier('ET IL REND LE CLASSEMENT FINAL : les trois arrivés, avec leur temps',
    count($r['json']['pions'] ?? []) === 3
    && count(array_filter($r['json']['pions'], fn ($k) => ($k['temps'] ?? 0) > 0)) === 3,
    json_encode(array_column($r['json']['pions'] ?? [], 'temps')));
$course = json('/teacher/class', ['classId' => $idDefi, 'action' => 'course'], $jetonNotre)['json'];
verifier('LE MUR DU PROFESSEUR LE VOIT ARRIVER, course finie',
    ($course['finie'] ?? false) === true
    && count(array_filter($course['karts'] ?? [], fn ($k) => ($k['temps'] ?? 0) === 61000)) === 1,
    json_encode(array_column($course['karts'] ?? [], 'temps')));
// CINQ MINUTES PLUS TARD, LA PORTE EST FERMÉE.
enBase()->prepare('UPDATE classes SET jeu_fin = ? WHERE id = ?')->execute([time() - 400, $idDefi]);
$r = $battre($jetonWassim, ['x' => 0.5, 'y' => 20.0, 'nombre' => 12, 'points' => 9,
                            'temps' => 70000, 'debut' => $debutKart]);
$nKarts = (int) enBase()->query('SELECT COUNT(*) FROM jeu_pions WHERE class_id = '
    . enBase()->quote($idDefi))->fetchColumn();
verifier('CINQ MINUTES APRÈS LA FIN, ELLE NE PREND PLUS RIEN',
    !array_key_exists('encore', $r['json'] ?? []) && !array_key_exists('pions', $r['json'] ?? [])
    && $nKarts === 3, json_encode($r['json']) . " — $nKarts kart(s) en base");
// ET UNE COURSE ARRÊTÉE PAR LE PROFESSEUR N'A PAS DE PORTE DU TOUT : « Arrêter »
// veut dire arrêter.
enBase()->prepare('UPDATE classes SET jeu_fin = ? WHERE id = ?')->execute([time() + 30, $idDefi]);
$jeuProf(['secondes' => 0]);
$r = $battre($jetonWassim, ['x' => 0.5, 'y' => 20.0, 'temps' => 70000, 'debut' => $debutKart]);
verifier('UNE COURSE ARRÊTÉE PAR LE PROFESSEUR NE PREND PLUS D\'ARRIVÉE',
    !array_key_exists('encore', $r['json'] ?? []) && array_key_exists('jeu', $r['json'] ?? [])
    && $r['json']['jeu'] === null, json_encode($r['json']));

// ── STAR MULTI, LA MISSION DE LA CLASSE ────────────────────────────────────
//
// RÉMY, 4 décembre : « intègre moi cela et permet le multi joueur, toujours sur
// du calcul ». La mission emprunte les rails du plateau : un pion par élève,
// dont les points sont SES CALCULS JUSTES, et le serveur en fait la somme par
// escadron. Trois choses à tenir ici :
//   · le serveur accepte le jeu, et rend les deux scores ;
//   · des points sont bornés par le temps écoulé (pas cent calculs en dix secondes) ;
//   · APRÈS LA FIN, il prend encore les derniers points ET rend les scores
//     finals — sans quoi deux tablettes ne liraient pas le même vainqueur.
$r = $jeuProf(['jeu' => 'star', 'secondes' => 120, 'reglages' => ['tables' => [2, 3, 4, 5], 'mode' => 'mixed']]);
verifier('LA MISSION STAR SE LANCE', ($r['json']['ok'] ?? false) === true
    && ($r['json']['jeu']['type'] ?? '') === 'star', json_encode($r['json']));
$debutStar = time() - 60;
enBase()->prepare('UPDATE classes SET jeu_debut = ?, jeu_fin = ? WHERE id = ?')
    ->execute([$debutStar, time() + 60, $idDefi]);
$equipe = fn (array $rep) => (int) ($rep['json']['moi']['equipe'] ?? -1);
$rZ = $battre($jetonZoe, ['points' => 12, 'debut' => $debutStar]);
$rY = $battre($jetonYanis, ['points' => 500, 'debut' => $debutStar]);
$attenduStar = [0, 0];
$attenduStar[$equipe($rZ)] += 12;
// 60 s écoulées + 10 : le plafond du pion. On lit ce que le serveur a GARDÉ
// pour Yanis, et l'on exige qu'il soit ce plafond, à une seconde d'horloge près.
$rY = $battre($jetonYanis, ['points' => 500, 'debut' => $debutStar]);
// LU EN BASE : le monde ne rend les points d'un pion que pour la course de karts.
$q = enBase()->prepare('SELECT MAX(points) FROM jeu_pions WHERE class_id = ? AND jeu_debut = ?');
$q->execute([$idDefi, $debutStar]);
$garde = (int) $q->fetchColumn();
$attenduStar[$equipe($rY)] += $garde;
verifier('LES SCORES DES DEUX ESCADRONS SONT LA SOMME DES CALCULS JUSTES — bornée par le temps écoulé',
    $garde >= 70 && $garde <= 71 && ($rY['json']['scores'] ?? null) === $attenduStar,
    json_encode([$rY['json']['scores'] ?? null, $attenduStar, "Yanis gardé : $garde"]));
// LA MISSION FINIT ; Zoé envoie ses trois derniers calculs justes cinq secondes après.
enBase()->prepare('UPDATE classes SET jeu_fin = ? WHERE id = ?')->execute([time() - 5, $idDefi]);
$rZ = $battre($jetonZoe, ['points' => 15, 'debut' => $debutStar]);
$finalStar = $attenduStar;
$finalStar[$equipe($rZ) < 0 ? 0 : $equipe($rZ)] += 3;
verifier('APRÈS LA FIN, LA MISSION PREND ENCORE LES DERNIERS POINTS, ET REND LES SCORES FINALS',
    array_key_exists('jeu', $rZ['json'] ?? []) && $rZ['json']['jeu'] === null && ($rZ['json']['encore'] ?? false) === true
    && ($rZ['json']['scores'] ?? null) === $finalStar,
    json_encode([$rZ['json']['encore'] ?? null, $rZ['json']['scores'] ?? null, $finalStar]));
$jeuProf(['secondes' => 0]);

// ── ON NE MARQUE PAS UN POINT SUR UN DÉFI QUI N'EXISTE PAS ─────────────────
// ── CE QUE LA CLASSE FAIT ENSEMBLE : LE BUT, LES DEUX ÉQUIPES, LE RECORD ──
//
// RÉMY, après l'avoir lancé en classe : « Le défi ca cartonne, des idées dans
// ce style ». Trois façons de compter LA MÊME ADDITION : le classement (qui
// existait), le but commun, et les deux équipes.
//
// ON CALCULE LES TOTAUX ATTENDUS EN SQL, ici, plutöt que de les écrire à la
// main : deux défis ont déjà été joués plus haut, avec des lignes insérées en
// base, et un nombre recopié ici vieillirait à la première épreuve ajoutée
// au-dessus. L'addition du serveur et celle de SQL sont deux chemins
// indépendants vers le même nombre, ce qui est exactement ce qu'on veut vérifier.
$sommeDuDefi = function (int $debut) use ($idDefi) {
    $q = enBase()->prepare('SELECT SUM(COALESCE(points, bonnes)) FROM defi_scores
                             WHERE class_id = ? AND defi_debut = ?');
    $q->execute([$idDefi, $debut]);
    return (int) $q->fetchColumn();
};
$recordAvant = (int) enBase()->query(
    'SELECT MAX(t) FROM (SELECT SUM(COALESCE(points, bonnes)) AS t FROM defi_scores
       WHERE class_id = ' . enBase()->quote($idDefi) . " AND exo = 'calc-add'
       GROUP BY defi_debut)")->fetchColumn();
verifier('IL Y A BIEN UN RECORD SUR calc-add AVANT DE CONTINUER', $recordAvant > 0,
    'record = ' . $recordAvant);

// « OBJECTIF AUTO » VAUT LE RECORD PLUS DIX POUR CENT. C'est le serveur qui le
// calcule, parce que lui seul connaît ce record — et parce que Rémy, debout
// devant trente élèves, n'a pas trois secondes pour faire la multiplication.
$attendu = max($recordAvant + 1, (int) ceil($recordAvant * 1.1));
$r = $defiProf(['exo' => 'calc-add', 'secondes' => 60, 'mode' => 'qcm',
                'but' => 'auto', 'equipes' => true]);
verifier('« OBJECTIF AUTO » VAUT LE RECORD DE LA CLASSE PLUS DIX POUR CENT',
    ($r['json']['defi']['but'] ?? 0) === $attendu,
    'rendu ' . json_encode($r['json']['defi']['but'] ?? null) . ', attendu ' . $attendu);

verifier('ET LE PROFESSEUR LIT CE NOMBRE DANS LA RÉPONSE, pour l\'annoncer',
    str_contains((string) ($r['json']['dit'] ?? ''), (string) $attendu)
    && str_contains((string) ($r['json']['dit'] ?? ''), 'quipes'),
    (string) ($r['json']['dit'] ?? ''));
// LE TROISIÈME DÉFI DOIT AVOIR SON PROPRE `defi_debut`, ET C'EST LE MÊME PIÈGE
// QU'À L'ESTIMATION, trente lignes plus haut : toute cette section s'exécute
// DANS LA MÊME SECONDE, et `defi_debut` vaut `time() + 12` à chaque lancement.
// Les trois défis reçoivent donc la même date, qui est LA CLÉ des scores.
//
// MESURÉ, sans ces deux lignes : les scores du battement tombaient dans les
// lignes du PREMIER défi (87 points, cinq participants au lieu de dix et deux),
// et le record rendait `null` puisque le seul défi sur `calc-add` était celui
// qu'on venait d'exclure. Rien de tout cela n'arrive en classe — douze secondes
// séparent deux lancements — mais l'épreuve, elle, mesurait autre chose.
$debut3 = $debutDuDefi + 2000;
enBase()->prepare('UPDATE classes SET defi_debut = ?, defi_fin = ? WHERE id = ?')
    ->execute([$debut3, $debut3 + 60, $idDefi]);

// LE SCORE MONTE PAR LE BATTEMENT, ET NON PAR UNE ROUTE À PART. Trente
// ardoises qui demanderaient le total toutes les trois secondes, ce serait la
// bousculade qu'on vient de corriger, refaite exprès.
json('/session', ['defi' => ['bonnes' => 6, 'total' => 9, 'ms' => 12000]], $jetonZoe);
json('/session', ['defi' => ['bonnes' => 4, 'total' => 9, 'ms' => 9000]], $jetonYanis);
$sZoe = json('/session', [], $jetonZoe)['json']['session'] ?? [];
$cumul = $sZoe['defiCumul'] ?? null;
verifier('LE BATTEMENT ÉCRIT LE SCORE PENDANT LE DÉFI, sans requête de plus',
    $sommeDuDefi($debut3) === 10, 'somme en base = ' . $sommeDuDefi($debut3));
verifier('ET L\'ÉLÈVE REÇOIT LE TOTAL DE TOUTE LA CLASSE',
    is_array($cumul) && ($cumul['points'] ?? -1) === 10
    && ($cumul['participants'] ?? 0) === 2, json_encode($cumul));
// LES DEUX ÉQUIPES SONT UNE RÉPARTITION DU MÊME TOTAL : si les deux barres ne
// se rajoutaient pas au total, l'une des trois façons de compter mentirait.
verifier('LES DEUX ÉQUIPES SE RAJOUTENT EXACTEMENT AU TOTAL',
    array_sum($cumul['equipes'] ?? []) === ($cumul['points'] ?? -1),
    json_encode($cumul['equipes'] ?? null));
verifier('ET CHAQUE ÉLÈVE SAIT DANS LAQUELLE IL EST',
    in_array($cumul['moi'] ?? null, [0, 1], true)
    && count($cumul['noms'] ?? []) === 2, json_encode($cumul['moi'] ?? null));
// LE RECORD NE COMPTE PAS LE DÉFI EN COURS : on ne bat pas un record qu'on est
// en train d'établir.
verifier('LE RECORD ANNONCÉ À L\'ÉLÈVE EST CELUI D\'AVANT CE DÉFI',
    ($cumul['record']['points'] ?? 0) === $recordAvant,
    json_encode($cumul['record'] ?? null));

// L'ÉCRAN DU PROFESSEUR PORTE LES MÊMES NOMBRES, et ce sont ceux qu'il annonce
// à la classe entre deux manches.
$live = json('/teacher/live', ['classId' => $idDefi], $jetonNotre)['json'];
verifier('LE DIRECT DU PROFESSEUR PORTE LE TOTAL, LE BUT, LES ÉQUIPES ET LE RECORD',
    ($live['defiCumul']['points'] ?? -1) === 10
    && ($live['defiBut'] ?? 0) === $attendu
    && ($live['defiEquipes'] ?? null) === true
    && ($live['defiRecord']['points'] ?? 0) === $recordAvant,
    json_encode([$live['defiCumul'] ?? null, $live['defiBut'] ?? null,
                 $live['defiEquipes'] ?? null, $live['defiRecord'] ?? null]));

// ET LE TABLEAU DE FIN PORTE DE QUOI DIRE « GAGNÉ » OU « IL MANQUAIT 18 ».
enBase()->prepare('UPDATE classes SET defi_fin = ? WHERE id = ?')
    ->execute([time() - 5, $idDefi]);
$tFin = json('/session', [], $jetonZoe)['json']['session']['defiTableau'] ?? [];
verifier('LE TABLEAU DE FIN PORTE LE TOTAL, LE BUT ET LE RECORD',
    ($tFin['total'] ?? -1) === 10 && ($tFin['but'] ?? 0) === $attendu
    && ($tFin['parEquipes'] ?? null) === true
    && ($tFin['record']['points'] ?? 0) === $recordAvant,
    json_encode([$tFin['total'] ?? null, $tFin['but'] ?? null,
                 $tFin['parEquipes'] ?? null, $tFin['record'] ?? null]));
verifier('ET LES DEUX ÉQUIPES Y SONT, À LA MÊME ADDITION',
    array_sum($tFin['equipesPoints'] ?? []) === ($tFin['total'] ?? -1)
    && in_array($tFin['maEquipe'] ?? null, [0, 1], true),
    json_encode($tFin['equipesPoints'] ?? null));

// ── SANS RECORD, PAS DE BUT INVENTÉ ────────────────────────────────
//
// Un défi de calcul marque un point par bonne réponse ; un défi d'estimation
// jusqu'à CENT par question. Aucune règle du genre « cinq points par élève » ne
// peut être juste pour les deux — donc le premier défi sur un exercice n'a pas
// de but, il ÉTABLIT le record, et le serveur le DIT.
$r = $defiProf(['exo' => 'calc-sub', 'secondes' => 60, 'but' => 'auto']);
verifier('SUR UN EXERCICE JAMAIS JOUÉ, « OBJECTIF AUTO » NE REND AUCUN BUT',
    ($r['json']['defi']['but'] ?? -1) === 0, json_encode($r['json']['defi'] ?? null));
verifier('ET LE PROFESSEUR APPREND POURQUOI, au lieu de croire à une panne',
    str_contains((string) ($r['json']['dit'] ?? ''), 'record'),
    (string) ($r['json']['dit'] ?? ''));
// UN BUT CHOISI À LA MAIN RESTE CELUI-LÀ, et il est borné.
verifier('UN BUT DONNÉ EN CHIFFRES EST GARDÉ TEL QUEL',
    ($defiProf(['exo' => 'calc-add', 'secondes' => 60,
                'but' => 200])['json']['defi']['but'] ?? 0) === 200);
verifier('ET UN BUT DÉMESURÉ EST RAMENÉ À LA BORNE',
    ($defiProf(['exo' => 'calc-add', 'secondes' => 60,
                'but' => 999999])['json']['defi']['but'] ?? 0) === 50000);

$defiProf(['secondes' => 0]);
$r = json('/defi/score', ['bonnes' => 99, 'total' => 99, 'ms' => 1000], $jetonZoe);
verifier('SANS DÉFI OUVERT, UN SCORE N\'EST PAS ENREGISTRÉ',
    ($r['json']['ok'] ?? true) === false, json_encode($r['json']));

// ─────────────────────────────────────────────────────────────────────────────
// CLASSER AU PROGRÈS, OU PAS DU TOUT (LES PALIERS)
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 2 décembre : « Les défis de la classe ca cartonne, peut être améliorer
// ou mieux classer ». Puis « ok pour 1,2,3,4,5 ».
//
// AU SCORE, LE PODIUM EST CELUI DES TROIS PLUS RAPIDES, et ils l'étaient déjà
// la semaine dernière. Ce bloc garde les deux autres façons de compter, et
// d'abord ce qu'aucun écran ne peut garder : QUI monte sur le podium, et que
// le serveur N'ENVOIE AUCUN PRÉNOM quand on joue aux paliers.
//
// UNE CLASSE À PART, pour la raison écrite plus haut : un décor partagé se
// paie toujours, et jamais là où on l'a touché.
json('/teacher/classes', ['action' => 'create', 'name' => 'Les progrès'], $jetonNotre);
$idPro = (string) enBase()->query(
    "SELECT id FROM classes WHERE name = 'Les progrès'")->fetchColumn();
json('/teacher/roster', ['classId' => $idPro, 'action' => 'importer',
    'liste' => "Progres Alba ; alba.pro ; PROG01\nProgres Bilal ; bilal.pro ; PROG02\n"
             . "Progres Chloe ; chloe.pro ; PROG03\nProgres Dina ; dina.pro ; PROG04\n"
             . "Progres Enzo ; enzo.pro ; PROG05\nProgres Fanny ; fanny.pro ; PROG06"], $jetonNotre);
$jPro = [];
foreach (['alba' => 'PROG01', 'bilal' => 'PROG02', 'chloe' => 'PROG03',
          'dina' => 'PROG04', 'enzo' => 'PROG05', 'fanny' => 'PROG06'] as $qui => $code) {
    $jPro[$qui] = json('/login', ['login' => "$qui.pro", 'code' => $code])['json']['token'] ?? '';
}
verifier('les six élèves du progrès sont entrés', count(array_filter($jPro)) === 6);
$defiPro = fn (array $corps) => json('/teacher/class',
    array_merge(['classId' => $idPro, 'action' => 'defi'], $corps), $jetonNotre);
$marquer = function (array $scores) use ($jPro) {
    foreach ($scores as $qui => $pts) {
        json('/defi/score', ['bonnes' => $pts, 'total' => $pts + 2, 'ms' => 30000,
                             'points' => $pts], $jPro[$qui]);
    }
};
// LA MINUTE PASSE, ET CE DÉFI DEVIENT UN DÉFI D'AVANT. Deux défis lancés dans
// la même seconde de l'épreuve porteraient le même `defi_debut` — ce qui ne
// peut pas arriver en classe, où douze secondes d'annonce les séparent — donc
// on recule celui qui vient de finir, scores compris.
$finirLeDefiPro = function () use ($idPro) {
    enBase()->prepare('UPDATE classes SET defi_fin = ? WHERE id = ?')->execute([time() - 5, $idPro]);
};
$vieillirLeDefiPro = function () use ($idPro) {
    static $recul = 0;
    $recul += 5000;
    $d = (int) enBase()->query('SELECT defi_debut FROM classes WHERE id = '
        . enBase()->quote($idPro))->fetchColumn();
    enBase()->prepare('UPDATE defi_scores SET defi_debut = ? WHERE class_id = ? AND defi_debut = ?')
        ->execute([$d - $recul, $idPro, $d]);
};
$tableauPro = fn (string $qui) =>
    json('/session', [], $jPro[$qui])['json']['session']['defiTableau'] ?? null;
$defiVuPar = fn (string $qui) =>
    json('/session', [], $jPro[$qui])['json']['session']['defi'] ?? null;
// « PAS DE RECORD » EST UN `null` QU'ON A ENVOYÉ, pas une clé absente — et
// `?? 'x'` avale justement ce null-là : quatre épreuves de ce bloc tombaient
// sur un serveur juste avant qu'on l'écrive ainsi.
$sansRecord = fn (?array $d) => is_array($d) && array_key_exists('monRecord', $d)
    && $d['monRecord'] === null;

// ── 1. LE PREMIER DÉFI AU PROGRÈS POSE LES RECORDS, ET NE CLASSE PERSONNE ──
$r = $defiPro(['exo' => 'calc-mul', 'secondes' => 60, 'mode' => 'qcm', 'classement' => 'progres']);
verifier('UN DÉFI SE LANCE « AU PROGRÈS », et la réponse le dit au professeur',
    ($r['json']['defi']['classement'] ?? '') === 'progres'
    && str_contains((string) ($r['json']['dit'] ?? ''), 'progrès'),
    json_encode($r['json']));
$vu = $defiVuPar('chloe');
verifier('L\'ÉLÈVE L\'APPREND, ET N\'A PAS ENCORE DE RECORD À BATTRE',
    ($vu['classement'] ?? '') === 'progres' && array_key_exists('monRecord', $vu ?? [])
    && $vu['monRecord'] === null, json_encode($vu));
$marquer(['alba' => 20, 'bilal' => 10, 'chloe' => 4, 'dina' => 8, 'enzo' => 6]);
$finirLeDefiPro();
$t = $tableauPro('alba');
verifier('SANS AUCUN RECORD, LE PODIUM DU PROGRÈS EST VIDE — on ne classe pas un écart qui n\'existe pas',
    ($t['classement'] ?? '') === 'progres' && ($t['podium'] ?? null) === []
    && ($t['avecRecord'] ?? -1) === 0,
    json_encode([$t['podium'] ?? null, $t['avecRecord'] ?? null]));
verifier('et la première de la classe au score n\'y a pas de place non plus',
    ($t['moi']['points'] ?? 0) === 20 && array_key_exists('rang', $t['moi'] ?? [])
    && $t['moi']['rang'] === null && $t['moi']['record'] === null,
    json_encode($t['moi'] ?? null));
$vieillirLeDefiPro();

// ── 2. LE SECOND CLASSE LES ÉCARTS, PAS LES SCORES ────────────────────────
$defiPro(['exo' => 'calc-mul', 'secondes' => 60, 'mode' => 'qcm', 'classement' => 'progres']);
verifier('AU DÉFI SUIVANT, CHACUN REÇOIT SON RECORD — le sien, pas celui du voisin',
    ($defiVuPar('chloe')['monRecord'] ?? null) === 4
    && ($defiVuPar('alba')['monRecord'] ?? null) === 20
    && $sansRecord($defiVuPar('fanny')),
    json_encode([$defiVuPar('chloe')['monRecord'] ?? null, $defiVuPar('alba')['monRecord'] ?? null]));
// Alba +1, Bilal −1, Chloé +5, Dina +3, Enzo 0 — et Fanny, qui n'avait pas
// joué, fait le MEILLEUR score de la classe.
$marquer(['alba' => 21, 'bilal' => 9, 'chloe' => 9, 'dina' => 11, 'enzo' => 6, 'fanny' => 30]);
$finirLeDefiPro();
$t = $tableauPro('chloe');
verifier('LE PODIUM EST CELUI DES PROGRÈS : +5, +3, +1 — et non 30, 21, 11',
    array_column($t['podium'] ?? [], 'progres') === [5, 3, 1]
    && array_column($t['podium'] ?? [], 'points') === [9, 11, 21],
    json_encode($t['podium'] ?? null));
verifier('CELLE QUI EST PASSÉE DE 4 À 9 EST PREMIÈRE, devant celle qui a 21',
    ($t['moi']['rang'] ?? 0) === 1 && ($t['moi']['record'] ?? 0) === 4
    && ($t['moi']['progres'] ?? 0) === 5, json_encode($t['moi'] ?? null));
$tB = $tableauPro('bilal');
verifier('UN RECUL SE LIT, ET NE MONTE PAS SUR LE PODIUM',
    ($tB['moi']['progres'] ?? 0) === -1 && ($tB['moi']['rang'] ?? 0) === 5,
    json_encode($tB['moi'] ?? null));
$tF = $tableauPro('fanny');
verifier('LE MEILLEUR SCORE SANS RECORD N\'EST NI CLASSÉ NI SUR LE PODIUM',
    ($tF['moi']['points'] ?? 0) === 30 && $tF['moi']['rang'] === null
    && $tF['moi']['record'] === null && ($tF['avecRecord'] ?? 0) === 5
    && !in_array(30, array_column($tF['podium'] ?? [], 'points'), true),
    json_encode($tF['moi'] ?? null));
$live = json('/teacher/live', ['classId' => $idPro], $jetonNotre)['json'];
verifier('LE PROFESSEUR LIT LE MÊME ORDRE : le progrès d\'abord, les sans-record ensuite',
    ($live['defiClassement'] ?? '') === 'progres'
    && array_column($live['classement'] ?? [], 'progres') === [5, 3, 1, 0, -1, null]
    && array_column($live['classement'] ?? [], 'record') === [4, 8, 20, 6, 10, null],
    json_encode(array_column($live['classement'] ?? [], 'progres')));
verifier('ET LES DERNIERS DÉFIS LANCÉS REMONTENT POUR LA LISTE DU PROFESSEUR',
    ($live['defiRecents'][0] ?? '') === 'calc-mul', json_encode($live['defiRecents'] ?? null));
$vieillirLeDefiPro();

// ── 3. UN RECORD NE VAUT QUE POUR LES MÊMES RÉGLAGES ──────────────────────
//
// « Ton record : 21 » fait en une minute n'est pas battable en trente
// secondes : l'élève lirait « −12 » le jour où il a le mieux travaillé.
$defiPro(['exo' => 'calc-mul', 'secondes' => 30, 'mode' => 'qcm', 'classement' => 'progres']);
verifier('TRENTE SECONDES NE SE COMPARENT PAS À UNE MINUTE : pas de record à battre',
    $sansRecord($defiVuPar('alba')), json_encode($defiVuPar('alba')));
$defiPro(['exo' => 'calc-mul', 'secondes' => 60, 'mode' => 'saisie', 'classement' => 'progres']);
verifier('NI UNE SAISIE À UN QCM',
    $sansRecord($defiVuPar('alba')), json_encode($defiVuPar('alba')));
$defiPro(['exo' => 'calc-mul', 'secondes' => 30, 'manches' => 2, 'mode' => 'qcm',
          'classement' => 'progres']);
verifier('MAIS DEUX MANCHES DE TRENTE SECONDES VALENT UNE MINUTE DE JEU',
    ($defiVuPar('alba')['monRecord'] ?? null) === 21, json_encode($defiVuPar('alba')));

// ── 4. LES PALIERS : TROIS SEUILS, AUCUN PRÉNOM ───────────────────────────
$r = $defiPro(['exo' => 'calc-mul', 'secondes' => 60, 'mode' => 'qcm',
               'classement' => 'paliers', 'or' => 12]);
verifier('UN DÉFI À PALIERS REND SES TROIS SEUILS : un tiers, deux tiers, tout',
    ($r['json']['defi']['paliers'] ?? null) === ['bronze' => 4, 'argent' => 8, 'or' => 12]
    && str_contains((string) ($r['json']['dit'] ?? ''), 'or à 12'),
    json_encode($r['json']['defi'] ?? null));
verifier('ET L\'ÉLÈVE LES REÇOIT AVANT DE COMMENCER',
    ($defiVuPar('dina')['paliers'] ?? null) === ['bronze' => 4, 'argent' => 8, 'or' => 12]
    && ($defiVuPar('dina')['classement'] ?? '') === 'paliers',
    json_encode($defiVuPar('dina')));
$marquer(['alba' => 12, 'bilal' => 8, 'chloe' => 3, 'dina' => 4]);
$finirLeDefiPro();
$t = $tableauPro('alba');
$brut = json_encode($t, JSON_UNESCAPED_UNICODE);
verifier('À LA FIN, CHACUN A SA MÉDAILLE — l\'or à douze, pile',
    ($t['moi']['medaille'] ?? '') === 'or' && ($tableauPro('bilal')['moi']['medaille'] ?? '') === 'argent'
    && ($tableauPro('dina')['moi']['medaille'] ?? '') === 'bronze'
    && ($tableauPro('chloe')['moi']['medaille'] ?? 'x') === '',
    json_encode($t['moi'] ?? null));
verifier('LA CLASSE SE COMPTE EN MÉDAILLES : une de chaque',
    ($t['medailles'] ?? null) === ['or' => 1, 'argent' => 1, 'bronze' => 1],
    json_encode($t['medailles'] ?? null));
verifier('ET AUCUN PRÉNOM NE DESCEND CHEZ L\'ÉLÈVE : ni podium, ni place',
    ($t['podium'] ?? null) === [] && $t['moi']['rang'] === null
    && !preg_match('/Alba|Bilal|Chloe|Dina|Enzo|Fanny/', $brut), $brut);
$live = json('/teacher/live', ['classId' => $idPro], $jetonNotre)['json'];
verifier('LE PROFESSEUR, LUI, LIT LA MÉDAILLE DE CHACUN',
    ($live['defiClassement'] ?? '') === 'paliers'
    && ($live['defiPaliers']['or'] ?? 0) === 12
    && array_column($live['classement'] ?? [], 'medaille') === ['or', 'argent', 'bronze', ''],
    json_encode(array_column($live['classement'] ?? [], 'medaille')));
$vieillirLeDefiPro();

// ── 5. « OR AUTO » : MESURÉ SUR LA CLASSE, OU DIT COMME NON MESURÉ ────────
//
// Les records d'une minute en QCM : Enzo 6, Chloé 9, Bilal 10, Dina 11,
// Alba 21, Fanny 30. L'or se pose là où UN QUART de la classe est déjà
// arrivé : le cinquième des six, 21.
$r = $defiPro(['exo' => 'calc-mul', 'secondes' => 60, 'mode' => 'qcm',
               'classement' => 'paliers', 'or' => 'auto']);
verifier('« OR AUTO » SE RÈGLE SUR CE QU\'UN QUART DE LA CLASSE A DÉJÀ FAIT',
    ($r['json']['defi']['paliers']['or'] ?? 0) === 21
    && !str_contains((string) ($r['json']['dit'] ?? ''), 'Pas encore'),
    json_encode($r['json']['defi']['paliers'] ?? null) . ' ' . ($r['json']['dit'] ?? ''));
$r = $defiPro(['exo' => 'calc-div', 'secondes' => 60, 'mode' => 'qcm',
               'classement' => 'paliers', 'or' => 'auto']);
verifier('SANS MESURE, UNE BONNE RÉPONSE TOUTES LES QUATRE SECONDES — ET LE SERVEUR LE DIT',
    ($r['json']['defi']['paliers']['or'] ?? 0) === 15
    && str_contains((string) ($r['json']['dit'] ?? ''), 'Pas encore'),
    json_encode($r['json']['defi']['paliers'] ?? null) . ' ' . ($r['json']['dit'] ?? ''));
verifier('UN CLASSEMENT INCONNU RETOMBE SUR LE SCORE, sans erreur',
    ($defiPro(['exo' => 'calc-mul', 'secondes' => 60,
               'classement' => 'au-hasard'])['json']['defi']['classement'] ?? 'x') === '');

// ── 6. LE MUR DE LA CLASSE : CE QUI EST PROJETÉ, ET RIEN QUI DÉSIGNE ──────
//
// RÉMY : « ok pour 5 » — le défi coopératif qu'on voit au tableau. Ce que
// cette route rend s'affiche devant trente élèves : le total, le but, le
// record, les médailles COMPTÉES. Jamais un prénom, jamais un score d'élève.
$murPro = fn () => json('/teacher/class', ['classId' => $idPro, 'action' => 'mur'], $jetonNotre)['json'];
$r = $defiPro(['exo' => 'calc-mul', 'secondes' => 60, 'mode' => 'qcm', 'but' => 40,
               'classement' => 'paliers', 'or' => 9]);
$marquer(['alba' => 9, 'bilal' => 6, 'chloe' => 2, 'dina' => 3]);
$mur = $murPro();
$brutMur = json_encode($mur, JSON_UNESCAPED_UNICODE);
verifier('LE MUR LIT LE TOTAL DE LA CLASSE, SON BUT ET COMBIEN JOUENT',
    ($mur['total'] ?? -1) === 20 && ($mur['but'] ?? 0) === 40 && ($mur['participants'] ?? 0) === 4
    && ($mur['defi']['exo'] ?? '') === 'calc-mul' && ($mur['defi']['fin'] ?? 0) > time(), $brutMur);
verifier('IL LIT LE RECORD D\'AVANT CE DÉFI — celui de la classe, pas d\'un élève',
    ($mur['record'] ?? 0) === 86, 'record ' . json_encode($mur['record'] ?? null));
verifier('ET LES MÉDAILLES, COMPTÉES : une en or, une en argent, une en bronze',
    ($mur['medailles'] ?? null) === ['or' => 1, 'argent' => 1, 'bronze' => 1]
    && ($mur['paliers']['or'] ?? 0) === 9, json_encode($mur['medailles'] ?? null));
verifier('AUCUN PRÉNOM, AUCUN IDENTIFIANT D\'ÉLÈVE : c\'est projeté devant la classe',
    !preg_match('/Alba|Bilal|Chloe|Dina|Enzo|Fanny|prenom|student|eleve/i', $brutMur), $brutMur);
verifier('UN AUTRE PROFESSEUR NE LIT PAS CE MUR',
    (json('/teacher/class', ['classId' => $idPro, 'action' => 'mur'], $jetonAutre ?? 'faux')['code'] ?? 0) >= 400);
$defiPro(['exo' => 'calc-mul', 'secondes' => 60, 'classement' => 'paliers', 'or' => 9]);
$defiPro(['secondes' => 0]);
verifier('SANS DÉFI, LE MUR LE DIT — et donne quand même l\'heure du serveur',
    array_key_exists('defi', $murPro()) && $murPro()['defi'] === null && ($murPro()['maintenant'] ?? 0) > 0,
    json_encode($murPro()));
$live = json('/teacher/live', ['classId' => $idPro], $jetonNotre)['json'];
verifier('ARRÊTER LE DÉFI EFFACE AUSSI SA FAÇON DE CLASSER',
    ($live['defiClassement'] ?? 'x') === '' && array_key_exists('defiPaliers', $live)
    && $live['defiPaliers'] === null,
    json_encode([$live['defiClassement'] ?? null, $live['defiPaliers'] ?? null]));

// ─────────────────────────────────────────────────────────── Le duel ───
//
// RÉMY : « on oppose les élèves deux par deux, et ceux qui gagnent on les
// oppose aux gagnants et les perdants contre les perdants, et on fait un
// classement […] On peut donner le nom de l'adversaire. » Un tournoi à la
// suisse, joué en défis. CE QUI SE GARDE ICI, et qu'aucun navigateur ne peut
// garder : les paires, les jugements, le passage d'un tour à l'autre, le
// classement — tout vient du serveur.
//
// SEPT ÉLÈVES, pour qu'il y ait un exempt à chaque tour ; un huitième qui ne
// s'est pas connecté, et qui ne doit pas être apparié.
json('/teacher/classes', ['action' => 'create', 'name' => 'Le duel'], $jetonNotre);
$idDuel = (string) enBase()->query("SELECT id FROM classes WHERE name = 'Le duel'")->fetchColumn();
$nomsDuel = ['Alma', 'Basile', 'Chloe', 'Dario', 'Elsa', 'Firmin', 'Gaspard', 'Hector'];
json('/teacher/roster', ['classId' => $idDuel, 'action' => 'importer',
    'liste' => implode("\n", array_map(fn ($n, $i) => "$n Duel ; " . strtolower(substr($n, 0, 3)) . ".duel ; DUEL0$i",
        $nomsDuel, array_keys($nomsDuel)))], $jetonNotre);
$jetonsDuel = [];
foreach (array_slice($nomsDuel, 0, 7) as $i => $n) {
    $jetonsDuel[$i] = json('/login', ['login' => strtolower(substr($n, 0, 3)) . '.duel', 'code' => "DUEL0$i"])['json']['token'] ?? '';
}
verifier('LES SEPT JOUEURS DU DUEL SONT ENTRÉS', count(array_filter($jetonsDuel)) === 7);
$duelProf = fn (array $corps) => json('/teacher/class',
    array_merge(['classId' => $idDuel, 'action' => 'defi'], $corps), $jetonNotre);
$r = $duelProf(['exo' => 'calc-add', 'secondes' => 30, 'mode' => 'qcm', 'manches' => 3, 'duel' => true]);
verifier('LE PROFESSEUR LANCE UN DUEL : LES PRÉSENTS SEULS, TROIS TOURS',
    ($r['json']['ok'] ?? false) === true && ($r['json']['duel']['joueurs'] ?? 0) === 7
    && ($r['json']['duel']['tours'] ?? 0) === 3, json_encode($r['json']));

$sessionDuel = fn (int $i) => json('/session', [], $jetonsDuel[$i])['json']['session'] ?? [];
// LE TOUR SE FINIT EN RECULANT SA FIN, en base : c'est la seule horloge qu'on
// puisse avancer. Le défi et la ronde du duel portent la même fin.
$finirLeTour = function () use ($idDuel) {
    // `fetchAll` ET NON `fetch` : une lecture laissée ouverte sur la même
    // connexion RETARDE la validation de l'écriture qui suit, et le serveur
    // ne voyait jamais la fin reculée — vingt minutes à chercher dans duel.php.
    $l = enBase()->query('SELECT duel_json FROM classes WHERE id = ' . enBase()->quote($idDuel))->fetchAll()[0];
    $d = json_decode((string) $l['duel_json'], true);
    $d['rondes'][count($d['rondes']) - 1]['fin'] = time() - 10;
    enBase()->prepare('UPDATE classes SET duel_json = ?, defi_fin = ? WHERE id = ?')
        ->execute([json_encode($d), time() - 10, $idDuel]);
};
$vus = [];
$exempts = [];
$rencontres = [];
for ($tour = 1; $tour <= 3; $tour++) {
    $etats = [];
    foreach ($jetonsDuel as $i => $_) {
        $etats[$i] = $sessionDuel($i);
    }
    $duels = array_column($etats, 'duel');
    verifier("TOUR $tour : CHACUN CONNAÎT SON TOUR ET LE DÉFI QUI LE PORTE",
        count(array_filter($duels, fn ($d) => ($d['tour'] ?? 0) === $tour)) === 7
        && count(array_filter($etats, fn ($e) => ($e['defi']['exo'] ?? '') === 'calc-add')) === 7,
        json_encode(array_column($duels, 'tour')));
    $sansAdversaire = array_keys(array_filter($duels, fn ($d) => !empty($d['exempt'])));
    verifier("TOUR $tour : UN SEUL EXEMPT, ET JAMAIS LE MÊME", count($sansAdversaire) === 1
        && !in_array($sansAdversaire[0], $exempts, true), json_encode([$sansAdversaire, $exempts]));
    $exempts[] = $sansAdversaire[0] ?? -1;
    // LE NOM DE L'ADVERSAIRE, ET LES DEUX SE VOIENT L'UN L'AUTRE.
    $symetrique = true;
    foreach ($duels as $i => $d) {
        if (!empty($d['exempt'])) continue;
        $j = array_search(($d['adversaire'] ?? '') , array_map(fn ($n) => "$n Duel", $nomsDuel), true);
        if ($j === false || (($duels[$j]['adversaire'] ?? '') !== $nomsDuel[$i] . ' Duel')) $symetrique = false;
        // UNE FOIS PAR MATCH, et non une fois par joueur.
        if ($i < (int) $j) $rencontres[] = "$i-$j";
    }
    verifier("TOUR $tour : CHACUN LIT LE PRÉNOM DE SON ADVERSAIRE, ET C'EST RÉCIPROQUE", $symetrique,
        json_encode(array_column($duels, 'adversaire')));
    // LES SCORES : l'élève i marque 2i points, sauf au tour 2 où l'ordre s'inverse.
    foreach ($jetonsDuel as $i => $jeton) {
        $pts = $tour === 2 ? 20 - 2 * $i : 2 * $i;
        json('/defi/score', ['bonnes' => $pts, 'total' => $pts + 1, 'ms' => 30000, 'points' => $pts], $jeton);
    }
    $finirLeTour();
    $apres = $sessionDuel(0)['duel'] ?? [];
    $d0 = $duels[0];
    if (empty($d0['exempt'])) {
        $j = array_search($d0['adversaire'], array_map(fn ($n) => "$n Duel", $nomsDuel), true);
        $attendu = (($tour === 2 ? 20 : 0) - 0) > ($tour === 2 ? 20 - 2 * $j : 2 * $j) ? 'gagne' : 'perdu';
        verifier("TOUR $tour : LE MATCH D'ALMA EST JUGÉ SUR LES POINTS", ($apres['dernier']['res'] ?? '') === $attendu
            && ($apres['dernier']['tour'] ?? 0) === $tour, json_encode($apres['dernier'] ?? null));
    } else {
        verifier("TOUR $tour : L'EXEMPTION COMPTE COMME UNE VICTOIRE",
            ($apres['dernier']['res'] ?? '') === 'gagne' && !empty($apres['dernier']['exempt']));
    }
    if ($tour < 3) {
        verifier("TOUR $tour FINI : LE SERVEUR A POSÉ LE TOUR SUIVANT, ANNONCÉ À L'AVANCE",
            ($apres['tour'] ?? 0) === $tour + 1 && ($sessionDuel(1)['defi']['debut'] ?? 0) > time() + 5);
    }
}
verifier('AUCUNE REVANCHE EN TROIS TOURS À SEPT', count($rencontres) === count(array_unique($rencontres)),
    implode(' ', $rencontres));
$fin = array_map(fn ($i) => $sessionDuel($i)['duel'] ?? [], array_keys($jetonsDuel));
$rangs = array_column($fin, 'rang');
sort($rangs);
verifier('LE TOURNOI EST CLOS : CHACUN A SA PLACE, ET UNE SEULE PAR RANG',
    count(array_filter($fin, fn ($d) => !empty($d['fini']))) === 7 && $rangs === range(1, 7), json_encode($rangs));
verifier('L\'ÉLÈVE VOIT LE PODIUM, PAS LES SEPT PRÉNOMS', count($fin[0]['podium'] ?? []) === 3);
$live = json('/teacher/live', ['classId' => $idDuel], $jetonNotre)['json']['duel'] ?? [];
verifier('LE PROFESSEUR VOIT CHAQUE MATCH ET LE CLASSEMENT ENTIER',
    count($live['classement'] ?? []) === 7 && count($live['rondes'] ?? []) === 3
    && count($live['rondes'][0]['matchs'] ?? []) === 4
    && ($live['classement'][0]['victoires'] ?? 0) >= ($live['classement'][6]['victoires'] ?? 99),
    json_encode(array_column($live['classement'] ?? [], 'victoires')));
verifier('LE HUITIÈME, ABSENT, N\'A PAS ÉTÉ APPARIÉ',
    !str_contains(json_encode($live), 'Hector'));
$q = enBase()->prepare("SELECT COUNT(*) FROM defi_scores WHERE class_id = ? AND exo <> 'duel:calc-add'");
$q->execute([$idDuel]);
verifier('UN TOUR DE DUEL NE COMPTE PAS DANS LE RECORD DE LA CLASSE', (int) $q->fetchColumn() === 0);
$duelProf(['secondes' => 0]);
$apresArret = $sessionDuel(0);
verifier('ARRÊTER LE DÉFI ARRÊTE LE DUEL',
    array_key_exists('duel', $apresArret) && $apresArret['duel'] === null && ($apresArret['defi'] ?? null) === null);
verifier('À UN SEUL ÉLÈVE CONNECTÉ, LE DUEL EST REFUSÉ EN CLAIR',
    (function () use ($idDuel, $duelProf) {
        enBase()->prepare("UPDATE students SET last_seen_at = '2000-01-01 00:00:00' WHERE class_id = ?")->execute([$idDuel]);
        $r = $duelProf(['exo' => 'calc-add', 'secondes' => 30, 'duel' => true]);
        return ($r['code'] ?? 0) === 400 && str_contains((string) ($r['json']['message'] ?? $r['json']['dit'] ?? json_encode($r['json'])), 'deux élèves');
    })());

// L'EXEMPTION NE REVIENT PAS AU MÊME : un tournoi construit à la main, où le
// dernier classé (E) a DÉJÀ été exempt. Dans le tournoi joué plus haut, celui
// qui reçoit l'exemption gagne une victoire et ne se retrouve jamais dernier —
// la règle n'y était donc jamais mise à l'épreuve, et `epreuveTombe` l'a dit.
$r = fn ($contre, $res, $pts) => ['contre' => $contre, 'res' => $res, 'pts' => $pts, 'lui' => 0];
$duelMain = ['id' => 'main', 'joueurs' => ['A', 'B', 'C', 'D', 'E'], 'rondes' => [
    ['tour' => 1, 'juge' => true, 'paires' => [], 'resultats' => [
        'A' => $r('B', 1, 9), 'B' => $r('A', 0, 5), 'C' => $r('D', 1, 8), 'D' => $r('C', 0, 3), 'E' => $r(null, 1, 0)]],
    ['tour' => 2, 'juge' => true, 'paires' => [], 'resultats' => [
        'A' => $r('C', 1, 9), 'C' => $r('A', 0, 5), 'D' => $r('E', 1, 4), 'E' => $r('D', 0, 0), 'B' => $r(null, 1, 0)]],
]];
$paires3 = appariementsDuDuel($duelMain, 3);
$exempt3 = array_values(array_filter($paires3, fn ($p) => $p[1] === null))[0][0] ?? '?';
verifier('L\'EXEMPTION VA AU DERNIER QUI NE L\'A PAS ENCORE EUE', !in_array($exempt3, ['E', 'B'], true),
    'exempt au tour 3 : ' . $exempt3);

// ── L'ARBRE QUI SE PARTAGE ─────────────────────────────────────────────────
// Rémy, 12 décembre : « que tout le monde joue tout le temps », et « faire
// affronter par niveau selon le niveau d'avant ». Un tournoi joué à la main,
// sept joueurs (une classe impaire), trois tours ; la force décide du duel.
$force = ['A' => 9, 'B' => 8, 'C' => 7, 'D' => 6, 'E' => 5, 'F' => 4, 'G' => 3];
$arbre = ['id' => 'arbre', 'forme' => 'arbre', 'joueurs' => array_keys($force), 'rondes' => [],
    'niveau' => ['A' => 1, 'B' => .85, 'C' => .7, 'D' => .55, 'E' => .4, 'F' => .25, 'G' => .1]];
$toutLeMonde = true; $unExempt = true; $revanche = false; $exempts = []; $rencontres = [];
for ($t = 1; $t <= 3; $t++) {
    $ps = appariementsDuDuel($arbre, $t);
    if ($t === 1) {
        verifier('ARBRE : AU TOUR 1, LES NIVEAUX PROCHES SE RENCONTRENT',
            array_slice($ps, 0, 3) === [['A', 'B'], ['C', 'D'], ['E', 'F']] && $ps[3] === ['G', null],
            json_encode($ps));
    }
    $vus = array_merge(...array_map(fn ($p) => array_filter($p), $ps));
    if (count($vus) !== 7 || count(array_unique($vus)) !== 7) $toutLeMonde = false;
    $ex = array_values(array_filter($ps, fn ($p) => $p[1] === null));
    if (count($ex) !== 1) $unExempt = false;
    $exempts[] = $ex[0][0] ?? '?';
    $res = [];
    foreach ($ps as [$x, $y]) {
        if ($y === null) { $res[$x] = ['contre' => null, 'res' => 1, 'pts' => 0, 'lui' => null]; continue; }
        $k = $x < $y ? "$x$y" : "$y$x";
        if (isset($rencontres[$k])) $revanche = true;
        $rencontres[$k] = true;
        $g = $force[$x] > $force[$y] ? 1 : 0;
        $res[$x] = ['contre' => $y, 'res' => $g, 'pts' => $force[$x], 'lui' => $force[$y]];
        $res[$y] = ['contre' => $x, 'res' => 1 - $g, 'pts' => $force[$y], 'lui' => $force[$x]];
    }
    $arbre['rondes'][] = ['tour' => $t, 'juge' => true, 'paires' => $ps, 'resultats' => $res];
}
verifier('ARBRE : À CHAQUE TOUR, TOUT LE MONDE JOUE (UN SEUL EXEMPT, LA CLASSE EST IMPAIRE)',
    $toutLeMonde && $unExempt, json_encode($exempts));
verifier('ARBRE : JAMAIS DEUX FOIS LE MÊME EXEMPT, JAMAIS DE REVANCHE',
    count(array_unique($exempts)) === 3 && !$revanche, json_encode($exempts));
// DEUX BRANCHES IMPAIRES À LA FOIS : six joueurs, trois gagnants et trois
// perdants au tour 1. Avec sept, ce cas ne se présentait jamais, et l'épreuve
// restait verte quand on retirait la descente vers la branche suivante — vu.
$six = ['id' => 'six', 'forme' => 'arbre', 'joueurs' => ['A', 'B', 'C', 'D', 'E', 'F'], 'rondes' => [
    ['tour' => 1, 'juge' => true, 'paires' => [], 'resultats' => [
        'A' => $r('B', 1, 9), 'B' => $r('A', 0, 5), 'C' => $r('D', 1, 8),
        'D' => $r('C', 0, 3), 'E' => $r('F', 1, 7), 'F' => $r('E', 0, 2)]]]];
$ps6 = appariementsDuDuel($six, 2);
$joue6 = array_merge(...array_map(fn ($p) => array_filter($p), $ps6));
verifier('ARBRE : DEUX BRANCHES IMPAIRES, ET PERSONNE N\'EST EXEMPT DANS UNE CLASSE PAIRE',
    count($ps6) === 3 && count(array_unique($joue6)) === 6
    && !array_filter($ps6, fn ($p) => $p[1] === null), json_encode($ps6));
$ch = parcoursDuDuel($arbre);
verifier('ARBRE : LE PARCOURS DIT LE TOURNOI (A GAGNE TOUT, ET B NE PERD QUE CONTRE A)',
    $ch['A'] === 'GGG' && $ch['B'] === 'PGG', json_encode($ch));
$ordre = classementDuDuel($arbre);
verifier('ARBRE : LE CLASSEMENT SUIT LES PARCOURS, ET A EST PREMIER',
    $ordre[0] === 'A' && count(array_unique($ordre)) === 7 && $ch[$ordre[6]] <= 'PPP', implode(',', $ordre));
$br = branchesDeLArbre($arbre);
verifier('ARBRE : LE MUR VOIT LES BRANCHES SE PARTAGER (1, PUIS 2, PUIS 4)',
    array_map(fn ($t) => count($t['branches']), $br) === [1, 2, 4]
    && array_sum(array_column($br[2]['branches'], 'eleves')) === 7, json_encode($br[2]['branches']));

// --- Conduire la classe ---
verifier('renommer une classe',
    json('/teacher/class',
        ['classId' => $idApp, 'action' => 'rename', 'name' => 'Classe renommée'], $jetonNotre)['code'] === 200);
verifier('mettre la classe en pause',
    json('/teacher/class',
        ['classId' => $idApp, 'action' => 'lock', 'locked' => true], $jetonNotre)['json']['locked'] === true);
verifier('poser une consigne',
    json('/teacher/class',
        ['classId' => $idApp, 'action' => 'notice', 'notice' => 'Exercice 3 page 42'], $jetonNotre)['code'] === 200);
$r = json('/teacher/roster', ['classId' => $idApp, 'action' => 'list'], $jetonNotre);
verifier('et tout cela se relit',
    ($r['json']['classe']['name'] ?? '') === 'Classe renommée'
    && ($r['json']['classe']['locked'] ?? null) === true
    && ($r['json']['classe']['notice'] ?? '') === 'Exercice 3 page 42');

// --- Le direct et les mots ---
$r = json('/teacher/live', ['classId' => $idApp], $jetonNotre);
verifier('le direct rend les rangs ET l\'heure du serveur',
    // L'heure vient du SERVEUR et non du navigateur : « en ligne » se décide en
    // comparant deux instants, et une tablette mal réglée ferait autrement
    // disparaître toute la classe de l'écran.
    $r['code'] === 200 && count($r['json']['eleves'] ?? []) === 2
    && ($r['json']['maintenant'] ?? 0) > 1000000000);

$resteApp = json('/teacher/roster', ['classId' => $idApp, 'action' => 'list'], $jetonNotre)['json']['eleves'];
verifier('un mot à toute la classe',
    json('/teacher/message', ['classId' => $idApp, 'body' => 'On commence page 42.'], $jetonNotre)['code'] === 200);
verifier('un mot à un seul élève',
    json('/teacher/message',
        ['classId' => $idApp, 'studentId' => $resteApp[0]['id'], 'body' => 'Viens me voir.'], $jetonNotre)['code'] === 200);
verifier('les mots se relisent, avec pour qui ils étaient',
    count(json('/teacher/message', ['classId' => $idApp, 'action' => 'list'], $jetonNotre)['json']['messages']) === 2);
verifier('un mot vide est refusé',
    json('/teacher/message', ['classId' => $idApp, 'body' => '   '], $jetonNotre)['code'] === 400);

// --- Le bac à sable de ceux qui ont fini ------------------------------------
//
// Rémy : « un élève qui a fini peut avoir une zone bac à sable avec des jeux ».
// Il est OUVERT par défaut, et c'est délibéré : une fonction qu'il faut allumer
// pour la découvrir n'est jamais découverte.
verifier('le bac à sable est ouvert sans qu\'on ait rien réglé',
    json('/teacher/roster', ['classId' => $idApp, 'action' => 'list'],
        $jetonNotre)['json']['classe']['bac_ferme'] === false);
verifier('le professeur peut le fermer',
    json('/teacher/class', ['classId' => $idApp, 'action' => 'bac', 'ferme' => true],
        $jetonNotre)['code'] === 200
    && json('/teacher/roster', ['classId' => $idApp, 'action' => 'list'],
        $jetonNotre)['json']['classe']['bac_ferme'] === true);
verifier('et le rouvrir',
    json('/teacher/class', ['classId' => $idApp, 'action' => 'bac', 'ferme' => false],
        $jetonNotre)['code'] === 200
    && json('/teacher/roster', ['classId' => $idApp, 'action' => 'list'],
        $jetonNotre)['json']['classe']['bac_ferme'] === false);

// CE QU'IL Y A DEDANS, maintenant que le professeur peut le composer.
//
// Rémy : « pour le bac à sable j'aimerai quand même bien pouvoir éditer le
// contenu ». Le noyau savait recevoir une liste depuis le premier jour ; il
// manquait la colonne, la route et le bouton.
//
// TROIS ÉTATS, ET C'EST TOUT L'ENJEU DE CETTE SECTION : la clef ABSENTE ne
// touche à rien, la liste VIDE est une demande, une liste est servie. Les deux
// premiers se confondent à la moindre distraction, et les confondre remplit le
// bac de ce que le professeur vient justement d'enlever.
$bacDe = fn () => json('/teacher/roster', ['classId' => $idApp, 'action' => 'list'],
    $jetonNotre)['json']['classe']['bac_jeux'];
verifier('tant qu\'on n\'y a pas touché, le contenu du bac est NULL',
    $bacDe() === null);
$pose = json('/teacher/class',
    ['classId' => $idApp, 'action' => 'bac', 'ferme' => false,
     'jeux' => ['geo-tangram', 'calc-nova', 'calc-labyrinthe']], $jetonNotre);
verifier('le professeur choisit trois jeux, et le serveur les lui rend',
    $pose['code'] === 200
    && $pose['json']['jeux'] === ['geo-tangram', 'calc-nova', 'calc-labyrinthe']);
verifier('la liste se relit dans la classe',
    $bacDe() === 'geo-tangram,calc-nova,calc-labyrinthe');
verifier('L\'ÉLÈVE LA REÇOIT, ET DANS LE MÊME ORDRE',
    json('/sync', ['deviceId' => 'sien', 'cursor' => 0, 'events' => []],
        $jetonEleve)['json']['session']['bacJeux']
        === ['geo-tangram', 'calc-nova', 'calc-labyrinthe']);

// FERMER LE BAC N'EFFACE PAS CE QU'ON Y A MIS. C'est la même règle que pour la
// durée, et elle se joue sur une clef ABSENTE du corps de la requête : un
// `jeux: []` de politesse viderait le bac à chaque clic sur « Fermer ».
json('/teacher/class', ['classId' => $idApp, 'action' => 'bac', 'ferme' => true], $jetonNotre);
json('/teacher/class', ['classId' => $idApp, 'action' => 'bac', 'ferme' => false,
                        'minutes' => 10], $jetonNotre);
verifier('FERMER LE BAC, PUIS RÉGLER SA DURÉE, N\'EFFACE PAS SES JEUX',
    $bacDe() === 'geo-tangram,calc-nova,calc-labyrinthe');

// LA LISTE VIDE EST UNE RÉPONSE. Elle s'écrit, et elle s'écrit DIFFÉRENTE de
// NULL : sans quoi le bac vidé se remplirait tout seul des valeurs par défaut.
$vide = json('/teacher/class',
    ['classId' => $idApp, 'action' => 'bac', 'ferme' => false, 'jeux' => []], $jetonNotre);
verifier('vider le bac l\'écrit vide, et non « jamais réglé »',
    $vide['json']['jeux'] === [] && $bacDe() === '');
verifier('et l\'élève reçoit un tableau vide, pas null',
    json('/sync', ['deviceId' => 'sien', 'cursor' => 0, 'events' => []],
        $jetonEleve)['json']['session']['bacJeux']
        === []);

// CE QUI PART VERS TRENTE NAVIGATEURS D'ÉLÈVES EST FILTRÉ ICI. L'écran du
// professeur ne propose que des identifiants du catalogue ; la route, elle, ne
// le suppose pas.
$sale = json('/teacher/class',
    ['classId' => $idApp, 'action' => 'bac', 'ferme' => false,
     'jeux' => ['geo-tangram', '../../config.php', '<script>', '', 'geo-tangram',
                'A-MAJUSCULES', 'calc-nova']], $jetonNotre);
verifier('UN IDENTIFIANT QUI N\'EST PAS DU CATALOGUE EST ÉCARTÉ, ET LE DOUBLON AUSSI',
    $sale['json']['jeux'] === ['geo-tangram', 'calc-nova']);
verifier('vingt jeux au plus : choisir ne doit pas durer plus que jouer',
    count(json('/teacher/class',
        ['classId' => $idApp, 'action' => 'bac', 'ferme' => false,
         'jeux' => array_map(fn ($i) => "jeu-$i", range(1, 40))],
        $jetonNotre)['json']['jeux']) === 20);
// On remet la classe comme on l'a trouvée : la suite des épreuves ne parle plus
// du bac, et un réglage qui traîne fausse ce qu'on mesurera plus loin.
json('/teacher/class', ['classId' => $idApp, 'action' => 'bac', 'ferme' => false,
                        'minutes' => 0, 'jeux' => []], $jetonNotre);

// --- L'indice : à UN élève, et jamais à la classe ---------------------------
//
// Rémy : « la possibilité de […] envoyer un indice ». Un indice soufflé à
// trente élèves dont vingt-cinq n'avaient pas de difficulté, c'est la réponse
// donnée à toute la classe — le professeur qui voulait aider Léo aurait gâché
// l'exercice pour les autres. La règle est tenue ICI, au serveur, et pas
// seulement par l'écran qui n'offre pas le bouton.
verifier('un indice à un élève passe, et il se dit indice',
    json('/teacher/message',
        ['classId' => $idApp, 'studentId' => $resteApp[0]['id'],
         'body' => 'Regarde la retenue.', 'genre' => 'indice'], $jetonNotre)['code'] === 200);
verifier('UN INDICE À TOUTE LA CLASSE EST REFUSÉ',
    json('/teacher/message',
        ['classId' => $idApp, 'body' => 'Regarde la retenue.', 'genre' => 'indice'],
        $jetonNotre)['code'] === 400);
$lesMots = json('/teacher/message', ['classId' => $idApp, 'action' => 'list'], $jetonNotre)['json']['messages'];
verifier('le genre se relit, et un ancien message reste un mot',
    count(array_filter($lesMots, fn ($m) => ($m['genre'] ?? '') === 'indice')) === 1
    && count(array_filter($lesMots, fn ($m) => ($m['genre'] ?? '') === 'mot')) === 2);

// --- Ce qu'un autre professeur ne peut pas faire de ces routes-là non plus ---
verifier('le collègue ne lit pas la liste de cette classe',
    json('/teacher/roster', ['classId' => $idApp, 'action' => 'list'], $jetonAutre)['code'] === 404);
verifier('le collègue ne voit pas son direct',
    json('/teacher/live', ['classId' => $idApp], $jetonAutre)['code'] === 404);
verifier('le collègue ne lui écrit pas',
    json('/teacher/message', ['classId' => $idApp, 'body' => 'coucou'], $jetonAutre)['code'] === 404);
verifier('le collègue ne la supprime pas',
    json('/teacher/class',
        ['classId' => $idApp, 'action' => 'delete', 'confirmation' => 'EFFACER'], $jetonAutre)['code'] === 404);

// --- Les deux gestes sans retour demandent le mot écrit ---
verifier('vider sans écrire EFFACER est refusé',
    json('/teacher/class', ['classId' => $idApp, 'action' => 'empty'], $jetonNotre)['code'] === 400);
verifier('avec le mot écrit, la classe se vide et reste',
    json('/teacher/class',
        ['classId' => $idApp, 'action' => 'empty', 'confirmation' => 'EFFACER'], $jetonNotre)['code'] === 200
    && json('/teacher/roster', ['classId' => $idApp, 'action' => 'list'], $jetonNotre)['json']['eleves'] === []);
verifier('et la supprimer la fait disparaître',
    (json('/teacher/class',
        ['classId' => $idApp, 'action' => 'delete', 'confirmation' => 'EFFACER'],
        $jetonNotre)['json']['supprimee'] ?? false) === true
    && json('/teacher/roster', ['classId' => $idApp, 'action' => 'list'], $jetonNotre)['code'] === 404);

// UNE ACTION INCONNUE N'EST PAS UNE LISTE. Mesuré avant correction :
// `{action:"delete"}` sur /teacher/classes rendait 200 avec la liste, et la
// classe existait toujours. Un écran qui aurait cru supprimer aurait affiché
// « supprimé » sans que rien ne le soit.
verifier('une action inconnue sur /teacher/classes est refusée, pas avalée',
    json('/teacher/classes', ['action' => 'delete'], $jetonNotre)['code'] === 400);

// ══ LE SPRINT NUMÉRIQUE, COURU PAR LA CLASSE ═════════════════════════════
//
// RÉMY, 16 décembre : « qu'on puisse courir en groupe et qu'on voie les
// joueurs ». Les mètres de chacun dans `x` (en centaines), son arrivée dans
// `temps` — écrite une fois, et jamais plus courte que la distance courue au
// turbo tout du long.

titre('14 sexies. Le sprint numérique : une course de classe sur le relais');

$r = $jeuProf(['jeu' => 'sprint', 'secondes' => 90,
               'reglages' => ['themes' => ['muldiv', 'addsub'], 'distance' => 100, 'noms' => true]]);
verifier('LE PROFESSEUR LANCE LE SPRINT', ($r['json']['ok'] ?? false) === true, json_encode($r['json']));
// LA COURSE EST PARTIE IL Y A TRENTE SECONDES : sans cela, une arrivée
// annoncée avant le départ serait ramenée à une seconde.
enBase()->prepare('UPDATE classes SET jeu_debut = jeu_debut - 30, jeu_fin = jeu_fin - 30 WHERE id = ?')
    ->execute([$idDefi]);
$a = $battre($jetonZoe, ['x' => 0.573, 'y' => 0, 'points' => 4, 'temps' => 0]);
verifier('AU SPRINT AUSSI, L\'ÉLÈVE REÇOIT SA CLÉ DU RELAIS',
    is_array($a['json']['relais'] ?? null), json_encode($a['json']['relais'] ?? null));
$b = $battre($jetonYanis, ['x' => 1.0, 'y' => 0, 'points' => 7, 'temps' => 9000]);
$zoe = null; $yanis = null;
foreach (($b['json']['pions'] ?? []) as $p) {
    if (abs(($p['x'] ?? 0) - 0.573) < 0.001) { $zoe = $p; } else { $yanis = $p; }
}
verifier('LES MÈTRES REVIENNENT AU DÉCIMÈTRE PRÈS (57,3 m)', $zoe !== null, json_encode($b['json']['pions'] ?? null));
verifier('ET L\'ARRIVÉE DE YANIS EST ÉCRITE : 9,000 s', ($yanis['temps'] ?? 0) === 9000, json_encode($yanis));
$b2 = $battre($jetonYanis, ['x' => 1.0, 'y' => 0, 'points' => 7, 'temps' => 5000]);
$yanis2 = array_values(array_filter($b2['json']['pions'] ?? [], fn ($p) => ($p['temps'] ?? 0) > 0))[0] ?? null;
verifier('UNE ARRIVÉE NE SE RÉÉCRIT PAS EN PLUS COURT', ($yanis2['temps'] ?? 0) === 9000, json_encode($yanis2));
$a2 = $battre($jetonZoe, ['x' => 1.0, 'y' => 0, 'points' => 6, 'temps' => 1200]);
$zoe2 = array_values(array_filter($a2['json']['pions'] ?? [], fn ($p) => ($p['temps'] ?? 0) > 0 && ($p['temps'] ?? 0) !== 9000))[0] ?? null;
verifier('100 M EN 1,2 S EST IMPOSSIBLE : RAMENÉ À 3,333 S (TURBO TOUT DU LONG)',
    ($zoe2['temps'] ?? 0) === 3333, json_encode($zoe2));
$c = $jeuProf(['action' => 'course']);
verifier('LE TABLEAU LIT LES DEUX COUREURS',
    count($c['json']['karts'] ?? []) === 2 && ($c['json']['jeu']['type'] ?? '') === 'sprint',
    json_encode($c['json']['karts'] ?? null));
$jeuProf(['jeu' => 'sprint', 'secondes' => 0]);

// ══ MICRO MATH, COURU PAR LA CLASSE ═════════════════════════════════════
//
// RÉMY, 21 décembre : « on peut jouer façon jeu de plateau comme le kart ? ».
// Les rails du sprint : la position sur le circuit dans `x` et `y` (en
// milliers de pixels), les portiques passés dans `nombre`, les bonnes voies
// dans `points`, l'arrivée dans `temps` — jamais plus courte que deux
// secondes par portique.

titre('14 septies. Micro Math : une course de classe sur le relais');

$r = $jeuProf(['jeu' => 'micro', 'secondes' => 240,
               'reglages' => ['circuit' => 'stade', 'calculs' => ['tables'], 'vitesse' => 'normale', 'portiques' => 12, 'noms' => true]]);
verifier('LE PROFESSEUR LANCE MICRO MATH', ($r['json']['ok'] ?? false) === true, json_encode($r['json']));
enBase()->prepare('UPDATE classes SET jeu_debut = jeu_debut - 60, jeu_fin = jeu_fin - 60 WHERE id = ?')
    ->execute([$idDefi]);
$a = $battre($jetonZoe, ['x' => 2.345, 'y' => 3.01, 'nombre' => 5, 'points' => 4, 'temps' => 0]);
verifier('À MICRO MATH, L\'ÉLÈVE REÇOIT SA CLÉ DU RELAIS',
    is_array($a['json']['relais'] ?? null), json_encode($a['json']['relais'] ?? null));
$b = $battre($jetonYanis, ['x' => 1.2, 'y' => 0.8, 'nombre' => 12, 'points' => 10, 'temps' => 10000]);
$zoe = null; $yanis = null;
foreach (($b['json']['pions'] ?? []) as $p) {
    if (abs(($p['x'] ?? 0) - 2.345) < 0.001) { $zoe = $p; } else { $yanis = $p; }
}
verifier('LA POSITION REVIENT AU PIXEL PRÈS (2 345, 3 010) AVEC SES PORTIQUES',
    $zoe !== null && abs(($zoe['y'] ?? 0) - 3.01) < 0.001 && ($zoe['nombre'] ?? 0) === 5, json_encode($zoe));
verifier('DOUZE PORTIQUES EN 10 S EST IMPOSSIBLE : RAMENÉ À 24 S (DEUX PAR PORTIQUE)',
    ($yanis['temps'] ?? 0) === 24000, json_encode($yanis));
$c = $jeuProf(['action' => 'course']);
verifier('LE TABLEAU LIT LES DEUX VOITURES, ET LEURS PORTIQUES',
    count($c['json']['karts'] ?? []) === 2 && ($c['json']['jeu']['type'] ?? '') === 'micro'
    && in_array(5, array_column($c['json']['karts'] ?? [], 'portiques'), true),
    json_encode($c['json']['karts'] ?? null));
$jeuProf(['jeu' => 'micro', 'secondes' => 0]);

titre('14 octies. Les liens courts : quatre lettres au lieu de mille caractères');

// RÉMY, 22 décembre : « Le lien le plus court sera le mieux. » Ce que seule
// cette base peut garder : qu'un visiteur SANS COMPTE rouvre exactement ce que
// le professeur a rangé, et que le contenu — il peut porter un prénom — ne se
// lise pas en ouvrant le fichier.
$b64 = fn (array $d) => 'M2-' . rtrim(strtr(base64_encode(json_encode($d, JSON_UNESCAPED_UNICODE)), '+/', '-_'), '=');
$boite = $b64(['n' => 'Automatismes 6e — Léa', 'c' => 1, 's' => [
    ['e' => 'calc-sudoku', 'o' => ['taille' => 4]], ['e' => 'calc-add', 'q' => 12]]]);
$r = json('/teacher/lien', ['code' => $boite], $jetonNotre);
$cle = (string) ($r['json']['cle'] ?? '');
verifier('LE PROFESSEUR REÇOIT QUATRE CONSONNES', (bool) preg_match('/^[BCDFGHJKLMNPRSTVWXZ]{4}$/', $cle), json_encode($r['json']));
verifier('SANS COMPTE, LA CLÉ REND LE TRAVAIL TEL QUEL',
    (json('/lien', ['cle' => $cle])['json']['code'] ?? '') === $boite);
verifier('EN MINUSCULES AUSSI', (json('/lien', ['cle' => strtolower($cle)])['json']['code'] ?? '') === $boite);
verifier('PARTAGER DEUX FOIS LE MÊME TRAVAIL REND LA MÊME CLÉ',
    (json('/teacher/lien', ['code' => $boite], $jetonNotre)['json']['cle'] ?? '') === $cle);
$autre = json('/teacher/lien', ['code' => $b64(['n' => 'x', 's' => [['e' => 'calc-add', 'q' => 13]]])], $jetonNotre)['json']['cle'] ?? '';
verifier('UN AUTRE TRAVAIL, UNE AUTRE CLÉ', $autre !== '' && $autre !== $cle);
$inconnue = $cle === 'BCDF' ? 'BCDG' : 'BCDF';
$r = json('/lien', ['cle' => $inconnue]);
verifier('DES LETTRES FAUSSES : « lien_inconnu », et non un autre travail',
    $r['code'] === 404 && ($r['json']['error'] ?? '') === 'lien_inconnu', json_encode($r));
verifier('SANS JETON DE PROFESSEUR, ON NE RANGE RIEN', json('/teacher/lien', ['code' => $boite])['code'] === 401);
$refus = array_map(fn ($c) => json('/teacher/lien', ['code' => $c], $jetonNotre)['code'],
    ['', 'bonjour à tous', 'M2-pasdujson', $b64(['n' => 'vide', 's' => []]), 'M2-' . str_repeat('A', 60001)]);
verifier('CE QUI N\'EST PAS UN TRAVAIL NE SE RANGE PAS', $refus === [400, 400, 400, 400, 400], json_encode($refus));
$rangee = (string) enBase()->query("SELECT code FROM liens WHERE cle = '$cle'")->fetchColumn();
verifier('LE CONTENU EST CHIFFRÉ EN BASE', $rangee !== '' && !str_contains($rangee, substr($boite, 3, 40)), substr($rangee, 0, 20));

titre('12 novies bis. La ligue de la classe : cotes, duels, revanche, rappel, mur');

// RÉMY : « je sens que les élèves adorent s'affronter […] que pourrait on
// mettre en place pour "forcer" à apprendre », « Si un élève se plante, on lui
// explique comment se corriger ». Ce qui se garde ICI, et qu'aucune épreuve de
// navigateur ne peut garder : que le SERVEUR tienne les cotes, la série commune,
// le verrou de la revanche et le rappel — la tablette ne fait qu'annoncer.
//
// UNE CLASSE À PART, cinq élèves, et une seconde classe pour les cloisons : un
// décor partagé se paie toujours, et jamais là où on l'a touché.
json('/teacher/classes', ['action' => 'create', 'name' => 'La ligue'], $jetonNotre);
json('/teacher/classes', ['action' => 'create', 'name' => 'Autre ligue'], $jetonNotre);
$idLigue = (string) enBase()->query("SELECT id FROM classes WHERE name = 'La ligue'")->fetchColumn();
$idLigue2 = (string) enBase()->query("SELECT id FROM classes WHERE name = 'Autre ligue'")->fetchColumn();
json('/teacher/roster', ['classId' => $idLigue, 'action' => 'importer',
    'liste' => "Ines Lig ; ines.lig ; LIG001\nTom Lig ; tom.lig ; LIG002\nLeo Lig ; leo.lig ; LIG003\n"
             . "Sami Lig ; sami.lig ; LIG004\nEmma Lig ; emma.lig ; LIG005"], $jetonNotre);
json('/teacher/roster', ['classId' => $idLigue2, 'action' => 'importer',
    'liste' => "Paul Ail ; paul.ail ; LIG006"], $jetonNotre);
$codesLigue = ['ines' => 'LIG001', 'tom' => 'LIG002', 'leo' => 'LIG003', 'sami' => 'LIG004', 'emma' => 'LIG005'];
$jl = [];
foreach ($codesLigue as $p => $code) {
    $jl[$p] = json('/login', ['login' => "$p.lig", 'code' => $code])['json']['token'] ?? '';
}
$jPaul = json('/login', ['login' => 'paul.ail', 'code' => 'LIG006'])['json']['token'] ?? '';
verifier('les six élèves de la ligue sont entrés', count(array_filter($jl)) === 5 && $jPaul !== '');
$lg = fn (string $jeton, array $corps = []) => json('/ligue', $corps, $jeton);
$profLigue = fn (string $cid, array $corps) => json('/teacher/class',
    array_merge(['classId' => $cid], $corps), $jetonNotre);

// ── FERMÉE PAR DÉFAUT ────────────────────────────────────────────────────
verifier('LA LIGUE EST FERMÉE TANT QUE LE PROFESSEUR NE L\'A PAS OUVERTE',
    ($lg($jl['ines'])['json']['active'] ?? null) === false
    && $lg($jl['ines'], ['action' => 'defier', 'adversaireId' => 'x'])['code'] === 403);
$seanceFermee = json('/session', [], $jl['ines'])['json']['session'] ?? [];
verifier('ET LE BATTEMENT NE L\'ANNONCE PAS',
    array_key_exists('ligue', $seanceFermee) && $seanceFermee['ligue'] === null,
    json_encode($seanceFermee['ligue'] ?? 'absent'));

$r = $profLigue($idLigue, ['action' => 'ligueReglages', 'active' => true,
    'notions' => ['calc-add', 'num-relatifs-addition', '<script>', 'calc-add']]);
verifier('LE PROFESSEUR L\'OUVRE ET CHOISIT SES NOTIONS — sans doublon ni identifiant étrange',
    ($r['json']['ligue']['active'] ?? false) === true
    && ($r['json']['ligue']['notions'] ?? []) === ['calc-add', 'num-relatifs-addition'],
    json_encode($r['json']));
verifier('ET IL LES RELIT TELLES QU\'IL LES A RANGÉES',
    ($profLigue($idLigue, ['action' => 'ligueReglages'])['json']['ligue']['notions'] ?? []) === ['calc-add', 'num-relatifs-addition']);
$profLigue($idLigue2, ['action' => 'ligueReglages', 'active' => true, 'notions' => ['calc-add']]);
verifier('UN AUTRE PROFESSEUR NE TOUCHE PAS À SA LIGUE',
    json('/teacher/class', ['classId' => $idLigue, 'action' => 'ligueReglages', 'active' => false], $jetonAutre)['code'] === 404
    && json('/teacher/class', ['classId' => $idLigue, 'action' => 'ligueMur'], $jetonAutre)['code'] === 404);
verifier('LE BATTEMENT DE L\'ÉLÈVE DIT QUE LA LIGUE EST OUVERTE',
    (json('/session', [], $jl['ines'])['json']['session']['ligue']['active'] ?? false) === true);

// ── MA LIGUE ─────────────────────────────────────────────────────────────
$etat = $lg($jl['ines'])['json'];
$ids = []; $prenoms = [];
foreach ($jl as $p => $j) {
    $moi = $lg($j)['json']['moi'] ?? [];
    $ids[$p] = $moi['id'] ?? '';
    $prenoms[$p] = $moi['prenom'] ?? '';
}
$nomDe = array_flip($ids);
verifier('TOUT LE MONDE PART DE 1 000, EN BRONZE',
    ($etat['moi']['cote'] ?? 0) === 1000 && ($etat['moi']['division'] ?? '') === 'bronze', json_encode($etat['moi'] ?? null));
$proposes = array_column($etat['adversaires'] ?? [], 'id');
verifier('TROIS ADVERSAIRES À SA MESURE, TOUS DE SA CLASSE, JAMAIS LUI',
    count($proposes) === 3 && !in_array($ids['ines'], $proposes, true)
    && !array_diff($proposes, array_values($ids)), json_encode($proposes));
$b = $nomDe[$proposes[0]];                       // son premier adversaire proposé
$horsMesure = $nomDe[array_values(array_diff(array_values($ids), $proposes, [$ids['ines']]))[0]];

verifier('ON NE DÉFIE PAS QUELQU\'UN HORS DE SA MESURE',
    $lg($jl['ines'], ['action' => 'defier', 'adversaireId' => $ids[$horsMesure]])['code'] === 403);
verifier('UN ÉLÈVE D\'UNE AUTRE CLASSE NE PEUT PAS DÉFIER',
    $lg($jPaul, ['action' => 'defier', 'adversaireId' => $ids['ines']])['code'] === 404);
verifier('ET IL NE VOIT PAS LES ÉLÈVES DE L\'AUTRE CLASSE',
    ($lg($jPaul)['json']['adversaires'] ?? ['?']) === []);

// ── UN DUEL : LA MÊME SÉRIE POUR LES DEUX ───────────────────────────────
$r = $lg($jl['ines'], ['action' => 'defier', 'adversaireId' => $ids[$b]]);
$duel = $r['json']['duel'] ?? [];
$vuParB = $lg($jl[$b], ['action' => 'duel', 'duelId' => $duel['id'] ?? ''])['json']['duel'] ?? [];
verifier('UN DUEL EST CRÉÉ AU SERVEUR, AVEC CINQ QUESTIONS D\'UNE NOTION DE LA CLASSE',
    count($duel['serie'] ?? []) === 5 && in_array($duel['notion'] ?? '', ['calc-add', 'num-relatifs-addition'], true),
    json_encode($duel['serie'] ?? null));
verifier('LES DEUX JOUEURS REÇOIVENT LA MÊME SÉRIE',
    ($duel['serie'] ?? 1) === ($vuParB['serie'] ?? 2) && strlen((string) ($duel['serie'][0]['graine'] ?? '')) >= 8);
verifier('UN ÉLÈVE D\'UNE AUTRE CLASSE NE PEUT PAS LIRE LE DUEL',
    $lg($jPaul, ['action' => 'duel', 'duelId' => $duel['id'] ?? ''])['code'] === 404);
verifier('NI UN CAMARADE QUI N\'Y JOUE PAS',
    $lg($jl[$horsMesure], ['action' => 'duel', 'duelId' => $duel['id'] ?? ''])['code'] === 404);
verifier('DÉFIER DEUX FOIS LE MÊME REND LE MÊME DUEL',
    ($lg($jl['ines'], ['action' => 'defier', 'adversaireId' => $ids[$b]])['json']['duel']['id'] ?? '') === ($duel['id'] ?? '-'));
verifier('ET LE DUEL ATTEND L\'ADVERSAIRE DANS SON BATTEMENT',
    (json('/session', [], $jl[$b])['json']['session']['ligue']['aJouer'] ?? 0) === 1);

$toutJuste = array_fill(0, 5, ['juste' => true, 'donnee' => 1]);
// UN RÉSULTAT IMPOSSIBLE EST BORNÉ : neuf bonnes sur cinq, en cinq millièmes.
$r = $lg($jl['ines'], ['action' => 'resultat', 'duelId' => $duel['id'], 'bonnes' => 9, 'ms' => 5,
    'reponses' => $toutJuste]);
verifier('UN RÉSULTAT IMPOSSIBLE EST BORNÉ : 5 au plus, et pas moins de 0,6 s par question',
    ($r['json']['duel']['moi']['bonnes'] ?? 0) === 5 && ($r['json']['duel']['moi']['ms'] ?? 0) === 3000,
    json_encode($r['json']['duel']['moi'] ?? $r['json']));
$r = $lg($jl['ines'], ['action' => 'resultat', 'duelId' => $duel['id'],
    'bonnes' => 0, 'ms' => 99999, 'reponses' => []]);
verifier('UN MÊME JOUEUR NE PEUT PAS ENVOYER DEUX FOIS SON RÉSULTAT', $r['code'] === 409, (string) $r['code']);

$vuParB = $lg($jl[$b], ['action' => 'duel', 'duelId' => $duel['id']])['json']['duel'] ?? [];
verifier('L\'ADVERSAIRE VOIT LE FANTÔME : « a déjà joué, 5 sur 5 », sans les réponses données',
    ($vuParB['lui']['bonnes'] ?? 0) === 5 && !isset($vuParB['lui']['reponses'][0]['donnee']),
    json_encode($vuParB['lui'] ?? null));

$repB = [['juste' => true, 'donnee' => 0], ['juste' => false, 'donnee' => 2], ['juste' => true, 'donnee' => 3],
         ['juste' => false, 'donnee' => 0], ['juste' => true, 'donnee' => 1]];
$r = $lg($jl[$b], ['action' => 'resultat', 'duelId' => $duel['id'], 'bonnes' => 5, 'ms' => 9000, 'reponses' => $repB]);
verifier('B ANNONCE 5 AVEC DEUX CROIX : LE SERVEUR COMPTE 3',
    ($r['json']['duel']['moi']['bonnes'] ?? 0) === 3, json_encode($r['json']['duel']['moi'] ?? null));
verifier('LES DEUX ONT JOUÉ : LE DUEL EST JUGÉ, B A PERDU',
    ($r['json']['duel']['statut'] ?? '') === 'fini' && ($r['json']['duel']['gagne'] ?? '') === 'lui');
// L'ELO : deux cotes de 1 000, K = 24 → le gagnant prend 12, le perdant les perd.
$ci = $lg($jl['ines'])['json']['moi']['cote'] ?? 0;
$cb = $lg($jl[$b])['json']['moi']['cote'] ?? 0;
verifier('LA COTE ELO EST JUSTE APRÈS LE DUEL : 1 012 et 988', $ci === 1012 && $cb === 988, "$ci / $cb");

// ── LE RAPPEL ────────────────────────────────────────────────────────────
$etatB = $lg($jl[$b])['json'];
verifier('SES DEUX QUESTIONS RATÉES SONT RANGÉES POUR DANS DEUX JOURS',
    ($etatB['rappels']['attente'] ?? 0) === 2 && ($etatB['rappels']['echus'] ?? -1) === 0,
    json_encode($etatB['rappels'] ?? null));

// ── LA REVANCHE SE MÉRITE ────────────────────────────────────────────────
$rev = $etatB['revanches'][0] ?? [];
verifier('LE PERDANT A UNE REVANCHE VERROUILLÉE, SUR LA NOTION DE SA PREMIÈRE QUESTION RATÉE',
    ($rev['ouverte'] ?? true) === false && ($rev['adversaire']['id'] ?? '') === $ids['ines']
    && ($rev['notion'] ?? '') === ($duel['serie'][1]['ex'] ?? '-'), json_encode($rev));
// LE MOTIF EST EXIGÉ, ET PAS SEULEMENT LE 403. La première écriture ne
// regardait que le code : MESURÉ par `tools/epreuveTombe.mjs`, le verrou retiré,
// elle restait verte — B, à 988, n'a plus Ines (1 012) parmi ses trois plus
// proches, et c'est « pas à ta mesure » qui refusait à la place du verrou.
$redefi = $lg($jl[$b], ['action' => 'defier', 'adversaireId' => $ids['ines']]);
verifier('LE VERROU TIENT : IL NE PEUT PAS REDÉFIER SON VAINQUEUR',
    $redefi['code'] === 403 && ($redefi['json']['error'] ?? '') === 'revanche_verrouillee',
    $redefi['code'] . ' ' . ($redefi['json']['error'] ?? ''));
$avantEntr = $lg($jl[$b], ['action' => 'revanche', 'revancheId' => $rev['id'] ?? '']);
verifier('NI DEMANDER SA REVANCHE AVANT L\'ENTRAÎNEMENT',
    $avantEntr['code'] === 403 && ($avantEntr['json']['error'] ?? '') === 'revanche_verrouillee');
$jetonNeuf = json('/login', ['login' => "$b.lig", 'code' => $codesLigue[$b]])['json']['token'] ?? '';
verifier('LE VERROU EST AU SERVEUR : IL TIENT APRÈS UNE RECONNEXION',
    $jetonNeuf !== '' && ($lg($jetonNeuf)['json']['revanches'][0]['ouverte'] ?? true) === false);

$entrainer = function (bool $juste, ?int $q = null, bool $attendre = true) use ($lg, $jl, $b, $rev) {
    // LE SERVEUR EXIGE 1,2 s ENTRE DEUX RÉPONSES : on efface la trace plutôt
    // que de dormir, sauf quand c'est précisément cela qu'on mesure.
    if ($attendre) enBase()->prepare('UPDATE ligue_revanches SET dernier = NULL WHERE id = ?')->execute([$rev['id']]);
    $etat = $lg($jl[$b])['json']['revanches'][0] ?? null;
    return $lg($jl[$b], ['action' => 'entrainement', 'revancheId' => $rev['id'], 'juste' => $juste,
        'question' => $q ?? ($etat['question']['n'] ?? 0)]);
};
$r1 = $entrainer(true);
$r2 = $entrainer(true);
verifier('DEUX BONNES RÉPONSES : 2 DE SUITE, TOUJOURS VERROUILLÉ',
    ($r2['json']['revanche']['serie'] ?? 0) === 2 && ($r2['json']['revanche']['ouverte'] ?? true) === false,
    json_encode($r2['json']));
verifier('CHAQUE QUESTION D\'ENTRAÎNEMENT EST NEUVE (graine du serveur, rang qui avance)',
    ($r1['json']['revanche']['question']['n'] ?? 0) === 1 && ($r2['json']['revanche']['question']['n'] ?? 0) === 2
    && str_starts_with((string) ($r2['json']['revanche']['question']['graine'] ?? ''), 'rv'));
$trop = $lg($jl[$b], ['action' => 'entrainement', 'revancheId' => $rev['id'], 'juste' => true, 'question' => 2]);
verifier('UNE RÉPONSE PLUS RAPIDE QU\'UNE LECTURE EST REFUSÉE', $trop['code'] === 429, (string) $trop['code']);
$re = $entrainer(true, 1);
verifier('UNE RÉPONSE RENVOYÉE (ancienne question) NE COMPTE PAS DEUX FOIS',
    ($re['json']['ignore'] ?? false) === true && ($re['json']['revanche']['serie'] ?? 0) === 2);
$r3 = $entrainer(false);
verifier('UNE ERREUR REMET LA SÉRIE À ZÉRO', ($r3['json']['revanche']['serie'] ?? -1) === 0
    && ($r3['json']['revanche']['ouverte'] ?? true) === false, json_encode($r3['json']));
$entrainer(true); $entrainer(true);
$coteAvant = $lg($jl[$b])['json']['moi']['cote'] ?? 0;
$r6 = $entrainer(true);
verifier('TROIS DE SUITE DÉCLARÉS : LA REVANCHE S\'OUVRE', ($r6['json']['revanche']['ouverte'] ?? false) === true,
    json_encode($r6['json']));
verifier('ET L\'ENTRAÎNEMENT RÉUSSI REND 6 POINTS DE COTE',
    ($lg($jl[$b])['json']['moi']['cote'] ?? 0) === $coteAvant + 6, $coteAvant . ' → ' . ($lg($jl[$b])['json']['moi']['cote'] ?? 0));

// ── LE RAPPEL ENTRE DANS LE DUEL SUIVANT ────────────────────────────────
enBase()->prepare('UPDATE ligue_rappels SET echeance = ? WHERE student_id = ?')->execute([time() - 60, $ids[$b]]);
verifier('DEUX JOURS PLUS TARD, SES DEUX RAPPELS SONT ÉCHUS',
    ($lg($jl[$b])['json']['rappels']['echus'] ?? 0) === 2);
$r = $lg($jl[$b], ['action' => 'revanche', 'revancheId' => $rev['id']]);
$duel2 = $r['json']['duel'] ?? [];
$rappelPlace = array_values(array_filter($duel2['serie'] ?? [], fn ($s) => ($s['pour'] ?? '') === $ids[$b]));
$premierRate = $duel['serie'][1] ?? [];
verifier('LA REVANCHE CRÉE UN DUEL CONTRE LE MÊME ADVERSAIRE',
    ($duel2['adversaire']['id'] ?? '') === $ids['ines'] && ($duel2['revancheDe'] ?? '') === ($duel['id'] ?? '-'));
verifier('LE RAPPEL ENTRE DANS LE DUEL SUIVANT : UNE QUESTION, LA PLUS ANCIENNE, À LA 2ᵉ PLACE',
    count($rappelPlace) === 1 && ($duel2['serie'][1]['pour'] ?? '') === $ids[$b],
    json_encode($duel2['serie'] ?? null));
verifier('ET C\'EST LA MÊME QUESTION QUE CELLE QU\'IL AVAIT RATÉE (même spec)',
    in_array([$rappelPlace[0]['ex'] ?? '', $rappelPlace[0]['graine'] ?? '', $rappelPlace[0]['n'] ?? -1],
        [[$duel['serie'][1]['ex'], $duel['serie'][1]['graine'], $duel['serie'][1]['n']],
         [$duel['serie'][3]['ex'], $duel['serie'][3]['graine'], $duel['serie'][3]['n']]], true));
verifier('LA REVANCHE EST CONSOMMÉE : ELLE NE SE REDEMANDE PAS',
    $lg($jl[$b], ['action' => 'revanche', 'revancheId' => $rev['id']])['code'] === 404);
$lg($jl[$b], ['action' => 'resultat', 'duelId' => $duel2['id'], 'ms' => 7000, 'reponses' => $toutJuste]);
$lg($jl['ines'], ['action' => 'resultat', 'duelId' => $duel2['id'], 'ms' => 7000,
    'reponses' => [['juste' => true], ['juste' => false], ['juste' => true], ['juste' => false], ['juste' => false]]]);
$solde = (int) enBase()->query("SELECT COUNT(*) FROM ligue_rappels WHERE student_id = '" . $ids[$b] . "' AND solde_le IS NOT NULL")->fetchColumn();
verifier('LA QUESTION DE RAPPEL RÉUSSIE EST SOLDÉE, L\'AUTRE ATTEND SON TOUR',
    $solde === 1 && ($lg($jl[$b])['json']['rappels']['attente'] ?? 0) === 1);

// ── UN DUEL NON JOUÉ EN 48 H EXPIRE, SANS TOUCHER AUX COTES ─────────────
// UN TROISIÈME LARRON, QUI N'A PAS ENCORE JOUÉ : ni Ines, ni son adversaire.
$c = array_values(array_diff(['sami', 'emma', 'leo', 'tom'], [$b]))[0];
$autre = array_values(array_filter(array_column($lg($jl[$c])['json']['adversaires'] ?? [], 'id'),
    fn ($id) => $id !== $ids['ines'] && $id !== $ids[$b]))[0] ?? '';
$d3 = $lg($jl[$c], ['action' => 'defier', 'adversaireId' => $autre])['json']['duel'] ?? [];
$lg($jl[$c], ['action' => 'resultat', 'duelId' => $d3['id'] ?? '', 'ms' => 8000, 'reponses' => $toutJuste]);
enBase()->prepare('UPDATE ligue_duels SET expire = ? WHERE id = ?')->execute([time() - 1, $d3['id'] ?? '']);
$nomAutre = $nomDe[$autre] ?? 'emma';
$r = $lg($jl[$nomAutre], ['action' => 'resultat', 'duelId' => $d3['id'] ?? '', 'ms' => 8000, 'reponses' => []]);
verifier('UN DUEL NON JOUÉ EN 48 H EXPIRE', $r['code'] === 410, (string) $r['code']);
verifier('ET LES COTES N\'ONT PAS BOUGÉ',
    ($lg($jl[$c])['json']['moi']['cote'] ?? 0) === 1000 && ($lg($jl[$nomAutre])['json']['moi']['cote'] ?? 0) === 1000);

// ── LE MUR NE MÉLANGE PAS LES DIVISIONS ─────────────────────────────────
enBase()->prepare('UPDATE ligue_joueurs SET cote = 1250, duels = 3 WHERE id = ?')->execute([$ids[$c]]);
enBase()->prepare('UPDATE ligue_joueurs SET cote = 1150, duels = 2 WHERE id = ?')->execute([$ids[$nomAutre]]);
$mur = $profLigue($idLigue, ['action' => 'ligueMur'])['json'];
$melange = [];
foreach (['or' => [1200, 99999], 'argent' => [1100, 1199], 'bronze' => [0, 1099]] as $div => [$bas, $haut]) {
    foreach ($mur['divisions'][$div] ?? [] as $l) {
        if ($l['cote'] < $bas || $l['cote'] > $haut) $melange[] = "$div:{$l['prenom']}={$l['cote']}";
    }
}
verifier('LE MUR NE MÉLANGE PAS LES DIVISIONS : CHACUNE NE MONTRE QUE LES SIENS',
    !$melange && count($mur['divisions']['or'] ?? []) === 1 && count($mur['divisions']['argent'] ?? []) === 1,
    $melange ? implode(', ', $melange) : json_encode($mur['divisions'] ?? null));
verifier('IL MONTRE DES PRÉNOMS SEULS, DÉCHIFFRÉS',
    ($mur['divisions']['or'][0]['prenom'] ?? '') === $prenoms[$c] && $prenoms[$c] !== '', json_encode($mur['divisions']['or'] ?? null));
$lignes = array_map(fn ($f) => ($f['nul'] ? 'nul' : $f['gagnant'] . ' bat ' . $f['perdant'])
    . " {$f['bonnesG']}–{$f['bonnesP']}" . ($f['revanche'] ? ' (revanche)' : ''), $mur['fil'] ?? []);
verifier('AUJOURD\'HUI : LES DEUX DUELS, ET LA REVANCHE GAGNÉE',
    in_array($prenoms['ines'] . ' bat ' . $prenoms[$b] . ' 5–3', $lignes, true)
    && in_array($prenoms[$b] . ' bat ' . $prenoms['ines'] . ' 5–2 (revanche)', $lignes, true), json_encode($lignes, JSON_UNESCAPED_UNICODE));
verifier('ET LE COMPTE DES QUESTIONS RATÉES REVUES', ($mur['revues'] ?? 0) === 1 && ($mur['entrainements'] ?? 0) === 1,
    json_encode([$mur['revues'] ?? null, $mur['entrainements'] ?? null]));

titre('12 novies ter. La ligue : la manche, toute la salle d\'un coup');

// RÉMY : « je suis souvent en salle informatique avec 15 ou 25 élèves. Je peux
// lancer une ligue avec tout le monde ? », « je travaille par demi groupe ».
// UNE CLASSE À ELLE, sept élèves dont deux restés chez eux, et Paul, d'une
// autre classe, en ligne lui aussi : la cloison se mesure là où elle peut fuir.
// Les règles pures (`ligueCleDePaire`) et la lecture d'un duel, ici, de ce côté.
require_once $API . '/lib/ligue.php';
json('/teacher/classes', ['action' => 'create', 'name' => 'Manche'], $jetonNotre);
$idManche = (string) enBase()->query("SELECT id FROM classes WHERE name = 'Manche'")->fetchColumn();
$nomsManche = ['ana' => 'Ana', 'bob' => 'Bob', 'cyd' => 'Cyd', 'dan' => 'Dan', 'eve' => 'Eve', 'fay' => 'Fay', 'gus' => 'Gus'];
$liste = '';
$k = 10;
foreach ($nomsManche as $l => $p) $liste .= "$p Man ; $l.man ; MAN0" . ($k++) . "\n";
json('/teacher/roster', ['classId' => $idManche, 'action' => 'importer', 'liste' => trim($liste)], $jetonNotre);
$jm = []; $k = 10;
foreach ($nomsManche as $l => $p) $jm[$l] = json('/login', ['login' => "$l.man", 'code' => 'MAN0' . ($k++)])['json']['token'] ?? '';
verifier('les sept élèves de la classe « Manche » sont entrés', count(array_filter($jm)) === 7);
$profLigue($idManche, ['action' => 'ligueReglages', 'active' => true, 'notions' => ['calc-add']]);
$idM = [];
foreach ($jm as $l => $j) $idM[$l] = $lg($j)['json']['moi']['id'] ?? '';
$deM = array_flip($idM);
$prenomDe = fn ($id) => ($nomsManche[$deM[$id] ?? ''] ?? '?') . ' Man';
// FAY ET GUS SONT RESTÉS CHEZ EUX : vus hier. Les cinq autres, et Paul, à l'instant.
enBase()->prepare("UPDATE students SET last_seen_at = '2000-01-01 00:00:00' WHERE id IN (?, ?)")->execute([$idM['fay'], $idM['gus']]);
enBase()->prepare("UPDATE students SET last_seen_at = datetime('now') WHERE class_id = ? AND id NOT IN (?, ?)")
    ->execute([$idManche, $idM['fay'], $idM['gus']]);
enBase()->prepare("UPDATE students SET last_seen_at = datetime('now') WHERE class_id = ?")->execute([$idLigue2]);
$manche = fn (array $corps = []) => $profLigue($idManche, array_merge(['action' => 'ligueManche'], $corps))['json'];
$duelsDeLaManche = function (string $mid) {
    $q = enBase()->prepare('SELECT * FROM ligue_duels WHERE manche_id = ? ORDER BY fantome_de IS NOT NULL, cree, id');
    $q->execute([$mid]);
    return $q->fetchAll(PDO::FETCH_ASSOC);
};

verifier('AVANT LA PREMIÈRE MANCHE : rien en cours, et le professeur voit cinq élèves en ligne',
    ($m0 = $manche())['manche'] === null && ($m0['enLigne'] ?? 0) === 5, json_encode($m0));
verifier('UN AUTRE PROFESSEUR NE LANCE PAS LA MANCHE DE CETTE CLASSE',
    json('/teacher/class', ['classId' => $idManche, 'action' => 'ligueManche', 'quoi' => 'lancer'], $jetonAutre)['code'] === 404);
$m1 = $manche(['quoi' => 'lancer']);
$mid1 = (string) ($m1['manche']['id'] ?? '');
$d1 = $duelsDeLaManche($mid1);
$apparies = array_merge(array_column($d1, 'a_id'), array_column($d1, 'b_id'));
$seul1 = (string) enBase()->query("SELECT seul_id FROM ligue_manches WHERE id = '$mid1'")->fetchColumn();
verifier('LA MANCHE APPARIE LES CINQ EN LIGNE : deux paires et un seul, chacun une fois',
    count($d1) === 2 && count(array_unique($apparies)) === 4 && $seul1 !== '' && !in_array($seul1, $apparies, true)
    && !array_diff(array_merge($apparies, [$seul1]), [$idM['ana'], $idM['bob'], $idM['cyd'], $idM['dan'], $idM['eve']]),
    json_encode(array_map($prenomDe, array_merge($apparies, [$seul1]))));
verifier('FAY ET GUS, QUI NE SONT PAS LÀ, NE SONT APPARIÉS À PERSONNE',
    !in_array($idM['fay'], $apparies, true) && !in_array($idM['gus'], $apparies, true) && $seul1 !== $idM['fay'] && $seul1 !== $idM['gus']);
verifier('PAUL, D\'UNE AUTRE CLASSE, EN LIGNE LUI AUSSI, N\'Y ENTRE PAS',
    !in_array($ids['tom'] ?? '-', $apparies, true)
    && (json('/session', [], $jPaul)['json']['session']['ligue']['manche'] ?? null) === null
    && $lg($jPaul, ['action' => 'duel', 'duelId' => $d1[0]['id'] ?? ''])['code'] === 404);
verifier('L\'AVANCEMENT : « Manche 1 · 0 duel sur 3 », le fantôme attendu compté d\'avance',
    ($m1['manche']['numero'] ?? 0) === 1 && ($m1['manche']['joues'] ?? -1) === 0 && ($m1['manche']['total'] ?? 0) === 3
    && ($m1['manche']['attente'] ?? '') === $prenomDe($seul1) && count($m1['manche']['pasFini'] ?? []) === 4,
    json_encode($m1['manche'] ?? null, JSON_UNESCAPED_UNICODE));
$encore = $manche(['quoi' => 'lancer']);
verifier('UNE SEULE MANCHE À LA FOIS : la relancer est refusé, et le dit',
    ($encore['manche']['id'] ?? '') === $mid1 && str_contains((string) ($encore['dit'] ?? ''), 'déjà en cours')
    && (int) enBase()->query("SELECT COUNT(*) FROM ligue_manches WHERE class_id = '$idManche'")->fetchColumn() === 1);

// ── CHACUN REÇOIT SON DUEL PAR LE BATTEMENT ─────────────────────────────
[$x1, $y1] = [$deM[$d1[0]['a_id']], $deM[$d1[0]['b_id']]];
[$x2, $y2] = [$deM[$d1[1]['a_id']], $deM[$d1[1]['b_id']]];
$s1 = $deM[$seul1];
$bat = fn (string $l) => json('/session', [], $jm[$l])['json']['session']['ligue']['manche'] ?? null;
$bx = $bat($x1);
verifier('LE BATTEMENT APPORTE SON DUEL À CHACUN, avec le prénom de l\'adversaire',
    ($bx['duelId'] ?? '') === $d1[0]['id'] && ($bx['adversaire'] ?? '') === $prenomDe($idM[$y1])
    && ($bx['numero'] ?? 0) === 1 && ($bx['joue'] ?? true) === false, json_encode($bx, JSON_UNESCAPED_UNICODE));
verifier('ET À CELUI QUI EST SEUL : « tu attends le fantôme d\'un camarade »',
    ($b = $bat($s1)) !== null && ($b['attente'] ?? false) === true && array_key_exists('duelId', $b) && $b['duelId'] === null,
    json_encode($b));
verifier('FAY, ABSENTE, N\'A PAS DE MANCHE DANS SON BATTEMENT', $bat('fay') === null);

// ── LE FANTÔME ARRIVE AU PREMIER RÉSULTAT ───────────────────────────────
$lg($jm[$x1], ['action' => 'resultat', 'duelId' => $d1[0]['id'], 'ms' => 8000, 'reponses' => $toutJuste]);
$bs = $bat($s1);
$fant = $bs && $bs['duelId'] ? ligueDuel((string) $bs['duelId']) : null;
verifier('UN DUEL EST RENDU : LE SEUL REÇOIT LE FANTÔME DE CELUI QUI VIENT DE JOUER',
    ($bs['fantome'] ?? false) === true && ($bs['adversaire'] ?? '') === $prenomDe($idM[$x1])
    && $fant && $fant['fantome_de'] === $d1[0]['id'] && $fant['b_id'] === $idM[$x1], json_encode($bs, JSON_UNESCAPED_UNICODE));
$vuFant = $lg($jm[$s1], ['action' => 'duel', 'duelId' => $bs['duelId'] ?? ''])['json']['duel'] ?? [];
verifier('MÊME SÉRIE, MÊMES RÉPONSES, MÊME TEMPS QUE LE DUEL DU CAMARADE',
    ($vuFant['serie'] ?? 1) === json_decode((string) $d1[0]['serie'], true) && ($vuFant['lui']['bonnes'] ?? 0) === 5
    && ($vuFant['lui']['ms'] ?? 0) === 8000 && ($vuFant['fantome'] ?? false) === true, json_encode($vuFant['lui'] ?? null));
$coteX1 = $lg($jm[$x1])['json']['moi'] ?? [];
$r = $lg($jm[$s1], ['action' => 'resultat', 'duelId' => $bs['duelId'] ?? '', 'ms' => 9000,
    'reponses' => [['juste' => true], ['juste' => true], ['juste' => false], ['juste' => true], ['juste' => false]]]);
verifier('LE SEUL JOUE CONTRE LE FANTÔME ET PERD 3 À 5 : SA COTE BOUGE (−12)',
    ($r['json']['duel']['gagne'] ?? '') === 'lui' && ($lg($jm[$s1])['json']['moi']['cote'] ?? 0) === 988,
    json_encode([$r['json']['duel']['gagne'] ?? null, $lg($jm[$s1])['json']['moi']['cote'] ?? null]));
$apresX1 = $lg($jm[$x1])['json'];
verifier('… MAIS PAS CELLE DU CAMARADE DONT ON A PRIS LE FANTÔME : ni cote, ni duel compté',
    ($apresX1['moi']['cote'] ?? 0) === ($coteX1['cote'] ?? -1) && ($apresX1['moi']['duels'] ?? -1) === ($coteX1['duels'] ?? -2),
    json_encode([$coteX1, $apresX1['moi'] ?? null]));
verifier('ET CE DUEL N\'APPARAÎT PAS DANS SA LIGUE À LUI',
    !in_array($bs['duelId'] ?? '-', array_merge(array_column($apresX1['duels'] ?? [], 'id'), array_column($apresX1['recents'] ?? [], 'id')), true));
$lg($jm[$y1], ['action' => 'resultat', 'duelId' => $d1[0]['id'], 'ms' => 8000,
    'reponses' => [['juste' => true], ['juste' => false], ['juste' => true], ['juste' => true], ['juste' => true]]]);
$av = $manche()['manche'] ?? [];
verifier('LE PROFESSEUR VOIT L\'AVANCEMENT : 2 duels sur 3, et qui n\'a pas fini',
    ($av['joues'] ?? 0) === 2 && ($av['total'] ?? 0) === 3 && array_key_exists('attente', $av) && $av['attente'] === null
    && $av['pasFini'] === [$prenomDe($idM[$x2]), $prenomDe($idM[$y2])], json_encode($av, JSON_UNESCAPED_UNICODE));
$murM = $profLigue($idManche, ['action' => 'ligueMur'])['json'];
verifier('LE MUR ANNONCE LA MANCHE EN COURS ET SES RÉSULTATS',
    ($murM['manche']['numero'] ?? 0) === 1 && ($murM['manche']['enCours'] ?? false) === true
    && count(array_filter($murM['fil'] ?? [], fn ($f) => ($f['fantome'] ?? null) === $prenomDe($idM[$x1]))) === 1,
    json_encode($murM['fil'] ?? null, JSON_UNESCAPED_UNICODE));

// ── TERMINER : LES NON JOUÉS EXPIRENT SANS TOUCHER AUX COTES ────────────
$lg($jm[$x2], ['action' => 'resultat', 'duelId' => $d1[1]['id'], 'ms' => 8000, 'reponses' => $toutJuste]);
$fin = $manche(['quoi' => 'terminer'])['manche'] ?? [];
$p2 = ligueDuel((string) $d1[1]['id']);
verifier('« TERMINER LA MANCHE » : le duel non joué expire, la manche est close',
    ($fin['enCours'] ?? true) === false && ($p2['statut'] ?? '') === 'expire', json_encode([$fin['enCours'] ?? null, $p2['statut'] ?? null]));
verifier('ET LES COTES DES DEUX JOUEURS N\'ONT PAS BOUGÉ',
    ($lg($jm[$x2])['json']['moi']['cote'] ?? 0) === 1000 && ($lg($jm[$y2])['json']['moi']['cote'] ?? 0) === 1000);
verifier('CELUI QUI N\'AVAIT PAS JOUÉ NE PEUT PLUS RENDRE SON DUEL',
    $lg($jm[$y2], ['action' => 'resultat', 'duelId' => $d1[1]['id'], 'ms' => 8000, 'reponses' => $toutJuste])['code'] === 410);
verifier('LE BATTEMENT NE L\'ANNONCE PLUS', $bat($y2) === null);

// ── MANCHE 2 : D'AUTRES PAIRES ──────────────────────────────────────────
// FAY EST REDEVENUE « EN LIGNE » : son battement, demandé plus haut pour
// vérifier qu'elle n'avait pas de manche, a écrit `last_seen_at` comme celui
// d'un vrai élève. On la renvoie chez elle.
enBase()->prepare("UPDATE students SET last_seen_at = '2000-01-01 00:00:00' WHERE id IN (?, ?)")->execute([$idM['fay'], $idM['gus']]);
enBase()->prepare("UPDATE students SET last_seen_at = datetime('now') WHERE class_id = ? AND id NOT IN (?, ?)")
    ->execute([$idManche, $idM['fay'], $idM['gus']]);
// LES COTES REMISES À ÉGALITÉ, comme au premier cours : c'est le cas où le
// tirage du jour redonnerait EXACTEMENT les paires de la manche 1. Sans cela,
// les cotes de la manche 1 suffisent à changer les paires, et l'épreuve ne
// distinguerait pas un serveur qui évite d'un serveur qui n'évite rien.
enBase()->prepare('UPDATE ligue_joueurs SET cote = 1000 WHERE class_id = ?')->execute([$idManche]);
// LA MANCHE 2 EST LANCÉE « OUVERTE D'OFFICE ». Rémy, à « un bandeau, ou le
// duel qui s'impose ? » : « au choix ». La manche 1 ne l'était pas.
$m2 = $manche(['quoi' => 'lancer', 'imposer' => true]);
$mid2 = (string) ($m2['manche']['id'] ?? '');
$d2 = $duelsDeLaManche($mid2);
$vuImpose = $bat($deM[$d2[0]['a_id']] ?? '');
verifier('LE CHOIX « OUVRIR LE DUEL TOUT DE SUITE » ARRIVE CHEZ L\'ÉLÈVE',
    ($vuImpose['imposer'] ?? null) === true && ($vuImpose['duelId'] ?? '') !== '', json_encode($vuImpose));
verifier('ET LA MANCHE 1, LANCÉE SANS LUI, NE L\'IMPOSAIT PAS',
    (int) enBase()->query("SELECT COALESCE(imposer, 0) FROM ligue_manches WHERE id = '$mid1'")->fetchColumn() === 0);
$avant = array_map(fn ($d) => ligueCleDePaire($d['a_id'], $d['b_id']), $d1);
$remises = array_filter($d2, fn ($d) => in_array(ligueCleDePaire($d['a_id'], $d['b_id']), $avant, true));
$seul2 = (string) enBase()->query("SELECT seul_id FROM ligue_manches WHERE id = '$mid2'")->fetchColumn();
verifier('LA MANCHE 2 NE REMET ENSEMBLE AUCUNE PAIRE DE LA MANCHE 1',
    ($m2['manche']['numero'] ?? 0) === 2 && count($d2) === 2 && !$remises,
    json_encode(array_map(fn ($d) => $prenomDe($d['a_id']) . '-' . $prenomDe($d['b_id']), $d2)));
verifier('ET CELUI QUI ÉTAIT SEUL NE L\'EST PAS DEUX FOIS DE SUITE', $seul2 !== '' && $seul2 !== $seul1,
    $prenomDe($seul1) . ' puis ' . $prenomDe($seul2));
// PAS LE PREMIER VENU : les paires sont tirées au sort, et le premier camarade
// proposé est parfois celui qui vient de battre l'élève en manche 1. Le verrou
// de la revanche refuse alors (403), à raison, et l'épreuve tombait une fois
// de temps en temps sur un serveur sain.
$vueLibre = $lg($jm[$deM[$d2[0]['a_id']]])['json'];
$verrous = array_map(fn ($r) => $r['adversaire']['id'], array_filter($vueLibre['revanches'] ?? [], fn ($r) => !$r['ouverte']));
$libre = array_values(array_filter($vueLibre['adversaires'] ?? [], fn ($a) => !in_array($a['id'], $verrous, true)))[0]['id'] ?? '';
verifier('LES DÉFIS LIBRES RESTENT POSSIBLES PENDANT LA MANCHE',
    $lg($jm[$deM[$d2[0]['a_id']]], ['action' => 'defier', 'adversaireId' => $libre])['code'] === 200);
foreach ($d2 as $d) {
    foreach (['a_id', 'b_id'] as $c) {
        $lg($jm[$deM[$d[$c]]], ['action' => 'resultat', 'duelId' => $d['id'], 'ms' => 8000, 'reponses' => $toutJuste]);
    }
}
$bs2 = $bat($deM[$seul2]);
$lg($jm[$deM[$seul2]], ['action' => 'resultat', 'duelId' => $bs2['duelId'] ?? '', 'ms' => 9500, 'reponses' => $toutJuste]);
$fin2 = $manche()['manche'] ?? [];
verifier('QUAND TOUS SES DUELS SONT JOUÉS, LA MANCHE SE TERMINE SEULE',
    ($fin2['id'] ?? '') === $mid2 && ($fin2['enCours'] ?? true) === false && ($fin2['joues'] ?? 0) === 3,
    json_encode($fin2, JSON_UNESCAPED_UNICODE));

titre('12 decies. Créer un second professeur');

// Rémy : « oui j'ai un compte admin mais pas un compte professeur, comment
// j'ajoute un prof », puis « que je puisse créer un professeur ».
//
// IL N'Y AVAIT AUCUN CHEMIN : `install.php` refuse de tourner deux fois,
// `motdepasse.php` dépanne mais ne crée pas, `tools/admin.php` veut la ligne de
// commande. Le droit d'en créer un appartient à un professeur DÉJÀ en place :
// pas d'inscription libre sur un serveur de classe.

verifier('sans jeton, personne ne crée de professeur',
    json('/teacher/signup',
        ['displayName' => 'X', 'email' => 'x@y.fr', 'password' => 'douzecaracteres'])['code'] === 401);
verifier('un mot de passe de moins de douze signes est refusé',
    json('/teacher/signup',
        ['displayName' => 'Alice', 'email' => 'alice@essai.test', 'password' => 'court'],
        $jetonNotre)['code'] === 400);
verifier('une adresse qui n\'en est pas une est refusée',
    json('/teacher/signup',
        ['displayName' => 'Alice', 'email' => 'pas-une-adresse', 'password' => 'douzecaracteres'],
        $jetonNotre)['code'] === 400);
verifier('le professeur est créé',
    json('/teacher/signup',
        ['displayName' => 'Alice Martin', 'email' => 'Alice@Essai.TEST', 'password' => 'douzecaracteres'],
        $jetonNotre)['code'] === 200);
verifier('la même adresse, écrite autrement, est refusée ensuite',
    json('/teacher/signup',
        ['displayName' => 'Bis', 'email' => 'alice@essai.test', 'password' => 'douzecaracteres'],
        $jetonNotre)['code'] === 409);
$jetonAlice = json('/teacher/login',
    ['email' => 'alice@essai.test', 'password' => 'douzecaracteres'])['json']['token'] ?? '';
verifier('et il se connecte avec son adresse, quelle qu\'en soit la casse', $jetonAlice !== '');
verifier('le professeur créé commence avec zéro classe',
    json('/teacher/classes', ['action' => 'list'], $jetonAlice)['json']['classes'] === []);

titre('12 decies bis. La bibliothèque, pour un seul professeur');

// Rémy : « une partie bibliothèque activé QUE pour moi », puis « j'aimerai
// déposer des fichiers ». Elle contient des SOLUTIONS : ce qu'on prouve ici,
// c'est surtout qui n'entre pas.
$bib = static function (array $champs, array $fichiers, ?string $jeton): array {
    global $BASE;
    foreach ($fichiers as $k => [$chemin, $nom]) $champs[$k] = new CURLFile($chemin, 'application/octet-stream', $nom);
    $ch = curl_init($BASE . '/teacher/bibliotheque');
    curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $champs, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10,
        CURLOPT_HTTPHEADER => $jeton ? ['Authorization: Bearer ' . $jeton] : []]);
    $r = (string) curl_exec($ch); $c = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
    return ['code' => $c, 'json' => json_decode($r, true) ?: []];
};
$lireLien = static function (string $lien): array {
    global $BASE;
    $ch = curl_init($BASE . $lien);
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_HEADER => true, CURLOPT_TIMEOUT => 10]);
    $r = (string) curl_exec($ch); $n = (int) curl_getinfo($ch, CURLINFO_HEADER_SIZE); $c = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
    return ['code' => $c, 'entetes' => strtolower(substr($r, 0, $n)), 'corps' => substr($r, $n)];
};
$bibListe = static fn (?string $j) => json('/teacher/bibliotheque', ['action' => 'liste'], $j);
$feuille = $BAC . '/feuille.pdf'; file_put_contents($feuille, "%PDF-1.4\nénigme\n%%EOF");
$faux = $BAC . '/faux.pdf'; file_put_contents($faux, '<?php echo 1;');

verifier('SANS JETON, PAS DE BIBLIOTHÈQUE', $bibListe(null)['code'] === 401);
verifier('UN AUTRE PROFESSEUR APPREND QU\'IL N\'EN A PAS, SANS ERREUR',
    json('/teacher/bibliotheque', ['action' => 'ouverte'], $jetonAlice)['json'] === ['ouverte' => false]);
verifier('ET IL NE PEUT NI LIRE LA LISTE, NI DÉPOSER',
    $bibListe($jetonAlice)['code'] === 404 && $bib(['action' => 'deposer'], ['fichier' => [$feuille, 'a.pdf']], $jetonAlice)['code'] === 404);
verifier('LE BON COMPTE LA VOIT',
    json('/teacher/bibliotheque', ['action' => 'ouverte'], $jetonNotre)['json'] === ['ouverte' => true]);
$avantBib = count($bibListe($jetonNotre)['json']['documents'] ?? []);
$r = $bib(['action' => 'deposer', 'titre' => '  Énigme <b> du lundi ', 'rayon' => 'Énigmes'],
    ['fichier' => [$feuille, 'Énigme n° 1.pdf'], 'solution' => [$feuille, 'solution.pdf']], $jetonNotre);
$docs = $bibListe($jetonNotre)['json']['documents'] ?? [];
$mien = array_values(array_filter($docs, fn ($d) => empty($d['livre'])))[0] ?? [];
verifier('IL DÉPOSE UNE FEUILLE ET SA SOLUTION', $r['code'] === 200 && count($docs) === $avantBib + 1
    && ($mien['titre'] ?? '') === 'Énigme <b> du lundi' && count($mien['fichiers'] ?? []) === 2, json_encode($r['json']));
$lu = $lireLien($mien['fichiers'][0]['lien'] ?? '/');
verifier('LE LIEN REND LE FICHIER, LISIBLE DANS L\'ONGLET, SANS JETON À ENVOYER', $lu['code'] === 200
    && $lu['corps'] === file_get_contents($feuille) && str_contains($lu['entetes'], 'content-type: application/pdf')
    && str_contains($lu['entetes'], 'content-disposition: inline') && str_contains($lu['entetes'], 'nosniff'), $lu['entetes']);
verifier('UN LIEN RETOUCHÉ OU PÉRIMÉ EST REFUSÉ',
    $lireLien(preg_replace('/s=[0-9a-f]{4}/', 's=0000', $mien['fichiers'][0]['lien']))['code'] === 403
    && $lireLien(preg_replace('/fin=\d+/', 'fin=1000', $mien['fichiers'][0]['lien']))['code'] === 403
    && $lireLien(str_replace($mien['fichiers'][0]['id'], $mien['fichiers'][1]['id'], $mien['fichiers'][0]['lien']))['code'] === 403);
verifier('UN .php, UN .html, UN FAUX PDF SONT REFUSÉS',
    $bib(['action' => 'deposer'], ['fichier' => [$faux, 'x.php']], $jetonNotre)['code'] === 415
    && $bib(['action' => 'deposer'], ['fichier' => [$faux, 'x.html']], $jetonNotre)['code'] === 415
    && $bib(['action' => 'deposer'], ['fichier' => [$faux, 'x.pdf']], $jetonNotre)['code'] === 415
    && count($bibListe($jetonNotre)['json']['documents']) === $avantBib + 1);
verifier('LE FICHIER RANGÉ N\'A NI SON NOM NI SON EXTENSION',
    !glob($BAC . '/bibliotheque/*.pdf') && is_file($BAC . '/bibliotheque/' . ($mien['fichiers'][0]['id'] ?? 'x')));
verifier('IL LE RENOMME', json('/teacher/bibliotheque', ['action' => 'modifier', 'id' => $mien['id'], 'titre' => 'Lundi', 'rayon' => '6e'], $jetonNotre)['code'] === 200
    && in_array(['Lundi', '6e'], array_map(fn ($d) => [$d['titre'], $d['rayon']], $bibListe($jetonNotre)['json']['documents']), true));
verifier('IL LE SUPPRIME, ET LES FICHIERS PARTENT AVEC', json('/teacher/bibliotheque', ['action' => 'supprimer', 'id' => $mien['id']], $jetonNotre)['code'] === 200
    && count($bibListe($jetonNotre)['json']['documents']) === $avantBib && clearstatcache() === null && !is_file($BAC . '/bibliotheque/' . $mien['fichiers'][0]['id'])
    && $lireLien($mien['fichiers'][0]['lien'])['code'] === 404);
foreach (glob($BAC . '/bibliotheque/{,.}*', GLOB_BRACE) ?: [] as $f) if (is_file($f)) @unlink($f);
@rmdir($BAC . '/bibliotheque');

titre('12 undecies. Débloquer un exercice, et refermer la porte des professeurs');

// DEUX PORTES QUI MANQUAIENT ENCORE, trouvées en cherchant à réfuter le travail
// de la nuit — c'est-à-dire en cherchant ce qui restait ouvert.

// ── LE DERNIER GESTE DE SÉANCE ENFERMÉ DANS LES PAGES PHP.
//
// La pause, la consigne, les mots, la liste, les codes avaient tous leur route.
// Autoriser le saut d'un exercice — le geste qu'on fait en marchant dans les
// rangs, pour l'élève coincé — obligeait encore à quitter l'application et à
// retaper son mot de passe.

$cl2 = json('/teacher/classes', ['action' => 'create', 'name' => 'Classe à débloquer'],
    $jetonNotre)['json']['creee'] ?? [];
$idDeb = $cl2['id'] ?? '';
verifier('une classe pour l\'essai', $idDeb !== '');

$r = json('/teacher/override',
    ['classId' => $idDeb, 'action' => 'add', 'exerciseId' => 'calc-add', 'mode' => 'saut'],
    $jetonNotre);
verifier('le saut d\'un exercice s\'autorise depuis l\'application',
    $r['code'] === 200 && count($r['json']['reglages'] ?? []) === 1, $r['json']['dit'] ?? '');

$r = json('/teacher/override',
    ['classId' => $idDeb, 'action' => 'add', 'exerciseId' => 'calc-sub', 'mode' => 'retire'],
    $jetonNotre);
verifier('un exercice se retire du parcours',
    count($r['json']['reglages'] ?? []) === 2
    && in_array('retire', array_column($r['json']['reglages'], 'mode'), true));

$premier = ($r['json']['reglages'][0]['id'] ?? '');
$r = json('/teacher/override',
    ['classId' => $idDeb, 'action' => 'cancel', 'overrideId' => $premier], $jetonNotre);
verifier('et un réglage s\'annule', count($r['json']['reglages'] ?? []) === 1);

verifier('un réglage sans exercice est refusé',
    json('/teacher/override', ['classId' => $idDeb, 'action' => 'add'], $jetonNotre)['code'] === 400);
verifier('le collègue ne règle rien chez nous',
    json('/teacher/override',
        ['classId' => $idDeb, 'action' => 'add', 'exerciseId' => 'calc-add'],
        $jetonAutre)['code'] === 404);

// ── LA CALCULATRICE, ACCORDÉE EN PLEINE HEURE.
//
// RÉMY : « pourrait-on autoriser dans les options l'utilisation de la
// calculatrice ou le permettre en direct à un groupe ou aux élèves (on pourrait
// sélectionner dans le direct) », puis : « les deux au choix mais on pourrait le
// donner que pour certains élèves ».
//
// Elle n'était qu'une propriété du catalogue — quatre exercices, écrits en dur,
// que le professeur ne pouvait ni donner ni retirer. Elle passe par la même
// table que le saut et le retrait : un réglage d'exercice, pour la classe ou
// pour un élève. `*` n'est pas un exercice, c'est « toute la séance ».

$codeDeb = $cl2['join_code'] ?? '';
$rDeb = json('/join', ['classCode' => $codeDeb, 'firstName' => 'Nour']);
$jetonNour = $rDeb['json']['token'] ?? '';
$idNour = $rDeb['json']['studentId'] ?? '';
$jetonZoe = json('/join', ['classCode' => $codeDeb, 'firstName' => 'Zoé'])['json']['token'] ?? '';
verifier('deux élèves pour l\'essai de la calculatrice',
    $jetonNour !== '' && $jetonZoe !== '' && $idNour !== '');

$calcDe = fn (string $jeton) => json('/session', [], $jeton)['json']['session']['calculatrice'] ?? null;

verifier('AU DÉPART, PERSONNE N\'A DE CALCULATRICE ACCORDÉE',
    $calcDe($jetonNour) === [] && $calcDe($jetonZoe) === [],
    json_encode($calcDe($jetonNour)));

// POUR TOUTE LA SÉANCE, À TOUTE LA CLASSE : le geste qu'on fait en le disant à
// voix haute.
$r = json('/teacher/override',
    ['classId' => $idDeb, 'action' => 'add', 'mode' => 'calculatrice', 'exerciseId' => '*'],
    $jetonNotre);
verifier('LA CALCULATRICE S\'ACCORDE À TOUTE LA CLASSE, POUR TOUTE LA SÉANCE',
    $r['code'] === 200 && $calcDe($jetonNour) === ['*'] && $calcDe($jetonZoe) === ['*'],
    $r['json']['dit'] ?? '');

// ET ELLE SE RETIRE D'UN GESTE, SANS AVOIR À NOMMER CHAQUE LIGNE.
$r = json('/teacher/override',
    ['classId' => $idDeb, 'action' => 'cancel', 'mode' => 'calculatrice'], $jetonNotre);
verifier('ELLE SE RETIRE SANS QU\'ON AIT À RETROUVER LA LIGNE',
    $r['code'] === 200 && $calcDe($jetonNour) === [] && $calcDe($jetonZoe) === [],
    $r['json']['dit'] ?? '');

// À CERTAINS SEULEMENT — « on pourrait le donner que pour certains élèves ».
// Un seul aller-retour pour plusieurs noms : quatre requêtes, c'est quatre
// occasions qu'une seule échoue sans qu'on sache laquelle.
$r = json('/teacher/override',
    ['classId' => $idDeb, 'action' => 'add', 'mode' => 'calculatrice',
     'exerciseId' => 'calc-add', 'studentIds' => [$idNour]], $jetonNotre);
verifier('ELLE S\'ACCORDE À UN ÉLÈVE, SUR UN SEUL EXERCICE',
    $r['code'] === 200 && $calcDe($jetonNour) === ['calc-add'] && $calcDe($jetonZoe) === [],
    'Nour : ' . json_encode($calcDe($jetonNour)) . ' · Zoé : ' . json_encode($calcDe($jetonZoe)));

// DONNER DEUX FOIS NE DONNE PAS DEUX FOIS. La même faute que sur les séances :
// rappuyer ajoutait une ligne de plus, invisible, et « retirer » n'en enlevait
// qu'une.
json('/teacher/override',
    ['classId' => $idDeb, 'action' => 'add', 'mode' => 'calculatrice',
     'exerciseId' => 'calc-add', 'studentIds' => [$idNour]], $jetonNotre);
$combien = (int) db()->query(
    "SELECT COUNT(*) FROM overrides WHERE mode = 'calculatrice' AND exercise_id = 'calc-add'"
)->fetchColumn();
verifier('ACCORDER DEUX FOIS N\'ÉCRIT QU\'UNE LIGNE', $combien === 1, "$combien ligne(s)");

// ET L'ON N'AUTORISE PAS À SAUTER TOUTE LA SÉANCE : `*` n'a de sens que pour la
// calculatrice. Vider un parcours se fait en le retirant, pas en l'éventrant.
verifier('« toute la séance » ne vaut que pour la calculatrice',
    json('/teacher/override',
        ['classId' => $idDeb, 'action' => 'add', 'mode' => 'saut', 'exerciseId' => '*'],
        $jetonNotre)['code'] === 400);

verifier('un élève d\'une autre classe est refusé',
    json('/teacher/override',
        ['classId' => $idDeb, 'action' => 'add', 'mode' => 'calculatrice',
         'exerciseId' => '*', 'studentIds' => ['pas-un-eleve']], $jetonNotre)['code'] === 404);

// LE SAUT ET LA CALCULATRICE NE SE MARCHENT PAS SUR LES PIEDS : trois modes
// dans la même table, et l'élève doit recevoir les trois listes séparément.
json('/teacher/override',
    ['classId' => $idDeb, 'action' => 'add', 'mode' => 'saut', 'exerciseId' => 'calc-mult'],
    $jetonNotre);
$sess = json('/session', [], $jetonNour)['json']['session'] ?? [];
verifier('TROIS MODES, TROIS LISTES, ET AUCUN MÉLANGE',
    ($sess['calculatrice'] ?? null) === ['calc-add']
    && $sauteur($sess, 'calc-mult')
    && !in_array('calc-mult', $sess['calculatrice'] ?? [], true),
    'calc : ' . json_encode($sess['calculatrice'] ?? null)
        . ' · saut : ' . json_encode($sess['skippable'] ?? null));

// ── UNE PORTE QUI S'OUVRE DOIT POUVOIR SE REFERMER.
//
// Créer un collègue était possible ; le défaire ne l'était pas. La seule issue
// passait par la ligne de commande, qu'un hébergement mutualisé n'offre pas :
// un compte créé sur une adresse mal tapée restait là pour toujours, avec le
// droit d'en créer d'autres.

// ── LE MODÈLE : TOUS ÉGAUX DEVANT LEURS CLASSES, UN SEUL RESPONSABLE DU SERVEUR.
//
// Rémy demandait quel modèle proposer pour « un prof qui gère un établissement,
// une équipe ». Créer et retirer un compte ne regardent pas une classe : ils
// regardent l'installation entière. Laissés à tout le monde, ils n'étaient
// bornés par rien — le collègue ajouté hier ajoutait le compte de demain.
//
// Le fondateur se DÉDUIT (le compte le plus ancien, celui qu'`install.php` a
// créé), il ne s'écrit pas : rien à migrer, et rien qui puisse se désaccorder
// avec la réalité.
$r = json('/teacher/signup', ['action' => 'list'], $jetonNotre);
$profs = $r['json']['professeurs'] ?? [];
verifier('on peut voir qui peut ouvrir ce serveur', count($profs) >= 3,
    implode(', ', array_column($profs, 'email')));
verifier('et savoir lequel on est',
    count(array_filter($profs, fn ($t) => !empty($t['moi']))) === 1);
verifier('sans jamais montrer une empreinte de mot de passe',
    !array_filter($profs, fn ($t) => isset($t['password_hash'])));

verifier('on ne se retire pas soi-même',
    json('/teacher/signup',
        ['action' => 'remove', 'teacherId' => $profId], $jetonNotre)['code'] === 400);

// Le collègue peut LIRE la liste — savoir qui travaille là n'est pas un pouvoir
// —, mais il ne crée ni ne retire personne.
verifier('un collègue voit qui d\'autre est sur le serveur',
    json('/teacher/signup', ['action' => 'list'], $jetonAutre)['code'] === 200);
verifier('mais il ne crée pas de professeur',
    json('/teacher/signup', ['action' => 'create', 'displayName' => 'Intrus',
        'email' => 'intrus@essai.test', 'password' => 'douzecaracteres'],
        $jetonAutre)['code'] === 403);
verifier('et il n\'en retire aucun',
    json('/teacher/signup',
        ['action' => 'remove', 'teacherId' => $profId], $jetonAutre)['code'] === 403);

// Le professeur créé plus haut n'a aucune classe : il se retire simplement.
$alice = array_values(array_filter($profs, fn ($t) => $t['email'] === 'alice@essai.test'))[0] ?? null;
verifier('le professeur créé cette nuit est bien là', $alice !== null);
if ($alice) {
    $r = json('/teacher/signup',
        ['action' => 'remove', 'teacherId' => $alice['id']], $jetonNotre);
    verifier('et il se retire', $r['code'] === 200, $r['json']['dit'] ?? '');
    verifier('il ne peut plus se connecter',
        json('/teacher/login',
            ['email' => 'alice@essai.test', 'password' => 'douzecaracteres'])['code'] === 401);
}

// Celui qui a des classes : on choisit ce qu'on en fait, et l'on ne les efface
// pas par mégarde.
json('/teacher/signup', ['action' => 'create', 'displayName' => 'Partant',
    'email' => 'partant@essai.test', 'password' => 'douzecaracteres'], $jetonNotre);
$jetonPartant = json('/teacher/login',
    ['email' => 'partant@essai.test', 'password' => 'douzecaracteres'])['json']['token'] ?? '';
$saClasse = json('/teacher/classes',
    ['action' => 'create', 'name' => 'La classe du partant'], $jetonPartant)['json']['creee'] ?? [];
verifier('le partant a bien une classe à lui', !empty($saClasse['id']));

$lui = array_values(array_filter(
    json('/teacher/signup', ['action' => 'list'], $jetonNotre)['json']['professeurs'],
    fn ($t) => $t['email'] === 'partant@essai.test'))[0] ?? null;
verifier('sa classe est comptée dans la liste', ($lui['classes'] ?? 0) === 1);

verifier('effacer ses classes sans écrire EFFACER est refusé',
    json('/teacher/signup',
        ['action' => 'remove', 'teacherId' => $lui['id'], 'classes' => 'effacer'],
        $jetonNotre)['code'] === 400);

$r = json('/teacher/signup',
    ['action' => 'remove', 'teacherId' => $lui['id'], 'classes' => 'reprendre'], $jetonNotre);
verifier('on reprend ses classes plutôt que de les perdre', $r['code'] === 200,
    $r['json']['dit'] ?? '');
$miennes = array_column(json('/teacher/classes', ['action' => 'list'], $jetonNotre)['json']['classes'], 'name');
verifier('« La classe du partant » est maintenant à nous',
    in_array('La classe du partant', $miennes, true), implode(' / ', $miennes));

// ── ET L'ON NE VIDE JAMAIS LE SERVEUR DE SES PROFESSEURS.
$reste = json('/teacher/signup', ['action' => 'list'], $jetonNotre)['json']['professeurs'];
foreach ($reste as $t) {
    if (!empty($t['moi'])) continue;
    json('/teacher/signup',
        ['action' => 'remove', 'teacherId' => $t['id'], 'classes' => 'reprendre'], $jetonNotre);
}
$dernier = json('/teacher/signup', ['action' => 'list'], $jetonNotre)['json']['professeurs'];
verifier('il en reste un, et il ne peut pas se retirer lui-même',
    count($dernier) === 1
    && json('/teacher/signup',
        ['action' => 'remove', 'teacherId' => $dernier[0]['id']], $jetonNotre)['code'] === 400);

titre('12 duodecies. L\'en-tête d\'autorisation, mesuré au lieu d\'être supposé');

// LA PANNE QUI NE SE VOYAIT NULLE PART, et qui rendait le serveur inutile.
//
// Quand PHP tourne en CGI, FastCGI ou php-fpm — la quasi-totalité des
// hébergements mutualisés, et celui de Rémy —, Apache GARDE l'en-tête
// `Authorization` pour son propre système d'authentification et ne le passe pas
// à PHP. On se connecte alors parfaitement (le mot de passe voyage dans le
// CORPS de la requête, aucun en-tête n'est nécessaire), on reçoit un jeton, et
// TOUT appel suivant est refusé par 401.
//
// Ce que Rémy voyait : « identifiez-vous » à la seconde où il venait de
// s'identifier. Ce qu'il ne voyait PAS, et qui était pire : ses élèves auraient
// travaillé sans que rien ne remonte jamais.
//
// Aucune page n'était en échec, aucun journal ne disait rien. D'où une sonde
// qui ESSAIE — et d'où cet essai, qui éprouve la sonde dans les deux sens.

$jetonSonde = $profId . '.' . signTeacher((string) $profId);

// ── LE CAS QUI MARCHE : l'en-tête passe (c'est le serveur intégré de PHP, qui
//    ne retire rien).
$r = allerVoirAvecJeton($BASE . '/teacher/classes', $jetonSonde, ['action' => 'list']);
verifier('quand l\'en-tête passe, la sonde répond 200', $r['code'] === 200, 'code ' . $r['code']);
$v = verdictAutorisation($r);
verifier('et le verdict est vert', $v['etat'] === 'ok', $v['dit']);

// ── LE CAS DE RÉMY : l'en-tête est perdu en route. On le reproduit en envoyant
//    la même requête SANS l'en-tête — c'est exactement ce que PHP reçoit quand
//    Apache l'a gardé pour lui.
$sansEnTete = json('/teacher/classes', ['action' => 'list']);
verifier('sans l\'en-tête, le serveur refuse', $sansEnTete['code'] === 401,
    'code ' . $sansEnTete['code']);
$vRouge = verdictAutorisation(['code' => 401, 'corps' => '', 'erreur' => '']);
verifier('ET LA SONDE LE CRIE EN ROUGE', $vRouge['etat'] === 'x', $vRouge['dit']);
verifier('en disant quoi faire, et pas seulement que c\'est cassé',
    str_contains($vRouge['faire'], '.htaccess') && str_contains($vRouge['faire'], 'CGIPassAuth'));

// ── ET ELLE NE VERDIT PAS QUAND ELLE N'A PAS PU MESURER. Une vérification
//    impossible n'est pas une bonne nouvelle : c'est l'absence de nouvelle.
foreach ([['code' => 0, 'corps' => '', 'erreur' => 'connexion refusée'],
          ['code' => 0, 'corps' => '', 'erreur' => '']] as $cas) {
    $v = verdictAutorisation($cas);
    verifier('une vérification impossible reste « ? »', $v['etat'] === '?', $v['dit']);
}
verifier('et une réponse inattendue n\'est ni verte ni rouge',
    verdictAutorisation(['code' => 500, 'corps' => '', 'erreur' => ''])['etat'] === '!');

// ── LE JETON LUI-MÊME DOIT RESTER BON. La sonde forge le jeton exactement comme
//    `/teacher/login` le fait : si les deux divergeaient un jour, elle
//    annoncerait une panne qui n'existe pas.
$jetonVrai = json('/teacher/login',
    ['email' => 'prof@essai.test', 'password' => 'motdepassetreslong'])['json']['token'] ?? '';
verifier('la sonde forge le même jeton que la connexion', $jetonVrai === $jetonSonde);

// ── ET LE `.htaccess` LIVRÉ PORTE BIEN LA RÉPARATION. On ne peut pas exécuter
//    Apache ici ; on peut vérifier que les règles sont là, et qu'on n'a pas posé
//    celle qui peut éteindre le site.
$ht = (string) @file_get_contents($API . '/.htaccess');
verifier('api/.htaccess recopie l\'en-tête par SetEnvIf',
    str_contains($ht, 'SetEnvIf Authorization'));
verifier('et par la règle de réécriture',
    str_contains($ht, 'E=HTTP_AUTHORIZATION:%{HTTP:Authorization}'));
verifier('ON N\'Y POSE PAS CGIPassAuth, qui rendrait 500 si l\'hébergeur l\'interdit',
    !preg_match('/^\s*CGIPassAuth/mi', $ht));
verifier('et `bearerToken` lit aussi la variable de repli',
    str_contains((string) @file_get_contents($API . '/lib/db.php'),
        'REDIRECT_HTTP_AUTHORIZATION'));

titre('13. Le fichier tel qu\'on l\'emporterait');

// LA VÉRIFICATION QUI COMPTE, ET LA SEULE QUI PROUVE QUELQUE CHOSE : on ouvre le
// fichier de base avec un éditeur de texte, comme le ferait celui qui l'a
// récupéré, et l'on cherche ce qui devrait être illisible. Si on le trouve,
// tout le chiffrement est décoratif.
//
// ELLE PASSE EN DERNIER, ET C'EST NÉCESSAIRE. Lire le fichier pendant que deux
// processus l'utilisent laisse la connexion dans un état où l'écriture suivante
// rend « database disk image is malformed » — mesuré, l'essai mourait trois
// sections plus loin sur une insertion banale, et l'on cherchait le défaut dans
// l'administration. Ici, plus personne n'écrit : on peut regarder.
$octets = (string) @file_get_contents($BAC . '/essai.sqlite')
        . (string) @file_get_contents($BAC . '/essai.sqlite-wal');

verifier('le fichier porte bien des blocs chiffrés', str_contains($octets, 'v1:'));
verifier('ce qu\'un élève a SIGNALÉ n\'est pas lisible dans le fichier',
    !str_contains($octets, 'Deuxième essai'));
foreach ([
    'un prénom d\'élève'          => 'Anastasia',
    'la réponse d\'un élève'      => 'quarante-deux-mille',
    'un mot du professeur'        => 'soustraction',
    'un identifiant de la liste'  => 'emma.dupont',
    'un code de billet'           => '4KP2',
] as $quoi => $mot) {
    verifier("$quoi n'est pas lisible dans le fichier", !str_contains($octets, $mot),
        "« $mot » trouvé en clair");
}

// ------------------------------------------ LA BASE SE MET À JOUR TOUTE SEULE

// CE CONTRÔLE VIENT D'UNE PANNE EN CLASSE, ET C'EST LA PLUS COÛTEUSE DE TOUTES.
//
// `migrer()` — qui ajoute les colonnes d'une version à l'autre — n'était appelé
// que par `install.php`, `motdepasse.php` et les pages d'administration. JAMAIS
// par `api/index.php`, c'est-à-dire jamais par l'application. Une mise à jour
// déposée qui ajoutait une colonne laissait donc la base en arrière, et la
// première requête qui nommait cette colonne partait en erreur SQL : le serveur
// répondait 500, et l'élève lisait « Connexion impossible pour l'instant.
// Préviens ton professeur. » Rémy l'a eu en classe, avec ses élèves devant lui.
//
// ON REPRODUIT DONC EXACTEMENT CELA : on retire une colonne récente de la base
// en marche — c'est l'état d'un site mis à jour sans migration — et l'on vérifie
// que l'API se répare toute seule au premier appel, sans qu'on ouvre quoi que
// ce soit d'autre.
$base = new PDO('sqlite:' . $BAC . '/essai.sqlite');
$colonnes = fn () => array_column(
    $base->query('PRAGMA table_info(classes)')->fetchAll(PDO::FETCH_ASSOC), 'name');

verifier('avant : la colonne récente est bien là',
    in_array('bac_ferme', $colonnes(), true));

$base->exec('ALTER TABLE classes DROP COLUMN bac_ferme');
$base->exec("UPDATE reglages SET valeur = '0' WHERE cle = 'schema'");
verifier('on remet la base dans l\'état d\'un site mis à jour sans migration',
    !in_array('bac_ferme', $colonnes(), true));

// Un simple appel de l'API doit suffire. N'importe lequel.
$sante = json('/health', []);
verifier('L\'API RÉPOND QUAND MÊME', $sante['code'] === 200, 'code ' . $sante['code']);
verifier('ET ELLE A REMIS LA COLONNE TOUTE SEULE',
    in_array('bac_ferme', $colonnes(), true),
    'colonnes : ' . implode(', ', $colonnes()));

// ─── ET CE CONTRÔLE NE GARDE PLUS *UNE* COLONNE, MAIS TOUTES ───────────────
//
// Rémy, écran à l'appui : « Le serveur a refusé (code 500) ».
//
// SA BASE TOURNE DEPUIS LA RENTRÉE, et la migration des bases déjà installées
// reposait sur une SECONDE LISTE, tenue à la main, qu'il fallait penser à
// allonger. Trois colonnes y manquaient : `assignments.path_identity`,
// `classes.bac_jeux` et `paths.supprime_le`. La dernière a tout fait tomber —
// la requête qui LISTE les parcours la nomme, donc ce n'était pas la corbeille
// qui refusait, c'était la bibliothèque entière.
//
// LE CONTRÔLE D'AVANT N'AURAIT JAMAIS PU LE VOIR : il vérifiait `bac_ferme`,
// une colonne qui, elle, était bien dans la liste. On vérifie donc désormais
// que CHAQUE colonne de CHAQUE définition existe en base — ce qui est
// exactement la promesse que la migration doit tenir.
$manquantes = [];
foreach (lesTablesDuSchema(true) as $table => $definition) {
    $enBase = array_column(
        $base->query("PRAGMA table_info($table)")->fetchAll(PDO::FETCH_ASSOC), 'name');
    if (!$enBase) { continue; }
    foreach (array_keys(colonnesDeLaDefinition($definition)) as $col) {
        if (!in_array($col, $enBase, true)) { $manquantes[] = "$table.$col"; }
    }
}
verifier('CHAQUE COLONNE DÉCLARÉE EXISTE VRAIMENT EN BASE',
    $manquantes === [], implode(', ', $manquantes) ?: 'aucune manquante');

// ─── LA PANNE DE RÉMY, REPRODUITE SUR UNE BASE À PART ─────────────────────
//
// Elle ne tient PAS à une colonne manquante : elle tient à une base dont le
// NUMÉRO DE SCHÉMA est à jour alors que les colonnes ne le sont pas. C'est
// l'état d'un site mis à jour avec un paquet dont l'auteur a oublié de monter
// `VERSION_SCHEMA` à la main — ce qui est arrivé deux fois, pour
// `classes.bac_jeux` puis pour `paths.supprime_le`.
//
// `migrerSiNecessaire()` rendait alors la main sans rien faire, et toute
// requête qui nomme la colonne partait en 500 :
//   · `/teacher/paths` nomme `supprime_le` → la bibliothèque entière tombe ;
//   · `etatDeSeance()` nomme `bac_jeux` → `/login` tombe, et l'ÉLÈVE lit
//     « Connexion impossible pour l'instant. Préviens ton professeur. »
//
// ON LE MESURE DANS CE PROCESSUS-CI, SUR UNE BASE NEUVE, et non à travers le
// serveur d'essai. Deux connexions PDO sur un même fichier SQLite ne voient pas
// le schéma au même instant : une première version de ce contrôle arrachait la
// colonne d'un côté et interrogeait de l'autre, et mesurait surtout ce
// décalage-là. Ici, une base, une connexion, aucun doute sur ce qu'on observe.
$bacMig = $BAC . '/migration.sqlite';
$pdoMig = new PDO('sqlite:' . $bacMig);
$pdoMig->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
migrer($pdoMig);
$colsMig = fn ($t) => array_column(
    $pdoMig->query("PRAGMA table_info($t)")->fetchAll(PDO::FETCH_ASSOC), 'name');

// L'ÉTAT EXACT DE SA BASE : deux colonnes en retard, et le numéro de schéma
// resté à `4` — la valeur de la constante écrite à la main, que personne n'a
// montée. Avec l'ancienne constante, `4 === 4` et la migration rendait la main.
$pdoMig->exec('ALTER TABLE paths DROP COLUMN supprime_le');
$pdoMig->exec('ALTER TABLE classes DROP COLUMN bac_jeux');
$pdoMig->exec("INSERT OR REPLACE INTO reglages (cle, valeur) VALUES ('schema', '4')");
verifier('une base « à jour de numéro » à qui il manque deux colonnes',
    !in_array('supprime_le', $colsMig('paths'), true)
    && !in_array('bac_jeux', $colsMig('classes'), true));
verifier('et son numéro vaut bien l\'ancienne constante',
    $pdoMig->query("SELECT valeur FROM reglages WHERE cle = 'schema'")->fetchColumn() === '4');

$aMigre = migrerSiNecessaire($pdoMig);
verifier('LA MIGRATION PART QUAND MÊME, parce que la version est CALCULÉE', $aMigre === true);
verifier('ET LES DEUX COLONNES SONT REVENUES',
    in_array('supprime_le', $colsMig('paths'), true)
    && in_array('bac_jeux', $colsMig('classes'), true),
    'paths : ' . implode(', ', $colsMig('paths')));
// ET LE NUMÉRO EST CELUI DU SCHÉMA RÉEL : le prochain appel ne remigrera pas
// pour rien.
verifier('le numéro stocké devient celui que le schéma calcule',
    (int) $pdoMig->query("SELECT valeur FROM reglages WHERE cle = 'schema'")->fetchColumn()
        === versionDuSchema());
verifier('ET UN SECOND APPEL NE REMIGRE PAS', migrerSiNecessaire($pdoMig) === false);

// Et ce qui tombait en panne remarche : la connexion d'un élève.
//
// On en fabrique un NEUF plutôt que de réutiliser l'un des précédents : les
// essais d'avant ont refait les codes de la classe, et un contrôle qui échoue
// parce qu'un autre contrôle a fait son travail ne prouve rien.
$cMaj = json('/teacher/classes', ['action' => 'create', 'name' => 'Après la mise à jour'],
    $jetonNotre)['json'];
$idMaj = '';
foreach ($cMaj['classes'] ?? [] as $c) {
    if (($c['name'] ?? '') === 'Après la mise à jour') { $idMaj = $c['id']; break; }
}
$apMaj = json('/teacher/roster',
    ['classId' => $idMaj, 'action' => 'apercu', 'texte' => "NEUF;Léa\n", 'codeCommun' => ''],
    $jetonNotre)['json'];
json('/teacher/roster',
    ['classId' => $idMaj, 'action' => 'importer', 'liste' => $apMaj['apercu']['texte']], $jetonNotre);
$listeMaj = json('/teacher/roster', ['classId' => $idMaj, 'action' => 'list'],
    $jetonNotre)['json']['eleves'][0] ?? null;

$apresMaj = json('/login', ['login' => $listeMaj['login'] ?? '', 'code' => $listeMaj['code'] ?? '',
    'deviceId' => 'd-maj']);
verifier('UN ÉLÈVE PEUT SE CONNECTER APRÈS UNE MISE À JOUR',
    $apresMaj['code'] === 200,
    'code ' . $apresMaj['code'] . ' — c\'est exactement ce que Rémy a eu en classe');

titre('13. Les comptes des blocages, avant de décider des seuils');

// RÉMY : « parfois un élève bloque complètement, que faire ? ». Les trois gestes
// qui en découlent demandent des seuils, et j'ai écrit le 11 octobre que je ne
// les fixerais pas tout seul. `api/lib/blocages.php` les COMPTE sur ses séances.
//
// CE QU'ON ÉPROUVE ICI N'EST PAS L'AFFICHAGE, C'EST LE COMPTAGE — et surtout
// qu'il ne fasse sortir aucun nom. Une page de comptes qui laisse filtrer un
// identifiant d'élève est pire qu'une page absente : Rémy la collerait de
// confiance.
require_once $API . '/lib/blocages.php';

/** Un essai, écrit court — seuls les champs qui comptent pour la mesure. */
$essai = function (string $eleve, int $ts, array $o = []) {
    return array_merge([
        'eleve' => $eleve, 'ts' => $ts,
        'exerciseId' => 'calc-add', 'skillId' => 'num.add', 'itemSeed' => 'g' . $ts,
        'correct' => false, 'attemptIndex' => 0, 'msElapsed' => 10000,
        'hintsUsed' => 0, 'misconception' => null, 'partiel' => false,
    ], $o);
};

// --- Une question n'est pas une tentative --------------------------------
$trois = [
    $essai('e1', 1000, ['itemSeed' => 'A']),
    $essai('e1', 2000, ['itemSeed' => 'A', 'attemptIndex' => 1]),
    $essai('e1', 3000, ['itemSeed' => 'A', 'attemptIndex' => 2, 'correct' => true]),
];
$c = comptesDesBlocages($trois);
verifier('TROIS TENTATIVES SUR LA MÊME QUESTION FONT UNE QUESTION',
    $c['questions'] === 1, 'compté ' . $c['questions']);
verifier('et elle est ratée, puisqu\'elle ne l\'a pas été du premier coup',
    $c['echouees'] === 1, 'compté ' . $c['echouees']);

// --- Une étape ne compte pas --------------------------------------------
//
// C'est le défaut que Rémy a signalé le 13 octobre (« ils ont fait 2 opérations
// et ont eu 5/5 »). Le recompter ici fausserait la mesure qui sert à régler un
// seuil — on tromperait la décision elle-même.
$avecEtape = [
    $essai('e1', 1000, ['itemSeed' => 'A', 'correct' => true, 'partiel' => true]),
    $essai('e1', 2000, ['itemSeed' => 'B', 'correct' => true]),
];
$c = comptesDesBlocages($avecEtape);
verifier('UNE ÉTAPE NE COMPTE PAS POUR UNE QUESTION',
    $c['questions'] === 1, 'compté ' . $c['questions']);

// --- Le même diagnostic d'affilée ---------------------------------------
$repete = [
    $essai('e1', 1000, ['itemSeed' => 'A', 'misconception' => 'oubli.retenue']),
    $essai('e1', 2000, ['itemSeed' => 'B', 'misconception' => 'oubli.retenue']),
    $essai('e1', 3000, ['itemSeed' => 'C', 'misconception' => 'oubli.retenue']),
    $essai('e1', 4000, ['itemSeed' => 'D', 'misconception' => 'autre.chose']),
];
$c = comptesDesBlocages($repete);
verifier('TROIS FOIS LE MÊME DIAGNOSTIC FONT UNE SUITE DE TROIS',
    $c['diagnosticRepete']['distribution']['3'] === 1,
    json_encode($c['diagnosticRepete']['distribution']));
// UNE SUITE DE TROIS FRANCHIT LE SEUIL « DEUX » DEUX FOIS, et c'est tout
// l'intérêt du comptage : ne regarder que la longueur maximale
// sous-estimerait le nombre de moments où le seuil serait atteint.
verifier('et le seuil « deux de suite » y est franchi DEUX fois',
    $c['diagnosticRepete']['franchissements']['2'] === 2,
    json_encode($c['diagnosticRepete']['franchissements']));

// --- Les échecs d'affilée sur la MÊME compétence ------------------------
$melange = [
    $essai('e1', 1000, ['itemSeed' => 'A', 'skillId' => 'num.add']),
    $essai('e1', 2000, ['itemSeed' => 'B', 'skillId' => 'num.add']),
    // Une réussite remet le compteur à zéro.
    $essai('e1', 3000, ['itemSeed' => 'C', 'skillId' => 'num.add', 'correct' => true]),
    $essai('e1', 4000, ['itemSeed' => 'D', 'skillId' => 'num.add']),
    // Un changement de compétence aussi : deux échecs sur deux compétences
    // différentes ne sont pas un blocage, ce sont deux questions difficiles.
    $essai('e1', 5000, ['itemSeed' => 'E', 'skillId' => 'geo.aire']),
];
$c = comptesDesBlocages($melange);
verifier('UNE RÉUSSITE COUPE LA SUITE D\'ÉCHECS',
    $c['echecRepete']['distribution']['2'] === 1
        && $c['echecRepete']['suites'] === 1,
    json_encode($c['echecRepete']));

// --- Deux élèves ne se mélangent pas ------------------------------------
//
// SANS CETTE SÉPARATION, LA MESURE SERAIT TOUTE FAUSSE : deux élèves qui font
// la même erreur chacun une fois seraient comptés comme un élève qui la fait
// deux fois de suite — c'est-à-dire exactement le cas qu'on cherche.
$deux = [
    $essai('e1', 1000, ['itemSeed' => 'A', 'misconception' => 'oubli.retenue']),
    $essai('e2', 2000, ['itemSeed' => 'B', 'misconception' => 'oubli.retenue']),
];
$c = comptesDesBlocages($deux);
verifier('DEUX ÉLÈVES NE FORMENT PAS UNE SUITE',
    $c['eleves'] === 2 && $c['diagnosticRepete']['suites'] === 0,
    json_encode($c['diagnosticRepete']));

// --- Les indices --------------------------------------------------------
$indices = [
    $essai('e1', 1000, ['itemSeed' => 'A', 'hintsUsed' => 2, 'correct' => true]),
    $essai('e1', 2000, ['itemSeed' => 'B', 'correct' => true]),
    $essai('e2', 3000, ['itemSeed' => 'C', 'correct' => true]),
];
$c = comptesDesBlocages($indices);
verifier('LES INDICES SE COMPTENT PAR QUESTION ET PAR ÉLÈVE',
    $c['avecIndice'] === 1 && $c['indices']['total'] === 2
        && $c['indices']['elevesSansIndice'] === 1,
    json_encode($c['indices']));

// --- Le temps, et son écart ---------------------------------------------
$temps = [];
foreach ([5, 6, 7, 8, 40] as $k => $s) {
    $temps[] = $essai('e' . $k, 1000 * ($k + 1),
        ['itemSeed' => 'T' . $k, 'msElapsed' => $s * 1000, 'correct' => true]);
}
$c = comptesDesBlocages($temps);
$t = $c['temps'][0] ?? null;
verifier('LE TEMPS PAR EXERCICE REND SA MÉDIANE ET SON NEUVIÈME DÉCILE',
    $t && $t['n'] === 5 && abs($t['medianeS'] - 7.0) < 0.01 && $t['rapport'] > 3,
    json_encode($t));

// --- ET AUCUN NOM N'EN SORT ---------------------------------------------
//
// LA VÉRIFICATION LA PLUS IMPORTANTE DU LOT. Les identifiants d'élèves entrent
// dans la fonction — il faut bien séparer deux suites d'essais —, et ils ne
// doivent RESSORTIR nulle part. Rémy collera ce bloc de confiance, et c'est
// cette confiance-là qu'on éprouve.
$avecNoms = [
    $essai('SECRET-ELEVE-1', 1000, ['itemSeed' => 'A', 'questionText' => 'SECRET-ENONCE',
        'misconception' => 'oubli.retenue']),
    $essai('SECRET-ELEVE-2', 2000, ['itemSeed' => 'B', 'questionText' => 'SECRET-ENONCE']),
];
$sortie = json_encode(comptesDesBlocages($avecNoms), JSON_UNESCAPED_UNICODE);
verifier('AUCUN IDENTIFIANT D\'ÉLÈVE NE RESSORT DES COMPTES',
    strpos($sortie, 'SECRET-ELEVE') === false, substr($sortie, 0, 120));
verifier('AUCUN ÉNONCÉ NE RESSORT DES COMPTES',
    strpos($sortie, 'SECRET-ENONCE') === false, substr($sortie, 0, 120));

// --- L'ACCORD AVEC LE LOGICIEL, SUR UN SEUL JEU D'ESSAIS ----------------
//
// VOICI LE DÉFAUT LE PLUS COÛTEUX QU'ON PUISSE COMMETTRE ICI SANS QU'IL SE
// VOIE. Ces comptes servent à CHOISIR un seuil ; c'est `js/core/memoireCourte.js`
// qui l'APPLIQUERA. Deux fichiers, deux langages, deux chemins — et rien pour
// les tenir d'accord : ni compilateur, ni types, ni relecture. S'ils comptent
// différemment, la mesure ne prédit pas le comportement, et le seuil que Rémy
// choisira sur elle sera faux. Le défaut ne se manifesterait nulle part : deux
// pages vertes, deux comptages honnêtes, et une décision prise sur le mauvais
// chiffre.
//
// `tests/fixtures/suitesDEchecs.json` est la seule vérité des deux, et
// `tests/memoireCourte.test.mjs` le lit aussi.
$essaisCommuns = json_decode(
    (string) @file_get_contents($RACINE . '/tests/fixtures/suitesDEchecs.json'), true);
verifier('LE JEU D\'ESSAIS COMMUN AUX DEUX LANGAGES EST LISIBLE',
    is_array($essaisCommuns) && count($essaisCommuns['cas'] ?? []) >= 8,
    'cas lus : ' . count($essaisCommuns['cas'] ?? []));

$desaccords = [];
foreach (($essaisCommuns['cas'] ?? []) as $cas) {
    // Une question ratée se modèle par un essai faux jamais repris ; une
    // réussie du premier coup, par un essai juste d'indice 0. C'est le plus
    // court chemin qui donne les mêmes `duPremierCoup` que le logiciel.
    $suite = [];
    foreach ($cas['questions'] as $k => $q) {
        $suite[] = $essai('eleve-unique', 1000 * ($k + 1), [
            'itemSeed' => 'Q' . $k,
            'skillId' => $q['c'],
            'correct' => !empty($q['r']),
            'attemptIndex' => 0,
        ]);
    }
    $vu = comptesDesBlocages($suite)['echecRepete']['plusLongue'];
    if ($vu !== $cas['suiteLaPlusLongue']) {
        $desaccords[] = $cas['nom'] . ' : ' . $vu . ' au lieu de ' . $cas['suiteLaPlusLongue'];
    }
}
verifier('ET LES DEUX COMPTAGES DISENT LA MÊME CHOSE SUR CHACUN DE SES CAS',
    $desaccords === [], implode(' · ', $desaccords));

// --- Une base vide ne casse rien ----------------------------------------
$c = comptesDesBlocages([]);
verifier('UNE BASE SANS AUCUN ESSAI REND DES ZÉROS, PAS UNE ERREUR',
    $c['eleves'] === 0 && $c['questions'] === 0 && $c['temps'] === []);

// --- Et la page s'affiche ------------------------------------------------
//
// Le comptage juste ne sert à rien si la page ne s'ouvre pas : on la demande
// comme le navigateur de Rémy, et l'on vérifie qu'elle porte sa section et pas
// une trace d'erreur PHP.
// ON DEMANDE LA PAGE, ON NE SE RECONNECTE PAS. La session du début vit encore
// dans le pot à biscuits que `page()` partage, et un POST sur `/admin/` est
// REFUSÉ (400) : le portail exige son jeton anti-rejeu, qu'on ne contourne pas.
// C'est exactement ce que cette protection doit faire — l'essai avait tort, pas
// le serveur.
//
// ET L'ÉPREUVE NOMME CE QU'ELLE A VU, pour ne pas accuser le code à sa place :
// un échec dira si les autres sections sont là, c'est-à-dire si l'on regarde
// bien l'administration et non le portail.
$pageAdmin = page('/admin/');
$autresSections = ['depot', 'sante', 'ranger', 'rapport'];
$vuesAutres = array_values(array_filter($autresSections,
    fn ($s) => str_contains($pageAdmin['html'], 'id="' . $s . '"')));
verifier('LA PAGE D\'ADMINISTRATION PORTE LA SECTION DES BLOCAGES',
    str_contains($pageAdmin['html'], 'id="blocages"'),
    'code ' . $pageAdmin['code'] . ', autres sections vues : '
        . (implode(', ', $vuesAutres) ?: 'AUCUNE — on regarde le portail'));
// ET ELLE A VRAIMENT LU LA BASE. Le harnais a fait répondre des élèves plus
// haut : la section doit donc compter des questions, et non annoncer « rien
// encore ». Sans cette ligne, une requête SQL cassée passerait inaperçue —
// la page s'afficherait, vide et paisible.
// ET ELLE A VRAIMENT LU LA BASE. Le harnais a fait répondre des élèves plus
// haut : la section doit donc avoir déchiffré de vrais essais, et non annoncer
// « rien encore ». Sans cette ligne, une requête SQL cassée passerait
// inaperçue — la page s'afficherait, vide et paisible, et l'épreuve au-dessus
// resterait verte.
// ET ELLE LE DIT EN FRANÇAIS, PAS SEULEMENT EN CHIFFRES.
//
// RÉMY : « je ne comprends pas les blocages en compte ». La page affichait mes
// chiffres de travail — « neuvième décile », « franchissements » — et lui
// demandait de me les recopier. Les phrases sont maintenant la PAGE, et les
// chiffres sont repliés dessous.
//
// Sans cette vérification, la moitié lisible pourrait disparaître sans que
// rien ne rougisse : la vérification suivante ne regarde que le bloc brut,
// qui est précisément ce qu'il ne comprenait pas.
// ON NE CHERCHE PAS « JE PROPOSE », et c'est l'épreuve elle-même qui me l'a
// appris : sur une base d'essai où personne n'a raté deux questions de suite,
// la page dit « le seuil ne se déclencherait jamais » — et c'est la bonne
// réponse, pas un défaut. Un avis qu'on exige toujours obligerait la page à en
// inventer un.
//
// Ce qu'on garde est donc : le COMPTE, la QUESTION, et le bloc d'AVIS, quel
// que soit ce qu'il dit.
$vuesPhrases = array_values(array_filter([
    'compte' => str_contains($pageAdmin['html'], 'ont répondu à'),
    'question' => str_contains($pageAdmin['html'], 'faut-il lui pousser un indice'),
    'indices' => str_contains($pageAdmin['html'], 'Pourquoi le pousser'),
    'avis' => str_contains($pageAdmin['html'], 'class="avis"'),
]));
verifier('ET ELLE POSE SA QUESTION EN FRANÇAIS, AVANT SES CHIFFRES',
    count($vuesPhrases) === 4, count($vuesPhrases) . ' phrase(s) sur 4');
verifier('ET ELLE A COMPTÉ DE VRAIS ESSAIS, LUS EN BASE',
    str_contains($pageAdmin['html'], 'Lu : ')
        && !str_contains($pageAdmin['html'], 'La lecture a échoué')
        && !str_contains($pageAdmin['html'], 'Aucun essai enregistré'),
    'la section est là mais n\'a rien compté — requête ou déchiffrement muet');
// ELLE LIT LE JOURNAL DU SERVEUR, ET NON L'ÉCRAN — et c'est une correction,
// pas un raffinement.
//
// MESURÉ : en déplaçant les phrases de cette section vers le noyau, j'ai laissé
// une fonction déclarée DANS une autre. PHP est mort d'un « Cannot redeclare
// function » au second appel, la section s'est affichée entièrement VIDE — et
// cette vérification est restée VERTE, parce que `display_errors` est éteint :
// le fatal part dans le journal, jamais dans la page. Elle donnait donc
// exactement l'assurance qu'elle prétendait donner, à l'envers.
//
// Ce sont les deux vérifications ci-dessus — celles qui exigent un CONTENU —
// qui ont attrapé le défaut. Celle-ci lit maintenant là où PHP parle.
$journal = (string) @file_get_contents($BAC . '/serveur.log');
$criees = [];
foreach (['Fatal error', 'Parse error', 'Warning:', 'Deprecated:'] as $quoi) {
    if (stripos($journal, $quoi) !== false) $criees[] = $quoi;
}
// LES CRÉDITS NOMMENT QUELQU'UN, ET RAPPELLENT LA LIGNE ROUGE.
//
// RÉMY, pour les mille versions : « C est pas mal sinon des crédits en plus ».
// Il n'y avait aucune page de crédits — mille versions, et nulle part le nom de
// celui qui a décidé de chacune.
//
// On exige la PRÉSENCE de ce qui fait cette page, et non l'absence d'une
// erreur : une section vide s'afficherait sans rien casser, et c'est
// exactement ce qui vient d'arriver à la section voisine (voir plus haut, le
// fatal que le journal seul montrait).
verifier('LA PAGE « À PROPOS » NOMME SON AUTEUR ET RAPPELLE LA LIGNE ROUGE',
    str_contains($pageAdmin['html'], 'professeur de')
    && str_contains($pageAdmin['html'], 'Rien ne remplace le geste')
    && str_contains($pageAdmin['html'], 'Anthropic'),
    'vu : '
        . (str_contains($pageAdmin['html'], 'professeur de') ? 'auteur ' : '')
        . (str_contains($pageAdmin['html'], 'Rien ne remplace le geste') ? 'ligne-rouge ' : '')
        . (str_contains($pageAdmin['html'], 'Anthropic') ? 'qui-a-écrit' : ''));

verifier('ET LE SERVEUR N\'A CRIÉ AUCUNE ERREUR PHP, DE TOUT L\'ESSAI',
    $criees === [] && stripos($pageAdmin['html'], 'Fatal error') === false,
    $criees ? implode(', ', $criees) . ' — voir ' . $BAC . '/serveur.log' : '');

// --------------------------------------------------------------- Le bilan ---

echo "\n" . str_repeat('─', 60) . "\n";
if ($echecs) {
    echo "\033[31m" . count($echecs) . " échec(s)\033[0m sur " . ($reussis + count($echecs)) . " vérifications :\n";
    foreach ($echecs as $e) {
        echo "  · $e\n";
    }
    echo "\nJournal du serveur : " . $BAC . "/serveur.log\n";
    exit(1);
}
echo "\033[32mTout passe\033[0m — $reussis vérifications.\n";
exit(0);
