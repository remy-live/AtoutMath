<?php
declare(strict_types=1);

/**
 * LE SITE DE LA CLASSE, SUR L'ORDINATEUR DU PROFESSEUR : sa configuration et son compte.
 *
 * RÉMY : « on cree un réseau wifi sans internet et des tablettes avec accès à ce wifi on peut jouer en réseau ? »
 *
 * Usage : php tools/classe/preparer.php <dossier des données>
 * La première fois, il tire les secrets et crée le compte ; ensuite il ne touche à rien. Les données vivent HORS du dossier du
 * logiciel : remplacer AtoutMath par une version plus récente ne les efface pas.
 */

$D = rtrim((string) ($argv[1] ?? ''), '/');
if ($D === '' || (!is_dir($D) && !mkdir($D, 0700, true))) { fwrite(STDERR, "Dossier des données impossible à créer.\n"); exit(1); }
$racine = getenv('ATOUTMATH_RACINE') ?: dirname(__DIR__, 2);
$config = "$D/config.php";
if (!is_file($config)) {
    $ok = file_put_contents($config, "<?php\nreturn " . var_export([
        'db_driver' => 'sqlite', 'db_file' => "$D/classe.sqlite", 'app_secret' => bin2hex(random_bytes(32)), 'data_key' => bin2hex(random_bytes(32)),
        'allowed_origins' => [], 'retention_days' => 365,
    ], true) . ";\n");
    if (!$ok) { fwrite(STDERR, "Écriture impossible dans $D\n"); exit(1); }
    chmod($config, 0600);
}
putenv("ATOUTMATH_CONFIG=$config");
require_once "$racine/api/lib/schema.php";
migrer();

$compte = "$D/compte.json";
if (!is_file($compte)) {
    // UN MOT DE PASSE QU'ON RECOPIE SANS SE TROMPER : deux mots et quatre chiffres. Il ne sort pas de cet ordinateur.
    $mots = ['soleil', 'tablier', 'carotte', 'planete', 'guitare', 'horloge', 'pinceau', 'riviere', 'cerise', 'moulin', 'fusee', 'violon', 'castor', 'abricot', 'boussole', 'tortue'];
    $mdp = $mots[random_int(0, 15)] . '-' . $mots[random_int(0, 15)] . '-' . random_int(1000, 9999);
    db()->prepare('INSERT INTO teachers (id, display_name, email, password_hash) VALUES (?,?,?,?)')
        ->execute([uuidv4(), 'Professeur', 'prof@classe.local', password_hash($mdp, PASSWORD_DEFAULT)]);
    file_put_contents($compte, json_encode(['email' => 'prof@classe.local', 'mdp' => $mdp])); chmod($compte, 0600);
}
echo "Données prêtes : $D\n";
