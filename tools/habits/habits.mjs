// SIX HABITS POUR LE VRAI LOGICIEL — des essais, que l'application ne charge pas.
// Rémy : « re regarder le design d'Atout Math et me proposer des design alternative, plutôt dans la forme que dans le fond ».
// D'où la règle : une feuille de style posée sur les vrais écrans, mêmes boutons, mêmes mots, mêmes places. Une maquette
// redessinée à part aurait menti sur ce qui tient vraiment dans la page.
// Les « !important » sont ceux d'un essai posé par-dessus 1,9 Mo de styles. Le style retenu devra entrer par les jetons
// de css/base.css, comme les cinq thèmes d'aujourd'hui, et ses contrastes seront mesurés (tests/contraste.test.mjs).
//   node tools/habits/images.mjs   les dessins, tirés des livres (à lancer une fois)
//   node tools/habits/poser.mjs [0ABCDEF] [123456]   les captures, dans tools/tmp/habits/vues/
// Les polices sont celles des livres : tools/enigmes/mondes/preparer.mjs les télécharge.
import { readFileSync } from 'fs';
const I = JSON.parse(readFileSync(new URL('../tmp/habits/images.json', import.meta.url), 'utf8'));
export const url = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, im = (k) => url(I[k]);
// Cinq petites icônes au trait pour les cinq domaines (dans l'ordre du catalogue).
export const DOM = ['<circle cx="8" cy="15" r="4.5"/><path d="M11.3 11.7L20 3M16.5 6.5l3 3M14 9l2 2"/>', '<path d="M4 20L12 4l8 16z"/><path d="M8.3 20a5 5 0 0 0-1.6-5.2"/>', '<path d="M3 15.5L15.5 3 21 8.5 8.5 21z"/><path d="M7 11.5l2 2M10 8.5l3 3M13 5.5l2 2"/>', '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 7.5h8M8 12h2M14 12h2M8 16.5h2M14 16.5h2"/>', '<path d="M4 20h16M7 20v-7M12 20V5M17 20v-10"/>'];
export const ico = (i, c, e = 2) => url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round">${DOM[i]}</svg>`);
const T = (o) => `:root,:root[data-theme],body,body.teacher-mode{${Object.entries(o).map(([k, v]) => `--${k}:${v}!important`).join(';')}}`;
export const TITRES = '#path-name-input,.ec-titre,.path-section-title,.bonjour-eleve-salut,.volet-h,.ec-h3,.ec-carte-nom,.bonjour-prof-salut,#game-title,.title,.game-question';
// Ce que les six partagent : le nom du logiciel en couleur pleine, et « Mes classes » enfin alignée sur la même marge.
export const COMMUN = `.title,#btn-accueil{background:none!important;-webkit-text-fill-color:currentColor!important}
.ec-bloc--site{margin:0 26px 16px!important;width:auto!important}
*{animation:none!important;transition:none!important}`;
export const corps = (f) => `:where(body *:not(svg):not(svg *):not(.ec-code)){font-family:${f}!important}:is(${TITRES}) *{font-family:inherit!important}`;
const domaines = (f) => DOM.map((_, i) => `.drill-item:nth-child(${i + 1}){${f(i)}}`).join('');

// ─── A. PAPIER ET FIL — le livre « Cent énigmes muettes ».
const A = (() => { const N = '#1b2440', J = '#ffd23f', R = '#ff6b57', F = '#fffefb', b = `2px solid ${N}`;
  return T({ 'bg-app': F, 'bg-panel': '#fff', 'bg-hover': '#fff6d6', 'bg-plateau': F, 'bg-verre': F, 'bg-sidebar': F, 'text-main': N, 'text-muted': '#566081', 'text-sidebar': N, 'border': '#d9dbe4', 'border-sidebar': N, primary: N, 'primary-hover': '#0f1630', 'primary-texte': N, accent: J, 'accent-texte': N }) + `
${corps("'DM Sans'")}body,button,input,select{font-family:'DM Sans'!important;color:${N}}
${TITRES}{font-family:'DM Sans'!important;font-weight:800!important;letter-spacing:-.035em!important;color:${N}!important}
.title{font-size:23px!important}
#top-navbar{background:${F}!important;border-bottom:2.5px solid ${N}!important;backdrop-filter:none!important;overflow:visible}
.nav-center{background:none!important;gap:4px}
.top-nav-tab{border-radius:99px!important;border:2px solid transparent!important;font-weight:700!important;color:${N}!important;box-shadow:none!important}
.top-nav-tab.active{background:${J}!important;border:${b}!important}
.top-nav-tab.tdir:not(.tdir--calme){background:#fff!important;border:${b}!important}.tdir-nb{background:${N}!important}.tdir-point{background:${R}!important}
.role-badge,.score-display{background:#fff!important;border:${b}!important;color:${N}!important}.role-badge-point{background:${R}!important}.score-display b{color:${N}!important}.score-display svg{color:${R}!important}
#sidebar{border-right:${b}!important;box-shadow:none!important}
.tiroir-onglet{border:0!important;border-bottom:3px solid transparent!important;border-radius:0!important;background:none!important;font-weight:700!important;color:#566081!important}.tiroir-onglet--actif{border-bottom-color:${R}!important;color:${N}!important}
.btn-group,#custom-niveau-select,#sidebar-search-input{border:${b}!important;background:#fff!important;border-radius:12px!important;box-shadow:none!important}.btn-group .btn-toggle.active{background:${J}!important;box-shadow:none!important}
#breadcrumb{background:none!important;border:0!important}#breadcrumb-text{font-weight:700;color:${N}}.rang-fil{border:${b}!important;color:${N}!important;background:#fff!important}
.drill-item{border:0!important;border-bottom:1.5px dashed #b9bdcc!important;border-radius:0!important;font-weight:700!important;padding-left:46px!important;box-shadow:none!important;background-repeat:no-repeat!important;background-size:26px!important;background-position:6px 50%!important}
${domaines(i => `background-image:${ico(i, i % 2 ? N : '#e0442f')}!important`)}
main>header{background:none!important;border:0!important;backdrop-filter:none!important}.builder-header-label{color:${R}!important;font-weight:700;letter-spacing:.02em;color:#cf3f2a!important}
.path-header-toggle{background:none!important;border:0!important}#path-count-badge{background:${R}!important;color:${N}!important}
.toolbar-icon-btn{border:${b}!important;border-radius:12px!important;box-shadow:none!important;color:${N}!important;background:#fff!important}
.toolbar-icon-btn--primary{background:${J}!important;color:${N}!important}.toolbar-icon-btn--primary *{color:${N}!important}
.prep-mot-btn{background:#fff!important;border:2px dashed ${N}!important}.prep-ajout{border:0!important;color:#cf3f2a!important;background:none!important}.prep-ajout *{color:#cf3f2a!important}
#path-container{background:none!important;border:2px dashed #b9bdcc!important;border-radius:18px!important}
.path-selection{border:0!important;background:none!important}.path-selection-btn{border:1.5px solid ${N}!important;border-radius:10px!important;box-shadow:none!important}
.path-step{border:${b}!important;border-left:10px solid ${J}!important;border-radius:14px!important;background:#fff!important;box-shadow:none!important}.path-step::before{display:none!important}.path-step:nth-child(odd){border-left-color:${R}!important}.path-step--ouvert{background:#fffaf0!important}
.path-duree,.path-etat{background:#fff!important;border:1.5px solid ${N}!important;color:${N}!important}
#builder-properties-panel{border-left:${b}!important;background:#fff!important;box-shadow:none!important}
.volet-onglet{border-radius:99px!important;background:none!important;color:#566081!important;font-weight:700!important}.volet-onglet--actif{background:${N}!important;color:#fff!important}
.volet-appareil,.volet-petit,.vap-nav,.volet-geste,.volet-replier{border:1.5px solid ${N}!important;box-shadow:none!important;color:${N}!important}.volet-appareil--actif{background:${N}!important;color:#fff!important}.volet-voir{background:${J}!important;color:${N}!important;border:${b}!important;box-shadow:none!important}
.vap-cadre{border-color:${N}!important}
.ec-tete{background:none!important;border:0!important}.ec-titre{font-size:36px!important;line-height:1!important}.ec-tete{padding-bottom:4px!important}.ec-qui{background:#fff!important;border:1.5px solid ${N}!important;color:${N}!important}
.bonjour-prof{background:#fff!important;border:0!important;border-bottom:2.5px solid ${N}!important;border-radius:0!important;padding-left:0!important;position:relative}.bonjour-prof::after{content:'';position:absolute;right:20px;bottom:-1px;width:104px;height:106px;background:${im('m20')} no-repeat 50% 100%/contain}
.ec-carte{border:${b}!important;border-radius:16px!important;box-shadow:none!important;background:#fff!important}.ec-carte--ajout{border-style:dashed!important}.ec-plus{color:${R}!important}.ec-carte-nom{font-size:26px!important}
.ec-niveau{background:${J}!important;color:${N}!important}.ec-carte:nth-child(2) .ec-niveau{background:${R}!important}.ec-code{color:${N}!important}.ec-code-ouvrir,.ec-maison-btn,.ec-carte-direct{background:#fff!important;border:1.5px solid ${N}!important;color:${N}!important}
.ec-bloc--site{border:${b}!important;border-radius:16px!important;box-shadow:none!important}.ec-bouton{background:${J}!important;color:${N}!important;border:${b}!important;box-shadow:none!important}.ec-bouton--doux{background:#fff!important}.reglage-interrupteur{border:${b}!important;background:#fff!important}
.bonjour-eleve{background:none!important;border:0!important;border-bottom:3px solid ${N}!important;border-radius:0!important;padding:26px 260px 30px 0!important;position:relative;margin-top:10px}
.bonjour-eleve::before{content:'';position:absolute;left:0;right:0;bottom:-3px;height:22px;background:${im('sol')} repeat-x 0 100%/194px 22px}
.bonjour-eleve::after{content:'';position:absolute;right:36px;bottom:-2px;width:176px;height:180px;background:${im('m3')} no-repeat 50% 100%/contain}
.bonjour-eleve-salut{font-size:52px!important;line-height:1!important}.bonjour-eleve-phrase{font-size:19px!important;margin-top:10px!important;color:#566081!important}
.path-section-title{font-size:28px!important}
.path-ouvrir-seance{background:${J}!important;color:${N}!important;border:2.5px solid ${N}!important;border-radius:14px!important;box-shadow:none!important;font-size:19px!important;font-weight:800!important;padding:14px 28px!important;height:auto!important}
.empty-state-msg{border:2px dashed #9aa1b8!important;border-radius:16px!important;color:#566081!important;background:#fff!important}.mes-exos-ajouter{border:${b}!important;color:${N}!important;border-radius:12px!important;box-shadow:none!important}
#game-layer{background:${F}!important}#game-header{background:${F}!important;border-bottom:2.5px solid ${N}!important;backdrop-filter:none!important}
#game-progress-container{background:#fff!important;border:${b}!important}#game-progress-container *{color:${N}!important;text-shadow:none!important}#game-progress-bar{background:${J}!important}
.game-icon-btn{background:#fff!important;border:${b}!important;color:${N}!important;box-shadow:none!important}.game-icon-btn--danger{background:${R}!important}
#game-board{background:${im('sol')} repeat-x 0 calc(100% - 22px)/194px 22px,${im('m3')} no-repeat calc(100% - 60px) calc(100% - 23px)/auto 190px,${im('m4')} no-repeat 50px calc(100% - 23px)/auto 128px,${F}!important}
.game-question{font-size:64px!important}
.bubble{background:#fff!important;border:2.5px solid ${N}!important;border-radius:18px!important;box-shadow:none!important;color:${N}!important;font-weight:800!important}
.btn-hint{background:#fff!important;border:1.5px solid ${N}!important;color:${N}!important;box-shadow:none!important}
@media(max-width:767px){.bonjour-eleve{padding:16px 100px 20px 0!important}.bonjour-eleve::after{width:92px;height:94px;right:2px}.bonjour-eleve-salut{font-size:32px!important}.bonjour-eleve-phrase{font-size:15px!important}.path-section-title{font-size:23px!important}.game-question{font-size:48px!important}#game-board{background:${im('sol')} repeat-x 0 calc(100% - 12px)/150px 17px,${im('m3')} no-repeat calc(100% - 16px) calc(100% - 13px)/auto 110px,${im('m4')} no-repeat 14px calc(100% - 13px)/auto 76px,${F}!important}}`; })();

// ─── B. LA CABANE DE MAMIE JO — le livre « Les huit clés ».
const B = (() => { const N = '#23305c', C = ['#ffd3c9', '#cfe5fb', '#ffedb8', '#cfeeda', '#e4d8f8'], V = ['#ff9d8a', '#8fc7f5', '#ffd977', '#9fdcb4', '#cdb2f0'], b = `2.5px solid ${N}`, o = (n = 4) => `0 ${n}px 0 ${N}`;
  return T({ 'bg-app': '#e3f3fb', 'bg-panel': '#fffdf7', 'bg-hover': '#fff3d1', 'bg-plateau': '#e3f3fb', 'bg-verre': '#fffdf7', 'bg-sidebar': '#fffdf7', 'text-main': N, 'text-muted': '#55618c', 'text-sidebar': N, border: '#c9d3ea', 'border-sidebar': N, primary: N, 'primary-hover': '#17224a', 'primary-texte': N, accent: V[2], 'accent-texte': N }) + `
${corps("'DM Sans'")}body,button,input,select{font-family:'DM Sans'!important}
${TITRES}{font-family:'Baloo 2'!important;font-weight:800!important;letter-spacing:-.01em!important;color:${N}!important}
.title{font-size:26px!important}
body,#app-container,#main-area,#zone-classe,.ec{background-color:#e3f3fb!important}
#top-navbar{background:#fffdf7!important;border-bottom:${b}!important;backdrop-filter:none!important}
.nav-center{background:none!important;gap:6px}
.top-nav-tab{border-radius:14px!important;border:2.5px solid transparent!important;font-weight:700!important;color:${N}!important;box-shadow:none!important}
.top-nav-tab.active{background:${V[2]}!important;border:${b}!important;box-shadow:${o(3)}!important}
.top-nav-tab.tdir:not(.tdir--calme){background:${C[3]}!important;border:${b}!important}.tdir-nb{background:${N}!important}
.role-badge,.score-display{background:${C[4]}!important;border:2px solid ${N}!important;color:${N}!important}.score-display{background:${C[2]}!important}.score-display b{color:${N}!important}.score-display svg{color:#e2702f!important}
#sidebar{border-right:${b}!important}
.tiroir-onglet{border-radius:12px 12px 0 0!important;border:2px solid transparent!important;background:none!important;font-weight:700!important;color:#55618c!important}.tiroir-onglet--actif{background:${C[1]}!important;border-color:${N}!important;color:${N}!important}
.btn-group,#custom-niveau-select,#sidebar-search-input{border:2px solid ${N}!important;background:#fff!important;border-radius:14px!important;box-shadow:none!important}.btn-group .btn-toggle.active{background:${V[2]}!important;border-radius:9px!important;box-shadow:none!important}
#breadcrumb{background:none!important;border:0!important}#breadcrumb-text{font:800 19px 'Baloo 2'!important;color:${N}!important}.rang-fil{border:2px solid ${N}!important;color:${N}!important}
.drill-item{border:${b}!important;border-radius:16px!important;font-weight:700!important;padding-left:50px!important;margin-bottom:0!important;box-shadow:${o(3)}!important;background-repeat:no-repeat!important;background-size:26px!important;background-position:13px 50%!important}#drill-content{gap:9px!important;display:flex;flex-direction:column}
${domaines(i => `background-color:${C[i]}!important;background-image:${ico(i, N)}!important`)}
main>header{background:none!important;border:0!important;backdrop-filter:none!important}.builder-header-label{color:#c04a35!important;font-weight:700}
.path-header-toggle{background:none!important;border:0!important}#path-count-badge{background:${V[0]}!important;color:${N}!important;border:2px solid ${N}}#path-name-input{font-size:30px!important}
.toolbar-icon-btn{border:${b}!important;border-radius:14px!important;box-shadow:${o(3)}!important;color:${N}!important;background:#fffdf7!important}
.toolbar-icon-btn--primary{background:${V[0]}!important}.toolbar-icon-btn--primary *{color:${N}!important}
.prep-mot-btn{background:${C[2]}!important}.prep-ajout{background:${C[3]}!important}.prep-ajout *{color:${N}!important}
#path-container{background:#fffdf7!important;border:${b}!important;border-radius:22px!important}
.path-selection{border:0!important;background:none!important}.path-selection-btn{border:2px solid ${N}!important;border-radius:12px!important;box-shadow:none!important}
.path-step{border:${b}!important;border-radius:16px!important;box-shadow:${o(3)}!important;margin-bottom:10px!important}.path-step::before{display:none!important}
.path-step:nth-of-type(5n+2){background:${C[1]}!important}.path-step:nth-of-type(5n+3){background:${C[2]}!important}.path-step:nth-of-type(5n+4){background:${C[3]}!important}.path-step:nth-of-type(5n+5){background:${C[4]}!important}.path-step:nth-of-type(5n+6){background:${C[0]}!important}
.path-duree,.path-etat{background:${C[3]}!important;border:2px solid ${N}!important;color:${N}!important}
#builder-properties-panel{border-left:${b}!important;background:#fffdf7!important;box-shadow:none!important}
.volet-onglet{border-radius:12px!important;color:#55618c!important;font-weight:700!important;background:none!important}.volet-onglet--actif{background:${C[1]}!important;border:2px solid ${N}!important;color:${N}!important}
.volet-appareil,.volet-petit,.vap-nav,.volet-geste,.volet-replier{border:2px solid ${N}!important;box-shadow:none!important;color:${N}!important}.volet-appareil--actif{background:${V[2]}!important}.volet-voir{background:${V[0]}!important;color:${N}!important;border:${b}!important;box-shadow:${o(3)}!important}
.vap-cadre{border-color:${N}!important}
.ec{background:${im('nuage')} no-repeat 76% 8px/150px,${im('nuage')} no-repeat 60% 40px/90px,#e3f3fb!important}.ec-tete{background:none!important;border:0!important}.ec-titre{font-size:38px!important;line-height:1!important}.ec-qui{background:#fffdf7!important;border:2px solid ${N}!important;color:${N}!important}
.bonjour-prof{background:${C[2]}!important;border:${b}!important;border-radius:18px!important;box-shadow:${o(3)}!important}.bonjour-prof-salut{font-size:21px!important}
.ec-carte{border:${b}!important;border-radius:22px!important;box-shadow:${o(5)}!important}.ec-carte:nth-child(3n+1){background:${C[0]}!important}.ec-carte:nth-child(3n+2){background:${C[1]}!important}.ec-carte--ajout{background:rgba(255,253,247,.6)!important;border-style:dashed!important;box-shadow:none!important}.ec-plus{color:${N}!important}.ec-carte-nom{font-size:30px!important;line-height:1!important}
.ec-niveau{background:#fffdf7!important;border:2px solid ${N};color:${N}!important}.ec-code{color:${N}!important}.ec-code-ouvrir,.ec-carte-direct{background:#fffdf7!important;border:2px solid ${N}!important;color:${N}!important}.ec-maison-btn{background:${C[3]}!important;border:2px solid ${N}!important;color:${N}!important}
.ec-carte .ec-note,.ec-code-eti,.ec-eff{color:${N}!important}
.ec-bloc--site{background:#fffdf7!important;border:${b}!important;border-radius:22px!important;box-shadow:none!important}.ec-h3{font-size:21px!important}.ec-bouton{background:${V[0]}!important;color:${N}!important;border:${b}!important;box-shadow:${o(3)}!important}.ec-bouton--doux{background:#fffdf7!important}.reglage-interrupteur{border:2px solid ${N}!important;background:#fff!important}
body:not(.teacher-mode) #main-area{background:${im('nuage')} no-repeat 88% 270px/150px,${im('nuage')} no-repeat 66% 330px/96px,${im('paysage')} no-repeat 50% 100%/100% auto,#e3f3fb!important}
#view-path,#view-path>*{background:none!important}
.bonjour-eleve{background:${V[2]}!important;border:3px solid ${N}!important;border-radius:24px!important;box-shadow:${o(5)}!important;padding:22px 28px!important}
.bonjour-eleve-salut{font-size:44px!important;line-height:1!important}.bonjour-eleve-phrase{font-size:19px!important;color:${N}!important}
.path-section-title{font-size:30px!important}.path-section-sub{color:#46527c!important}
.path-ouvrir-seance{background:${V[0]}!important;color:${N}!important;border:3px solid ${N}!important;border-radius:18px!important;box-shadow:${o(5)}!important;font:800 23px 'Baloo 2'!important;padding:10px 30px!important;height:auto!important}
.empty-state-msg{border:${b}!important;border-style:dashed!important;border-radius:18px!important;color:${N}!important;background:rgba(255,253,247,.85)!important}.mes-exos-ajouter{border:${b}!important;color:${N}!important;border-radius:14px!important;box-shadow:${o(3)}!important;background:#fffdf7!important}
#game-layer{background:#e3f3fb!important}#game-header{background:#fffdf7!important;border-bottom:${b}!important;backdrop-filter:none!important}
#game-progress-container{background:#fffdf7!important;border:2.5px solid ${N}!important}#game-progress-container *{color:${N}!important;text-shadow:none!important}#game-progress-bar{background:${V[3]}!important}
.game-icon-btn{background:#fffdf7!important;border:2.5px solid ${N}!important;color:${N}!important;box-shadow:none!important}.game-icon-btn--danger{background:${V[0]}!important}
#game-board{background:${im('nuage')} no-repeat 8% 60px/170px,${im('nuage')} no-repeat 90% 110px/130px,${im('paysage')} no-repeat 50% calc(100% + 90px)/100% auto,#e3f3fb!important}
.game-question{font-size:66px!important}
.bubble{border:3px solid ${N}!important;border-radius:24px!important;box-shadow:${o(6)}!important;color:${N}!important;font-family:'Baloo 2'!important;font-weight:800!important;background:#fffdf7!important}
.btn-hint{background:#fffdf7!important;border:2px solid ${N}!important;color:${N}!important;box-shadow:none!important}
@media(max-width:767px){.bonjour-eleve{padding:14px 18px!important}.bonjour-eleve-salut{font-size:31px!important}.bonjour-eleve-phrase{font-size:15px!important}.path-section-title{font-size:25px!important}.game-question{font-size:50px!important}body:not(.teacher-mode) #main-area{background:${im('nuage')} no-repeat 92% 210px/90px,${im('paysage')} no-repeat 100% 100%/760px auto,#e3f3fb!important}#game-board{background:${im('nuage')} no-repeat 10% 40px/100px,${im('nuage')} no-repeat 92% 80px/80px,${im('paysage')} no-repeat 100% 100%/760px auto,#e3f3fb!important}}`; })();

// ─── C. LE CAHIER — les grands carreaux, l'écriture de l'école, le surligneur.
const C = (() => { const E = '#1f3a93', N = '#1c2745', R = '#d8344a', J = '#fff07a', L = 'rgba(112,128,214,', b = '1.5px solid #c8cfe6';
  const seyes = `linear-gradient(90deg,transparent 0 78px,rgba(224,74,92,.55) 78px 80px,transparent 80px),repeating-linear-gradient(0deg,transparent 0 31px,${L}.3) 31px 32px),repeating-linear-gradient(0deg,transparent 0 7px,${L}.1) 7px 8px),repeating-linear-gradient(90deg,transparent 0 31px,${L}.13) 31px 32px),#fff`;
  const sansMarge = seyes.slice(seyes.indexOf('repeating')), surl = `linear-gradient(transparent 52%,${J} 52% 92%,transparent 92%)`;
  return T({ 'bg-app': '#fff', 'bg-panel': '#fff', 'bg-hover': '#fffbd6', 'bg-plateau': '#fff', 'bg-verre': '#fff', 'bg-sidebar': '#f3f0e6', 'text-main': N, 'text-muted': '#56608a', 'text-sidebar': N, border: '#c8cfe6', 'border-sidebar': '#d8d2bd', primary: E, 'primary-hover': '#16296b', 'primary-texte': E, accent: J, 'accent-texte': E }) + `
${corps("Nunito")}body,button,input,select{font-family:Nunito!important}
${TITRES}{font-family:'Playwrite FR Moderne'!important;font-weight:400!important;letter-spacing:0!important;color:${E}!important}
.title{font-size:20px!important;color:${R}!important}
#top-navbar{background:#24346f!important;border:0!important;backdrop-filter:none!important}#top-navbar .title{color:#fff!important}#top-navbar .btn-icon{color:#fff!important}
.nav-center{background:none!important;align-self:flex-end;gap:4px;padding:0!important;height:48px!important;align-items:flex-end!important}
.top-nav-tab{border-radius:12px 12px 0 0!important;border:0!important;font-weight:800!important;color:${N}!important;height:42px!important;box-shadow:none!important;background:#ffd3a8!important}.top-nav-tab:nth-child(2){background:#bfe3c4!important}.top-nav-tab:nth-child(3){background:#f6c6d4!important}.top-nav-tab:nth-child(4){background:#cfe0f7!important}
.top-nav-tab.active{background:#fff!important;color:${E}!important;height:48px!important}
.role-badge,.score-display{background:#fff!important;border:0!important;color:${N}!important}.score-display b{color:${R}!important}.score-display svg{color:${R}!important}
#sidebar{background:#f3f0e6!important;border-right:1px solid #d8d2bd!important}
.tiroir-onglet{border:0!important;background:none!important;font-weight:800!important;color:#6b6a58!important}.tiroir-onglet--actif{background:#fff!important;color:${E}!important;border-radius:10px 10px 0 0!important}
.btn-group,#custom-niveau-select,#sidebar-search-input{border:1.5px solid #cfc8b0!important;background:#fff!important;border-radius:8px!important;box-shadow:none!important}.btn-group .btn-toggle.active{background:${J}!important;box-shadow:none!important}
#breadcrumb{background:none!important;border:0!important}#breadcrumb-text{font-weight:800;color:${N}!important}.rang-fil{border:1.5px solid #cfc8b0!important;color:${E}!important}
.drill-item{border:0!important;border-radius:4px!important;font-weight:800!important;background:#fff!important;box-shadow:0 2px 5px rgba(60,50,10,.13)!important;padding-left:24px!important}
${domaines(i => `border-left:9px solid ${['#f2a44c', '#5fb37a', '#e2698b', '#5b8fe0', '#a07bd6'][i]}!important`)}
#main-area,#builder-view,#builder-center-col{background:${sansMarge}!important}#builder-view,#builder-center-col{background:none!important}
main>header{background:none!important;border:0!important;backdrop-filter:none!important}.builder-header-label{color:${R}!important;font-weight:800}
.path-header-toggle{background:none!important;border:0!important}#path-count-badge{background:none!important;border:2px solid ${R}!important;color:${R}!important}#path-name-input{font-size:24px!important;background:${surl}!important;line-height:1.7!important;height:46px!important}
.toolbar-icon-btn{border:${b}!important;border-radius:10px!important;box-shadow:0 2px 4px rgba(30,40,90,.12)!important;color:${E}!important;background:#fff!important}
.toolbar-icon-btn--primary{background:${E}!important;color:#fff!important}.toolbar-icon-btn--primary *{color:#fff!important}
.prep-mot-btn{background:#fff6a8!important;border:0!important;border-radius:2px!important;transform:rotate(-1.2deg);box-shadow:0 3px 7px rgba(90,80,10,.25)!important}.prep-ajout{border:0!important;background:none!important;box-shadow:none!important}
#path-container{background:rgba(255,255,255,.75)!important;border:${b}!important;border-radius:6px!important}
.path-selection{border:0!important;background:none!important}.path-selection-btn{border:${b}!important;border-radius:8px!important;box-shadow:none!important}
.path-step{border:${b}!important;border-left:8px solid #5b8fe0!important;border-radius:4px!important;background:#fff!important;box-shadow:0 2px 6px rgba(30,40,90,.12)!important}.path-step::before{display:none!important}.path-step--ouvert{background:#fffde0!important}
.path-duree,.path-etat{background:#e4f5e6!important;color:#1f6b3a!important}
#builder-properties-panel{border-left:${b}!important;background:#fff!important;box-shadow:none!important}.volet-h{font-size:17px!important;line-height:1.7!important}
.volet-onglet{color:#56608a!important;font-weight:800!important;background:none!important}.volet-onglet--actif{background:${J}!important;border-radius:4px!important;color:${E}!important}
.volet-voir{background:${E}!important}.volet-appareil--actif{background:${E}!important}
.ec{background:${sansMarge}!important}.ec-tete{background:none!important;border:0!important}.ec-titre{font-size:27px!important;line-height:1.7!important;background:${surl}!important;padding:0 6px!important}
.bonjour-prof{background:#fff!important;border:${b}!important;border-left:4px solid ${R}!important;border-radius:4px!important}.bonjour-prof-salut{font-size:15px!important}
.ec-carte{border:0!important;border-radius:5px 16px 16px 5px!important;box-shadow:0 3px 10px rgba(30,40,90,.22),inset 12px 0 0 #4a72cf!important;background:#fff!important;padding-left:28px!important}.ec-carte:nth-child(2){box-shadow:0 3px 10px rgba(30,40,90,.22),inset 12px 0 0 ${R}!important}.ec-carte--ajout{box-shadow:none!important;border:2px dashed #9aa6d2!important}.ec-carte-nom{font-size:21px!important;line-height:1.5!important}
.ec-niveau{background:${J}!important;color:${N}!important;border-radius:3px!important}
.ec-bloc--site{border:${b}!important;border-radius:6px!important;box-shadow:none!important}.ec-h3{font-size:16px!important;line-height:1.7!important}.ec-bouton{background:${E}!important;color:#fff!important}.ec-bouton--doux{background:#fff!important;color:${E}!important}
body:not(.teacher-mode) #main-area{background:${seyes}!important}#view-path,#view-path>*{background:none!important}#student-path-container{padding-left:110px!important}
.bonjour-eleve{background:none!important;border:0!important;padding:0!important}.bonjour-eleve-salut{font-size:36px!important;line-height:64px!important;background:${surl}!important;display:inline-block;padding:0 14px!important}.bonjour-eleve-phrase{font-size:19px!important;line-height:32px!important;color:${N}!important}
.path-section-title{font-size:23px!important;line-height:48px!important;text-decoration:underline;text-decoration-color:${R};text-decoration-thickness:2px;text-underline-offset:9px}
.path-ouvrir-seance{background:${E}!important;color:#fff!important;border-radius:10px!important;font-size:18px!important;font-weight:800!important;box-shadow:0 4px 0 #12235c!important}
.empty-state-msg{border:1.5px dashed #9aa6d2!important;border-radius:6px!important;background:rgba(255,255,255,.8)!important;color:${N}!important}.mes-exos-ajouter{border:1.5px solid ${E}!important;color:${E}!important;box-shadow:none!important}
#game-layer{background:#fff!important}#game-header{background:#24346f!important;border:0!important;backdrop-filter:none!important}#game-title{color:#fff!important;font-size:17px!important}
#game-progress-container{background:#fff!important}#game-progress-container *{color:${N}!important;text-shadow:none!important}#game-progress-bar{background:${J}!important}
#game-board{background:${seyes}!important}.game-question{font-size:50px!important;line-height:1.9!important;background:${surl}!important;padding:0 22px!important}
.bubble{background:#fff!important;border:2px solid ${E}!important;border-radius:10px!important;box-shadow:0 3px 8px rgba(30,40,90,.2)!important;color:${E}!important;font-family:'Playwrite FR Moderne'!important;font-weight:400!important}
.btn-hint{background:#fff6a8!important;border:0!important;border-radius:3px!important;color:${N}!important;box-shadow:0 2px 5px rgba(90,80,10,.25)!important}
@media(max-width:767px){.nav-center{height:auto!important}body:not(.teacher-mode) #main-area,#game-board{background:${seyes.replace('78px,rgba', '30px,rgba').replace('78px 80px', '30px 32px').replace('80px)', '32px)')}!important}#student-path-container{padding-left:46px!important}.bonjour-eleve-salut{font-size:24px!important;line-height:48px!important}.bonjour-eleve-phrase{font-size:16px!important}.path-section-title{font-size:18px!important}.game-question{font-size:36px!important}}`; })();

// ─── D. CIEL DE NUIT — les couvertures d'« Une page, un monde ».
const D = (() => { const O = '#f6c95a', T1 = '#f5efe0', G = '#aeb9e4', b = '1px solid rgba(174,185,228,.28)', P = 'rgba(255,255,255,.065)', ciel = 'radial-gradient(120% 90% at 50% 100%,#33407f 0,#1b2559 45%,#0d1433 100%)';
  return T({ 'bg-app': '#111a40', 'bg-panel': '#1c2656', 'bg-hover': '#2a3570', 'bg-plateau': '#1b2559', 'bg-verre': '#111a40', 'bg-sidebar': '#131c45', 'text-main': T1, 'text-muted': G, 'text-sidebar': T1, 'text-sidebar-muted': G, border: 'rgba(174,185,228,.28)', 'border-sidebar': 'rgba(174,185,228,.28)', primary: O, 'primary-hover': '#ffdc7e', 'primary-texte': O, accent: O, 'accent-texte': O, 'success-texte': '#8fe3b4', 'warning-texte': O, 'danger-texte': '#ff9d9d' }) + `
${corps("'DM Sans'")}body,button,input,select{font-family:'DM Sans'!important;color:${T1}}
${TITRES}{font-family:Fraunces!important;font-weight:800!important;letter-spacing:-.02em!important;color:${T1}!important}
.title{font-size:23px!important;color:${O}!important}
body,#app-container{background:${ciel} fixed!important}#main-area,#zone-classe,#builder-view,#builder-center-col{background:none!important}
#app-container{isolation:isolate}#app-container::before{content:'';position:absolute;inset:0;z-index:-1;background:${im('etoiles')} 0 0/1366px;pointer-events:none}
#app-body{position:relative}
#top-navbar{background:rgba(13,20,51,.82)!important;border-bottom:${b}!important}
.nav-center--prof{background:rgba(255,255,255,.07)!important}
.top-nav-tab{color:${G}!important;background:none!important;border:0!important;box-shadow:none!important}.top-nav-tab.active{background:${O}!important;color:#141c45!important}
.top-nav-tab.tdir:not(.tdir--calme){background:rgba(143,227,180,.16)!important}.tdir-nb{background:#8fe3b4!important;color:#0d1433!important}
.role-badge,.score-display,.btn-icon{background:rgba(255,255,255,.08)!important;border:0!important;color:${T1}!important}.btn-icon{background:none!important}.role-badge-point{background:${O}!important}.score-display b,.score-display svg{color:${O}!important}
#sidebar{background:rgba(13,20,51,.55)!important;border-right:${b}!important}
.tiroir-onglet{border:0!important;background:none!important;color:${G}!important}.tiroir-onglet--actif{color:${O}!important;border-bottom:2px solid ${O}!important;border-radius:0!important}
.btn-group,#custom-niveau-select,#sidebar-search-input{border:${b}!important;background:${P}!important;color:${T1}!important;box-shadow:none!important}.btn-group .btn-toggle.active{background:${O}!important;color:#141c45!important;box-shadow:none!important}
#breadcrumb{background:none!important;border:0!important}#breadcrumb-text{color:${G}!important}.rang-fil{background:none!important;border:${b}!important;color:${O}!important}
.drill-item{background-color:${P}!important;border:${b}!important;border-radius:14px!important;color:${T1}!important;padding-left:48px!important;box-shadow:none!important;background-repeat:no-repeat!important;background-size:24px!important;background-position:13px 50%!important}
${domaines(i => `background-image:${ico(i, O, 1.7)}!important`)}
main>header{background:none!important;border:0!important;backdrop-filter:none!important}.builder-header-label{color:${O}!important}
.path-header-toggle{background:none!important;border:0!important}#path-count-badge{background:${O}!important;color:#141c45!important}#path-name-input{font-size:28px!important;background:none!important}
.toolbar-icon-btn{background:${P}!important;border:${b}!important;color:${T1}!important;box-shadow:none!important}.toolbar-icon-btn *{color:inherit!important}.toolbar-icon-btn--primary{background:${O}!important;color:#141c45!important}
.prep-mot-btn{border:1px dashed ${O}!important;color:${O}!important}.prep-ajout{border:0!important;color:${O}!important;background:none!important}
#path-container{background:rgba(13,20,51,.35)!important;border:${b}!important;border-radius:20px!important}
.path-selection{border:0!important;background:none!important}.path-selection-btn{background:${P}!important;border:${b}!important;color:${T1}!important;box-shadow:none!important}
.path-step{background:${P}!important;border:${b}!important;border-left:4px solid ${O}!important;border-radius:14px!important;box-shadow:none!important}.path-step::before{display:none!important}.path-step--ouvert{background:rgba(246,201,90,.12)!important}
.path-duree,.path-etat{background:rgba(143,227,180,.16)!important;border:0!important;color:#8fe3b4!important}
#builder-properties-panel{background:rgba(13,20,51,.55)!important;border-left:${b}!important;box-shadow:none!important}
.volet-onglet{background:none!important;color:${G}!important}.volet-onglet--actif{background:rgba(246,201,90,.16)!important;color:${O}!important}
.volet-appareil,.volet-petit,.vap-nav,.volet-geste,.volet-replier{background:${P}!important;border:${b}!important;color:${T1}!important;box-shadow:none!important}.volet-appareil--actif,.volet-voir{background:${O}!important;color:#141c45!important}
.volet-corps .vap-cadre{border-color:#0a0f28!important}
.ec{background:${im('lune')} no-repeat calc(100% - 60px) 128px/210px,none!important}.ec-tete{background:none!important;border:0!important}.ec-titre{font-size:36px!important;line-height:1.05!important}.ec-qui{background:rgba(255,255,255,.08)!important;color:${T1}!important}
.bonjour-prof{background:none!important;border:0!important;padding-left:0!important}.bonjour-prof-salut{color:${O}!important;font-size:22px!important}.bonjour-prof-phrase{color:${G}!important}
.ec-carte{background:rgba(28,38,86,.86)!important;border:${b}!important;border-radius:20px!important;box-shadow:none!important}.ec-carte--ajout{background:none!important;border-style:dashed!important}.ec-carte-nom{font-size:27px!important}
.ec-niveau{background:${O}!important;color:#141c45!important}.ec-code{color:${O}!important}.ec-code-ouvrir{background:none!important;border:1px solid ${O}!important;color:${O}!important}.ec-maison-btn,.ec-carte-direct{background:rgba(143,227,180,.14)!important;border:1px solid rgba(143,227,180,.5)!important;color:#8fe3b4!important}
.ec-bloc--site{background:rgba(28,38,86,.86)!important;border:${b}!important;border-radius:20px!important;box-shadow:none!important}.ec-bouton{background:${O}!important;color:#141c45!important}.ec-bouton--doux{background:none!important;border:1px solid ${O}!important;color:${O}!important}.reglage-interrupteur{background:rgba(255,255,255,.06)!important;border:${b}!important;color:${T1}!important}
#view-path,#view-path>*{background:none!important}
.bonjour-eleve{background:none!important;border:0!important;padding:22px 280px 26px 0!important;position:relative}.bonjour-eleve::after{content:'';position:absolute;right:10px;top:-20px;width:230px;height:230px;background:${im('lune')} no-repeat 50%/contain;filter:drop-shadow(0 0 40px rgba(246,220,150,.35))}
.bonjour-eleve-salut{font-size:62px!important;line-height:1!important;font-weight:900!important}.bonjour-eleve-phrase{font-size:20px!important;margin-top:12px!important;color:${G}!important}
.path-section-title{font-size:31px!important;color:${O}!important}.path-section-sub{color:${G}!important}
.path-ouvrir-seance{background:${O}!important;color:#141c45!important;border-radius:99px!important;font-size:19px!important;font-weight:800!important;padding:14px 32px!important;height:auto!important;box-shadow:0 0 34px rgba(246,201,90,.35)!important}
.empty-state-msg{background:rgba(255,255,255,.05)!important;border:1px dashed rgba(174,185,228,.5)!important;border-radius:16px!important;color:${T1}!important}.mes-exos-ajouter{background:none!important;border:1px solid ${O}!important;color:${O}!important;border-radius:99px!important;box-shadow:none!important}
#game-layer{background:${ciel}!important}#game-header{background:rgba(13,20,51,.82)!important;border-bottom:${b}!important}
#game-progress-container{background:rgba(255,255,255,.12)!important}#game-progress-container *{color:${T1}!important;text-shadow:none!important}#game-progress-bar{background:${O}!important}
.game-icon-btn{background:rgba(255,255,255,.09)!important;border:0!important;color:${T1}!important;box-shadow:none!important}.game-icon-btn--danger{background:rgba(255,130,130,.22)!important;color:#ffb3b3!important}
#game-board{background:${im('etoiles')} 0 0/1366px,${im('lune')} no-repeat calc(100% + 60px) calc(100% + 70px)/330px,none!important}
.game-question{font-size:72px!important;font-weight:900!important}
.bubble{background:rgba(255,255,255,.08)!important;border:2px solid ${O}!important;border-radius:22px!important;box-shadow:none!important;color:${T1}!important;font-family:Fraunces!important;font-weight:800!important}
.btn-hint{background:rgba(255,255,255,.09)!important;border:0!important;color:${T1}!important;box-shadow:none!important}
@media(max-width:767px){.bonjour-eleve{padding:12px 104px 14px 0!important}.bonjour-eleve::after{width:96px;height:96px;right:0;top:4px}.bonjour-eleve-salut{font-size:36px!important}.bonjour-eleve-phrase{font-size:15px!important}.path-section-title{font-size:25px!important}.game-question{font-size:52px!important}#game-board{background:${im('etoiles')} 0 0/1366px,${im('lune')} no-repeat calc(100% + 40px) calc(100% + 40px)/190px,none!important}}`; })();

// ─── E. L'ÉPURÉ — très grandes lettres, du noir, une seule couleur.
const E = (() => { const N = '#0c0c0d', R = '#ff4a1c', G = '#6a6a70', L = '#e4e4e6';
  return T({ 'bg-app': '#fff', 'bg-panel': '#fff', 'bg-hover': '#f4f4f5', 'bg-plateau': '#fff', 'bg-verre': '#fff', 'bg-sidebar': '#fff', 'text-main': N, 'text-muted': G, 'text-sidebar': N, border: L, 'border-sidebar': L, primary: N, 'primary-hover': '#333', 'primary-texte': N, accent: R, 'accent-texte': '#c8330c' }) + `
${corps("Inter")}body,button,input,select{font-family:Inter!important}
${TITRES}{font-family:'Inter Display',Inter!important;font-weight:700!important;letter-spacing:-.045em!important;color:${N}!important}
.title{font-size:22px!important}
#top-navbar{background:#fff!important;border-bottom:1px solid ${N}!important;backdrop-filter:none!important}
.nav-center{background:none!important;gap:14px}
.top-nav-tab{background:none!important;border:0!important;box-shadow:none!important;border-radius:0!important;color:${G}!important;font-weight:600!important;height:60px!important;margin-block:-12px;border-bottom:4px solid transparent!important}.top-nav-tab svg{display:none}.top-nav-tab.active{color:${N}!important;border-bottom-color:${R}!important}
.top-nav-tab.tdir:not(.tdir--calme){background:none!important;color:${N}!important}.tdir-nb{background:${R}!important;color:${N}!important}.tdir-point{background:${R}!important}
.role-badge,.score-display{background:none!important;border:0!important;color:${G}!important}.role-badge-point{background:${R}!important}.score-display b{color:${N}!important}.score-display svg{color:${R}!important}
#sidebar{border-right:1px solid ${L}!important;box-shadow:none!important}
.tiroir-onglet{border:0!important;background:none!important;color:${G}!important}.tiroir-onglet--actif{color:${N}!important;font-weight:700!important}
.btn-group,#custom-niveau-select,#sidebar-search-input{border:0!important;background:#f4f4f5!important;border-radius:8px!important;box-shadow:none!important}.btn-group .btn-toggle.active{background:${N}!important;color:#fff!important;box-shadow:none!important}
#breadcrumb{background:none!important;border:0!important}.rang-fil{border:0!important;color:${N}!important;text-decoration:underline;text-underline-offset:4px}
.drill-item{border:0!important;border-bottom:1px solid ${L}!important;border-radius:0!important;background:none!important;box-shadow:none!important;font-size:17px!important;font-weight:600!important;letter-spacing:-.02em;padding-inline:0!important;height:58px}
main>header{display:none!important}
.path-header-toggle{background:none!important;border:0!important}#path-count-badge{background:none!important;color:${R}!important;font-size:20px!important}#path-name-input{font-size:36px!important;height:48px!important;width:330px!important}
.toolbar-icon-btn{border:1px solid ${L}!important;border-radius:99px!important;box-shadow:none!important;background:#fff!important;color:${N}!important}.toolbar-icon-btn--primary{background:${N}!important;border-color:${N}!important;color:#fff!important}.toolbar-icon-btn--primary *{color:#fff!important}#btn-donner-classe{border-radius:99px 0 0 99px!important}.donner-fleche{border-radius:0 99px 99px 0!important}
.prep-mot-btn{border:1px solid ${L}!important;background:#fff!important}.prep-ajout{border:0!important;background:none!important}
#path-container{background:none!important;border:0!important;padding-inline:0!important}
.path-selection{border:0!important;background:none!important;padding-inline:0!important}.path-selection-btn{border:0!important;background:#f4f4f5!important;box-shadow:none!important;border-radius:8px!important}
.path-step{border:0!important;border-top:1px solid ${L}!important;border-radius:0!important;background:none!important;box-shadow:none!important;margin:0!important;padding-block:8px!important}.path-step::before{display:none!important}.path-step--ouvert{border-top:2px solid ${N}!important}
.path-duree,.path-etat{background:none!important;border:0!important;color:${N}!important;font-weight:700!important;padding-inline:0!important}
#builder-properties-panel{border-left:1px solid ${L}!important;box-shadow:none!important}.volet-h{font-size:22px!important}
.volet-onglet{background:none!important;color:${G}!important;padding-inline:0 14px!important}.volet-onglet--actif{color:${N}!important;text-decoration:underline;text-decoration-color:${R};text-decoration-thickness:3px;text-underline-offset:8px}
.volet-appareil,.volet-petit,.vap-nav,.volet-geste,.volet-replier{border:0!important;background:#f4f4f5!important;box-shadow:none!important}.volet-appareil--actif,.volet-voir{background:${N}!important;color:#fff!important}
.ec-tete{background:none!important;border:0!important;padding-top:34px!important}.ec-titre{font-size:60px!important;line-height:.95!important}.ec-sous{margin-top:10px!important}.ec-qui{background:none!important}
.bonjour-prof{background:none!important;border:0!important;border-top:1px solid ${N}!important;border-radius:0!important;padding:16px 0 4px!important}.bonjour-prof-salut{font-size:19px!important}
.ec-carte{border:0!important;border-radius:14px!important;box-shadow:none!important;background:#f4f4f5!important}.ec-carte--ajout{background:none!important;border:1px solid ${L}!important}.ec-plus{color:${R}!important}.ec-carte-nom{font-size:42px!important;line-height:1!important}
.ec-niveau{display:none}.ec-code{color:${N}!important}.ec-code-ouvrir,.ec-maison-btn,.ec-carte-direct{background:#fff!important;border:0!important;color:${N}!important}
.ec-bloc--site{border:0!important;border-top:1px solid ${L}!important;border-radius:0!important;box-shadow:none!important;padding-inline:0!important}.ec-h3{font-size:22px!important}.ec-bouton{background:${N}!important;color:#fff!important;border-radius:99px!important}.ec-bouton--doux{background:#f4f4f5!important;color:${N}!important;border:0!important}.reglage-interrupteur{border:0!important;background:#f4f4f5!important}
.bonjour-eleve{background:none!important;border:0!important;padding:26px 0 30px!important;border-bottom:1px solid ${N}!important;border-radius:0!important}.bonjour-eleve-salut{font-size:104px!important;line-height:.92!important;letter-spacing:-.06em!important}.bonjour-eleve-phrase{font-size:20px!important;margin-top:20px!important;color:${G}!important}
.path-section-title{font-size:36px!important}
.path-ouvrir-seance{background:${R}!important;color:${N}!important;border:0!important;border-radius:99px!important;font-size:19px!important;font-weight:700!important;padding:18px 34px!important;height:auto!important;box-shadow:none!important}
.empty-state-msg{border:0!important;background:#f4f4f5!important;border-radius:12px!important}.mes-exos-ajouter{border:0!important;background:${N}!important;color:#fff!important;border-radius:99px!important;box-shadow:none!important}
#game-layer{background:#fff!important}#game-header{background:#fff!important;border-bottom:1px solid ${N}!important;backdrop-filter:none!important}
#game-progress-container{background:#f4f4f5!important}#game-progress-container *{color:${N}!important;text-shadow:none!important}#game-progress-bar{background:${R}!important}
.game-icon-btn{background:none!important;border:0!important;color:${N}!important;box-shadow:none!important}.game-icon-btn--danger{background:${N}!important;color:#fff!important}
#game-board{background:#fff!important}.game-question{font-size:132px!important;line-height:1!important;letter-spacing:-.06em!important}
.bubble{background:#f4f4f5!important;border:0!important;border-radius:20px!important;box-shadow:none!important;color:${N}!important;font-size:46px!important;font-weight:700!important}
.btn-hint{background:none!important;border:0!important;color:${G}!important;box-shadow:none!important;text-decoration:underline;text-underline-offset:5px}
@media(max-width:767px){.bonjour-eleve{padding:10px 0 18px!important}.bonjour-eleve-salut{font-size:52px!important}.bonjour-eleve-phrase{font-size:16px!important;margin-top:12px!important}.path-section-title{font-size:28px!important}.game-question{font-size:74px!important}.top-nav-tab{height:auto!important;margin:0}.top-nav-tab svg{display:block}}`; })();

// ─── F. LES GRANDS APLATS — une couleur franche par domaine et par classe, la police d'aujourd'hui.
const F = (() => { const C = ['#6a3df0', '#ff7a33', '#00a37a', '#f0408a', '#1f7bff'], N = '#17142b', X = '#c9f24d';
  return T({ 'bg-app': '#f4f1ff', 'bg-panel': '#fff', 'bg-hover': '#ece6ff', 'bg-plateau': '#f4f1ff', 'bg-verre': '#fff', 'bg-sidebar': '#fff', 'text-main': N, 'text-muted': '#5d5878', 'text-sidebar': N, border: '#ddd6f3', 'border-sidebar': '#ddd6f3', primary: C[0], 'primary-hover': '#5228d0', 'primary-texte': '#5a2fe0', accent: X, 'accent-texte': N }) + `
${TITRES}{font-weight:800!important;letter-spacing:-.025em!important}
#top-navbar{background:${C[0]}!important;border:0!important;backdrop-filter:none!important}#top-navbar .title{color:#fff!important}#top-navbar .btn-icon{color:#fff!important;background:none!important;border:0!important}
.nav-center--prof{background:rgba(255,255,255,.14)!important}.top-nav-tab{color:#fff!important;background:none!important;border:0!important;box-shadow:none!important}.top-nav-tab.active{background:${X}!important;color:${N}!important}
.top-nav-tab.tdir:not(.tdir--calme){background:#fff!important;color:${N}!important}
.role-badge{background:rgba(255,255,255,.18)!important;border:0!important;color:#fff!important}.role-badge-point{background:${X}!important}.score-display{background:#fff!important;border:0!important}
#sidebar{border:0!important}
.tiroir-onglet{border:0!important;background:none!important;font-weight:700!important}.tiroir-onglet--actif{background:#ece6ff!important;border-radius:12px!important;color:#5a2fe0!important}
.btn-group,#custom-niveau-select,#sidebar-search-input{border:0!important;background:#f4f1ff!important;border-radius:12px!important;box-shadow:none!important}
#breadcrumb{background:none!important;border:0!important}#breadcrumb-text{font-weight:700}.rang-fil{border:0!important;background:#ece6ff!important}
#drill-content{gap:8px!important;display:flex;flex-direction:column}.drill-item{border:0!important;border-radius:16px!important;color:#fff!important;font-weight:700!important;height:62px;padding-left:56px!important;box-shadow:none!important;background-repeat:no-repeat!important;background-size:30px!important;background-position:14px 50%!important}.drill-item *{color:#fff!important}
${domaines(i => `background-color:${['#6a3df0', '#c2480c', '#007f5f', '#cf2470', '#1766dd'][i]}!important;background-image:${ico(i, '#fff')}!important`)}
main>header{background:none!important;border:0!important;backdrop-filter:none!important}
.path-header-toggle{background:none!important;border:0!important}#path-name-input{font-size:30px!important}#path-count-badge{background:${X}!important;color:${N}!important}
.toolbar-icon-btn{border:0!important;border-radius:14px!important;box-shadow:none!important;background:#fff!important;color:${N}!important}.toolbar-icon-btn--primary{background:${C[0]}!important;color:#fff!important}.toolbar-icon-btn--primary *{color:#fff!important}.prep-mot-btn{background:#ffe08a!important}.prep-ajout{background:#ece6ff!important}
#path-container{background:none!important;border:0!important;padding-inline:0!important}.path-selection{border:0!important;background:none!important;padding-inline:0!important}.path-selection-btn{border:0!important;box-shadow:none!important;border-radius:12px!important}
.path-step{border:0!important;border-radius:16px!important;box-shadow:none!important;background:#fff!important;border-left:14px solid ${C[4]}!important}.path-step::before{display:none!important}.path-step:nth-of-type(4){border-left-color:${C[1]}!important}.path-step:nth-of-type(5){border-left-color:${C[1]}!important}
.path-duree,.path-etat{background:#d5f5e6!important;color:#04603f!important;border:0!important}
#builder-properties-panel{border:0!important;box-shadow:none!important}.volet-onglet{background:none!important}.volet-onglet--actif{background:#ece6ff!important}
.volet-appareil,.volet-petit,.vap-nav,.volet-geste,.volet-replier{border:0!important;background:#f4f1ff!important;box-shadow:none!important}.volet-appareil--actif,.volet-voir{background:${C[0]}!important;color:#fff!important}
.ec{background:#f4f1ff!important}.ec-tete{background:none!important;border:0!important}.ec-titre{font-size:40px!important;line-height:1!important}.ec-qui{background:#fff!important}
.bonjour-prof{background:${X}!important;border:0!important;border-radius:16px!important}.bonjour-prof *{color:${N}!important}
.ec-carte{border:0!important;border-radius:24px!important;box-shadow:none!important}.ec-carte:nth-child(3n+1){background:#c2480c!important}.ec-carte:nth-child(3n+2){background:#007f5f!important}.ec-carte:not(.ec-carte--ajout) :is(.ec-carte-nom,.ec-note,.ec-note b,.ec-code-eti,.ec-code,.ec-eff,.ec-carte-jeter){color:#fff!important}.ec-carte--ajout{background:#e2d9ff!important}.ec-carte-nom{font-size:36px!important;line-height:1!important}
.ec-niveau{background:rgba(255,255,255,.22)!important;color:#fff!important}.ec-code-ouvrir,.ec-carte-direct{background:#fff!important;border:0!important;color:${N}!important}.ec-maison-btn{background:${X}!important;border:0!important;color:${N}!important}
.ec-bloc--site{border:0!important;border-radius:24px!important;box-shadow:none!important}.reglage-interrupteur{border:0!important}
.bonjour-eleve{background:${C[0]}!important;border:0!important;border-radius:28px!important;padding:34px 36px!important;position:relative;overflow:hidden}.bonjour-eleve::after{content:'';position:absolute;right:-30px;top:-60px;width:460px;height:320px;background:radial-gradient(circle at 78% 34%,${X} 0 84px,transparent 85px),radial-gradient(circle at 42% 74%,#ff7a33 0 66px,transparent 67px),conic-gradient(from 135deg at 60% 20%,#f0408a 0 90deg,transparent 0) 0 0/52% 60% no-repeat}
.bonjour-eleve-salut{font-size:56px!important;line-height:1!important;color:#fff!important;position:relative;z-index:1}.bonjour-eleve-phrase{font-size:20px!important;margin-top:10px!important;color:#e9e2ff!important;position:relative;z-index:1}
.path-section-title{font-size:31px!important}
.path-ouvrir-seance{background:${X}!important;color:${N}!important;border:0!important;border-radius:18px!important;font-size:20px!important;font-weight:800!important;padding:16px 32px!important;height:auto!important;box-shadow:none!important}
.empty-state-msg{border:0!important;border-radius:18px!important;color:#5d5878!important}.mes-exos-ajouter{border:0!important;border-radius:14px!important;box-shadow:none!important;background:#e2d9ff!important;color:#4a22c8!important}
#game-layer{background:#f4f1ff!important}#game-header{background:${C[0]}!important;border:0!important;backdrop-filter:none!important}#game-title{color:#fff!important}
#game-progress-container{background:rgba(255,255,255,.2)!important}#game-progress-container *{text-shadow:none!important}#game-progress-bar{background:${X}!important}
.game-icon-btn{background:rgba(255,255,255,.18)!important;border:0!important;color:#fff!important;box-shadow:none!important}.game-icon-btn--danger{background:#fff!important;color:#c2185b!important}
#game-board{background:radial-gradient(circle at 99% 104%,${X} 0 190px,transparent 191px),radial-gradient(circle at 86% 106%,#ff7a33 0 110px,transparent 111px),conic-gradient(from 45deg at 0 100%,#f0408a 0 45deg,transparent 0) 0 100%/230px 230px no-repeat,#f4f1ff!important}
.game-question{font-size:84px!important}
.bubble{border:0!important;border-radius:26px!important;box-shadow:none!important;color:#fff!important;font-weight:800!important;background:${C[0]}!important}
.btn-hint{background:#e2d9ff!important;border:0!important;color:#4a22c8!important;box-shadow:none!important}
@media(max-width:767px){.bonjour-eleve{padding:20px 20px!important}.bonjour-eleve::after{right:-190px;top:-70px;opacity:.95}.bonjour-eleve-salut{font-size:34px!important}.bonjour-eleve-phrase{font-size:15px!important;max-width:78%}.path-section-title{font-size:25px!important}.game-question{font-size:58px!important}}`; })();

// ─── SUITE : le pavé, la taille des questions, et des décors qui ne passent jamais derrière un bouton.
export const pave = (fond, bord, touche, texte, ok, okTexte, ecran, ecranTexte, R, omb = 'none') => `.numpad-device{background:${fond}!important;border:${bord}!important;border-radius:${R + 8}px!important;box-shadow:none!important}.numpad-key{background:${touche}!important;border:${bord}!important;border-radius:${R}px!important;color:${texte}!important;box-shadow:${omb}!important;text-shadow:none!important}.numpad-key--ok{background:${ok}!important;color:${okTexte}!important}.numpad-screen{background:${ecran}!important;border-radius:${R}px!important;box-shadow:none!important}.numpad-value,.numpad-unit{color:${ecranTexte}!important}.numpad-caret{background:${ecranTexte}!important}`;
export const q = (z, t) => `.game-question{font-size:${z}px!important;line-height:1.15!important}@media(max-width:767px){.game-question{font-size:${t}px!important}}`, tel = (c) => `@media(max-width:767px){${c}}`;
const SUITE = {
  A: q(40, 27) + pave('#fff', '2px solid #1b2440', '#fff', '#1b2440', '#ffd23f', '#1b2440', '#1b2440', '#fff', 12) + `#game-board{background:${im('sol')} repeat-x 0 calc(100% - 16px)/170px 19px,${im('m3')} no-repeat calc(100% - 6px) calc(100% - 17px)/auto 116px,${im('m4')} no-repeat 26px calc(100% - 17px)/auto 96px,#fffefb!important}` + tel(`#game-board{background:#fffefb!important}`),
  B: q(42, 28) + pave('#fffdf7', '2.5px solid #23305c', '#fff', '#23305c', '#ff9d8a', '#23305c', '#23305c', '#fff', 14, '0 3px 0 #23305c') + `#game-board{background:${im('nuage')} no-repeat 1.5% 40px/130px,${im('nuage')} no-repeat 98.5% 70px/110px,${im('pre')} no-repeat 50% 100%/100% auto,#e3f3fb!important}` + `@media(min-width:768px){.bonjour-eleve{background:${im('vitrine')} no-repeat 100% 100%/auto 100%,#ffd977!important;padding:34px 34px 42px!important}.bonjour-eleve-salut{font-size:52px!important}body:not(.teacher-mode) #main-area{background:${im('nuage')} no-repeat 90% 300px/150px,${im('nuage')} no-repeat 68% 340px/96px,${im('pre')} no-repeat 50% calc(100% + 24px)/100% auto,#e3f3fb!important}}` + tel(`#game-board{background:${im('pre')} no-repeat 0 100%/900px auto,#e3f3fb!important}body:not(.teacher-mode) #main-area{background:${im('paysage')} no-repeat 92% 100%/640px auto,#e3f3fb!important}`),
  C: q(36, 24) + `.game-question{line-height:1.8!important}` + pave('#fff', '1.5px solid #c8cfe6', '#fff', '#1f3a93', '#1f3a93', '#fff', '#fffbd6', '#1f3a93', 8, '0 2px 4px rgba(30,40,90,.12)'),
  D: q(46, 29) + pave('rgba(13,20,51,.7)', '1px solid rgba(174,185,228,.28)', 'rgba(255,255,255,.08)', '#f5efe0', '#f6c95a', '#141c45', 'rgba(0,0,0,.35)', '#f6c95a', 14) + `#game-board{background:${im('etoiles')} 0 0/1366px,${im('lune')} no-repeat calc(100% + 78px) calc(100% + 78px)/200px,none!important}` + tel(`#game-board{background:${im('etoiles')} 0 0/1366px,none!important}.bonjour-eleve-salut{font-size:33px!important}.bonjour-eleve{padding-right:92px!important}.bonjour-eleve::after{width:84px;height:84px}`),
  E: q(56, 32) + pave('#f4f4f5', '0 solid', '#fff', '#0c0c0d', '#ff4a1c', '#0c0c0d', '#0c0c0d', '#fff', 14),
  F: q(46, 28) + pave('#fff', '0 solid', '#ece6ff', '#17142b', '#c9f24d', '#17142b', '#17142b', '#c9f24d', 16) + `#game-board{background:radial-gradient(circle at 100% 100%,#c9f24d 0 104px,transparent 105px),conic-gradient(from 45deg at 0 100%,#f0408a 0 45deg,transparent 0) 0 100%/118px 118px no-repeat,#f4f1ff!important}` + tel(`#game-board{background:#f4f1ff!important}.bonjour-eleve::after{right:0;top:0;width:100%;height:100%;background:radial-gradient(circle at 100% 0,#c9f24d 0 58px,transparent 59px)}.bonjour-eleve-phrase{max-width:88%!important}`),
};

export const HABITS = [
  { id: '0', nom: "Aujourd'hui", css: '', P: [] },
  { id: 'A', nom: 'Papier et fil', css: COMMUN + A, P: [['dm-sans', 'DM Sans', 400, 500, 600, 700, 800]] },
  { id: 'B', nom: 'La cabane', css: COMMUN + B, P: [['dm-sans', 'DM Sans', 400, 500, 600, 700, 800], ['baloo-2', 'Baloo 2', 700, 800]] },
  { id: 'C', nom: 'Le cahier', css: COMMUN + C, P: [['nunito', 'Nunito', 400, 600, 700, 800], ['playwrite-fr-moderne', 'Playwrite FR Moderne', 400]] },
  { id: 'D', nom: 'Ciel de nuit', css: COMMUN + D, P: [['dm-sans', 'DM Sans', 400, 500, 600, 700, 800], ['fraunces', 'Fraunces', 700, 800, 900]] },
  { id: 'E', nom: "L'épuré", css: COMMUN + E, P: [] },
  { id: 'F', nom: 'Les grands aplats', css: COMMUN + F, P: [] },
];
for (const h of HABITS) h.css += SUITE[h.id] || '';
