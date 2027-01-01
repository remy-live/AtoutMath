// LE BANC D'ESSAI — quatre écrans : l'étagère, la lecture, toutes les pages, le rapport. Le pourquoi est en tête de noyau.js.
//
// TOUT EST NOIR SUR BLANC, SANS RIEN QUI BOUGE : l'écran d'une liseuse met un quart de seconde à changer et rend les gris en pointillés. Une
// animation y devient une traînée, un texte gris une tache. L'état d'un bouton se lit donc à sa forme (plein ou vide), jamais à sa couleur.
import * as M from './magasin.js';
import * as N from './noyau.js';
import { icone } from './icones.js';
import { ENCRES, TRAITS, faireFeuille, piquer, tracer } from './feuille.js';
import { avecMemoire, ouvrirSource } from './source.js';
import * as A from './pont.js';

const app = document.getElementById('app'), $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nomCourt = (l) => (l.carte && l.carte.livre) || l.nom.replace(/\.(pdf|png|jpe?g|webp)$/i, '');
let livres = [], ecran = 'etagere', lec = null, vue = 'petites', outil = { nom: 'crayon', encre: 'noir', trait: 'moyen' };
try { outil = Object.assign(outil, JSON.parse(localStorage.getItem('banc-outil') || '{}')); } catch (e) { /* les réglages du départ */ } if (outil.nom === 'epingle') outil.nom = 'crayon';
try { vue = N.VUES.some(v => v.id === localStorage.getItem('banc-vue')) ? localStorage.getItem('banc-vue') : vue; } catch (e) { /* les petites */ }
const bouton = (i, a, dit, plus = '') => `<button class="b" data-a="${a}" aria-label="${esc(dit)}" title="${esc(dit)}" ${plus}>${icone(i)}</button>`;

/* ------------------------------------------------------------------ dire, demander */
let finMot = 0;
function dire(mot, action, faire) { if (!mot) return; const d = $('#mot'); d.innerHTML = `<span>${esc(mot)}</span>${action ? `<button>${esc(action)}</button>` : ''}`; d.hidden = false; if (action) $('button', d).onclick = () => { d.hidden = true; faire(); }; clearTimeout(finMot); finMot = setTimeout(() => { d.hidden = true; }, action ? 7000 : 4500); }
function demander(titre, texte, oui) { return new Promise(ok => { const d = document.createElement('div'); d.className = 'voile'; d.innerHTML = `<div class="boite" role="dialog" aria-modal="true"><h2>${esc(titre)}</h2><p>${esc(texte)}</p><div class="rang"><button class="g" data-r="0">Annuler</button><button class="g plein" data-r="1">${esc(oui)}</button></div></div>`; d.onclick = (e) => { const b = e.target.closest('[data-r]'); if (!b && e.target !== d) return; d.remove(); ok(!!b && b.dataset.r === '1'); }; document.body.appendChild(d); $('[data-r="1"]', d).focus(); }); }

/* ------------------------------------------------------------------ importer */
const sha = async (o) => { if (!window.crypto || !crypto.subtle) { let h = 2166136261; const u = new Uint8Array(o); for (let i = 0; i < u.length; i++) h = Math.imul(h ^ u[i], 16777619); return (h >>> 0).toString(16).padStart(8, '0') + u.length.toString(16); } return [...new Uint8Array(await crypto.subtle.digest('SHA-256', o))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16); };
/** L'IDENTIFIANT D'UN LIVRE EST SON EMPREINTE : le même fichier déposé deux fois retrouve ses avis, une édition corrigée est un autre livre. */
async function ajouter({ id, nom, taille, octets }) {
    if (N.partieDe(nom)) return ajouterMorceau({ id, nom, taille, octets }); const deja = livres.find(l => l.id === id); if (deja) { dire(`« ${nomCourt(deja)} » est déjà sur l’étagère.`); return deja; }
    const l = { id, nom, taille, type: /\.pdf$/i.test(nom) ? 'pdf' : 'image', empreinte: id.slice(0, 12), pages: 1, ajoute: Date.now(), ouvert: Date.now(), derniere: 0, carte: null };
    if (l.type === 'pdf') l.carte = await carteDe(id, octets);
    const s = await ouvrirSource(l, octets); l.pages = s.pages; l.derniere = N.pagesAJuger(l)[0] || 1;
    const c = await s.dessiner(1, 360); l.couverture = reduire(c, 240, .7); s.fermer();
    if (octets) await M.poser('octets', { id, octets }); await M.poser('livres', l); livres.push(l); M.garder(); return l;
}
const carteDe = async (id, octets) => N.lireCarte(octets ? new Uint8Array(octets, Math.max(0, octets.byteLength - 131072)) : await (await fetch(`fichier/${id}?queue=131072`)).arrayBuffer());
/** Un morceau rejoint les siens. La version de la carte fait partie du nom de famille : les morceaux de deux éditions ne se mélangent pas. */
async function ajouterMorceau({ id, nom, taille, octets }) {
    const p = N.partieDe(nom), c = await carteDe(id, octets), g = await sha(new TextEncoder().encode(`${p.base}|${p.n}|${c ? c.version : ''}`).buffer); let l = livres.find(x => x.id === g);
    if (!l) { l = { id: g, nom: p.base + '.pdf', taille: 0, type: 'pdf', empreinte: g.slice(0, 12), pages: 0, ajoute: Date.now(), ouvert: Date.now(), derniere: 0, carte: c, couverture: '', combien: p.n, parties: {} }; livres.push(l); }
    const s = await ouvrirSource({ id, type: 'pdf' }, octets); l.parties[p.i] = { id, pages: s.pages, taille }; if (p.i === 1) l.couverture = reduire(await s.dessiner(1, 360), 240, .7); s.fermer(); if (c) l.carte = c;
    l.taille = l.pages = 0; for (const x of Object.values(l.parties)) { l.taille += x.taille; l.pages += x.pages; } if (!N.manquants(l).length) l.derniere = l.derniere || N.pagesAJuger(l)[0] || 1;
    if (octets) await M.poser('octets', { id, octets }); await M.poser('livres', l); M.garder(); return l;
}
const reduire = (im, w, q) => { const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * im.height / im.width); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q); };
async function importer(fichiers) {
    let n = 0, dernier = null; for (const f of fichiers) {
        if (/\.json$/i.test(f.name)) { await reprendre(await f.text()); continue; }
        if (!/\.(pdf|png|jpe?g|webp)$/i.test(f.name)) { dire(`« ${f.name} » n’est ni un PDF ni une image.`); continue; }
        attente(`J’ouvre « ${f.name} »…`); try { const o = await f.arrayBuffer(); dernier = await ajouter({ id: await sha(o), nom: f.name, taille: f.size, octets: o }); n++; } catch (e) { console.error(e); dire(`Je n’arrive pas à ouvrir « ${f.name} ».`); }
    }
    attente(''); if (n === 1 && fichiers.length === 1 && !N.manquants(dernier).length) ouvrir(dernier.id); else if (n) etagere();
}
const attente = (mot) => { const d = $('#attente'); d.hidden = !mot; d.textContent = mot; };
/** L'application Android a rangé un fichier elle-même (choisi, partagé ou ouvert depuis une autre application) : elle nous le dit ici. */
let recus = Promise.resolve();
window.recu = (f) => { recus = recus.then(async () => { if (f.erreur) { attente(''); dire(f.erreur); return; } if (f.attente) { attente(f.attente); return; } if (f.texte != null) { attente(''); await reprendre(f.texte); return; } attente(`J’ouvre « ${f.nom} »…`); try { const l = await ajouter(f); attente(''); if (f.seul && !N.manquants(l).length) await ouvrir(l.id); else await etagere(); } catch (e) { console.error(e); attente(''); dire(`Je n’arrive pas à ouvrir « ${f.nom} ».`); } }); };

/* ------------------------------------------------------------------ l'étagère */
const parPage = (l) => new Map(l.map(a => [a.page, a]));
async function etagere() {
    await fermer(); ecran = 'etagere'; livres = N.ranger(await M.tout('livres'), vue);
    const cartes = await Promise.all(livres.map(async l => carteDeLivre(l, N.bilan(l, parPage(await M.duLivre('avis', l.id)))))), plus = livres.length ? `<button class="g" data-a="tout-copier">${icone('copier', 20)}Copier tous les avis</button><button class="g" data-a="sauver">${icone('telecharger', 20)}Sauvegarder mes avis</button>` : '';
    app.innerHTML = `<div class="etag"><header><h1>Banc d’essai</h1><p>Essaie les énigmes au stylet, dis ce qui est à garder, puis envoie le rapport.</p><div class="rang"><button class="g plein" data-a="ajouter">${icone('plus', 22)}Ajouter un livre</button>${plus}<button class="g" data-a="reprendre">Reprendre une sauvegarde</button></div>${livres.length ? `<nav class="choix vues" aria-label="Affichage"><b>${livres.length} livre${livres.length > 1 ? 's' : ''}</b>${N.VUES.map(v => `<button data-vue="${v.id}" aria-pressed="${v.id === vue}">${icone(v.icone, 20)}${v.mot}</button>`).join('')}</nav>` : ''}</header>
      <main class="${livres.length ? vue : ''}">${cartes.join('') || `<div class="vide">${icone('pages', 64)}<p><b>L’étagère est vide.</b></p><p>Ajoute un livre en PDF (ou une image).${A.surAndroid ? ' Ton Google Drive est dans la liste si son application est sur la liseuse. Coche plusieurs livres d’un coup : ils sont recopiés ici et s’ouvrent ensuite sans Internet.' : ' Tu peux aussi le glisser ici.'}</p></div>`}</main><p class="fin">Tout reste dans cet appareil. Rien ne part sur Internet.</p></div>`;
}
/** Un livre sur l'étagère, dans la vue choisie : une grande carte, une petite couverture, ou une ligne. Rémy : « un affichage par liste ou miniature plus petite » — il a mis tout un dossier d'un coup. */
function carteDeLivre(l, b) {
    const mq = N.manquants(l), nom = nomCourt(l), im = l.couverture ? `<img src="${l.couverture}" alt="">` : '<img alt="" hidden>', ou = mq.length ? '<span class="ouvrir">' : `<button class="ouvrir" data-ouvrir="${l.id}">`, fin = mq.length ? '</span>' : '</button>', manque = `Il manque ${mq.length > 1 ? 'les morceaux' : 'le morceau'} ${N.intervalles(mq)} sur ${l.combien}.`;
    const jauge = `<span class="jauge"><i style="width:${Math.round(100 * b.juges / b.total)}%"></i></span>`, trois = b.juges ? `<span class="trois"><em>${icone('garder', 18)}${b.garder}</em><em>${icone('revoir', 18)}${b.revoir}</em><em>${icone('non', 18)}${b.non}</em></span>` : '', avance = b.juges ? `${b.juges} avis sur ${b.total}` : `${b.total} page${b.total > 1 ? 's' : ''} à essayer`;
    if (vue === 'petites') return `<article class="livre">${ou}${im}<b>${esc(nom)}</b><small>${mq.length ? manque : avance}</small>${b.juges ? jauge : ''}${fin}${bouton('menu', 'menu-livre', `Que faire de « ${nom} »`, `data-id="${l.id}"`)}</article>`;
    const gestes = `${bouton('poubelle', 'enlever', `Enlever « ${nom} »`, `data-id="${l.id}"`)}`, poids = `${l.pages} page${l.pages > 1 ? 's' : ''} · ${N.poids(l.taille)}${l.carte && l.carte.version ? ` · ${esc(l.carte.version)}` : ''}`;
    if (vue === 'liste') return `<article class="livre">${ou}${im}<span><b>${esc(nom)}</b><small>${nom + '.pdf' === l.nom ? '' : esc(l.nom) + ' · '}${mq.length ? manque : avance}</small></span>${mq.length ? '' : trois}${fin}${mq.length ? bouton('plus', 'ajouter', 'Ajouter la suite') : `<button class="b" data-rapport="${l.id}" aria-label="Le rapport de « ${esc(nom)} »" title="Rapport">${icone('rapport')}</button>`}${gestes}</article>`;
    return `<article class="livre">${ou}${im}<span><b>${esc(nom)}</b>${mq.length ? `<small>${manque}</small>` : `<small>${poids}</small>${jauge}<small>${avance}</small>${trois}`}</span>${fin}<div class="rang">${mq.length ? `<button class="g" data-a="ajouter">${icone('plus', 20)}Ajouter la suite</button>` : `<button class="g" data-rapport="${l.id}">${icone('rapport', 20)}Rapport</button>`}${gestes}</div></article>`;
}
/** Une petite couverture n'a pas la place de ses boutons : ils sont derrière les trois points. */
function menuDuLivre(id) {
    const l = livres.find(x => x.id === id), entier = !N.manquants(l).length, d = document.createElement('div'); d.className = 'voile'; d.innerHTML = `<div class="boite" role="dialog" aria-modal="true"><h2>${esc(nomCourt(l))}</h2><p>${esc(l.nom)} · ${l.pages} page${l.pages > 1 ? 's' : ''} · ${N.poids(l.taille)}</p><div class="pile">${entier ? `<button class="g plein" data-m="ouvrir">${icone('pages', 20)}Ouvrir</button><button class="g" data-m="miniatures">${icone('pages', 20)}Voir les miniatures des pages</button><button class="g" data-m="avis">${icone('remarque', 20)}Mon avis sur le livre</button><button class="g" data-m="rapport">${icone('rapport', 20)}Rapport</button>` : `<button class="g plein" data-m="suite">${icone('plus', 20)}Ajouter la suite</button>`}<button class="g" data-m="enlever">${icone('poubelle', 20)}Enlever de l’étagère</button><button class="g" data-m="">Fermer</button></div></div>`;
    d.onclick = (e) => { const b = e.target.closest('[data-m]'); if (!b && e.target !== d) return; d.remove(); const m = b && b.dataset.m; if (m === 'ouvrir') ouvrir(id); if (m === 'miniatures') toutesLesPages(id); if (m === 'avis') avisDuLivre(id); if (m === 'rapport') rapport(id); if (m === 'suite') demanderDesFichiers(); if (m === 'enlever') enleverLeLivre(id); }; document.body.appendChild(d); $('.pile button', d).focus();
}
/** Rémy : « un bouton qui permet un copier coller de tous les avis selon le nom du fichier ». Ce qui est écrit à la main ne se copie pas : on le dit, sinon il croirait l'avoir envoyé. */
async function toutCopier() {
    const l = await Promise.all(livres.map(async livre => ({ livre, avis: parPage(await M.duLivre('avis', livre.id)) }))), t = N.tousLesAvis(l); if (!t.fichiers) { dire('Il n’y a pas encore d’avis à copier.'); return; }
    const s = (n) => n > 1 ? 's' : ''; if (!await A.copier(t.texte)) { dire('La copie est refusée ici : ouvre le rapport de chaque livre.'); return; } dire(`Copié : ${t.pages} avis dans ${t.fichiers} fichier${s(t.fichiers)}. Colle-les dans la conversation.${t.main ? ` ${t.main} remarque${s(t.main)} écrite${s(t.main)} à la main ne se copie${t.main > 1 ? 'nt' : ''} pas : envoie aussi le PDF du rapport.` : ''}`);
}
/** Une sauvegarde ne porte pas les livres (ils pèsent), seulement ce que Rémy y a écrit : avis et traits, accrochés à l'empreinte du fichier. */
async function sauvegarder() {
    const d = { banc: 1, fait: new Date().toISOString(), livres: livres.map(({ id, nom, pages, taille }) => ({ id, nom, pages, taille })), avis: await M.tout('avis'), traits: await M.tout('traits') };
    dire(await A.enregistrer(`banc-essai-sauvegarde-${jour()}.json`, 'application/json', new TextEncoder().encode(JSON.stringify(d))));
}
async function reprendre(texte) {
    let d; try { d = JSON.parse(texte); } catch (e) { d = null; } if (!d || !d.banc || !Array.isArray(d.avis) || !Array.isArray(d.traits)) { dire('Ce fichier n’est pas une sauvegarde du Banc d’essai.'); return; }
    let n = 0; for (const a of d.avis) { const m = await M.lire('avis', a.cle); if (!m || (m.modifie || 0) <= (a.modifie || 0)) { await M.poser('avis', a); n++; } } for (const t of d.traits) { const m = await M.lire('traits', t.cle); if (!m || !m.traits.length || (m.modifie || 0) <= (t.modifie || 0)) await M.poser('traits', t); }
    const manque = (d.livres || []).filter(l => !livres.some(x => x.id === l.id)); await etagere(); dire(manque.length ? `C’est repris. Il reste à ajouter : ${manque.map(l => l.nom).join(', ')}.` : `C’est repris : ${n} page${n > 1 ? 's' : ''}.`);
}
const jour = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/* ------------------------------------------------------------------ la lecture */
async function ouvrir(id, page) {
    await fermer(); const l = await M.lire('livres', id); if (!l) return etagere(); attente('J’ouvre le livre…');
    let source; try { source = avecMemoire(await ouvrirSource(l)); } catch (e) { console.error(e); attente(''); await etagere(); dire(`Je n’arrive pas à ouvrir « ${nomCourt(l)} ».`); return; }
    lec = { livre: l, source, avis: parPage(await M.duLivre('avis', id)), page: 0, volet: '', grand: false, depuis: 0, actif: Date.now(), jeton: 0, calque: 'page', seul: false, encres: { page: [], claude: [] } };
    ecran = 'lecture'; l.ouvert = Date.now(); await M.poser('livres', l); A.enLecture(true); attente('');
    app.innerHTML = `<div class="lec"><header class="haut">${bouton('retour', 'etagere', 'Retour à l’étagère')}<button class="titre" data-a="pages" aria-label="Voir toutes les pages"><span><b></b><small></small></span></button>${bouton('crayon', 'crayon', 'Crayon')}${bouton('gomme', 'gomme', 'Gomme')}${bouton('main', 'main', 'Main : tourner la page au doigt, déplacer')}${bouton('annuler', 'annuler', 'Annuler')}${bouton('loupe', 'loupe', 'Agrandir')}</header>
      <div class="calques"><span class="deux"><button class="g" data-a="calque-page">Ma recherche</button><button class="g" data-a="calque-claude">Pour Claude</button></span>${bouton('epingle', 'epingle', 'Épingle : montrer un endroit et dire quoi')}${bouton('voir', 'voir', 'Cacher l’autre calque')}<button class="g" data-a="reponse" aria-label="Ma réponse">${icone('reponse', 22)}<i>Ma réponse</i></button><button class="g" data-a="solution"></button></div>
      <div class="corps"><div class="page"></div><aside class="volet" hidden></aside></div>
      <footer class="pied"><div class="nav">${bouton('gauche', 'avant', 'Page précédente')}<input type="range" id="curseur" min="1" max="${source.pages}" step="1" value="1" aria-label="Aller à une page">${bouton('droite', 'apres', 'Page suivante')}<button class="g" data-a="pages">${icone('pages', 22)}Miniatures</button><div class="apercu" hidden><img alt=""><b></b><small></small></div></div><div class="bas"><span class="verdicts">${N.VERDICTS.slice().reverse().map(v => `<button class="b v" data-v="${v.id}" aria-label="${v.mot}" title="${v.mot}">${icone(v.id)}<i>${v.mot}</i></button>`).join('')}</span><span class="etoiles" data-e="note"></span>${bouton('brouillon', 'brouillon', 'Brouillon')}${bouton('remarque', 'remarque', 'Mon avis et ma remarque')}</div></footer></div>`; const deVignettes = lec; M.duLivre('vignettes', id).then(v => { deVignettes.vignettes = new Map(v.map(x => [x.cle, x.url])); }).catch(() => 0);
    lec.feuille = faireFeuille($('.page', app), { outil: () => lec.calque === 'claude' ? { ...outil, encre: 'claude' } : outil, change: (t) => garderTraits(lec.calque, t), piquer: poserEpingle, toucher: (e) => ouvrirEpingle(e.k), tourner: (s) => aller(lec.page + s), zoom: () => { affiner(); marquer(); }, taille: () => affiner() });
    await aller(page || l.derniere || 1);
}
async function fermer() { if (veille) veille.arret(); if (!lec) return; const l = lec; compterLeTemps(); await finirEcritures(); lec = null; if (l.feuille) l.feuille.oter(); if (l.blanche) l.blanche.oter(); l.source.fermer(); A.enLecture(false); }
const avisDe = (n = lec.page) => { let a = lec.avis.get(n); if (!a) { a = N.avisVide(lec.livre.id, n); lec.avis.set(n, a); } return a; };
/* On écrit un avis au plus toutes les 400 ms : taper une phrase ne doit pas ouvrir une transaction par lettre. */
const aEcrire = new Map(); let minuteur = 0;
/** vraiment : il a écrit ou coché quelque chose. Tourner une page la note comme vue, sans la rendre « nouvelle ». */
function garderAvis(n = lec.page, vraiment = true) { const a = avisDe(n); a.modifie = Date.now(); if (vraiment) a.change = a.modifie; aEcrire.set('avis ' + a.cle, ['avis', a]); clearTimeout(minuteur); minuteur = setTimeout(finirEcritures, 400); }
function garderTraits(quoi, traits) { const n = lec.page, cle = `${lec.livre.id}/${n}/${quoi}`, a = avisDe(n); aEcrire.set('traits ' + cle, ['traits', { cle, traits: traits.slice(), modifie: Date.now() }]); a.dessins[quoi] = traits.length > 0; if (quoi in lec.encres) lec.encres[quoi] = traits; garderAvis(n); marquer(); }
async function finirEcritures() { clearTimeout(minuteur); const l = [...aEcrire.values()]; aEcrire.clear(); try { for (const [t, v] of l) await M.poser(t, v); } catch (e) { console.error(e); dire('Attention : je n’arrive plus à enregistrer. L’appareil est peut-être plein.'); } }
const traitsDe = async (quoi, n = lec.page, id = lec.livre.id) => { const cle = `${id}/${n}/${quoi}`, e = aEcrire.get('traits ' + cle); if (e) return e[1].traits.slice(); const r = await M.lire('traits', cle); return r ? r.traits : []; };
/** Le temps passé sur une page, sans compter les longues absences : au-delà de trois minutes sans un geste, on suppose qu'il est parti. */
function compterLeTemps() { if (!lec || !lec.page || !lec.depuis) return; const fin = Math.min(Date.now(), lec.actif + 180000), s = (fin - lec.depuis) / 1000; lec.depuis = Date.now(); if (s > 0 && s < 7200) { const a = avisDe(); a.secondes += s; aEcrire.set('avis ' + a.cle, ['avis', a]); } }
/** La dernière énigme ouverte se retient AVEC LE LIVRE : on peut fermer l'application au milieu des solutions et retrouver sa page demain. */
const versLaSolution = () => N.estSolution(lec.livre, lec.page) ? aller(N.enigmeDe(lec.livre, lec.page)) : montrerLaSolution();
/**
 * LA SOLUTION PAR-DESSUS L'ÉNIGME. Rémy : « Il pourrait même afficher la solution dans un popup » : on ne quitte plus sa page, il n'y a donc plus de retour à retenir.
 * Un livre inconnu posait une question (« Où commencent les solutions ? Je le retiens ») : « je ne comprend pas je retiens la page je mettrai plutôt un bouton retenir la page ».
 * On cherche maintenant la page dans la fenêtre même, et un bouton la retient pour cette énigme.
 */
async function montrerLaSolution() {
    const e = lec, l = e.livre, n0 = e.page, connu = N.livreConnu(l), autre = N.livreDesSolutions(l, await M.tout('livres')); if (autre === undefined) { dire('Les solutions de ce livre sont dans un second fichier : ajoute-le aussi sur l’étagère.'); return; }
    let source = e.source; if (autre) { try { source = avecMemoire(await ouvrirSource(autre)); } catch (x) { console.error(x); dire(`Je n’arrive pas à ouvrir « ${nomCourt(autre)} ».`); return; } } if (lec !== e || $('.voile')) { if (autre) source.fermer(); return; }
    const c = l.carte && l.carte.pages.get(n0), d = document.createElement('div'); let n = Math.min(source.pages, N.solutionDe(l, n0) || Math.ceil(source.pages * .7)), jeton = 0; d.className = 'voile de-sol';
    d.innerHTML = `<div class="boite sol" role="dialog" aria-modal="true" aria-label="Solution"><header><span><b>${connu || (l.sols || {})[n0] ? 'Solution' : 'Où est la solution ?'}${c ? ` de l’énigme ${c.n}` : ''}</b><small></small></span>${bouton('non', 'fermer-sol', 'Fermer la solution')}</header>${connu ? '' : '<p>Cherche la bonne page avec la bande ou les flèches, puis touche « Retenir la page ».</p>'}<div class="vue"></div>
      <footer>${bouton('gauche', 'sol-avant', 'Page de solution précédente')}${connu ? '' : `<input type="range" class="bande" min="1" max="${source.pages}" step="1" aria-label="Chercher la page de la solution">`}${bouton('droite', 'sol-apres', 'Page de solution suivante')}${connu ? '' : '<button class="g" data-a="sol-retenir"></button>'}${autre ? '' : '<button class="g" data-a="sol-aller">Aller à la page</button>'}</footer></div>`;
    const vue = $('.vue', d), bande = $('input', d), dessus = () => { $('small', d).textContent = `page ${n} sur ${source.pages}`; if (bande) { bande.value = n; remplir(bande); const r = $('[data-a="sol-retenir"]', d), oui = (l.sols || {})[n0] === n; r.textContent = oui ? 'Page retenue' : 'Retenir la page'; r.setAttribute('aria-pressed', String(oui)); } };
    const poser = async (k) => { n = Math.max(1, Math.min(source.pages, k)); dessus(); const j = ++jeton; try { const im = await source.dessiner(n, Math.min(2200, Math.round(vue.clientWidth * (window.devicePixelRatio || 1) * 1.5))); if (j !== jeton || !d.isConnected) return; vue.classList.remove('gros'); vue.textContent = ''; vue.appendChild(im); } catch (x) { if (d.isConnected && j === jeton) { console.error(x); dire('Cette page ne veut pas s’afficher.'); } } };
    const fin = () => { d.remove(); removeEventListener('keydown', touches, true); if (e.solution === d) e.solution = null; if (autre) source.fermer(); }, touches = (x) => { const s = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[x.key]; if (x.key === 'Escape') fin(); else if (!s || x.target === bande) return; else poser(n + s); x.preventDefault(); x.stopPropagation(); };
    d.onclick = async (x) => {
        if (x.target === d) return fin(); const b = x.target.closest('[data-a]'), a = b && b.dataset.a; x.stopPropagation(); // Sans cela, le clic irait aussi à l'écran de lecture, dessous.
        if (a === 'fermer-sol') fin(); if (a === 'sol-avant') poser(n - 1); if (a === 'sol-apres') poser(n + 1);
        if (a === 'sol-retenir') { l.sols = { ...l.sols, [n0]: n }; l.vueSol = n; dessus(); await M.poser('livres', l); marquer(); }
        if (a === 'sol-aller') { if (!connu) l.vueSol = n; fin(); aller(n); }
        if (!b && vue.contains(x.target) && x.target !== vue) { const r = x.target.getBoundingClientRect(), fx = (x.clientX - r.left) / r.width, fy = (x.clientY - r.top) / r.height; if (vue.classList.toggle('gros')) { vue.scrollLeft = fx * vue.scrollWidth - vue.clientWidth / 2; vue.scrollTop = fy * vue.scrollHeight - vue.clientHeight / 2; } } // Un toucher agrandit là où l'on a touché, un autre remet.
    };
    if (bande) bande.oninput = () => { n = +bande.value; dessus(); clearTimeout(bande.t); bande.t = setTimeout(() => poser(n), 250); }; // L'encre électronique ne suit pas le doigt : on dessine quand il s'arrête.
    addEventListener('keydown', touches, true); d.tourner = (s) => poser(n + s); e.solution = d; document.body.appendChild(d); $('[data-a="fermer-sol"]', d).focus(); poser(n);
}
/** CE QU'IL PENSE DU LIVRE ENTIER (la page 0, voir noyau.js) : la même fenêtre depuis l'étagère, la lecture et le rapport, au clavier ou au stylet. */
async function avisDuLivre(id) {
    const l = livres.find(x => x.id === id) || await M.lire('livres', id), ici = lec && lec.livre.id === id ? lec : null, a = ici ? avisDe(0) : await M.lire('avis', `${id}/0`) || N.avisVide(id, 0), t = await traitsDe('remarque', 0, id); if (!l || $('.voile')) return;
    const d = document.createElement('div'); let nom = 'crayon', temps = 0; d.className = 'voile de-sol'; d.innerHTML = `<div class="boite sol entier" role="dialog" aria-modal="true" aria-label="Mon avis sur le livre"><header><span><b>Mon avis sur le livre entier</b><small>${esc(nomCourt(l))}</small></span>${bouton('non', 'fin', 'Fermer')}</header><div class="avis"><div class="ligne"><span>Ma note</span><span class="etoiles grandes"></span></div><label for="livre-texte">Ce que je pense du livre</label><textarea id="livre-texte" rows="5" placeholder="Au clavier ici, ou à la main dans le cadre du dessous">${esc(a.remarque)}</textarea><div class="rang outils">${bouton('crayon', 'crayon', 'Crayon')}${bouton('gomme', 'gomme', 'Gomme')}${bouton('annuler', 'annuler', 'Annuler le dernier trait')}</div><div class="blanche main"></div></div><footer><button class="g plein" data-a="fin">C’est noté</button></footer></div>`;
    const garder = () => { a.modifie = a.change = Date.now(); aEcrire.set('avis ' + a.cle, ['avis', a]); clearTimeout(temps); temps = setTimeout(finirEcritures, 400); }, montrer = () => { $('.etoiles', d).innerHTML = etoiles(a.note, 34); for (const k of ['crayon', 'gomme']) $(`[data-a="${k}"]`, d).setAttribute('aria-pressed', String(k === nom)); };
    document.body.appendChild(d); montrer(); const f = faireFeuille($('.blanche', d), { outil: () => ({ ...outil, nom }), change: (x) => { const cle = `${id}/0/remarque`; aEcrire.set('traits ' + cle, ['traits', { cle, traits: x.slice(), modifie: Date.now() }]); a.dessins.remarque = x.length > 0; garder(); } }); f.poser(null, t);
    const touches = (x) => { if (x.key === 'Escape') fin(); x.stopPropagation(); }, fin = async () => { if (!d.isConnected) return; f.oter(); d.remove(); removeEventListener('keydown', touches, true); if (ici) ici.solution = null; clearTimeout(temps); await finirEcritures(); if (ecran === 'rapport') rapport(id); }; addEventListener('keydown', touches, true); if (ici) ici.solution = d; d.tourner = () => 0; // Les boutons de la liseuse ne tournent pas la page cachée dessous.
    $('textarea', d).oninput = (x) => { a.remarque = x.target.value; garder(); };
    d.onclick = (x) => { const b = x.target.closest('button'); if (x.target === d) return void fin(); if (!b) return; if (b.dataset.note) { a.note = a.note === +b.dataset.note ? 0 : +b.dataset.note; garder(); } const k = b.dataset.a; if (k === 'fin') return void fin(); if (k === 'annuler') f.annuler(); else if (k) nom = k; montrer(); };
}
async function aller(n) {
    if (!lec || n < 1 || n > lec.source.pages || n === lec.page) return; compterLeTemps(); await finirEcritures(); const l = lec, j = ++l.jeton; l.page = n; if (N.estEnigme(l.livre, n)) l.livre.enigme = n; l.depuis = l.actif = Date.now(); l.livre.derniere = n; avisDe().vu = true; garderAvis(n, false); M.poser('livres', l.livre).catch(() => 0);
    marquer(); if (l.volet) ouvrirVolet(l.volet === 'epingle' ? '' : l.volet, true); let im; try { im = await l.source.dessiner(n, largeur(1)); } catch (e) { if (lec === l && l.jeton === j) { console.error(e); dire('Cette page ne veut pas s’afficher.'); } return; } // Quitter un livre interrompt le dessin en cours : ce n'est pas une panne.
    const [t, u] = await Promise.all(['page', 'claude'].map(q => traitsDe(q, n, l.livre.id))); if (lec !== l || l.jeton !== j) return; l.encres = { page: t, claude: u }; l.feuille.poser(im, ...enVue(true)); marquer();
    setTimeout(() => { if (lec === l && l.jeton === j && n < l.source.pages) l.source.dessiner(n + 1, largeur(1)).catch(() => 0); }, 250); // LA PAGE D'APRÈS SE PRÉPARE PENDANT QU'IL CHERCHE : la tourner est alors immédiat.
}
/** DEUX CALQUES. Rémy : « un bouton qui permet d'avoir un calque où je fais des annotations pour toi ». Sa recherche et ses remarques sur la même encre ne se démêlaient plus. Rend ce que la feuille attend : le calque où l'on écrit, l'autre dessous, les épingles. */
function enVue(poser) { const l = lec, autre = l.seul ? [] : l.encres[l.calque === 'page' ? 'claude' : 'page'], ep = l.seul && l.calque === 'page' ? [] : avisDe().epingles || []; return poser ? [l.encres[l.calque], false, autre, ep] : [l.encres[l.calque], autre, ep]; }
function changerDeCalque(c) { lec.calque = c; if (outil.nom === 'epingle' && c === 'page') outil.nom = 'crayon'; lec.feuille.calque(...enVue()); marquer(); }
function poserEpingle(x, y, h) { const a = avisDe(), k = Math.max(0, ...(a.epingles || []).map(e => e.k)) + 1; a.epingles = [...(a.epingles || []), { k, x, y, h, etiquettes: [], texte: '' }]; outil.nom = 'crayon'; garderAvis(); lec.feuille.calque(...enVue()); $('#mot').hidden = true; ouvrirEpingle(k); } // Le crayon revient aussitôt : la remarque s'écrit dans le cadre qui s'ouvre, et une main posée sur la page n'en plante pas une deuxième.
function ouvrirEpingle(k) { lec.epingle = k; ouvrirVolet('epingle', true); }
const lEpingle = () => (avisDe().epingles || []).find(e => e.k === lec.epingle);
async function oterEpingle() { const l = lec, a = avisDe(), e = lEpingle(), n = l.page; if (!e) return; a.epingles = a.epingles.filter(x => x !== e); garderAvis(); l.feuille.calque(...enVue()); ouvrirVolet('', true); dire(`L’épingle ${e.k} est enlevée.`, 'Annuler', () => { if (lec !== l) return; const b = avisDe(n); if (b.epingles.some(x => x.k === e.k)) return; b.epingles = [...b.epingles, e].sort((x, y) => x.k - y.k); garderAvis(n); if (l.page === n) l.feuille.calque(...enVue()); marquer(); }); }
/** La largeur à dessiner, par paliers de 200 points : sans palier, chaque pixel de différence redemandait une image entière. */
const largeur = (z) => { const f = lec.feuille, d = Math.min(3, window.devicePixelRatio || 1), base = Math.min(f.largeur(), f.hauteurDePage() / 1.2) * d * z; return Math.max(600, Math.min(2800, Math.ceil(base / 200) * 200)); };
let affinage = 0; function affiner() { if (!lec || !lec.page) return; clearTimeout(affinage); const l = lec, j = l.jeton; affinage = setTimeout(async () => { if (lec !== l || l.jeton !== j) return; try { const im = await l.source.dessiner(l.page, largeur(l.feuille.zoom())); if (lec === l && l.jeton === j) l.feuille.affiner(im); } catch (e) { /* l'image d'avant reste, un peu moins nette */ } }, 180); }
const etoiles = (n, t) => [1, 2, 3, 4, 5].map(i => `<button data-note="${i}" aria-label="${i} sur 5" aria-pressed="${i <= n}">${icone(i <= n ? 'etoile' : 'etoilevide', t)}</button>`).join('');
/** Remettre les boutons d'accord avec ce qui est vrai. */
function marquer() {
    if (!lec || ecran !== 'lecture') return; const a = avisDe(), c = lec.livre.carte && lec.livre.carte.pages.get(lec.page), t = $('.titre', app); $('b', t).textContent = c ? `${c.n}. ${c.titre}` : nomCourt(lec.livre); $('small', t).textContent = `page ${lec.page} sur ${lec.source.pages}`;
    const cu = $('#curseur', app); if (!lec.glisse) { cu.value = lec.page; remplir(cu); }
    $$('.haut [data-a], .pied [data-a], .calques [data-a]', app).forEach(b => { const k = b.dataset.a; b.setAttribute('aria-pressed', String(k === outil.nom || k === 'calque-' + lec.calque || (k === 'voir' && lec.seul) || k === lec.volet || (k === 'loupe' && lec.feuille.zoom() > 1.01))); if (k === 'brouillon') b.classList.toggle('plein-de', !!a.dessins.brouillon); if (k === 'remarque') b.classList.toggle('plein-de', !!((a.remarque || '').trim() || a.etiquettes.length || a.dessins.remarque)); if (k === 'reponse') b.classList.toggle('plein-de', !!((a.reponse || '').trim() || a.dessins.reponse)); if (k === 'calque-claude') b.classList.toggle('plein-de', !!(a.dessins.claude || (a.epingles || []).length)); if (k === 'calque-page') b.classList.toggle('plein-de', !!a.dessins.page); if (k === 'voir') { b.innerHTML = icone(lec.seul ? 'cacher' : 'voir'); const m = lec.seul ? 'Revoir l’autre calque' : 'Cacher l’autre calque'; b.setAttribute('aria-label', m); b.title = m; } if (k === 'avant') b.disabled = lec.page <= 1; if (k === 'apres') b.disabled = lec.page >= lec.source.pages; if (k === 'solution') { const la = N.estSolution(lec.livre, lec.page), e = la ? N.enigmeDe(lec.livre, lec.page) : 0; b.classList.toggle('plein', la); b.innerHTML = la ? `${icone('retour', 22)}<i>Énigme, p. ${e}</i>` : `${icone('solution', 22)}<i>Solution</i>`; b.setAttribute('aria-label', la ? `Revenir à mon énigme, page ${e}` : 'Voir la solution'); } });
    $$('[data-v]', app).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === a.verdict))); $$('[data-e="note"]', app).forEach(s => { s.innerHTML = etoiles(a.note, s.classList.contains('grandes') ? 34 : 26); });
    const v = $('.volet', app); $$('[data-dif]', v).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.dif === a.difficulte))); $$('[data-tr]', v).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tr === a.trouve))); $$('[data-ge]', v).forEach(b => b.setAttribute('aria-pressed', String(!!lEpingle() && lEpingle().etiquettes.includes(b.dataset.ge)))); $$('[data-et]', v).forEach(b => b.setAttribute('aria-pressed', String(a.etiquettes.includes(b.dataset.et))));
}
/* LA BANDE DE NAVIGATION. Rémy, dont la flèche de droite sortait de l'écran : « rajoute une bande pour la navigation avec sliders ». Tant que le doigt glisse, une vignette dit où l'on va ;
   la page, elle, ne change qu'au lâcher : dessiner cent pages au passage figerait l'appareil. */
const remplir = (c) => { c.style.setProperty('--fait', `${c.max > 1 ? 100 * (c.value - 1) / (c.max - 1) : 100}%`); };
let tirage = 0;
function glisser(n) {
    const l = lec, c = $('#curseur', app), d = $('.apercu', app), im = $('img', d), k = l.livre.carte && l.livre.carte.pages.get(n), cle = `${l.livre.id}/${n}`, r = c.getBoundingClientRect(), b = c.closest('.nav').getBoundingClientRect(); l.glisse = n; remplir(c);
    d.hidden = false; $('b', d).textContent = `Page ${n}`; $('small', d).textContent = k ? `${k.n}. ${k.titre}` : ''; const x = r.left + 15 + (r.width - 30) * (c.max > 1 ? (n - 1) / (c.max - 1) : 0), m = d.offsetWidth / 2 + 6; d.style.left = `${Math.max(m, Math.min(b.width - m, x - b.left))}px`;
    const u = l.vignettes && l.vignettes.get(cle); im.style.visibility = u ? '' : 'hidden'; if (u) im.src = u; clearTimeout(tirage); if (u) return;
    tirage = setTimeout(async () => { try { const v = reduire(await l.source.fugace(n, 260), 200, .72); M.poser('vignettes', { cle, url: v }).catch(() => 0); if (l.vignettes) l.vignettes.set(cle, v); if (lec === l && l.glisse === n) { im.src = v; im.style.visibility = ''; } } catch (e) { /* le numéro suffit */ } }, 110);
}
function lacher() { if (!lec || !lec.glisse) return; const n = lec.glisse; lec.glisse = 0; clearTimeout(tirage); $('.apercu', app).hidden = true; const c = $('#curseur', app); c.blur(); if (n === lec.page) marquer(); else aller(n); }
/** Le volet : le brouillon, ou l'avis. En bas sur un écran debout, à droite sur un écran couché ; la page reste toujours en vue. */
async function ouvrirVolet(quoi, rester) {
    const v = $('.volet', app), l = lec, n = l.page; if (!rester && l.volet === quoi) quoi = ''; if (l.blanche) { l.blanche.oter(); l.blanche = null; } l.volet = quoi; v.hidden = !quoi; $('.lec', app).classList.toggle('avec-volet', !!quoi); if (!quoi) l.grand = false; $('.lec', app).classList.toggle('grand', l.grand); if (!quoi) { marquer(); return; }
    const a = avisDe(), tete = (t) => `<div class="vt"><h2>${t}</h2><button class="g" data-a="grand">${l.grand ? 'Réduire' : 'Agrandir'}</button>${bouton('non', 'fermer-volet', 'Fermer')}</div>`;
    v.innerHTML = quoi === 'brouillon' ? tete('Brouillon') + '<div class="blanche"></div>'
        : quoi === 'reponse' ? tete('Ma réponse') + `<div class="avis"><label for="rep-texte">Le mot ou le nombre que je trouve</label><input id="rep-texte" autocomplete="off" placeholder="Au clavier ici, ou à la main dans le cadre du dessous" value="${esc(a.reponse)}"><div class="blanche main"></div></div>`
        : quoi === 'epingle' ? tete(`Épingle ${l.epingle}`) + `<div class="avis"><div class="choix">${N.GESTES_EPINGLE.map(e => `<button data-ge="${esc(e)}">${esc(e)}</button>`).join('')}</div><div class="blanche main"></div><label for="ep-texte">Ou au clavier</label><textarea id="ep-texte" rows="2">${esc((lEpingle() || {}).texte)}</textarea><div class="rang"><button class="g" data-a="oter-epingle">${icone('poubelle', 20)}Enlever cette épingle</button></div></div>`
        : tete('Mon avis') + `<div class="avis"><button class="g" data-a="avis-livre">${icone('remarque', 20)}Sur le livre entier</button><div class="grandsv">${N.VERDICTS.slice().reverse().map(x => `<button data-v="${x.id}">${icone(x.id, 28)}${x.mot}</button>`).join('')}</div><div class="ligne"><span>Ma note</span><span class="etoiles grandes" data-e="note"></span></div><div class="ligne"><span>Difficulté</span><span class="choix">${N.DIFFICULTES.map((d, i) => `<button data-dif="${i + 1}">${d}</button>`).join('')}</span></div><div class="ligne"><span>Trouvé</span><span class="choix">${N.TROUVE.map(t => `<button data-tr="${t.id}">${t.mot}</button>`).join('')}</span></div>
          <div class="choix etq">${N.ETIQUETTES.map(e => `<button data-et="${esc(e)}">${esc(e)}</button>`).join('')}</div><label for="remarque">Ma remarque</label><textarea id="remarque" rows="3" placeholder="Au clavier ici, ou à la main dans le cadre du dessous">${esc(a.remarque)}</textarea><div class="blanche main"></div></div>`;
    const cle = quoi === 'epingle' ? `epingle-${l.epingle}` : quoi, b = $('.blanche', v), t = await traitsDe(cle, n, l.livre.id); if (lec !== l || l.page !== n || l.volet !== quoi || !b.isConnected) return; l.blanche = faireFeuille(b, { outil: () => outil.nom === 'epingle' ? { ...outil, nom: 'crayon' } : outil, change: (x) => garderTraits(cle, x) }); l.blanche.poser(null, t); marquer();
}
/** Le crayon, touché une deuxième fois, montre ses encres et ses épaisseurs. */
function menuCrayon() {
    const d = document.createElement('div'); d.className = 'voile clair'; d.innerHTML = `<div class="boite menu" role="dialog" aria-label="Le crayon"><div class="choix">${Object.keys(TRAITS).map(t => `<button data-tt="${t}" aria-pressed="${t === outil.trait}"><svg width="54" height="26" aria-hidden="true"><path d="M6 13H48" stroke="currentColor" stroke-width="${{ fin: 2, moyen: 4, gros: 9 }[t]}" stroke-linecap="round"/></svg>${{ fin: 'Fin', moyen: 'Moyen', gros: 'Gros' }[t]}</button>`).join('')}</div><div class="choix"${lec.calque === 'claude' ? ' hidden' : ''}>${Object.keys(ENCRES).filter(c => c !== 'claude').map(c => `<button data-tc="${c}" aria-pressed="${c === outil.encre}"><svg width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="${ENCRES[c]}" stroke="#fff" stroke-width="2"/></svg>${c[0].toUpperCase() + c.slice(1)}</button>`).join('')}</div><button class="g" data-tt="effacer">${icone('poubelle', 20)}${lec.calque === 'claude' ? 'Effacer mes traits pour Claude' : 'Effacer mes traits sur cette page'}</button></div>`;
    d.onclick = (e) => { const b = e.target.closest('button'); if (b) { if (b.dataset.tt === 'effacer') { lec.feuille.effacer(); dire('Tes traits sont effacés.', 'Annuler', () => lec && lec.feuille.annuler()); } else if (b.dataset.tt) outil.trait = b.dataset.tt; else outil.encre = b.dataset.tc; retenirOutil(); d.remove(); } else if (e.target === d) d.remove(); };
    document.body.appendChild(d);
}
function retenirOutil() { try { localStorage.setItem('banc-outil', JSON.stringify(outil)); } catch (e) { /* tant pis */ } marquer(); }

/* ------------------------------------------------------------------ toutes les pages */
let filtre = 'toutes', veille = null;
async function toutesLesPages(id) {
    if (lec) { id = lec.livre.id; } await fermer(); ecran = 'pages'; const l = await M.lire('livres', id), av = parPage(await M.duLivre('avis', id)); let p = Array.from({ length: l.pages }, (_, i) => i + 1); const f = N.FILTRES.find(x => x.id === filtre), aj = new Set(N.pagesAJuger(l));
    if (f.id !== 'toutes') p = p.filter(n => aj.has(n) && f.vaut(av.get(n))); const compte = (x) => x.id === 'toutes' ? l.pages : [...aj].filter(n => x.vaut(av.get(n))).length;
    app.innerHTML = `<div class="ttes" data-livre="${id}"><header>${bouton('retour', 'lire', 'Retour à la page')}<h1>${esc(nomCourt(l))}</h1><form class="aller"><label for="numero">Aller à la page</label><input id="numero" inputmode="numeric" autocomplete="off" size="4"><button class="g">Aller</button></form><button class="g" data-rapport="${id}">${icone('rapport', 20)}Rapport</button></header><nav class="choix">${N.FILTRES.map(x => `<button data-filtre="${x.id}" aria-pressed="${x.id === filtre}">${x.mot} <small>${compte(x)}</small></button>`).join('')}</nav>
      <main>${p.map(n => { const a = av.get(n), c = l.carte && l.carte.pages.get(n); return `<button class="vig" data-p="${n}"><span class="im" data-n="${n}"></span>${a && a.verdict ? `<span class="sceau ${a.verdict}">${icone(a.verdict, 26)}</span>` : ''}<b>${c ? `${c.n}. ${esc(c.titre)}` : `Page ${n}`}</b><small>${c ? `p. ${n}` : ''}${a && a.note ? ` ${'★'.repeat(a.note)}` : ''}${N.aUneRemarque(a) ? icone('remarque', 17) : ''}</small></button>`; }).join('') || '<p class="vide">Aucune page dans cette liste.</p>'}</main></div>`;
    const ici = $(`[data-p="${l.derniere}"]`, app); if (ici) { ici.classList.add('ici'); if (filtre === 'toutes') ici.scrollIntoView({ block: 'center' }); } vignettes(l);
}
/** Les vignettes se dessinent quand on arrive dessus, une à la fois, et se gardent. */
async function vignettes(l) {
    if (veille) veille.arret(); const file = []; let vit = true, source = null, tourne = false; const deja = new Map((await M.duLivre('vignettes', l.id)).map(v => [v.cle, v.url])), poser = (e, u) => { e.innerHTML = `<img src="${u}" alt="">`; };
    const boucle = async () => { if (tourne) return; tourne = true; try { while (vit && file.length) { const e = file.shift(), n = +e.dataset.n; if (!source) source = await ouvrirSource(l); const u = reduire(await source.dessiner(n, 260), 200, .72); if (vit) poser(e, u); M.poser('vignettes', { cle: `${l.id}/${n}`, url: u }).catch(() => 0); } } catch (e) { if (vit) console.error(e); } tourne = false; }; // fermer les miniatures coupe le dessin en cours : ce n'est pas une panne
    const io = new IntersectionObserver(L => { for (const x of L) if (x.isIntersecting) { io.unobserve(x.target); const u = deja.get(`${l.id}/${x.target.dataset.n}`); if (u) poser(x.target, u); else file.push(x.target); } boucle(); }, { rootMargin: '300px' });
    veille = { arret: () => { vit = false; io.disconnect(); if (source) source.fermer(); veille = null; } }; $$('.im', app).forEach(e => io.observe(e));
}

/* ------------------------------------------------------------------ le rapport */
/** « LE NOUVEAU » D'ABORD. Rémy : « ça va te faire un gros fichier ». On n'envoie que les pages où il a écrit depuis la dernière fois ; « Tout » reste là, parce qu'un envoi peut se perdre. */
async function rapport(id) {
    const dernier = lec ? lec.livre.id : id; await fermer(); ecran = 'rapport'; const l = await M.lire('livres', dernier || id), av = parPage(await M.duLivre('avis', l.id)), L = [...av.values()], neuf = L.filter(N.estNouveau), tout = L.filter(a => N.aUnAvis(a) || a.dessins.page);
    app.innerHTML = `<div class="rap" data-livre="${l.id}" data-part="${neuf.length ? 'neuf' : 'tout'}"><header>${bouton('retour', 'etagere', 'Retour à l’étagère')}<h1>Le rapport</h1></header><main><p>Le PDF ne contient que les pages où tu as écrit, pas le livre entier.</p><div class="choix"><button data-part="neuf">Le nouveau <small>${N.combien(neuf)}</small></button><button data-part="tout">Tout <small>${N.combien(tout)}</small></button></div><div class="rang"><button class="g plein" data-a="envoyer">${icone('envoyer', 22)}Envoyer le PDF</button><button class="g" data-a="copier">${icone('copier', 20)}Copier le texte</button><button class="g" data-a="garder-rapport">${icone('telecharger', 20)}Enregistrer le PDF</button><button class="g" data-a="avis-livre">${icone('remarque', 20)}Mon avis sur le livre</button></div><pre id="texte"></pre></main></div>`; await montrerLeRapport();
}
async function montrerLeRapport() { const r = $('.rap', app), l = await M.lire('livres', r.dataset.livre), av = parPage(await M.duLivre('avis', l.id)); $$('[data-part]', r).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.part === r.dataset.part))); $('#texte').textContent = N.rapportDe(l, av, new Date(), r.dataset.part === 'neuf'); }
const PARTIES = (a) => [['reponse', 'Sa réponse, à la main :'], ...(a.epingles || []).map(e => [`epingle-${e.k}`, `Épingle ${e.k}, à la main :`]), ['remarque', 'Sa remarque, à la main :']].filter(([q]) => a.dessins[q]);
/**
 * Une feuille par page annotée : ce qu'il dit, la page avec SES ANNOTATIONS POUR CLAUDE et rien d'autre, puis ce qu'il a écrit à la main. Sa recherche vient sur la feuille suivante : mêlées, on ne savait plus ce qui était
 * une réponse et ce qui était un reproche. Les images sont petites (la qualité baisse, pas la taille du texte) ; les traits, eux, sont aussi rangés à part, exacts.
 */
async function pdfDuRapport(l, av, texte, neuf) {
    const G = 1240, H = 1754, P = [], neuve = () => { const c = document.createElement('canvas'); c.width = G; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, G, H); x.fillStyle = '#000'; x.textBaseline = 'top'; return [c, x]; }, finir = async (c, q = .62) => { const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', q)); P.push({ w: c.width, h: c.height, jpeg: new Uint8Array(await b.arrayBuffer()) }); };
    const couper = (x, t, w) => { const r = []; for (const li of t.split('\n')) { const d = li.match(/^\s*/)[0]; let s = d; for (const m of li.trim().split(' ')) { const e = s.trim() ? `${s} ${m}` : s + m; if (x.measureText(e).width > w && s.trim()) { r.push(s); s = d + '  ' + m; } else s = e; } r.push(s); } return r; };
    let [c, x] = neuve(), y = 80; const police = '500 25px Outfit, sans-serif'; x.font = police; for (const li of couper(x, texte, G - 160)) { if (y > H - 100) { await finir(c); [c, x] = neuve(); x.font = police; y = 80; } x.fillText(li, 80, y); y += 36; } await finir(c);
    const choisis = [...av.values()].filter(neuf ? N.estNouveau : a => N.aUnAvis(a) || a.dessins.page).sort((a, b) => a.page - b.page), dess = choisis.filter(a => a.dessins.page || a.dessins.claude || (a.epingles || []).length || PARTIES(a).length), pages = [];
    const s = dess.length ? await ouvrirSource(l) : null;
    try { for (const [i, a] of dess.entries()) {
        attente(`Je prépare le rapport : ${i + 1} sur ${dess.length}…`); const T = {}; for (const q of ['page', 'claude', ...PARTIES(a).map(z => z[0])]) if (a.dessins[q]) T[q] = await traitsLus(l.id, a.page, q); pages.push({ page: a.page, traits: Object.fromEntries(Object.entries(T).map(([k, v]) => [k, N.serrer(v)])) });
        const im = a.page ? await s.dessiner(a.page, 1100) : null, pourClaude = (T.claude || []).length || (a.epingles || []).length, blocs = PARTIES(a).map(([q, titre]) => { const X = [], Y = []; for (const t of T[q] || []) t.p.forEach((v, k) => (k % 2 ? Y : X).push(v)); if (!X.length) return null; const x0 = X.reduce((m, v) => Math.min(m, v), 1e9) - 120, y0 = Y.reduce((m, v) => Math.min(m, v), 1e9) - 120, x1 = X.reduce((m, v) => Math.max(m, v), -1e9) + 120, y1 = Y.reduce((m, v) => Math.max(m, v), -1e9) + 120, e = Math.min(.085, (G - 120) / (x1 - x0), 1400 / (y1 - y0)); return { titre, t: T[q], x0, y0, e, h: (y1 - y0) * e + 50 }; }).filter(Boolean);
        [c, x] = neuve(); y = 56; x.font = police; for (const li of couper(x, N.ligneDe(l, a).replace(/,? ?\((?:[^()]*dans le PDF du rapport)\)/g, '').replace(/\n\s*(?=\n|$)/g, '') + (a.verdict ? `\n    ${N.VERDICTS.find(v => v.id === a.verdict).mot}` : ''), G - 120)) { x.fillText(li, 60, y); y += 34; } y += 14;
        const page = (traits, ep, bas) => { const hP = Math.min(H - y - 40 - bas, (G - 120) * im.height / im.width), wP = hP * im.width / im.height; x.drawImage(im, 60, y, wP, hP); x.strokeStyle = '#000'; x.lineWidth = 2; x.strokeRect(60, y, wP, hP); tracer(x, traits, wP, 60, y); piquer(x, ep, wP, 60, y, 20); x.textBaseline = 'top'; y += hP + 24; };
        if (im) page(pourClaude ? T.claude || [] : T.page || [], a.epingles || [], Math.min(620, blocs.length ? 30 + blocs.reduce((n, b) => n + b.h, 0) : 0));
        for (const b of blocs) { if (y + b.h > H - 20) { await finir(c); [c, x] = neuve(); y = 56; } x.font = police; x.fillStyle = '#000'; x.fillText(b.titre, 60, y); tracer(x, b.t, b.e * 10000, 60 - b.x0 * b.e, y + 38 - b.y0 * b.e); y += b.h; } await finir(c);
        if (pourClaude && (T.page || []).length) { [c, x] = neuve(); y = 56; x.font = police; x.fillText(`${N.adresseDe(l, a.page)} : sa recherche, à part`, 60, y); y += 48; page(T.page, [], 0); await finir(c); }
    } } finally { if (s) s.fermer(); attente(''); }
    return N.pdfDImages(P, { banc: 1, fait: new Date().toISOString(), livre: { nom: l.nom, id: l.id, pages: l.pages, version: l.carte ? l.carte.version : '' }, neuf, avis: choisis.map(({ cle, livre, ...a }) => a), pages });
}
const traitsLus = async (id, n, quoi) => { const r = await M.lire('traits', `${id}/${n}/${quoi}`); return r ? r.traits : []; };
async function sortirLeRapport(id, comment) {
    const neuf = $('.rap', app).dataset.part === 'neuf', l = await M.lire('livres', id), av = parPage(await M.duLivre('avis', id)), t = N.rapportDe(l, av, new Date(), neuf); if (comment === 'copier') { dire(await A.copier(t) ? 'Le rapport est copié : colle-le dans la conversation.' : 'La copie est refusée ici : utilise « Enregistrer le PDF ».'); return; }
    const envoi = [...av.values()].filter(neuf ? N.estNouveau : a => N.aUnAvis(a) || a.dessins.page); if (!envoi.length) { dire(neuf ? 'Rien de nouveau depuis le dernier envoi. « Tout » renvoie l’ensemble.' : 'Il n’y a encore rien à envoyer.'); return; }
    attente('Je prépare le rapport…'); try {
        const quand = Date.now(), d = new Date(quand), o = await pdfDuRapport(l, av, t, neuf), nom = `rapport-${nomCourt(l).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${jour()}-${String(d.getHours()).padStart(2, '0')}h${String(d.getMinutes()).padStart(2, '0')}.pdf`; attente(''); const mot = await A[comment](nom, 'application/pdf', o, t);
        for (const a of envoi) { a.envoye = quand; await M.poser('avis', a); } dire(`${mot ? mot + ' ' : ''}${N.poids(o.length)}, ${N.combien(envoi)}. La prochaine fois, seul le nouveau partira.`);
    } catch (e) { console.error(e); attente(''); dire('Le rapport n’a pas pu se faire. Le texte, lui, peut se copier.'); }
}

/* ------------------------------------------------------------------ les gestes */
const depot = document.createElement('input'); depot.type = 'file'; depot.multiple = true; depot.accept = '.pdf,.png,.jpg,.jpeg,.webp,.json,application/pdf,image/*,application/json'; depot.id = 'depot'; depot.hidden = true; document.body.appendChild(depot); depot.onchange = () => { const f = [...depot.files]; depot.value = ''; importer(f); };
async function enleverLeLivre(id) { const l = livres.find(x => x.id === id); if (await demander(`Enlever « ${nomCourt(l)} » ?`, 'Tes avis, tes traits et tes brouillons sur ce livre seront perdus. Envoie d’abord le rapport si tu veux les garder.', 'Enlever')) { for (const x of Object.values(l.parties || {})) { await M.oter('octets', x.id); A.oublier(x.id); } await M.oterLivre(l.id); A.oublier(l.id); etagere(); } }
const demanderDesFichiers = () => A.surAndroid ? A.choisir() : depot.click();
const GESTES = {
    ajouter: demanderDesFichiers, reprendre: demanderDesFichiers, sauver: sauvegarder, etagere, pages: () => toutesLesPages(), lire: () => ouvrir($('.ttes', app).dataset.livre), avant: () => aller(lec.page - 1), apres: () => aller(lec.page + 1),
    crayon: () => { if (outil.nom === 'crayon') menuCrayon(); else { outil.nom = 'crayon'; retenirOutil(); } }, gomme: () => { outil.nom = 'gomme'; retenirOutil(); }, main: () => { outil.nom = 'main'; retenirOutil(); },
    annuler: () => { if (!((lec.blanche && lec.dernierGeste === 'blanche' && lec.blanche.annuler()) || lec.feuille.annuler() || (lec.blanche && lec.blanche.annuler()))) dire('Rien à annuler sur cette page.'); }, loupe: () => lec.feuille.zoomer(lec.feuille.zoom() > 1.01 ? 1 : 2),
    brouillon: () => ouvrirVolet('brouillon'), remarque: () => ouvrirVolet('remarque'), reponse: () => ouvrirVolet('reponse'), 'calque-page': () => changerDeCalque('page'), 'calque-claude': () => changerDeCalque('claude'), voir: () => { lec.seul = !lec.seul; changerDeCalque(lec.calque); }, epingle: () => { outil.nom = outil.nom === 'epingle' ? 'crayon' : 'epingle'; if (outil.nom === 'epingle') { changerDeCalque('claude'); dire('Touche l’endroit dont tu veux parler.'); } marquer(); }, 'oter-epingle': oterEpingle, 'fermer-volet': () => ouvrirVolet(lec.volet), grand: () => { lec.grand = !lec.grand; ouvrirVolet(lec.volet, true); },
    solution: versLaSolution, 'avis-livre': () => avisDuLivre(lec ? lec.livre.id : $('.rap', app).dataset.livre),
    'tout-copier': toutCopier, 'menu-livre': (b) => menuDuLivre(b.dataset.id), enlever: (b) => enleverLeLivre(b.dataset.id),
    envoyer: () => sortirLeRapport($('.rap', app).dataset.livre, 'partager'), copier: () => sortirLeRapport($('.rap', app).dataset.livre, 'copier'), 'garder-rapport': () => sortirLeRapport($('.rap', app).dataset.livre, 'enregistrer'),
};
app.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; if (lec) lec.actif = Date.now();
    if (d.ouvrir) return void ouvrir(d.ouvrir); if (d.rapport) return void rapport(d.rapport); if (d.part) { $('.rap', app).dataset.part = d.part; return void montrerLeRapport(); } if (d.vue) { vue = d.vue; try { localStorage.setItem('banc-vue', vue); } catch (x) { /* jusqu'à la prochaine fois */ } return void etagere(); } if (d.filtre) { filtre = d.filtre; return void toutesLesPages($('.ttes', app).dataset.livre); } if (d.p) return void ouvrir($('.ttes', app).dataset.livre, +d.p); if (d.a) return void GESTES[d.a](b); if (!lec) return; const a = avisDe();
    if (d.v) a.verdict = a.verdict === d.v ? '' : d.v; else if (d.note) a.note = a.note === +d.note ? 0 : +d.note; else if (d.dif) a.difficulte = a.difficulte === +d.dif ? 0 : +d.dif; else if (d.tr) a.trouve = a.trouve === d.tr ? '' : d.tr; else if (d.ge) { const e = lEpingle(); if (!e) return; e.etiquettes = e.etiquettes.includes(d.ge) ? e.etiquettes.filter(x => x !== d.ge) : [...e.etiquettes, d.ge]; } else if (d.et) a.etiquettes = a.etiquettes.includes(d.et) ? a.etiquettes.filter(x => x !== d.et) : [...a.etiquettes, d.et]; else return;
    garderAvis(); marquer();
    if (d.v && a.verdict) { const b2 = N.bilan(lec.livre, lec.avis); if (b2.juges === b2.total) dire('Toutes les pages ont ton avis !', 'Voir le rapport', () => rapport()); }
});
app.addEventListener('submit', (e) => { e.preventDefault(); const n = parseInt($('#numero').value, 10), id = $('.ttes', app).dataset.livre, l = livres.find(x => x.id === id); if (n >= 1 && n <= (l ? l.pages : 1e9)) ouvrir(id, n); else dire(`Ce livre a ${l.pages} pages.`); });
app.addEventListener('change', (e) => { if (e.target.id === 'curseur') lacher(); });
app.addEventListener('input', (e) => { if (e.target.id === 'curseur' && lec) { lec.actif = Date.now(); glisser(+e.target.value); } if (e.target.id === 'remarque' && lec) { avisDe().remarque = e.target.value; lec.actif = Date.now(); garderAvis(); marquer(); } if (['rep-texte', 'ep-texte'].includes(e.target.id) && lec) { if (e.target.id === 'rep-texte') avisDe().reponse = e.target.value; else if (lEpingle()) lEpingle().texte = e.target.value; lec.actif = Date.now(); garderAvis(); marquer(); } });
app.addEventListener('pointerdown', (e) => { if (!lec) return; lec.actif = Date.now(); if (e.target.classList.contains('f-encre')) lec.dernierGeste = e.target.closest('.blanche') ? 'blanche' : 'page'; }, true);
document.addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input,textarea')) { if (e.key === 'Escape') e.target.blur(); return; } if (!lec) return; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); GESTES.annuler(); return; }
    if (['ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); aller(lec.page + 1); } else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); aller(lec.page - 1); }
});
window.tournerPage = (s) => { if (lec && lec.solution) lec.solution.tourner(s); else if (lec) aller(lec.page + s); };
/** Le bouton « retour » d'Android : il referme ce qui est ouvert, du plus petit au plus grand. Rend faux quand il n'y a plus rien à refermer. */
window.retourArriere = () => { const v = $('.voile'); if (v) { v.click(); return true; } if (lec && lec.volet) { ouvrirVolet(lec.volet); return true; } if (ecran === 'pages') { GESTES.lire(); return true; } if (ecran !== 'etagere') { etagere(); return true; } return false; };
document.addEventListener('visibilitychange', () => { if (!lec) return; if (document.hidden) { compterLeTemps(); finirEcritures(); lec.depuis = 0; } else lec.depuis = lec.actif = Date.now(); });
window.addEventListener('pagehide', () => { compterLeTemps(); finirEcritures(); });
for (const t of ['dragover', 'drop']) window.addEventListener(t, (e) => { e.preventDefault(); if (t === 'drop' && e.dataTransfer.files.length) importer([...e.dataTransfer.files]); });
if (!A.surAndroid && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('hors-ligne.js').catch(() => 0);
etagere().then(() => { window.bancPret = true; if (window.Pont) window.Pont.pret(); });
