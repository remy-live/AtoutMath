<?php
declare(strict_types=1);

/**
 * LES LIENS COURTS — quatre lettres au lieu de mille caractères.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * RÉMY, 22 décembre : « J'aimerai que l'on trouve un moyen d'envoyer un lien
 * d'exercice où on a modifié juste qqs paramètres et qui permettrait de ne pas
 * avoir un code à rallonge et donc pouvoir faire des boîtes de jeu ou envoyer
 * un lien mais qui ne fait pas 1000 caractères. […] Le lien le plus court sera
 * le mieux. »
 *
 * CE QUI RENDAIT LE LIEN LONG : il PORTAIT le travail entier. Mesuré : un seul
 * réglage à cases, 137 caractères ; une boîte de trois jeux, 197 ; une boîte de
 * dix jeux réglés, 1 350. Aucun encodage ne descend cela à quelque chose qu'on
 * écrit au tableau.
 *
 * LE CONTENU RESTE DONC ICI, et le lien n'en porte que la clé. C'est le même
 * code qu'avant (`Shortcodes.encodePath`), rangé tel quel : le client le relit
 * par le même décodeur, donc un parcours garde la même identité et la même
 * progression, qu'on l'ait reçu par la clé, par l'ancien lien ou par sa classe.
 *
 * ── CE QUE LA CLÉ EST ───────────────────────────────────────────────────────
 *
 *   · QUATRE LETTRES. 19⁴ = 130 321 clés. Une lettre mal recopiée tombe donc
 *     presque toujours sur « lien inconnu », et non sur le travail d'un autre :
 *     avec mille liens rangés, moins d'une faute sur cent. Trois signes
 *     auraient gagné un caractère et perdu cela.
 *   · QUE DES CONSONNES. Une clé tirée au hasard s'écrit au tableau devant une
 *     classe : sans voyelle, elle ne fait aucun mot. Les quelques sigles qu'on
 *     ne veut pas projeter sont écartés à la main (`SIGLES_ECARTES`).
 *   · JAMAIS UN CODE D'EXERCICE. Ceux-là vont par trois lettres (« LCR »),
 *     seuls ou enchaînés : une clé de quatre ou de cinq ne peut pas en être un.
 *
 * ── LE MÊME CONTENU REND LA MÊME CLÉ ────────────────────────────────────────
 *
 * Partager deux fois la même boîte ne fabrique pas deux liens : on cherche
 * l'empreinte du contenu avant d'en tirer une neuve. Et une clé ne change
 * JAMAIS de contenu — c'est ce qui permet à l'appareil de garder ce qu'il a
 * lu, et de rouvrir la boîte sans internet.
 *
 * ── ON N'EFFACE PAS LES LIENS ───────────────────────────────────────────────
 *
 * Un lien vit sur une affiche au fond d'une salle, dans un cahier de textes,
 * dans l'icône d'une boîte installée sur un téléphone. Une purge au bout de
 * trois mois les tuerait toutes sans prévenir. Mille liens pèsent deux
 * mégaoctets : ce n'est pas la place qui l'exigera.
 *
 * LE CONTENU EST CHIFFRÉ, comme les prénoms : « Automatismes 6e — Léa » est un
 * nom de feuille que le logiciel fabrique lui-même, et il porte un prénom.
 */

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/coffre.php';

/** Les dix-neuf consonnes de la clé. Sans Q, comme l'alphabet dicté. */
const LETTRES_DE_CLE = 'BCDFGHJKLMNPRSTVWXZ';

/** Au-delà, ce n'est plus une séance : la plus grosse des siennes fait 6 000. */
const LIEN_MAX = 60000;

/**
 * Ce qu'on ne projette pas devant une classe, même sans voyelle — et « KXRT »,
 * l'exemple écrit sur la porte d'entrée : un élève qui le recopie doit lire
 * « lien inconnu », pas ouvrir le travail d'une autre classe.
 */
const SIGLES_ECARTES = ['KXRT', 'FDP', 'NTM', 'TG', 'PD', 'BTCH', 'BLTCH', 'FCK', 'KKK', 'SS', 'SX', 'CNS', 'SLP'];

/** Une clé au hasard, qu'on peut écrire au tableau. */
function tirerUneCle(int $longueur): string
{
    $n = strlen(LETTRES_DE_CLE) - 1;
    do {
        $cle = '';
        for ($i = 0; $i < $longueur; $i++) $cle .= LETTRES_DE_CLE[random_int(0, $n)];
        $propre = true;
        foreach (SIGLES_ECARTES as $s) if (str_contains($cle, $s)) $propre = false;
    } while (!$propre);
    return $cle;
}

/**
 * L'EMPREINTE DU CONTENU, sous la clé du site : elle retrouve un lien déjà
 * rangé sans dire à qui lirait la base ce qu'il contient.
 */
function empreinteDuLien(string $code): string
{
    return hash_hmac('sha256', $code, hash_hmac('sha256', 'lien', cleDonnees(), true));
}

/**
 * CE CONTENU EST-IL UN TRAVAIL ? — et rien d'autre ne se range ici.
 *
 * Sans cette question, la route serait un dépôt de texte ouvert à quiconque a
 * un compte de professeur. On lit donc la forme : un code dicté (des lettres,
 * des chiffres, des tirets), ou la forme complète, qui doit se décoder et
 * porter des étapes.
 */
function codeRecevable(string $code): bool
{
    if ($code === '' || strlen($code) > LIEN_MAX) return false;
    if (!str_starts_with($code, 'M2-')) return (bool) preg_match('/^[A-Z0-9-]{3,}$/', $code);
    $brut = base64_decode(strtr(substr($code, 3), '-_', '+/'), true);
    $data = $brut === false ? null : json_decode($brut, true);
    return is_array($data) && !empty($data['s']) && is_array($data['s']);
}

/** Ranger un travail, et rendre sa clé — la même si on l'a déjà. */
function rangerUnLien(string $code): string
{
    $empreinte = empreinteDuLien($code);
    $deja = lireUne('SELECT cle FROM liens WHERE empreinte = ?', [$empreinte]);
    if ($deja) return (string) $deja['cle'];

    for ($essai = 0; $essai < 30; $essai++) {
        // CINQ LETTRES APRÈS VINGT CLÉS PRISES D'AFFILÉE : c'est que les
        // quatre lettres sont presque toutes données. Personne ne verra ce
        // jour-là ; il ne doit pas pour autant refuser de partager.
        $cle = tirerUneCle($essai < 20 ? 4 : 5);
        // L'INSERTION TRANCHE, pas une lecture faite juste avant : deux
        // professeurs qui partagent à la même seconde peuvent tirer la même.
        $q = ecrireMalgreLaRuee(
            sqlInsereSansDoublon() . ' INTO liens (cle, empreinte, code) VALUES (?, ?, ?)',
            [$cle, $empreinte, chiffrer($code)]
        );
        if ($q->rowCount() > 0) return $cle;
        // Refusée : la clé est prise, ou un double-clic vient de ranger le
        // même contenu. Dans le second cas, c'est la sienne qu'on rend.
        $deja = lireUne('SELECT cle FROM liens WHERE empreinte = ?', [$empreinte]);
        if ($deja) return (string) $deja['cle'];
    }
    return '';
}

/** Le travail rangé sous cette clé, ou null. */
function lireUnLien(string $cle): ?string
{
    $l = lireUne('SELECT code FROM liens WHERE cle = ?', [$cle]);
    return $l ? dechiffrer($l['code']) : null;
}

/** `POST /teacher/lien` { code } → { cle } */
function handleTeacherLien(): void
{
    $prof = requireTeacher();
    rateLimit('lien_prof_' . $prof['id'], 60);
    $code = trim((string) (jsonBody()['code'] ?? ''));
    if (!codeRecevable($code)) {
        fail(400, 'bad_code', 'Ce travail ne peut pas être rangé : il est vide, ou trop long.');
    }
    $cle = rangerUnLien($code);
    if ($cle === '') fail(500, 'no_key', 'Aucune clé libre : réessayez dans un instant.');
    respond(['cle' => $cle]);
}

/**
 * `POST /lien` { cle } → { code } — SANS COMPTE, et c'est le but : un parent
 * qui ouvre la boîte à jeux n'en a pas.
 *
 * LA BORNE EST PAR ADRESSE, ET LARGE : une salle entière sort par une seule
 * adresse, et trente élèves ouvrent le même lien dans la même minute. Elle
 * n'est là que pour qu'une machine ne feuillette pas les cent trente mille.
 */
function handleLien(): void
{
    rateLimit('lien_ip_' . ($_SERVER['REMOTE_ADDR'] ?? 'x'), 300);
    $cle = strtoupper(trim((string) (jsonBody()['cle'] ?? '')));
    $code = preg_match('/^[' . LETTRES_DE_CLE . ']{4,5}$/', $cle) ? lireUnLien($cle) : null;
    if ($code === null) fail(404, 'lien_inconnu', 'Aucun travail sous ces lettres.');
    respond(['code' => $code]);
}
