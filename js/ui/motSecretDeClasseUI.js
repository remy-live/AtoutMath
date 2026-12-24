// LE MOT SECRET, JOUÉ PAR TOUTE LA CLASSE — l'écran de la tablette.
//
// RÉMY, 24 décembre : « tu peux le rajouter aussi dans le direct pour que je
// puisse tester ». Toute la classe reçoit la même page au même moment ; chacun,
// si le professeur l'a voulu, avec ses propres nombres : regarder la tablette
// d'à côté montre comment on s'y prend, pas ce qu'il faut écrire.
//
// CE FICHIER NE CONNAÎT PAS LE RÉSEAU : il rend MON avancement à qui le
// transporte (ui/jeuDeClasseUI.js), et personne ne voit celui des autres ici.
// Une course affichée en permanence ferait lever la tête à qui est en retard.
//
// UNE PARTIE DURE UN QUART D'HEURE OU PLUS, ET NON DEUX MINUTES : une tablette
// rechargée, une page fermée par erreur ne doivent pas la perdre. Ce qui est
// écrit est gardé sur l'appareil, et l'écran se rouvre là où l'on en était.

import { STYLE_MOT, GABARIT_MOT, monterMotSecret } from '../games/motSecretMoteur.js';
import { poserLaSortie } from './sortieDuJeu.js';

const CLE = 'atoutmath.motSecret.classe';

/** Ce que mon avancement devient pour le serveur : cadenas dans `points`, pour cent dans `nombre`. */
export function etatPourLeServeur(p) {
    const e = p || {};
    return {
        x: 0, y: 0, malus: 0,
        nombre: Math.max(0, Math.min(100, Math.round((Number(e.part) || 0) * 100))),
        points: Math.max(0, Math.min(3, Number(e.ouverts) || 0)),
        temps: e.fini && Number(e.temps) > 0 ? Math.round(Number(e.temps)) : 0
    };
}

/** La graine d'un élève : la sienne, ou celle de la classe. */
export const graineDeLEleve = (graine, reglages, monId) => ((reglages || {}).pareils ? String(graine) : `${graine}-${monId}`);

const relire = (debut) => {
    try { const g = JSON.parse(localStorage.getItem(CLE) || 'null'); return g && g.debut === debut ? g : null; } catch (e) { return null; }
};

export function ouvrirLeMotSecretDeClasse(o = {}) {
    const r = o.reglages || {}, debut = Number(o.debut) || 0, garde = relire(debut);
    const voile = document.createElement('div');
    voile.className = 'sdc-voile msc-voile';
    voile.setAttribute('role', 'dialog');
    voile.setAttribute('aria-modal', 'true');
    voile.setAttribute('aria-label', 'Le mot secret, avec toute la classe');
    voile.innerHTML = '<div class="msc-barre"><span class="msc-reste" data-msc-reste></span></div><div class="msc-scene"></div>';
    document.body.appendChild(voile);
    const racine = voile.querySelector('.msc-scene').attachShadow({ mode: 'open' });
    racine.innerHTML = `<style>:host{height:100%}${STYLE_MOT}</style>${GABARIT_MOT}`;

    let ferme = false, depart = Date.now(), fin = 0, moi = { ouverts: 0, part: 0, fini: false, temps: 0 };
    // L'HEURE D'ARRIVÉE EST CELLE DE LA CLASSE, pas celle de l'écran : qui
    // recharge sa page n'a pas gagné du temps.
    if (garde && garde.temps) moi.temps = garde.temps;
    const garder = (etat) => { try { localStorage.setItem(CLE, JSON.stringify({ debut, temps: moi.temps, etat: etat || (garde && garde.etat) })); } catch (e) { /* tant pis */ } };

    const jeu = monterMotSecret(racine, {
        page: Number(r.page) || 1,
        graine: graineDeLEleve(o.graine, r, o.monId),
        mot: r.mot || '',
        sansAide: r.aide === false,
        reprise: garde ? garde.etat : null,
        surProgres: (p) => {
            const neuf = p.ouverts !== moi.ouverts;
            moi = { ...p, temps: moi.temps || (p.fini ? Math.max(1, Date.now() - depart) : 0) };
            if (neuf && o.surUnPas) o.surUnPas();
        },
        surEtat: (etat) => garder(etat)
    });
    if (garde && garde.etat) { const e = jeu.etat(); moi = { ...moi, ouverts: e.cadenas.filter(Boolean).length, fini: e.fini, part: e.fini ? 1 : moi.part }; }

    const fermer = () => {
        if (ferme) return;
        ferme = true;
        clearInterval(minuteur);
        jeu.arreter();
        voile.remove();
        if (o.surLaFermeture) o.surLaFermeture();
    };
    const sortie = poserLaSortie(voile.querySelector('.msc-barre'), fermer, { mot: 'Quitter le jeu' });
    const minuteur = setInterval(() => {
        const b = voile.querySelector('[data-msc-reste]');
        const s = Math.max(0, Math.round((fin - Date.now()) / 1000));
        const t = fin ? `⏱ ${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}` : '';
        if (b.textContent !== t) b.textContent = t;
    }, 500);

    const api = {
        monEtat: () => etatPourLeServeur(moi),
        partirA: (ms) => { if (ms > 0 && !moi.temps) depart = ms; },
        finirA: (ms) => { if (ms > 0) fin = ms; },
        /** LE TEMPS EST TOMBÉ, ou le professeur a arrêté : la page reste, on peut la finir ou sortir. */
        terminer: () => {
            if (ferme) return;
            fin = 0;
            sortie.finir();
            voile.querySelector('.msc-barre').insertAdjacentHTML('afterbegin', `<b class="msc-fin">${moi.fini ? 'La partie est finie.' : 'La partie est finie. Tu peux terminer ta page, ou reprendre ton travail.'}</b>`);
        },
        fermer,
        etat: () => ({ ...jeu.etat(), moi })
    };
    // POUR LES SONDES, ET POUR ELLES SEULES.
    voile.jeuMotSecret = { jeu, api };
    return api;
}
