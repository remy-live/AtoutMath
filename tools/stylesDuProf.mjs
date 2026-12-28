// LES STYLES DU PROFESSEUR CASSENT-ILS QUELQUE CHOSE ?
//
// Rémy, en choisissant « Papier et fil », « La cabane » et « Le cahier » : « Est
// ce que ça casse beaucoup le reste ? ». La réponse ne se devine pas : ses écrans
// sont bien plus nombreux que les règles de `css/styles/prof.css`. Cette sonde
// les ouvre un par un, par leurs boutons, et compare chaque style AU DESSIN
// D'AUJOURD'HUI sur trois points, les trois façons dont un style casse un écran :
//
//   · un texte qui ne se lit plus (contraste sous 4,5) ;
//   · un bouton qu'on ne peut plus toucher (recouvert, ou sorti de l'écran) ;
//   · une page qui déborde en largeur.
//
// ON NE RELÈVE QUE CE QUE LE STYLE AJOUTE. Ce qui était déjà pâle ou déjà coupé
// aujourd'hui n'est pas de son fait, et noierait le reste.
//
//   node tools/stylesDuProf.mjs                         tous les écrans, tous les styles
//   node tools/stylesDuProf.mjs --ecrans=preparer,direct --styles=cahier
//   node tools/stylesDuProf.mjs --largeur=390           au téléphone
//   node tools/stylesDuProf.mjs --lignes                l'écriture du cahier est-elle sur ses lignes ?
//   node tools/stylesDuProf.mjs --exercices --part=1/4  les exercices du catalogue, un quart à la fois
// Les captures vont dans tools/tmp/styles/<style>-<écran>.jpg.
import { mkdirSync } from 'node:fs';
import { ouvrirSonde } from './sonde.mjs';
import { STYLES, CLES } from '../js/core/affichage.js';

const lire = (n, d) => (process.argv.find(a => a.startsWith(`--${n}=`)) || `=${d}`).split('=').slice(1).join('=');
const L = Number(lire('largeur', 1366)), H = Number(lire('hauteur', L < 768 ? 844 : 820));
const EXOS = process.argv.includes('--exercices') || !!lire('exercices', ''), LIGNES = process.argv.includes('--lignes');
const seuls = lire('ecrans', '').split(',').filter(Boolean), ids = LIGNES ? ['cahier'] : lire('styles', STYLES.map(s => s.id).join(',')).split(',');
const D = 'tools/tmp/styles/'; mkdirSync(D, { recursive: true });
const t0 = Date.now(), bilan = [], ecarts = []; let lus = 0;

/** Ce qu'on relève sur un écran. Tout se fait dans la page, d'un coup. */
const relever = (exo = false) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 1;
    const cx = cv.getContext('2d', { willReadFrequently: true }), cache = new Map();
    // LE PIXEL PLUTÔT QUE LA CHAÎNE : `color-mix` et `oklab` ne se lisent pas à la main.
    const px = (c) => { if (cache.has(c)) return cache.get(c); cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data, o = d[3] ? [d[0], d[1], d[2], d[3] / 255] : null; cache.set(c, o); return o; };
    const lum = (a) => { const c = a.slice(0, 3).map(x => x / 255).map(x => (x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
    const rap = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
    // Un dégradé SANS couleur de fond se juge sur la moyenne de ses teintes ; AVEC,
    // c'est un décor (les carreaux du cahier) posé sur une couleur qu'on connaît.
    // L'écran des exercices en est un aujourd'hui : quand on ne le jugeait pas, tout
    // style au fond uni se voyait reprocher des pâleurs qui y étaient déjà.
    const moyenne = (g) => { const T = (g.match(/(?:rgba?|color|oklab|oklch)\([^()]*\)/g) || []).map(px).filter(c => c && c[3] > .99); return T.length ? [0, 1, 2].map(i => T.reduce((a, c) => a + c[i], 0) / T.length).concat(1) : null; };
    const fond = (el) => { const pile = []; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e), c = px(s.backgroundColor); if (c) pile.push(c); if (c && c[3] > .99) break; if (/gradient/.test(s.backgroundImage)) { const m = moyenne(s.backgroundImage); if (!m) return null; pile.push(m); break; } } let r = [255, 255, 255]; for (const [a, b, d, o] of pile.reverse()) r = [a * o + r[0] * (1 - o), b * o + r[1] * (1 - o), d * o + r[2] * (1 - o)]; return r; };
    const nom = (e) => (e.id ? '#' + e.id : '.' + (String(e.className.baseVal ?? e.className).trim().split(/\s+/).slice(0, 2).join('.') || e.tagName.toLowerCase()));
    const pales = {}, perdus = {};
    let textes = 0;
    for (const el of document.body.querySelectorAll('*')) {
        if (el.ownerSVGElement || (exo ? !el.closest('#game-layer') : el.closest('#game-layer'))) continue;
        const r = el.getBoundingClientRect(); if (r.width < 6 || r.height < 6 || r.bottom < 0 || r.top > innerHeight) continue;
        const s = getComputedStyle(el); if (s.visibility === 'hidden' || +s.opacity < .1) continue;
        const dit = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ').trim() || (el.matches('input:not([type=checkbox]):not([type=radio]):not([type=range])') ? el.value : '');
        if (dit && !el.disabled && !el.closest('[disabled]')) { textes++; const f = fond(el), e = px(s.webkitTextFillColor || s.color); if (f && e) { let o = e[3]; for (let x = el; x; x = x.parentElement) o *= +getComputedStyle(x).opacity; const v = e.slice(0, 3).map((c, i) => c * o + f[i] * (1 - o)), k = rap(v, f); if (k < 4.5) pales[nom(el) + (exo ? '' : ' « ' + dit.slice(0, 22) + ' »')] = +k.toFixed(2) + (exo ? ' « ' + dit.slice(0, 22) + ' »' : ''); } }
        if (el.matches('button, a[href], select, input') && !el.disabled) {
            const devant = () => { const b = el.getBoundingClientRect(), X = b.left + b.width / 2, Y = b.top + b.height / 2; if (X < 0 || X > innerWidth) return 'hors de l\'écran'; const q = document.elementFromPoint(X, Y); return !q ? 'hors de l\'écran' : el.contains(q) || q.contains(el) || (el.labels && [...el.labels].some(l => l.contains(q))) ? '' : 'sous ' + nom(q); };
            let ou = devant();
            // CE QU'ON RATTRAPE EN DÉFILANT N'EST PAS PERDU : sous le tiroir du bas
            // d'un téléphone, c'est un geste de plus, avec ou sans style.
            if (ou) { const P = []; for (let e = el.parentElement; e; e = e.parentElement) P.push([e, e.scrollTop, e.scrollLeft]); el.scrollIntoView({ block: 'center' }); ou = devant(); P.forEach(([e, y, x]) => { e.scrollTop = y; e.scrollLeft = x; }); }
            if (ou) perdus[nom(el) + (exo ? '' : ' « ' + (el.innerText || el.value || '').trim().slice(0, 18) + ' »')] = ou;
        }
    }
    return { textes, pales, perdus, deborde: Math.max(0, document.documentElement.scrollWidth - innerWidth) };
};

/**
 * L'ÉCRITURE EST-ELLE SUR SA LIGNE ? Rémy : « pour le C il faut que le texte soit
 * aligné à la grille ». On ne juge pas une boîte mais la LIGNE DE BASE — le pied
 * des lettres —, contre les lignes du bloc qui les trace, là où il les trace.
 */
const lignes = () => {
    const cv = document.createElement('canvas').getContext('2d'), R = [];
    const v = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const juger = (el, r, dit) => {
        if (r.width < 4 || r.bottom < 0 || r.top > innerHeight) return;
        let sol = null; for (let e = el; e && !sol; e = e.parentElement) { const s = getComputedStyle(e); if (/gradient/.test(s.backgroundImage) && s.backgroundSize.includes('24px 24px')) sol = e; else if (!/rgba\(.*, 0\)|transparent/.test(s.backgroundColor)) return; }
        if (!sol) return;
        const s = getComputedStyle(el), b = sol.getBoundingClientRect(), t = getComputedStyle(sol); cv.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const m = cv.measureText('x');
        const base = r.top + r.height * m.fontBoundingBoxAscent / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent);
        const haut = b.top + parseFloat(t.borderTopWidth) - (t.backgroundAttachment === 'local' ? sol.scrollTop : 0) + parseFloat(t.backgroundPosition.split(' ')[1]);
        const e = ((base - haut - 23) % 24 + 24) % 24; R.push([dit.slice(0, 24), +(e > 12 ? e - 24 : e).toFixed(1), sol.id || String(sol.className).split(' ')[0]]);
    };
    while (v.nextNode()) { const n = v.currentNode, el = n.parentElement, dit = n.textContent.trim(); if (!dit || !el.offsetWidth || getComputedStyle(el).visibility === 'hidden') continue; const a = document.createRange(); a.selectNodeContents(n); [...a.getClientRects()].forEach(r => juger(el, r, dit)); }
    document.querySelectorAll('#path-name-input').forEach(i => { const s = getComputedStyle(i), b = i.getBoundingClientRect(), h = parseFloat(s.lineHeight); cv.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const m = cv.measureText('x'), H = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent, c = b.top + b.height / 2; juger(i.parentElement, { top: c - H / 2, bottom: c + H / 2, height: H, width: b.width }, i.value); });
    return R;
};

const s = await ouvrirSonde({ largeur: L, hauteur: H }), p = s.page;
const poser = async (id) => { await p.evaluate(async ([cle, v]) => { localStorage.setItem(cle, v); const { appliquerAffichage } = await import('./js/ui/affichage.js'); appliquerAffichage(); const l = document.getElementById('feuille-styles'); if (l && !l.sheet) await new Promise(ok => { l.onload = ok; }); await document.fonts.ready; }, [CLES.style, id]); if (await p.evaluate(() => document.documentElement.dataset.style || '') !== id) throw new Error(`le style « ${id} » ne s'est pas posé`); await p.waitForTimeout(260); };
const ecran = async (nom, ouvrir, fermer) => {
    if (seuls.length && !seuls.includes(nom)) return;
    try {
        await poser(''); await ouvrir();
        // LA SOURIS S'ÉCARTE : posée sur un exercice du catalogue, elle ouvre son
        // aperçu une seconde plus tard — entre deux mesures, et l'on accuse le style.
        await p.mouse.move(L - 4, H - 4); await p.waitForTimeout(450);
        const avant = await p.evaluate(relever); lus++;
        await p.screenshot({ path: `${D}actuel-${nom}.jpg`, type: 'jpeg', quality: 80 });
        for (const id of ids) {
            await poser(id); const r = await p.evaluate(relever); await p.screenshot({ path: `${D}${id}-${nom}.jpg`, type: 'jpeg', quality: 80 });
            if (LIGNES) for (const [dit, e, ou] of await p.evaluate(lignes)) ecarts.push([nom, dit, e, ou]);
            const neuf = (a, b) => Object.entries(a).filter(([k]) => !(k in b)).map(([k, v]) => `${k} ${v}`);
            bilan.push({ nom, id, textes: r.textes, pales: neuf(r.pales, avant.pales), perdus: neuf(r.perdus, avant.perdus), deborde: r.deborde > avant.deborde ? r.deborde : 0 });
        }
        await poser('');
    } catch (e) { console.log(`  ÉCRAN NON OUVERT : ${nom} — ${e.message.split('\n')[0].slice(0, 160)}`); process.exitCode = 1; await p.screenshot({ path: `${D}rate-${nom}.jpg`, type: 'jpeg' }); }
    if (fermer) await fermer().catch(() => {});
    await p.waitForTimeout(200);
};
const clic = (sel) => async () => { await p.click(sel, { timeout: 4000 }); };
const echap = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(150); };
const fermerFenetre = async () => { await echap(); await p.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(m => { if (getComputedStyle(m).display !== 'none') { const x = m.querySelector('.modal-close, [data-fermer], .btn-close, [id*="close"]'); if (x) x.click(); } })); };

/** Ce qui cloche, dit au fil de la mesure : une sonde coupée ne perd rien. */
const direLe = (b) => { const n = b.pales.length + b.perdus.length + (b.deborde ? 1 : 0); if (!n) return; process.exitCode = 1; console.log(`\n${b.id} · ${b.nom}`); b.pales.forEach(x => console.log('   pâle    ' + x)); b.perdus.forEach(x => console.log('   perdu   ' + x)); if (b.deborde) console.log(`   déborde de ${b.deborde} px`); };

/**
 * LES EXERCICES, ouverts comme le professeur les teste. Un jeu bouge tout seul :
 * on compare donc par sorte d'élément, et plus par texte — un calcul qui change
 * entre deux mesures n'est pas un défaut du style.
 */
const tousLesExercices = async () => {
    const [k, n] = lire('part', '1/1').split('/').map(Number), voulus = lire('exercices', '').split(',').filter(Boolean);
    const liste = (await p.evaluate(async () => (await import('./js/data/catalog.js')).exercices.map(e => e.id))).filter((id, i) => (voulus.length ? voulus.includes(id) : i % n === k - 1));
    for (const id of liste) {
        await poser(''); if (await s.ouvrirExercice(id)) continue;
        const passe = async () => p.evaluate(relever, true), avant = await passe(); lus++;
        if (process.argv.includes('--photos')) await p.screenshot({ path: `${D}exo-${id}-actuel.jpg`, type: 'jpeg', quality: 70 });
        for (const st of ids) { await poser(st); const r = await passe(); if (process.argv.includes('--photos')) await p.screenshot({ path: `${D}exo-${id}-${st}.jpg`, type: 'jpeg', quality: 70 }); const neuf = (a, b) => Object.entries(a).filter(([q]) => !(q in b)).map(([q, v]) => `${q} ${v}`); bilan.push({ nom: id, id: st, textes: r.textes, pales: neuf(r.pales, avant.pales), perdus: neuf(r.perdus, avant.perdus), deborde: r.deborde > avant.deborde ? r.deborde : 0 }); direLe(bilan.at(-1)); }
    }
};

try {
    await s.identifier();
    if (EXOS) { await tousLesExercices(); throw null; }
    await s.poserParcours(['calc-add', ['num-rang', { nbItems: 3 }], 'geo-cubes-compter', 'geo-trigo-calcul'], { nom: 'Révisions du lundi' }); await p.waitForTimeout(700);
    await ecran('preparer', async () => {});
    await ecran('etape-ouverte', clic('.path-step:nth-of-type(2) .path-step-toggle, [data-step-id] .path-step-toggle'), clic('[data-step-id] .path-step-toggle'));
    await ecran('volet-parcours', clic('[data-volet-onglet="parcours"]'), clic('[data-volet-onglet="etape"]'));
    await ecran('reglages-etape', clic('[data-volet-reglages]'), fermerFenetre);
    await ecran('donner', clic('#btn-donner-plus'), echap);
    await ecran('menu', clic('#btn-nav-plus'), echap);
    await ecran('affichage', clic('#btn-affichage'), echap);
    await ecran('reglages', async () => { await p.click('#btn-affichage'); await p.click('[data-aff-reglages]'); }, fermerFenetre);
    await ecran('mes-parcours', clic('.tiroir-onglet:nth-child(2)'), clic('.tiroir-onglet:nth-child(1)'));
    await ecran('catalogue', async () => { await p.click('#drill-content > .drill-item:nth-child(4)'); await p.waitForTimeout(300); await p.click('#drill-content > .drill-item'); });
    await s.donnerUneSeance(['calc-add', 'num-rang'], { imposer: true, nom: 'Révisions du lundi' });
    const e = await s.entrerCommeEleve(); await e.faireLaSeance({ questions: 6 });
    await ecran('classes', clic('#top-btn-classe'));
    await ecran('direct', async () => { await p.click('#top-btn-direct'); await p.waitForSelector('.grd-cadre, .ec-rang', { timeout: 20000 }); });
    await ecran('direct-outils', clic('.dir-bande [data-dir-menu]'), clic('.dir-bande [data-dir-menu]'));
    await ecran('direct-jeux', clic('.dir-bande [data-outil="jeux"]'), clic('[data-outil-fermer]'));
    await ecran('fiche-eleve', clic('[data-fiche]'), clic('[data-fiche]'));
    await ecran('seances', clic('[data-onglet="seances"]'));
    await ecran('bilans', clic('[data-onglet="bilans"]'));
    await ecran('eleves', clic('[data-onglet="liste"]'));
    await ecran('bibliotheque', clic('#top-btn-bibliotheque'));
    await e.fermer();
} catch (e) { if (e) console.log('ARRÊT', e.message.slice(0, 400)); if (e) process.exitCode = 1; }
if (!EXOS) bilan.forEach(direLe);
if (LIGNES) { const faux = ecarts.filter(([, , e]) => Math.abs(e) > 1.5); console.log(`\nÉcriture sur les carreaux : ${ecarts.length - faux.length} ligne(s) sur ${ecarts.length} à moins de 1,5 px de leur trait.`); faux.forEach(([n, d, e, o]) => console.log(`   ${n} · ${o} · « ${d} » : ${e} px`)); if (faux.length) process.exitCode = 1; }
console.log(`\n${lus} écran(s) × ${ids.length} style(s), ${L} × ${H}, ${bilan.reduce((a, b) => a + b.textes, 0)} textes lus, erreurs de page ${s.erreurs.length}, fenêtres natives ${s.fenetresNatives.length}, ${Math.round((Date.now() - t0) / 1000)} s — ${process.exitCode ? 'À REVOIR' : 'RIEN DE CASSÉ'}`);
s.erreurs.slice(0, 3).forEach(x => console.log('  ' + String(x).slice(0, 200)));
await s.fermer();
