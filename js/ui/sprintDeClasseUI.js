// LE SPRINT NUMÉRIQUE, COURU PAR TOUTE LA CLASSE.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 16 décembre, de son propre jeu : « l'adapter […] à un jeu en groupe,
// où il faudrait aller le plus vite possible », et « qu'on puisse courir en
// groupe et qu'on voie les joueurs ».
//
// CE FICHIER NE CONNAÎT PAS LE RÉSEAU. Il monte le moteur de la course
// (`games/sprintNumeriqueMoteur.js`) dans un voile, lui donne LES AUTRES à
// dessiner, et rend MON état à qui le transporte (`core/jeuDistant.js`) :
//
//   · LES MÈTRES DES AUTRES arrivent de deux côtés. Par le relais Cloudflare,
//     dix fois par seconde (`recevoirDesPositions`) ; par OVH, à la seconde,
//     avec leur prénom et leur temps d'arrivée (`recevoirLeMonde`). Le plus
//     frais l'emporte — et c'est OVH seul qui fait foi pour l'arrivée.
//   · MES MÈTRES PARTENT dans `x`, en CENTAINES de mètres : la colonne du
//     serveur est bornée à trente unités (lib/jeu.php), et 400 m y tiennent
//     en 4,000 sans perdre le décimètre.
//
// TOUT LE MONDE A LA MÊME SUITE DE CALCULS, dans le même ordre : la graine
// vient du serveur. C'est la condition pour que « le plus vite » veuille dire
// quelque chose — sinon l'un aurait des additions et l'autre des divisions.

import { STYLE_SPRINT, GABARIT_SPRINT, monterSprint } from '../games/sprintNumeriqueMoteur.js';
import { classer } from '../games/sprintNumeriqueRegles.js';
import { poserLaSortie } from './sortieDuJeu.js';

const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** La distance de la course, telle que le professeur l'a choisie. */
export function distanceDuSprint(reglages) {
    const d = Number((reglages || {}).distance);
    return [100, 200, 400].includes(d) ? d : 200;
}

/**
 * LES COULOIRS : un par coureur, dans un ordre que les trente tablettes
 * calculent pareil — celui des identifiants. Huit couloirs au stade : au-delà,
 * on recommence au premier, et le moteur décale les silhouettes.
 */
export function couloirsDe(ids) {
    const tries = [...new Set(ids.map(String))].sort();
    return new Map(tries.map((id, i) => [id, i % 8]));
}

/** Ce que mon état devient pour le serveur : mètres en centaines, temps en millièmes. */
export function etatPourLeServeur(p) {
    const e = p || {};
    return {
        x: Math.max(0, Math.min(10, (Number(e.metres) || 0) / 100)),
        y: 0,
        nombre: 0,
        points: Math.max(0, Math.round(Number(e.resolus) || 0)),
        malus: 0,
        temps: e.arrive && Number(e.tempsArrivee) > 0 ? Math.round(Number(e.tempsArrivee) * 1000) : 0
    };
}

/**
 * OUVRE LA COURSE SUR L'ARDOISE.
 *
 * @param {object} o
 * @param {string} o.graine la graine du serveur
 * @param {object} o.reglages `{ distance, themes, noms }`
 * @param {string} o.monId mon identifiant d'élève
 * @param {() => void} [o.surLaFermeture]
 * @param {() => void} [o.surLArrivee] pour pousser mon temps tout de suite
 */
export function ouvrirLeSprintDeClasse(o = {}) {
    const r = o.reglages || {};
    const monId = String(o.monId || '');
    const avecNoms = r.noms !== false;
    const voile = document.createElement('div');
    voile.className = 'sdc-voile';
    voile.setAttribute('role', 'dialog');
    voile.setAttribute('aria-modal', 'true');
    voile.setAttribute('aria-label', 'Sprint numérique, la course de la classe');
    voile.innerHTML = `<div class="sdc-scene"></div>
        <div class="sdc-fin" data-sdc-fin hidden></div>`;
    document.body.appendChild(voile);
    const hote = document.createElement('div');
    hote.className = 'sdc-hote';
    voile.querySelector('.sdc-scene').appendChild(hote);
    const racine = hote.attachShadow({ mode: 'open' });
    racine.innerHTML = `<style>${STYLE_SPRINT}</style>${GABARIT_SPRINT}`;

    // LES AUTRES : id → { prenom, metres, arrive, tempsArrivee, t }.
    const coureurs = new Map();
    let couloirs = new Map([[monId, 0]]);
    let moi = { metres: 0, resolus: 0, arrive: false, tempsArrivee: 0 };
    let depart = 0;
    let ferme = false;
    let arriveSignale = false;

    const autres = () => [...coureurs.entries()].map(([id, c]) => ({
        id, prenom: avecNoms ? c.prenom : '', metres: c.metres, arrive: c.arrive,
        tempsArrivee: c.tempsArrivee || undefined, couloir: couloirs.get(id) ?? 1
    }));

    const jeu = monterSprint(racine, {
        graine: String(o.graine || 'classe'),
        themes: Array.isArray(r.themes) && r.themes.length ? r.themes : ['muldiv', 'addsub'],
        distanceArrivee: distanceDuSprint(r),
        couloir: couloirs.get(monId) || 0,
        prenom: 'Toi',
        autres,
        rejouer: false,
        // ON NE PART QU'AU SIGNAL DU SERVEUR : `partirA`, ci-dessous. Jusque-là
        // la piste attend, le premier calcul caché.
        departA: Date.now() + 60 * 60 * 1000,
        surProgres: (p) => {
            moi = p;
            if (p.arrive && !arriveSignale) {
                arriveSignale = true;
                if (o.surLArrivee) o.surLArrivee();
            }
        }
    });

    const fermer = () => {
        if (ferme) return;
        ferme = true;
        try { jeu.arreter(); } catch (e) { /* déjà arrêté */ }
        voile.remove();
        if (o.surLaFermeture) o.surLaFermeture();
    };
    // LA SORTIE COMMUNE À TOUS LES JEUX DE CLASSE (sortieDuJeu.js). À
    // mi-hauteur, comme l'ancienne : en bas elle couvrait les touches 6 et 7
    // du pavé au téléphone, en haut la carte du calcul (mesuré à 390 px).
    const sortie = poserLaSortie(voile, fermer, { mot: 'Quitter la course', ou: 'milieu' });

    /** Le classement de la classe, moi compris, tel que je le connais. */
    const classement = () => classer([
        { id: monId, prenom: 'Toi', metres: moi.metres, arrive: !!moi.arrive, tempsArrivee: moi.tempsArrivee },
        ...autres()
    ]);

    const api = {
        monEtat: () => etatPourLeServeur(moi),
        /** Le départ, à l'heure du serveur ramenée à la mienne. On ne le donne qu'une fois. */
        partirA: (ms) => {
            if (!(ms > 0) || (depart && Math.abs(depart - ms) < 400)) return;
            depart = ms;
            jeu.nouveauDepart(ms);
        },
        auDepart: () => !depart || Date.now() < depart,
        /** OVH : qui court, son prénom, son temps d'arrivée. */
        recevoirLeMonde: (monde) => {
            const pions = Array.isArray(monde && monde.pions) ? monde.pions : [];
            couloirs = couloirsDe(pions.map(p => p.id).concat(monId));
            const vus = new Set();
            for (const p of pions) {
                const id = String(p.id);
                if (id === monId) continue;
                vus.add(id);
                const c = coureurs.get(id) || { prenom: p.prenom || 'Élève', metres: 0, t: 0 };
                c.prenom = p.prenom || c.prenom;
                // LE RELAIS L'EMPORTE S'IL EST PLUS FRAIS, et OVH le corrige
                // déjà dans `jeuDistant` ; on ne recule jamais un coureur ici
                // non plus — un battement en retard ne le fait pas reculer.
                c.metres = Math.max(c.metres, (Number(p.x) || 0) * 100);
                c.arrive = Number(p.temps) > 0;
                c.tempsArrivee = c.arrive ? Number(p.temps) / 1000 : 0;
                coureurs.set(id, c);
            }
            for (const id of [...coureurs.keys()]) if (!vus.has(id)) coureurs.delete(id);
        },
        /** Le relais : les mètres des autres, dix fois par seconde. */
        recevoirDesPositions: (liste) => {
            for (const v of liste || []) {
                const c = coureurs.get(String(v.id));
                if (!c) continue;
                c.metres = Math.max(c.metres, (Number(v.x) || 0) * 100);
                c.t = Date.now();
            }
        },
        /** LE PROFESSEUR A ARRÊTÉ, OU LE TEMPS EST TOMBÉ : on arrête de courir, et l'on dit le classement. */
        terminer: () => {
            if (ferme) return;
            sortie.finir();
            try { jeu.arreter(); } catch (e) { /* déjà arrêté */ }
            const fin = voile.querySelector('[data-sdc-fin]');
            const liste = classement();
            fin.innerHTML = `<h2 class="sdc-titre">Course terminée</h2>
                <ol class="sdc-classement">${liste.slice(0, 10).map((c) => `<li class="${String(c.id) === monId ? 'sdc-moi' : ''}">
                    <span class="sdc-nom">${esc(c.prenom || 'Élève')}</span>
                    <span class="sdc-res">${c.arrive && c.tempsArrivee
                        ? `${String(Math.round(c.tempsArrivee * 100) / 100).replace('.', ',')} s`
                        : `${Math.round(c.metres)} m`}</span></li>`).join('')}</ol>
                <button type="button" class="sdc-fermer" data-sdc-fermer>Fermer</button>`;
            fin.hidden = false;
            fin.querySelector('[data-sdc-fermer]').onclick = fermer;
        },
        fermer,
        /** Pour les sondes : l'état du moteur, et ce que je vois des autres. */
        etat: () => ({ ...jeu.etat(), autres: autres() }),
        taper: (chiffre) => jeu.taper(chiffre)
    };
    // POUR LES SONDES, ET POUR ELLES SEULES (`tools/sprintEnClasse.mjs`).
    hote.sprintDeClasse = api;
    return api;
}
