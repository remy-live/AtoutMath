// CLASSER UN DÉFI AUTREMENT QU'AU SCORE : AU PROGRÈS, OU AUX PALIERS.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 2 décembre : « Les défis de la classe ca cartonne, peut être améliorer
// ou mieux classer, ou penser encore à un autres système. » Puis, aux idées
// proposées : « ok pour 1,2,3,4,5 ». Ce fichier porte la 3 et la 4.
//
// LE DÉFAUT QU'ELLES CORRIGENT. Au score, le podium est celui des trois plus
// rapides de la classe — et ils l'étaient déjà la semaine dernière. Les
// vingt-sept autres jouent pour une « place », douzième ou dix-neuvième, qui ne
// dit rien de ce qu'ils ont appris.
//
//   · AU PROGRÈS — chacun contre SON record sur ce défi-là. Le podium est celui
//     des plus gros écarts : passer de 4 à 9 vaut mieux que rester à 22.
//   · AUX PALIERS — aucun classement, aucun prénom. Trois seuils connus avant
//     de commencer (bronze, argent, or), que toute la classe peut franchir le
//     même jour.
//
// ── CE QUI SE DÉCIDE AU SERVEUR, ET CE QUI SE DESSINE ICI ─────────────────
//
// Le serveur (`api/lib/seance.php`) connaît les records, range le podium et
// compte les médailles : lui seul a les scores des trente. Ce fichier ne fait
// que deux choses, et il les fait SANS NAVIGATEUR pour qu'une épreuve les
// garde :
//
//   1. LA BARRE PERSONNELLE, pendant le défi. Elle se nourrit du score que
//      l'ardoise compte elle-même — donc elle monte À CHAQUE RÉPONSE, pas
//      toutes les dix secondes comme la barre de la classe, et elle ne coûte
//      aucune requête. C'est ce qui fait qu'un défi au progrès ou aux paliers
//      ne dépend du serveur ni pendant, ni pour savoir où l'on en est.
//   2. L'ÉCRAN DE FIN, à partir de ce que le serveur a envoyé.
//
// `paliersPourOr` ET `medailleDe` SONT LES JUMELLES de celles du serveur :
// mêmes arrondis, même ordre. L'élève doit lire pendant le défi la médaille
// qu'on lui donnera à la fin.

/** Les trois médailles, de la plus haute à la plus basse. */
export const MEDAILLES = [
    { cle: 'or', signe: '🥇', nom: 'or', article: 'l\'or' },
    { cle: 'argent', signe: '🥈', nom: 'argent', article: 'l\'argent' },
    { cle: 'bronze', signe: '🥉', nom: 'bronze', article: 'le bronze' }
];

const entier = (v) => Math.max(0, Math.round(Number(v) || 0));
const part = (fait, sur) => `${Math.max(0, Math.min(100, (fait / Math.max(1, sur)) * 100)).toFixed(1)}%`;
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

/**
 * LES TROIS SEUILS, À PARTIR DE CELUI DE L'OR : un tiers, deux tiers, tout.
 * Arrondis vers le haut — comme au serveur, obligatoirement.
 */
export function paliersPourOr(or) {
    const o = Math.max(3, Math.min(5000, Math.round(Number(or) || 0)));
    return { bronze: Math.ceil(o / 3), argent: Math.ceil((2 * o) / 3), or: o };
}

/** Les paliers envoyés par le serveur, vérifiés — ou null s'ils ne tiennent pas debout. */
export function paliersSurs(p) {
    if (!p || typeof p !== 'object') return null;
    const s = { bronze: entier(p.bronze), argent: entier(p.argent), or: entier(p.or) };
    return (s.bronze >= 1 && s.argent >= s.bronze && s.or >= s.argent) ? s : null;
}

/** 'or', 'argent', 'bronze' — ou '' sous le premier seuil. */
export function medailleDe(points, paliers) {
    const p = paliersSurs(paliers);
    if (!p) return '';
    const v = entier(points);
    for (const m of MEDAILLES) if (v >= p[m.cle]) return m.cle;
    return '';
}

/** Le palier qu'il reste à franchir : `{cle, signe, seuil, manque}` — ou null une fois l'or pris. */
export function prochainPalier(points, paliers) {
    const p = paliersSurs(paliers);
    if (!p) return null;
    const v = entier(points);
    for (const m of [...MEDAILLES].reverse()) {
        if (v < p[m.cle]) return { cle: m.cle, signe: m.signe, article: m.article, seuil: p[m.cle], manque: p[m.cle] - v };
    }
    return null;
}

/**
 * UN ÉCART, ÉCRIT COMME ON LE DIT : « +5 », « −1 », « +0 ».
 *
 * LE VRAI SIGNE MOINS, et non le trait d'union : à côté d'un « + », un « - »
 * trop court se lit comme une puce.
 */
export function ecrireLEcart(n) {
    const v = Math.round(Number(n) || 0);
    return v < 0 ? `−${-v}` : `+${v}`;
}

/** La façon de classer d'un défi : '' (au score), 'progres' ou 'paliers'. */
export function classementDe(d) {
    const c = d && d.classement;
    return c === 'progres' || c === 'paliers' ? c : '';
}

/**
 * LA RÈGLE, DITE PENDANT LES DOUZE SECONDES D'ANNONCE — ou '' pour un défi au
 * score, qui n'a rien de neuf à dire.
 *
 * ON LA DIT AVANT, pour la même raison que le but commun et les équipes :
 * découvrir au milieu de la première question qu'il n'y a pas de podium, c'est
 * le découvrir trop tard.
 */
export function regleDuClassement(d) {
    const c = classementDe(d);
    if (c === 'progres') {
        const r = d.monRecord;
        return (r === null || r === undefined)
            ? '📈 Défi au progrès : aujourd\'hui, tu <b>poses ton record</b>'
            : `📈 Défi au progrès : ton record est à <b>${entier(r)}</b> — bats-le`;
    }
    if (c === 'paliers') {
        const p = paliersSurs(d.paliers);
        if (!p) return '';
        return `Pas de classement : trois paliers — 🥉 <b>${p.bronze}</b> · 🥈 <b>${p.argent}</b> · 🥇 <b>${p.or}</b>`;
    }
    return '';
}

/**
 * CE QUE L'ÉLÈVE VOIT DE LUI-MÊME PENDANT LE DÉFI, ou '' au score.
 *
 * ELLE NE DÉPEND QUE DE DEUX CHOSES QUE L'ARDOISE A DÉJÀ : le défi tel qu'il
 * est arrivé une fois, et le score qu'elle compte. Aucun battement, aucune
 * requête — le réseau peut tomber, la barre monte.
 *
 * @param {{classement?:string, paliers?:object, monRecord?:number|null}} d
 * @param {number} points  le score de l'élève en ce moment
 */
export function persoDuDefi(d, points) {
    const c = classementDe(d);
    const v = entier(points);
    if (c === 'paliers') {
        const p = paliersSurs(d.paliers);
        if (!p) return '';
        const pris = medailleDe(v, p);
        const suite = prochainPalier(v, p);
        // LES TROIS SEUILS RESTENT ÉCRITS TOUT DU LONG, ceux qu'on a pris en
        // plein et les autres en retrait : l'élève lit d'un coup d'œil ce
        // qu'il a et ce qui vient — sans calculer.
        const seuils = [...MEDAILLES].reverse().map((m) =>
            `<span class="defi-palier${v >= p[m.cle] ? ' defi-palier--pris' : ''}">${m.signe} ${p[m.cle]}</span>`
        ).join('');
        return `<div class="defi-perso defi-perso--paliers${pris ? ` defi-perso--${pris}` : ''}">
            <div class="defi-but-ligne">
                <span class="defi-paliers">${seuils}</span>
                <span class="defi-but-pts">${suite
        ? `encore <b>${suite.manque}</b> pour ${suite.signe}`
        : '<b>🥇 L\'OR !</b>'}</span>
            </div>
            <div class="defi-barre defi-barre--crans"><div class="defi-jauge defi-jauge--perso"
                 style="width:${part(v, p.or)}"></div><i class="defi-cran"
                 style="left:${part(p.bronze, p.or)}"></i><i class="defi-cran"
                 style="left:${part(p.argent, p.or)}"></i></div>
        </div>`;
    }
    if (c === 'progres') {
        const r = d.monRecord;
        if (r === null || r === undefined) {
            // PAS DE BARRE SANS RECORD : une barre a besoin d'un bout, et l'on
            // n'invente pas un record à battre pour en avoir un.
            return `<div class="defi-perso defi-perso--progres">
                <div class="defi-but-ligne"><span>📈 TU POSES TON RECORD</span>
                    <span class="defi-but-pts"><b>${v}</b></span></div>
            </div>`;
        }
        const record = entier(r);
        const battu = v > record;
        return `<div class="defi-perso defi-perso--progres${battu ? ' defi-perso--battu' : ''}">
            <div class="defi-but-ligne">
                <span>${battu ? `🎉 RECORD BATTU : ${ecrireLEcart(v - record)}` : '📈 TON RECORD'}</span>
                <span class="defi-but-pts"><b>${v}</b> / ${record}</span>
            </div>
            <div class="defi-barre"><div class="defi-jauge defi-jauge--perso"
                 style="width:${part(v, record)}"></div></div>
        </div>`;
    }
    return '';
}

/**
 * LA FIN D'UN DÉFI AU PROGRÈS : sa ligne à lui d'abord, puis le podium des
 * plus gros écarts.
 *
 * SA LIGNE D'ABORD, ET EN GRAND : dans ce mode, c'est elle le résultat. Le
 * podium vient après, et il peut être vide — personne n'a battu son record, ou
 * c'est le premier défi et personne n'en avait. On dit lequel des deux.
 *
 * @param {object} t          le tableau envoyé par le serveur
 * @param {object|null} local ce que l'ardoise a compté, si le serveur n'a pas reçu le score
 * @param {(s:string)=>string} echapper
 */
export function finAuProgres(t, local, echapper) {
    const moi = t.moi || null;
    let ligne;
    if (!moi) {
        ligne = local
            ? `<div class="defi-progres">Ton score : <b>${entier(local.points)}</b>
                <small>— il n'est pas arrivé au serveur, ton progrès n'a pas pu être calculé.</small></div>`
            : '<div class="defi-moi">Tu n\'as pas participé à ce défi.</div>';
    } else if (moi.record === null || moi.record === undefined) {
        ligne = `<div class="defi-progres defi-progres--neuf">📈 Ton record est posé :
            <b>${entier(moi.points)}</b><small>À battre la prochaine fois.</small></div>`;
    } else {
        const ecart = Math.round(Number(moi.progres) || 0);
        ligne = `<div class="defi-progres${ecart > 0 ? ' defi-progres--mieux' : ''}">
            <span class="defi-progres-ecart">${ecrireLEcart(ecart)}</span>
            Ton record : ${entier(moi.record)} → aujourd'hui <b>${entier(moi.points)}</b>
            <small>${ecart > 0
        ? 'Record battu !'
        : (ecart === 0 ? 'Record égalé.' : 'Ton record tient toujours — il est à toi.')}</small></div>`;
    }
    const marches = ['🥇', '🥈', '🥉'];
    const podium = (t.podium || []).map((p, i) =>
        `<div class="defi-marche"><span class="defi-medaille">${marches[i] || ''}</span>`
        + `<span class="defi-prenom">${echapper(p.prenom)}</span>`
        + `<span class="defi-pts">${ecrireLEcart(p.progres)}</span></div>`).join('');
    const avecRecord = entier(t.avecRecord);
    const vide = avecRecord === 0
        ? 'Ce défi pose le record de chacun. Au prochain, on classera les progrès.'
        : 'Personne n\'a battu son record cette fois.';
    const place = moi && moi.rang && avecRecord > 1 && moi.record !== null && moi.record !== undefined
        ? `<div class="defi-moi">Au progrès, tu es n°&nbsp;<b>${entier(moi.rang)}</b> sur ${avecRecord}.</div>`
        : '';
    return `${ligne}
        ${podium
        ? `<div class="defi-sous defi-sous--titre">LES PLUS GROS PROGRÈS</div>
           <div class="defi-podium">${podium}</div>`
        : `<div class="defi-moi">${vide}</div>`}
        ${place}`;
}

/**
 * LA FIN D'UN DÉFI À PALIERS : sa médaille, et la classe en médailles.
 *
 * AUCUN PRÉNOM, AUCUNE PLACE — le serveur n'en envoie d'ailleurs pas. Ce que
 * la classe a fait se lit en trois nombres : combien d'or, d'argent, de bronze.
 */
export function finAuxPaliers(t, local) {
    const p = paliersSurs(t.paliers);
    const moi = t.moi || (local ? { points: entier(local.points), medaille: medailleDe(local.points, p) } : null);
    let ligne;
    if (!moi) {
        ligne = '<div class="defi-moi">Tu n\'as pas participé à ce défi.</div>';
    } else {
        const v = entier(moi.points);
        const m = MEDAILLES.find((x) => x.cle === (moi.medaille || medailleDe(v, p)));
        const suite = prochainPalier(v, p);
        // ON DIT CE QUI MANQUAIT POUR LA SUIVANTE, pas ce qu'on n'a pas eu :
        // « il manquait 2 points pour l'argent » est une raison de rejouer.
        const manque = suite
            ? `Il manquait ${pluriel(suite.manque, 'point')} pour ${suite.article}.`
            : 'Le plus haut palier — bravo.';
        ligne = `<div class="defi-medaille-moi${m ? ` defi-medaille-moi--${m.cle}` : ''}">
            <span class="defi-medaille-signe">${m ? m.signe : '💪'}</span>
            <span class="defi-medaille-nom">${m ? m.nom.toUpperCase() : 'PAS ENCORE DE MÉDAILLE'}</span>
            <span class="defi-medaille-pts"><b>${v}</b> point${v > 1 ? 's' : ''}</span>
            <small>${manque}</small></div>`;
    }
    const n = t.medailles || {};
    const classe = MEDAILLES.map((m) =>
        `<span class="defi-medailles-une">${m.signe} <b>${entier(n[m.cle])}</b></span>`).join('');
    return `${ligne}
        <div class="defi-sous defi-sous--titre">LA CLASSE</div>
        <div class="defi-medailles">${classe}</div>
        <div class="defi-sous">sur ${pluriel(entier(t.participants), 'participant')}</div>`;
}
