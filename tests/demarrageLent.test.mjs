// « L'APPLICATION N'A PAS DÉMARRÉ » NE SE DIT QUE POUR UNE PANNE.
//
// Le message paraissait au bout de six secondes, réseau lent ou pas, et restait
// ensuite par-dessus l'application démarrée. La mesure en vrai navigateur est
// dans tools/sondeDemarrageLent.mjs ; ici, on joue le même script de la page
// avec une horloge à la main.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const debut = page.indexOf('window.__atoutmathDemarre = false;');
const SCRIPT = page.slice(debut, page.indexOf('</script>', debut));

function monter() {
    const attentes = [], rondes = [], panneaux = [];
    const window = { addEventListener() {} };
    const document = {
        documentElement: { classList: { remove() {} } },
        createElement: () => ({ setAttribute() {}, remove() { panneaux.splice(0); } }),
        body: { appendChild: (el) => panneaux.push(el) }
    };
    Function('window', 'document', 'location', 'setTimeout', 'setInterval', 'clearInterval', SCRIPT)(
        window, document, { origin: '' }, (f) => attentes.push(f), (f) => rondes.push(f), () => rondes.splice(0));
    return { window, panneaux, sixSecondes: () => attentes.splice(0).forEach((f) => f()), uneRonde: () => [...rondes].forEach((f) => f()) };
}

test('tant que l’application se charge, on attend sans rien accuser', () => {
    const p = monter();
    for (let i = 0; i < 5; i++) { p.sixSecondes(); assert.equal(p.panneaux.length, 0, `tour ${i + 1}`); }
    p.window.__atoutmathDemarre = true; p.sixSecondes();
    assert.equal(p.panneaux.length, 0);
});

test('un fichier absent se dit aussitôt, et un chargement qui a échoué aussi', () => {
    const p = monter();
    p.window.__atoutmathErreurs.push('fichier introuvable : /js/app.js'); p.sixSecondes();
    assert.equal(p.panneaux.length, 1);
    assert.match(p.panneaux[0].innerHTML, /js\/app\.js/);
    const q = monter();
    q.window.__atoutmathCharge = false; q.sixSecondes();
    assert.equal(q.panneaux.length, 1);
});

test('et si elle démarre quand même, le message s’en va', () => {
    const p = monter();
    p.window.__atoutmathErreurs.push('une image'); p.sixSecondes(); p.uneRonde();
    assert.equal(p.panneaux.length, 1);
    p.window.__atoutmathDemarre = true; p.uneRonde();
    assert.equal(p.panneaux.length, 0);
});

test('la page dit quand l’application a fini d’arriver, réussie ou non', () => {
    assert.match(page, /try \{ await import\('\.\/js\/app\.js'\); \} finally \{ window\.__atoutmathCharge = false; \}/);
});
