// LA TRAVERSÉE PIÉGÉE — chaque radeau dit vrai.
//
// Rémy, remarque 115 : « 2. Oui » — toutes les erreurs mathématiques de sa
// page corrigées, selon la convention française. La lecture en avait trouvé
// trois à la main (« −2 − 1 » piège de « Égal à −3 », « 24 − 8 ÷ 2 » piège de
// « Résultat = 20 », « Supérieur à 10 » au sens strict). Une relecture à la
// main en laisse toujours passer : on CALCULE donc chaque expression de
// chaque liste, et le LIBELLÉ de la règle dit ce qu'il faut vérifier.
//
// UNE RÈGLE DONT LE LIBELLÉ N'EST PAS RECONNU FAIT TOMBER L'ÉPREUVE : la
// prochaine règle qu'on ajoutera sera vérifiée, ou l'on saura qu'elle ne
// l'est pas.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BANQUES_TP, NOTIONS_TP, tirerUneRegle, ecrireMoins } from '../js/games/traverseePiegeeRegles.js';
import { morceauxEnColonnes, porteUneFractionEnLigne, enColonnes } from '../js/core/maths/fractionColonne.js';

// ── UN PETIT ÉVALUATEUR, POUR CE QUE LES RADEAUX PORTENT ─────────────────────

const HAUTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

function jetons(source) {
    const s = String(source).replace(/−/g, '-').replace(/(\d) (?=\d{3}(?!\d))/g, '$1');
    const out = [];
    for (let i = 0; i < s.length;) {
        const c = s[i];
        if (c === ' ') { i++; continue; }
        if (/\d/.test(c)) {
            const m = /^\d+(?:,\d+)?/.exec(s.slice(i));
            out.push({ t: 'n', v: Number(m[0].replace(',', '.')) });
            i += m[0].length; continue;
        }
        if (HAUTS.includes(c) || c === '⁻') {
            let j = i, signe = 1, txt = '';
            if (s[j] === '⁻') { signe = -1; j++; }
            while (j < s.length && HAUTS.includes(s[j])) { txt += HAUTS.indexOf(s[j]); j++; }
            out.push({ t: 'exp', v: signe * Number(txt) });
            i = j; continue;
        }
        if ('+-×÷/()%√πx'.includes(c)) { out.push({ t: c }); i++; continue; }
        throw new Error(`signe inattendu « ${c} » dans « ${source} »`);
    }
    return out;
}

/** La valeur d'une expression, x étant donné. */
function valeur(source, x = NaN) {
    const j = jetons(source);
    let k = 0;
    const voir = () => j[k] && j[k].t;
    const commenceUnPrimaire = () => ['n', 'x', 'π', '√', '('].includes(voir());
    function primaire() {
        const a = j[k++];
        if (!a) throw new Error(`fin inattendue dans « ${source} »`);
        if (a.t === 'n') return a.v;
        if (a.t === 'x') return x;
        if (a.t === 'π') return Math.PI;
        if (a.t === '√') return Math.sqrt(primaire());
        if (a.t === '(') { const v = somme(); k++; return v; }
        throw new Error(`« ${a.t} » inattendu dans « ${source} »`);
    }
    function puissance() {
        let v = primaire();
        if (voir() === '%') { k++; v /= 100; }
        if (voir() === 'exp') v = v ** j[k++].v;
        return v;
    }
    function unaire() { if (voir() === '-') { k++; return -unaire(); } return puissance(); }
    function produit() {
        let v = unaire();
        for (;;) {
            if (voir() === '×') { k++; v *= unaire(); }
            else if (voir() === '÷' || voir() === '/') { k++; v /= unaire(); }
            else if (commenceUnPrimaire()) v *= unaire();
            else return v;
        }
    }
    function somme() {
        let v = produit();
        for (;;) {
            if (voir() === '+') { k++; v += produit(); }
            else if (voir() === '-') { k++; v -= produit(); }
            else return v;
        }
    }
    const v = somme();
    if (k !== j.length) throw new Error(`reste illisible dans « ${source} »`);
    return v;
}

const proche = (a, b) => Math.abs(a - b) < 1e-9;
const entier = (v) => proche(v, Math.round(v));
const premier = (v) => {
    if (!entier(v) || v < 2) return false;
    for (let d = 2; d * d <= v; d++) if (v % d === 0) return false;
    return true;
};
const POUR_X = [-2, 0.5, 1, 3, 7];

/** Ce que la règle demande, lu dans son libellé. */
function verificateur(label) {
    const l = ecrireMoins(label).replace(/−/g, '-');
    let m;
    if ((m = /^Multiple de (\d+)$/.exec(l))) return (e) => entier(valeur(e)) && Math.round(valeur(e)) % Number(m[1]) === 0;
    if ((m = /^Diviseur de (\d+)$/.exec(l))) return (e) => entier(valeur(e)) && Number(m[1]) % Math.round(valeur(e)) === 0;
    if (l === 'Nombre pair') return (e) => entier(valeur(e)) && Math.round(valeur(e)) % 2 === 0;
    if (l === 'Nombre impair') return (e) => entier(valeur(e)) && Math.abs(Math.round(valeur(e)) % 2) === 1;
    if (l === 'Nombre entier') return (e) => entier(valeur(e));
    if ((m = /^Strictement supérieur à (\S+)$/.exec(l))) return (e) => valeur(e) > valeur(m[1]) + 1e-12;
    if ((m = /^Supérieur à (\S+)$/.exec(l))) return (e) => valeur(e) >= valeur(m[1]) - 1e-12;
    if (/^(Produit )?[Ss]trictement négatif/.test(l)) return (e) => valeur(e) < -1e-12;
    if (/^Strictement positif/.test(l)) return (e) => valeur(e) > 1e-12;
    if (l === 'Nombre premier') return (e) => premier(valeur(e));
    if (l === 'Puissance de 2') return (e) => { const v = valeur(e); return entier(v) && v >= 1 && entier(Math.log2(v)); };
    if (l === 'Carré parfait') return (e) => { const v = valeur(e); return entier(v) && v >= 0 && entier(Math.sqrt(v)); };
    if (l === 'Écriture scientifique') {
        return (e) => {
            const s = /^(-?\d+(?:,\d+)?) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(e);
            if (!s) return false;
            const a = Math.abs(Number(s[1].replace(',', '.')));
            return a >= 1 && a < 10;
        };
    }
    if (l === 'Nombre rationnel') {
        return (e) => !e.includes('π')
            && [...e.matchAll(/√(\d+)/g)].every(r => entier(Math.sqrt(Number(r[1]))));
    }
    if ((m = /^Solution de (.+) = (.+)$/.exec(l))) {
        return (e) => proche(valeur(m[1], valeur(e)), valeur(m[2]));
    }
    if ((m = /^Image de (\S+) par f\(x\) = (.+)$/.exec(l))) {
        return (e) => proche(valeur(e), valeur(m[2], valeur(m[1])));
    }
    if ((m = /^(?:Priorités : )?Résultat = (\S+)$/.exec(l))) return (e) => proche(valeur(e), valeur(m[1]));
    if ((m = /^(?:Égal à|Fraction =) (.+)$/.exec(l))) {
        const cible = m[1];
        if (cible.includes('x')) return (e) => POUR_X.every(x => proche(valeur(e, x), valeur(cible, x)));
        return (e) => proche(valeur(e), valeur(cible));
    }
    return null;
}

/** Toutes les règles qu'une fabrique peut rendre, en balayant son générateur. */
function toutesLesRegles() {
    const vues = new Map();
    for (const [niveau, banque] of Object.entries(BANQUES_TP)) {
        for (const [notion, fabriques] of Object.entries(banque)) {
            for (const f of fabriques) {
                for (let i = 0; i < 40; i++) {
                    const r = f(() => i / 40);
                    vues.set(`${niveau} · ${notion} · ${r.label}`, r);
                }
            }
        }
    }
    return vues;
}

// ── LES ÉPREUVES ────────────────────────────────────────────────────────────

test('l\'évaluateur lit ce que les radeaux portent', () => {
    assert.equal(valeur('24 - 8 ÷ 2'), 20);
    assert.equal(valeur('(-2) × (-3) × (-4)'), -24);
    assert.equal(valeur('10⁴ × 10⁻¹'), 1000);
    assert.equal(valeur('1 000'), 1000);
    assert.equal(valeur('√25/2'), 2.5);
    assert.equal(valeur('50%'), 0.5);
    assert.equal(valeur('(x + 3)(x + 3)', 2), 25);
    assert.equal(valeur('9 + 6x + x²', 2), 25);
    assert.equal(valeur('−6 + 1'), -5);
});

test('CHAQUE radeau bon vérifie sa règle, et CHAQUE piège ne la vérifie pas', () => {
    const regles = toutesLesRegles();
    assert.ok(regles.size >= 40, `${regles.size} règles seulement — le balayage des fabriques ne voit pas tout`);
    const fautes = [];
    for (const [nom, r] of regles) {
        const verifie = verificateur(r.label);
        if (!verifie) { fautes.push(`${nom} : aucun vérificateur ne lit ce libellé`); continue; }
        for (const e of r.valides) if (!verifie(e)) fautes.push(`${nom} : « ${e} » est donné BON, et ne vérifie pas la règle`);
        for (const e of r.pieges) if (verifie(e)) fautes.push(`${nom} : « ${e} » est donné PIÈGE, et vérifie la règle`);
    }
    assert.deepEqual(fautes, []);
});

test('« supérieur à » est large en France : la règle stricte le DIT', () => {
    for (const r of toutesLesRegles().values()) {
        if (/supérieur à/i.test(r.label)) {
            assert.match(r.label, /^Strictement/, `« ${r.label} » refuse l'égalité sans le dire`);
        }
    }
});

test('aucune explication ne dit que 0 n\'est ni positif ni négatif', () => {
    for (const [nom, r] of toutesLesRegles()) {
        for (const e of [...r.pieges, ...r.valides]) {
            assert.ok(!/ni positif ni négatif/.test(r.explain(e)), `${nom}, « ${e} »`);
        }
    }
});

test('une explication parle du radeau qu\'elle explique', () => {
    const r = tirerUneRegle('4e', 'produits_relatifs', () => 0);
    assert.match(r.explain('0 × (-7)'), /vaut 0/);
    const sci = tirerUneRegle('4e', 'puissances', () => 0.99);
    assert.equal(sci.label, 'Écriture scientifique');
    assert.match(sci.explain('5 × 4²'), /puissance de 10/);
    const p3 = tirerUneRegle('3e', 'premiers3', () => 0);
    assert.match(p3.explain('1'), /n’est pas premier/);
});

test('chaque notion du menu a ses règles, et chaque règle sa compétence', () => {
    for (const [niveau, notions] of Object.entries(NOTIONS_TP)) {
        for (const n of notions) {
            assert.ok(BANQUES_TP[niveau][n.id], `${niveau} · ${n.id} : notion du menu sans banque`);
            const r = tirerUneRegle(niveau, n.id, () => 0.3);
            assert.match(r.competence, /^[a-z]+\.[a-z.\-]+$/, `${niveau} · ${n.id} : compétence « ${r.competence} »`);
        }
    }
});

test('le vrai signe moins, et seulement le moins mathématique', () => {
    assert.equal(ecrireMoins('-7 + 2'), '−7 + 2');
    assert.equal(ecrireMoins('4 - 9'), '4 − 9');
    assert.equal(ecrireMoins('(-3) × 4'), '(−3) × 4');
    assert.equal(ecrireMoins('x² - 8x + 16'), 'x² − 8x + 16');
    assert.equal(ecrireMoins('-√36'), '−√36');
    assert.equal(ecrireMoins('Égal à -4'), 'Égal à −4');
    assert.equal(ecrireMoins('10⁴ × 10⁻¹'), '10⁴ × 10⁻¹');
    assert.equal(ecrireMoins('anti-piège'), 'anti-piège');
});

test('AUCUNE fraction de radeau ne reste à plat : chacune s\'empile', () => {
    // « Aucune fraction à plat » (CLAUDE.md §1). Le canevas dessine les
    // morceaux que rend `morceauxEnColonnes` : une barre oblique qui reste
    // dans un morceau de TEXTE serait dessinée à plat.
    const fautes = [];
    for (const [nom, r] of toutesLesRegles()) {
        for (const e of [r.label, ...r.valides, ...r.pieges]) {
            const morceaux = morceauxEnColonnes(ecrireMoins(e));
            if (morceaux.some(m => m.texte !== undefined && m.texte.includes('/'))) fautes.push(`${nom} : « ${e} »`);
        }
    }
    assert.deepEqual(fautes, []);
});

test('les morceaux empilent ce que l\'écran empile', () => {
    assert.deepEqual(morceauxEnColonnes('π/2'), [{ haut: 'π', bas: '2' }]);
    assert.deepEqual(morceauxEnColonnes('√25/2'), [{ haut: '√25', bas: '2' }]);
    assert.deepEqual(morceauxEnColonnes('(−3)/(−4)'), [{ haut: '−3', bas: '−4' }]);
    assert.deepEqual(morceauxEnColonnes('1 − 1/2'), [{ texte: '1 − ' }, { haut: '1', bas: '2' }]);
    assert.deepEqual(morceauxEnColonnes('3/2 × 1/2'), [{ haut: '3', bas: '2' }, { texte: ' × ' }, { haut: '1', bas: '2' }]);
    assert.deepEqual(morceauxEnColonnes('50%'), [{ texte: '50%' }]);
    assert.ok(!porteUneFractionEnLigne(enColonnes('π/2')) || !enColonnes('π/2').includes('π/2'));
});

// ── LE JEU DANS LE LOGICIEL : ce qui a été décidé, gardé à la source ────────

import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
const lire = (p) => sansCommentaires(readFileSync(new URL('../' + p, import.meta.url), 'utf8'));
const MOTEUR = lire('js/games/traverseePiegeeMoteur.js');
const PONT = lire('js/games/traverseePiegee.js');

test('« Pas de carnet » : le pont ne rapporte jamais une erreur', () => {
    // Rémy, remarque 115. Un palier atteint est une réussite de l'étape ;
    // rien d'autre ne remonte.
    assert.ok(!/onWrongAnswer/.test(PONT), 'le pont appelle onWrongAnswer');
    assert.match(PONT, /palierAtteint[\s\S]*onCorrectAnswer/);
    assert.match(lire('js/core/activities/index.js'), /'traversee-piegee',\s*\n/, 'l\'exercice doit être déclaré sans note');
});

test('en quittant, tout s\'arrête : boucle, clavier, son', () => {
    // Sa page relançait sa boucle sans fin et écoutait la fenêtre pour
    // toujours ; mesuré dans le logiciel, l'horloge du jeu avançait encore
    // après la sortie tant que rien ne l'arrêtait.
    assert.ok(!/window\.addEventListener/.test(MOTEUR), 'un écouteur de fenêtre qu\'on ne détache pas');
    assert.ok(!/window\.onload/.test(MOTEUR), 'un module arrive après le chargement : onload ne viendrait pas');
    assert.match(MOTEUR, /cancelAnimationFrame\(idBoucle\)/);
    assert.match(MOTEUR, /removeEventListener\(type, f, o\)/);
    assert.match(MOTEUR, /audio\.ctx\.close\(\)/);
    assert.match(PONT, /pause\(\)\s*\{[\s\S]*?this\.jeu\.arreter\(\)/);
});

test('le stockage peut être refusé : rien ne l\'appelle sans garde', () => {
    const appels = MOTEUR.match(/localStorage\.\w+/g) || [];
    assert.deepEqual(appels, ['localStorage.getItem', 'localStorage.setItem'], 'seuls « lire » et « ecrire » touchent au stockage');
});

test('ce qui se montre passe par les fractions en colonnes et le vrai moins', () => {
    assert.match(MOTEUR, /ruleText\.innerHTML = afficherEnColonnes\(ecrireMoins\(state\.rule\.label\)\)/);
    assert.match(MOTEUR, /'gameover-reason'\)\.innerHTML = afficherEnColonnes\(ecrireMoins\(reason\)\)/);
    assert.match(MOTEUR, /dessinerExpression\(raft\.expr,/);
    assert.ok(!/fillText\(raft\.expr/.test(MOTEUR), 'un radeau écrit son expression à plat');
});

test('à la téléportation par les bords, le radeau passe avec le joueur', () => {
    // Mesuré six fois sur six avant : le joueur passait seul, et tombait.
    assert.match(MOTEUR, /p\.col -= COLS;\s*raft\.x -= COLS;/);
    assert.match(MOTEUR, /p\.col \+= COLS;\s*raft\.x \+= COLS;/);
});
