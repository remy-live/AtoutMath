// SPRINT NUMÉRIQUE — le jeu de Rémy, porté.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 16 décembre, en joignant sa page : « j'ai fait ce jeu, j'aimerais bien
// l'adapter en exercice pour parcours mais aussi à un jeu en groupe, où il
// faudrait aller le plus vite possible. Je veux que tu comprennes le principe,
// que tu améliores les graphismes, qu'on puisse courir en groupe et qu'on voie
// les joueurs. »
//
// CE FICHIER EST SA PAGE : son stade au coucher du soleil, ses montgolfières,
// sa foule qui fait la ola, ses portiques laser et ses sauts en hauteur, son
// ruban de bandeau, ses sons. Les règles — les calculs, l'allure, le
// classement — sont dans sprintNumeriqueRegles.js ; le pont vers la séance
// dans sprintNumerique.js.
//
// CE QUI A CHANGÉ PAR RAPPORT À SA PAGE, ET POURQUOI :
//
//   · LE JEU VIT DANS UNE RACINE D'OMBRE, pas dans la fenêtre ; sa taille se
//     prend sur la boîte (ResizeObserver). Ni police distante ni CDN.
//   · TOUT SE COMPTE EN MÈTRES (38 px le mètre, son échelle) et la scène se
//     dessine à une échelle `z` qui dépend de la boîte : le même portique est
//     à la même distance sur une tablette et au tableau.
//   · L'ATHLÈTE EST UN TIERS PLUS GRAND, CERNÉ D'UN TRAIT SOMBRE : sur la
//     foule multicolore, sa silhouette de 106 px se perdait.
//   · LA CARTE DU CALCUL NE RECOUVRE PLUS LA TRIBUNE : on mesure le bas de la
//     carte et le haut du pavé, et la scène se range entre les deux (voir
//     `mettreEnPage`). Sur sa page, la carte flottait au milieu des gradins.
//   · UNE VRAIE ARRIVÉE pour les courses de 100, 200 et 400 m : portique à
//     damier, bandeau « ARRIVÉE », ruban qui casse, puis un podium.
//   · LE PAVÉ TIENT SUR DEUX RANGÉES au téléphone : dix touches sur une ligne
//     de 390 px faisaient 30 px chacune, trop peu pour un doigt.
//   · LES PORTIQUES SONT PLACÉS EN MÈTRES, plus au bord droit de l'écran : sur
//     sa page, le suivant naissait « juste hors de l'écran », donc plus loin
//     sur un grand écran — une course de classe aurait avantagé les petits.
//   · LA COURSE DE CLASSE EST PRÉPARÉE (le réseau viendra ensuite) : les
//     options `graine`, `distanceArrivee`, `autres`, `surProgres`, `departA`
//     et `spectateur` sont décrites sur `monterSprint`.

import {
    PX_PAR_METRE, ALLURE, vitesseCible, apresBonneReponse, apresErreur, apresAccrochage,
    rapprocher, partDeVitesse, ecartEntrePortiques, nomDeLAllure, creerTirage,
    estSautEnHauteur, FORMATS_SN, formatDe, themesCoches, THEMES_SN, justesse, classer
} from './sprintNumeriqueRegles.js';

/** Ses styles, traduits. (Sans accent grave dans ce gabarit : il fermerait la chaîne.) */
export const STYLE_SPRINT = `
:host { all: initial; display: block; width: 100%; height: 100%; }
* { box-sizing: border-box; margin: 0; padding: 0; }
[hidden] { display: none !important; }
.sn-cadre {
  position: relative; width: 100%; height: 100%; overflow: hidden;
  background: #090d16; color: #f8fafc; container-type: inline-size;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  font-variant-numeric: tabular-nums;
  user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}
.sn-toile { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.sn-hud {
  position: absolute; inset: 0; display: flex; flex-direction: column;
  justify-content: space-between; padding: 10px 12px; pointer-events: none;
}
.sn-haut { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.sn-ligne { display: flex; width: 100%; gap: 8px; align-items: stretch; }
.sn-puces { display: flex; gap: 8px; flex-wrap: wrap; flex: 1; min-width: 0; }
.sn-puce {
  background: rgba(11, 17, 32, .80); border: 1px solid rgba(255, 255, 255, .14);
  border-radius: 14px; padding: 6px 12px; min-width: 86px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, .28);
  display: flex; flex-direction: column; justify-content: center;
}
.sn-puce.sn-allure { min-width: 140px; }
.sn-l {
  font-size: 10px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
  color: #94a3b8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.sn-puce b { font-size: 18px; font-weight: 800; line-height: 1.15; white-space: nowrap; font-family: ui-monospace, 'Cascadia Mono', Menlo, Consolas, monospace; }
.sn-or { color: #facc15; } .sn-vert { color: #34d399; } .sn-ciel { color: #38bdf8; }
.sn-jauge { display: block; height: 5px; margin-top: 5px; border-radius: 999px; background: rgba(255, 255, 255, .14); overflow: hidden; }
.sn-jauge i { display: block; height: 100%; width: 20%; border-radius: 999px; background: #38bdf8; transition: width .22s, background-color .22s; }
.sn-bouton {
  pointer-events: auto; cursor: pointer; font: inherit; font-size: 13px; font-weight: 700;
  color: #f8fafc; background: rgba(11, 17, 32, .80); border: 1px solid rgba(255, 255, 255, .18);
  border-radius: 12px; padding: 8px 12px; align-self: flex-start; white-space: nowrap;
}
/* Le survol seulement à la souris : au doigt, il resterait collé. */
@media (hover: hover) { .sn-bouton:hover { border-color: rgba(250, 204, 21, .6); } }

/* La carte du calcul : sous les puces, au-dessus de la tribune (la scène se
   range dessous, voir mettreEnPage). */
.sn-carte {
  background: rgba(10, 15, 28, .88); border: 2px solid rgba(250, 204, 21, .6);
  border-radius: 18px; padding: 6px 22px 8px; min-width: min(92%, 380px); text-align: center;
  box-shadow: 0 14px 34px rgba(0, 0, 0, .42), 0 0 24px rgba(250, 204, 21, .16);
}
.sn-carte.sn-saut { border-color: rgba(56, 189, 248, .75); box-shadow: 0 14px 34px rgba(0, 0, 0, .42), 0 0 26px rgba(56, 189, 248, .22); }
.sn-carte.sn-repos { border-color: rgba(148, 163, 184, .35); box-shadow: 0 10px 24px rgba(0, 0, 0, .3); }
.sn-badge {
  display: inline-block; font-size: 11px; font-weight: 800; letter-spacing: .09em;
  text-transform: uppercase; padding: 2px 10px; border-radius: 999px;
  background: rgba(250, 204, 21, .16); color: #facc15; margin-bottom: 2px;
}
.sn-carte.sn-saut .sn-badge { background: rgba(56, 189, 248, .18); color: #38bdf8; }
.sn-carte.sn-repos .sn-badge { background: rgba(148, 163, 184, .16); color: #94a3b8; }
.sn-calcul {
  font-size: clamp(26px, 4.2vw, 38px); font-weight: 800; color: #fff; line-height: 1.15;
  font-family: ui-monospace, 'Cascadia Mono', Menlo, Consolas, monospace; letter-spacing: -.01em;
  text-shadow: 0 2px 10px rgba(0, 0, 0, .5); white-space: nowrap;
}
.sn-trou {
  display: inline-block; min-width: 1.3em; padding: 0 .2em; margin: 0 .08em; border-radius: 10px;
  background: rgba(250, 204, 21, .2); border: 2px solid #facc15; color: #facc15;
}
.sn-carte.sn-saut .sn-trou { background: rgba(56, 189, 248, .2); border-color: #38bdf8; color: #38bdf8; }
@keyframes sn-ok { 0% { transform: scale(1); } 35% { transform: scale(1.05); border-color: #34d399; } 100% { transform: scale(1); } }
@keyframes sn-non { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-9px); border-color: #fb7185; } 40% { transform: translateX(9px); border-color: #fb7185; } 60% { transform: translateX(-6px); } 80% { transform: translateX(6px); } }
.sn-bravo { animation: sn-ok .28s cubic-bezier(.22, 1, .36, 1); }
.sn-secoue { animation: sn-non .32s ease; }

.sn-bas { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.sn-pave {
  pointer-events: auto; display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 6px;
  width: min(100%, 680px); background: rgba(11, 17, 32, .80); border: 1px solid rgba(255, 255, 255, .14);
  border-radius: 18px; padding: 7px; box-shadow: 0 12px 32px rgba(0, 0, 0, .38);
}
.sn-touche {
  height: 50px; border-radius: 12px; border: 1px solid rgba(255, 255, 255, .16);
  background: linear-gradient(180deg, rgba(30, 41, 59, .95), rgba(15, 23, 42, .98)); color: #f8fafc;
  font: inherit; font-size: 22px; font-weight: 800; cursor: pointer; touch-action: manipulation;
  box-shadow: 0 3px 0 rgba(2, 6, 23, .85); transition: transform .08s, background .12s;
}
@media (hover: hover) { .sn-touche:hover { border-color: rgba(250, 204, 21, .55); } }
.sn-touche.sn-appuie, .sn-touche:active {
  transform: translateY(2px) scale(.95); border-color: #facc15; color: #090d16;
  background: linear-gradient(180deg, #facc15, #eab308); box-shadow: 0 0 18px rgba(250, 204, 21, .6);
}

/* La barre de classement : une ligne du départ à l'arrivée, une pastille par
   coureur, la sienne en or. */
.sn-classement {
  width: min(100%, 680px); background: rgba(11, 17, 32, .80); border: 1px solid rgba(255, 255, 255, .14);
  border-radius: 14px; padding: 6px 14px 8px;
}
.sn-cl-tete { display: flex; justify-content: space-between; font-size: 11px; font-weight: 700; color: #94a3b8; letter-spacing: .04em; }
.sn-cl-tete b { color: #facc15; font-size: 13px; }
.sn-cl-piste { position: relative; height: 26px; margin: 4px 8px 0; }
.sn-cl-piste::before {
  content: ''; position: absolute; left: 0; right: 0; top: 12px; height: 3px; border-radius: 3px;
  background: linear-gradient(90deg, rgba(255, 255, 255, .35), rgba(255, 255, 255, .6));
}
.sn-cl-arrivee {
  position: absolute; right: -2px; top: 3px; width: 6px; height: 21px; border-radius: 2px;
  background: repeating-linear-gradient(180deg, #fff 0 4px, #0f172a 4px 8px);
}
.sn-pastille {
  position: absolute; top: 4px; width: 19px; height: 19px; margin-left: -9.5px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 800;
  color: #0f172a; border: 2px solid rgba(15, 23, 42, .9); transition: left .12s linear;
}
.sn-pastille.sn-moi {
  top: 1px; width: 25px; height: 25px; margin-left: -12.5px; background: #facc15; z-index: 2;
  border-color: #fff; box-shadow: 0 0 12px rgba(250, 204, 21, .8); font-size: 10px;
}

/* La vue du professeur : le classement en clair, en haut à droite. */
.sn-tableau {
  position: absolute; right: 12px; top: 70px; width: min(250px, 46%); pointer-events: none;
  background: rgba(11, 17, 32, .86); border: 1px solid rgba(255, 255, 255, .16); border-radius: 14px;
  padding: 8px 10px; font-size: 13px; box-shadow: 0 12px 28px rgba(0, 0, 0, .4);
}
.sn-tableau h3 { font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: #facc15; margin-bottom: 4px; }
.sn-tableau ol { list-style: none; }
.sn-tableau li { display: flex; gap: 8px; padding: 2px 0; border-top: 1px solid rgba(255, 255, 255, .07); }
.sn-tableau li span:first-child { width: 2.2em; color: #94a3b8; font-weight: 800; }
.sn-tableau li span:nth-child(2) { flex: 1; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sn-tableau li span:last-child { font-family: ui-monospace, Menlo, Consolas, monospace; color: #e2e8f0; }
.sn-tableau li.sn-fini span:last-child { color: #34d399; }

.sn-compte {
  position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  pointer-events: none; flex-direction: column; gap: 6px;
}
.sn-compte b {
  font-size: clamp(70px, 16vw, 150px); font-weight: 900; color: #facc15; line-height: 1;
  text-shadow: 0 6px 30px rgba(0, 0, 0, .6), 0 0 40px rgba(250, 204, 21, .45);
}
.sn-compte span { font-size: 18px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; color: #fff; text-shadow: 0 2px 10px rgba(0, 0, 0, .7); }

.sn-voile {
  position: absolute; inset: 0; z-index: 5; display: flex; align-items: center; justify-content: center;
  padding: 14px; background: rgba(6, 10, 20, .62); overflow-y: auto;
}
.sn-voile.sn-leger { background: rgba(6, 10, 20, .35); }
.sn-fiche {
  background: linear-gradient(165deg, rgba(17, 25, 45, .97), rgba(10, 15, 28, .98));
  border: 1px solid rgba(255, 255, 255, .16); border-radius: 24px; padding: clamp(16px, 4cqw, 28px);
  width: min(100%, 520px); box-shadow: 0 28px 65px rgba(0, 0, 0, .65); margin: auto;
}
.sn-pilule {
  display: inline-block; font-size: 11px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase;
  color: #facc15; background: rgba(250, 204, 21, .14); border: 1px solid rgba(250, 204, 21, .3);
  padding: 4px 12px; border-radius: 999px;
}
.sn-titre { font-size: clamp(26px, 6cqw, 36px); font-weight: 900; margin: 10px 0 6px; letter-spacing: -.02em; }
.sn-texte { color: #cbd5e1; font-size: 15px; line-height: 1.45; }
.sn-texte strong { color: #fff; }
.sn-resume { display: flex; flex-wrap: wrap; gap: 6px; margin: 12px 0 4px; }
.sn-resume span { font-size: 13px; font-weight: 700; padding: 4px 10px; border-radius: 999px; background: rgba(56, 189, 248, .14); color: #7dd3fc; }
.sn-go {
  display: block; width: 100%; margin-top: 16px; padding: 14px; border: 0; border-radius: 14px; cursor: pointer;
  font: inherit; font-size: 17px; font-weight: 900; color: #0b1120;
  background: linear-gradient(180deg, #fde047, #facc15); box-shadow: 0 6px 0 #a16207, 0 12px 26px rgba(250, 204, 21, .3);
}
.sn-go:active { transform: translateY(3px); box-shadow: 0 3px 0 #a16207; }
.sn-resultats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 12px; }
.sn-res { background: rgba(255, 255, 255, .05); border: 1px solid rgba(255, 255, 255, .1); border-radius: 14px; padding: 8px 12px; }
.sn-res span { display: block; font-size: 11px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: .06em; }
.sn-res b { font-size: 20px; font-weight: 900; font-family: ui-monospace, Menlo, Consolas, monospace; }
.sn-res.sn-grand { grid-column: 1 / -1; text-align: center; }
.sn-res.sn-grand b { font-size: 32px; color: #facc15; }
.sn-verdict { margin-top: 10px; padding: 8px 12px; border-radius: 12px; font-weight: 700; font-size: 14px; }
.sn-verdict.sn-reussi { background: rgba(52, 211, 153, .14); color: #6ee7b7; border: 1px solid rgba(52, 211, 153, .35); }
.sn-verdict.sn-pas-encore { background: rgba(251, 113, 133, .12); color: #fda4af; border: 1px solid rgba(251, 113, 133, .3); }
.sn-record { margin-top: 10px; text-align: center; font-weight: 800; color: #fde047; }

/* Le podium : trois marches, le premier au milieu. */
.sn-podium { display: flex; align-items: flex-end; justify-content: center; gap: 6px; margin-top: 14px; height: 150px; }
.sn-marche { flex: 1; max-width: 130px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; }
.sn-marche .sn-nom { font-weight: 800; font-size: 14px; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sn-marche .sn-temps { font-size: 12px; color: #cbd5e1; font-family: ui-monospace, Menlo, Consolas, monospace; margin-bottom: 4px; }
.sn-marche .sn-bloc {
  width: 100%; border-radius: 10px 10px 0 0; display: flex; align-items: flex-start; justify-content: center;
  padding-top: 6px; font-size: 26px; font-weight: 900; color: #0f172a;
}
.sn-marche.sn-m1 .sn-bloc { height: 86px; background: linear-gradient(180deg, #fde047, #ca8a04); }
.sn-marche.sn-m2 .sn-bloc { height: 62px; background: linear-gradient(180deg, #e2e8f0, #94a3b8); }
.sn-marche.sn-m3 .sn-bloc { height: 44px; background: linear-gradient(180deg, #fdba74, #c2410c); }
.sn-marche.sn-moi .sn-nom { color: #facc15; }
.sn-rang { text-align: center; margin-top: 8px; font-weight: 800; color: #e2e8f0; }

@container (max-width: 560px) {
  .sn-hud { padding: 8px; }
  .sn-ligne { gap: 6px; }
  .sn-puces { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px; }
  .sn-puce, .sn-puce.sn-allure { min-width: 0; padding: 4px 6px; border-radius: 10px; }
  .sn-l { font-size: 9px; letter-spacing: .04em; }
  .sn-l small, .sn-puce b small { display: none; }
  .sn-puce b { font-size: 13px; }
  .sn-jauge { height: 4px; margin-top: 3px; }
  .sn-bouton { padding: 6px 8px; font-size: 12px; border-radius: 10px; }
  .sn-carte { padding: 4px 12px 6px; min-width: 0; width: 100%; }
  .sn-badge { font-size: 10px; }
  .sn-calcul { font-size: 30px; }
  .sn-pave { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; padding: 6px; }
  .sn-touche { height: 48px; }
  .sn-classement { padding: 4px 10px 6px; }
  .sn-tableau { top: auto; bottom: 86px; right: 8px; width: min(220px, 60%); font-size: 12px; }
}
`;

/** Le gabarit. Les touches suivent sa page : 1 à 9, puis 0. */
export const GABARIT_SPRINT = `
<div class="sn-cadre">
  <canvas class="sn-toile"></canvas>
  <div class="sn-hud">
    <div class="sn-haut" data-sn="haut">
      <div class="sn-ligne">
        <div class="sn-puces">
          <div class="sn-puce"><span class="sn-l" data-sn="lTemps">Temps</span><b class="sn-or" data-sn="temps">60,0 s</b></div>
          <div class="sn-puce"><span class="sn-l" data-sn="lDist">Mètres</span><b data-sn="dist">0 m</b></div>
          <div class="sn-puce sn-allure"><span class="sn-l">Allure<small data-sn="lAllure"> · normale</small></span><b class="sn-ciel" data-sn="vitesse">7,8 m/s</b><i class="sn-jauge"><i data-sn="jauge"></i></i></div>
          <div class="sn-puce"><span class="sn-l" data-sn="lResolus">Justes</span><b class="sn-vert" data-sn="resolus">0</b></div>
          <div class="sn-puce"><span class="sn-l">Série</span><b class="sn-or" data-sn="serie">×1</b></div>
        </div>
        <button class="sn-bouton" type="button" data-sn="son" aria-pressed="false">Son</button>
      </div>
      <div class="sn-carte sn-repos" data-sn="carte">
        <div class="sn-badge" data-sn="badge">Prêt au départ</div>
        <div class="sn-calcul" data-sn="calcul">…</div>
      </div>
    </div>
    <div class="sn-bas" data-sn="bas">
      <div class="sn-classement" data-sn="classement" hidden>
        <div class="sn-cl-tete"><span data-sn="clDepart">0 m</span><b data-sn="clRang"></b><span data-sn="clArrivee">Arrivée</span></div>
        <div class="sn-cl-piste" data-sn="clPiste"><i class="sn-cl-arrivee" data-sn="clDamier"></i></div>
      </div>
      <div class="sn-pave" data-sn="pave" aria-label="Pavé numérique 0 à 9">
        <button class="sn-touche" type="button" data-chiffre="1">1</button>
        <button class="sn-touche" type="button" data-chiffre="2">2</button>
        <button class="sn-touche" type="button" data-chiffre="3">3</button>
        <button class="sn-touche" type="button" data-chiffre="4">4</button>
        <button class="sn-touche" type="button" data-chiffre="5">5</button>
        <button class="sn-touche" type="button" data-chiffre="6">6</button>
        <button class="sn-touche" type="button" data-chiffre="7">7</button>
        <button class="sn-touche" type="button" data-chiffre="8">8</button>
        <button class="sn-touche" type="button" data-chiffre="9">9</button>
        <button class="sn-touche" type="button" data-chiffre="0">0</button>
      </div>
    </div>
  </div>
  <div class="sn-tableau" data-sn="tableau" hidden><h3>Classement</h3><ol data-sn="liste"></ol></div>
  <div class="sn-compte" data-sn="compte" hidden><b data-sn="compteChiffre">3</b><span data-sn="compteMot">À vos marques</span></div>
  <div class="sn-voile" data-sn="accueil" hidden>
    <div class="sn-fiche">
      <span class="sn-pilule">Grand Prix mathématique</span>
      <h1 class="sn-titre">Sprint numérique</h1>
      <p class="sn-texte">Chaque calcul se résout avec <strong>une seule touche, de 0 à 9</strong>.
        Plus tu enchaînes les bonnes réponses, plus ton athlète accélère, jusqu'au <strong>Turbo</strong> ;
        une erreur le freine, et un portique encore fermé quand tu l'atteins le fait trébucher.</p>
      <div class="sn-resume" data-sn="resume"></div>
      <button class="sn-go" type="button" data-sn="lancer">Lancer la course (Entrée)</button>
    </div>
  </div>
  <div class="sn-voile sn-leger" data-sn="fin" hidden>
    <div class="sn-fiche">
      <span class="sn-pilule" data-sn="finBadge">Arrivée</span>
      <h2 class="sn-titre" data-sn="finTitre">Course terminée !</h2>
      <div data-sn="podium"></div>
      <div class="sn-resultats" data-sn="resultats"></div>
      <div class="sn-verdict" data-sn="verdict" hidden></div>
      <div class="sn-record" data-sn="record" hidden>Nouveau record personnel !</div>
      <button class="sn-go" type="button" data-sn="rejouer">Rejouer (Entrée)</button>
    </div>
  </div>
</div>
`;

// ── LES PETITS OUTILS ───────────────────────────────────────────────────────

const borne = (x, a, b) => Math.max(a, Math.min(b, x));
/** « 7,8 » : les nombres à la française. */
const virgule = (x, d = 1) => x.toFixed(d).replace('.', ',');
const echapper = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** Une couleur stable par coureur, tirée de son identifiant. */
const MAILLOTS = ['#ef4444', '#22c55e', '#a855f7', '#f97316', '#06b6d4', '#ec4899', '#84cc16', '#6366f1', '#14b8a6', '#eab308'];
const PEAUX = ['#f1a97e', '#e0a07a', '#c98b62', '#a86b43', '#7a492a', '#f5c6a5'];
function hacher(s) {
    let h = 2166136261;
    for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
}

// ── LE SON (sa page, telle quelle) ──────────────────────────────────────────

class Son {
    constructor() { this.ctx = null; this.coupe = false; }
    eveiller() {
        if (!this.ctx) {
            const C = window.AudioContext || window.webkitAudioContext;
            if (C) { try { this.ctx = new C(); } catch (e) { this.ctx = null; } }
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    }
    note(type, f0, f1, duree, gain, lineaire = false, debut = 0) {
        if (this.coupe || !this.ctx) return;
        const t = this.ctx.currentTime + debut;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(f0, t);
        if (f1) {
            if (lineaire) o.frequency.linearRampToValueAtTime(f1, t + duree * 0.9);
            else o.frequency.exponentialRampToValueAtTime(f1, t + duree * 0.9);
        }
        g.gain.setValueAtTime(gain, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + duree);
        o.connect(g); g.connect(this.ctx.destination);
        o.start(t); o.stop(t + duree + 0.01);
    }
    pas(r) { this.note('triangle', 72 + r * 34, 34, 0.06, 0.055); }
    juste(serie, saut) {
        const p = Math.min(14, serie) * 28;
        const notes = saut ? [440, 587.33, 880] : [523.25, 659.25, 783.99];
        notes.forEach((f, i) => this.note('sine', f + p, 0, 0.18, 0.11, false, i * 0.042));
    }
    saut() { this.note('sine', 210, 540, 0.24, 0.09); }
    matelas() { this.note('sine', 125, 42, 0.15, 0.12); }
    faux() { this.note('sawtooth', 185, 110, 0.24, 0.09, true); }
    choc() { this.note('square', 135, 45, 0.28, 0.11); }
    bip(haut) { this.note('square', haut ? 880 : 440, 0, haut ? 0.45 : 0.18, 0.08); }
    fermer() { this.coupe = true; try { if (this.ctx) this.ctx.close(); } catch (e) { /* déjà fermé */ } }
}

// ── LES EFFETS (particules, ondes, textes flottants : sa page) ──────────────

class Effets {
    constructor() { this.vider(); }
    vider() { this.particules = []; this.textes = []; this.ondes = []; }
    gerbe(x, y, couleur, n = 18) {
        for (let i = 0; i < n; i++) {
            const a = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.4;
            const s = 90 + Math.random() * 240;
            this.particules.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, r: 2.5 + Math.random() * 4, c: couleur, vie: 0.45 + Math.random() * 0.35, max: 0.8, g: 420 });
        }
    }
    poussiere(x, y, r) {
        const n = r > 0.65 ? 3 : 1;
        for (let i = 0; i < n; i++) {
            this.particules.push({ x: x - 6 + (Math.random() - 0.5) * 8, y: y - 2, vx: -70 - Math.random() * 110 * (0.5 + r), vy: -18 - Math.random() * 48, r: 2.5 + Math.random() * 3.5, c: r > 0.7 ? '#fde047' : '#f59e0b', vie: 0.32 + Math.random() * 0.18, max: 0.5, g: 160 });
        }
    }
    confettis(x, y) {
        const c = ['#facc15', '#38bdf8', '#fb7185', '#34d399', '#f8fafc', '#c084fc'];
        for (let i = 0; i < 70; i++) {
            const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
            const s = 160 + Math.random() * 320;
            this.particules.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 2 + Math.random() * 3.5, c: c[i % c.length], vie: 1.2 + Math.random() * 0.8, max: 2, g: 260 });
        }
    }
    onde(x, y, couleur) { this.ondes.push({ x, y, r: 14, c: couleur, a: 0.85 }); }
    texte(x, y, t, couleur) { this.textes.push({ x, y, vy: -58, t, c: couleur, vie: 0.95, a: 1 }); }
    avancer(dt, defile) {
        for (let i = this.particules.length - 1; i >= 0; i--) {
            const p = this.particules[i];
            p.x += p.vx * dt - defile * 0.35; p.y += p.vy * dt; p.vy += p.g * dt; p.vie -= dt;
            if (p.vie <= 0) this.particules.splice(i, 1);
        }
        for (let i = this.ondes.length - 1; i >= 0; i--) {
            const o = this.ondes[i]; o.r += 280 * dt; o.a -= 1.8 * dt;
            if (o.a <= 0) this.ondes.splice(i, 1);
        }
        for (let i = this.textes.length - 1; i >= 0; i--) {
            const f = this.textes[i]; f.y += f.vy * dt; f.vy *= 0.96; f.vie -= dt; f.a = Math.min(1, f.vie * 1.6);
            if (f.vie <= 0) this.textes.splice(i, 1);
        }
    }
    dessiner(ctx) {
        for (const o of this.ondes) {
            ctx.save(); ctx.strokeStyle = o.c; ctx.globalAlpha = Math.max(0, o.a); ctx.lineWidth = 3;
            ctx.beginPath(); ctx.ellipse(o.x, o.y, o.r * 0.55, o.r, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
        for (const p of this.particules) {
            ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, p.vie / p.max)); ctx.fillStyle = p.c;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
        for (const f of this.textes) {
            ctx.save(); ctx.globalAlpha = Math.max(0, f.a); ctx.font = '800 17px system-ui, sans-serif'; ctx.textAlign = 'center';
            ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(9, 13, 22, .85)'; ctx.strokeText(f.t, Math.round(f.x), Math.round(f.y));
            ctx.fillStyle = f.c; ctx.fillText(f.t, Math.round(f.x), Math.round(f.y)); ctx.restore();
        }
    }
}

/**
 * MONTER LE JEU dans une racine d'ombre qui porte déjà STYLE_SPRINT et
 * GABARIT_SPRINT.
 *
 * LES OPTIONS DE LA COURSE DE CLASSE (le réseau les remplira) :
 *
 *   graine           même graine ⇒ même suite de calculs pour tous ;
 *   themes           ['muldiv', 'addsub'] (cases du réglage) ;
 *   format           'chrono60' | 'epreuves10' | 'm100' | 'm200' | 'm400' ;
 *   distanceArrivee  en mètres : impose une course à l'arrivée (prime sur `format`) ;
 *   autres()         lu à chaque image → [{ id, prenom, metres, arrive, couloir,
 *                    tempsArrivee? }] : les autres coureurs, dessinés dans leur
 *                    couloir à leur distance relative ; ceux hors champ ont une
 *                    flèche au bord. Ils entrent dans la barre de classement ;
 *   couloir, prenom  les miens (couloir 0 = le plus loin de l'écran) ;
 *   surProgres(e)    ~10 fois par seconde : { metres, vitesse, resolus, temps,
 *                    arrive, tempsArrivee } ;
 *   departA          heure absolue (ms, Date.now()) du départ : 3-2-1 avant,
 *                    départ de tous au même instant ; sans elle, l'accueil
 *                    attend le bouton « Lancer » ;
 *   spectateur       true : ni pavé ni coureur à soi ; tous les couloirs, la
 *                    caméra suit la tête de course (la vue du tableau).
 *
 * ET CELLES DE LA SÉANCE :
 *   surReponse(r)    { juste, accrochage, calcul, donne } à chaque réponse ;
 *   surFin(bilan)    à la fin ; peut rendre { message, reussi } à afficher ;
 *   rejouer          false : pas de bouton « Rejouer » (la séance enchaîne).
 *
 * @returns {{ arreter, etat, nouveauDepart(departA, graine?), taper(chiffre) }}
 */
export function monterSprint(racine, options = {}) {
    // ── CE QUE LE LOGICIEL AJOUTE AUTOUR DE SON SCRIPT ──────────────────────
    let arrete = false;
    let idBoucle = null;
    const ecouteurs = [];
    const ecouter = (cible, type, f, o) => { cible.addEventListener(type, f, o); ecouteurs.push([cible, type, f, o]); };
    const el = (nom) => racine.querySelector(`[data-sn="${nom}"]`);
    /** Le clavier est à nous quand le jeu est à l'écran, et pas pendant qu'on tape ailleurs. */
    const clavierPourNous = (e) => {
        const hote = racine.host;
        if (!hote || !hote.isConnected || !hote.getClientRects().length) return false;
        const t = e.target;
        return !(t && t !== hote && t.closest && t.closest('input, textarea, select, [contenteditable="true"]'));
    };
    const lire = (cle) => { try { return localStorage.getItem(cle); } catch (e) { return null; } };
    const ecrire = (cle, val) => { try { localStorage.setItem(cle, val); } catch (e) { /* refusé : tant pis */ } };

    const cadre = racine.querySelector('.sn-cadre');
    const canvas = racine.querySelector('.sn-toile');
    const ctx = canvas.getContext('2d', { alpha: false });
    const son = new Son();
    const fx = new Effets();

    const spectateur = !!options.spectateur;
    const themes = themesCoches(options.themes);
    let format = formatDe(options.format);
    let distanceArrivee = Number(options.distanceArrivee) > 0 ? Number(options.distanceArrivee)
        : (FORMATS_SN[format].metres || 0);
    if (Number(options.distanceArrivee) > 0 && !FORMATS_SN[format].metres) format = 'distance';
    const parDistance = () => distanceArrivee > 0;
    const lesAutres = typeof options.autres === 'function' ? options.autres : null;
    const monCouloir = Number.isInteger(options.couloir) ? options.couloir : 0;
    const monPrenom = options.prenom || 'Toi';
    const cleRecord = `sprint-numerique-record:${format}:${distanceArrivee}:${themes.join('+')}`;

    // ── L'ÉTAT ───────────────────────────────────────────────────────────────
    const e = {
        phase: 'accueil', // accueil | attente | compte | course | arrive | fini
        graine: options.graine || Date.now().toString(36),
        departA: null,
        temps: 0,
        metres: 0, vitesse: 0, palier: 0, serie: 1, serieMax: 1, pointe: 0,
        justes: 0, erreurs: 0, accrochages: 0,
        tempsArrivee: null, arrive: false,
        portiques: [], numero: 0, tirage: null,
        // L'athlète
        foulee: 0, demiPas: 0, saute: false, tSaut: 0, dureeSaut: 0.72, hautSaut: 128, decalY: 0,
        camY: 0, ecrase: 0, trebuche: 0, secousse: 0, ovation: 0, fantomes: [], ruban: [],
        flashs: [], rubanCasse: 0, freinage: 0
    };

    // ── LE DÉCOR (sa page) ───────────────────────────────────────────────────
    const nuages = Array.from({ length: 8 }, () => ({ x: Math.random() * 1600, y: 55 + Math.random() * 145, s: 0.65 + Math.random() * 0.85, v: 8 + Math.random() * 12 }));
    const etoiles = Array.from({ length: 36 }, () => ({ rx: Math.random(), ry: Math.random() * 0.28, r: 1 + Math.random() * 1.6, p: Math.random() * Math.PI * 2 }));
    const foule = [];
    {
        const maillots = ['#facc15', '#38bdf8', '#fb7185', '#34d399', '#f8fafc', '#c084fc', '#fb923c', '#60a5fa'];
        const peaux = ['#f7d0b5', '#eab696', '#d2946b', '#a86b43', '#7a492a'];
        const cheveux = ['#1e1b4b', '#3f2305', '#78350f', '#d97706', '#0f172a'];
        const objets = ['rien', 'rien', 'drapeau', 'echarpe', 'pancarte'];
        const slogans = ['ALLEZ', '× : + −', 'SPRINT', 'GO !'];
        for (let rang = 0; rang < 3; rang++) {
            for (let i = 0; i < 42; i++) {
                foule.push({
                    dx: i * 32 + rang * 11 + (Math.random() - 0.5) * 6, rang,
                    maillot: maillots[(i + rang * 2) % 8], bande: maillots[(i + rang * 2 + 3) % 8],
                    peau: peaux[(i + rang) % 5], cheveux: cheveux[(i * 2 + rang) % 5],
                    casquette: (i + rang) % 4 === 0, objet: objets[(i * 3 + rang) % 5],
                    slogan: slogans[(i + rang) % 4], phase: i * 0.35 + rang * 0.4
                });
            }
        }
    }

    // ── LA MISE EN PAGE ──────────────────────────────────────────────────────
    //
    // On dessine dans une « toile virtuelle » de W/z × H/z, aux mesures de sa
    // page : chaque fonction de dessin reste la sienne, et `z` agrandit ou
    // rétrécit le tout. `z` est le plus grand qui laisse la TRIBUNE sous la
    // carte du calcul et la piste au-dessus du pavé.
    const L = { W: 0, H: 0, dpr: 1, z: 1, Wv: 0, Hv: 0, sol: 0, couloirH: 34, nCouloirs: 3, xCoureur: 160, haut: 0, bas: 0 };
    let ancreX = 160;
    let camM = 0;
    let ppm = PX_PAR_METRE;
    const HAUT_TRIBUNE = 150; // du haut de la piste au toit des gradins, en px de sa page
    const ATHLETE = 1.35;    // l'athlète, un tiers plus grand que sur sa page

    function compterCouloirs(liste) {
        let n = spectateur ? 0 : monCouloir + 1;
        for (const a of liste) n = Math.max(n, ((a.couloir | 0) % 8) + 1);
        return borne(n, 3, 8);
    }

    function mettreEnPage(nCouloirs = L.nCouloirs) {
        const boite = cadre.getBoundingClientRect();
        if (!boite.width || !boite.height) return;
        L.W = boite.width; L.H = boite.height;
        L.dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.floor(L.W * L.dpr); const h = Math.floor(L.H * L.dpr);
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        const haut = (spectateur ? el('haut').querySelector('.sn-ligne') : el('carte')).getBoundingClientRect();
        const basEl = el('bas');
        const bas = basEl.getBoundingClientRect();
        L.haut = Math.max(0, haut.bottom - boite.top);
        L.bas = bas.height > 4 ? Math.min(L.H, bas.top - boite.top) : L.H;
        L.nCouloirs = nCouloirs;
        L.couloirH = nCouloirs <= 4 ? 34 : 26;
        const piste = nCouloirs * L.couloirH + 14;
        const zLargeur = borne(L.W / 800, 0.85, 1.3);
        const zHauteur = (L.bas - L.haut - 8) / (HAUT_TRIBUNE + piste);
        L.z = borne(Math.min(zLargeur, zHauteur), 0.5, 1.3);
        L.Wv = L.W / L.z; L.Hv = L.H / L.z;
        L.sol = (L.bas - 6) / L.z - piste;
        L.xCoureur = Math.round(borne(L.Wv * 0.19, 105, 230));
    }

    /** Les pieds d'un coureur de ce couloir, en px de la toile virtuelle. */
    const piedsDu = (c) => L.sol + (borne(c | 0, 0, 7) % L.nCouloirs + 1) * L.couloirH - 5;
    /** Où se dessine un point de la piste situé à `m` mètres. */
    const xDe = (m) => ancreX + (m - camM) * ppm;

    // ── LES PORTIQUES ────────────────────────────────────────────────────────

    function poserPortique(premier = false) {
        e.numero++;
        const saut = estSautEnHauteur(e.numero);
        const dernier = e.portiques.reduce((m, g) => Math.max(m, g.m), e.metres);
        // LE PREMIER À QUATORZE MÈTRES, les suivants à l'écart de sa page — en
        // mètres, et jamais moins de douze devant soi (sa page disait « juste
        // hors de l'écran », ce qui dépendait de l'écran).
        const m = premier ? e.metres + 14 : Math.max(e.metres + 12, dernier + ecartEntrePortiques(e.vitesse, parDistance()));
        if (parDistance() && m > distanceArrivee - 6) return null;
        const g = {
            id: e.numero, m, type: saut ? 'saut' : 'haie',
            barre: ['1,80 m', '2,00 m', '2,20 m'][Math.floor(e.numero / 3) % 3],
            calcul: e.tirage.suivant(), statut: 'attend', franchi: false, ecrase: 0, essais: 0
        };
        e.portiques.push(g);
        return g;
    }
    /** Le portique dont on montre le calcul : le premier encore fermé devant soi. */
    const portiqueVise = () => e.portiques.find((g) => g.statut === 'attend' && g.m > e.metres + 0.5) || null;
    const enCourse = () => e.phase === 'course';

    // ── LE CLAVIER ET LE PAVÉ ────────────────────────────────────────────────

    function allumerTouche(ch) {
        const b = racine.querySelector(`.sn-touche[data-chiffre="${ch}"]`);
        if (!b) return;
        b.classList.remove('sn-appuie'); void b.offsetWidth; b.classList.add('sn-appuie');
        clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('sn-appuie'), 130);
    }

    function secouer(classe) {
        const c = el('carte');
        c.classList.remove('sn-bravo', 'sn-secoue'); void c.offsetWidth; c.classList.add(classe);
    }

    function taper(chiffre) {
        if (spectateur || !enCourse()) return;
        const g = portiqueVise();
        if (!g) return;
        g.essais++;
        const yPieds = piedsDu(monCouloir);
        if (chiffre === g.calcul.reponse) {
            g.statut = 'ouvert';
            e.justes++;
            Object.assign(e, apresBonneReponse(e));
            e.serieMax = Math.max(e.serieMax, e.serie);
            e.ovation = 1.7;
            const ms = virgule(vitesseCible(e.palier));
            const saut = g.type === 'saut';
            son.juste(e.serie, saut);
            fx.gerbe(xDe(g.m), yPieds - 90, saut ? '#38bdf8' : '#34d399', 22);
            fx.onde(L.xCoureur + 10, yPieds - 70 + e.decalY, saut ? '#38bdf8' : '#facc15');
            fx.texte(L.xCoureur + 40, yPieds - 170 + e.decalY, saut ? `Saut validé ! ${ms} m/s` : `+ allure ${ms} m/s ×${e.serie}`, '#34d399');
            e.flashs.push({ x: 120 + Math.random() * (L.Wv - 240), y: L.sol - 145 - Math.random() * 55, vie: 0.24 });
            secouer('sn-bravo');
            if (options.surReponse) options.surReponse({ juste: true, calcul: g.calcul, donne: chiffre, essai: g.essais });
            if (!e.portiques.some((p) => p.statut === 'attend')) poserPortique();
            if (format === 'epreuves10' && e.justes >= 10) { finir(); return; }
        } else {
            e.erreurs++;
            Object.assign(e, apresErreur(e));
            son.faux();
            fx.texte(L.xCoureur + 30, yPieds - 160, `${chiffre} ? Freinage`, '#fb7185');
            secouer('sn-secoue');
            if (options.surReponse) options.surReponse({ juste: false, calcul: g.calcul, donne: chiffre, essai: g.essais });
        }
        afficherCalcul();
    }

    function chiffreDe(ev) {
        if (ev.code && /^Numpad\d$/.test(ev.code)) return Number(ev.code.slice(6));
        if (ev.code && /^Digit\d$/.test(ev.code)) return Number(ev.code.slice(5));
        if (ev.key >= '0' && ev.key <= '9' && ev.key.length === 1) return Number(ev.key);
        return null;
    }

    ecouter(window, 'keydown', (ev) => {
        if (!clavierPourNous(ev) || ev.repeat) return;
        son.eveiller();
        if (ev.code === 'Enter' || ev.code === 'NumpadEnter') {
            if (e.phase === 'accueil' && !el('accueil').hidden) { ev.preventDefault(); lancer(); return; }
            if (e.phase === 'fini' && !el('rejouer').hidden && options.rejouer !== false) { ev.preventDefault(); rejouer(); return; }
        }
        const ch = chiffreDe(ev);
        if (ch !== null && enCourse() && !spectateur) {
            ev.preventDefault();
            allumerTouche(ch);
            taper(ch);
        }
    });
    racine.querySelectorAll('.sn-touche').forEach((b) => {
        b.addEventListener('pointerdown', (ev) => {
            ev.preventDefault();
            son.eveiller();
            const ch = Number(b.dataset.chiffre);
            allumerTouche(ch);
            taper(ch);
        });
    });
    el('lancer').addEventListener('click', () => { son.eveiller(); lancer(); });
    el('rejouer').addEventListener('click', () => { son.eveiller(); rejouer(); });
    el('son').addEventListener('click', () => {
        son.eveiller();
        son.coupe = !son.coupe;
        el('son').textContent = son.coupe ? 'Son coupé' : 'Son';
        el('son').setAttribute('aria-pressed', String(son.coupe));
        ecrire('sprint-numerique-son', son.coupe ? 'non' : 'oui');
    });
    if (lire('sprint-numerique-son') === 'non') { son.coupe = true; el('son').textContent = 'Son coupé'; }

    // ── LE DÉPART ────────────────────────────────────────────────────────────

    function remettreAZero() {
        Object.assign(e, {
            temps: 0, metres: 0, vitesse: ALLURE.DEPART, palier: 0, serie: 1, serieMax: 1, pointe: ALLURE.DEPART,
            justes: 0, erreurs: 0, accrochages: 0, tempsArrivee: null, arrive: false,
            portiques: [], numero: 0, foulee: 0, demiPas: 0, saute: false, tSaut: 0, decalY: 0, camY: 0,
            ecrase: 0, trebuche: 0, secousse: 0, ovation: 0, fantomes: [], flashs: [], rubanCasse: 0, freinage: 0
        });
        e.tirage = creerTirage(e.graine, themes);
        fx.vider();
        e.ruban = Array.from({ length: 6 }, (_, i) => ({ x: L.xCoureur - i * 8, y: L.sol - 96, ox: L.xCoureur - i * 8, oy: L.sol - 96 }));
        try { e.fantomeVitesse = Number((JSON.parse(lire(cleRecord) || 'null') || {}).vitesseMoyenne) || 0; } catch (err) { e.fantomeVitesse = 0; }
        e.fantomeM = 0;
        if (!spectateur) poserPortique(true);
    }

    /** Lance le compte à rebours vers `departA`, pour tout le monde au même instant. */
    function nouveauDepart(departA, graine) {
        if (graine) e.graine = graine;
        e.departA = Number(departA) || Date.now() + 3000;
        e.phase = 'attente';
        el('accueil').hidden = true;
        el('fin').hidden = true;
        remettreAZero();
        afficherCalcul();
        afficherPuces();
    }

    function lancer() { nouveauDepart(Date.now() + 3000); }
    function rejouer() {
        e.courses = (e.courses || 1) + 1;
        nouveauDepart(Date.now() + 3000, `${options.graine || e.graine}-${e.courses}`);
    }

    function compteARebours() {
        const reste = (e.departA - Date.now()) / 1000;
        const c = el('compte');
        if (reste > 3) {
            c.hidden = false;
            el('compteChiffre').textContent = '';
            el('compteMot').textContent = reste > 10 ? 'En attente du départ' : `Départ dans ${Math.ceil(reste)} s`;
            return;
        }
        if (reste > 0) {
            if (e.phase !== 'compte') e.phase = 'compte';
            const n = Math.ceil(reste);
            if (el('compteChiffre').textContent !== String(n)) { el('compteChiffre').textContent = String(n); son.bip(false); }
            el('compteMot').textContent = 'À vos marques';
            c.hidden = false;
            return;
        }
        e.phase = 'course';
        son.bip(true);
        el('compteChiffre').textContent = 'PARTEZ';
        el('compteMot').textContent = '';
        setTimeout(() => { if (!arrete && e.phase !== 'attente' && e.phase !== 'compte') c.hidden = true; }, 700);
        afficherCalcul();
    }

    // ── LA FIN ───────────────────────────────────────────────────────────────

    function bilan() {
        return {
            format, distanceArrivee, metres: e.metres, temps: e.temps,
            tempsArrivee: e.tempsArrivee, justes: e.justes, erreurs: e.erreurs, accrochages: e.accrochages,
            justesse: justesse(e), pointe: e.pointe, serieMax: e.serieMax, graine: e.graine, themes
        };
    }

    function finir() {
        if (e.phase === 'fini') return;
        if (format === 'epreuves10' && e.tempsArrivee === null) e.tempsArrivee = e.temps;
        e.phase = 'fini';
        e.vitesse = 0;
        const b = bilan();
        // LE RECORD PERSONNEL : la plus grande distance en chrono, le meilleur
        // temps sinon. Il nourrit le fantôme « RECORD » de la course suivante.
        let record = false;
        try {
            const avant = JSON.parse(lire(cleRecord) || 'null');
            const mieux = format === 'chrono60' ? !avant || e.metres > avant.metres
                : !avant || (e.tempsArrivee !== null && e.tempsArrivee < avant.temps);
            if (mieux && (format === 'chrono60' || e.tempsArrivee !== null)) {
                ecrire(cleRecord, JSON.stringify({ metres: e.metres, temps: e.tempsArrivee, vitesseMoyenne: e.metres / Math.max(1, e.temps) }));
                record = !!avant;
            }
        } catch (err) { /* un record illisible ne gâche pas l'arrivée */ }
        const retour = options.surFin ? options.surFin(b) : null;
        afficherFin(b, retour || {}, record);
        progresser(true);
    }

    function afficherFin(b, retour, record) {
        const titres = {
            chrono60: ['Fin des 60 secondes', `${Math.round(b.metres)} mètres parcourus !`],
            epreuves10: ['10 épreuves franchies', `Chrono : ${virgule(b.tempsArrivee || b.temps, 2)} s`]
        };
        const [badge, titre] = titres[format] || ['Arrivée', `${Math.round(distanceArrivee)} m en ${virgule(b.tempsArrivee || b.temps, 2)} s`];
        el('finBadge').textContent = badge;
        el('finTitre').textContent = titre;
        const principal = format === 'chrono60' ? ['Distance', `${Math.round(b.metres)} m`] : ['Temps', `${virgule(b.tempsArrivee || b.temps, 2)} s`];
        el('resultats').innerHTML = [
            `<div class="sn-res sn-grand"><span>${principal[0]}</span><b>${principal[1]}</b></div>`,
            `<div class="sn-res"><span>Calculs justes</span><b>${b.justes}</b></div>`,
            `<div class="sn-res"><span>Justesse</span><b>${b.justesse} %</b></div>`,
            `<div class="sn-res"><span>Vitesse de pointe</span><b>${virgule(b.pointe)} m/s</b></div>`,
            `<div class="sn-res"><span>Meilleure série</span><b>×${b.serieMax}</b></div>`
        ].join('');
        const v = el('verdict');
        if (retour.message) {
            v.hidden = false;
            v.textContent = retour.message;
            v.className = `sn-verdict ${retour.reussi ? 'sn-reussi' : 'sn-pas-encore'}`;
        } else v.hidden = true;
        el('record').hidden = !record;
        el('rejouer').hidden = options.rejouer === false && !retour.rejouer;
        dessinerPodium();
        el('fin').hidden = false;
        el('compte').hidden = true;
    }

    // ── LES AUTRES COUREURS ──────────────────────────────────────────────────

    const suivi = new Map(); // id → { m, v, phase } : l'allure se lit sur deux images
    let autresDeLImage = [];
    function lireLesAutres(dt) {
        if (!lesAutres) { autresDeLImage = []; return; }
        let liste = [];
        try { liste = lesAutres() || []; } catch (err) { liste = []; }
        autresDeLImage = liste.filter((a) => a && a.id !== undefined && Number.isFinite(Number(a.metres))).map((a) => {
            const m = Number(a.metres);
            const s = suivi.get(a.id) || { m, v: 0, phase: Math.random() * 6 };
            const vInst = dt > 0 ? Math.max(0, (m - s.m) / dt) : s.v;
            s.v += (vInst - s.v) * Math.min(1, dt * 4);
            s.phase += dt * (6.2 + partDeVitesse(s.v) * 10.5) * (s.v > 0.3 ? 1 : 0.15);
            s.m = m;
            suivi.set(a.id, s);
            return { ...a, metres: m, couloir: (a.couloir | 0) % 8, vitesse: s.v, phase: s.phase };
        });
    }

    /** Tous les coureurs, moi compris, classés. */
    function classement() {
        const tous = autresDeLImage.map((a) => ({ id: a.id, prenom: a.prenom, metres: a.metres, arrive: !!a.arrive, tempsArrivee: a.tempsArrivee }));
        if (!spectateur) tous.push({ id: '__moi', prenom: monPrenom, metres: e.metres, arrive: e.arrive || (format === 'epreuves10' && e.phase === 'fini'), tempsArrivee: e.tempsArrivee, moi: true });
        return classer(tous);
    }

    // ── LA BARRE DE CLASSEMENT, ET LE TABLEAU DU PROFESSEUR ──────────────────

    const pastilles = new Map();
    function afficherClassement() {
        const avecAutres = autresDeLImage.length > 0;
        el('classement').hidden = !avecAutres;
        el('tableau').hidden = !spectateur || !avecAutres;
        if (!avecAutres) return;
        const cl = classement();
        const tete = cl.reduce((m, c) => Math.max(m, c.metres), 0);
        const bout = parDistance() ? distanceArrivee : Math.max(100, Math.ceil((tete * 1.15) / 50) * 50);
        el('clArrivee').textContent = parDistance() ? `Arrivée ${bout} m` : `${bout} m`;
        el('clDamier').hidden = !parDistance();
        const moi = cl.find((c) => c.moi);
        el('clRang').textContent = moi ? `${moi.rang}${moi.rang === 1 ? 'er' : 'e'} sur ${cl.length}` : `${cl.length} coureurs`;
        const piste = el('clPiste');
        const vus = new Set();
        for (const c of cl) {
            vus.add(c.id);
            let p = pastilles.get(c.id);
            if (!p) {
                p = document.createElement('i');
                p.className = `sn-pastille${c.moi ? ' sn-moi' : ''}`;
                p.textContent = c.moi ? 'Moi' : String(c.prenom || '?').slice(0, 1).toUpperCase();
                if (c.moi) p.style.fontSize = '8px';
                else p.style.background = MAILLOTS[hacher(c.id) % MAILLOTS.length];
                p.title = c.prenom || '';
                piste.appendChild(p);
                pastilles.set(c.id, p);
            }
            p.style.left = `${borne(c.metres / bout, 0, 1) * 100}%`;
        }
        for (const [id, p] of pastilles) if (!vus.has(id)) { p.remove(); pastilles.delete(id); }
        if (spectateur) {
            el('liste').innerHTML = cl.slice(0, 10).map((c) => `<li class="${c.arrive ? 'sn-fini' : ''}"><span>${c.rang}${c.rang === 1 ? 'er' : 'e'}</span><span>${echapper(c.prenom || '?')}</span><span>${c.arrive && Number.isFinite(c.tempsArrivee) ? `${virgule(c.tempsArrivee, 2)} s` : `${Math.round(c.metres)} m`}</span></li>`).join('');
        }
    }

    function dessinerPodium() {
        const zone = el('podium');
        if (!autresDeLImage.length) { zone.innerHTML = ''; return; }
        const cl = classement();
        const marche = (c, n) => c ? `<div class="sn-marche sn-m${n}${c.moi ? ' sn-moi' : ''}"><span class="sn-nom">${echapper(c.moi ? (monPrenom === 'Toi' ? 'Toi' : `${monPrenom} (toi)`) : c.prenom || '?')}</span><span class="sn-temps">${c.arrive && Number.isFinite(c.tempsArrivee) ? `${virgule(c.tempsArrivee, 2)} s` : `${Math.round(c.metres)} m`}</span><div class="sn-bloc">${n}</div></div>` : '<div class="sn-marche"></div>';
        const moi = cl.find((c) => c.moi);
        zone.innerHTML = `<div class="sn-podium">${marche(cl[1], 2)}${marche(cl[0], 1)}${marche(cl[2], 3)}</div>`
            + (moi ? `<div class="sn-rang">Tu es ${moi.rang}${moi.rang === 1 ? 'er' : 'e'} sur ${cl.length}${moi.arrive ? '' : ' (en course)'}</div>` : '');
    }

    // ── LA CARTE ET LES PUCES ────────────────────────────────────────────────

    let calculMontre = null;
    function afficherCalcul() {
        if (spectateur) { el('carte').hidden = true; return; }
        const carte = el('carte');
        const g = enCourse() ? portiqueVise() : (e.phase === 'attente' || e.phase === 'compte') ? e.portiques[0] : null;
        const cle = g ? `${g.id}:${g.statut}:${e.phase}` : e.phase;
        if (cle === calculMontre) return;
        calculMontre = cle;
        if (!g || (e.phase !== 'course' && e.phase !== 'compte' && e.phase !== 'attente')) {
            carte.className = 'sn-carte sn-repos';
            // PLUS DE PORTIQUE AVANT LA LIGNE : on ne pose rien à moins de
            // six mètres de l'arrivée, et la carte le dit au lieu d'attendre.
            const finale = parDistance() && e.phase === 'course' && !e.portiques.some((p) => p.statut === 'attend');
            // « LIGNE DROITE FINALE » SEULEMENT DANS LES TRENTE DERNIERS MÈTRES. Mesuré
            // en classe (tools/sprintEnClasse.mjs) : un élève rapide avait résolu
            // tous les portiques d'un 100 m à 38 m, et lisait « ligne droite
            // finale » à mi-course.
            const presDeLaLigne = finale && e.metres >= distanceArrivee - 30;
            el('badge').textContent = e.phase === 'fini' || e.phase === 'arrive' ? 'Course terminée'
                : presDeLaLigne ? 'Ligne droite finale' : finale ? 'Plus de calcul avant l\'arrivée' : 'Prochaine épreuve…';
            el('calcul').textContent = e.phase === 'accueil' ? 'Prêt ?' : finale ? 'Fonce !' : '…';
            return;
        }
        const c = g.calcul;
        // LE CALCUL AVANT LE DÉPART EST MASQUÉ : sur trente tablettes qui
        // tirent la même suite, le lire pendant le 3-2-1 serait de l'avance.
        const cache = e.phase !== 'course';
        carte.className = `sn-carte${g.type === 'saut' ? ' sn-saut' : ''}${cache ? ' sn-repos' : ''}`;
        el('badge').textContent = cache ? 'Le premier calcul arrive au départ'
            : g.type === 'saut' ? `Saut en hauteur · ${g.barre}` : `Portique ${g.id} · ${c.indice}`;
        if (cache) { el('calcul').textContent = '? ? ?'; return; }
        el('calcul').innerHTML = c.termes.map((t, i) => (i === c.trou ? '<span class="sn-trou">?</span>' : String(t)))
            .reduce((acc, t, i) => acc + (i === 1 ? ` ${c.op} ` : i === 2 ? ' = ' : '') + t, '');
        el('calcul').setAttribute('aria-label', `${c.texte.replace('?', 'combien')}`);
    }

    let pucesAvant = '';
    function afficherPuces() {
        let tempsTxt;
        if (spectateur) {
            el('lTemps').textContent = 'Course';
            tempsTxt = `${virgule(Math.max(0, e.temps))} s`;
        } else if (format === 'chrono60') {
            el('lTemps').textContent = 'Temps';
            tempsTxt = `${virgule(Math.max(0, 60 - e.temps))} s`;
        } else {
            el('lTemps').textContent = 'Temps';
            tempsTxt = `${virgule(e.tempsArrivee !== null ? e.tempsArrivee : Math.max(0, e.temps))} s`;
        }
        // AU TÉLÉPHONE, « 48/100 m » et « 15,3 m/s » débordaient de leur
        // puce (mesuré à 390 px) : le « /100 » et le « m/s » sont dans un
        // <small> que la feuille cache sous 560 px.
        const dist = parDistance() ? `${Math.floor(e.metres)}<small>/${distanceArrivee}</small> m` : `${Math.floor(e.metres)} m`;
        const nom = nomDeLAllure(e.palier);
        const couleur = { ralentie: '#fb7185', turbo: '#34d399', rapide: '#facc15', normale: '#38bdf8' }[nom];
        // AU TABLEAU, la troisième puce compte les ARRIVÉS, pas mes calculs
        // (je n'en ai pas) : elle affichait « 0 » toute la course.
        const resolus = spectateur ? `${autresDeLImage.filter((a) => a.arrive).length}/${autresDeLImage.length}`
            : format === 'epreuves10' ? `${e.justes}/10` : String(e.justes);
        const cle = [tempsTxt, dist, nom, virgule(e.vitesse), resolus, e.serie].join('|');
        if (cle === pucesAvant) return;
        pucesAvant = cle;
        el('temps').textContent = tempsTxt;
        if (spectateur) el('dist').textContent = `${autresDeLImage.length}`;
        else el('dist').innerHTML = dist;
        el('lAllure').textContent = ` · ${nom}`;
        el('vitesse').innerHTML = `${virgule(e.vitesse)}<small> m/s</small>`;
        el('vitesse').style.color = couleur;
        el('jauge').style.background = couleur;
        el('jauge').style.width = `${Math.round(10 + partDeVitesse(e.vitesse) * 90)}%`;
        el('resolus').textContent = resolus;
        el('serie').textContent = `×${e.serie}`;
    }

    // ── LA COURSE, IMAGE APRÈS IMAGE ─────────────────────────────────────────

    let dernierProgres = 0;
    function progresser(force = false) {
        const maintenant = Date.now();
        if (!force && maintenant - dernierProgres < 100) return;
        dernierProgres = maintenant;
        if (options.surProgres && !spectateur && e.phase !== 'accueil') {
            try {
                options.surProgres({
                    metres: e.metres, vitesse: e.vitesse, resolus: e.justes, temps: e.temps,
                    arrive: e.arrive, tempsArrivee: e.tempsArrivee
                });
            } catch (err) { /* le réseau a ses soucis ; la course continue */ }
        }
        afficherClassement();
        // LE PODIUM VIT : les autres arrivent encore pendant qu'on le lit.
        if (!el('fin').hidden) dessinerPodium();
    }

    function avancer(dt) {
        for (const n of nuages) {
            n.x -= (n.v + (enCourse() ? e.vitesse * PX_PAR_METRE * 0.025 : 0)) * dt;
            if (n.x < -240) n.x = L.Wv + 240;
        }
        for (let i = e.flashs.length - 1; i >= 0; i--) { e.flashs[i].vie -= dt; if (e.flashs[i].vie <= 0) e.flashs.splice(i, 1); }
        if (e.ovation > 0) e.ovation = Math.max(0, e.ovation - dt);
        if (e.rubanCasse > 0) e.rubanCasse += dt;
        lireLesAutres(dt);

        if (e.phase === 'attente' || e.phase === 'compte') {
            compteARebours();
            e.foulee += dt * 2.2;
            if (spectateur) e.temps = 0;
        }
        if (spectateur) {
            if (e.phase === 'course') e.temps = (Date.now() - e.departA) / 1000;
            cameraSpectateur(dt);
            fx.avancer(dt, 0);
            afficherPuces();
            progresser();
            return;
        }

        if (e.phase === 'course' || e.phase === 'arrive') avancerCourse(dt);
        else { e.foulee += dt * 2.2; majRuban(dt, 0); fx.avancer(dt, 0); }

        ancreX = L.xCoureur; camM = e.metres; ppm = PX_PAR_METRE;
        afficherPuces();
        progresser();
    }

    function avancerCourse(dt) {
        const enArrivee = e.phase === 'arrive';
        if (!enArrivee) {
            e.temps = (Date.now() - e.departA) / 1000;
            if (format === 'chrono60' && e.temps >= 60) { e.temps = 60; finir(); return; }
            e.vitesse = rapprocher(e.vitesse, vitesseCible(e.palier), dt);
        } else {
            // APRÈS LA LIGNE, ON RALENTIT JUSQU'À S'ARRÊTER, puis le podium.
            e.freinage += dt;
            e.vitesse = Math.max(0, e.vitesse - Math.max(4, e.vitesse * 1.4) * dt);
            if (e.freinage > 1.6) { finir(); return; }
        }
        e.pointe = Math.max(e.pointe, e.vitesse);
        const avant = e.metres;
        e.metres += e.vitesse * dt;
        const dx = (e.metres - avant) * PX_PAR_METRE;

        // LA LIGNE D'ARRIVÉE : l'instant exact du passage, au prorata de l'image.
        if (!enArrivee && parDistance() && e.metres >= distanceArrivee) {
            const part = (distanceArrivee - avant) / Math.max(1e-6, e.metres - avant);
            e.tempsArrivee = Math.max(0, e.temps - dt + dt * part);
            e.arrive = true;
            e.phase = 'arrive';
            e.rubanCasse = 0.001;
            e.portiques = [];
            fx.confettis(L.xCoureur + 20, piedsDu(monCouloir) - 120);
            son.juste(12, true);
            progresser(true);
            afficherCalcul();
        }
        if (e.fantomeVitesse && !lesAutres) e.fantomeM += e.fantomeVitesse * dt;

        const r = partDeVitesse(e.vitesse);
        e.foulee += (6.2 + r * 10.5) * dt;
        if (!e.saute && e.vitesse > 0.5) {
            const demi = Math.floor(e.foulee / Math.PI);
            if (demi !== e.demiPas) {
                e.demiPas = demi;
                son.pas(r);
                fx.poussiere(L.xCoureur, piedsDu(monCouloir), r);
            }
        }
        if (e.saute) {
            e.tSaut += dt;
            const t = Math.min(1, e.tSaut / e.dureeSaut);
            e.decalY = -Math.sin(t * Math.PI) * e.hautSaut;
            if (t >= 1) {
                e.saute = false; e.decalY = 0; e.ecrase = 0.16;
                son.matelas();
                fx.gerbe(L.xCoureur + 12, piedsDu(monCouloir) - 6, '#38bdf8', 12);
            }
        } else e.decalY = 0;
        e.camY += (-e.decalY * 0.28 - e.camY) * Math.min(1, dt * 8);
        e.ecrase = Math.max(0, e.ecrase - dt);
        e.trebuche = Math.max(0, e.trebuche - dt);
        e.secousse = Math.max(0, e.secousse - 28 * dt);

        if (e.palier >= 3 && Math.random() < 0.45 && !enArrivee) {
            e.fantomes.push({ x: L.xCoureur, y: piedsDu(monCouloir) + e.decalY, phase: e.foulee, a: e.palier >= 6 ? 0.26 : 0.14, c: e.palier >= 6 ? '#34d399' : '#facc15' });
        }
        for (let i = e.fantomes.length - 1; i >= 0; i--) {
            const f = e.fantomes[i]; f.x -= dx * 0.85; f.a -= dt * 1.15;
            if (f.a <= 0) e.fantomes.splice(i, 1);
        }

        // LES PORTIQUES : saut déclenché, accrochage, nettoyage.
        const devant = (g) => (g.m - e.metres) * PX_PAR_METRE;
        for (let i = e.portiques.length - 1; i >= 0; i--) {
            const g = e.portiques[i];
            if (g.ecrase > 0) g.ecrase = Math.max(0, g.ecrase - dt * 2.5);
            const d = devant(g);
            if (g.type === 'saut' && g.statut === 'ouvert' && !g.franchi && !e.saute
                && d <= Math.max(95, e.vitesse * PX_PAR_METRE * 0.24) && d > -10) {
                g.franchi = true;
                e.saute = true; e.tSaut = 0;
                e.dureeSaut = borne(230 / Math.max(260, e.vitesse * PX_PAR_METRE), 0.46, 0.76);
                e.hautSaut = 132;
                son.saut();
                fx.gerbe(L.xCoureur + 16, piedsDu(monCouloir) - 4, '#facc15', 10);
            }
            if (g.type === 'saut' && g.franchi && Math.abs(d + 65) < 35 && !e.saute) g.ecrase = 1;
            if (g.statut === 'attend' && d <= 18) {
                // ACCROCHAGE : le portique était encore fermé.
                g.statut = 'rate';
                e.accrochages++;
                Object.assign(e, apresAccrochage(e));
                e.trebuche = 0.45; e.secousse = 9;
                son.choc();
                fx.gerbe(L.xCoureur + 15, piedsDu(monCouloir) - 70, '#fb7185', 16);
                fx.texte(L.xCoureur + 20, piedsDu(monCouloir) - 150, 'Accrochage ! Ralentissement', '#fb7185');
                if (options.surReponse) options.surReponse({ juste: false, accrochage: true, calcul: g.calcul, donne: null, essai: g.essais + 1 });
            }
            if (d < -260) e.portiques.splice(i, 1);
        }
        if (!enArrivee && !e.portiques.some((g) => g.statut === 'attend')) poserPortique();
        afficherCalcul();
        majRuban(dt, dx);
        fx.avancer(dt, dx);
    }

    /** Le ruban du bandeau, en chaîne de Verlet (sa page). */
    function majRuban(dt, dx) {
        if (!e.ruban.length) return;
        const pieds = piedsDu(monCouloir);
        const hx = L.xCoureur - 4 * ATHLETE;
        const hy = pieds - 96 * ATHLETE + e.decalY + Math.sin(e.foulee * 2) * 2.5;
        e.ruban[0].x = hx; e.ruban[0].y = hy;
        const vent = -(180 + e.vitesse * PX_PAR_METRE * 0.65);
        for (let i = 1; i < e.ruban.length; i++) {
            const p = e.ruban[i];
            const vx = (p.x - p.ox) * 0.86; const vy = (p.y - p.oy) * 0.86;
            p.ox = p.x; p.oy = p.y;
            p.x += vx + vent * dt * 0.14 - dx * 0.12;
            p.y += vy + Math.sin(e.temps * 14 + i * 1.3) * 1.3;
        }
        for (let k = 0; k < 3; k++) {
            e.ruban[0].x = hx; e.ruban[0].y = hy;
            for (let i = 1; i < e.ruban.length; i++) {
                const a = e.ruban[i - 1]; const b = e.ruban[i];
                const ddx = b.x - a.x; const ddy = b.y - a.y;
                const d = Math.hypot(ddx, ddy) || 0.001;
                const diff = (d - 7.5 * ATHLETE) / d;
                b.x -= ddx * diff; b.y -= ddy * diff;
            }
        }
    }

    /**
     * LA CAMÉRA DU TABLEAU suit la tête de course, posée aux trois quarts de
     * l'écran ; et l'échelle se resserre quand le peloton s'étire, pour que
     * tout le monde reste à l'image le plus longtemps possible.
     */
    function cameraSpectateur(dt) {
        const enPiste = autresDeLImage.filter((a) => !a.arrive);
        const tous = autresDeLImage.length ? autresDeLImage : [{ metres: 0 }];
        let tete = Math.max(...tous.map((a) => a.metres));
        if (parDistance()) tete = Math.min(tete, distanceArrivee + 4);
        const queue = Math.min(...(enPiste.length ? enPiste : tous).map((a) => a.metres));
        const etendue = Math.max(12, tete - queue + 6);
        const voulu = borne((L.Wv * 0.62) / etendue, 7, PX_PAR_METRE);
        ppm += (voulu - ppm) * Math.min(1, dt * 1.5);
        camM += (tete - camM) * Math.min(1, dt * 3);
        ancreX = L.Wv * 0.74;
    }

    // ── LE DESSIN ────────────────────────────────────────────────────────────

    function dessiner() {
        const z = L.z;
        ctx.setTransform(L.dpr * z, 0, 0, L.dpr * z, 0, 0);
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, L.Wv, L.Hv);
        ctx.save();
        const sx = e.secousse > 0 ? (Math.random() - 0.5) * e.secousse : 0;
        const sy = e.secousse > 0 ? (Math.random() - 0.5) * e.secousse : 0;
        ctx.translate(sx, sy + e.camY);
        const w = L.Wv; const sol = L.sol;
        const defile = camM * PX_PAR_METRE;
        ciel(w, sol);
        montagnes(w, sol, defile);
        collines(w, sol, defile);
        stade(w, sol, defile);
        pelouse(w, sol, defile);
        piste(w, L.Hv - e.camY, sol, defile);
        arrivee(sol);

        // LES COUREURS, du couloir le plus loin au plus proche : chacun cache
        // un peu celui de derrière, comme à la télévision.
        const parCouloir = Array.from({ length: L.nCouloirs }, () => []);
        for (const a of autresDeLImage) parCouloir[a.couloir % L.nCouloirs].push(a);
        const fleches = [];
        for (let c = 0; c < L.nCouloirs; c++) {
            if (!spectateur && c === monCouloir) {
                if (e.fantomeVitesse && !lesAutres && e.phase !== 'accueil') fantomeRecord();
                const vise = portiqueVise();
                for (const g of e.portiques) {
                    if (g.type === 'saut') sautEnHauteur(g, piedsDu(c), vise && vise.id === g.id);
                    else portiqueLaser(g, piedsDu(c), vise && vise.id === g.id);
                }
            }
            for (const a of parCouloir[c]) {
                const x = xDe(a.metres);
                if (x < -40 || x > w + 40) { fleches.push({ a, x }); continue; }
                autreCoureur(a, x, piedsDu(c), c);
            }
            if (!spectateur && c === monCouloir) {
                for (const f of e.fantomes) { ctx.save(); ctx.globalAlpha = Math.max(0, f.a); athlete(f.x, f.y, f.phase, { fantome: f.c, echelle: ATHLETE }); ctx.restore(); }
                athlete(L.xCoureur, piedsDu(c) + e.decalY, e.foulee, { moi: true, echelle: ATHLETE });
                if (lesAutres) etiquette(L.xCoureur, piedsDu(c) + e.decalY - 150 * ATHLETE / 1.35, monPrenom, '#facc15', true);
            }
        }
        fx.dessiner(ctx);
        for (const f of fleches) flecheHorsChamp(f.a, f.x);
        poteauxDevant(w, L.Hv - e.camY, defile);
        ctx.restore();
    }

    function ciel(w, sol) {
        const turbo = e.palier >= 6;
        const g = ctx.createLinearGradient(0, -60, 0, sol);
        g.addColorStop(0, turbo ? '#0c1438' : '#131c42');
        g.addColorStop(0.35, turbo ? '#2b2d6e' : '#2d356b');
        g.addColorStop(0.68, '#b4536b');
        g.addColorStop(0.88, '#f59e0b');
        g.addColorStop(1, '#fde68a');
        ctx.fillStyle = g;
        ctx.fillRect(0, -80, w, sol + 90);
        const t = performance.now() / 1000;
        for (const s of etoiles) {
            ctx.fillStyle = `rgba(255, 255, 255, ${(0.25 + 0.35 * Math.sin(t * 2 + s.p)).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(s.rx * w, s.ry * sol, s.r, 0, Math.PI * 2); ctx.fill();
        }
        const soleilX = w * 0.76; const soleilY = sol * 0.42;
        ctx.save();
        ctx.translate(soleilX, soleilY);
        ctx.rotate(t * 0.03);
        for (let i = 0; i < 12; i++) {
            ctx.rotate((Math.PI * 2) / 12);
            const r = ctx.createLinearGradient(0, 0, 0, -w * 0.55);
            r.addColorStop(0, 'rgba(254, 240, 138, 0.14)'); r.addColorStop(1, 'rgba(254, 240, 138, 0)');
            ctx.fillStyle = r;
            ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); ctx.lineTo(75, -w * 0.55); ctx.lineTo(-75, -w * 0.55); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        const halo = ctx.createRadialGradient(soleilX, soleilY, 12, soleilX, soleilY, 220);
        halo.addColorStop(0, 'rgba(255, 251, 235, 0.95)'); halo.addColorStop(0.22, 'rgba(253, 224, 71, 0.55)');
        halo.addColorStop(0.55, 'rgba(251, 146, 60, 0.18)'); halo.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(soleilX, soleilY, 220, 0, Math.PI * 2); ctx.fill();
        for (const n of nuages) {
            ctx.save(); ctx.translate(n.x, n.y); ctx.scale(n.s, n.s);
            ctx.fillStyle = 'rgba(254, 243, 199, 0.42)';
            ctx.beginPath();
            ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.arc(26, -8, 34, 0, Math.PI * 2); ctx.arc(58, -2, 26, 0, Math.PI * 2);
            ctx.arc(82, 6, 20, 0, Math.PI * 2); ctx.arc(-24, 6, 20, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
            ctx.beginPath(); ctx.arc(24, -12, 28, Math.PI, Math.PI * 2); ctx.fill();
            ctx.restore();
        }
    }

    function montagnes(w, sol, defile) {
        const base = sol - 122;
        const loin = (defile * 0.022) % 960;
        const pics = [[0, -48], [130, -138], [260, -64], [410, -162], [560, -72], [710, -148], [840, -58], [960, -48]];
        ctx.fillStyle = '#473672';
        ctx.beginPath(); ctx.moveTo(0, sol);
        for (let x = -960; x <= w + 960; x += 960) for (const [ox, oy] of pics) ctx.lineTo(x - loin + ox, base + oy);
        ctx.lineTo(w, sol); ctx.closePath(); ctx.fill();
        const pres = (defile * 0.045) % 900;
        const sommets = [
            { x: 0, y: -32 }, { x: 115, y: -134 }, { x: 225, y: -38 }, { x: 355, y: -152 },
            { x: 475, y: -44 }, { x: 605, y: -128 }, { x: 735, y: -36 }, { x: 900, y: -32 }
        ];
        for (let x = -900; x <= w + 900; x += 900) {
            const ox = x - pres;
            ctx.fillStyle = '#2d2554';
            ctx.beginPath(); ctx.moveTo(ox, sol);
            for (const p of sommets) ctx.lineTo(ox + p.x, base + p.y);
            ctx.lineTo(ox + 900, sol); ctx.closePath(); ctx.fill();
            for (let i = 1; i < sommets.length - 1; i += 2) {
                const p = sommets[i]; const v = sommets[i + 1];
                ctx.fillStyle = 'rgba(139, 92, 148, 0.55)';
                ctx.beginPath(); ctx.moveTo(ox + p.x, base + p.y); ctx.lineTo(ox + v.x, base + v.y);
                ctx.lineTo(ox + p.x + 28, base + v.y + 8); ctx.lineTo(ox + p.x - 6, base + p.y + 42); ctx.closePath(); ctx.fill();
                const px = ox + p.x; const py = base + p.y;
                ctx.fillStyle = 'rgba(255, 247, 237, 0.88)';
                ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 34, py + 42); ctx.lineTo(px + 18, py + 35); ctx.lineTo(px + 8, py + 47);
                ctx.lineTo(px - 5, py + 36); ctx.lineTo(px - 17, py + 44); ctx.lineTo(px - 28, py + 34); ctx.closePath(); ctx.fill();
                ctx.fillStyle = 'rgba(147, 197, 253, 0.45)';
                ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 5, py + 36); ctx.lineTo(px - 17, py + 44); ctx.lineTo(px - 28, py + 34); ctx.closePath(); ctx.fill();
            }
        }
        const t = performance.now() / 1000;
        const mod = (a, n) => ((a % n) + n) % n;
        montgolfiere(mod(w * 0.34 - (t * 7 + defile * 0.008), w + 260) - 130, base - 118 + Math.sin(t * 1.1 + 1.4) * 4, 0.52, ['#38bdf8', '#f8fafc', '#0284c7']);
        montgolfiere(mod(w * 0.84 - (t * 14 + defile * 0.018), w + 320) - 160, base - 138 + Math.sin(t * 1.35) * 6, 1, ['#ef4444', '#facc15', '#3b82f6']);
    }

    function montgolfiere(x, y, s, pal) {
        const t = performance.now() / 1000;
        ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.6 + s) * 0.045);
        const f = 0.85 + Math.sin(t * 22) * 0.2;
        ctx.fillStyle = 'rgba(253, 224, 71, 0.9)';
        ctx.beginPath(); ctx.ellipse(0, 26, 3.2 * f, 5.5 * f, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.8)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(-9, 21); ctx.lineTo(-6, 32); ctx.moveTo(9, 21); ctx.lineTo(6, 32); ctx.stroke();
        ctx.fillStyle = '#92400e'; ctx.beginPath(); ctx.roundRect(-8, 32, 16, 11, 2.5); ctx.fill();
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1; ctx.stroke();
        const enveloppe = () => {
            ctx.beginPath(); ctx.moveTo(0, -36); ctx.bezierCurveTo(25, -36, 31, -8, 12, 18); ctx.lineTo(9, 22);
            ctx.lineTo(-9, 22); ctx.lineTo(-12, 18); ctx.bezierCurveTo(-31, -8, -25, -36, 0, -36); ctx.closePath();
        };
        ctx.save(); enveloppe(); ctx.clip();
        ctx.fillStyle = pal[0]; ctx.fillRect(-34, -38, 68, 62);
        ctx.fillStyle = pal[1]; ctx.beginPath(); ctx.ellipse(0, -7, 15, 31, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pal[2]; ctx.beginPath(); ctx.ellipse(0, -7, 6.5, 31, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.28)'; ctx.fillRect(-32, -11, 64, 5);
        ctx.restore();
        enveloppe(); ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.fillStyle = '#1e293b'; ctx.fillRect(-9, 20, 18, 3);
        ctx.restore();
    }

    function collines(w, sol, defile) {
        const base = sol - 96;
        const d = (defile * 0.1) % 600;
        ctx.fillStyle = '#253256';
        ctx.beginPath(); ctx.moveTo(0, sol);
        for (let x = -600; x <= w + 600; x += 300) { const px = x - d; ctx.quadraticCurveTo(px + 150, base - 58, px + 300, base - 12); }
        ctx.lineTo(w, sol); ctx.closePath(); ctx.fill();
    }

    function stade(w, sol, defile) {
        const basG = sol - 46; const hautG = basG - 84;
        const t = performance.now() / 1000;
        const g = ctx.createLinearGradient(0, hautG, 0, basG);
        g.addColorStop(0, '#1e293b'); g.addColorStop(0.55, '#131c31'); g.addColorStop(1, '#090f1d');
        ctx.fillStyle = g; ctx.fillRect(0, hautG, w, basG - hautG);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)'; ctx.fillRect(0, hautG + 24, w, 2); ctx.fillRect(0, hautG + 44, w, 2);
        ctx.fillStyle = '#334155'; ctx.fillRect(0, hautG - 11, w, 11);
        ctx.fillStyle = e.palier >= 6 ? '#34d399' : '#facc15'; ctx.fillRect(0, hautG - 2.5, w, 2.5);
        const ecart = 480; const dp = (defile * 0.24) % ecart;
        for (let x = -ecart; x <= w + ecart; x += ecart) {
            const px = x - dp + 120;
            ctx.strokeStyle = '#475569'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(px, hautG); ctx.lineTo(px - 10, hautG - 68); ctx.stroke();
            ctx.fillStyle = '#f8fafc'; ctx.fillRect(px - 26, hautG - 78, 32, 11);
            const f = ctx.createLinearGradient(px - 10, hautG - 68, px - 60, sol);
            f.addColorStop(0, 'rgba(254, 249, 195, 0.16)'); f.addColorStop(1, 'rgba(254, 249, 195, 0)');
            ctx.fillStyle = f;
            ctx.beginPath(); ctx.moveTo(px - 24, hautG - 68); ctx.lineTo(px + 4, hautG - 68); ctx.lineTo(px + 65, sol); ctx.lineTo(px - 125, sol); ctx.closePath(); ctx.fill();
        }
        const boucle = Math.max(w + 160, 42 * 32);
        const df = (defile * 0.24) % boucle;
        const liesse = e.ovation > 0 || e.palier >= 5 || (spectateur && e.phase === 'course');
        for (const s of foule) {
            const x = (((s.dx - df) % boucle) + boucle) % boucle - 60;
            if (x < -50 || x > w + 50) continue;
            const ola = Math.max(0, Math.sin(t * 4.2 - x * 0.012));
            const saut = liesse ? Math.abs(Math.sin(t * 13 + s.phase)) * 7.5 + ola * 4 : ola * 4.5 + Math.abs(Math.sin(t * 2.8 + s.phase)) * 1.2;
            ctx.save();
            ctx.translate(x, hautG + 19 + s.rang * 17 - saut);
            const k = 0.88 + s.rang * 0.08; ctx.scale(k, k);
            if (s.rang < 2) ctx.globalAlpha = s.rang === 0 ? 0.78 : 0.9;
            const bras = liesse || ola > 0.65;
            ctx.strokeStyle = s.peau; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
            ctx.beginPath();
            if (bras) { const b = Math.sin(t * 15 + s.phase) * 2.5; ctx.moveTo(-4, 6); ctx.lineTo(-9 + b, -4); ctx.moveTo(4, 6); ctx.lineTo(9 - b, -4); }
            else { ctx.moveTo(-4, 6); ctx.lineTo(-7, 12); ctx.moveTo(4, 6); ctx.lineTo(7, 12); }
            ctx.stroke();
            ctx.fillStyle = s.maillot; ctx.beginPath(); ctx.roundRect(-5.5, 4, 11, 12, 3); ctx.fill();
            ctx.fillStyle = s.bande; ctx.fillRect(-5.5, 8, 11, 3);
            ctx.fillStyle = s.peau; ctx.beginPath(); ctx.arc(0, -1, 4.6, 0, Math.PI * 2); ctx.fill();
            if (s.casquette) {
                ctx.fillStyle = s.maillot; ctx.beginPath(); ctx.arc(0, -2.2, 4.7, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillRect(-1, -3, 7.5, 1.8);
            } else { ctx.fillStyle = s.cheveux; ctx.beginPath(); ctx.arc(0, -2.2, 4.6, Math.PI * 0.9, Math.PI * 2.1); ctx.fill(); }
            if (s.objet === 'drapeau' && (liesse || s.rang === 2)) {
                const fl = Math.sin(t * 12 + s.phase) * 3;
                ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.4;
                ctx.beginPath(); ctx.moveTo(8, 6); ctx.lineTo(10, -14); ctx.stroke();
                ctx.fillStyle = s.maillot;
                ctx.beginPath(); ctx.moveTo(10, -14); ctx.quadraticCurveTo(18, -15 + fl, 24, -11 + fl); ctx.lineTo(24, -4 + fl); ctx.quadraticCurveTo(18, -7 + fl, 10, -6); ctx.closePath(); ctx.fill();
            } else if (s.objet === 'echarpe' && bras) {
                ctx.fillStyle = s.bande; ctx.fillRect(-11, -6, 22, 3.2); ctx.fillStyle = s.maillot; ctx.fillRect(-6, -6, 12, 3.2);
            } else if (s.objet === 'pancarte' && liesse && s.rang === 2) {
                ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.2;
                ctx.beginPath(); ctx.roundRect(-16, -15, 32, 10, 3); ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#facc15'; ctx.font = '800 6.5px ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.fillText(s.slogan, 0, -8);
            }
            ctx.restore();
        }
        ctx.fillStyle = '#475569'; ctx.fillRect(0, basG - 22, w, 3);
        const dl = (defile * 0.24) % 160;
        for (let x = -160; x <= w + 160; x += 160) {
            const px = x - dl;
            ctx.fillStyle = '#090d16'; ctx.fillRect(px + 10, basG - 18, 140, 16);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)'; ctx.lineWidth = 1; ctx.strokeRect(px + 10, basG - 18, 140, 16);
            ctx.fillStyle = e.palier >= 6 ? '#34d399' : '#38bdf8';
            ctx.font = '800 9px ui-monospace, monospace'; ctx.textAlign = 'center';
            ctx.fillText(spectateur ? 'SPRINT NUMÉRIQUE' : e.palier >= 6 ? 'TURBO RECORD' : `SÉRIE ×${e.serie}`, px + 80, basG - 7);
        }
        for (const f of e.flashs) {
            ctx.save(); ctx.translate(f.x, f.y); ctx.globalAlpha = Math.min(1, f.vie / 0.24);
            const r = ctx.createRadialGradient(0, 0, 1, 0, 0, 22);
            r.addColorStop(0, '#ffffff'); r.addColorStop(0.4, 'rgba(254, 249, 195, 0.85)'); r.addColorStop(1, 'rgba(254, 249, 195, 0)');
            ctx.fillStyle = r; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.moveTo(0, -14); ctx.lineTo(0, 14); ctx.stroke();
            ctx.restore();
        }
    }

    function pelouse(w, sol) {
        const haut = sol - 46; const h = 32; const bande = 95;
        const d = (camM * PX_PAR_METRE * 0.72) % (bande * 2);
        for (let x = -bande * 2; x <= w + bande * 2; x += bande) {
            ctx.fillStyle = Math.floor((x + bande * 2) / bande) % 2 === 0 ? '#15803d' : '#16a34a';
            ctx.fillRect(x - d, haut, bande + 1, h);
        }
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, haut + h - 2, w, 4);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, haut + h + 2, w, 4);
        // LES BORNES : tous les 10 m près de soi, tous les 50 quand la vue
        // du tableau resserre l'échelle (sinon elles se chevauchent).
        const pas = ppm < 16 ? 50 : 10;
        const premier = Math.floor((camM - (ancreX + 60) / ppm) / pas) * pas;
        for (let m = Math.max(0, premier); m <= camM + (w - ancreX + 60) / ppm; m += pas) {
            const x = Math.round(xDe(m));
            if (x < -50 || x > w + 50) continue;
            ctx.fillStyle = '#94a3b8'; ctx.fillRect(x - 2, haut + 20, 4, 12);
            ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.roundRect(x - 22, haut + 3, 44, 19, 4); ctx.fill();
            const jalon = parDistance() && m === distanceArrivee;
            ctx.strokeStyle = jalon ? '#34d399' : m % 100 === 0 && m > 0 ? '#34d399' : '#facc15'; ctx.lineWidth = 1.6; ctx.stroke();
            ctx.fillStyle = '#ffffff'; ctx.font = '800 11px ui-monospace, monospace'; ctx.textAlign = 'center';
            ctx.fillText(`${m} m`, x, haut + 16);
        }
    }

    function piste(w, bas, sol) {
        const haut = sol - 2;
        const g = ctx.createLinearGradient(0, haut, 0, haut + 180);
        g.addColorStop(0, '#dc2626'); g.addColorStop(0.32, '#b91c1c'); g.addColorStop(1, '#7f1d1d');
        ctx.fillStyle = g; ctx.fillRect(0, haut, w, bas - haut + 80);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
        for (let c = 0; c <= L.nCouloirs; c++) ctx.fillRect(0, sol + c * L.couloirH, w, 2.5);
        // Graduations tous les 5 m, numéros de couloir au pochoir.
        const premier = Math.floor((camM - (ancreX + 60) / ppm) / 5) * 5;
        for (let m = Math.max(0, premier); m <= camM + (w - ancreX + 60) / ppm; m += 5) {
            const x = Math.round(xDe(m));
            ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
            for (let c = 0; c < L.nCouloirs; c++) ctx.fillRect(x - 1, sol + c * L.couloirH, 2.5, 6);
            if (m % 100 === 0) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'; ctx.fillRect(x - 3, sol, 6, L.nCouloirs * L.couloirH);
                ctx.fillStyle = 'rgba(255, 255, 255, 0.72)'; ctx.font = '900 13px ui-monospace, monospace'; ctx.textAlign = 'left';
                for (let c = 0; c < L.nCouloirs; c++) ctx.fillText(String(c + 1), x + 10, sol + c * L.couloirH + L.couloirH * 0.7);
            }
        }
        // Les starting-blocks, au départ.
        const x0 = Math.round(xDe(0));
        if (x0 > -80 && x0 < w + 80) {
            for (let c = 0; c < L.nCouloirs; c++) {
                const y = piedsDu(c);
                ctx.fillStyle = '#cbd5e1'; ctx.fillRect(x0 - 38, y - 4, 34, 4);
                ctx.fillStyle = '#0f172a';
                ctx.beginPath(); ctx.moveTo(x0 - 32, y - 4); ctx.lineTo(x0 - 24, y - 14); ctx.lineTo(x0 - 19, y - 4); ctx.closePath(); ctx.fill();
                ctx.beginPath(); ctx.moveTo(x0 - 18, y - 4); ctx.lineTo(x0 - 11, y - 12); ctx.lineTo(x0 - 6, y - 4); ctx.closePath(); ctx.fill();
            }
        }
        const d = (camM * PX_PAR_METRE) % 120;
        for (let x = -120; x <= w + 120; x += 120) {
            const px = x - d;
            for (let c = 0; c < L.nCouloirs; c++) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.12)'; ctx.fillRect(px + (c * 37) % 90, sol + c * L.couloirH + L.couloirH * 0.5, 26, 2);
                ctx.fillStyle = 'rgba(15, 23, 42, 0.16)'; ctx.fillRect(px + 12 + (c * 53) % 80, sol + c * L.couloirH + L.couloirH * 0.75, 14, 2);
            }
        }
    }

    /**
     * LA LIGNE D'ARRIVÉE : un damier en travers des couloirs, un portique à
     * bandeau « ARRIVÉE » au-dessus, et un ruban qui casse au passage.
     */
    function arrivee(sol) {
        if (!parDistance()) return;
        const x = Math.round(xDe(distanceArrivee));
        if (x < -220 || x > L.Wv + 220) return;
        const prof = L.nCouloirs * L.couloirH;
        const case_ = 6;
        for (let y = 0; y < prof; y += case_) {
            for (let k = 0; k < 2; k++) {
                ctx.fillStyle = ((y / case_) + k) % 2 === 0 ? '#ffffff' : '#0f172a';
                ctx.fillRect(x - case_ + k * case_, sol + y, case_, Math.min(case_, prof - y));
            }
        }
        // Le portique : deux mâts au bord de la pelouse, un bandeau en haut.
        const haut = sol - 250;
        for (const dx of [-70, 70]) {
            ctx.fillStyle = '#1e293b'; ctx.fillRect(x + dx - 5, haut, 10, sol - haut);
            ctx.fillStyle = '#facc15'; ctx.fillRect(x + dx - 5, haut + 30, 10, 6);
        }
        const bw = 190; const bh = 46;
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, .45)'; ctx.shadowBlur = 14;
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.roundRect(x - bw / 2, haut - 8, bw, bh, 8); ctx.fill();
        ctx.restore();
        for (let i = 0; i < bw / 8; i++) {
            ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#0f172a';
            ctx.fillRect(x - bw / 2 + i * 8, haut - 8, 8, 6);
            ctx.fillStyle = i % 2 === 0 ? '#0f172a' : '#ffffff';
            ctx.fillRect(x - bw / 2 + i * 8, haut + bh - 14, 8, 6);
        }
        ctx.fillStyle = '#facc15'; ctx.font = '900 24px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('ARRIVÉE', x, haut + 15);
        ctx.textBaseline = 'alphabetic';
        // Le ruban, tendu à hauteur de poitrine dans mon couloir, ou cassé.
        if (!spectateur) {
            const yp = piedsDu(monCouloir) - 92 * ATHLETE;
            ctx.lineWidth = 4; ctx.lineCap = 'round';
            if (!e.rubanCasse) {
                ctx.strokeStyle = '#ef4444';
                ctx.beginPath(); ctx.moveTo(x, sol - 70); ctx.quadraticCurveTo(x + 4, yp, x + 2, yp + 40); ctx.stroke();
            } else {
                const t = e.rubanCasse;
                ctx.strokeStyle = '#ef4444';
                for (const s of [-1, 1]) {
                    ctx.beginPath(); ctx.moveTo(x, sol - 70);
                    ctx.quadraticCurveTo(x + s * 18 + Math.sin(t * 9) * 4, sol - 40, x + s * 10, sol - 10 + Math.min(0, -30 + t * 40));
                    ctx.stroke();
                }
            }
        }
    }

    function portiqueLaser(g, pieds, vise) {
        const gx = Math.round(xDe(g.m));
        if (gx < -260 || gx > L.Wv + 260) return;
        const haut = pieds - 134;
        const ok = g.statut === 'ouvert'; const rate = g.statut === 'rate';
        const c = ok ? '#34d399' : rate ? '#fb7185' : vise ? '#facc15' : '#f97316';
        ctx.save();
        const f = ctx.createLinearGradient(gx - 16, 0, gx + 16, 0);
        f.addColorStop(0, ok ? 'rgba(52, 211, 153, 0)' : 'rgba(251, 113, 133, 0)');
        f.addColorStop(0.5, ok ? 'rgba(52, 211, 153, 0.24)' : rate ? 'rgba(251, 113, 133, 0.45)' : 'rgba(244, 63, 94, 0.72)');
        f.addColorStop(1, ok ? 'rgba(52, 211, 153, 0)' : 'rgba(251, 113, 133, 0)');
        ctx.fillStyle = f; ctx.fillRect(gx - 16, haut + 28, 32, pieds - haut - 24);
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.roundRect(gx - 22, pieds + 1, 44, 7, 3); ctx.fill();
        ctx.fillStyle = c; ctx.fillRect(gx - 18, pieds + 2, 10, 3); ctx.fillRect(gx + 8, pieds + 2, 10, 3);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(gx - 7, haut + 20, 14, pieds - haut - 16);
        ctx.fillStyle = c; ctx.fillRect(gx - 2.5, haut + 24, 5, pieds - haut - 24);
        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.roundRect(gx - 16, haut + 18, 32, 9, 3); ctx.fill();
        ctx.fillStyle = c; ctx.fillRect(gx - 10, haut + 18, 7, 9); ctx.fillRect(gx + 3, haut + 18, 7, 9);
        panneau(g, gx, haut - 52, c, vise, haut + 18);
        ctx.restore();
    }

    function sautEnHauteur(g, pieds, vise) {
        const gx = Math.round(xDe(g.m));
        if (gx < -260 || gx > L.Wv + 260) return;
        const ok = g.statut === 'ouvert'; const rate = g.statut === 'rate';
        const c = ok ? '#34d399' : rate ? '#fb7185' : '#38bdf8';
        ctx.save();
        const planche = gx - 88;
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.moveTo(planche - 20, pieds + 5); ctx.lineTo(planche + 20, pieds + 5); ctx.lineTo(planche + 20, pieds - 7); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(planche - 16, pieds + 2); ctx.lineTo(planche + 18, pieds + 2); ctx.lineTo(planche + 18, pieds - 6); ctx.closePath(); ctx.fill();
        if (ok || vise) {
            ctx.strokeStyle = ok ? 'rgba(52, 211, 153, 0.65)' : 'rgba(56, 189, 248, 0.45)'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 6]);
            ctx.beginPath(); ctx.moveTo(planche + 10, pieds - 12); ctx.quadraticCurveTo(gx + 10, pieds - 165, gx + 95, pieds - 12); ctx.stroke(); ctx.setLineDash([]);
        }
        const mx = gx + 18; const mw = 108; const mh = 36 - g.ecrase * 10; const my = pieds + 6 - mh;
        ctx.fillStyle = '#1d4ed8'; ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 8); ctx.fill();
        ctx.fillStyle = '#3b82f6'; ctx.beginPath(); ctx.roundRect(mx + 2, my, mw - 4, 9, [7, 7, 2, 2]); ctx.fill();
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 8); ctx.stroke();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
        for (let vx = mx + 16; vx < mx + mw - 14; vx += 24) ctx.fillRect(vx, my + 15, 10, 6);
        const by = pieds - 86;
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(gx + 14, pieds - 128, 7, 126);
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(gx - 5, pieds - 124, 10, 128);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(gx - 12, pieds + 2, 24, 5);
        for (let ty = pieds - 112; ty < pieds; ty += 14) ctx.fillRect(gx - 5, ty, 5, 2);
        ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
        if (rate) { ctx.moveTo(gx - 12, pieds - 16); ctx.lineTo(gx + 26, pieds + 4); } else { ctx.moveTo(gx - 14, by); ctx.lineTo(gx + 18, by - 6); }
        ctx.stroke();
        panneau(g, gx, pieds - 200, c, vise, pieds - 124);
        ctx.restore();
    }

    /** Le panneau du calcul au-dessus d'un portique : sa page, au vrai signe moins. */
    function panneau(g, gx, y, c, vise, ancrage) {
        const texte = g.statut === 'ouvert' ? `${g.calcul.resolu} ✓` : e.phase === 'course' ? g.calcul.texte : '? ? ?';
        ctx.font = '800 16px ui-monospace, Menlo, Consolas, monospace';
        const bw = Math.max(118, Math.round(ctx.measureText(texte).width + 26)); const bh = 34;
        const bx = Math.round(gx - bw / 2); const by = Math.round(y);
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.35)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(gx, ancrage); ctx.lineTo(gx, by + bh); ctx.stroke();
        if (vise) {
            const rebond = Math.sin(performance.now() / 100) * 5;
            ctx.fillStyle = c;
            ctx.beginPath(); ctx.moveTo(gx, by - 8 + rebond); ctx.lineTo(gx - 9, by - 21 + rebond); ctx.lineTo(gx + 9, by - 21 + rebond); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = 'rgba(9, 13, 22, 0.92)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 10); ctx.fill();
        ctx.strokeStyle = c; ctx.lineWidth = vise ? 2.5 : 1.8; ctx.stroke();
        ctx.fillStyle = g.statut === 'ouvert' ? '#6ee7b7' : '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(texte, gx, by + bh / 2 + 1);
        ctx.textBaseline = 'alphabetic';
    }

    function fantomeRecord() {
        const x = xDe(e.fantomeM);
        if (x < -80 || x > L.Wv + 80) return;
        const c = (monCouloir + 1) % L.nCouloirs;
        ctx.save(); ctx.globalAlpha = 0.34;
        athlete(x, piedsDu(c), performance.now() / 90, { fantome: '#38bdf8', echelle: ATHLETE * 0.92 });
        ctx.fillStyle = '#38bdf8'; ctx.font = '800 11px ui-monospace, monospace'; ctx.textAlign = 'center';
        ctx.fillText('RECORD', Math.round(x), Math.round(piedsDu(c) - 150));
        ctx.restore();
    }

    function autreCoureur(a, x, pieds, couloir) {
        const loin = (L.nCouloirs - 1 - couloir) * 0.035;
        const s = ATHLETE * (1 - loin) * (spectateur ? 1 : 0.94);
        const h = hacher(a.id);
        athlete(x, pieds, a.phase, {
            echelle: s, maillot: MAILLOTS[h % MAILLOTS.length], peau: PEAUX[(h >> 4) % PEAUX.length],
            vitesse: a.vitesse, arrete: a.arrive && a.vitesse < 0.5
        });
        etiquette(x, pieds - 118 * s - 14, a.prenom || '?', MAILLOTS[h % MAILLOTS.length], false, a.arrive && Number.isFinite(a.tempsArrivee) ? `${virgule(a.tempsArrivee, 2)} s` : '');
    }

    /** Le prénom au-dessus de la tête, sur une pastille lisible. */
    function etiquette(x, y, prenom, couleur, moi, suffixe = '') {
        const texte = suffixe ? `${prenom} · ${suffixe}` : prenom;
        ctx.save();
        ctx.font = `800 ${moi ? 15 : 13}px system-ui, sans-serif`;
        const w = ctx.measureText(texte).width + 16; const h = moi ? 22 : 20;
        ctx.fillStyle = moi ? '#facc15' : 'rgba(9, 13, 22, 0.85)';
        ctx.strokeStyle = couleur; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(Math.round(x - w / 2), Math.round(y - h), w, h, 8); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 6); ctx.closePath(); ctx.fillStyle = moi ? '#facc15' : couleur; ctx.fill();
        ctx.fillStyle = moi ? '#0f172a' : '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(texte, x, y - h / 2 + 1);
        ctx.restore();
    }

    /** Un coureur hors de l'image : une flèche au bord, son prénom, l'écart. */
    function flecheHorsChamp(a, x) {
        const gauche = x < 0;
        const y = piedsDu(a.couloir) - 60;
        const ecart = Math.round(Math.abs(a.metres - (spectateur ? camM : e.metres)));
        const texte = `${a.prenom || '?'} ${gauche ? '−' : '+'}${ecart} m`;
        const h = hacher(a.id);
        ctx.save();
        ctx.font = '800 13px system-ui, sans-serif';
        const w = ctx.measureText(texte).width + 30;
        const bx = gauche ? 6 : L.Wv - 6 - w;
        ctx.fillStyle = 'rgba(9, 13, 22, 0.85)'; ctx.strokeStyle = MAILLOTS[h % MAILLOTS.length]; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(bx, y - 12, w, 24, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = MAILLOTS[h % MAILLOTS.length];
        ctx.beginPath();
        if (gauche) { ctx.moveTo(bx + 6, y); ctx.lineTo(bx + 16, y - 7); ctx.lineTo(bx + 16, y + 7); }
        else { ctx.moveTo(bx + w - 6, y); ctx.lineTo(bx + w - 16, y - 7); ctx.lineTo(bx + w - 16, y + 7); }
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(texte, bx + w / 2 + (gauche ? 6 : -6), y + 1);
        ctx.restore();
    }

    function poteauxDevant(w, h) {
        const ecart = 520; const d = (camM * PX_PAR_METRE * 1.38) % ecart;
        for (let x = -ecart; x <= w + ecart; x += ecart) {
            const px = x - d;
            ctx.fillStyle = 'rgba(9, 13, 22, 0.42)'; ctx.fillRect(px, h - 58, 12, 65);
            ctx.fillStyle = 'rgba(250, 204, 21, 0.45)'; ctx.fillRect(px, h - 58, 12, 6);
        }
    }

    /**
     * L'ATHLÈTE ARTICULÉ (sa page), un tiers plus grand et CERNÉ : chaque
     * membre est tracé deux fois, d'abord en sombre et plus large. C'est ce
     * trait qui le détache de la foule et de la piste rouge.
     *
     * o : { moi, fantome (couleur), echelle, maillot, peau, vitesse, arrete }
     */
    function athlete(x, y, phase, o = {}) {
        const moi = !!o.moi;
        const fantome = o.fantome || null;
        const v = moi ? e.vitesse : (o.vitesse || 0);
        const r = partDeVitesse(v);
        const saute = moi && e.saute;
        const immobile = (moi && (e.phase === 'accueil' || e.phase === 'attente' || e.phase === 'compte' || e.phase === 'fini')) || o.arrete;
        const amplitude = immobile ? 0.12 : 1;
        const rebond = saute ? 0 : Math.abs(Math.sin(phase)) * 6.5 * amplitude;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(o.echelle || 1, o.echelle || 1);
        ctx.translate(0, -rebond);
        if (!fantome) {
            const k = saute ? Math.max(0.35, 1 + e.decalY / 170) : 1;
            ctx.save(); ctx.translate(0, rebond + 4 - (saute ? e.decalY / (o.echelle || 1) : 0));
            ctx.fillStyle = `rgba(9, 13, 22, ${(0.42 * k).toFixed(2)})`;
            ctx.beginPath(); ctx.ellipse(2, 0, 26 * k, 6.5 * k, 0, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        }
        if (moi && e.ecrase > 0) { const q = e.ecrase / 0.16; ctx.scale(1 + q * 0.14, 1 - q * 0.12); }
        const trebuche = moi && e.trebuche > 0;
        const penche = trebuche ? -0.22 : saute ? 0.28 : immobile ? 0.02 : (moi && e.palier < 0) ? 0.04 : 0.09 + r * 0.23;
        ctx.rotate(penche);
        if (moi && !immobile) {
            if (v >= 520 / PX_PAR_METRE && !trebuche) {
                ctx.save(); ctx.strokeStyle = e.palier >= 6 ? 'rgba(52, 211, 153, 0.65)' : 'rgba(254, 240, 138, 0.55)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
                for (let i = 0; i < 3; i++) {
                    const wy = -88 + i * 24; const wx = -26 - ((performance.now() * 0.26 + i * 19) % 28);
                    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx - 22 - r * 20, wy); ctx.stroke();
                }
                ctx.restore();
            } else if (e.palier < 0) {
                ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(-14, -92 + (performance.now() * 0.03) % 10, 2.4, 0, Math.PI * 2); ctx.fill();
            }
        }
        const peau = fantome || o.peau || '#f1a97e';
        const peauOmbre = fantome || ombrer(o.peau || '#f1a97e');
        const maillot = fantome || o.maillot || (moi && e.palier >= 6 ? '#10b981' : '#2563eb');
        const accent = fantome || (moi ? '#facc15' : '#f8fafc');
        const short = fantome || '#0f172a';
        const chaussure = fantome || (moi ? '#facc15' : '#f8fafc');
        const trait = fantome ? null : 'rgba(9, 13, 22, 0.9)';
        const balance = saute ? 0.85 : Math.sin(phase) * (0.72 + r * 0.35) * amplitude;
        const membre = (hx, hy, angle, genou, l1, l2, couleur, pied) => {
            const passe = (largeur, c) => {
                ctx.save(); ctx.translate(hx, hy); ctx.rotate(angle);
                ctx.strokeStyle = c; ctx.lineWidth = largeur; ctx.lineCap = 'round';
                ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, l1); ctx.stroke();
                ctx.translate(0, l1); ctx.rotate(genou);
                ctx.lineWidth = largeur - 2;
                ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, l2); ctx.stroke();
                if (pied) {
                    ctx.translate(0, l2);
                    ctx.fillStyle = c === trait ? trait : chaussure;
                    ctx.beginPath(); ctx.roundRect(-4 - (c === trait ? 1.5 : 0), -2 - (c === trait ? 1.5 : 0), 17 + (c === trait ? 3 : 0), 7 + (c === trait ? 3 : 0), 3.5); ctx.fill();
                    if (c !== trait && !fantome) { ctx.fillStyle = '#ffffff'; ctx.fillRect(-3, 3.5, 15, 2); }
                }
                ctx.restore();
            };
            if (trait) passe(13, trait);
            passe(9.5, couleur);
        };
        const genouArriere = saute ? 0.95 : Math.max(0.15, -Math.cos(phase) * 0.85 * amplitude + 0.55);
        membre(-2, -46, -balance, genouArriere, 22, 22, peauOmbre, true);
        membre(0, -76, balance * 0.9, -0.75, 17, 16, peauOmbre, false);
        const corps = (fx0, fy0, fw, fh, fr, c) => {
            if (trait) { ctx.fillStyle = trait; ctx.beginPath(); ctx.roundRect(fx0 - 2, fy0 - 2, fw + 4, fh + 4, fr + 2); ctx.fill(); }
            ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(fx0, fy0, fw, fh, fr); ctx.fill();
        };
        corps(-10, -54, 21, 15, 5, short);
        corps(-11, -82, 23, 31, 8, maillot);
        if (!fantome) {
            ctx.fillStyle = accent;
            ctx.beginPath(); ctx.moveTo(-11, -74); ctx.lineTo(12, -64); ctx.lineTo(12, -58); ctx.lineTo(-11, -68); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(-5, -73, 14, 11, 2.5); ctx.fill();
            ctx.fillStyle = '#0f172a'; ctx.font = '800 7.5px ui-monospace, monospace'; ctx.textAlign = 'center';
            ctx.fillText(moi ? '10' : String((hacher(maillot) % 89) + 10), 2, -65);
        }
        const genouAvant = saute ? 1.15 : Math.max(0.15, Math.cos(phase) * 0.85 * amplitude + 0.55);
        membre(2, -46, balance, genouAvant, 22, 22, peau, true);
        membre(1, -76, -balance * 0.95, -0.85, 17, 16, peau, false);
        ctx.save(); ctx.translate(2, -94);
        if (trait) { ctx.fillStyle = trait; ctx.beginPath(); ctx.arc(0, 0, 13.5, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = peau; ctx.beginPath(); ctx.arc(0, 0, 11.5, 0, Math.PI * 2); ctx.fill();
        if (!fantome) {
            ctx.fillStyle = moi ? '#1e1b4b' : '#3f2305';
            ctx.beginPath(); ctx.arc(-1.5, -2.5, 11.5, Math.PI * 0.88, Math.PI * 2.08); ctx.fill();
            ctx.fillStyle = moi ? accent : maillot; ctx.fillRect(-11, -5.5, 22, 4);
            ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(5.5, -1, 1.7, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(3, -3.8); ctx.lineTo(8.5, -2.6); ctx.stroke();
            if (trebuche) { ctx.beginPath(); ctx.arc(5, 5, 2.5, 0, Math.PI * 2); ctx.stroke(); }
            else if ((moi && (e.palier >= 5 || saute)) || o.arrete) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(5.5, 4.2, 2.8, 0, Math.PI); ctx.fill(); }
        }
        ctx.restore();
        ctx.restore();
        if (moi && e.ruban.length > 1) {
            ctx.save(); ctx.strokeStyle = accent; ctx.lineWidth = 3.5 * ATHLETE; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.beginPath(); ctx.moveTo(e.ruban[0].x, e.ruban[0].y);
            for (let i = 1; i < e.ruban.length; i++) ctx.lineTo(e.ruban[i].x, e.ruban[i].y);
            ctx.stroke(); ctx.restore();
        }
    }

    function ombrer(hex) {
        const n = parseInt(hex.slice(1), 16);
        const f = (c) => Math.max(0, Math.round(c * 0.82));
        return `rgb(${f(n >> 16)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
    }

    // ── LE RÉSUMÉ DE L'ACCUEIL ───────────────────────────────────────────────
    function ecrireResume() {
        const f = FORMATS_SN[format] || { titre: `${distanceArrivee} m`, but: 'Arriver le plus vite' };
        el('resume').innerHTML = [`<span>${echapper(f.titre)} · ${echapper(f.but)}</span>`,
            ...themes.map((t) => `<span>${echapper(THEMES_SN[t])}</span>`)].join('');
    }

    // ── LA BOÎTE CHANGE DE TAILLE : on remesure ──────────────────────────────
    let observateur = null;
    if (typeof ResizeObserver !== 'undefined') {
        observateur = new ResizeObserver(() => { if (!arrete) mettreEnPage(); });
        observateur.observe(racine.host);
    }

    // ── INITIALISATION & BOUCLE ──────────────────────────────────────────────
    if (spectateur) {
        el('pave').hidden = true;
        el('carte').hidden = true;
        el('lResolus').textContent = 'Arrivés';
        el('serie').parentElement.hidden = true;
        el('vitesse').parentElement.hidden = true;
        el('lDist').textContent = 'Coureurs';
    }
    ecrireResume();
    mettreEnPage();
    remettreAZero();
    if (options.departA) nouveauDepart(options.departA);
    else if (spectateur) nouveauDepart(Date.now() + 3000);
    else { el('accueil').hidden = false; afficherCalcul(); }
    afficherPuces();

    let derniere = 0;
    let derniereMesure = 0;
    function boucle(t) {
        if (arrete) return;
        if (!derniere) derniere = t;
        const dt = Math.min(0.05, Math.max(0.001, (t - derniere) / 1000));
        derniere = t;
        // LE NOMBRE DE COULOIRS SUIT LES COUREURS, et la mise en page la
        // carte (qui change de hauteur avec son contenu) : on remesure deux
        // fois par seconde, ou dès que les couloirs changent.
        const n = compterCouloirs(autresDeLImage);
        if (n !== L.nCouloirs || t - derniereMesure > 500) { mettreEnPage(n); derniereMesure = t; }
        avancer(dt);
        if (L.W) dessiner();
        idBoucle = requestAnimationFrame(boucle);
    }
    // PAS D'ATTENTE DE « onload » : un module arrive après le chargement.
    idBoucle = requestAnimationFrame(boucle);

    // ── TOUT S'ARRÊTE EN QUITTANT ────────────────────────────────────────────
    function arreter() {
        if (arrete) return;
        arrete = true;
        if (idBoucle) cancelAnimationFrame(idBoucle);
        if (observateur) observateur.disconnect();
        ecouteurs.forEach(([c, t, f, o]) => c.removeEventListener(t, f, o));
        ecouteurs.length = 0;
        son.fermer();
    }

    return {
        arreter,
        nouveauDepart,
        taper,
        /** Pour les sondes et le réseau : l'état, en lecture. */
        etat: () => ({
            phase: e.phase, metres: e.metres, vitesse: e.vitesse, palier: e.palier, serie: e.serie,
            justes: e.justes, erreurs: e.erreurs, accrochages: e.accrochages, temps: e.temps,
            arrive: e.arrive, tempsArrivee: e.tempsArrivee, departA: e.departA, graine: e.graine,
            format, distanceArrivee, z: L.z, nCouloirs: L.nCouloirs,
            calcul: (portiqueVise() || {}).calcul || null
        })
    };
}
