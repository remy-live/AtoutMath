<?php
declare(strict_types=1);

/**
 * CE QUE L'ORDINATEUR DU PROFESSEUR SERT À LA CLASSE, et surtout ce qu'il ne sert pas.
 *
 * Le serveur intégré de PHP ne lit pas `.htaccess` : sans ce fichier, une tablette pourrait demander `api/config.php`, la base ou
 * les outils. On refuse donc ici ce qu'Apache refuse chez l'hébergeur. La page « /classe » porte le mot de passe du professeur :
 * elle ne répond qu'à l'ordinateur lui-même.
 */

$racine = getenv('ATOUTMATH_RACINE') ?: dirname(__DIR__, 2);
$D = (string) getenv('ATOUTMATH_DONNEES');
$chemin = rawurldecode(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/');
$ici = in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true);

if ($chemin === '/classe') {
    if (!$ici) { http_response_code(404); return true; }
    require __DIR__ . '/page.php';
    return true;
}
if (preg_match('#(^|/)\.|^/(tests|tools|outils|imports|docs|relais|livraison|equipe|node_modules)(/|$)|^/api/(config\.php|data|lib|tools)(/|$)|\.(sqlite[^/]*|db|sql|mjs|command|md|json\.lock)$|^/(package|deposer)#i', $chemin)
    && !str_starts_with($chemin, '/.well-known/')) { http_response_code(404); return true; }

// L'API, et ses pages à elle : le serveur intégré sait les exécuter.
if ($chemin === '/api' || str_starts_with($chemin, '/api/')) return false;

// LES LIENS COURTS, avec la règle écrite dans `.htaccess` : la même que chez l'hébergeur.
$fichier = realpath($racine . ($chemin === '/' ? '/index.html' : $chemin));
if ($fichier === false && preg_match('/^\s*RewriteRule \^(.+)\$ index\.html \[NC,L\]/m', (string) @file_get_contents("$racine/.htaccess"), $r)
    && preg_match('#^/(' . $r[1] . ')$#i', $chemin)) $fichier = "$racine/index.html";
if ($fichier !== false && is_dir($fichier)) $fichier = realpath("$fichier/index.html");
if ($fichier === false || !str_starts_with($fichier, realpath($racine) . DIRECTORY_SEPARATOR) || !is_file($fichier)) { http_response_code(404); return true; }

$ext = strtolower(pathinfo($fichier, PATHINFO_EXTENSION));
if ($ext === 'php') return false;
$types = ['html' => 'text/html; charset=UTF-8', 'js' => 'text/javascript; charset=UTF-8', 'css' => 'text/css; charset=UTF-8', 'json' => 'application/json', 'svg' => 'image/svg+xml', 'webmanifest' => 'application/manifest+json',
    'png' => 'image/png', 'jpg' => 'image/jpeg', 'webp' => 'image/webp', 'gif' => 'image/gif', 'ico' => 'image/x-icon', 'woff2' => 'font/woff2', 'ttf' => 'font/ttf', 'mp3' => 'audio/mpeg', 'mp4' => 'video/mp4', 'pdf' => 'application/pdf', 'txt' => 'text/plain; charset=UTF-8', 'wasm' => 'application/wasm'];
$etag = '"' . dechex(filemtime($fichier)) . '-' . dechex(filesize($fichier)) . '"';
header('Content-Type: ' . ($types[$ext] ?? 'application/octet-stream'));
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
// TRENTE TABLETTES SUR UNE PETITE BORNE WI-FI : « rien n'a changé » coûte cent octets, et le reste part compressé.
header('Cache-Control: no-cache');
header("ETag: $etag");
if ($ext === 'html' && preg_match('/' . (basename($fichier) === 'bac-python.html' ? '<Files "bac-python\.html">\s*' : '') . 'Header always set Content-Security-Policy "([^"]+)"/', (string) @file_get_contents("$racine/.htaccess"), $m)) header('Content-Security-Policy: ' . $m[1]);
if (($_SERVER['HTTP_IF_NONE_MATCH'] ?? '') === $etag) { http_response_code(304); return true; }
if ($D !== '' && isset($types[$ext]) && preg_match('/^(html|js|css|json|svg|webmanifest|txt|ttf)$/', $ext) && filesize($fichier) > 1024 && str_contains($_SERVER['HTTP_ACCEPT_ENCODING'] ?? '', 'gzip') && function_exists('gzencode')) {
    @mkdir("$D/gz", 0700); $gz = "$D/gz/" . sha1($fichier . $etag);
    if (!is_file($gz)) { $t = "$gz." . getmypid(); if (@file_put_contents($t, gzencode((string) file_get_contents($fichier), 6)) !== false) @rename($t, $gz); }
    if (is_file($gz)) { header('Content-Encoding: gzip'); header('Vary: Accept-Encoding'); $fichier = $gz; }
}
header('Content-Length: ' . filesize($fichier));
if ($_SERVER['REQUEST_METHOD'] !== 'HEAD') readfile($fichier);
return true;
