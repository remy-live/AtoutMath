// LE LIEN COURT (remarque 250) — « Le lien le plus court sera le mieux. »
//
// Le chemin entier (professeur, visiteur, serveur muet) est dans
// `tools/sondeLienCourt.mjs`, le serveur dans `tools/testApi.php`. Ici : ce qui
// se casse sans navigateur — la forme d'une clé, l'accord des trois endroits
// qui la lisent, et ce que le scanner accepte.

import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import '../js/core/activities/index.js';
import { cleDe, estUnPetitCode, adresseCourte, courtDansLAdresse, raccourcir, codeDeLaCle, motDuRefus } from '../js/core/lienCourt.js';
import { demandeDeLAdresse } from '../js/core/portail.js';
import { Shortcodes, codeCourt } from '../js/core/shortcodes.js';
import { exercices } from '../js/data/catalog.js';
import { makePath, makeStep } from '../js/core/path.js';
import { defaultPolicy } from '../js/core/policy.js';
import { qrcode } from '../js/core/qrcode.js';

if (typeof globalThis.localStorage === 'undefined') {
    const m = new Map();
    globalThis.localStorage = {
        getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)),
        removeItem: k => m.delete(k), clear: () => m.clear()
    };
}

const lire = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const CONSONNES = 'BCDFGHJKLMNPRSTVWXZ';

function poserLAdresse(href) {
    const u = new URL(href);
    window.location = { href, origin: u.origin, hostname: u.hostname, pathname: u.pathname, search: u.search };
    window.__lienCourt = undefined;
}
beforeEach(() => {
    poserLAdresse('https://atout-math.fr/index.html');
    localStorage.clear();
});

test('UNE CLÉ : quatre consonnes, dans tous les habits qu\'un élève lui donne', () => {
    assert.equal(cleDe('KXRT'), 'KXRT');
    assert.equal(cleDe(' kx rt '), 'KXRT');
    assert.equal(cleDe('kx-rt'), 'KXRT');
    assert.equal(cleDe('KXRTB'), 'KXRTB', 'cinq, le jour où les quatre seront épuisées');
    for (const non of ['', null, 'KXR', 'KXRTBC', 'KAXR', 'KQRT', 'KX7T', 'bonjour']) assert.equal(cleDe(non), '', String(non));
});

test('UNE CLÉ N\'EST JAMAIS UN CODE D\'EXERCICE, et réciproquement', () => {
    // Sinon « KXRT » ouvrirait un exercice au lieu du travail rangé.
    for (let i = 0; i < 4000; i++) {
        const n = i % 2 ? 4 : 5;
        let c = '';
        for (let k = 0; k < n; k++) c += CONSONNES[Math.floor(Math.random() * CONSONNES.length)];
        assert.equal(Shortcodes.decodePath(c), null, `${c} se décode comme un exercice`);
    }
    for (const exo of exercices) {
        const c = codeCourt(exo.id);
        if (c) assert.equal(cleDe(c), '', c);
    }
});

test('LES QUATRE LECTEURS D\'UNE CLÉ PARLENT DU MÊME ALPHABET', () => {
    // La page, le module, Apache et PHP la reconnaissent chacun chez soi : un
    // seul qui dévie, et une affiche imprimée n'ouvre plus rien.
    const php = /LETTRES_DE_CLE = '([A-Z]+)'/.exec(lire('api/lib/liens.php'))[1];
    assert.equal(php, CONSONNES);
    const page = /var motif = '(.+)';/.exec(lire('index.html'))[1];
    const apache = /RewriteRule \^(.+)\$ index\.html \[NC,L\]/.exec(lire('.htaccess'))[1];
    const pour = { page: new RegExp('^' + page + '$', 'i'), apache: new RegExp('^' + apache + '$', 'i') };
    for (const [qui, re] of Object.entries(pour)) {
        for (const l of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
            assert.equal(re.test(l.repeat(4)), CONSONNES.includes(l), `${qui} : ${l}`);
        }
        for (const oui of ['LCR', 'LCR-12', 'lcr12', 'KXRTB']) assert.ok(re.test(oui), `${qui} refuse ${oui}`);
        for (const non of ['preparer', 'KXRTBC', 'LCR-123', 'LC', 'ADIEU']) assert.ok(!re.test(non), `${qui} accepte ${non}`);
    }
});

test('UN EXERCICE TEL QUEL N\'A PAS BESOIN DU SERVEUR', () => {
    assert.ok(estUnPetitCode('LCR') && estUnPetitCode('LCR-12'));
    for (const non of ['LCR-08-00-CABK', 'LCR-MHC', 'M2-eyJ', '']) assert.ok(!estUnPetitCode(non), non);
});

test('L\'ADRESSE LA PLUS COURTE, et « index.html » n\'y est pas', () => {
    assert.equal(adresseCourte('KXRT', true), 'https://atout-math.fr/KXRT');
    assert.equal(adresseCourte('KXRT', false), 'https://atout-math.fr/?KXRT');
    poserLAdresse('https://college.fr/maths/');
    assert.equal(adresseCourte('KXRT', true), 'https://college.fr/maths/KXRT');
});

test('LE SCANNER LIT NOS ADRESSES COURTES, ET PAS CELLES DES AUTRES', () => {
    for (const oui of ['https://atout-math.fr/KXRT', 'https://atout-math.fr/?KXRT', 'https://www.atout-math.fr/kxrt',
        'https://atout-math.fr/KXRT?utm_source=mail', 'https://atout-math.fr/?KXRT&fbclid=x']) {
        assert.equal(courtDansLAdresse(oui), 'KXRT', oui);
    }
    assert.equal(courtDansLAdresse('https://atout-math.fr/LCR-12'), 'LCR-12');
    // SANS INTERNET, le professeur prépare sur sa copie locale et les tablettes
    // gardent l'adresse du site : un code qui porte tout doit passer quand même.
    assert.equal(courtDansLAdresse('http://localhost:8000/?LCR-12'), 'LCR-12');
    for (const non of ['https://ailleurs.fr/KXRT', 'KXRT', 'https://atout-math.fr/', 'https://atout-math.fr/?code=M2-abc', 'bonjour', null]) {
        assert.equal(courtDansLAdresse(non), '', String(non));
    }
});

test('SANS INTERNET, UN PARCOURS RÉGLÉ VOYAGE ENTIER DANS SON QR CODE', () => {
    // Rémy, 22 décembre : « si on est purement en local sans connexion je ne
    // peux envoyer un lien par QR code d'un parcours avec des modifs sur les
    // paramètres ». Si : c'est le lien qui porte tout. Son exemple, 15
    // questions, 2 marches, 3 étapes. (L'ANCIEN lien : le condensé, qui en
    // porte quinze, a ses épreuves dans codeDense.test.mjs.)
    const P = () => makeStep('geo-pythagore', { marches: ['1', '3'] }, { nbItems: 15 });
    const M = () => makeStep('calc-micro-math', { circuit: 'stade', vitesse: 'lente' }, { nbItems: 8 });
    const S = () => makeStep('calc-sudoku', { taille: 4 }, { nbItems: 2 });
    for (const etapes of [[P(), M(), S()], [P(), M(), S(), P(), M(), S(), P()]]) {
        const lien = Shortcodes.shareUrl(makePath('Mon exemple', etapes, defaultPolicy()));
        assert.ok(qrcode(lien), `${etapes.length} étapes : ${lien.length} caractères, pas de QR`);
        const relu = Shortcodes.decodePath(Shortcodes.codeDeSeanceLu(lien));
        assert.deepEqual(relu.steps.map(s => [s.exerciseId, s.nbItems, s.overrides]),
            etapes.map(s => [s.exerciseId, s.nbItems, s.overrides]));
    }
    const src = sansCommentaires(lire('js/ui/partagerParcours.js'));
    assert.match(src, /imprimerLAffiche\(\{ nom, \.\.\.autonome, consigne: SCANNER_ICI \}\)/,
        'l\'affiche des tablettes sans internet a disparu : l\'autre porte un lien qu\'elles ne savent pas ouvrir');
});

test('LA PORTE S\'EFFACE DEVANT UN LIEN COURT COMME DEVANT L\'ANCIEN', () => {
    assert.equal(demandeDeLAdresse(), '');
    window.__lienCourt = 'KXRT';
    assert.equal(demandeDeLAdresse(), 'KXRT');
    poserLAdresse('https://atout-math.fr/?code=LCR-12');
    assert.equal(demandeDeLAdresse(), 'LCR-12');
});

test('OUVRIR : la clé lue une fois se rouvre sans réseau ; fausse et injoignable ne se confondent pas', async () => {
    const vrai = globalThis.fetch;
    const rendre = (status, corps) => async () => ({ status, ok: status < 400, json: async () => corps });
    try {
        globalThis.fetch = rendre(200, { code: 'M2-abc' });
        assert.deepEqual(await codeDeLaCle('KXRT'), { code: 'M2-abc' });
        globalThis.fetch = async () => { throw new Error('hors ligne'); };
        assert.deepEqual(await codeDeLaCle('KXRT'), { code: 'M2-abc' }, 'une clé déjà ouverte redemande internet');
        assert.deepEqual(await codeDeLaCle('BCDF'), { raison: 'reseau' });
        globalThis.fetch = rendre(404, { error: 'lien_inconnu' });
        assert.deepEqual(await codeDeLaCle('BCDF'), { raison: 'inconnue' });
        // UN HÉBERGEUR SANS L'API REND 404 AUSSI : ce n'est pas l'élève qui s'est trompé.
        globalThis.fetch = rendre(404, null);
        assert.deepEqual(await codeDeLaCle('BCDF'), { raison: 'reseau' });
        assert.notEqual(motDuRefus('reseau'), motDuRefus('inconnue'));
        assert.match(motDuRefus('reseau'), /internet/);
    } finally { globalThis.fetch = vrai; }
});

test('SANS COMPTE DE PROFESSEUR, ON LE DIT, et la fenêtre garde un lien qui marche', async () => {
    const r = await raccourcir('M2-xyz');
    assert.ok(r.erreur && !r.cle, JSON.stringify(r));
    const src = sansCommentaires(lire('js/ui/partagerParcours.js'));
    assert.match(src, /montrer\(\{ lien: autonome\.lien, lettres: autonome\.code, erreur: range\.erreur \}\)/);
});

test('PLUS PERSONNE N\'OUVRE UN CODE SANS SAVOIR OUVRIR UNE CLÉ', () => {
    // `applyCode` seul rend « code inconnu » devant quatre lettres justes.
    for (const f of ['js/app.js', 'js/ui/portailUI.js', 'js/ui/pathView.js']) {
        assert.doesNotMatch(sansCommentaires(lire(f)), /\bapplyCode\b/, f);
    }
});
