// LE STUDIO SCRATCH — un projet : ce qu'on enregistre, ce qu'on rouvre.
//
// Tout est du JSON simple : un lutin est une fiche, un script une liste de
// blocs, un bloc `{ op, a, c, d, e }` — ses cases (`a`), ses menus fermés (`c`),
// ce qu'il enveloppe (`d`), et le « sinon » (`e`). Copier, annuler, enregistrer,
// c'est alors la même chose : relire du texte.
//
// LE NUMÉRO DE FORMAT EXISTE DEPUIS LE PREMIER JOUR (`v`). Un projet d'élève se
// garde des mois ; le jour où un bloc change, `relire` saura d'où il vient.

import { BLOCS, morceaux } from './blocs.js';

export const FORMAT = 1, LARGEUR = 480, HAUTEUR = 360;

let compteur = 0;
/** Un identifiant qui ne se répète pas, même entre deux projets collés l'un dans l'autre. */
export const neufId = (p = 'b') => `${p}${Date.now().toString(36)}${(compteur++).toString(36)}`;

/** Un bloc neuf, ses cases remplies comme dans la palette. */
export function blocNeuf(op, plus = {}) {
    const B = BLOCS[op], b = { id: neufId(), op };
    for (const [k, [genre, defaut]] of Object.entries(B.args)) {
        if (genre === 'f' || genre === 'v') (b.c ||= {})[k] = defaut;
        else if (genre !== 'b') (b.a ||= {})[k] = defaut;
    }
    if (['c', 'cfin', 'e'].includes(B.forme)) b.d = [];
    if (B.forme === 'e') b.e = [];
    return Object.assign(b, plus, plus.c ? { c: { ...b.c, ...plus.c } } : {}, plus.a ? { a: { ...b.a, ...plus.a } } : {});
}

export const lutinNeuf = (nom, dessin = 'chat', plus = {}) => ({ id: neufId('l'), nom, x: 0, y: 0, dir: 90, taille: 100, visible: true, rot: 'tour', glissable: false, volume: 100,
    costumes: (Array.isArray(dessin) ? dessin : [dessin]).map((d, i) => ({ nom: `costume${i + 1}`, dessin: d })), costume: 0, scripts: [], vars: [], listes: [], procs: {}, ...plus });

export function projetNeuf() {
    const scene = { id: 'scene', nom: 'Scène', scene: true, costumes: [{ nom: 'arrière-plan1', dessin: 'fond-blanc' }], costume: 0, volume: 100, scripts: [], vars: [], listes: [], procs: {} };
    const l = lutinNeuf('Chat', ['chat', 'chat2'], { scripts: [{ x: 40, y: 40, blocs: [blocNeuf('drapeau')] }] });
    return { v: FORMAT, nom: 'Mon projet', messages: ['message1'], scene, lutins: [l], temoins: [] };
}

/** Tous les blocs d'une liste, à toute profondeur. */
export function* parcourir(blocs) {
    for (const b of blocs || []) {
        yield b;
        for (const x of Object.values(b.a || {})) if (x && x.op) yield* parcourir([x]);
        yield* parcourir(b.d); yield* parcourir(b.e);
    }
}
export const objets = (p) => [p.scene, ...p.lutins];
export const blocsDe = function* (o) { for (const s of o.scripts) yield* parcourir(s.blocs); };

/** Une copie dont chaque bloc a un identifiant neuf : deux blocs du même nom se suivraient à la trace. */
export function copier(x) {
    const y = JSON.parse(JSON.stringify(x));
    for (const b of parcourir(Array.isArray(y) ? y : [y])) b.id = neufId();
    return y;
}

/** Le texte d'un bloc fabriqué par l'élève : « polygone à %P0 côtés ». */
export const texteDeProc = (proc) => (proc.m || []).map((x, i) => (x.mot !== undefined ? x.mot : `%P${i}`)).join(' ');
export const casesDeProc = (proc) => (proc.m || []).map((x, i) => ({ cle: `P${i}`, ...x })).filter(x => x.p);
/** Le texte et les cases d'un bloc, qu'il soit de la liste ou fabriqué. */
export function forme(b, objet) {
    if (b.op !== 'appel') return { morceaux: morceaux(BLOCS[b.op].texte), args: BLOCS[b.op].args };
    const proc = ((objet && objet.procs) || {})[b.proc] || { m: [{ mot: '(bloc effacé)' }] };
    return { morceaux: proc.m.map((x, i) => (x.mot !== undefined ? { mot: x.mot } : { case: `P${i}` })),
        args: Object.fromEntries(casesDeProc(proc).map(x => [x.cle, x.p === 'b' ? ['b'] : [x.p, '']])) };
}

/**
 * RELIRE UN PROJET VENU D'UN FICHIER, sans lui faire confiance : un bloc inconnu
 * est retiré avec ce qu'il porte dans ses cases, le reste du script demeure. Rend
 * `{ projet, perdus }`, ou `null` si ce n'est pas un projet.
 */
export function relire(texte) {
    let p;
    try { p = typeof texte === 'string' ? JSON.parse(texte) : JSON.parse(JSON.stringify(texte)); } catch (e) { return null; }
    if (!p || p.v !== FORMAT || !p.scene || !Array.isArray(p.lutins)) return null;
    let perdus = 0;
    const neuf = projetNeuf();
    const nettoyerListe = (l) => (Array.isArray(l) ? l : []).filter(b => { const ok = b && BLOCS[b.op]; if (!ok) perdus++; return ok; }).map(nettoyer);
    const nettoyer = (b) => {
        const m = blocNeuf(b.op), r = { ...m, ...b, id: typeof b.id === 'string' ? b.id : neufId() };
        r.a = {}; for (const [k, x] of Object.entries({ ...(m.a || {}), ...(b.a || {}) })) {
            if (x && typeof x === 'object') { if (BLOCS[x.op] && ['rond', 'hexa'].includes(BLOCS[x.op].forme)) r.a[k] = nettoyer(x); else { perdus++; if (m.a && k in m.a) r.a[k] = m.a[k]; } } else r.a[k] = x;
        }
        r.c = { ...(m.c || {}), ...(b.c || {}) };
        if (m.d) r.d = nettoyerListe(b.d); if (m.e) r.e = nettoyerListe(b.e);
        return r;
    };
    const objet = (o, base) => ({ ...base, ...o, scripts: (Array.isArray(o.scripts) ? o.scripts : []).map(s => ({ x: Number(s.x) || 0, y: Number(s.y) || 0, blocs: nettoyerListe(s.blocs) })).filter(s => s.blocs.length),
        costumes: Array.isArray(o.costumes) && o.costumes.length ? o.costumes : base.costumes, vars: Array.isArray(o.vars) ? o.vars : [], listes: Array.isArray(o.listes) ? o.listes : [], procs: o.procs || {} });
    return { projet: { ...neuf, ...p, scene: objet(p.scene, neuf.scene), lutins: p.lutins.map(l => objet(l, lutinNeuf('Lutin'))), messages: Array.isArray(p.messages) && p.messages.length ? p.messages : ['message1'], temoins: Array.isArray(p.temoins) ? p.temoins : [] }, perdus };
}
