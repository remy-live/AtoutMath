<?php
// LA CLÉ DE PARTIE DU RELAIS — ce qui laisse entrer une tablette, et elle seule.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, après l'essai du 16 décembre (OVH : médiane 46 à 120 ms, une réponse
// sur vingt au-delà de 946 ms ; Cloudflare : 28 ms, 40 ms au pire, à 20
// échanges par seconde) : « oui », puis « et si un jour je commercialise
// Atout Math ou que je l'ouvre aux collègues, que faudra-t-il faire ».
//
// ── LE PARTAGE DES RÔLES, ET IL NE BOUGE PAS ──────────────────────────────
//
// OVH GARDE TOUT CE QUI COMPTE : qui est dans la classe, qui a pris un nombre
// (l'index d'unicité de `jeu_prises`), les scores. Le relais ne transporte
// QUE des positions, d'une tablette aux autres, et ne garde rien.
//
// ── CE QUE CLOUDFLARE VOIT, ET C'EST POUR LA SECONDE QUESTION ─────────────
//
// Cloudflare est une entreprise américaine. Le jour où des collègues
// l'emploient, l'établissement est responsable des données de ses élèves :
// le plus simple est donc qu'il n'en passe AUCUNE. Le relais voit
//   - un nom de salle tiré d'une empreinte (classe, partie) : rien à relire ;
//   - une « place » de huit signes, tirée de (classe, partie, élève) : elle
//     change à chaque partie, et ne se remonte pas jusqu'à l'élève sans le
//     secret de ce serveur ;
//   - des coordonnées sur un terrain de jeu.
// Pas de prénom, pas d'identifiant, pas de note. Les prénoms continuent de
// voyager par OVH, comme avant.
//
// ── POURQUOI LE RELAIS DEMANDE À OVH, AU LIEU DE VÉRIFIER TOUT SEUL ───────
//
// Une signature vérifiable par Cloudflare exigerait de poser un secret des
// deux côtés : un réglage de plus dans GitHub, un autre dans `config.php`, et
// deux valeurs qui doivent rester égales. Rémy a mis une heure à poser les
// deux premiers. Ici la clé est signée par le secret QUE CE SERVEUR A DÉJÀ
// (`app_secret`), et le relais la fait vérifier par la route `/relais/verifier`
// — une fois par tablette et par partie, pas à chaque message. Le jour où un
// collègue installe son propre AtoutMath, il n'a rien à régler non plus : il
// suffit que son adresse figure dans la liste du relais (`SITES`).

/**
 * L'ADRESSE DU RELAIS. Celle que GitHub a déposée le 16 décembre ; un
 * `'relais' => ''` dans `config.php` l'éteint, une autre adresse la remplace.
 *
 * ELLE NE COMMENCE QUE PAR `wss://` ET NE FINIT QUE PAR `.workers.dev` : c'est
 * ce que la politique de sécurité des pages laisse ouvrir (`tools/csp.mjs`).
 * Une adresse qui ne le respecte pas serait refusée par le navigateur sans
 * un mot ; on préfère la refuser ici, où l'on peut le dire.
 */
const RELAIS_PAR_DEFAUT = 'wss://atoutmath-relais.devoddere-remy.workers.dev';

/** Les jeux dont les positions passent par le relais. Le plateau d'abord. */
const JEUX_PAR_LE_RELAIS = ['plateau', 'sprint', 'micro'];

function adresseDuRelais(): string
{
    $c = config();
    $a = array_key_exists('relais', $c) ? (string) $c['relais'] : RELAIS_PAR_DEFAUT;
    return preg_match('#^wss://[a-z0-9.-]+\.workers\.dev$#', $a) ? $a : '';
}

/** Une empreinte courte, signée par le secret de ce serveur. */
function empreinteDuRelais(string $quoi, int $longueur): string
{
    return substr(hash_hmac('sha256', 'relais|' . $quoi, (string) (config()['app_secret'] ?? '')), 0, $longueur);
}

/** Le nom de la salle d'une partie. Les trente tablettes calculent le même. */
function salleDeLaPartie(array $classe): string
{
    return 'p-' . empreinteDuRelais('salle|' . $classe['id'] . '|' . (int) ($classe['jeu_debut'] ?? 0), 24);
}

/** La place d'un élève dans cette partie-ci : huit signes, sans retour possible vers lui. */
function placeDansLaPartie(array $classe, string $eleveId): string
{
    return empreinteDuRelais('place|' . $classe['id'] . '|' . (int) ($classe['jeu_debut'] ?? 0)
        . '|' . $eleveId, 8);
}

/** La partie en cours passe-t-elle par le relais ? */
function partieParLeRelais(array $classe): bool
{
    return in_array((string) ($classe['jeu_type'] ?? ''), JEUX_PAR_LE_RELAIS, true)
        && adresseDuRelais() !== '';
}

/**
 * L'ADRESSE DE CETTE API, vue de dehors — c'est là que le relais rappellera.
 *
 * ON LA CALCULE DE LA REQUÊTE MÊME : le site de Rémy, un site d'essai sur un
 * port local et l'installation d'un collègue n'ont pas la même, et aucune ne
 * doit s'écrire à la main.
 */
function adresseDeCetteApi(): string
{
    $https = (($_SERVER['HTTPS'] ?? '') !== '' && ($_SERVER['HTTPS'] ?? '') !== 'off')
        || strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https';
    $hote = preg_replace('/[^A-Za-z0-9.:-]/', '', (string) ($_SERVER['HTTP_HOST'] ?? 'localhost'));
    $base = rtrim(dirname($_SERVER['SCRIPT_NAME'] ?? '/api/index.php'), '/');
    return ($https ? 'https' : 'http') . '://' . $hote . $base;
}

/**
 * CE QUE LA TABLETTE REÇOIT POUR ENTRER DANS LA SALLE.
 *
 * LA CLÉ VAUT JUSQU'À DEUX MINUTES APRÈS LA FIN : une tablette qui se
 * reconnecte pendant la dernière seconde doit pouvoir le faire, et une clé
 * récupérée après la partie ne doit plus rien ouvrir.
 */
function cleDuRelais(array $classe, string $eleveId): ?array
{
    if (!partieParLeRelais($classe)) {
        return null;
    }
    $salle = salleDeLaPartie($classe);
    $place = placeDansLaPartie($classe, $eleveId);
    $expire = (int) ($classe['jeu_fin'] ?? 0) + 120;
    $charge = $salle . '.' . $place . '.' . $expire;
    return [
        'adresse' => adresseDuRelais(),
        'salle' => $salle,
        'place' => $place,
        'jeton' => $charge . '.' . empreinteDuRelais('jeton|' . $charge, 32),
        'api' => adresseDeCetteApi(),
    ];
}

/**
 * LE RELAIS DEMANDE : « CETTE CLÉ EST-ELLE DE TOI ? »
 *
 * On ne rend que ce que la clé contient déjà — la salle, la place —, et
 * seulement si la signature est la nôtre et qu'elle n'a pas expiré. Une
 * mauvaise clé ne reçoit qu'un « non », sans dire pourquoi.
 */
function verifierUneCleDuRelais(string $jeton): array
{
    $morceaux = explode('.', $jeton);
    if (count($morceaux) !== 4) {
        return ['ok' => false];
    }
    [$salle, $place, $expire, $signature] = $morceaux;
    $charge = $salle . '.' . $place . '.' . $expire;
    if (!preg_match('/^p-[0-9a-f]{24}$/', $salle) || !preg_match('/^[0-9a-f]{8}$/', $place)
        || !ctype_digit($expire)
        || !hash_equals(empreinteDuRelais('jeton|' . $charge, 32), $signature)) {
        return ['ok' => false];
    }
    if ((int) $expire < time()) {
        return ['ok' => false];
    }
    return ['ok' => true, 'salle' => $salle, 'place' => $place, 'expire' => (int) $expire];
}
