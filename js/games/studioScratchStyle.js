// LE STUDIO SCRATCH — la feuille de style, dans sa racine d'ombre.
//
// Trois mises en place, selon la largeur DU STUDIO et non de l'écran : au large,
// palette, espace et scène côte à côte comme dans Scratch ; en tablette, les
// mêmes resserrées ; au téléphone, la scène en haut, l'espace dessous, et la
// palette en tiroir, qui monte quand on touche une famille.

export const STYLE_STUDIO = `
:host { display: block; }
[hidden] { display: none !important; }
* { box-sizing: border-box; }
button, input { font-family: Outfit, "Helvetica Neue", Arial, sans-serif; }
.st { position: relative; display: flex; flex-direction: column; width: 100%; height: 100%; background: #e5ecf7; color: #2b3247; font: 500 14px/1.3 Outfit, "Helvetica Neue", Arial, sans-serif; overflow: hidden; outline: none; -webkit-user-select: none; user-select: none; }
.st-barre { flex: none; display: flex; align-items: center; gap: 6px; padding: 5px 8px; background: #4C5C8A; color: #fff; }
.st-btn { min-height: 34px; padding: 4px 11px; border: 0; border-radius: 9px; background: rgba(255,255,255,.16); color: inherit; font-weight: 600; font-size: 14px; cursor: pointer; white-space: nowrap; }
.st-btn--rond { width: 36px; padding: 0; font-size: 18px; }
.st-btn:disabled { opacity: .38; cursor: default; }
.st-btn--fini { background: #2f9e5b; }
.st-nom { width: 190px; min-width: 60px; height: 34px; border: 1px solid rgba(255,255,255,.35); border-radius: 9px; background: rgba(255,255,255,.1); color: #fff; font-size: 15px; font-weight: 600; padding: 0 10px; }
.st-garde { flex: 1; min-width: 0; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.st-corps { flex: 1; min-height: 0; display: flex; }

.st-familles { flex: none; width: 66px; background: #fff; border-right: 1px solid #ccd5e4; overflow-y: auto; scrollbar-width: none; }
.st-familles button { display: grid; justify-items: center; gap: 3px; width: 100%; padding: 6px 2px; border: 0; background: none; color: #4a5470; font-size: 11px; font-weight: 500; cursor: pointer; }
.st-familles i { width: 21px; height: 21px; border-radius: 50%; border: 1px solid; }
.st-familles .on { background: #e6eefc; color: #1f3f9e; }
.st-palette { flex: none; width: 290px; background: #f9fafc; border-right: 1px solid #ccd5e4; overflow: auto; padding: 0 0 45vh 10px; position: relative; touch-action: pan-y; overscroll-behavior: contain; }
.st-palette h3 { margin: 12px 0 8px; font-size: 15px; font-weight: 600; }
.st-palette hr { border: 0; height: 12px; margin: 0; }
.st-ligne { display: flex; align-items: center; gap: 6px; margin-bottom: 3px; }
.st-ligne input { width: 18px; height: 18px; margin: 0; flex: none; accent-color: #4C97FF; }
.st-modele:focus:not(:focus-visible) { outline: none; }
.st-modele { cursor: grab; flex: none; display: block; outline-offset: 2px; }
.st-note { margin: 4px 10px 8px 0; color: #55607a; }
.st-creer { display: block; margin: 4px 0 10px; padding: 8px 14px; border: 1px solid #c3cde0; border-radius: 8px; background: #fff; color: #2b3247; font-weight: 600; font-size: 13.5px; cursor: pointer; }

.st-espace { flex: 1; min-width: 0; position: relative; background: #fbfcfe; overflow: hidden; }
.st-svg { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; cursor: grab; }
.st-svg text, .st-voile text { font: 500 16px Outfit, "Helvetica Neue", Arial, sans-serif; pointer-events: none; }
.st-modele text { font: 500 16px Outfit, "Helvetica Neue", Arial, sans-serif; }
.st-bloc { cursor: grab; }
.st-case { cursor: pointer; }
.st-tourne { filter: drop-shadow(0 0 5px #ffe14d) drop-shadow(0 0 3px #ffe14d); }
.st-visee { fill: none; stroke: #fff; stroke-width: 5; pointer-events: none; filter: drop-shadow(0 0 4px #1d3b7a); }
.st-ombre { pointer-events: none; opacity: .85; }
.st-voile { position: absolute; inset: 0; z-index: 30; pointer-events: none; overflow: hidden; }
.st-tenue { filter: drop-shadow(0 6px 8px rgba(20,30,60,.35)); }
.st-tenue.st-jete { opacity: .45; }
.st-zoom { position: absolute; right: 12px; bottom: 12px; display: grid; gap: 6px; }
.st-zoom button { width: 38px; height: 38px; border: 1px solid #c3cde0; border-radius: 50%; background: #fff; color: #4a5470; font-size: 20px; font-weight: 600; cursor: pointer; padding: 0; }

.st-droite { flex: none; width: 372px; display: flex; flex-direction: column; border-left: 1px solid #ccd5e4; min-height: 0; }
.st-commandes { flex: none; display: flex; align-items: center; gap: 4px; padding: 4px 8px; }
.st-go, .st-stop { width: 42px; height: 38px; border: 0; border-radius: 9px; background: none; cursor: pointer; display: grid; place-items: center; padding: 0; }
.st-go.on { background: #d3f3d6; }
.st-xy { flex: 1; text-align: right; font-size: 12.5px; color: #55607a; font-variant-numeric: tabular-nums; padding-right: 6px; }
.st-commandes .st-btn { background: #fff; color: #4a5470; border: 1px solid #c3cde0; }
.st-cadre { flex: none; padding: 0 8px; width: 100%; }
.st-scene { position: relative; width: 100%; aspect-ratio: 4 / 3; border-radius: 9px; overflow: hidden; box-shadow: 0 0 0 1px #c3cde0; background: #fff; container-type: inline-size; }
.st-toile { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; display: block; }
.st-temoins { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.st-temoin { position: absolute; display: flex; align-items: center; gap: 5px; padding: 2px 5px; border: 1px solid #c3cde0; border-radius: 5px; background: #e6f0ff; font-size: max(10px, 2.6cqw); font-weight: 700; pointer-events: auto; cursor: move; touch-action: none; white-space: nowrap; }
.st-temoin b { min-width: 2.6em; padding: 1px 6px; border-radius: 4px; color: #fff; text-align: center; }
.st-temoin--grand { background: none; border: 0; padding: 0; } .st-temoin--grand span { display: none; } .st-temoin--grand b { font-size: 1.6em; padding: 3px 12px; }
.st-temoin--curseur { flex-wrap: wrap; } .st-temoin input { flex: 1 0 100%; width: 100%; min-width: 90px; margin: 2px 0; }
.st-temoin--liste { display: block; width: 25%; padding: 0; background: #fff; } .st-temoin--liste span, .st-temoin--liste small { display: block; text-align: center; padding: 3px; font-size: 1em; font-weight: 700; } .st-temoin--liste small { font-weight: 500; background: #e6f0ff; }
.st-temoin--liste ol { list-style: none; margin: 0; padding: 3px; max-height: 32cqw; overflow: auto; background: #e6f0ff; touch-action: pan-y; } .st-temoin--liste li { display: flex; gap: 5px; align-items: center; margin-bottom: 2px; } .st-temoin--liste i { font-style: normal; font-weight: 500; } .st-temoin--liste li b { flex: 1; background: #FF661A; text-align: left; min-width: 0; overflow: hidden; text-overflow: ellipsis; } .st-temoin--liste .vide { justify-content: center; font-weight: 500; }
.st-question { position: absolute; left: 2%; right: 2%; bottom: 3%; background: #fff; border: 2px solid #b8c0d0; border-radius: 10px; padding: 8px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 5px; }
.st-question label { font-weight: 700; font-size: 15px; }
.st-question span { display: flex; gap: 6px; } .st-question input { flex: 1; min-width: 0; height: 36px; border: 2px solid #9db7e8; border-radius: 18px; padding: 0 14px; font-size: 16px; } .st-question button { width: 38px; height: 36px; border: 0; border-radius: 18px; background: #855CD6; color: #fff; font-size: 17px; cursor: pointer; }

.st-infos { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; padding: 8px; }
.st-infos label { font-size: 12.5px; color: #55607a; } .st-infos input { width: 46px; height: 30px; border: 1px solid #c3cde0; border-radius: 15px; text-align: center; font-size: 13.5px; font-weight: 600; color: #2b3247; background: #fff; } .st-inf-nom input { width: 108px; }
.st-quoi { font-size: 13.5px; }
.st-oeil, .st-double { min-height: 30px; background: #fff; border: 1px solid #c3cde0; color: #2b3247; } .st-oeil[aria-pressed="false"] { opacity: .45; text-decoration: line-through; }
.st-costumes { display: flex; gap: 6px; overflow-x: auto; flex: 1 0 100%; padding: 6px 6px 2px 0; }
.st-costume { position: relative; flex: none; width: 48px; height: 44px; border: 2px solid #c3cde0; border-radius: 8px; background: #fff; } .st-costume.on { border-color: #4C97FF; } .st-costume > button:first-child { width: 100%; height: 100%; border: 0; background: none; padding: 2px; cursor: pointer; } .st-costume i { position: absolute; left: 3px; top: 0; font-size: 10px; font-style: normal; color: #55607a; }
.st-costume--plus { font-size: 20px; color: #4C97FF; cursor: pointer; }
.st img { width: 100%; height: 100%; object-fit: contain; pointer-events: none; }
.st-lutins { flex: 1; min-height: 92px; display: flex; gap: 8px; padding: 8px; overflow: hidden; background: #dbe5f5; border-top: 1px solid #ccd5e4; }
.st-cartes { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; align-content: flex-start; gap: 8px; overflow-y: auto; padding: 5px 5px 0 0; }
.st-carte { position: relative; flex: none; width: 70px; height: 74px; border: 2px solid #c3cde0; border-radius: 10px; background: #fff; padding: 0; color: #2b3247; font-size: 11.5px; font-weight: 600; cursor: pointer; }
.st-carte.on { border-color: #4C97FF; box-shadow: 0 0 0 3px rgba(76,151,255,.3); }
.st-carte-b, .st-carte--scene { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 4px 2px 3px; } .st-carte-b { width: 100%; height: 100%; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.st-carte img { height: 44px; min-height: 0; } .st-carte span { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.st-carte--plus { display: grid; place-content: center; justify-items: center; font-size: 22px; color: #1f5fc4; border-style: dashed; } .st-carte--plus span { font-size: 11.5px; }
.st-oter { position: absolute; right: -8px; top: -8px; width: 24px; height: 24px; border: 2px solid #fff; border-radius: 50%; background: #c7361f; color: #fff; font-size: 12px; font-weight: 700; line-height: 1; cursor: pointer; padding: 0; }

.st-flottant { position: absolute; z-index: 40; }
.st-menu { min-width: 150px; max-width: 290px; max-height: 300px; overflow-y: auto; background: #fff; border: 1px solid #c3cde0; border-radius: 10px; padding: 5px; box-shadow: 0 8px 26px rgba(20,30,60,.28); }
.st-menu button { display: block; width: 100%; min-height: 34px; padding: 5px 11px; border: 0; border-radius: 7px; background: none; color: #2b3247; font-size: 14.5px; font-weight: 500; text-align: left; cursor: pointer; }
.st-menu button:disabled { opacity: .4; cursor: default; } .st-menu .on { background: #dbe8ff; font-weight: 700; } .st-menu hr { border: 0; border-top: 1px solid #dfe5f0; margin: 4px 0; }
.st--doigt .st-menu button { min-height: 42px; }
.st-champ { display: block; border: 2px solid #1f5fc4; border-radius: 999px; text-align: center; font-weight: 500; color: #2b3247; background: #fff; padding: 0 4px; outline: 3px solid rgba(76,151,255,.35); }
.st-pave { margin-top: 6px; display: grid; grid-template-columns: repeat(3, 52px); gap: 5px; background: #fff; border: 1px solid #c3cde0; border-radius: 12px; padding: 7px; box-shadow: 0 8px 26px rgba(20,30,60,.28); } .st-pave button { height: 44px; border: 0; border-radius: 9px; background: #e6eaf2; font-size: 20px; font-weight: 700; color: #2b3247; cursor: pointer; } .st-pave .ok { grid-column: span 2; background: #1f5fc4; color: #fff; }
.st-cadran { display: block; margin-top: 6px; filter: drop-shadow(0 4px 8px rgba(20,30,60,.35)); touch-action: none; cursor: pointer; }
.st-valeur { background: #fff; border: 1px solid #c3cde0; border-radius: 10px; padding: 7px 14px; font-size: 15px; font-weight: 600; max-width: 260px; box-shadow: 0 6px 18px rgba(20,30,60,.25); overflow-wrap: anywhere; }
.st-couleurs { background: #fff; border: 1px solid #c3cde0; border-radius: 12px; padding: 12px; width: 236px; box-shadow: 0 8px 26px rgba(20,30,60,.28); display: grid; gap: 8px; } .st-nuancier { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; } .st-nuancier button { height: 30px; border: 1px solid rgba(0,0,0,.25); border-radius: 8px; cursor: pointer; } .st-couleurs label { font-size: 13px; } .st-couleurs input { width: 100%; margin: 2px 0 0; } .st-couleur-bas { display: flex; gap: 8px; } .st-couleur-bas i { flex: 1; border-radius: 8px; border: 1px solid #c3cde0; } .st-couleur-bas .st-btn { background: #e6eaf2; }
.st--pipette .st-scene { outline: 4px solid #ffb400; } .st--pipette .st-toile { cursor: crosshair; }

.st-dialogue { position: absolute; inset: 0; z-index: 50; background: rgba(20,28,45,.55); display: grid; place-items: center; padding: 12px; }
.st-dialogue form { background: #fff; border-radius: 16px; width: min(440px, 100%); max-height: 100%; display: flex; flex-direction: column; overflow: hidden; } .st-dialogue form.st-large { width: min(760px, 100%); }
.st-dialogue header { display: flex; align-items: center; justify-content: space-between; padding: 10px 10px 10px 18px; background: #4C5C8A; color: #fff; font-size: 17px; } .st-dialogue header button { width: 40px; height: 36px; border: 0; background: none; color: #fff; font-size: 17px; cursor: pointer; }
.st-dedans { padding: 16px 18px; overflow-y: auto; font-size: 15px; } .st-dedans p { margin: 0; }
.st-dialogue footer { display: flex; align-items: center; gap: 8px; padding: 10px 18px 16px; } .st-refus { flex: 1; color: #a3341f; font-weight: 600; } .st-dialogue footer .st-btn { min-height: 42px; background: #e6eaf2; color: #2b3247; } .st-dialogue footer .st-btn--plein { background: #1f5fc4; color: #fff; }
.st-l { display: grid; gap: 6px; font-weight: 600; } .st-l input { height: 44px; border: 2px solid #9db7e8; border-radius: 10px; padding: 0 12px; font-size: 17px; } .st-choix { display: grid; gap: 8px; margin-top: 14px; } .st-choix label, .st-coche { display: flex; align-items: center; gap: 8px; } .st-choix input, .st-coche input { width: 20px; height: 20px; margin: 0; }
.st-pieces { display: flex; flex-wrap: wrap; gap: 12px 8px; padding: 14px; border-radius: 12px; background: #FF6680; } .st-piece { position: relative; display: grid; gap: 3px; } .st-piece em { font-style: normal; font-size: 11.5px; color: #fff; font-weight: 600; } .st-piece input { width: 116px; height: 38px; border: 1px solid #FF3355; border-radius: 8px; padding: 0 9px; font-size: 15px; font-weight: 600; } .st-piece--p input { border-radius: 19px; } .st-piece button { position: absolute; right: -7px; top: 10px; width: 24px; height: 24px; border: 2px solid #fff; border-radius: 50%; background: #7a1530; color: #fff; font-size: 11px; padding: 0; cursor: pointer; }
.st-plus { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0; } .st-plus .st-btn { background: #e6eaf2; min-height: 40px; }
.st-biblio { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 10px; } .st-biblio button { height: 104px; border: 2px solid #dfe5f0; border-radius: 12px; background: #fff; padding: 6px; display: flex; flex-direction: column; gap: 4px; align-items: center; font-size: 12.5px; font-weight: 600; color: #2b3247; cursor: pointer; } .st-biblio img { flex: 1; min-height: 0; }
.st-projets { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; } .st-projets li { display: flex; align-items: center; gap: 8px; } .st-projets li > button:first-child { flex: 1; display: flex; justify-content: space-between; gap: 10px; min-height: 46px; align-items: center; border: 1px solid #c3cde0; border-radius: 10px; background: #fff; padding: 6px 12px; font-size: 15px; color: #2b3247; cursor: pointer; } .st-projets span { color: #55607a; font-size: 13px; } .st-projets .st-oter { position: static; width: auto; min-width: 30px; height: 30px; border-radius: 15px; padding: 0 8px; } .st-projets em { color: #2f7d4f; font-style: normal; font-weight: 600; }
.st-aide { margin: 0; padding-left: 20px; display: grid; gap: 8px; line-height: 1.4; }

/* ENTRÉE, TABULATION : on voit où l'on est. */
.st button:focus-visible, .st-modele:focus-visible, .st input:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 1px; }
@media (hover: hover) { .st-menu button:not(:disabled):hover { background: #e6eefc; } .st-biblio button:hover, .st-creer:hover { border-color: #4C97FF; } .st-familles button:hover { background: #f0f5fd; } }

.st--moyen .st-palette { width: 214px; } .st--moyen .st-droite { width: 292px; } .st--moyen .st-familles { width: 64px; } .st--moyen .st-familles button { font-size: 10.5px; } .st--moyen .st-nom { width: 130px; }
.st--moyen .st-infos { padding: 6px 8px; gap: 4px 6px; } .st--moyen .st-infos input { width: 42px; } .st--moyen .st-inf-nom input { width: 92px; }

.st--etroit .st-corps { flex-direction: column; }
.st--etroit .st-droite { order: 0; width: 100%; border: 0; flex-direction: row; flex-wrap: wrap; border-bottom: 1px solid #ccd5e4; }
.st--etroit .st-espace { order: 1; } .st--etroit .st-familles { order: 3; } .st--etroit .st-palette { order: 2; }
.st--etroit .st-commandes { flex-direction: column; padding: 4px; gap: 6px; } .st--etroit .st-xy { display: none; }
.st--etroit .st-cadre { width: 176px; padding: 4px 0; } .st--etroit .st-infos { display: none; }
.st--etroit .st-lutins { flex: 1; min-height: 0; max-height: 140px; border: 0; background: none; flex-direction: column; padding: 4px 6px; gap: 5px; overflow-y: auto; } .st--etroit .st-cartes { flex: none; overflow: visible; } .st--etroit .st-carte { width: 60px; height: 58px; } .st--etroit .st-carte img { height: 30px; } .st--etroit .st-carte--scene { flex: none; }
.st--etroit .st-familles { width: 100%; display: flex; overflow-x: auto; border: 0; border-top: 1px solid #ccd5e4; } .st--etroit .st-familles button { flex: none; width: 74px; }
/* AU TÉLÉPHONE, LA PALETTE DÉFILE DE GAUCHE À DROITE, et un bloc se tire vers le HAUT, où est l'espace.
   Mesuré : quand elle défilait de haut en bas, le navigateur prenait le geste et le bloc ne partait jamais.
   L'écriture verticale range les blocs en colonnes ET laisse la largeur grandir, ce que « flex-wrap » ne fait pas. */
.st--etroit .st-palette { display: none; width: 100%; height: 214px; padding: 0 60vw 0 0; border: 0; border-top: 2px solid #4C5C8A; overflow: auto hidden; touch-action: pan-x; white-space: nowrap; } .st--etroit.st--tiroir .st-palette { display: flex; }
.st--etroit .st-palette section { flex: none; height: 100%; padding: 6px 4px 4px 10px; writing-mode: vertical-lr; white-space: normal; border-right: 1px solid #dfe5ef; } .st--etroit .st-palette section > * { writing-mode: horizontal-tb; vertical-align: bottom; } .st--etroit .st-palette hr { display: none; }
.st--etroit .st-palette h3 { display: inline-block; margin: 0 0 4px; } .st--etroit .st-palette .st-ligne { display: inline-flex; margin: 3px 12px 3px 0; } .st--etroit .st-palette .st-creer { display: inline-block; margin: 2px 12px 4px 0; } .st--etroit .st-note { width: 220px; display: inline-block; }
.st--etroit .st-mot { display: none; } .st--etroit .st-nom { flex: 1; width: 60px; min-width: 0; }
/* CE QUE LE STUDIO DIT passe SOUS la barre au téléphone : dedans, il n'avait plus de place. */
.st--etroit .st-garde { position: absolute; z-index: 6; top: 46px; left: 8px; right: 8px; max-width: none; padding: 7px 10px; border-radius: 8px; background: #2b3247; color: #fff; font-size: 13px; text-align: left; white-space: normal; } .st--etroit .st-garde:empty { display: none; }
.st--etroit.st--fiche .st-infos { display: flex; order: 5; flex: 1 0 100%; border-top: 1px solid #ccd5e4; }
.st--etroit .st-zoom { right: 8px; bottom: 8px; } .st--etroit .st-btn { padding: 4px 8px; }

.st--plein .st-familles, .st--plein .st-palette, .st--plein .st-espace, .st--plein .st-infos, .st--plein .st-lutins, .st--plein .st-barre { display: none !important; }
.st--plein .st-droite { width: 100%; align-items: center; background: #e5ecf7; border: 0; flex-direction: column; flex-wrap: nowrap; } .st--plein .st-commandes { flex-direction: row; } .st--plein .st-cadre { padding: 0; }
@media (prefers-reduced-motion: reduce) { .st * { transition: none !important; } }
`;
