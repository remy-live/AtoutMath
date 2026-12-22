// « 48 CM² » QUAND ON ATTEND 48 — l'élève qui écrit l'unité a raison.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Trouvé le 22 décembre par une sonde qui tapait la réponse telle que le
// logiciel l'affiche : dans une épreuve d'automatismes, « 48 cm² » était compté
// FAUX, parce que la réponse rangée est « 48 » et que l'unité est à part
// (`meta.unit`). Sur le pavé, l'unité est écrite à côté de la case et personne
// ne la tape ; dans une copie à champs libres, un élève soigneux l'écrit — et
// c'est ce qu'on lui demande en classe. Rémy, à « veux-tu que j'accepte ? » :
// « oui ».
//
// L'UNITÉ RESTE FACULTATIVE, MAIS ELLE N'EST PAS DÉCORATIVE : « 48 cm » pour
// une aire est une réponse fausse, et c'est même une des erreurs qu'on
// travaille. On la refuse donc, en disant que le nombre, lui, est bon.
//
// Aucun DOM ici.

/** Les mots et les abréviations d'élèves, ramenés au signe. */
const EN_SIGNE = {
    euros: '€', euro: '€', eur: '€', degres: '°', degre: '°', deg: '°', pourcent: '%',
    kilometres: 'km', kilometre: 'km', hectometres: 'hm', hectometre: 'hm',
    decametres: 'dam', decametre: 'dam', metres: 'm', metre: 'm', decimetres: 'dm', decimetre: 'dm',
    centimetres: 'cm', centimetre: 'cm', millimetres: 'mm', millimetre: 'mm',
    kilogrammes: 'kg', kilogramme: 'kg', grammes: 'g', gramme: 'g',
    litres: 'l', litre: 'l', centilitres: 'cl', centilitre: 'cl', millilitres: 'ml', millilitre: 'ml',
    heures: 'h', heure: 'h', minutes: 'min', minute: 'min', mn: 'min', secondes: 's', seconde: 's'
};

const LONGUEURS = ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'];
const CONNUES = new Set([...LONGUEURS, ...LONGUEURS.map(u => u + '2'), ...LONGUEURS.map(u => u + '3'),
    '€', '°', '%', 'h', 'min', 's', 'kg', 'g', 'mg', 't', 'l', 'dl', 'cl', 'ml', 'hl', 'km/h', 'm/s']);

/**
 * L'UNITÉ À PLAT : « cm² », « cm2 », « cm^2 », « cm carrés », « centimètres
 * carrés » sont la même chose. Les accents tombent, la casse aussi : « 5 L »
 * et « 5 l » se valent, et un téléphone met une majuscule tout seul.
 */
function aPlat(unite) {
    const mots = String(unite || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
        .replace(/²/g, '2').replace(/³/g, '3').replace(/\^/g, '')
        .replace(/\s*carres?\b/g, '2').replace(/\s*cubes?\b/g, '3')
        .replace(/\bpour\s+cent\b/g, 'pourcent').replace(/\.$/, '').trim();
    const m = /^([a-z]+)(\s*[23])?$/.exec(mots);
    if (m) return (EN_SIGNE[m[1]] || m[1]) + (m[2] || '').trim();
    return mots.replace(/\s+/g, '');
}

/**
 * CE QUE L'ÉLÈVE A ÉCRIT, S'IL A ÉCRIT UN NOMBRE ET UNE UNITÉ.
 *
 * L'unité doit être une unité qu'on connaît : « 3x » et « 16 fois » ne sont pas
 * des mesures, et ne doivent pas devenir 3 et 16.
 *
 * @returns {{nombre: string, unite: string}|null}
 */
export function lireUneMesure(ecrit) {
    const m = /^\s*([-+−]?\s*\d[\d\s.,/]*π?)\s*([^\d\s].*?)\s*$/.exec(String(ecrit ?? ''));
    if (!m) return null;
    const unite = aPlat(m[2]);
    if (!CONNUES.has(unite)) return null;
    return { nombre: m[1].replace(/\s/g, '').replace('−', '-'), unite };
}

/** Cette mesure est-elle dans l'unité attendue ? */
export const memeUnite = (mesure, attendue) => mesure.unite === aPlat(attendue);

/**
 * L'UNITÉ QU'UNE QUESTION ATTEND, où qu'elle l'ait rangée.
 *
 * Le plus souvent `meta.unit`, celle que le pavé écrit à côté de la case. Les
 * angles, eux, ne la donnent que dans la bonne proposition (« 38° ») : mesuré
 * sur 3 360 questions d'automatismes, les 180 angles la portaient ainsi.
 */
export function uniteAttendue(item) {
    const meta = (item && item.meta) || {};
    if (meta.unit) return String(meta.unit);
    const bonne = ((item && item.choices) || []).find(c => c.correct) || {};
    const m = lireUneMesure(meta.reponseLisible ?? bonne.texte ?? bonne.label);
    return m ? m.unite : '';
}

/** « en cm² », « en degrés » : une phrase ne finit pas par un signe seul. */
export const direLUnite = (unite) => ({ '°': 'degrés', '€': 'euros', '%': 'pour cent',
    cm2: 'cm²', cm3: 'cm³', m2: 'm²', m3: 'm³' }[unite] || unite);
