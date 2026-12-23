// « ESSAYER SEUL » : le même jeu, avec deux équipiers tenus par l'ordinateur.
//
// Rien ne part au serveur. C'est ce qui permet au professeur de juger le jeu
// chez lui, et à un élève absent de faire le problème quand même.

import { PROBLEMES } from './problemes.js?e=1';
import { nouvellePartie, appliquer, gesteDuRobot } from './partie.js?e=1';
import { monterLeJeu, ech } from './jeu.js?e=1';
import { dessin } from './dessins.js?e=1';

/** La vignette d'un problème : son document, rempli, à mi-parcours. */
export function vignette(p) {
    const S = nouvellePartie({ pb: p.id, graine: 5, membres: [{ id: 'a', p: '' }, { id: 'b', p: '' }, { id: 'c', p: '' }] });
    S.table = S.cartes.map((c) => ({ c: c.id, w: 'a' }));
    S.q = 2;
    return dessin(S);
}

export function choixDuProbleme(choisi, attribut = 'data-pb', prefixe = '') {
    return `<div class="pbs">${PROBLEMES.map((p) => `<button id="pb-${p.id}" type="button" class="b pb" ${attribut}="${prefixe}${p.id}" ${choisi === undefined ? '' : `aria-pressed="${choisi === p.id}"`}>${vignette(p)}${ech(p.titre)}<span>${ech(p.theme)}</span></button>`).join('')}</div>`;
}

export function monterSolo(racine, { entete, retour, pb: direct }) {
    let jeu = null;
    let robots = 0;

    function choisir() {
        arreter();
        racine.innerHTML = `${entete('Essayer seul', 'Deux équipiers, Ada et Blaise, sont tenus par l\'ordinateur. Ils se trompent parfois : vérifie ce qu\'ils proposent.', '<button type="button" class="b" data-retour>Retour</button>')}
            <main class="cote"><div><h2>Choisis un problème</h2>${choixDuProbleme()}</div></main>`;
    }

    function jouer(pb) {
        arreter();
        const depart = Date.now();
        const maintenant = () => Math.round((Date.now() - depart) / 1000);
        const S = nouvellePartie({
            pb, graine: Math.floor(Math.random() * 1e6),
            membres: [{ id: 'moi', p: 'Toi' }, { id: 'ada', p: 'Ada' }, { id: 'blaise', p: 'Blaise' }]
        });
        racine.innerHTML = `<main class="cote"><div><div class="barre"><button type="button" class="b" data-choisir>Un autre problème</button><button type="button" class="b" data-pb="${pb}">Recommencer, autres nombres</button></div><div id="ecran"></div></div></main>`;
        window.scrollTo(0, 0);
        const faire = (w, f, a) => { appliquer(S, [maintenant(), w, f, a]); jeu.afficher(S); };
        jeu = monterLeJeu(racine.querySelector('#ecran'), { moi: 'moi', equipe: 2, agir: (f, a) => faire('moi', f, a), maintenant });
        jeu.afficher(S);
        // La sonde (tools/sondeEquipe.mjs) lit la partie ici pour savoir quoi toucher.
        racine.querySelector('#ecran').partie = S;
        // UN GESTE À LA FOIS, et pas trop vite : à deux par seconde, l'élève
        // verrait la réponse avant d'avoir lu la question.
        robots = setInterval(() => {
            for (const w of Math.random() < 0.5 ? ['ada', 'blaise'] : ['blaise', 'ada']) {
                const g = gesteDuRobot(S, w);
                if (g) { faire(w, ...g); return; }
            }
        }, 2400);
    }

    function arreter() {
        clearInterval(robots);
        if (jeu) { jeu.detruire(); jeu = null; }
    }
    const clic = (ev) => {
        const e = ev.target.closest('[data-pb],[data-choisir],[data-retour]');
        if (!e) return;
        if (e.dataset.pb) jouer(e.dataset.pb);
        else if (e.dataset.choisir !== undefined) choisir();
        else retour();
    };
    racine.addEventListener('click', clic);
    if (PROBLEMES.some((p) => p.id === direct)) jouer(direct); else choisir();
    return { detruire() { arreter(); racine.removeEventListener('click', clic); } };
}
