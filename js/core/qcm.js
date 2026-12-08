// LE QCM DU PROFESSEUR, CÔTÉ NAVIGATEUR — ce qui se fait sans la clé.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, remarque 95 : « la possibilité de générer facilement un qcm pour un
// prof et que ça puisse être noté » ; remarque 100 : « On reste connecté pas
// de hors ligne ». La clé vit au serveur (api/lib/qcm.php) : ce fichier ne
// corrige RIEN. Il fait deux choses :
//
//   · le GÉNÉRATEUR de l'exercice « QCM du professeur ». Il ne connaît pas les
//     questions — elles viennent du serveur quand la copie s'ouvre —, il pose
//     seulement une question-repère par rang, pour que la session compte, et
//     que chaque réponse retrouve son rang ;
//   · la lecture de « COLLER UNE LISTE », pour que le professeur écrive son
//     QCM comme il l'écrirait dans un document, et voie avant d'enregistrer ce
//     que le logiciel a compris.
//
// Voir docs/qcm.md pour le chemin entier d'une copie.

import { sameAnswer, memeFraction } from './items.js';

// ── LE GÉNÉRATEUR ────────────────────────────────────────────────────────

export const qcmGenerator = {
    id: 'qcm.prof',
    label: 'QCM du professeur',
    skills: ['auto.qcm'],
    answerKinds: ['qcm'],
    duree: 'epreuve',
    // LE QCM SE CHOISIT DANS SA FENÊTRE, PAS DANS UN MENU DE RÉGLAGES : la
    // liste des QCM est celle du professeur, rangée au serveur, et un réglage
    // d'étape ne connaît que des options écrites d'avance. `ui/fenetreQcm.js`
    // pose ces trois valeurs en créant l'étape.
    params: [],

    // COMME L'ÉPREUVE D'AUTOMATISMES : une question par question du QCM, aucun
    // seuil — on rend sa copie, la note est gardée, et l'on passe à la suite.
    etapeImposee(params) {
        const n = Number(params && params.questions) || 1;
        return { nbItems: n, threshold: 0, overrides: {} };
    },

    generate(params, ctx) {
        const p = params || {};
        const rang = ctx.index ?? 0;
        return {
            prompt: { text: `Question ${rang + 1}` },
            answer: '',
            answerKind: 'qcm',
            skillId: 'auto.qcm',
            seed: `qcm|${p.qcm || 'aucun'}|${rang}`,
            // LA MÉTHODE D'UN QCM, la même pour toutes ses questions — la
            // correction propre à chacune vient du serveur, après le rendu.
            explanation: 'Lis toutes les propositions avant de cocher. Une case ronde : une seule '
                + 'bonne réponse. Une case carrée : il peut y en avoir plusieurs, et une case cochée '
                + 'à tort retire des points.',
            meta: {
                qcm: { id: p.qcm || null, titre: p.titre || '', position: rang },
                // UNE CLEF PAR POSITION : la session ne re-tire jamais une
                // question sous prétexte qu'une autre lui ressemble.
                clef: `qcm-${rang}`, theme: `qcm-${rang}`
            }
        };
    }
};

// ── « COLLER UNE LISTE » ─────────────────────────────────────────────────

const NUMERO = /^\s*(?:question\s*)?(\d{1,3})\s*[.)\-:]\s*(.+)$/i;
const LETTRE = /^\s*\(?([A-Ha-h])\s*[.)\-:]\s*(.+)$/;
const REPONSE = /^\s*r[ée]ponses?\s*:\s*(.+)$/i;
const EXPLICATION = /^\s*(?:explication|correction)\s*:\s*(.+)$/i;

/**
 * LIRE UN QCM ÉCRIT COMME DANS UN DOCUMENT.
 *
 *     1. Combien font 3/4 + 1/4 ?
 *     A. 1 *
 *     B. 4/8 // tu as additionné les dénominateurs
 *     C. 3/16
 *     Explication : le dénominateur reste 4.
 *
 * L'étoile marque une bonne réponse (plusieurs étoiles : plusieurs bonnes) ;
 * `//` ouvre le « pourquoi » d'une proposition ; « Réponse : B » ou
 * « Réponses : A, C » remplace les étoiles — la forme des documents Word.
 *
 * ON DEVINE, ON MONTRE, ON NE JETTE RIEN EN SILENCE — comme la liste
 * d'élèves de Pronote. Une ligne qu'on ne sait pas ranger devient la suite de
 * l'énoncé ou de la proposition d'avant, et chaque question qui ne pourra pas
 * être enregistrée reçoit une phrase dans `avertissements`.
 *
 * @param {string} texte
 * @returns {{questions: Array<{texte:string, propositions:Array<{texte:string,
 *   juste:boolean, pourquoi:string}>, explication:string}>,
 *   avertissements: string[]}}
 */
export function lireUneListe(texte) {
    const questions = [];
    let q = null;
    let derniere = null;      // la dernière chose écrite : 'texte' | proposition
    const nouvelle = (t) => {
        q = { texte: t.trim(), propositions: [], explication: '', reponse: null };
        questions.push(q);
        derniere = 'texte';
    };
    for (const brut of String(texte || '').replace(/\r\n?/g, '\n').split('\n')) {
        const ligne = brut.replace(/\t/g, ' ').trimEnd();
        if (!ligne.trim()) { derniere = null; continue; }
        let m;
        if ((m = REPONSE.exec(ligne)) && q) { q.reponse = m[1]; continue; }
        if ((m = EXPLICATION.exec(ligne)) && q) { q.explication = m[1].trim(); derniere = 'explication'; continue; }
        // UNE LETTRE SEULE OUVRE UNE PROPOSITION, mais seulement dans l'ordre :
        // « A. », puis « B. »… Un énoncé qui commencerait par « A. Dupont a
        // 12 billes » n'en devient pas une proposition.
        if ((m = LETTRE.exec(ligne)) && q && m[1].toUpperCase().charCodeAt(0) - 65 === q.propositions.length) {
            let t = m[2];
            let pourquoi = '';
            const i = t.indexOf('//');
            if (i >= 0) { pourquoi = t.slice(i + 2).trim(); t = t.slice(0, i); }
            let juste = false;
            t = t.trim();
            if (/\*\s*$/.test(t)) { juste = true; t = t.replace(/\s*\*\s*$/, ''); }
            if (/^\*\s*/.test(t)) { juste = true; t = t.replace(/^\*\s*/, ''); }
            const p = { texte: t.trim(), juste, pourquoi };
            q.propositions.push(p);
            derniere = p;
            continue;
        }
        if ((m = NUMERO.exec(ligne))) { nouvelle(m[2]); continue; }
        if (!q) { nouvelle(ligne); continue; }
        // UNE LIGNE DE PLUS : la suite de ce qu'on écrivait.
        if (derniere === 'texte' && !q.propositions.length) q.texte += '\n' + ligne.trim();
        else if (derniere === 'explication') q.explication += ' ' + ligne.trim();
        else if (derniere && typeof derniere === 'object') derniere.texte += ' ' + ligne.trim();
        else if (!q.propositions.length) q.texte += '\n' + ligne.trim();
        else nouvelle(ligne);
    }

    const avertissements = [];
    questions.forEach((x, i) => {
        // « Réponse : B » ou « Réponses : A, C » l'emporte sur les étoiles.
        if (x.reponse) {
            const lettres = (x.reponse.toUpperCase().match(/\b[A-H]\b/g) || []);
            if (lettres.length) {
                x.propositions.forEach((p, k) => { p.juste = lettres.includes(String.fromCharCode(65 + k)); });
            }
        }
        delete x.reponse;
        const num = i + 1;
        if (x.propositions.length < 2) {
            avertissements.push(`Question ${num} : il faut au moins deux propositions (A., B., …).`);
        } else if (!x.propositions.some(p => p.juste)) {
            avertissements.push(`Question ${num} : aucune bonne réponse — une étoile après la bonne, ou « Réponse : B ».`);
        }
    });
    return { questions, avertissements };
}

/** Plusieurs bonnes réponses ? L'élève le lit, et la case est carrée. */
export const plusieursBonnes = (q) => (q.propositions || []).filter(p => p.juste).length > 1;

/** « A », « B »… : la lettre d'une proposition, pour en parler en classe. */
export const lettreDe = (k) => String.fromCharCode(65 + k);

/**
 * L'INVERSE DE `lireUneListe` : un QCM rangé, réécrit comme on l'avait collé.
 * C'est ainsi qu'on le modifie — dans la même zone, sous la même forme. Une
 * étoile après chaque bonne réponse, `//` devant le pourquoi, l'explication à
 * la fin. Relu par `lireUneListe`, il redonne le même QCM.
 */
export function enTexte(qcm) {
    return (qcm.questions || []).map((q, i) => [
        `${i + 1}. ${q.texte}`,
        ...(q.propositions || []).map((p, k) => `${lettreDe(k)}. ${p.texte}${p.juste ? ' *' : ''}${
            p.pourquoi ? ` // ${p.pourquoi}` : ''}`),
        ...(q.explication ? [`Explication : ${q.explication}`] : [])
    ].join('\n')).join('\n\n');
}

// ── L'ÉDITEUR QUESTION PAR QUESTION ──────────────────────────────────────
//
// Rémy, remarque 102, devant la fenêtre du lot 1 : « parce que là c'est léger
// quand même... ». Elle n'offrait qu'une zone de texte, et écrire un QCM y
// demandait d'apprendre une syntaxe. Le geste principal devient celui d'un
// outil de composition : une carte par question, une case « bonne réponse »
// par proposition. « Coller une liste » reste, comme une source parmi
// d'autres. Tout ce qui suit est sans DOM : l'écran (ui/fenetreQcm.js) ne
// fait que dessiner ce que ces fonctions décident.

/** Au-delà, le serveur refuse : voir `normaliserQcm` dans api/lib/qcm.php. */
export const MAX_QUESTIONS = 60;
export const MAX_PROPOSITIONS = 8;

// ── LES RÉGLAGES DU QCM ──────────────────────────────────────────────────
//
// Rémy, remarque 105 : « j'ai jamais vu des qcm où il y avait 4 réponses puis
// 3 réponses » ; remarque 106 : « 4 par défaut. Et une option pour dire qu'il
// y a plusieurs réponses ».
//
//   · `propositions` — le nombre de propositions de CHAQUE question : 4 par
//     défaut, 3 au choix. Les questions générées s'y plient (voir
//     `auNombreDePropositions`) ; celles qu'on écrit soi-même le disent sous
//     leur carte quand elles s'en écartent, sans rien bloquer ;
//   · `plusieurs` — des questions à plusieurs bonnes réponses sont-elles
//     permises ? Non par défaut : une seule, des cases rondes, comme au
//     brevet. Oui : une question peut en avoir plusieurs, la case est carrée,
//     c'est écrit, et le serveur met une note partielle.
//
// `plusieurs` SE LIT AUSSI DANS LES QUESTIONS : un QCM qui en porte une à
// plusieurs bonnes réponses l'a, même rangé avant ce réglage — sans quoi
// l'ouvrir ferait passer ces questions « à reprendre ». Le serveur lit de
// même (`normaliserQcm`).
export const NOMBRES_DE_PROPOSITIONS = [4, 3];

/**
 * LE TEMPS PAR QUESTION, À LA SECONDE (remarques 106 à 108 : « qu'on puisse
 * le régler finement ») ; 0 : pas de chrono, le réglage par défaut. De 5 s à
 * 10 min. En ligne seulement. Le serveur garde les mêmes bornes
 * (`QCM_CHRONO_MIN`, `QCM_CHRONO_MAX`) et y ajoute le temps majoré de chaque
 * élève.
 */
export const CHRONO_MIN = 5;
export const CHRONO_MAX = 600;

/** Un temps par question saisi, ramené dans les bornes ; 0 : pas de chrono. */
export function chronoValide(v) {
    const n = Math.round(Number(v));
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.max(CHRONO_MIN, Math.min(CHRONO_MAX, n));
}

/** Les réglages d'un QCM neuf. */
export const reglagesNeufs = () => ({ montrer: 'pourquoi', penalite: 0, melange: false, propositions: 4, plusieurs: false, chrono: 0 });

/** Les réglages d'un QCM rangé, complétés — voir plus haut pour `plusieurs`. */
export function reglagesDuQcm(reg, questions) {
    const r = reg || {};
    const n = Number(r.propositions);
    return {
        montrer: r.montrer || 'pourquoi',
        penalite: Number(r.penalite) || 0,
        melange: !!r.melange,
        propositions: NOMBRES_DE_PROPOSITIONS.includes(n) ? n : 4,
        plusieurs: !!r.plusieurs || (questions || []).some(plusieursBonnes),
        chrono: chronoValide(r.chrono)
    };
}

/**
 * UNE QUESTION NEUVE, AVEC SES QUATRE CASES DÉJÀ LÀ. Un QCM de collège a
 * presque toujours quatre propositions ; les cases vides ne partent pas au
 * serveur (`questionsAEnregistrer`), donc en offrir quatre ne coûte rien à
 * celui qui n'en veut que trois.
 */
export function questionVide(n = 4) {
    return {
        texte: '',
        propositions: Array.from({ length: n }, () => ({ texte: '', juste: false, pourquoi: '' })),
        explication: ''
    };
}

const rempli = (s) => String(s ?? '').trim() !== '';

/** Les propositions qu'on a écrites — les cases vides ne comptent pas. */
export const propositionsRemplies = (q) => (q.propositions || []).filter(p => rempli(p.texte));

/** Une carte qu'on n'a pas touchée : elle ne bloque rien, elle ne part pas. */
export const questionVierge = (q) => !rempli(q.texte) && !rempli(q.explication)
    && !(q.propositions || []).some(p => rempli(p.texte) || rempli(p.pourquoi));

/**
 * CE QUI EMPÊCHE D'ENREGISTRER UNE QUESTION, dit en une phrase chacun. Les
 * mêmes refus que le serveur (`normaliserQcm`), dits AVANT d'envoyer, sous la
 * carte qui les porte — et non au bas d'une fenêtre où l'on cherche laquelle.
 */
export function problemesDeLaQuestion(q, reglages = null) {
    if (questionVierge(q)) return [];
    const dits = [];
    if (!rempli(q.texte)) dits.push('Il manque l\'énoncé.');
    const remplies = propositionsRemplies(q);
    if (remplies.length < 2) dits.push('Il faut au moins deux propositions écrites.');
    const une = !!reglages && !reglages.plusieurs;
    if ((q.propositions || []).some(p => p.juste && !rempli(p.texte))) {
        dits.push('Une case cochée « bonne réponse » est vide.');
    } else if (remplies.length >= 2 && !remplies.some(p => p.juste)) {
        dits.push(une ? 'Cochez la bonne réponse.' : 'Cochez la bonne réponse (ou les bonnes).');
    } else if (une && remplies.filter(p => p.juste).length > 1) {
        // UNE SEULE BONNE RÉPONSE PAR QUESTION dans ce QCM (remarque 106) :
        // on dit comment s'en sortir des deux côtés.
        dits.push('Ce QCM n\'admet qu\'une bonne réponse par question : décochez-en une, '
            + 'ou permettez « plusieurs bonnes réponses » dans les réglages.');
    }
    return dits;
}

/**
 * UNE QUESTION QUI N'A PAS LE NOMBRE DE PROPOSITIONS DU QCM — dit sous sa
 * carte, SANS RIEN BLOQUER : le professeur peut avoir ses raisons (un « vrai
 * ou faux » glissé exprès). Chaîne vide quand tout va bien.
 */
export function avertissementDeLaQuestion(q, reglages) {
    if (!reglages || questionVierge(q)) return '';
    const m = propositionsRemplies(q).length;
    const n = reglages.propositions;
    if (m < 2 || m === n) return '';
    return `${m} propositions, quand ce QCM en a ${n} par question`
        + (m < n ? ` : il en manque ${n - m === 1 ? 'une' : n - m}.` : ` : ${m - n === 1 ? 'une' : m - n} de trop.`);
}

/** Les questions telles qu'elles partent : sans cartes vierges ni cases vides. */
export function questionsAEnregistrer(questions) {
    return (questions || []).filter(q => !questionVierge(q)).map(q => ({
        texte: String(q.texte).trim(),
        propositions: propositionsRemplies(q).map(p => ({
            texte: String(p.texte).trim(), juste: !!p.juste, pourquoi: String(p.pourquoi || '').trim()
        })),
        explication: String(q.explication || '').trim(),
        // L'ORIGINE D'UNE QUESTION TIRÉE D'UN EXERCICE (core/qcmGenere.js) :
        // c'est elle qui donne au sujet B imprimé d'autres nombres.
        ...(q.origine ? { origine: q.origine } : {})
    }));
}

/**
 * LE QCM EST-IL PRÊT ? Une phrase pour le pied de la fenêtre, et la liste des
 * cartes à reprendre. Une seule phrase à la fois : la première chose à faire.
 */
export function etatDuQcm(titre, questions, reglages = null) {
    const a = questionsAEnregistrer(questions);
    const problemes = (questions || []).map((q, rang) => ({ rang, dits: problemesDeLaQuestion(q, reglages) }))
        .filter(x => x.dits.length);
    const n = a.length;
    let dit;
    if (!n) dit = 'Écrivez une première question.';
    else if (problemes.length) {
        dit = `${problemes.length === 1 ? `La question ${problemes[0].rang + 1}` : `${problemes.length} questions`} `
            + `${problemes.length === 1 ? 'est' : 'sont'} à compléter.`;
    } else if (!rempli(titre)) dit = 'Il manque un titre.';
    else if (n > MAX_QUESTIONS) dit = `${n} questions : c'est ${n - MAX_QUESTIONS} de trop (${MAX_QUESTIONS} au plus).`;
    else dit = `${n} question${n > 1 ? 's' : ''} prête${n > 1 ? 's' : ''}.`;
    const pret = n > 0 && !problemes.length && rempli(titre) && n <= MAX_QUESTIONS;
    return { pret, dit, problemes, n };
}

/** Déplacer une question d'un cran (`sens` = −1 ou +1), sans toucher à l'original. */
export function deplacer(liste, i, sens) {
    const j = i + sens;
    if (j < 0 || j >= liste.length) return liste.slice();
    const copie = liste.slice();
    [copie[i], copie[j]] = [copie[j], copie[i]];
    return copie;
}

/** Une copie profonde : dupliquer une carte ne doit pas lier les deux. */
export const dupliquerQuestion = (q) => JSON.parse(JSON.stringify(q));

/**
 * LA SIGNATURE D'UNE QUESTION — pour ne pas proposer deux fois la même dans
 * « Mes questions », ni rajouter celle qui est déjà dans le QCM. L'énoncé et
 * les propositions, sans la casse ni les espaces ; pas la clé : la même
 * question corrigée autrement reste la même question à reprendre.
 */
export function signatureDe(q) {
    const n = (s) => String(s ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
    return `${n(q.texte)}|${propositionsRemplies(q).map(p => n(p.texte)).join('|')}`;
}

/** Un texte sans balises, pour ce qui vient d'un générateur. */
const sansBalises = (s) => String(s ?? '').replace(/<br\s*\/?>/gi, ' ').replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/&nbsp;/g, ' ').replace(/&minus;/g, '−').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ').trim();

/** « 2 500 », « 0,33 », « 6/36 » : une valeur de réponse écrite comme dans un QCM. */
function ecrireValeur(v, fraction) {
    const t = String(v ?? '').trim();
    if (fraction && /^-?\d+\|-?\d+$/.test(t)) return t.replace('|', '/');
    if (/^-?\d+(\.\d+)?$/.test(t)) {
        const [ent, dec] = t.split('.');
        const groupe = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
        return dec ? `${groupe},${dec}` : groupe;
    }
    return t.replace(/^-/, '\u2212');
}

/** Un mélange tiré de la graine de l'item : la bonne réponse n'est pas toujours la A. */
function melangerParGraine(liste, graine) {
    let h = 2166136261;
    for (const c of String(graine)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    const a = liste.slice();
    for (let i = a.length - 1; i > 0; i--) {
        h = (Math.imul(h, 1103515245) + 12345) >>> 0;
        const j = h % (i + 1);
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

/**
 * UNE QUESTION À SAISIE DEVIENT UN QCM — quand elle connaît ses fautes.
 *
 * Remarque 103 (« Le logiciel pourrait même générer de questions non ? »,
 * puis « 1,2,3 ») : les exercices où l'élève TAPE sa réponse étaient écartés
 * du catalogue du QCM. Or beaucoup nomment déjà les fautes qu'on y tape
 * (`diagnostics` : la valeur fausse ET son pourquoi — « tu as décalé d'UN
 * rang, comme pour une longueur »). Ce sont exactement les leurres d'un bon
 * QCM : des erreurs que les élèves font vraiment, et qui disent pourquoi.
 *
 * IL EN FAUT DEUX AU MOINS. Une bonne réponse et un seul leurre, c'est une
 * chance sur deux à pile ou face ; on n'invente pas le troisième — un leurre
 * inventé n'apprend rien quand on le coche.
 *
 * Ce qui ne passe pas : une réponse ÉCRITE (une expression, jugée par
 * `verifieTexte`), une réponse en plusieurs cases qui n'est pas une fraction.
 */
function questionDepuisUneSaisie(item) {
    const p = (item && item.prompt) || {};
    if (!item || item.answerKind === 'text' || item.verifieTexte) return { raison: 'saisie' };
    const fraction = /fraction-num/.test(String(p.html || ''));
    const reponse = String(item.answer ?? '');
    if (reponse.includes('|') && !(fraction && reponse.split('|').length === 2)) return { raison: 'saisie' };
    const texte = sansBalises(p.text || '');
    if (!texte || reponse === '') return { raison: 'saisie' };
    const egal = (a, b) => (fraction ? memeFraction(a, b) : sameAnswer(a, b));
    const vus = [reponse];
    const leurres = [];
    for (const d of (Array.isArray(item.diagnostics) ? item.diagnostics : [])) {
        if (!d || d.value === undefined || d.value === null || !d.why) continue;
        if (vus.some(v => egal(v, d.value))) continue;
        vus.push(d.value);
        leurres.push({ texte: ecrireValeur(d.value, fraction), juste: false, pourquoi: sansBalises(d.why) });
        if (leurres.length >= 3) break;
    }
    if (leurres.length < 2) return { raison: 'saisie' };
    const unite = (item.meta && (item.meta.unit || item.meta.unite)) || '';
    const avecUnite = (t) => (unite ? `${t} ${unite}` : t);
    const propositions = melangerParGraine([{ texte: ecrireValeur(reponse, fraction), juste: true, pourquoi: '' }, ...leurres],
        item.seed || texte).map(x => ({ ...x, texte: avecUnite(x.texte) }));
    return { question: { texte, propositions, explication: sansBalises(item.explanation || '') } };
}

/**
 * UNE QUESTION DU CATALOGUE, FIGÉE DANS UN QCM.
 *
 * Le QCM a besoin d'une question qui ne bouge plus : toute la classe compose
 * sur le même énoncé, et la clé est rangée au serveur. On prend donc une
 * question tirée par un générateur et on la RECOPIE — énoncé, propositions,
 * bonne réponse, le « pourquoi » de chaque leurre, l'explication. Elle ne se
 * retire plus jamais.
 *
 * CE QUI NE PASSE PAS, et pourquoi (la raison est montrée au professeur) :
 *   · une question SANS propositions — une saisie ne devient pas un QCM sans
 *     qu'on invente des leurres, et des leurres inventés n'apprennent rien ;
 *   · une question qui porte un DESSIN — un QCM n'emporte que du texte, et
 *     « mesure l'angle ci-dessous » sans l'angle n'a pas de réponse.
 *
 * @param {Object} item un item de `makeItem`
 * @param {function} texteDeChoix voir core/apercuChoix.js (passé pour rester sans import d'écran)
 * @returns {{question?: Object, raison?: string}}
 */
export function questionDepuisItem(item, texteDeChoix) {
    const p = (item && item.prompt) || {};
    if (/<svg|<img|<canvas/i.test(String(p.html || ''))) return { raison: 'dessin' };
    const choix = Array.isArray(item && item.choices) ? item.choices : [];
    if (choix.length < 2) return questionDepuisUneSaisie(item);
    const texte = sansBalises(p.text || '');
    if (!texte) return { raison: 'saisie' };
    const propositions = choix.slice(0, MAX_PROPOSITIONS).map(c => ({
        texte: sansBalises(texteDeChoix(c)), juste: !!c.correct, pourquoi: sansBalises(c.why || '')
    }));
    if (!propositions.some(x => x.juste) || propositions.some(x => !x.texte)) return { raison: 'saisie' };
    // DEUX PROPOSITIONS QUI S'ÉCRIVENT PAREIL se distinguaient peut-être par
    // un dessin ; en texte, l'élève ne saurait pas laquelle cocher.
    if (new Set(propositions.map(x => x.texte)).size < propositions.length) return { raison: 'dessin' };
    return { question: { texte, propositions, explication: sansBalises(item.explanation || '') } };
}

// ── LE MÊME NOMBRE DE PROPOSITIONS PARTOUT ───────────────────────────────

/** La valeur d'une proposition écrite — « 2 500 », « −3 », « 4/8 », « 0,5 » — ou NaN. */
function valeurEcrite(texte) {
    const t = String(texte ?? '').replace(/[\s\u00a0\u202f]/g, '').replace(/\u2212/g, '-').replace(',', '.');
    const f = t.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
    if (f) return Number(f[2]) ? Number(f[1]) / Number(f[2]) : NaN;
    return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}
const memeValeur = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 1e-9;

/**
 * UNE QUESTION GÉNÉRÉE, MISE AU NOMBRE DE PROPOSITIONS DU QCM (remarques 105
 * et 106). Rémy : « j'ai jamais vu des qcm où il y avait 4 réponses puis 3
 * réponses ». MESURÉ sur 859 questions tirées de 94 exercices : 82 % en ont
 * 4, 10 % en ont 2 (des Oui / Non), 7 % en ont 3, 1 % en ont 8.
 *
 *   · TROP : on garde la ou les bonnes, puis les leurres qui disent POURQUOI
 *     ils sont faux (ce sont des erreurs qu'on fait vraiment), dans l'ordre
 *     où ils étaient — la bonne réponse ne change pas de place pour autant ;
 *   · PAS ASSEZ : on complète avec les erreurs classiques du calcul quand il
 *     se lit (`lu`, de `lireLeCalcul`) ET qu'il donne la même bonne réponse
 *     que la question. On n'invente pas de leurre qu'on ne sait pas
 *     justifier : sans calcul lisible, la question est écartée — c'est le sort
 *     des « Oui / Non », qu'on ne complète pas ;
 *   · PLUSIEURS BONNES RÉPONSES quand le QCM n'en veut qu'une : écartée.
 *
 * @param {object} question  { texte, propositions: [{texte, juste, pourquoi}], … }
 * @param {number} n         le nombre voulu
 * @param {{plusieurs?: boolean, lu?: object|null}} o
 * @returns {object|null}    une COPIE à `n` propositions, ou null
 */
export function auNombreDePropositions(question, n, { plusieurs = false, lu = null } = {}) {
    if (!question || !Array.isArray(question.propositions)) return null;
    const props = question.propositions.map(p => ({ ...p }));
    const justes = props.filter(p => p.juste).length;
    if (!justes || (!plusieurs && justes > 1) || justes >= n) return null;
    const copie = (liste) => ({ ...question, propositions: liste });
    if (props.length === n) return copie(props);
    if (props.length > n) {
        const fausses = props.filter(p => !p.juste);
        // SANS DOUBLON : un leurre qui dit pourquoi figure dans les deux
        // listes, et compté deux fois il prenait la place d'un autre — une
        // question sur sept cents sortait à trois propositions (mesuré).
        const gardees = new Set([...new Set([...fausses.filter(p => String(p.pourquoi || '').trim()), ...fausses])]
            .slice(0, n - justes));
        return copie(props.filter(p => p.juste || gardees.has(p)));
    }
    // PAS ASSEZ : le calcul doit se lire, et donner la bonne réponse de la question.
    if (!lu || !Array.isArray(lu.leurres)) return null;
    const bonnes = props.filter(p => p.juste).map(p => valeurEcrite(p.texte));
    if (justes !== 1 || !memeValeur(bonnes[0], valeurEcrite(lu.juste))) return null;
    const ajout = [];
    for (const l of lu.leurres) {
        if (props.length + ajout.length >= n) break;
        const v = valeurEcrite(l.texte);
        if (!Number.isFinite(v) || [...props, ...ajout].some(p => memeValeur(valeurEcrite(p.texte), v))) continue;
        ajout.push({ texte: l.texte, juste: false, pourquoi: l.pourquoi || '' });
    }
    if (props.length + ajout.length < n) return null;
    // LES LEURRES AJOUTÉS NE FINISSENT PAS TOUJOURS EN D : on remélange,
    // avec l'énoncé pour graine — la même question donne le même ordre.
    return copie(melangerParGraine([...props, ...ajout], `${question.texte}|${n}`));
}

// ── LOT 3 : LA COLONNE PRONOTE, ET LA REPRISE ────────────────────────────
//
// Remarque 101 : « il faut faire 2,3,4 ». Le lot 3 porte trois gestes du
// bilan : neutraliser une question (au serveur, `neutraliserCopie`), recopier
// les notes dans Pronote, et redonner le QCM à ceux qui l'ont raté.

const sansAccents = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * LA CLÉ DE TRI DE PRONOTE : le nom de famille d'abord.
 *
 * Pronote range une classe par NOM. AtoutMath garde un nom en une chaîne, et
 * de deux formes :
 *   · « DURAND Léa » — la liste de Pronote importée : les mots en CAPITALES
 *     du début sont le nom, et c'est le seul cas où on le SAIT ;
 *   · « Léa Durand » — tapé à la main : on prend le dernier mot pour le nom.
 * La seconde est une supposition ; c'est pourquoi l'écran montre chaque nom à
 * côté de sa note, pour qu'on vérifie avant de coller.
 */
export function cleDePronote(nom) {
    const mots = String(nom ?? '').trim().split(/\s+/).filter(Boolean);
    const capitales = (m) => m.length > 1 && /\p{L}/u.test(m) && m === m.toUpperCase();
    let i = 0;
    while (i < mots.length && capitales(mots[i])) i++;
    let famille, prenom;
    if (i > 0) { famille = mots.slice(0, i); prenom = mots.slice(i); }
    else { famille = mots.slice(-1); prenom = mots.slice(0, -1); }
    return `${sansAccents(famille.join(' '))} ${sansAccents(prenom.join(' '))}`.trim();
}

/** « 13,5 » : la note sur `sur` (ou sur le total quand `sur` est nul), au centième. */
export function noteSur(points, total, sur) {
    if (points === null || points === undefined || !total) return null;
    const v = sur ? (Number(points) / Number(total)) * sur : Number(points);
    return Math.round(v * 100) / 100;
}

const ecrire = (v) => String(v).replace('.', ',');

/**
 * LA COLONNE À COLLER DANS PRONOTE — dans l'ordre de Pronote, une note par
 * ligne, « Abs » pour qui n'a pas rendu (le code d'absence que Pronote lit
 * dans une colonne de notes).
 *
 * @param {Array<{nom:string, points:?number, total:number}>} eleves
 * @param {number} sur 20, ou 0 pour « sur le total du QCM »
 */
export function colonnePronote(eleves, sur = 20) {
    return (eleves || []).slice()
        .sort((a, b) => cleDePronote(a.nom).localeCompare(cleDePronote(b.nom), 'fr'))
        .map(e => {
            const n = noteSur(e.points, e.total, sur);
            return { id: e.id, nom: e.nom, note: n, texte: n === null ? 'Abs' : ecrire(n) };
        });
}

/** Le CSV de la colonne : nom ; note — séparé par des points-virgules, avec le BOM d'Excel. */
export function csvPronote(lignes, titre, sur) {
    const cellule = (t) => (/[;"\n]/.test(t) ? `"${String(t).replace(/"/g, '""')}"` : String(t));
    return '﻿' + [`Élève;${cellule(`${titre} (sur ${sur || 'le total'})`)}`,
        ...lignes.map(l => `${cellule(l.nom)};${l.texte}`)].join('\r\n') + '\r\n';
}

/**
 * QUI REFAIT LE QCM : ceux qui l'ont rendu sous le seuil. PAS CEUX QUI NE
 * L'ONT PAS RENDU — la règle du rattrapage (`aRattraper`, core/seances.js) :
 * leur problème n'est pas la notion, c'est qu'ils n'ont pas composé.
 *
 * @param {number} seuil sur 20
 */
export function aReprendre(eleves, seuil = 10) {
    return (eleves || []).filter(e => e.points !== null && e.points !== undefined && e.total
        && noteSur(e.points, e.total, 20) < seuil);
}

/** Les questions à reprendre : réussies par moins de la moitié de la classe, non neutralisées. */
export const questionsRatees = (bilan) => ((bilan && bilan.questions) || [])
    .filter(q => q.copies && !q.neutralisee && q.reussite < 0.5).map(q => q.rang);

// ── LOT 4 : LE PAPIER ────────────────────────────────────────────────────
//
// Remarque 101 : « il faut faire 2,3,4 ». Le QCM s'imprime : le sujet, une
// grille-réponse où l'élève coche, et le corrigé du professeur. Avec deux
// sujets, A et B, deux voisins de table n'ont ni les questions ni les
// propositions dans le même ordre — c'est la parade ordinaire, et elle ne
// coûte rien quand c'est la machine qui mélange et qui fait les deux grilles.

/** Une graine entière tirée d'un texte (FNV-1a) : le sujet B est le même à chaque impression. */
function graineDe(texte) {
    let h = 2166136261;
    for (const c of String(texte)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
}

/** Un mélange reproductible, et jamais l'ordre de départ quand il y a de quoi changer. */
function melangerAvec(liste, graine) {
    const a = liste.slice();
    let x = graine || 1;
    for (let i = a.length - 1; i > 0; i--) {
        x = (Math.imul(x, 1103515245) + 12345) >>> 0;
        const j = x % (i + 1);
        [a[i], a[j]] = [a[j], a[i]];
    }
    // LE MÊME ORDRE QUE LE SUJET A NE SERAIT PAS UN SUJET B : on décale d'un cran.
    if (a.length > 1 && a.every((v, i) => v === liste[i])) a.push(a.shift());
    return a;
}

/**
 * LES SUJETS À IMPRIMER. Le sujet A est le QCM tel que le professeur l'a
 * écrit ; le sujet B en mélange les questions ET, dans chaque question, les
 * propositions. Chaque proposition garde sa place d'origine (`origine`) : la
 * clé est la même, seules les lettres changent.
 *
 * @param {{id?:string, titre:string, questions:Array}} qcm  le QCM AVEC sa clé (c'est le professeur qui imprime)
 * @param {{deux?:boolean}} o
 */
export function sujetsPapier(qcm, { deux = false, autre = null } = {}) {
    const enPapier = (q, rang) => ({
        rang, texte: q.texte, plusieurs: plusieursBonnes(q),
        propositions: (q.propositions || []).map((p, k) => ({ texte: p.texte, juste: !!p.juste, origine: k }))
    });
    const base = (qcm.questions || []).map(enPapier);
    const sujets = [{ nom: deux ? 'A' : '', questions: base }];
    if (deux) {
        const g = graineDe(`${qcm.id || qcm.titre}|B`);
        const ordre = melangerAvec(base.map((_, i) => i), g);
        sujets.push({ nom: 'B', questions: ordre.map((i, n) => {
            // D'AUTRES NOMBRES QUAND ON LE PEUT (remarque 103, piste 3) : une
            // question tirée d'un exercice est retirée au même rang, avec une
            // autre graine (`autreVersion`, core/qcmGenere.js). Sinon, la même
            // question, propositions mélangées.
            const v = autre ? autre(qcm.questions[i], i) : null;
            const q = v ? { ...enPapier(v, i), variee: true } : base[i];
            const props = melangerAvec(q.propositions.map((_, k) => k), g + 7919 * (n + 1));
            return { ...q, propositions: props.map(k => q.propositions[k]) };
        }) });
    }
    return sujets;
}

// ── LA GRILLE PAPIER, TAPÉE AU CLAVIER (remarques 109 et 110) ────────────
//
// Le professeur a ramassé des grilles ; il tape, pour chaque élève, les
// lettres cochées — « A C BD - A… ». On les LIT ici, on dit ce qui ne va pas
// avant d'envoyer, et l'on TRADUIT la feuille dans les termes du QCM rangé :
// le rang de la question, et l'identifiant d'origine de chaque proposition
// (celui que la copie en ligne envoie). Le serveur corrige ensuite avec SA
// clé, exactement comme une copie en ligne.
//
// LE SUJET B se traduit par le mélange qui l'a fait (`sujetsPapier`, une
// graine fixe : la même feuille à chaque calcul). Une question du B
// « avec d'autres nombres » n'a plus les propositions du QCM rangé : on la
// traduit par sa JUSTESSE — une bonne cochée devient une bonne du QCM, une
// fausse une fausse —, ce qui garde la note exacte (même nombre de
// propositions et de bonnes, voir `autreVersion`) ; seul le détail « quel
// leurre » du bilan en est approché.

/** Le crédit d'une question, comme le serveur le calcule (`creditDeQuestion`). */
export function creditDeChoix(justes, coches, penalite = 0) {
    if (!coches.length) return 0;
    const bonnes = justes.filter(Boolean).length;
    const nbJustes = coches.filter(k => justes[k]).length;
    // « 0 - pénalité », et non « -pénalité » : sans pénalité, -0 n'est pas 0
    // pour une comparaison stricte (vu à l'épreuve).
    if (bonnes === 1) return (coches.length === 1 && justes[coches[0]]) ? 1 : 0 - penalite;
    return Math.max(0 - penalite, Math.min(1, (nbJustes - (coches.length - nbJustes)) / bonnes)) + 0;
}

/**
 * LIRE UNE GRILLE TAPÉE.
 *
 *   · une lettre par question, dans l'ordre de la feuille ; sans espace,
 *     « ACBDA » se lit lettre à lettre ;
 *   · deux lettres collées pour une question à plusieurs réponses (« AC ») —
 *     les questions se séparent alors par des espaces ;
 *   · un tiret (ou un point, un zéro) pour une question laissée vide.
 *
 * @param {string} saisie
 * @param {object} sujet  un des `sujetsPapier(qcm, …)`
 * @param {object} qcm    le QCM rangé, clé comprise
 * @returns {{ ok: boolean, dits: string[], lues: object[], reponses: object, points: number, total: number }}
 */
export function lireUneGrille(saisie, sujet, qcm) {
    const qs = sujet.questions;
    const brut = String(saisie || '').toUpperCase().replace(/[–—]/g, '-').trim();
    const avecPlusieurs = qs.some(q => q.plusieurs);
    const separe = /[\s,;/|]/.test(brut);
    const jetons = !brut ? [] : separe ? brut.split(/[\s,;/|]+/).filter(Boolean) : [...brut];
    const dits = [];
    if (!separe && avecPlusieurs && jetons.length > 1) {
        dits.push('Ce QCM a des questions à plusieurs réponses : séparez les questions par des espaces (« A BD C »).');
    }
    if (jetons.length !== qs.length) {
        dits.push(`${jetons.length} réponse${jetons.length > 1 ? 's' : ''} lue${jetons.length > 1 ? 's' : ''} pour ${qs.length} questions`
            + ' — un tiret pour une question laissée vide.');
    }
    const neutres = new Set(((qcm.reglages || {}).neutralisees || []).map(Number));
    const penalite = Number((qcm.reglages || {}).penalite) || 0;
    const reponses = {};
    const lues = [];
    let points = 0;
    let total = 0;
    qs.forEach((q, i) => {
        const jeton = jetons[i];
        const vide = jeton === undefined || /^[-._0?]+$/.test(jeton);
        const coches = [];
        let faute = '';
        if (!vide) {
            for (const c of jeton) {
                const k = c.charCodeAt(0) - 65;
                if (k < 0 || k >= q.propositions.length || !/[A-Z]/.test(c)) {
                    faute = `question ${i + 1} : « ${c} » n'existe pas (${q.propositions.length} propositions)`;
                    break;
                }
                if (!coches.includes(k)) coches.push(k);
            }
            if (!faute && !q.plusieurs && coches.length > 1) faute = `question ${i + 1} : une seule réponse attendue`;
        }
        if (faute) dits.push(faute.charAt(0).toUpperCase() + faute.slice(1) + '.');
        // LA TRADUCTION : l'identifiant d'origine, ou la justesse pour une question variée.
        const origine = (qcm.questions || [])[q.rang] || { propositions: [] };
        let ids;
        if (q.variee) {
            const bonnes = origine.propositions.map((p, k) => (p.juste ? k : -1)).filter(k => k >= 0);
            const fausses = origine.propositions.map((p, k) => (p.juste ? -1 : k)).filter(k => k >= 0);
            ids = coches.map(k => (q.propositions[k].juste ? bonnes.shift() : fausses.shift())).filter(k => k !== undefined);
        } else {
            ids = coches.map(k => q.propositions[k].origine);
        }
        if (!faute) reponses[q.rang] = ids;
        const credit = faute ? 0 : creditDeChoix(q.propositions.map(p => p.juste), coches, penalite);
        const pts = Number(origine.points) || 1;
        if (!neutres.has(q.rang)) { points += credit * pts; total += pts; }
        lues.push({ num: i + 1, lettres: coches.map(lettreDe).join(''), vide, faute: !!faute,
            credit, neutralisee: neutres.has(q.rang) });
    });
    return { ok: !dits.length, dits, lues, reponses, points: Math.max(0, Math.round(points * 100) / 100), total };
}

/** « 1 : B · 2 : A, C » — le corrigé d'un sujet, en lettres. */
export const corrigeEnLettres = (sujet) => sujet.questions.map((q, i) =>
    `${i + 1} : ${q.propositions.map((p, k) => (p.juste ? lettreDe(k) : null)).filter(Boolean).join(', ')}`);
