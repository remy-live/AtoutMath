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
