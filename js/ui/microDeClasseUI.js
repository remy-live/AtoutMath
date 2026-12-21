// MICRO MATH, LA COURSE DE LA CLASSE.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 21 décembre : « on peut jouer façon jeu de plateau comme le kart ? ».
// Puis, à trois questions : chacun SON calcul au portique (comme MultiKart en
// classe), les camarades en VOITURES FANTÔMES qu'on traverse, et au tableau
// TOUTE LA PISTE vue d'en haut.
//
// CE FICHIER NE CONNAÎT PAS LE RÉSEAU, comme celui du Sprint
// (`sprintDeClasseUI.js`), dont il suit le plan : il monte le jeu dans un
// voile, en mode `classe`, lui donne LES AUTRES à dessiner, et rend MON état à
// qui le transporte (`core/jeuDistant.js`).
//
//   · MA POSITION part en MILLIERS de pixels dans `x` et `y` : la colonne du
//     serveur est bornée à trente unités (lib/jeu.php), un circuit fait au
//     plus 4 800 px de large. Mes portiques passés vont dans `nombre`, mes
//     bonnes voies dans `points`, mon arrivée dans `temps`.
//   · LES AUTRES arrivent par le relais dix fois par seconde (positions), et
//     par OVH à la seconde (prénom, arrivée). Entre deux nouvelles, chaque
//     fantôme est PROLONGÉ à sa dernière vitesse, un tiers de seconde au plus :
//     à dix positions par seconde, une voiture lancée sauterait de 55 px.
//
// CHACUN A SON CALCUL : la graine des questions est celle du serveur ET mon
// identifiant. Le portique est le même pour tous ; la voie du voisin ne dit
// rien de la mienne.

import { STYLE_MCM, GABARIT_MCM, monterMicroMath } from '../games/microMath/interface.js';
import { fournisseurDeQuestions, famillesCochees } from '../games/microMath/questions.js';
import { TRACK_ORDER, getTrackData } from '../games/microMath/tracks.js';
import { poserLaSortie } from './sortieDuJeu.js';

const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Au-delà, on ne prolonge plus un fantôme : sa tablette s'est sans doute tue. */
const PROLONGER_MS = 350;

/** Les circuits d'une course de classe : tous, sauf la balade (elle n'a pas d'arrivée commune). */
export const CIRCUITS_DE_CLASSE = TRACK_ORDER.filter((id) => !getTrackData(id).libre);

/** Le circuit choisi par le professeur, ou le bureau. */
export function circuitDeClasse(reglages) {
    const c = (reglages || {}).circuit;
    return CIRCUITS_DE_CLASSE.includes(c) ? c : 'bureau';
}

/** Ce que mon état devient pour le serveur. */
export function etatPourLeServeur(e, tempsMs) {
    const v = e || {};
    return {
        x: Math.max(0, Math.min(30, (Number(v.x) || 0) / 1000)),
        y: Math.max(0, Math.min(30, (Number(v.y) || 0) / 1000)),
        nombre: Math.max(0, Math.min(999, Math.round(Number(v.portiques) || 0))),
        points: Math.max(0, Math.round(Number(v.justes) || 0)),
        malus: 0,
        temps: Number(tempsMs) > 0 ? Math.round(Number(tempsMs)) : 0
    };
}

/**
 * LE CLASSEMENT DE LA CLASSE. Les arrivés d'abord, au temps ; puis ceux qui
 * roulent encore, au nombre de portiques passés, puis aux bonnes voies.
 */
export function classerMicro(liste) {
    return [...(liste || [])].sort((a, b) => {
        const ta = Number(a.temps) || 0, tb = Number(b.temps) || 0;
        if (ta > 0 && tb > 0) return ta - tb;
        if (ta > 0) return -1;
        if (tb > 0) return 1;
        return (Number(b.portiques) || 0) - (Number(a.portiques) || 0) || (Number(b.justes) || 0) - (Number(a.justes) || 0);
    });
}

/** La position à dessiner : la dernière reçue, prolongée à la dernière vitesse connue. */
export function prolongerFantome(c, maintenant) {
    const dt = Math.min(PROLONGER_MS, Math.max(0, maintenant - c.t)) / 1000;
    return { x: c.x + (c.vx || 0) * dt, y: c.y + (c.vy || 0) * dt };
}

/**
 * OUVRE LA COURSE SUR L'ARDOISE.
 *
 * @param {object} o
 * @param {string} o.graine la graine du serveur
 * @param {object} o.reglages `{ circuit, calculs, vitesse, noms }`
 * @param {string} o.monId mon identifiant d'élève
 * @param {() => void} [o.surLaFermeture]
 * @param {() => void} [o.surLArrivee] pour pousser mon temps tout de suite
 */
export function ouvrirMicroDeClasse(o = {}) {
    const r = o.reglages || {};
    const monId = String(o.monId || '');
    const avecNoms = r.noms !== false;
    const voile = document.createElement('div');
    voile.className = 'sdc-voile';
    voile.setAttribute('role', 'dialog');
    voile.setAttribute('aria-modal', 'true');
    voile.setAttribute('aria-label', 'Micro Math, la course de la classe');
    voile.innerHTML = `<div class="sdc-scene"></div>
        <div class="sdc-fin" data-sdc-fin hidden></div>`;
    document.body.appendChild(voile);
    const hote = document.createElement('div');
    hote.className = 'mcm-hote';
    hote.style.cssText = 'display:block;position:absolute;inset:0;overflow:hidden;background:#2b2118;';
    voile.querySelector('.sdc-scene').appendChild(hote);
    const racine = hote.attachShadow({ mode: 'open' });
    racine.innerHTML = `<style>${STYLE_MCM}</style>${GABARIT_MCM}`;

    // LES AUTRES : id → { prenom, x, y, vx, vy, angle, t, portiques, justes, temps }.
    const coureurs = new Map();
    let monTemps = 0;
    let depart = 0;
    let ferme = false;

    const fantomes = () => {
        const maintenant = Date.now();
        return [...coureurs.entries()].filter(([, c]) => c.x > 0 || c.y > 0).map(([id, c]) => {
            const p = prolongerFantome(c, maintenant);
            return { id, prenom: avecNoms ? c.prenom : '', x: p.x, y: p.y, angle: c.angle };
        });
    };

    const jeu = monterMicroMath(racine, {
        classe: true,
        circuit: circuitDeClasse(r),
        vitesse: r.vitesse,
        decor: 'ensoleille',
        muet: true,
        fournirQuestion: fournisseurDeQuestions({
            familles: famillesCochees(r.calculs),
            graine: `${String(o.graine || 'classe')}:${monId}`
        }),
        fantomes,
        surFin: (b) => {
            monTemps = b.tempsMs;
            if (o.surLArrivee) o.surLArrivee();
            return null;
        }
    });
    // POUR LES SONDES, ET POUR ELLES SEULES.
    hote.jeuMicroMath = { jeu };

    const fermer = () => {
        if (ferme) return;
        ferme = true;
        try { jeu.arreter(); } catch (e) { /* déjà arrêté */ }
        voile.remove();
        if (o.surLaFermeture) o.surLaFermeture();
    };
    const sortie = poserLaSortie(voile, fermer, { mot: 'Quitter la course', ou: 'milieu' });

    /** Mettre à jour un camarade à partir d'une position reçue (en milliers de pixels). */
    const placer = (id, xMille, yMille, nombre) => {
        const c = coureurs.get(id);
        if (!c) return;
        const x = (Number(xMille) || 0) * 1000, y = (Number(yMille) || 0) * 1000;
        const maintenant = Date.now();
        const dt = (maintenant - c.t) / 1000;
        if (c.t && dt > 0.02 && dt < 2) {
            c.vx = (x - c.x) / dt;
            c.vy = (y - c.y) / dt;
            if (Math.hypot(x - c.x, y - c.y) > 3) c.angle = Math.atan2(y - c.y, x - c.x);
        } else { c.vx = 0; c.vy = 0; }
        c.x = x; c.y = y; c.t = maintenant;
        if (Number.isFinite(nombre)) c.portiques = Math.max(c.portiques || 0, nombre);
    };

    const classement = () => classerMicro([
        { id: monId, prenom: 'Toi', ...(() => { const e = jeu.moteur.etatDeClasse(); return { portiques: e.portiques, justes: e.justes }; })(), temps: monTemps },
        ...[...coureurs.entries()].map(([id, c]) => ({ id, prenom: avecNoms ? c.prenom : 'Élève', portiques: c.portiques, justes: c.justes, temps: c.temps }))
    ]);

    const api = {
        monEtat: () => etatPourLeServeur(jeu.moteur.etatDeClasse(), monTemps),
        partirA: (ms) => {
            if (!(ms > 0) || (depart && Math.abs(depart - ms) < 400)) return;
            depart = ms;
            jeu.partirA(ms);
        },
        auDepart: () => !depart || Date.now() < depart,
        /** OVH : qui court, son prénom, son arrivée — et sa position, à la seconde. */
        recevoirLeMonde: (monde) => {
            const pions = Array.isArray(monde && monde.pions) ? monde.pions : [];
            const vus = new Set();
            for (const p of pions) {
                const id = String(p.id);
                if (id === monId) continue;
                vus.add(id);
                if (!coureurs.has(id)) coureurs.set(id, { prenom: p.prenom || 'Élève', x: 0, y: 0, vx: 0, vy: 0, angle: 0, t: 0, portiques: 0, justes: 0, temps: 0 });
                const c = coureurs.get(id);
                c.prenom = p.prenom || c.prenom;
                c.justes = Math.max(c.justes, Number(p.points) || 0);
                c.temps = Number(p.temps) > 0 ? Number(p.temps) : c.temps;
                // LE RELAIS L'EMPORTE S'IL EST PLUS FRAIS : OVH n'écrit la
                // position que s'il n'y a rien eu depuis une seconde.
                if (Date.now() - c.t > 1000) placer(id, p.x, p.y, Number(p.nombre));
                else c.portiques = Math.max(c.portiques, Number(p.nombre) || 0);
            }
            for (const id of [...coureurs.keys()]) if (!vus.has(id)) coureurs.delete(id);
        },
        /** Le relais : les positions des autres, dix fois par seconde. */
        recevoirDesPositions: (liste) => {
            for (const v of liste || []) placer(String(v.id), v.x, v.y, Number(v.nombre));
        },
        /** LE PROFESSEUR A ARRÊTÉ, OU LE TEMPS EST TOMBÉ : on dit le classement. */
        terminer: () => {
            if (ferme) return;
            sortie.finir();
            // LA CARTE « ARRIVÉE ! » DU JEU S'EFFACE : sous le voile du
            // classement, ses chiffres transparaissaient et se mêlaient aux
            // noms (vu sur la photo de la sonde).
            for (const c of racine.querySelectorAll('[data-mcm="fin"], [data-mcm="depart"]')) c.hidden = true;
            const fin = voile.querySelector('[data-sdc-fin]');
            const liste = classement();
            fin.innerHTML = `<h2 class="sdc-titre">Course terminée</h2>
                <ol class="sdc-classement">${liste.slice(0, 10).map((c) => `<li class="${String(c.id) === monId ? 'sdc-moi' : ''}">
                    <span class="sdc-nom">${esc(c.prenom || 'Élève')}</span>
                    <span class="sdc-res">${Number(c.temps) > 0
                        ? `${String(Math.round(Number(c.temps) / 100) / 10).replace('.', ',')} s`
                        : `${c.portiques || 0} portique${(c.portiques || 0) > 1 ? 's' : ''}`}</span></li>`).join('')}</ol>
                <button type="button" class="sdc-fermer" data-sdc-fermer>Fermer</button>`;
            fin.hidden = false;
            fin.querySelector('[data-sdc-fermer]').onclick = fermer;
            try { jeu.arreter(); } catch (e) { /* déjà arrêté */ }
        },
        fermer,
        /** Pour les sondes : mon état, et ce que je vois des autres. */
        etat: () => ({ ...jeu.moteur.etatDeClasse(), temps: monTemps, autres: fantomes() })
    };
    hote.microDeClasse = api;
    return api;
}
