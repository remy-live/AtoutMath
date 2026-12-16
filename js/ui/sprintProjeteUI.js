// LE SPRINT NUMÉRIQUE AU TABLEAU — toute la classe, tous les couloirs.
//
// RÉMY, 16 décembre : « qu'on puisse courir en groupe et qu'on voie les
// joueurs ». Les tablettes se voient entre elles ; le tableau, lui, montre la
// course ENTIÈRE à la classe qui lève les yeux : la caméra suit la tête de
// course, le classement est écrit en clair en haut à droite (le moteur s'en
// charge en mode `spectateur`).
//
// LE TABLEAU LIT OVH, À LA SECONDE, et non le relais : il n'a pas de clé de
// partie (c'est un professeur, pas un coureur), et une seconde suffit à qui
// regarde de loin. Pour que les coureurs ne bondissent pas d'un battement à
// l'autre, on PROLONGE chacun à sa dernière vitesse connue, une seconde et
// demie au plus — un coureur qui ne bat plus s'arrête, il ne file pas seul.

import { auServeur } from '../core/espaceProf.js';
import { STYLE_SPRINT, GABARIT_SPRINT, monterSprint } from '../games/sprintNumeriqueMoteur.js';
import { couloirsDe, distanceDuSprint } from './sprintDeClasseUI.js';

/** Le rythme de lecture, en millisecondes. */
const PAS_MS = 1000;
/** Au-delà, on ne prolonge plus un coureur : il a sans doute fermé sa tablette. */
const PROLONGER_MS = 1500;
/** Le départ suit l'annonce de quatre secondes, comme sur les tablettes (`VERT_APRES_MS`). */
const VERT_APRES_MS = 4000;

/**
 * COMBIEN DE TEMPS LAISSER À LA COURSE, en secondes. Le plus lent possible
 * court à 3 m/s (le plancher du moteur de Rémy) : 400 m en 133 s. On laisse de
 * la marge, et la course se ferme d'elle-même quand le temps tombe.
 */
export function dureeDuSprint(distance) {
    return { 100: 90, 200: 150, 400: 240 }[Number(distance)] || 150;
}

/**
 * LA POSITION À DESSINER : la dernière lue, prolongée à la dernière vitesse
 * connue. Pure, pour l'épreuve.
 */
export function prolonger(c, maintenant, distance) {
    if (!c) return 0;
    if (c.arrive) return distance;
    const ecoule = Math.min(PROLONGER_MS, Math.max(0, maintenant - c.lu));
    return Math.min(distance, c.metres + (c.vitesse || 0) * ecoule / 1000);
}

export function ouvrirLeSprintProjete(classId) {
    const voile = document.createElement('div');
    voile.className = 'sdc-voile';
    voile.setAttribute('role', 'dialog');
    voile.setAttribute('aria-modal', 'true');
    voile.setAttribute('aria-label', 'Sprint numérique, la course vue par toute la classe');
    voile.innerHTML = `<div class="sdc-scene"></div>
        <button type="button" class="sdc-quitter" data-sdc-quitter>Fermer</button>`;
    document.body.appendChild(voile);
    const hote = document.createElement('div');
    hote.className = 'sdc-hote';
    voile.querySelector('.sdc-scene').appendChild(hote);
    const racine = hote.attachShadow({ mode: 'open' });
    racine.innerHTML = `<style>${STYLE_SPRINT}</style>${GABARIT_SPRINT}`;

    const coureurs = new Map();   // id → { prenom, metres, vitesse, lu, arrive, tempsArrivee }
    let couloirs = new Map();
    let distance = 200;
    let jeu = null;
    let depart = 0;
    let ferme = false;
    let avecNoms = true;

    const autres = () => {
        const maintenant = Date.now();
        return [...coureurs.entries()].map(([id, c]) => ({
            id, prenom: avecNoms ? c.prenom : '', couloir: couloirs.get(id) ?? 0,
            metres: prolonger(c, maintenant, distance), arrive: c.arrive,
            tempsArrivee: c.tempsArrivee || undefined
        }));
    };

    const monter = (reglages, debutS) => {
        distance = distanceDuSprint(reglages);
        avecNoms = (reglages || {}).noms !== false;
        depart = debutS * 1000 + VERT_APRES_MS;
        if (jeu) { jeu.nouveauDepart(depart); return; }
        jeu = monterSprint(racine, {
            spectateur: true,
            themes: Array.isArray((reglages || {}).themes) ? reglages.themes : ['muldiv', 'addsub'],
            distanceArrivee: distance,
            departA: depart,
            autres
        });
    };

    const lire = async () => {
        if (ferme) return;
        let r;
        try { r = await auServeur('/teacher/class', { classId, action: 'course' }); } catch (e) { return; }
        if (!r || ferme) return;
        const j = r.jeu;
        if (j && j.type === 'sprint' && (!jeu || j.debut * 1000 + VERT_APRES_MS !== depart)) {
            monter(j.reglages || r.reglages || {}, j.debut);
        }
        const liste = Array.isArray(r.karts) ? r.karts : [];
        // LA COURSE EST FINIE ET LE SERVEUR NE REND PLUS PERSONNE : on garde
        // le dernier classement à l'écran — c'est le moment où l'on annonce.
        if (!liste.length && !j) return;
        couloirs = couloirsDe(liste.map(k => k.id));
        const maintenant = Date.now();
        const vus = new Set();
        for (const k of liste) {
            const id = String(k.id);
            vus.add(id);
            const avant = coureurs.get(id);
            const metres = (Number(k.x) || 0) * 100;
            const vitesse = avant && maintenant > avant.lu
                ? Math.max(0, (metres - avant.metres) / ((maintenant - avant.lu) / 1000)) : 0;
            coureurs.set(id, {
                prenom: k.prenom || 'Élève', metres, vitesse, lu: maintenant,
                arrive: Number(k.temps) > 0, tempsArrivee: Number(k.temps) > 0 ? Number(k.temps) / 1000 : 0
            });
        }
        for (const id of [...coureurs.keys()]) if (!vus.has(id)) coureurs.delete(id);
    };

    const minuteur = setInterval(lire, PAS_MS);
    lire();

    const fermer = () => {
        if (ferme) return;
        ferme = true;
        clearInterval(minuteur);
        if (jeu) { try { jeu.arreter(); } catch (e) { /* déjà arrêté */ } }
        voile.remove();
    };
    voile.querySelector('[data-sdc-quitter]').onclick = fermer;
    const api = { fermer, etat: () => ({ ...(jeu ? jeu.etat() : {}), autres: autres() }) };
    hote.sprintProjete = api;
    return api;
}
