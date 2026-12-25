<?php
declare(strict_types=1);

/**
 * LA BIBLIOTHÈQUE — des feuilles à imprimer, rangées dans le site, pour un seul
 * professeur.
 *
 * Rémy, 25 décembre : « une partie bibliothèque activé QUE pour moi […] où on
 * mettra les énigmes », puis « j'aimerai déposer des fichiers dans cette
 * bibliothèque ».
 *
 * QUI ENTRE. Le serveur décide, jamais l'écran : cacher un bouton ne protège
 * rien, et ces dossiers contiennent les SOLUTIONS que des élèves chercheraient.
 * On compare l'EMPREINTE de l'adresse du compte, pas l'adresse : le code du site
 * se lit, et une adresse personnelle n'a rien à y faire.
 *
 * DEUX RAYONNAGES, DEUX DOSSIERS, tous deux fermés au web par `api/.htaccess` :
 *   · `api/lib/bibliotheque/` — ce qui est livré avec le logiciel ;
 *   · `bibliotheque/` à côté de la base — ce que le professeur dépose. Une mise à
 *     jour n'écrit jamais là (`deposer.php` refuse `api/data/`).
 *
 * UN FICHIER DÉPOSÉ NE S'EXÉCUTE PAS. Il est rangé sous un nom tiré au sort, sans
 * son extension, et c'est ce script qui le rend, avec un type pris dans une liste
 * courte. Un `.php` ou un `.html` déposé n'est donc jamais lu comme tel.
 */

require_once __DIR__ . '/db.php';

/** L'empreinte (sha-256) des adresses qui voient la bibliothèque. */
const BIB_LECTEURS = ['f5a4561a86eff5db9ff891719ca2bde48d72c3be3a5f1170847fdaac5e33b8aa'];

/** Combien de temps vaut un lien de lecture : le temps d'une séance de travail. */
const BIB_DUREE = 7200;

/** Ce qu'on accepte, et le type sous lequel on le rend. `true` : lisible dans l'onglet. */
const BIB_TYPES = [
    'pdf' => ['application/pdf', true],
    'png' => ['image/png', true], 'jpg' => ['image/jpeg', true], 'jpeg' => ['image/jpeg', true],
    'webp' => ['image/webp', true], 'gif' => ['image/gif', true],
    'docx' => ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', false],
    'xlsx' => ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', false],
    'pptx' => ['application/vnd.openxmlformats-officedocument.presentationml.presentation', false],
    'odt' => ['application/vnd.oasis.opendocument.text', false],
    'ods' => ['application/vnd.oasis.opendocument.spreadsheet', false],
    'odp' => ['application/vnd.oasis.opendocument.presentation', false],
    'ggb' => ['application/octet-stream', false], 'sb3' => ['application/octet-stream', false],
    'zip' => ['application/zip', false],
];

function bibOuvertePour(array $teacher): bool
{
    $e = hash('sha256', mb_strtolower(trim((string) ($teacher['email'] ?? ''))));
    // On peut en ajouter dans config.php : 'bibliotheque' => ['collegue@…'].
    $autres = array_map(static fn ($a) => hash('sha256', mb_strtolower(trim((string) $a))), (array) (config()['bibliotheque'] ?? []));
    foreach (array_merge(BIB_LECTEURS, $autres) as $l) if (hash_equals($l, $e)) return true;
    return false;
}

/** Le dossier des dépôts : à côté de la base, là où une mise à jour n'écrit pas. */
function bibDossier(): string
{
    $c = config();
    $base = ($c['db_driver'] ?? 'sqlite') === 'sqlite' && !empty($c['db_file'])
        ? dirname((string) $c['db_file']) : dirname(__DIR__) . '/data';
    return $base . '/bibliotheque';
}

/** Le registre des dépôts. Un fichier abîmé rend une liste vide, jamais une page blanche. */
function bibRegistre(): array
{
    $r = json_decode((string) @file_get_contents(bibDossier() . '/registre.json'), true);
    return is_array($r) ? array_values(array_filter($r, 'is_array')) : [];
}

/**
 * CHANGER LE REGISTRE SOUS VERROU : deux onglets ouverts qui déposent en même
 * temps ne doivent pas s'effacer l'un l'autre. Et l'écriture passe par un fichier
 * voisin, renommé ensuite : une coupure au milieu laisse l'ancien registre entier.
 */
function bibChanger(callable $faire): mixed
{
    $d = bibDossier();
    if (!is_dir($d)) @mkdir($d, 0750, true);
    if (!is_dir($d) || !is_writable($d)) {
        fail(500, 'bibliotheque_fermee', "Le site n'arrive pas à écrire dans son dossier de données.");
    }
    if (!is_file($d . '/.htaccess')) @file_put_contents($d . '/.htaccess', "Require all denied\n");
    $v = fopen($d . '/.verrou', 'c');
    flock($v, LOCK_EX);
    try {
        $r = bibRegistre();
        $rendu = $faire($r);
        $tmp = $d . '/registre.' . bin2hex(random_bytes(4)) . '.tmp';
        file_put_contents($tmp, json_encode($r, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
        rename($tmp, $d . '/registre.json');
        return $rendu;
    } finally { flock($v, LOCK_UN); fclose($v); }
}

/** Ce qui est livré avec le logiciel : seulement les fichiers vraiment présents. */
function bibLivres(): array
{
    $d = __DIR__ . '/bibliotheque';
    $l = json_decode((string) @file_get_contents($d . '/catalogue.json'), true);
    $out = [];
    foreach (is_array($l) ? $l : [] as $doc) {
        $f = [];
        foreach ($doc['fichiers'] ?? [] as $x) {
            $chemin = $d . '/' . basename((string) $x['fichier']);
            if (!is_file($chemin)) continue;
            $f[] = ['id' => 'l-' . $x['fichier'], 'nom' => $x['nom'], 'type' => 'pdf',
                    'octets' => filesize($chemin), 'telecharge' => $x['fichier']];
        }
        if (!$f) continue;
        $v = $d . '/' . $doc['id'] . '.webp';
        $out[] = ['id' => 'l-' . $doc['id'], 'titre' => $doc['titre'], 'dit' => $doc['dit'], 'rayon' => $doc['rayon'],
                  'livre' => true, 'fichiers' => $f,
                  'vignette' => is_file($v) ? 'data:image/webp;base64,' . base64_encode((string) file_get_contents($v)) : ''];
    }
    return $out;
}

/** Le chemin, le type et le nom d'un fichier — ou null s'il n'existe pas. */
function bibTrouver(string $id): ?array
{
    if (str_starts_with($id, 'l-')) {
        foreach (bibLivres() as $doc) foreach ($doc['fichiers'] as $f) {
            if ($f['id'] === $id) return [__DIR__ . '/bibliotheque/' . basename($f['telecharge']), 'pdf', $f['telecharge']];
        }
        return null;
    }
    foreach (bibRegistre() as $doc) foreach ($doc['fichiers'] as $f) {
        $chemin = bibDossier() . '/' . $f['id'];
        if ($f['id'] === $id && preg_match('/^[a-f0-9]{24}$/', $id) && is_file($chemin)) return [$chemin, $f['type'], $f['telecharge']];
    }
    return null;
}

function bibSigne(string $id, int $fin): string
{
    return substr(hash_hmac('sha256', "bibliotheque|$id|$fin", config()['app_secret']), 0, 32);
}

/**
 * RENDRE UN FICHIER, PAR UN LIEN SIGNÉ QUI EXPIRE. Un onglet neuf n'envoie pas le
 * jeton du professeur ; lui faire passer le fichier par la mémoire de la page
 * coûtait dix mégaoctets et ne s'ouvrait pas sur une tablette.
 */
function bibServir(): void
{
    $id = (string) ($_GET['f'] ?? ''); $fin = (int) ($_GET['fin'] ?? 0);
    if ($fin < time() || !hash_equals(bibSigne($id, $fin), (string) ($_GET['s'] ?? ''))) {
        http_response_code(403);
        header('Content-Type: text/plain; charset=utf-8');
        echo "Ce lien a expiré. Rouvrez la bibliothèque, puis le fichier.";
        exit;
    }
    $t = bibTrouver($id);
    if (!$t) { http_response_code(404); header('Content-Type: text/plain; charset=utf-8'); echo "Ce fichier n'existe plus."; exit; }
    [$chemin, $type, $nom] = $t;
    [$mime, $lisible] = BIB_TYPES[$type] ?? ['application/octet-stream', false];
    while (ob_get_level()) ob_end_clean();
    header_remove('Cache-Control');
    header('Content-Type: ' . $mime);
    header('Content-Length: ' . filesize($chemin));
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: private, no-store');
    header('Content-Disposition: ' . ($lisible && empty($_GET['garder']) ? 'inline' : 'attachment')
        . '; filename="' . preg_replace('/[^A-Za-z0-9._-]+/', '-', $nom) . "\"; filename*=UTF-8''" . rawurlencode($nom));
    readfile($chemin);
    exit;
}

/** Un texte court venu du professeur : une ligne, sans signe de commande. */
function bibTexte(mixed $t, int $max): string
{
    return mb_substr(trim((string) preg_replace('/[\x00-\x1F\x7F]+/u', ' ', (string) $t)), 0, $max);
}

/** « 128 Mo » : la plus petite des deux bornes de PHP, en octets. */
function bibPlafond(): int
{
    $l = array_filter(array_map(static function (string $cle): int {
        $v = trim((string) ini_get($cle)); $u = strtolower(substr($v, -1));
        return (int) ((float) $v * (['g' => 1073741824, 'm' => 1048576, 'k' => 1024][$u] ?? 1));
    }, ['upload_max_filesize', 'post_max_size']));
    return $l ? min($l) : 0;
}

/** Ranger un fichier reçu. Rend sa fiche, ou arrête avec une phrase claire. */
function bibRecevoir(array $f, string $nom): array
{
    $e = (int) ($f['error'] ?? UPLOAD_ERR_NO_FILE);
    if ($e === UPLOAD_ERR_INI_SIZE || $e === UPLOAD_ERR_FORM_SIZE) {
        fail(413, 'trop_lourd', 'Fichier trop lourd : cet hébergement accepte ' . (int) (bibPlafond() / 1048576) . ' Mo au plus.');
    }
    if ($e !== UPLOAD_ERR_OK) fail(400, 'envoi_coupe', "Le fichier n'est pas arrivé en entier. Réessayez.");
    $orig = bibTexte(basename((string) $f['name']), 120);
    $ext = strtolower(pathinfo($orig, PATHINFO_EXTENSION));
    if (!isset(BIB_TYPES[$ext])) {
        fail(415, 'type_refuse', 'Ce genre de fichier n\'est pas accepté. Possibles : PDF, images, Word, Excel, PowerPoint, LibreOffice, GeoGebra, Scratch, zip.');
    }
    // UN PDF COMMENCE PAR « %PDF » : une page renommée ne passe pas pour un PDF.
    if ($ext === 'pdf' && !str_contains((string) file_get_contents($f['tmp_name'], false, null, 0, 1024), '%PDF')) {
        fail(415, 'pas_un_pdf', "Ce fichier porte le nom d'un PDF, mais ce n'en est pas un.");
    }
    $id = bin2hex(random_bytes(12));
    if (!move_uploaded_file($f['tmp_name'], bibDossier() . '/' . $id)) {
        fail(500, 'bibliotheque_fermee', "Le site n'arrive pas à écrire dans son dossier de données.");
    }
    return ['id' => $id, 'nom' => $nom, 'type' => $ext, 'octets' => filesize(bibDossier() . '/' . $id), 'telecharge' => $orig];
}

function handleTeacherBibliotheque(): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') bibServir();
    $teacher = requireTeacher();
    $multi = str_starts_with((string) ($_SERVER['CONTENT_TYPE'] ?? ''), 'multipart/form-data');
    // TROP LOURD, PHP JETTE TOUT le corps sans rien dire : ni champ, ni fichier.
    if ($multi && !$_POST && !$_FILES) {
        fail(413, 'trop_lourd', 'Fichier trop lourd : cet hébergement accepte ' . (int) (bibPlafond() / 1048576) . ' Mo au plus.');
    }
    $body = $multi ? $_POST : jsonBody();
    $action = (string) ($body['action'] ?? 'ouverte');
    $ouverte = bibOuvertePour($teacher);
    // « NON » SE DIT SANS ERREUR à qui demande si le bouton doit paraître…
    if ($action === 'ouverte') respond(['ouverte' => $ouverte]);
    // … mais tout le reste est refusé. PAS en 403 : l'écran lirait « connexion
    // expirée » et oublierait le jeton d'un professeur qui n'a rien fait de mal.
    if (!$ouverte) fail(404, 'pas_de_bibliotheque', "Ce compte n'a pas de bibliothèque.");

    if ($action === 'liste') {
        $fin = time() + BIB_DUREE; $docs = array_merge(bibLivres(), array_reverse(bibRegistre()));
        foreach ($docs as &$d) foreach ($d['fichiers'] as &$f) {
            $f['lien'] = '/teacher/bibliotheque?' . http_build_query(['f' => $f['id'], 'fin' => $fin, 's' => bibSigne($f['id'], $fin)]);
            $f['lisible'] = BIB_TYPES[$f['type']][1] ?? false;
        }
        unset($d, $f);
        respond(['documents' => $docs, 'plafond' => bibPlafond(), 'types' => array_keys(BIB_TYPES)]);
    }
    if ($action === 'deposer') {
        if (empty($_FILES['fichier'])) fail(400, 'sans_fichier', 'Choisissez un fichier.');
        $titre = bibTexte($body['titre'] ?? '', 90) ?: bibTexte(pathinfo((string) $_FILES['fichier']['name'], PATHINFO_FILENAME), 90);
        bibChanger(static function (array &$r) use ($body, $titre) {
            $fichiers = [bibRecevoir($_FILES['fichier'], 'La feuille')];
            if (!empty($_FILES['solution']) && ($_FILES['solution']['error'] ?? 4) !== UPLOAD_ERR_NO_FILE) {
                $fichiers[] = bibRecevoir($_FILES['solution'], 'La solution');
            }
            $v = (string) ($body['vignette'] ?? '');
            $r[] = ['id' => bin2hex(random_bytes(8)), 'titre' => $titre, 'dit' => bibTexte($body['dit'] ?? '', 200),
                    'rayon' => bibTexte($body['rayon'] ?? '', 40) ?: 'Mes fichiers', 'quand' => time(), 'fichiers' => $fichiers,
                    'vignette' => strlen($v) < 60000 && preg_match('#^data:image/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$#', $v) ? $v : ''];
        });
        respond(['ok' => true]);
    }
    if ($action === 'modifier' || $action === 'supprimer') {
        $id = (string) ($body['id'] ?? '');
        $trouve = bibChanger(static function (array &$r) use ($id, $body, $action) {
            foreach ($r as $k => $d) {
                if (($d['id'] ?? '') !== $id) continue;
                if ($action === 'supprimer') {
                    foreach ($d['fichiers'] as $f) if (preg_match('/^[a-f0-9]{24}$/', $f['id'])) @unlink(bibDossier() . '/' . $f['id']);
                    array_splice($r, $k, 1);
                } else {
                    $r[$k]['titre'] = bibTexte($body['titre'] ?? '', 90) ?: $d['titre'];
                    $r[$k]['dit'] = bibTexte($body['dit'] ?? $d['dit'], 200);
                    $r[$k]['rayon'] = bibTexte($body['rayon'] ?? '', 40) ?: $d['rayon'];
                }
                return true;
            }
            return false;
        });
        if (!$trouve) fail(404, 'inconnu', "Ce document n'est plus dans la bibliothèque.");
        respond(['ok' => true]);
    }
    fail(400, 'action_inconnue', 'Demande inconnue.');
}
