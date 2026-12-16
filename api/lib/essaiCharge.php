<?php
// L'ESSAI DE CHARGE — ce que l'hébergement tient vraiment, mesuré sur lui.
//
// RÉMY, sur les jeux vifs (la ruée, le chat perché) : « il n'y a pas moyen
// d'avoir un serveur hyper réactif qui permettrait un vrai jeu en réseau », puis
// « je peux l'essayer ce matin, mais ovh ne va pas me bloquer si il y a trop de
// requête », et « j'ai pas envie de payer sans tester ».
//
// LA QUESTION N'A PAS DE RÉPONSE SUR LE PAPIER : un hébergement mutualisé
// limite le nombre de programmes PHP qui tournent en même temps, et ce nombre
// dépend de l'offre et de l'heure. On le MESURE donc sur son propre site, avec
// le geste même d'un jeu : une tablette écrit où elle est, puis relit celles
// des autres — une écriture et une lecture, comme `handleJeu`.
//
// RIEN D'ÉLÈVE N'EST TOUCHÉ : l'essai écrit dans sa propre table, sous la clé
// du professeur qui le lance, et l'efface en finissant. Une ligne oubliée (une
// page fermée au milieu) est balayée au prochain essai : plus d'une heure.

/** Le battement d'une tablette simulée : j'écris ma valeur, je relis les autres. */
function battementDEssai(array $prof, array $corps): array
{
    $essai = preg_replace('/[^a-z0-9]/', '', strtolower((string) ($corps['essai'] ?? '')));
    $essai = substr($essai, 0, 24);
    if ($essai === '') {
        fail(400, 'essai', 'Essai sans nom.');
    }
    $cle = $prof['id'] . ':' . $essai;
    $tablette = max(0, min(59, (int) ($corps['tablette'] ?? 0)));
    $maintenant = time();
    if (($corps['fin'] ?? false) === true) {
        ecrireMalgreLaRuee('DELETE FROM essai_charge WHERE essai = ?', [$cle]);
        return ['ok' => true, 'efface' => true];
    }
    if (($corps['debut'] ?? false) === true) {
        ecrireMalgreLaRuee('DELETE FROM essai_charge WHERE maj < ?', [$maintenant - 3600]);
    }
    $t0 = microtime(true);
    $deja = lireUne('SELECT id FROM essai_charge WHERE essai = ? AND tablette = ?', [$cle, $tablette]);
    if ($deja) {
        ecrireMalgreLaRuee('UPDATE essai_charge SET valeur = valeur + 1, maj = ? WHERE id = ?',
            [$maintenant, $deja['id']]);
    } else {
        ecrireMalgreLaRuee('INSERT INTO essai_charge (id, essai, tablette, valeur, maj) VALUES (?, ?, ?, 1, ?)',
            [uuidv4(), $cle, $tablette, $maintenant]);
    }
    $s = db()->prepare('SELECT tablette, valeur FROM essai_charge WHERE essai = ?');
    $s->execute([$cle]);
    $n = count($s->fetchAll());
    // LE TEMPS PASSÉ ICI, en millièmes : il sépare ce que coûte le serveur de
    // ce que coûte le réseau, dans le relevé que lira Rémy.
    return ['ok' => true, 'tablettes' => $n, 'serveurMs' => (int) round((microtime(true) - $t0) * 1000)];
}
