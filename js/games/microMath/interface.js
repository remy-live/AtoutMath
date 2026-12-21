// MICRO MATH — CE QUI EST POSÉ PAR-DESSUS LA PISTE.
//
// Le jeu de Rémy dessinait son tableau de bord en React (PlayingHud.tsx,
// TitleOverlay.tsx, Modals.tsx). Le logiciel n'a pas de React : on le récrit
// ici, à la main, dans la racine d'ombre que lui donne l'exercice — ses
// règles ne fuient pas dans la page, et celles de la page ne l'atteignent pas.
//
// Ce qu'on garde de son tableau de bord : la place et le tour en haut à
// gauche, le calcul au centre avec ses trois réponses à toucher, le son et la
// pause à droite ; le compte à rebours, « Demi-tour ! », le compteur de vitesse
// et la mini-carte ; au doigt, le volant à gauche et les pédales à droite.
//
// Ce qui change :
//  - LE CALCUL S'ÉCRIT EN COLONNES (`afficherEnColonnes`) : « 3/7 + 1/7 » ne
//    s'affiche jamais à plat ;
//  - L'ÉCRAN DE DÉPART dit la règle en deux phrases et laisse choisir le
//    circuit et l'ambiance — un paysage, pas un niveau, comme dans MultiKart ;
//  - L'ÉCRAN D'ARRIVÉE dit la JUSTESSE (c'est elle qui valide l'étape) avant
//    la place, et rend les calculs manqués avec leur correction ;
//  - plus de points à dépenser : le garage viendra avec les étoiles (lot 3).

import { GameEngine } from './engine.js';
import { TRACK_ORDER, TRACK_THEMES } from './tracks.js';
import { DECOR_ORDER, DECORS } from './decors.js';
import { MultiTouchController, resolvePedalFromPoint, resolveSteerFromPoint } from './touchControls.js';
import { afficherEnColonnes } from '../../core/maths/fractionColonne.js';
import { ETAPES_ESSAI, etapeSuivante, LECTURE_MS } from './tutoriel.js';

// LE TOUR D'ESSAI EST PROPOSÉ D'ABORD tant que l'élève ne l'a pas fini une
// fois sur cet appareil ; après, il reste à un clic (« Refaire le tour
// d'essai »).
const CLE_ESSAI = 'atoutmath.microMath.essai';
const essaiDejaFait = () => { try { return localStorage.getItem(CLE_ESSAI) === 'fait'; } catch { return false; } };
const noterEssaiFait = () => { try { localStorage.setItem(CLE_ESSAI, 'fait'); } catch { /* rien */ } };

const echapper = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const NOMS_CIRCUITS = { bureau: 'Le bureau', geometrie: 'L\'atelier de géométrie', cahier: 'Le cahier d\'été', cour: 'La cour de récré (grand)', ville: 'La ville (balade libre)' };
const nomCircuit = (id) => NOMS_CIRCUITS[id] || (TRACK_THEMES[id] && TRACK_THEMES[id].name) || id;
const rang = (p) => (p === 1 ? '1er' : `${p}e`);

export const STYLE_MCM = `
/* « all: initial » remet l'hôte EN LIGNE : hors d'un conteneur flex, il
   n'avait plus de hauteur (mesuré : la vignette du catalogue, vide). */
:host { all: initial; display: block; }
* { box-sizing: border-box; }
/* « hidden » PERD contre la moindre règle qui pose display (les pédales, en
   flex, restaient à l'écran du poste) : on le rend absolu, ici, une fois. */
[hidden] { display: none !important; }
.mcm { position: absolute; inset: 0; overflow: hidden; background: #2b2118;
  font-family: Outfit, system-ui, -apple-system, sans-serif; color: #faf3e3;
  -webkit-user-select: none; user-select: none; }
.mcm-scene { position: absolute; inset: 0; }
.mcm-scene canvas { display: block; touch-action: none; outline: none; }
.mcm-hud { position: absolute; inset: 0; pointer-events: none; display: flex; flex-direction: column;
  justify-content: space-between; padding: 10px; gap: 8px; }
.mcm-hud[hidden], .mcm-voile[hidden] { display: none; }
.mcm-haut { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.mcm-plaque { background: rgba(36,27,19,.9); border: 1px solid rgba(245,230,204,.35); border-radius: 12px;
  box-shadow: 0 6px 16px rgba(0,0,0,.3); }
.mcm-etat { display: flex; gap: 12px; padding: 6px 12px; align-items: baseline; }
.mcm-etat small { display: block; font-size: 10px; font-weight: 700; letter-spacing: .08em; color: #e2cfa9; }
.mcm-etat b { font-size: 24px; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
.mcm-etat > div + div { border-left: 1px solid rgba(245,230,204,.2); padding-left: 12px; }
.mcm-centre { display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 0; flex: 1; }
.mcm-question { background: #fff9ec; color: #1f2937; border: 2px solid #241b13; border-radius: 12px;
  padding: 6px 20px; font-size: 28px; font-weight: 800; line-height: 1.15; text-align: center;
  white-space: nowrap; box-shadow: 0 8px 18px rgba(0,0,0,.3); transition: background .15s, color .15s; }
.mcm-choix { display: flex; gap: 6px; pointer-events: auto; }
.mcm-choix button { min-width: 84px; min-height: 44px; display: flex; align-items: center; justify-content: center; gap: 8px;
  padding: 4px 12px; border-radius: 10px; background: #fff9ec; color: #1f2937; border: 2px solid #241b13;
  box-shadow: 0 3px 0 #241b13; font: inherit; font-size: 18px; font-weight: 800; cursor: pointer; touch-action: none; }
@media (hover: hover) { .mcm-choix button:hover { background: #fef08a; } }
.mcm-choix button:active { transform: translateY(2px); box-shadow: 0 1px 0 #241b13; }
.mcm-choix button:focus-visible, .mcm-outils button:focus-visible, .mcm-carte button:focus-visible { outline: 3px solid #facc15; outline-offset: 2px; }
.mcm-choix kbd { font: inherit; font-size: 11px; color: #7c6650; padding-right: 6px; border-right: 1px solid #d5c3a3; }
.mcm-retour { font-size: 16px; font-weight: 800; padding: 3px 12px; border-radius: 8px; color: #fff; }
.mcm-retour[data-retour="juste"] { background: #15803d; }
.mcm-retour[data-retour="faux"] { background: #b91c1c; }
.mcm-outils { display: flex; gap: 6px; pointer-events: auto; }
.mcm-outils button { width: 42px; height: 42px; border-radius: 12px; border: 1px solid rgba(245,230,204,.35);
  background: rgba(36,27,19,.9); color: #faf3e3; font-size: 18px; cursor: pointer; }
.mcm-outils button[aria-pressed="true"] { background: #e63946; }
.mcm-milieu { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.mcm-compte { font-size: 110px; font-weight: 900; color: #fef08a; line-height: 1;
  -webkit-text-stroke: 4px #241b13; paint-order: stroke fill; }
/* LA BULLE EN BAS, PAS AU MILIEU : la caméra garde la voiture au centre,
   et la bulle la cachait (mesuré sur les photos du tour d'essai). */
.mcm-bulle { position: absolute; left: 50%; bottom: 112px; transform: translateX(-50%); width: min(460px, 92%);
  pointer-events: none; background: #fff9ec; color: #241b13;
  border: 3px solid #241b13; border-radius: 14px; padding: 10px 14px; box-shadow: 0 10px 24px rgba(0,0,0,.35); }
.mcm-bulle b { display: block; color: #b91c1c; font-size: 13px; letter-spacing: .08em; text-transform: uppercase; }
.mcm-bulle span { font-size: 17px; font-weight: 600; line-height: 1.35; }
.mcm-bulle small { display: block; margin-top: 4px; color: #7c6650; font-weight: 700; font-size: 12px; }
.mcm-lien { font: inherit; background: none; border: 0; color: #7c4a1e; text-decoration: underline; cursor: pointer; font-weight: 700; padding: 8px; }
.mcm-demi-tour { background: #dc2626; color: #fff; border: 2px solid #fff9ee; border-radius: 10px;
  padding: 6px 16px; font-size: 22px; font-weight: 800; }
.mcm-bas { display: flex; align-items: flex-end; justify-content: space-between; gap: 8px;
  padding-bottom: env(safe-area-inset-bottom, 0px); }
.mcm-vitesse { padding: 6px 14px; }
.mcm-vitesse small { display: block; font-size: 10px; font-weight: 700; letter-spacing: .08em; color: #e2cfa9; }
.mcm-vitesse b { font-size: 28px; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
.mcm-vitesse[data-turbo] b { color: #facc15; }
.mcm-carte-mini { padding: 4px; }
.mcm-carte-mini canvas { display: block; border-radius: 8px; }
.mcm-pad { pointer-events: auto; touch-action: none; display: flex; flex: 0 0 auto; width: 176px; height: 78px; border-radius: 18px;
  background: rgba(36,27,19,.9); border: 2px solid rgba(250,243,227,.65); overflow: hidden; }
.mcm-pad > span { flex: 1; display: flex; align-items: center; justify-content: center; font-size: 30px; font-weight: 900; }
.mcm-pad > span + span { border-left: 1px solid rgba(250,243,227,.25); }
.mcm-pad > span[data-actif] { background: #e63946; color: #fff; }
.mcm-pedales > span:first-child { flex: 0 0 38%; }
.mcm-pedales > span:last-child { background: rgba(230,57,70,.9); }
.mcm-pedales > span:last-child[data-actif] { background: #b91c1c; }
.mcm-voile { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; padding: 16px;
  background: rgba(20,14,10,.55); overflow: auto; }
.mcm-carte { background: #fff9ec; color: #241b13; border: 3px solid #241b13; border-radius: 18px;
  box-shadow: 0 18px 40px rgba(0,0,0,.45); width: min(560px, 100%); padding: 18px 20px; display: flex;
  flex-direction: column; gap: 12px; max-height: 100%; overflow: auto; }
.mcm-carte h2 { margin: 0; font-size: 34px; font-weight: 900; letter-spacing: -.01em; color: #b91c1c; text-wrap: balance; }
.mcm-carte h3 { margin: 0; font-size: 13px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: #7c4a1e; }
.mcm-carte p { margin: 0; font-size: 16px; line-height: 1.45; }
.mcm-puces { display: flex; flex-wrap: wrap; gap: 6px; }
.mcm-puces button { font: inherit; font-size: 15px; font-weight: 700; padding: 7px 12px; border-radius: 10px;
  border: 2px solid #241b13; background: #fff; color: #241b13; cursor: pointer; }
.mcm-puces button[aria-pressed="true"] { background: #241b13; color: #fff9ec; }
.mcm-puces i { display: inline-block; width: 12px; height: 12px; border-radius: 50%; margin-right: 6px;
  vertical-align: -1px; border: 1px solid rgba(0,0,0,.35); }
.mcm-actions { display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end; }
.mcm-actions button { font: inherit; font-size: 18px; font-weight: 800; padding: 10px 18px; border-radius: 12px;
  border: 2px solid #241b13; background: #fff; color: #241b13; cursor: pointer; box-shadow: 0 3px 0 #241b13; }
.mcm-actions button.mcm-go { background: #e63946; color: #fff; }
.mcm-verdict { font-size: 18px; font-weight: 800; padding: 8px 12px; border-radius: 10px; }
.mcm-verdict[data-reussi="oui"] { background: #dcfce7; color: #14532d; }
.mcm-verdict[data-reussi="non"] { background: #fee2e2; color: #7f1d1d; }
.mcm-chiffres { display: flex; gap: 10px; flex-wrap: wrap; }
.mcm-chiffres div { flex: 1 1 110px; background: #fff; border: 1px solid #e7d7bb; border-radius: 10px; padding: 6px 10px; }
.mcm-chiffres small { display: block; font-size: 12px; color: #7c6650; font-weight: 700; }
.mcm-chiffres b { font-size: 22px; font-variant-numeric: tabular-nums; }
.mcm-revoir { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.mcm-revoir li { background: #fff; border-left: 4px solid #dc2626; border-radius: 6px; padding: 4px 10px; font-size: 16px; }
.mcm-revoir li { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; }
.mcm-revoir small { color: #9a3412; font-size: 14px; font-weight: 700; }
.mcm-etiquette { position: absolute; left: 12px; bottom: 12px; background: rgba(36,27,19,.9); color: #faf3e3;
  padding: 6px 12px; border-radius: 10px; font-size: 20px; font-weight: 900; }
.fraction { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 .12em; line-height: 1; }
.fraction-num { border-bottom: .09em solid currentColor; padding: 0 .12em .05em; font-size: .82em; }
.fraction-den { padding: .05em .12em 0; font-size: .82em; }
@media (max-width: 640px) {
  .mcm-hud { padding: 6px; }
  .mcm-haut { flex-wrap: wrap; }
  .mcm-centre { order: 3; flex-basis: 100%; }
  .mcm-question { font-size: 22px; padding: 4px 14px; }
  .mcm-choix button { min-width: 72px; font-size: 16px; }
  .mcm-etat b { font-size: 20px; }
  /* AU TÉLÉPHONE, LES COMMANDES D'ABORD : mesuré à 390 px, le volant et les
     pédales, serrés par le compteur et la mini-carte, perdaient chacun une
     moitié (« ▶ » et « ▲ » hors de l'écran). La mini-carte s'en va ; le
     compteur reste, en petit, entre les deux. */
  .mcm-pad { width: 132px; height: 68px; }
  .mcm-carte-mini { display: none; }
  .mcm-vitesse { padding: 4px 8px; min-width: 0; }
  .mcm-vitesse b { font-size: 20px; }
  .mcm-carte h2 { font-size: 28px; }
}
@media (prefers-reduced-motion: reduce) { .mcm-question { transition: none; } }
`;

export const GABARIT_MCM = `
<div class="mcm">
  <div class="mcm-scene"><canvas tabindex="-1" aria-label="La piste de course"></canvas></div>
  <div class="mcm-hud" hidden>
    <div class="mcm-haut">
      <div class="mcm-plaque mcm-etat">
        <div data-mcm="bloc-place"><small>PLACE</small><b data-mcm="place">1er</b></div>
        <div><small data-mcm="tour-titre">TOUR</small><b data-mcm="tour">1/3</b></div>
        <div><small>JUSTES</small><b data-mcm="justes">0</b></div>
      </div>
      <div class="mcm-centre">
        <div class="mcm-question" data-mcm="question" aria-live="polite"></div>
        <div class="mcm-choix" role="group" aria-label="Les trois réponses" data-mcm="choix"></div>
        <div class="mcm-retour" data-mcm="retour" hidden></div>
      </div>
      <div class="mcm-outils">
        <button type="button" data-mcm-bouton="doigt" aria-label="Commandes au doigt" title="Commandes au doigt">🎮</button>
        <button type="button" data-mcm-bouton="son" aria-label="Son" title="Son (touche M)">🔇</button>
        <button type="button" data-mcm-bouton="pause" aria-label="Pause" title="Pause (Échap)">⏸</button>
      </div>
    </div>
    <div class="mcm-milieu">
      <div class="mcm-compte" data-mcm="compte" hidden></div>
      <div class="mcm-demi-tour" data-mcm="demi-tour" hidden>Demi-tour !</div>
      <div class="mcm-bulle" data-mcm="bulle" aria-live="polite" hidden></div>
    </div>
    <div class="mcm-bas">
      <div class="mcm-pad mcm-volant" data-mcm="volant" aria-label="Tourner" hidden><span data-pad="left">◀</span><span data-pad="right">▶</span></div>
      <div class="mcm-plaque mcm-vitesse" data-mcm="vitesse"><small data-mcm="vitesse-titre">KM/H</small><b data-mcm="kmh">0</b></div>
      <div class="mcm-plaque mcm-carte-mini"><canvas width="168" height="116" data-mcm="mini" aria-label="Mini-carte du circuit"></canvas></div>
      <div class="mcm-pad mcm-pedales" data-mcm="pedales" aria-label="Freiner et accélérer" hidden><span data-pad="down">▼</span><span data-pad="up">▲</span></div>
    </div>
  </div>
  <div class="mcm-voile" data-mcm="depart" hidden></div>
  <div class="mcm-voile" data-mcm="pause-voile" hidden></div>
  <div class="mcm-voile" data-mcm="fin" hidden></div>
</div>
`;

/**
 * LE TITRE DE L'ARRIVÉE DIT LA JUSTESSE, pas la place. Mesuré : « Victoire ! »
 * au-dessus de « 58 % de bonnes voies : il en faut 70 %. Rejoue ! » — l'élève
 * aurait lu le titre. La place reste dite, plus bas, dans les chiffres.
 */
function titreDArrivee(bilan, verdict) {
    if (bilan.libre) return verdict && verdict.reussi ? 'Balade réussie !' : 'Encore une balade !';
    if (verdict && verdict.reussi === false) return 'Encore un tour de piste !';
    if (verdict && verdict.reussi) return bilan.rang === 1 ? 'Course réussie, et premier !' : 'Course réussie !';
    return bilan.rang === 1 ? 'Premier !' : 'Arrivée !';
}

/** Le doigt d'abord sur une tablette ou un téléphone. */
const auDoigt = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

/**
 * MONTE LE JEU dans une racine d'ombre déjà remplie de STYLE_MCM + GABARIT_MCM.
 *
 * @param {ShadowRoot} racine
 * @param {{fournirQuestion:Function, surReponse?:Function, surFin?:(b:Object)=>Object|null,
 *          circuit?:string, decor?:string, muet?:boolean, surSon?:Function, vitrine?:boolean,
 *          tours?:number}} options
 */
export function monterMicroMath(racine, options) {
    const $ = (sel) => racine.querySelector(sel);
    const m = (nom) => racine.querySelector(`[data-mcm="${nom}"]`);
    const canvas = $('.mcm-scene canvas');
    const hud = $('.mcm-hud');
    let derniereQuestion = null;
    let derniereRetour = 0;
    let doigt = auDoigt();
    let phasePrecedente = null;
    // LE TOUR D'ESSAI : rien au carnet, pas de verdict, une bulle à la fois.
    let essai = false;
    let etapeEssai = 0;
    let depuisEtape = 0;

    const moteur = new GameEngine(canvas, (snap) => miseAJour(snap), {
        fournirQuestion: options.fournirQuestion,
        surReponse: (r) => { if (!essai && options.surReponse) options.surReponse(r); },
        surFin: (b) => montrerLaFin(b),
        surSon: options.surSon,
        circuit: options.circuit,
        decor: options.decor,
        muet: options.muet,
        tours: options.tours
    });
    moteur.setMinimapCanvas(m('mini'));

    // ── LA VITRINE (catalogue) : la course de démonstration, et son nom. ──
    if (options.vitrine) {
        const e = document.createElement('div');
        e.className = 'mcm-etiquette';
        e.textContent = 'Micro Math';
        $('.mcm').appendChild(e);
        return { moteur, arreter: () => moteur.destroy() };
    }

    // ── L'ÉCRAN DE DÉPART ──
    function montrerLeDepart() {
        const v = m('depart');
        const circuits = TRACK_ORDER.map((id) =>
            `<button type="button" data-mcm-circuit="${id}" aria-pressed="${id === moteur.trackId}">${echapper(nomCircuit(id))}</button>`).join('');
        const decors = DECOR_ORDER.map((id) =>
            `<button type="button" data-mcm-decor="${id}" aria-pressed="${id === moteur.decor}"><i style="background:${DECORS[id].swatch}"></i>${echapper(DECORS[id].label)}</button>`).join('');
        v.innerHTML = `
          <div class="mcm-carte" role="dialog" aria-label="Micro Math">
            <h2>Micro Math</h2>
            <p>Un calcul s'affiche en haut. Sur la piste, chaque portique a <b>trois voies</b>, une réponse par voie :
               <b>passe dans la voie de la bonne réponse</b>. Juste, c'est le turbo ; faux, la voiture ralentit.</p>
            <p>Conduis avec les flèches (ou Z Q S D), en gardant le clic sur la piste (la voiture suit la souris), ou au doigt. Pas le temps de viser ? Touche la réponse en haut, ou tape 1, 2, 3.</p>
            <h3>Le circuit</h3><div class="mcm-puces">${circuits}</div>
            <h3>L'ambiance</h3><div class="mcm-puces">${decors}</div>
            <div class="mcm-actions">${essaiDejaFait()
                ? '<button type="button" class="mcm-lien" data-mcm-bouton="essai">Refaire le tour d\'essai</button><button type="button" class="mcm-go" data-mcm-bouton="partir">Départ !</button>'
                : '<button type="button" class="mcm-lien" data-mcm-bouton="partir">Passer, je sais jouer</button><button type="button" class="mcm-go" data-mcm-bouton="essai">Tour d\'essai</button>'}</div>
          </div>`;
        v.hidden = false;
        hud.hidden = true;
        const go = v.querySelector('.mcm-go');
        if (go) go.focus({ preventScroll: true });
    }
    m('depart').addEventListener('click', (e) => {
        const c = e.target.closest('[data-mcm-circuit]');
        const d = e.target.closest('[data-mcm-decor]');
        if (c) { moteur.setTrack(c.dataset.mcmCircuit); montrerLeDepart(); }
        else if (d) { moteur.setDecor(d.dataset.mcmDecor); montrerLeDepart(); }
        else if (e.target.closest('[data-mcm-bouton="partir"]')) partir();
        else if (e.target.closest('[data-mcm-bouton="essai"]')) partir(true);
    });

    function partir(enEssai = false) {
        essai = !!enEssai;
        etapeEssai = 0;
        depuisEtape = Date.now() + 2600;   // le compte à rebours, puis la lecture
        delete m('bulle').dataset.etape;
        moteur.setTourEssai(essai ? 1 : null);
        m('bulle').hidden = !essai;
        m('depart').hidden = true;
        m('fin').hidden = true;
        m('pause-voile').hidden = true;
        hud.hidden = false;
        derniereQuestion = null;
        moteur.startRace();
    }

    // ── LES BOUTONS DU HAUT ──
    racine.addEventListener('click', (e) => {
        const b = e.target.closest('[data-mcm-bouton]');
        if (!b) return;
        const quoi = b.dataset.mcmBouton;
        if (quoi === 'son') moteur.toggleMute();
        else if (quoi === 'pause') moteur.pauseRace();
        else if (quoi === 'reprendre') { m('pause-voile').hidden = true; moteur.resumeRace(); }
        else if (quoi === 'recommencer' || quoi === 'rejouer') partir(quoi === 'recommencer' && essai);
        else if (quoi === 'doigt') { doigt = !doigt; poserLeDoigt(); }
        b.blur();
    });

    // ── LES RÉPONSES À TOUCHER : au pointeur enfoncé, pour répondre en
    // tenant le volant de l'autre main. ──
    m('choix').addEventListener('pointerdown', (e) => {
        const b = e.target.closest('[data-mcm-choix]');
        if (!b) return;
        e.preventDefault();
        moteur.submitMathChoice(Number(b.dataset.mcmChoix));
    });
    m('choix').addEventListener('click', (e) => {
        // Le clavier (Entrée, Espace sur un bouton) arrive en clic sans détail.
        const b = e.target.closest('[data-mcm-choix]');
        if (b && e.detail === 0) moteur.submitMathChoice(Number(b.dataset.mcmChoix));
    });

    // ── AU DOIGT : le volant à gauche, les pédales à droite, plusieurs doigts. ──
    const manette = new MultiTouchController();
    const zones = new Map();
    const pads = { steer: m('volant'), pedal: m('pedales') };
    function appliquer(etat) {
        moteur.setTouchInput(etat);
        for (const s of racine.querySelectorAll('[data-pad]')) s.toggleAttribute('data-actif', !!etat[s.dataset.pad]);
    }
    function appui(zone, e) {
        e.preventDefault();
        const r = pads[zone].getBoundingClientRect();
        const action = zone === 'steer' ? resolveSteerFromPoint(e.clientX, r) : resolvePedalFromPoint(e.clientX, r);
        zones.set(e.pointerId, zone);
        appliquer(manette.press(e.pointerId, action));
    }
    pads.steer.addEventListener('pointerdown', (e) => appui('steer', e));
    pads.pedal.addEventListener('pointerdown', (e) => appui('pedal', e));
    const bouge = (e) => {
        const zone = zones.get(e.pointerId);
        if (!zone) return;
        const r = pads[zone].getBoundingClientRect();
        const action = zone === 'steer' ? resolveSteerFromPoint(e.clientX, r) : resolvePedalFromPoint(e.clientX, r);
        appliquer(manette.press(e.pointerId, action));
    };
    const lache = (e) => {
        if (!zones.delete(e.pointerId)) return;
        appliquer(manette.release(e.pointerId));
    };
    const toutLacher = () => { zones.clear(); appliquer(manette.clear()); };
    window.addEventListener('pointermove', bouge);
    window.addEventListener('pointerup', lache);
    window.addEventListener('pointercancel', lache);
    window.addEventListener('blur', toutLacher);
    function poserLeDoigt() {
        pads.steer.hidden = !doigt;
        pads.pedal.hidden = !doigt;
        $('[data-mcm-bouton="doigt"]').setAttribute('aria-pressed', String(doigt));
        if (!doigt) toutLacher();
    }
    poserLeDoigt();

    // ── LA PAUSE ──
    function montrerLaPause() {
        const v = m('pause-voile');
        v.innerHTML = `
          <div class="mcm-carte" role="dialog" aria-label="Pause">
            <h2>Pause</h2>
            <p>La course t'attend.</p>
            <div class="mcm-actions">
              <button type="button" data-mcm-bouton="recommencer">Recommencer</button>
              <button type="button" class="mcm-go" data-mcm-bouton="reprendre">Reprendre</button>
            </div>
          </div>`;
        v.hidden = false;
    }
    m('pause-voile').addEventListener('click', (e) => {
        const b = e.target.closest('[data-mcm-bouton]');
        if (!b) return;
        e.stopPropagation();
        if (b.dataset.mcmBouton === 'reprendre') { m('pause-voile').hidden = true; moteur.resumeRace(); }
        else partir(essai);
    });

    // ── L'ARRIVÉE ──
    function montrerLaFin(bilan) {
        toutLacher();
        m('bulle').hidden = true;
        if (essai) { montrerLaFinDeLEssai(bilan); return; }
        const verdict = options.surFin ? options.surFin(bilan) : null;
        const v = m('fin');
        const erreurs = (bilan.erreurs || []).map((x) =>
            `<li><span>${afficherEnColonnes(x.corrige || `${x.expression} = ${x.correctAnswer}`)}</span><small>ton choix : ${afficherEnColonnes(x.chosenAnswer)}</small></li>`).join('');
        const rejouer = !verdict || verdict.rejouer !== false;
        v.innerHTML = `
          <div class="mcm-carte" role="dialog" aria-label="Arrivée">
            <h2>${titreDArrivee(bilan, verdict)}</h2>
            ${verdict && verdict.message ? `<div class="mcm-verdict" data-reussi="${verdict.reussi ? 'oui' : 'non'}">${echapper(verdict.message)}</div>` : ''}
            <div class="mcm-chiffres">
              <div><small>Bonnes voies</small><b>${bilan.justes} / ${bilan.repondues}</b></div>
              ${bilan.libre
                ? `<div><small>Durée de la balade</small><b>${Math.round(bilan.tempsMs / 1000)} s</b></div>`
                : `<div><small>Place</small><b>${rang(bilan.rang)} sur ${bilan.voitures}</b></div>`}
              <div><small>Meilleure série</small><b>${bilan.meilleureSerie}</b></div>
            </div>
            ${erreurs ? `<h3>À revoir</h3><ul class="mcm-revoir">${erreurs}</ul>` : ''}
            <div class="mcm-actions">${rejouer ? '<button type="button" class="mcm-go" data-mcm-bouton="rejouer">Rejouer</button>' : ''}</div>
          </div>`;
        v.hidden = false;
        hud.hidden = true;
    }

    function montrerLaFinDeLEssai(bilan) {
        noterEssaiFait();
        const v = m('fin');
        v.innerHTML = `
          <div class="mcm-carte" role="dialog" aria-label="Fin du tour d'essai">
            <h2>Tu es prêt !</h2>
            <p>Tu sais accélérer, tourner et répondre (${bilan.justes} bonne${bilan.justes > 1 ? 's' : ''} voie${bilan.justes > 1 ? 's' : ''} sur ${bilan.repondues}).
               Ce tour ne comptait pas. Dans la vraie course, ce sont les <b>calculs justes</b> qui comptent, pas la place.</p>
            <div class="mcm-actions">
              <button type="button" class="mcm-lien" data-mcm-bouton="essai">Encore un tour d'essai</button>
              <button type="button" class="mcm-go" data-mcm-bouton="vraie">La vraie course !</button>
            </div>
          </div>`;
        v.hidden = false;
        hud.hidden = true;
    }
    m('fin').addEventListener('click', (e) => {
        if (e.target.closest('[data-mcm-bouton="vraie"]')) { e.stopPropagation(); partir(false); }
        else if (e.target.closest('[data-mcm-bouton="essai"]')) { e.stopPropagation(); partir(true); }
    });

    function poserLaBulle(s) {
        const avant = etapeEssai;
        const b = m('bulle');
        if (s.countdown > 0) { b.hidden = true; return; }
        if (Date.now() - depuisEtape >= LECTURE_MS) etapeEssai = etapeSuivante(etapeEssai, s);
        if (etapeEssai !== avant) depuisEtape = Date.now();
        b.hidden = false;
        if (avant === etapeEssai && b.dataset.etape === String(etapeEssai)) return;
        const e = ETAPES_ESSAI[etapeEssai];
        b.dataset.etape = String(etapeEssai);
        b.innerHTML = `<b>${echapper(e.titre)}</b><span>${echapper(e.texte)}</span><small>Tour d'essai · ${etapeEssai + 1} / ${ETAPES_ESSAI.length} · il ne compte pas</small>`;
    }

    // ── CE QUE LE MOTEUR DIT, ONZE FOIS PAR SECONDE ──
    function miseAJour(s) {
        if (s.phase !== phasePrecedente) {
            if (s.phase === 'paused') montrerLaPause();
            if (s.phase === 'playing') m('pause-voile').hidden = true;
            phasePrecedente = s.phase;
        }
        if (s.phase === 'title' || s.phase === 'gameover') return;
        if (essai) poserLaBulle(s);
        m('place').textContent = rang(s.position);
        // EN VILLE, NI PLACE NI TOUR : on compte les calculs de la balade.
        m('bloc-place').hidden = s.libre;
        m('tour-titre').textContent = s.libre ? 'CALCULS' : 'TOUR';
        m('tour').textContent = s.libre ? `${s.answeredCount}/${s.calculsBalade}` : `${s.lap}/${s.maxLaps}`;
        m('justes').textContent = `${s.correctCount}/${s.answeredCount}`;
        m('kmh').textContent = String(s.speedKmh);
        m('vitesse-titre').textContent = s.boostActive ? 'TURBO' : s.slowActive ? 'FREINÉ' : 'KM/H';
        m('vitesse').toggleAttribute('data-turbo', s.boostActive);
        const c = m('compte');
        c.hidden = !(s.countdown > 0);
        if (s.countdown > 0) c.textContent = String(s.countdown);
        m('demi-tour').hidden = !s.wrongWay;
        const son = $('[data-mcm-bouton="son"]');
        son.textContent = s.muted ? '🔇' : '🔊';
        son.setAttribute('aria-label', s.muted ? 'Mettre le son' : 'Couper le son');
        const q = s.activeQuestion;
        if (q && q !== derniereQuestion) {
            derniereQuestion = q;
            m('question').innerHTML = afficherEnColonnes(q.expression);
            m('choix').innerHTML = q.choices.map((ch, i) =>
                `<button type="button" data-mcm-choix="${i}" aria-label="Réponse ${i + 1}"><kbd>${i + 1}</kbd><span>${afficherEnColonnes(ch)}</span></button>`).join('');
        }
        const f = s.lastFeedback;
        const r = m('retour');
        const recent = f && Date.now() - f.timestamp < 1700;
        // LE RETOUR PARLE DU PORTIQUE QU'ON VIENT DE PASSER, et lui seul. Le
        // bandeau, lui, porte déjà le calcul SUIVANT : le teinter en rouge
        // faisait lire « 3/4 + 3/4 » comme faux, sous « C'était 13 ».
        if (recent) {
            if (f.timestamp !== derniereRetour) {
                derniereRetour = f.timestamp;
                r.dataset.retour = f.type === 'correct' ? 'juste' : 'faux';
                r.innerHTML = f.type === 'correct'
                    ? `✓ Turbo !${f.streak >= 2 ? ` Série ×${f.streak}` : ''}`
                    : `✗ ${afficherEnColonnes(f.corrige || `${f.expression} = ${f.correct}`)}`;
            }
            r.hidden = false;
        } else {
            r.hidden = true;
        }
    }

    montrerLeDepart();

    return {
        moteur,
        arreter() {
            window.removeEventListener('pointermove', bouge);
            window.removeEventListener('pointerup', lache);
            window.removeEventListener('pointercancel', lache);
            window.removeEventListener('blur', toutLacher);
            moteur.destroy();
        }
    };
}
