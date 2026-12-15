// L'ASCENSEUR DES RELATIFS — LES RÈGLES, SANS ÉCRAN.
//
// ───────────────────────────────────────────────────────────────────────────
//
// Maquette validée par Rémy (tools/tmp/maquette-3-ascenseur.png) : la coupe
// d'un donjon souterrain, la surface à 0, une cage à l'étage −2, une clé à
// l'étage −5, et un tableau de commande dont les boutons sont des
// DÉPLACEMENTS : +4, −7, +3, −5. Avant de partir, l'élève choisit ; le jeu
// écrit « −2 + (−3) = −5 », et la cage descend étage par étage.
//
// C'EST LE MODÈLE DE LA LEÇON, ET NON UN DÉCOR : « Additionner, c'est se
// DÉPLACER depuis sa position : +5, c'est cinq crans vers le haut ; −5, cinq
// crans vers le bas. Le thermomètre et l'ascenseur disent exactement la même
// chose » (`num.relatifs.sens`, js/data/skills.js). Le nombre de départ est
// une POSITION, le bouton un DÉPLACEMENT — et c'est leur confusion que les
// leurres tendent à l'élève.
//
// CE FICHIER NE CONNAÎT NI LE DOM NI LA SÉANCE : il tire un trajet, l'écrit,
// prépare les leurres et explique un essai. C'est ce qui permet de prouver,
// sans navigateur, que TOUT trajet tiré a une solution
// (tests/ascenseurRelatifs.test.mjs, sur des milliers de tirages).
//
// LE VRAI SIGNE MOINS, partout : « − » (U+2212), jamais le trait d'union, qui
// se lit comme une césure et que la voix prononce mal.

/** Le vrai signe moins. */
export const MOINS = '−';

/** La coupe : de +5 (en haut de la tour) à −10 (au fond du donjon). */
export const ETAGE_HAUT = 5;
export const ETAGE_BAS = -10;

/** Les quatre réglages, tels que la séance les nomme. */
export const NIVEAUX_ASC = {
    un: 'Un bouton',
    deux: 'Deux boutons',
    prevoir: 'Prévoir l\'arrivée',
    soustraction: 'Avec soustraction'
};

// ── ÉCRIRE ─────────────────────────────────────────────────────────────────

/** Un nombre dans un calcul : « −3 », « 4 », « 0 ». */
export function nombre(n) {
    return n < 0 ? `${MOINS}${-n}` : String(n);
}

/**
 * UN ÉTAGE, AVEC SON SIGNE : « +3 », « −3 », « 0 ». Sur la coupe et dans les
 * explications, le « + » rappelle qu'on est AU-DESSUS de la surface — c'est
 * l'écriture de la maquette.
 */
export function etage(n) {
    return n > 0 ? `+${n}` : nombre(n);
}

/**
 * UN BOUTON : `{ op: '+', n }` ajoute n, `{ op: '−', n }` soustrait n.
 * Son effet est le déplacement de la cage, en étages.
 */
export function effet(b) {
    return b.op === MOINS ? -b.n : b.n;
}

/** Ce qui est écrit SUR le bouton : « +4 », « −7 », ou « − (−3) », « − (+5) ». */
export function texteBouton(b) {
    if (b.op === MOINS) return `${MOINS} (${etage(b.n)})`;
    return etage(b.n);
}

/**
 * LE MORCEAU DE CALCUL QU'AJOUTE UN BOUTON, avec les parenthèses du collège :
 * un relatif négatif ajouté ou soustrait se met entre parenthèses — « + (−3) »,
 * « − (−3) » — pour que deux signes ne se touchent jamais ; un positif s'écrit
 * nu, « + 4 », « − 5 ».
 */
export function terme(b) {
    const v = b.n < 0 ? `(${nombre(b.n)})` : String(b.n);
    return `${b.op === MOINS ? MOINS : '+'} ${v}`;
}

/** L'étage d'arrivée, depuis `depart`, après les boutons dans l'ordre. */
export function arrivee(depart, boutons) {
    return boutons.reduce((e, b) => e + effet(b), depart);
}

/**
 * LE CALCUL D'UN TRAJET : « −2 + (−3) = −5 », « −2 + 4 + (−7) = −5 »,
 * « −2 − (−3) = 1 ». Sans résultat (`avecResultat: false`), il finit par
 * « = ? » : c'est ce que l'élève lit AVANT que la cage parte.
 */
export function ecrireCalcul(depart, boutons, { avecResultat = true } = {}) {
    const gauche = [nombre(depart), ...boutons.map(terme)].join(' ');
    return `${gauche} = ${avecResultat ? nombre(arrivee(depart, boutons)) : '?'}`;
}

/**
 * LES ÉTAGES TRAVERSÉS, jambe par jambe, départ exclu : de −2 avec +3 puis −1,
 * [[−1, 0, 1], [0]]. C'est ce que la cage parcourt, un étage à la fois.
 */
export function etapes(depart, boutons) {
    const jambes = [];
    let e = depart;
    for (const b of boutons) {
        const d = effet(b);
        const pas = d > 0 ? 1 : -1;
        const jambe = [];
        for (let k = 0; k < Math.abs(d); k++) { e += pas; jambe.push(e); }
        jambes.push(jambe);
    }
    return jambes;
}

const dansLaCoupe = (e) => e >= ETAGE_BAS && e <= ETAGE_HAUT;

// ── LE HASARD ──────────────────────────────────────────────────────────────

const entier = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const signe = (v) => (v < 0 ? -1 : 1);
function melanger(rng, t) {
    const out = t.slice();
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
}

// ── LES SOLUTIONS ──────────────────────────────────────────────────────────

/**
 * TOUTES LES FAÇONS D'ATTEINDRE LA CLÉ avec les boutons du trajet : des
 * indices seuls (un bouton) ou des paires d'indices DIFFÉRENTS (deux
 * boutons — on n'appuie pas deux fois sur le même). L'ordre d'une paire ne
 * change pas l'arrivée, donc chaque paire est donnée une fois, i < j.
 */
export function solutions(trajet) {
    const { depart, cible, boutons } = trajet;
    const out = [];
    if (trajet.niveau === 'deux') {
        for (let i = 0; i < boutons.length; i++) {
            for (let j = i + 1; j < boutons.length; j++) {
                if (arrivee(depart, [boutons[i], boutons[j]]) === cible) out.push([i, j]);
            }
        }
    } else {
        boutons.forEach((b, i) => { if (arrivee(depart, [b]) === cible) out.push([i]); });
    }
    return out;
}

// ── LE TIRAGE ──────────────────────────────────────────────────────────────

/**
 * LES LEURRES D'UN BOUTON SEUL, par ordre de vraisemblance. Ce sont des
 * DÉPLACEMENTS qu'un élève choisirait en se trompant :
 *   · −d : le bon nombre de crans, dans le mauvais sens ;
 *   · cible : il a pris l'ÉTAGE de la clé pour le déplacement — la clé est à
 *     −5, donc « −5 » (c'est la confusion position/déplacement) ;
 *   · |départ| + |cible| avec le signe de d : il a compté les deux distances à
 *     zéro sans regarder qu'on ne passe pas par zéro (de −2 à −5, « −7 ») ;
 *   · d ± 1 : un cran de trop ou de moins.
 */
function leurresDeplacement(depart, cible) {
    const d = cible - depart;
    return [-d, cible, signe(d) * (Math.abs(depart) + Math.abs(cible)), d + signe(d), d - signe(d), -cible];
}

/** Garde les leurres valables : non nuls, ≠ d, distincts, et qui laissent la cage dans la coupe. */
function filtrerLeurres(rng, depart, d, candidats, combien) {
    const gardes = [];
    const ok = (v) => Number.isInteger(v) && v !== 0 && v !== d && Math.abs(v) <= 9
        && !gardes.includes(v) && dansLaCoupe(depart + v);
    for (const v of candidats) { if (gardes.length < combien && ok(v)) gardes.push(v); }
    // Repli : des déplacements au hasard. Il y en a toujours assez, puisque
    // tout étage de la coupe est à moins de 9 crans d'au moins quatre autres.
    let garde = 0;
    while (gardes.length < combien && garde++ < 500) {
        const v = entier(rng, -9, 9);
        if (ok(v)) gardes.push(v);
    }
    return gardes;
}

function tirerUn(rng, niveau, departVoulu) {
    for (let essai = 0; essai < 1000; essai++) {
        const depart = (departVoulu != null && essai < 300) ? departVoulu : entier(rng, -8, 3);
        // EN SOUSTRACTION, ON MONTE PLUS SOUVENT : le bon bouton est alors
        // « − (−3) », qui est tout ce que ce niveau existe pour faire lire.
        const haut = niveau === 'soustraction' ? rng() < 0.7 : rng() < 0.45;
        const d = (haut ? 1 : -1) * entier(rng, 2, 8);
        const cible = depart + d;
        if (!dansLaCoupe(depart) || !dansLaCoupe(cible)) continue;
        const leurres = filtrerLeurres(rng, depart, d, leurresDeplacement(depart, cible), 3);
        if (leurres.length < 3) continue;
        // DES DEUX SENS SUR LE TABLEAU, toujours. Quatre boutons qui descendent
        // tous se départagent au seul nombre de crans ; et en soustraction, ce
        // serait quatre « − (+x) » sans un seul « − (−x) » — le piège même du
        // niveau aurait disparu (vu au téléphone : − (+2), − (+8), − (+6), − (+7)).
        const tous = [d, ...leurres];
        if (!tous.some(v => v > 0) || !tous.some(v => v < 0)) continue;
        // En soustraction, chaque déplacement e s'écrit « − (−e) » : soustraire
        // −e, c'est ajouter e. Les leurres gardent la même écriture, donc le
        // signe qu'on LIT n'est jamais le sens où l'on va.
        const bouton = (v) => (niveau === 'soustraction' ? { op: MOINS, n: -v } : { op: '+', n: v });
        const boutons = melanger(rng, [d, ...leurres]).map(bouton);
        return { niveau, depart, cible, boutons };
    }
    return null;
}

function tirerDeux(rng, departVoulu) {
    for (let essai = 0; essai < 2000; essai++) {
        const depart = (departVoulu != null && essai < 600) ? departVoulu : entier(rng, -8, 3);
        const d = (rng() < 0.5 ? 1 : -1) * entier(rng, 1, 7);
        const cible = depart + d;
        if (!dansLaCoupe(depart) || !dansLaCoupe(cible)) continue;
        // LE PREMIER BOUTON PART SOUVENT À CONTRE-SENS : +4 puis −7 = −3, c'est
        // l'exemple de la maquette, et c'est là que les relatifs servent —
        // deux boutons du même sens se contentent d'additionner des crans.
        const contre = rng() < 0.75;
        const a = (contre ? -signe(d) : signe(d)) * entier(rng, 1, 7);
        const b = d - a;
        if (a === 0 || b === 0 || a === b || Math.abs(b) > 9) continue;
        if (a === d || b === d) continue;
        if (!dansLaCoupe(depart + a) || !dansLaCoupe(depart + b)) continue;
        // LES LEURRES NE DOIVENT NI SUFFIRE SEULS (aucun bouton ne vaut d), NI
        // FAIRE SORTIR LA CAGE DE LA COUPE, quel que soit l'enchaînement que
        // l'élève essaie : chaque paire, dans les deux ordres, reste dessinable.
        const valeurs = [a, b];
        const candidats = [-b, -a, cible, b + signe(b), a - signe(a), -d];
        const valable = (v) => v !== 0 && v !== d && Math.abs(v) <= 9 && !valeurs.includes(v)
            && dansLaCoupe(depart + v)
            && valeurs.every(w => dansLaCoupe(depart + v + w));
        for (const v of candidats) { if (valeurs.length < 4 && valable(v)) valeurs.push(v); }
        let garde = 0;
        while (valeurs.length < 4 && garde++ < 400) {
            const v = entier(rng, -9, 9);
            if (valable(v)) valeurs.push(v);
        }
        if (valeurs.length < 4) continue;
        const boutons = melanger(rng, valeurs).map(v => ({ op: '+', n: v }));
        return { niveau: 'deux', depart, cible, boutons };
    }
    return null;
}

/**
 * LES MAUVAISES ARRIVÉES QU'UN ÉLÈVE PRÉVOIT, chacune avec sa raison — c'est
 * elle qu'on lui dit s'il la choisit.
 */
export function leurresArrivee(depart, d) {
    const a = depart + d;
    return [
        { etage: depart - d, pourquoi: `tu es parti dans le mauvais sens : ${etage(d)} fait ${d > 0 ? 'monter' : 'descendre'}` },
        { etage: signe(d) * (Math.abs(depart) + Math.abs(d)),
            pourquoi: 'tu as ajouté les distances à zéro sans regarder les signes' },
        { etage: -a, pourquoi: 'le nombre de crans est juste, mais pas le côté de la surface' },
        { etage: d, pourquoi: `${etage(d)} est le déplacement, pas l'étage d'arrivée` },
        { etage: a + signe(d), pourquoi: 'tu as compté un cran de trop' },
        { etage: a - signe(d), pourquoi: 'tu as compté l\'étage de départ comme un cran' }
    ];
}

function tirerPrevision(rng, departVoulu) {
    for (let essai = 0; essai < 1000; essai++) {
        const depart = (departVoulu != null && essai < 300) ? departVoulu : entier(rng, -7, 4);
        if (depart === 0) continue;
        // ON TRAVERSE LA SURFACE LE PLUS SOUVENT : de −2 avec +5, de +3 avec
        // −7. C'est là que « compter les crans » et « ajouter les nombres »
        // cessent de donner la même chose.
        const traverse = rng() < 0.7;
        const d = (traverse ? -signe(depart) : signe(depart) * (rng() < 0.5 ? 1 : -1)) * entier(rng, 2, 8);
        const a = depart + d;
        if (!dansLaCoupe(a) || a === depart) continue;
        const choix = [];
        for (const l of leurresArrivee(depart, d)) {
            if (choix.length < 3 && l.etage !== a && dansLaCoupe(l.etage)
                && !choix.some(c => c.etage === l.etage)) choix.push(l);
        }
        if (choix.length < 3) continue;
        return {
            niveau: 'prevoir', depart, cible: a,
            boutons: [{ op: '+', n: d }],
            choix: melanger(rng, [{ etage: a, pourquoi: null }, ...choix])
        };
    }
    return null;
}

/**
 * UN TRAJET À FAIRE. `options.depart` : l'étage où la cage se trouve déjà —
 * la clé suivante part de là quand c'est possible, pour que la cage ne saute
 * pas d'un étage à l'autre entre deux questions.
 *
 * Le trajet rendu a TOUJOURS au moins une solution : c'est vérifié ici, et un
 * tirage qui n'en aurait pas est refait (il n'y en a jamais eu — l'épreuve le
 * mesure sur des milliers de tirages —, mais la promesse ne dépend pas de
 * cette mesure).
 */
export function tirerTrajet(rng = Math.random, niveau = 'un', options = {}) {
    const n = NIVEAUX_ASC[niveau] ? niveau : 'un';
    const voulu = Number.isInteger(options.depart) && dansLaCoupe(options.depart) ? options.depart : null;
    for (let k = 0; k < 20; k++) {
        const t = n === 'deux' ? tirerDeux(rng, voulu)
            : n === 'prevoir' ? tirerPrevision(rng, voulu)
                : tirerUn(rng, n, voulu);
        if (t && solutions(t).length > 0) return t;
    }
    // Filet ultime, déterministe et juste : de −2 à −5, la maquette.
    return {
        niveau: n === 'prevoir' ? 'un' : n, depart: -2, cible: -5,
        boutons: [{ op: '+', n: 4 }, { op: '+', n: -7 }, { op: '+', n: 3 }, { op: '+', n: -3 }]
    };
}

// ── EXPLIQUER ──────────────────────────────────────────────────────────────

const crans = (k) => `${k} étage${k > 1 ? 's' : ''}`;

/**
 * CE QUE L'ON DIT D'UN ESSAI, juste ou faux. On raconte le trajet sur la coupe
 * (« Tu es parti de −2 : +3 t'emmène à +1 »), puis, s'il est faux, où est la
 * clé PAR RAPPORT AU DÉPART — en étages, en mots — sans nommer le bouton :
 * traduire « 3 étages plus bas » en « −3 », c'est le travail.
 *
 * @returns {{ juste, arrivee, calcul, lignes: string[] }}
 */
export function expliquerEssai(trajet, indices) {
    const { depart, cible } = trajet;
    const boutons = indices.map(i => trajet.boutons[i]);
    const arr = arrivee(depart, boutons);
    const juste = arr === cible;
    const lignes = [];
    let e = depart;
    boutons.forEach((b, k) => {
        const apres = e + effet(b);
        const tete = k === 0 ? `Tu es parti de ${etage(depart)} : ` : 'puis ';
        if (b.op === MOINS) {
            const v = effet(b);
            lignes.push(`${tete}${texteBouton(b)}, c'est ${v > 0 ? 'ajouter' : 'retirer'} ${Math.abs(v)} : tu ${v > 0 ? 'montes' : 'descends'} de ${etage(e)} à ${etage(apres)}.`);
        } else {
            lignes.push(`${tete}${texteBouton(b)} t'emmène à ${etage(apres)}.`);
        }
        e = apres;
    });
    if (!juste) {
        const d = cible - depart;
        const ou = `La clé est à l'étage ${etage(cible)}, ${crans(Math.abs(d))} plus ${d > 0 ? 'haut' : 'bas'} que ton départ`;
        if (trajet.niveau === 'deux') {
            lignes.push(`${ou} : il faut deux boutons qui, ENSEMBLE, font ${d > 0 ? 'monter' : 'descendre'} de ${Math.abs(d)}.`);
        } else {
            lignes.push(`${ou}.`);
        }
        const fait = arr - depart;
        if (fait !== 0 && signe(fait) !== signe(d)) {
            lignes.push(`Tu es ${fait > 0 ? 'monté' : 'descendu'} alors que la clé est ${d > 0 ? 'au-dessus' : 'en dessous'}.`);
        }
        if (trajet.niveau === 'soustraction') {
            lignes.push(`Soustraire un nombre, c'est ajouter son opposé : ${MOINS} (${MOINS}3) = + 3, et ${MOINS} (+3) = + (${MOINS}3).`);
        }
    }
    return { juste, arrivee: arr, calcul: ecrireCalcul(depart, boutons), lignes };
}

/**
 * CE QUE L'ON DIT D'UNE PRÉVISION. On compte les crans un à un quand ils sont
 * peu nombreux — c'est le geste qu'on veut voir revenir — et l'on nomme
 * l'erreur typique quand l'élève en a choisi une.
 */
export function expliquerPrevision(trajet, choisi) {
    const { depart, cible } = trajet;
    const b = trajet.boutons[0];
    const d = effet(b);
    const juste = choisi === cible;
    const passages = etapes(depart, [b])[0].map(etage).join(', ');
    const lignes = [
        `On part de ${etage(depart)}, et ${texteBouton(b)} fait ${d > 0 ? 'monter' : 'descendre'} de ${Math.abs(d)} : ${passages}.`,
        `On arrive à l'étage ${etage(cible)}.`
    ];
    if (!juste) {
        const l = (trajet.choix || []).find(c => c.etage === choisi);
        if (l && l.pourquoi) lignes.unshift(`Tu as dit ${etage(choisi)} : ${l.pourquoi}.`);
        else lignes.unshift(`Tu as dit ${etage(choisi)}.`);
    }
    return { juste, arrivee: cible, calcul: ecrireCalcul(depart, [b]), lignes };
}
