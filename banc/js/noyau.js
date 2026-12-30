// LE BANC D'ESSAI, SANS ÉCRAN — ce qu'on sait d'une page, et le rapport qu'on en tire.
//
// Rémy : « une petite appli à part (et aussi apk) où je peux importer mes fichiers et je peux écrire sur les pages et avoir un brouillon,
// comme cela je peux tester à part, et une partie pour mettre des remarques (j'ai une liseuse android) », puis « j'aurai au moins 200 pages
// et il faut que je puisse noter l'énigme, dire si on la garde, que tu saches le bon fichier si je te fais un rapport ».
//
// LE RAPPORT EST ÉCRIT POUR ÊTRE RELU PAR CELUI QUI CORRIGE. Dire « page 34 » ne suffit pas : d'une édition à l'autre l'ordre change. Les
// livres fabriqués ici portent donc leur CARTE, rangée dans le PDF : pour chaque page, le numéro de l'énigme, son titre et le fichier qui la
// dessine. Un PDF venu d'ailleurs n'en a pas ; il reste alors son nom, son poids et son empreinte.

/**
 * UN GROS LIVRE ARRIVE EN MORCEAUX : « …-partie-2-sur-6.pdf ». Le chemin qui mène à son Drive refuse plus de sept mégaoctets d'un coup ; le banc
 * recolle les morceaux, et Rémy ne voit qu'un livre. « (1) » est ce qu'un téléchargement ajoute au nom quand on le refait.
 */
export const partieDe = (nom) => { const m = String(nom).match(/^(.*?)[-_ ]+partie[-_ ]+(\d+)[-_ ]+sur[-_ ]+(\d+)\s*(?:\(\d+\))?\.pdf$/i); return m && +m[2] >= 1 && +m[2] <= +m[3] ? { base: m[1], i: +m[2], n: +m[3] } : null; };
/** Les morceaux qui manquent encore ; une liste vide veut dire que le livre s'ouvre. */
export const manquants = (livre) => livre.parties ? Array.from({ length: livre.combien }, (_, i) => i + 1).filter(i => !livre.parties[i]) : [];
/** La page n du livre recollé est la page k du morceau i. */
export function ouEst(livre, n) { for (let i = 1; i <= livre.combien; i++) { const p = livre.parties[i]; if (n <= p.pages) return { i, k: n }; n -= p.pages; } return null; }

/** L'ordre est celui du rapport : ce qu'il faut reprendre d'abord. */
export const VERDICTS = [
    { id: 'revoir', mot: 'À revoir', titre: 'À REVOIR' },
    { id: 'non', mot: 'On enlève', titre: 'ON ENLÈVE' },
    { id: 'garder', mot: 'On garde', titre: 'ON GARDE' },
];
/** Les trois façons de ranger l'étagère. */
export const VUES = [{ id: 'liste', mot: 'Liste', icone: 'liste' }, { id: 'petites', mot: 'Petites', icone: 'petites' }, { id: 'grandes', mot: 'Grandes', icone: 'pages' }];
const parNom = (a, b) => a.nom.localeCompare(b.nom, 'fr', { numeric: true, sensitivity: 'base' });
/** La liste suit les noms de fichiers, comme le dossier d'où ils viennent. Les couvertures montrent d'abord ce qu'il a ouvert, puis le reste par nom : tout un dossier ajouté d'un coup arrivait dans le désordre. */
export const ranger = (livres, vue) => { const lu = (l) => l.ouvert - l.ajoute > 3000 ? l.ouvert : 0; return livres.slice().sort(vue === 'liste' ? parNom : (a, b) => lu(b) - lu(a) || parNom(a, b)); };
export const DIFFICULTES = ['Facile', 'Moyen', 'Dur', 'Très dur'];
export const TROUVE = [{ id: 'seul', mot: 'Tout seul' }, { id: 'aide', mot: 'Avec de l’aide' }, { id: 'pas', mot: 'Pas trouvé' }];
/** Sur une liseuse, taper une phrase est long : les remarques qui reviennent se cochent. */
export const ETIQUETTES = ['Très réussie', 'Consigne pas claire', 'Erreur', 'Dessin à revoir', 'Trop petit', 'Pas assez de place', 'Trop facile', 'Trop dur', 'Trop long', 'Déjà vue'];

/** Ce qui se coche sur une ÉPINGLE : un endroit précis de la page, donc ce qu'il faut y faire. */
export const GESTES_EPINGLE = ['Erreur', 'Pas clair', 'Trop petit', 'À déplacer', 'À redessiner', 'À enlever', 'J’aime'];

export const avisVide = (livre, page) => ({ cle: `${livre}/${page}`, livre, page, verdict: '', note: 0, difficulte: 0, trouve: '', etiquettes: [], remarque: '', secondes: 0, vu: false, dessins: {}, reponse: '', epingles: [], modifie: 0, change: 0, envoye: 0 });
/** Y a-t-il quelque chose à dire de cette page ? Une page seulement regardée n'a pas d'avis. */
export const aUnAvis = (a) => !!a && !!(a.verdict || a.note || a.difficulte || a.trouve || (a.reponse || '').trim() || (a.dessins || {}).reponse || aUneRemarque(a));
/** Quelque chose est dit de la page : en cochant, au clavier, à la main, sur le calque « Pour Claude » ou par une épingle. Les avis d'avant la version 1.2 n'ont ni épingles ni calque. */
export const aUneRemarque = (a) => !!a && !!((a.remarque || '').trim() || (a.etiquettes || []).length || (a.epingles || []).length || (a.dessins || {}).remarque || (a.dessins || {}).claude);
/** Ce qui est écrit à la main POUR ÊTRE LU ne se copie pas en texte. (Les traits de la recherche ne sont pas un avis.) */
export const estALaMain = (a) => { const d = a.dessins || {}; return !!(d.remarque || d.claude || d.reponse || (a.epingles || []).some(e => d['epingle-' + e.k])); };
/**
 * PAS ENCORE ENVOYÉ, ou changé depuis. « change » ne bouge que lorsque Rémy écrit ou coche ; « modifie » bouge dès qu'il regarde la page, et tout le livre serait redevenu neuf en le feuilletant.
 * Une page vidée après l'envoi compte aussi : sinon l'ancienne remarque resterait valable pour celui qui corrige.
 */
export const estNouveau = (a) => !!a && (a.envoye ? (a.change || 0) > a.envoye : aUnAvis(a) || !!(a.dessins || {}).page);

const TETE = '/AtoutMathCarte (';
/**
 * Lire la carte dans les derniers octets d'un PDF. Elle s'y trouve parce que `tools/enigmes/carte.mjs` l'AJOUTE à la fin, sans rien réécrire :
 * on n'a donc pas besoin d'ouvrir le PDF, ni sur la liseuse ni ici.
 * @returns {{ livre: string, version: string, pages: Map<number, { n: string, titre: string, source: string, sol: number }> } | null}
 */
export function lireCarte(octets) {
    let t = ''; const u = octets instanceof Uint8Array ? octets : new Uint8Array(octets);
    for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
    const i = t.lastIndexOf(TETE); if (i < 0) return null;
    const j = t.indexOf(')', i); if (j < 0) return null;
    try {
        const b = atob(t.slice(i + TETE.length, j).replace(/\s/g, '')), o = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) o[k] = b.charCodeAt(k);
        const c = JSON.parse(new TextDecoder().decode(o)), pages = new Map();
        for (const [p, n, titre, source, sol] of c.pages || []) pages.set(Number(p), { n: String(n), titre: String(titre), source: String(source || ''), sol: Number(sol) || 0 });
        return { livre: String(c.livre || ''), version: String(c.version || ''), pages };
    } catch (e) { return null; }
}

/** Les pages qui attendent un avis : les énigmes si le livre a sa carte (ni la couverture, ni les solutions), sinon toutes. */
export const pagesAJuger = (livre) => livre.carte && livre.carte.pages.size ? [...livre.carte.pages.keys()].sort((a, b) => a - b) : Array.from({ length: livre.pages }, (_, i) => i + 1);

/** Où en est-on dans ce livre ? */
export function bilan(livre, avis) {
    const p = pagesAJuger(livre), b = { total: p.length, juges: 0, garder: 0, revoir: 0, non: 0, remarques: 0 };
    for (const n of p) { const a = avis.get(n); if (!a) continue; if (a.verdict) { b.juges++; b[a.verdict]++; } if (aUneRemarque(a)) b.remarques++; }
    return b;
}
export const FILTRES = [
    { id: 'toutes', mot: 'Toutes', vaut: () => true }, { id: 'reste', mot: 'Sans avis', vaut: (a) => !a || !a.verdict },
    { id: 'garder', mot: 'On garde', vaut: (a) => !!a && a.verdict === 'garder' }, { id: 'revoir', mot: 'À revoir', vaut: (a) => !!a && a.verdict === 'revoir' }, { id: 'non', mot: 'On enlève', vaut: (a) => !!a && a.verdict === 'non' },
    { id: 'mots', mot: 'Avec remarque', vaut: aUneRemarque },
];
/** La prochaine page sans avis après celle-ci, en repartant du début s'il le faut ; 0 quand tout est jugé. */
export function prochaineSansAvis(livre, avis, page) {
    const r = pagesAJuger(livre).filter(n => !(avis.get(n) || {}).verdict); return r.find(n => n > page) || r.find(n => n !== page) || 0;
}

export const duree = (s) => s < 60 ? `${Math.round(s)} s` : s < 3600 ? `${Math.round(s / 60)} min` : `${Math.floor(s / 3600)} h ${String(Math.round(s % 3600 / 60)).padStart(2, '0')}`;
export const poids = (o) => o >= 1048576 ? (o / 1048576).toFixed(1).replace('.', ',') + ' Mo' : Math.max(1, Math.round(o / 1024)) + ' Ko';

/** « p. 34 · n° 32 « Grenouilles et crapauds » [pages/094.mjs] » — tout ce qu'il faut pour retrouver la page. */
export function adresseDe(livre, n) {
    const c = livre.carte && livre.carte.pages.get(n); return `p. ${n}` + (c ? ` · n° ${c.n} « ${c.titre} »${c.source ? ` [${c.source}]` : ''}` : '');
}
export function ligneDe(livre, a) {
    const b = [];
    if (a.note) b.push(`${a.note}/5`); if (a.difficulte) b.push(DIFFICULTES[a.difficulte - 1].toLowerCase()); if (a.trouve) b.push(TROUVE.find(t => t.id === a.trouve).mot.toLowerCase()); if (a.secondes >= 20) b.push(duree(a.secondes));
    let s = '- ' + adresseDe(livre, a.page) + (b.length ? ' · ' + b.join(' · ') : '');
    if ((a.etiquettes || []).length) s += `\n    ${a.etiquettes.join(', ')}`;
    if ((a.remarque || '').trim()) s += `\n    « ${a.remarque.trim().replace(/\s*\n\s*/g, ' / ')} »`;
    const d = a.dessins || {}; if ((a.reponse || '').trim()) s += `\n    Sa réponse : ${a.reponse.trim()}`; if (d.reponse) s += '\n    (sa réponse écrite à la main, dans le PDF du rapport)';
    for (const e of a.epingles || []) s += `\n    Épingle ${e.k}, à ${Math.round(e.x / 100)} % de la gauche et ${Math.round(e.y / (e.h || 1.5) / 100)} % du haut${(e.etiquettes || []).length ? ' : ' + e.etiquettes.join(', ') : ''}${(e.texte || '').trim() ? ` « ${e.texte.trim().replace(/\s*\n\s*/g, ' / ')} »` : ''}${d['epingle-' + e.k] ? ' (écrite à la main, dans le PDF du rapport)' : ''}`;
    if (d.claude) s += '\n    (annotée pour Claude, dans le PDF du rapport)'; if (d.remarque) s += '\n    (remarque écrite à la main, dans le PDF du rapport)'; if (d.page) s += '\n    (la page est annotée, dans le PDF du rapport)';
    if (a.envoye && !aUnAvis(a) && !d.page) s += '\n    (avis retiré depuis le dernier envoi)';
    return s;
}
/** Le rapport d'un livre, en texte simple : il se colle dans une conversation. */
export function rapportDe(livre, avis, quand = new Date(), neuf = false) {
    const b = bilan(livre, avis), tous = [...avis.values()].filter(neuf ? estNouveau : aUnAvis).sort((x, y) => x.page - y.page), c = livre.carte, j = quand.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    const L = [`RAPPORT DU BANC D'ESSAI — ${j}`, `Livre : ${(c && c.livre) || livre.nom}${c && c.version ? ` (${c.version})` : ''}`, `Fichier : ${livre.nom} · ${livre.pages} pages · ${livre.taille} octets · empreinte ${livre.empreinte}`,
        ...(neuf ? [`SEULEMENT LE NOUVEAU depuis le dernier envoi : ${tous.length} page${tous.length > 1 ? 's' : ''}`] : []), `Avis : ${b.juges} sur ${b.total} · ${b.garder} gardée${b.garder > 1 ? 's' : ''} · ${b.revoir} à revoir · ${b.non} à enlever`];
    for (const v of VERDICTS) { const l = tous.filter(a => a.verdict === v.id); if (l.length) L.push('', `${v.titre} (${l.length})`, ...l.map(a => ligneDe(livre, a))); }
    const s = tous.filter(a => !a.verdict); if (s.length) L.push('', `SANS DÉCISION (${s.length})`, ...s.map(a => ligneDe(livre, a)));
    const p = pagesAJuger(livre), reste = p.filter(n => !(avis.get(n) || {}).verdict && !s.some(a => a.page === n)); if (reste.length && reste.length < p.length) L.push('', `Pas encore d’avis : p. ${intervalles(reste)}`);
    return L.join('\n') + '\n';
}
/**
 * Les avis de TOUS les livres, l'un après l'autre, dans l'ordre des noms de fichiers. Chaque livre commence par une ligne à lui : c'est le nom du fichier qui dit de quoi l'on parle.
 * @param {{ livre: object, avis: Map<number, object> }[]} liste
 * @returns {{ texte: string, fichiers: number, pages: number, main: number }} main : les pages dont la REMARQUE est écrite à la main, et ne se copie donc pas (les traits du jeu, eux, ne sont pas un avis)
 */
export function tousLesAvis(liste, quand = new Date()) {
    const L = liste.slice().sort((x, y) => parNom(x.livre, y.livre)), avec = L.filter(x => [...x.avis.values()].some(aUnAvis)), sans = L.filter(x => !avec.includes(x)), tous = avec.flatMap(x => [...x.avis.values()].filter(aUnAvis));
    const texte = [`TOUS LES AVIS DU BANC D'ESSAI — ${quand.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`, `${avec.length} fichier${avec.length > 1 ? 's' : ''} avec des avis, sur ${L.length}`,
        ...avec.map(x => `\n=== ${x.livre.nom} ===\n` + rapportDe(x.livre, x.avis, quand).split('\n').slice(1).join('\n').trimEnd()), ...(sans.length ? [`\n=== Fichiers sans avis (${sans.length}) ===\n${sans.map(x => x.livre.nom).join('\n')}`] : [])].join('\n') + '\n';
    return { texte, fichiers: avec.length, pages: tous.length, main: tous.filter(estALaMain).length };
}
/** « 3 à 7, 12, 20 à 41 » */
export function intervalles(l) {
    const r = []; for (const n of l) { const d = r[r.length - 1]; if (d && d[1] === n - 1) d[1] = n; else r.push([n, n]); }
    return r.map(([a, b]) => a === b ? `${a}` : b === a + 1 ? `${a}, ${b}` : `${a} à ${b}`).join(', ');
}

/** La distance d'un point à un trait (points à plat : x, y, x, y…) : la gomme enlève ce qu'elle touche. */
export function touche(p, x, y, r) {
    if (p.length === 2) return Math.hypot(p[0] - x, p[1] - y) <= r;
    for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i], ay = p[i + 1], bx = p[i + 2] - ax, by = p[i + 3] - ay, l = bx * bx + by * by, t = l ? Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / l)) : 0; if (Math.hypot(ax + t * bx - x, ay + t * by - y) <= r) return true; }
    return false;
}

/** Un PDF fait d'images, une par page (pt : sa largeur en points, celle d'une feuille A4 sinon) : le rapport se dessine à l'écran, et il n'y a besoin d'aucune bibliothèque pour l'écrire. */
/**
 * LES TRAITS VOYAGENT DANS LE PDF, à côté des images : une flèche a donc sa position exacte, même si l'image est légère. En différences d'un point au suivant, un trait pèse moitié moins.
 * tools/lireRapportBanc.mjs les ressort.
 */
export const serrer = (traits) => traits.map(t => ({ c: t.c, e: t.e, p: t.p.map((v, i) => i < 2 ? v : v - t.p[i - 2]) }));
export const desserrer = (traits) => traits.map(t => { const p = []; t.p.forEach((v, i) => p.push(i < 2 ? v : v + p[i - 2])); return { c: t.c, e: t.e, p }; });

export function pdfDImages(pages, cache = null) {
    const enc = new TextEncoder(), m = [], pos = []; let n = 0; const met = (x) => { const u = typeof x === 'string' ? enc.encode(x) : x; m.push(u); n += u.length; }, objet = (i, f) => { pos[i] = n; met(`${i} 0 obj\n`); f(); met('\nendobj\n'); };
    met('%PDF-1.4\n'); const K = pages.length;
    objet(1, () => met(`<</Type/Catalog/Pages 2 0 R${cache ? `/BancTraits ${3 + K * 3} 0 R` : ''}>>`)); objet(2, () => met(`<</Type/Pages/Count ${K}/Kids[${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`));
    pages.forEach((p, i) => { const a = 3 + i * 3, [w, h, x, y, l, k] = p.cadre || [p.pt || 595, Math.round((p.pt || 595) * p.h / p.w * 100) / 100, 0, 0, p.pt || 595, Math.round((p.pt || 595) * p.h / p.w * 100) / 100], t = `q ${l} 0 0 ${k} ${x} ${y} cm /I Do Q`;
        objet(a, () => met(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I ${a + 1} 0 R>>>>/Contents ${a + 2} 0 R>>`));
        objet(a + 1, () => { met(`<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.jpeg.length}>>stream\n`); met(p.jpeg); met('\nendstream'); });
        objet(a + 2, () => met(`<</Length ${t.length}>>stream\n${t}\nendstream`)); });
    if (cache) { const u = enc.encode(JSON.stringify(cache)); objet(3 + K * 3, () => { met(`<</BancEssai 1/Length ${u.length}>>stream\n`); met(u); met('\nendstream'); }); }
    const x = n, T = 3 + K * 3 + (cache ? 1 : 0); met(`xref\n0 ${T}\n0000000000 65535 f \n` + pos.slice(1).map(o => `${String(o).padStart(10, '0')} 00000 n \n`).join('') + `trailer\n<</Size ${T}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF\n`);
    const r = new Uint8Array(n); let o = 0; for (const u of m) { r.set(u, o); o += u.length; } return r;
}
