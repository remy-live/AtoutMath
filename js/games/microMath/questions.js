// MICRO MATH — LES QUESTIONS DES PORTIQUES, PRISES AU CATALOGUE.
//
// Le jeu de Rémy tirait ses calculs d'un générateur à lui (mathGen.ts) :
// tables, additions, quelques soustractions. Rémy, 21 décembre, devant la
// proposition de les prendre dans les compétences du logiciel : « Je suis ta
// proposition ». On ne recopie donc AUCUN calcul ici : chaque famille est un
// générateur du catalogue, appelé avec ses propres réglages, et la question
// porte la compétence que le générateur a déclarée (`skillId`). Le carnet et
// les statistiques la rangent comme si l'élève l'avait faite dans l'exercice
// d'origine.
//
// UN PORTIQUE A TROIS VOIES, DONC TROIS RÉPONSES. On garde la bonne et les
// DEUX PREMIERS leurres du générateur — ceux qu'il range en tête parce qu'ils
// disent une erreur précise (« tu as additionné au lieu de soustraire »). Un
// générateur qui ne propose pas de leurres (les relatifs) reçoit des voisins
// numériques, l'opposé en premier : c'est l'erreur de signe qu'on veut voir.
//
// UNE RÉPONSE DOIT SE LIRE EN ROULANT. Une question trop longue pour le
// bandeau, ou une réponse trop large pour sa voie, est retirée et l'on en tire
// une autre (huit essais, puis on garde la dernière : mieux vaut un portique
// serré qu'une course sans question).
//
// Ce module est PUR : ni document, ni canevas. Les épreuves le lisent dans
// Node (tests/microMath.test.mjs).

import { makeRng } from '../../core/ids.js';
import {
    multFactGenerator, divisionGenerator, additionGenerator, soustractionGenerator,
    prioriteGenerator
} from '../../core/generators/calcul.js';
import { complementGenerator, ordreGrandeurGenerator } from '../../core/generators/numeration.js';
import { fracAddGenerator } from '../../core/generators/fractions.js';
import { relatifsAdditionGenerator } from '../../core/generators/relatifsAddition.js';
import { puissancesCalculGenerator } from '../../core/generators/puissancesCalcul.js';

/**
 * LES FAMILLES DE CALCULS. La clé est la valeur du réglage « Calculs » ; le
 * libellé est un EXEMPLE, comme dans MultiKart : « (−3) + 5 » dit la famille
 * en six caractères.
 */
export const FAMILLES_MCM = {
    tables: { exemple: '7 × 8', titre: 'Tables de multiplication', gen: multFactGenerator, params: { tables: [2, 3, 4, 5, 6, 7, 8, 9] } },
    division: { exemple: '56 ÷ 7', titre: 'Divisions : les tables à l\'envers', gen: divisionGenerator, params: { tables: [2, 3, 4, 5, 6, 7, 8, 9] } },
    addition: { exemple: '47 + 8', titre: 'Additions de tête', gen: additionGenerator, params: { max: 60 } },
    soustraction: { exemple: '53 − 7', titre: 'Soustractions de tête', gen: soustractionGenerator, params: { max: 80 } },
    complement: { exemple: '37 + ? = 100', titre: 'Compléments à 10, 100, 1 000', gen: complementGenerator, params: {} },
    ordre: { exemple: '9 998 ≈ ?', titre: 'Ordres de grandeur', gen: ordreGrandeurGenerator, params: {} },
    priorites: { exemple: '6 + 3 × 4', titre: 'Priorités opératoires', gen: prioriteGenerator, params: { mode: 'resultat' } },
    relatifs: { exemple: '(−4) + 7', titre: 'Additions de relatifs', gen: relatifsAdditionGenerator, params: {} },
    fractions: { exemple: '3/7 + 1/7', titre: 'Fractions de même dénominateur', gen: fracAddGenerator, params: {} },
    // LES PUISSANCES : la valeur et le carré d'un négatif seulement. Les autres
    // marches demandent « peut-on l'écrire sous la forme d'UNE seule
    // puissance ? » : une phrase qu'on ne lit pas en roulant (mesuré : une
    // question sur deux dépassait le bandeau).
    puissances: { exemple: '3⁴', titre: 'Puissances', gen: puissancesCalculGenerator, params: { marches: ['valeur', 'carreNegatif'] } }
};

export const ORDRE_FAMILLES_MCM = Object.keys(FAMILLES_MCM);

/** Les familles cochées, dans l'ordre du réglage ; les tables faute de mieux. */
export function famillesCochees(valeur) {
    const liste = (Array.isArray(valeur) ? valeur : [valeur]).filter((f) => FAMILLES_MCM[f]);
    return liste.length ? [...new Set(liste)] : ['tables'];
}

/** Ce qu'on accepte dans le bandeau, et dans une voie. */
export const LONGUEUR_QUESTION_MAX = 22;
export const LONGUEUR_REPONSE_MAX = 8;

/**
 * LE VRAI SIGNE MOINS, À L'AFFICHAGE (U+2212, comme partout dans le
 * logiciel). On ne touche qu'au moins mathématique : en tête, ou après une
 * espace, une parenthèse ou un signe.
 */
export function ecrireMoins(texte) {
    return String(texte == null ? '' : texte)
        .replace(/(^|[\s(×÷=+<>/])-(?=[\d(])/g, '$1−')
        .replace(/ - /g, ' − ');
}

/**
 * LE TEXTE D'UNE PROPOSITION. Les fractions arrivent en HTML
 * (`<span class="fraction">…`) : on les remet en « 11/9 », que l'affichage
 * remontera EN COLONNES — `afficherEnColonnes` dans le bandeau,
 * `morceauxEnColonnes` sur le canevas. Jamais à plat à l'écran.
 */
export function texteDuChoix(c) {
    const brut = c && typeof c === 'object' ? (c.label ?? c.value) : c;
    // UN NOMBRE S'ÉCRIT À LA FRANÇAISE : « −9,4 », jamais « −9.4 ».
    if (typeof brut === 'number') return ecrireMoins(String(brut).replace('.', ','));
    const t = String(brut == null ? '' : brut);
    if (t.includes('fraction-num')) {
        const haut = /fraction-num">([^<]*)</.exec(t);
        const bas = /fraction-den">([^<]*)</.exec(t);
        if (haut && bas) return ecrireMoins(`${haut[1]}/${bas[1]}`);
    }
    return ecrireMoins(t.replace(/<[^>]*>/g, '').trim());
}

/** « Combien vaut 3⁴ ? » devient « 3⁴ = ? » : le bandeau n'a pas la place d'une phrase. */
export function expressionDe(texte) {
    let t = String(texte || '').trim();
    const m = /^Combien vaut (.+?) \?$/.exec(t);
    if (m) t = `${m[1]} = ?`;
    return ecrireMoins(t);
}

/** La correction qui s'écrit au-dessus de la voiture : le « ? » remplacé. */
export function corrigeDe(expression, reponse) {
    return expression.includes('?')
        ? expression.replace('?', reponse)
        : `${expression} = ${reponse}`;
}

/** Des voisins numériques, quand le générateur n'a pas de leurres. */
function voisins(reponse, rng) {
    const n = Number(String(reponse).replace(/\s/g, '').replace('−', '-').replace(',', '.'));
    if (!Number.isFinite(n)) return [];
    const arrondi = (v) => Math.round(v * 1000) / 1000;
    const proposes = [-n, n + 1, n - 1, n + 10, n - 10, n + 2, n - 2].map(arrondi)
        .filter((v, i, t) => v !== n && t.indexOf(v) === i);
    // L'OPPOSÉ D'ABORD quand il diffère (l'erreur de signe), puis le hasard.
    const tete = n !== 0 ? [proposes.shift()] : [];
    return [...tete, ...rng.shuffle(proposes)].map((v) => ecrireMoins(String(v).replace('.', ',')));
}

/**
 * UNE QUESTION DE PORTIQUE, à partir d'un item du catalogue.
 *
 * @returns {{expression:string, corrige:string, choices:string[], correctIndex:number,
 *            displayAnswer:string, concept:string, famille:string, generateur:string}|null}
 */
export function questionDeItem(item, famille, rng) {
    if (!item || !item.prompt) return null;
    const expression = expressionDe(item.prompt.text);
    const choix = Array.isArray(item.choices) ? item.choices : [];
    const bonne = choix.find((c) => c.correct);
    const juste = bonne ? texteDuChoix(bonne) : texteDuChoix(item.answer);
    let leurres = choix.filter((c) => !c.correct).map(texteDuChoix);
    if (leurres.length < 2) leurres = [...leurres, ...voisins(juste, rng)];
    leurres = leurres.filter((l, i, t) => l && l !== juste && t.indexOf(l) === i).slice(0, 2);
    if (leurres.length < 2) return null;
    const choices = rng.shuffle([juste, ...leurres]);
    return {
        expression,
        corrige: corrigeDe(expression, juste),
        choices,
        correctIndex: choices.indexOf(juste),
        displayAnswer: juste,
        concept: item.skillId || '',
        famille,
        generateur: item.generatorId || ''
    };
}

const tientDansLaVoie = (q) => q
    && q.expression.length <= LONGUEUR_QUESTION_MAX
    && q.choices.every((c) => c.length <= LONGUEUR_REPONSE_MAX);

/**
 * LE FOURNISSEUR : une fonction qui rend la question suivante. Les familles
 * tournent (une de chaque avant de recommencer, dans un ordre tiré), et deux
 * portiques proches ne posent pas la même expression (six de suite au moins).
 *
 * @param {{familles?:string[], graine?:string}} options
 */
export function fournisseurDeQuestions({ familles, graine = 'mcm' } = {}) {
    const liste = famillesCochees(familles);
    const rng = makeRng(String(graine));
    let tour = [];
    let rang = 0;
    // LES SIX DERNIÈRES EXPRESSIONS : un même « 9 × 5 » deux portiques plus
    // loin se lit comme un bégaiement du jeu.
    const recentes = [];
    return function suivante() {
        if (!tour.length) tour = rng.shuffle([...liste]);
        const famille = tour.shift();
        const def = FAMILLES_MCM[famille];
        let derniere = null;
        for (let essai = 0; essai < 8; essai++) {
            rang++;
            let item = null;
            try {
                item = def.gen.generate({ ...def.params }, { rng: makeRng(`${graine}:${rang}`), index: rang });
            } catch { item = null; }
            const q = questionDeItem(item, famille, rng);
            if (!q) continue;
            derniere = q;
            if (tientDansLaVoie(q) && !recentes.includes(q.expression)) break;
        }
        if (!derniere) {
            // Le filet : une table, que tout le monde sait poser.
            derniere = questionDeItem(multFactGenerator.generate({ tables: [2, 5] }, { rng: makeRng(`${graine}:f${rang}`), index: rang }), 'tables', rng);
        }
        recentes.push(derniere.expression);
        if (recentes.length > 6) recentes.shift();
        derniere.id = rang;
        derniere.rang = rang;
        return derniere;
    };
}

/** La part de portiques passés dans la bonne voie, en pour cent (0 sans réponse). */
export function justesseMcm(bilan) {
    const n = bilan && bilan.repondues;
    return n ? Math.round((100 * bilan.justes) / n) : 0;
}

/**
 * UNE COURSE SE JUGE SUR LA JUSTESSE, pas sur la place : la place dépend du
 * volant, de l'écran et des rivaux ; le calcul est à l'élève. C'est la règle
 * du Sprint numérique, et Rémy l'a gardée pour lui.
 */
export function courseReussieMcm(bilan, seuil = 70) {
    return !!bilan && bilan.repondues > 0 && justesseMcm(bilan) >= seuil;
}
