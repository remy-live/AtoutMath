// LA LIGUE EN DÉMO — pour que le professeur comprenne en deux minutes.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « il y a un mode démo pour comprendre ? », puis « oui je pense qu'il
// faut faire cela ». Le bouton « ▶ Voir en démo » de l'onglet La Ligue du
// direct déroule QUATRE ÉTAPES, chacune avec une bulle d'une phrase ou deux :
//
//   1. une classe fictive et la page « Ma ligue » d'une élève, Lina ;
//   2. un duel que LE PROFESSEUR JOUE LUI-MÊME à sa place, contre un camarade
//      qui répond tout seul, à son rythme, avec quelques erreurs ;
//   3. la correction, puis l'entraînement de revanche (trois de suite) — celui
//      de Lina si elle a perdu, celui de l'adversaire sinon ;
//   4. une manche lancée sur la classe fictive : les duels se jouent tout
//      seuls, le mur se remplit, les cotes bougent.
//
// RIEN N'EST ÉCRIT AU SERVEUR, AUCUNE VRAIE CLASSE N'EST TOUCHÉE : les écrans
// sont ceux du premier lot (ui/ligueUI.js, ui/ligueProfUI.js), branchés sur
// le faux serveur de core/ligueDeDemo.js, qui applique les mêmes règles. Une
// imitation dessinée à part mentirait dès la première retouche des vrais
// écrans — c'est la leçon de la visite du tournoi (ui/tournoiDemoUI.js).

import {
    classeDeDemo, etatDeMaLigue, fauxServeur, jouerUneManche, etatsDeLaManche, MOI_DE_DEMO
} from '../core/ligueDeDemo.js';
import { DIVISIONS, divisionDe, ecrireCote } from '../core/ligue.js';
import { dessinerMaLigue, jouerLeDuel, montrerLeResultat, sEntrainer } from './ligueUI.js';
import { mancheHtml, murHtml } from './ligueProfUI.js';

const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Un duel de la manche se finit toutes les 0,9 s : quelques secondes pour toute la classe. */
const PAS_MANCHE_MS = 900;
const ETAPES = 4;

/** Ouvre la démo en plein écran. Rend `{ quitter }`. */
export function ouvrirLaDemoDeLaLigue() {
    document.querySelectorAll('.ldm-voile, .ldm-bulle').forEach(x => x.remove());
    const classe = classeDeDemo();
    const voile = document.createElement('div');
    voile.className = 'ldm-voile';
    voile.setAttribute('role', 'dialog');
    voile.setAttribute('aria-modal', 'true');
    voile.setAttribute('aria-label', 'La ligue en démonstration');
    voile.innerHTML = '<div class="ldm-scene" data-ldm-scene></div>';
    const bulle = document.createElement('div');
    bulle.className = 'ldm-bulle';
    bulle.setAttribute('role', 'status');
    bulle.innerHTML = `<div class="ldm-bulle-haut"><b class="ldm-etape" data-ldm-etape></b>
            <button type="button" class="ldm-quitter" data-ldm-quitter>Quitter la démo ✕</button></div>
        <p class="ldm-dit" data-ldm-dit></p>
        <div class="ldm-gestes" data-ldm-gestes></div>`;
    document.body.append(voile, bulle);
    document.body.classList.add('ldm-actif');
    const scene = voile.querySelector('[data-ldm-scene]');

    let fini = false;
    let minuteur = null;
    const clavier = (e) => { if (e.key === 'Escape' && !document.querySelector('.ligue-voile')) quitter(); };
    const quitter = () => {
        fini = true;
        clearInterval(minuteur);
        document.removeEventListener('keydown', clavier);
        // LES ÉCRANS DU DUEL ouverts par la démo partent avec elle.
        document.querySelectorAll('.ldm-voile, .ldm-bulle, .ligue-voile').forEach(x => x.remove());
        document.body.classList.remove('ldm-actif');
        document.documentElement.style.removeProperty('--ldm-bulle');
    };
    document.addEventListener('keydown', clavier);
    bulle.querySelector('[data-ldm-quitter]').onclick = quitter;

    /** La bulle : où l'on en est, ce qui se passe, et le geste suivant. */
    const dire = (n, texte, geste = null) => {
        if (fini) return;
        bulle.querySelector('[data-ldm-etape]').textContent = `Démo · étape ${n} sur ${ETAPES}`;
        bulle.querySelector('[data-ldm-dit]').textContent = texte;
        const g = bulle.querySelector('[data-ldm-gestes]');
        g.innerHTML = geste ? `<button type="button" class="ligue-btn ligue-btn--prim" data-ldm-suivant>${esc(geste.libelle)}</button>` : '';
        if (geste) g.querySelector('[data-ldm-suivant]').onclick = () => { g.innerHTML = ''; caler(); geste.action(); };
        caler();
    };
    // LA BULLE REPOUSSE LES ÉCRANS SOUS ELLE de sa hauteur réelle : une phrase
    // de deux lignes au poste en fait quatre au téléphone.
    const caler = () => document.documentElement.style.setProperty('--ldm-bulle', `${bulle.offsetHeight}px`);

    // ── 1. LA CLASSE FICTIVE, ET « MA LIGUE » ─────────────────────────────────
    const etape1 = () => {
        const etat = etatDeMaLigue(classe);
        scene.innerHTML = `<div class="ldm-deux">
            <section class="ldm-tablette" aria-label="La tablette de Lina">
                <h3 class="ldm-h3">Sur la tablette de Lina</h3>
                <div class="ldm-ecran" data-ldm-ma-ligue></div>
            </section>
            <section class="ldm-classe" aria-label="La classe fictive">
                <h3 class="ldm-h3">Une classe inventée : ${classe.length} élèves</h3>
                <ul class="ldm-liste">${classe.map(j => `<li${j.id === MOI_DE_DEMO ? ' class="ldm-moi"' : ''}>
                    <span>${DIVISIONS[divisionDe(j.cote)].blason} ${esc(j.prenom)}</span><span>${ecrireCote(j.cote)}</span></li>`).join('')}</ul>
            </section>
        </div>`;
        const boite = scene.querySelector('[data-ldm-ma-ligue]');
        // UN CLIC SUR « DÉFIER » FAIT AVANCER LA DÉMO, et rien d'autre : la
        // page est la vraie, ses gestes ne le sont pas.
        dessinerMaLigue(boite, etat, { surClic: (ev) => {
            const b = ev.target.closest('[data-ligue-defier]');
            if (b) etape2(etat, b.dataset.ligueDefier);
        } });
        const adv = etat.adversaires[0];
        dire(1, `Voici la page « Ma ligue » de Lina, une élève de cette classe inventée. Sa cote (${ecrireCote(etat.moi.cote)}) la place en Bronze ; `
            + `on lui propose les trois camarades de cote la plus proche : elle affronte quelqu'un de son niveau.`,
        { libelle: `Jouer son duel contre ${adv.prenom} ▶`, action: () => etape2(etat) });
    };

    // ── 2 ET 3. LE DUEL, LA CORRECTION, L'ENTRAÎNEMENT ───────────────────────
    let duelLance = false;
    const etape2 = async (etat, advId = '') => {
        if (fini || duelLance) return;
        duelLance = true;
        const adv = etat.adversaires.find(x => x.id === advId) || etat.adversaires[0];
        let entraine = false;
        const serveur = fauxServeur(classe, {
            surQuoi: (action) => {
                if (action === 'resultat') {
                    dire(3, 'Le résultat : chaque question ratée est expliquée — la bonne réponse, puis comment se corriger. '
                        + 'Celui qui perd ne peut pas redemander sa revanche tout de suite : il doit d\'abord la mériter.');
                } else if (action === 'entrainement' && !entraine) {
                    entraine = true;
                    dire(3, 'L\'entraînement : trois bonnes réponses DE SUITE sur la notion ratée. Une erreur remet la série à zéro '
                        + 'et montre aussitôt l\'explication. Réussi, il rouvre la revanche et rend 6 points de cote.');
                }
            }
        });
        const duel = serveur.creerDuel(MOI_DE_DEMO, adv.id);
        dire(2, `À vous de jouer, à la place de Lina : 5 questions de tables contre ${adv.prenom}, qui répond en même temps, `
            + 'à son rythme, avec parfois une erreur. Le plus de bonnes réponses gagne ; à égalité, le plus rapide.');
        const o = { appel: serveur.appel, moiId: MOI_DE_DEMO, direct: serveur.direct };
        await jouerLeDuel(duel, o);
        if (fini) return;
        if (entraine) { etape4(); return; }
        // L'ENTRAÎNEMENT N'A PAS ÉTÉ VU : on le montre quand même, du côté du
        // perdant — Lina si elle a perdu, son adversaire sinon.
        const vueLina = serveur.vueDe(duel.id, MOI_DE_DEMO);
        if (vueLina.gagne === 'lui' && vueLina.revanche) {
            dire(3, `${adv.prenom} a gagné. Pour redemander sa revanche, Lina doit d'abord réussir 3 questions de suite `
                + `sur la notion ratée : c'est l'entraînement.`,
            { libelle: 'S\'entraîner à la place de Lina ▶', action: async () => {
                await sEntrainer({ ...vueLina.revanche, adversaire: vueLina.adversaire }, o);
                etape4();
            } });
            return;
        }
        if (vueLina.gagne === 'moi') {
            serveur.moiId = adv.id;
            const vueAdv = serveur.vueDe(duel.id, adv.id);
            dire(3, `Lina a gagné. Voici l'écran de ${adv.prenom}, qui a perdu : ses erreurs expliquées, `
                + 'puis l\'entraînement pour mériter sa revanche (3 bonnes réponses de suite).');
            await montrerLeResultat(vueAdv, { ...o, moiId: adv.id });
            if (fini) return;
        }
        etape4();
    };

    // ── 4. UNE MANCHE, TOUTE LA CLASSE D'UN COUP ─────────────────────────────
    const etape4 = () => {
        if (fini) return;
        const avant = classe.map(x => ({ ...x }));
        scene.innerHTML = `<div class="ldm-manche">
            <section class="ldm-prof" aria-label="Ce que voit le professeur">
                <h3 class="ldm-h3">Chez le professeur : l'onglet « La Ligue » du direct</h3>
                <div class="ligue-prof-manche" data-ldm-bloc>${mancheHtml({ manche: null, enLigne: avant.length }, { sansBoutons: true })}</div>
            </section>
            <section class="ldm-mur" aria-label="Le mur projeté">
                <h3 class="ldm-h3 ldm-h3--mur">Au tableau : le mur</h3>
                <div class="ligue-mur-colonnes" data-ldm-mur>${murHtml(etatsDeLaManche(avant, { numero: 1, ordre: [], seul: null }, 0).mur)}</div>
            </section>
        </div>`;
        const lancer = () => {
            clearInterval(minuteur);
            const manche = jouerUneManche(avant, 3);
            const seul = manche.seul ? avant.find(x => x.id === manche.seul).prenom : '';
            let joues = 0;
            const peindre = () => {
                const e = etatsDeLaManche(avant, manche, joues);
                scene.querySelector('[data-ldm-bloc]').innerHTML = mancheHtml({ manche: e.manche, enLigne: e.enLigne }, { sansBoutons: true });
                scene.querySelector('[data-ldm-mur]').innerHTML = murHtml(e.mur);
            };
            peindre();
            dire(4, `Manche lancée : chacun des ${avant.length} élèves en ligne reçoit un duel contre un camarade de cote proche. `
                + `${avant.length} est impair : ${seul} jouera contre le fantôme d'un camarade, dès le premier duel fini.`);
            minuteur = setInterval(() => {
                if (fini || !document.body.contains(voile)) { clearInterval(minuteur); return; }
                joues++;
                peindre();
                if (joues >= manche.ordre.length) {
                    clearInterval(minuteur);
                    dire(4, 'Manche terminée : le mur a suivi chaque duel, les cotes ont bougé. Entre deux manches, chaque perdant '
                        + 'a sa correction et son entraînement de revanche ; les défis libres restent ouverts.',
                    { libelle: 'Rejouer la manche ↻', action: lancer });
                }
            }, PAS_MANCHE_MS);
        };
        dire(4, `En salle informatique, un clic sur « Lancer une manche » apparie d'un coup tous les élèves en ligne, `
            + 'par cote proche : chacun reçoit son duel tout de suite, sur son écran.',
        { libelle: '⚔ Lancer une manche', action: lancer });
    };

    etape1();
    return { quitter };
}
