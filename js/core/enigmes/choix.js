// CHOISIR SES ÉNIGMES — les tiroirs, la recherche, et l'ordre où l'élève les reçoit.
//
// RÉMY, 25 décembre : « li faur bien classer pour pas trop galérer à rechercher, er mettre aussi ce que ca expl;oite
// (calcul/angle) ». Quatre façons d'arriver à une page, qui se croisent : la série, la classe, ce qu'on y travaille, et un mot
// tapé. Ce fichier ne connaît PAS les pages (liste.js, 90 Ko) : il se charge avec les réglages, elles seulement à la demande.

export const SERIES = [
    { id: 'd', nom: 'Décors', dit: 'Un décor, une histoire, trois étapes écrites sur la page', combien: 26 },
    { id: 'm', nom: 'Muettes', dit: 'Une phrase, et tout est à trouver dans l\'image', combien: 50 },
    { id: 'e', nom: 'Petits', dit: 'Un seul truc par page, du CP au CE2', combien: 50 }
];
export const CLASSES = ['CP', 'CE1', 'CE2', '6e', '5e', '4e', '3e'];
export const THEMES = [
    { id: 'calcul', nom: 'Calcul' }, { id: 'nombres', nom: 'Nombres et multiples' }, { id: 'fractions', nom: 'Fractions' },
    { id: 'relatifs', nom: 'Nombres relatifs' }, { id: 'proportion', nom: 'Ratios et pourcentages' }, { id: 'algebre', nom: 'Équations et formules' },
    { id: 'angles', nom: 'Angles' }, { id: 'triangles', nom: 'Triangles, Pythagore' }, { id: 'figures', nom: 'Figures et symétrie' },
    { id: 'aires', nom: 'Aires et volumes' }, { id: 'espace', nom: 'Solides et points de vue' }, { id: 'reperage', nom: 'Se repérer' },
    { id: 'donnees', nom: 'Tableaux et graphiques' }, { id: 'codes', nom: 'Codes et suites' }, { id: 'logique', nom: 'Logique' },
    { id: 'compter', nom: 'Compter' }, { id: 'comparer', nom: 'Comparer, mesurer' }, { id: 'observer', nom: 'Observer, trier' }
];
export const nomDuTheme = (id) => (THEMES.find(t => t.id === id) || { nom: id }).nom;

/** « d1,m3 » → ['d1', 'm3'] : ce qui existe, une seule fois, dans l'ordre où le professeur les a prises. */
export function lireChoix(v) {
    const l = Array.isArray(v) ? v : String(v || '').split(/[\s,;]+/);
    return [...new Set(l)].filter(id => { const m = /^([dme])([1-9]\d?)$/.exec(id); return m && Number(m[2]) <= SERIES.find(s => s.id === m[1]).combien; });
}
export const ecrireChoix = (l) => lireChoix(l).join(',');
/** La page qu'on donne à qui n'a rien choisi. */
export const PAR_DEFAUT = 'd1';

/** Dans l'ordre choisi, ou à partir de l'une d'elles, au hasard : deux voisins n'ont alors pas la même feuille. */
export function suiteDesFeuilles(params, tirage = 0) {
    const p = params || {}, l = lireChoix(p.feuilles); if (!l.length) l.push(PAR_DEFAUT);
    if (p.ordre !== 'hasard') return l;
    const d = Math.abs(Math.floor(tirage)) % l.length;
    return [...l.slice(d), ...l.slice(0, d)];
}
/** COMBIEN D'ÉNIGMES FONT L'ÉTAPE : toutes celles qu'on a choisies si elles se suivent, une seule si on la tire au hasard. */
export const nombreDeFeuilles = (params) => (params && params.ordre === 'hasard' ? 1 : Math.max(1, lireChoix(params && params.feuilles).length));

const nu = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Tout ce qui se cherche dans une page : son titre, ses notions, ses tiroirs, sa réponse, son numéro. */
const motsDe = (e) => (e.mots ||= nu([e.titre, ...e.maths, ...e.themes.map(nomDuTheme), e.phrase, e.reponse, e.niveau].join(' ')));
export function filtrer(liste, f = {}) {
    const mots = nu(f.texte || '').split(/[\s,]+/).filter(Boolean).map(m => (m.length > 3 ? m.replace(/s$/, '') : m));
    return liste.filter(e => (!f.serie || e.id[0] === f.serie) && (!f.niveau || e.niveau === f.niveau) && (!f.theme || e.themes.includes(f.theme)) && mots.every(m => motsDe(e).includes(m)));
}
