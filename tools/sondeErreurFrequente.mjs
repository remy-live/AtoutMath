// L'ERREUR FRÉQUENTE, AU NAVIGATEUR (remarque 209) — node tools/sondeErreurFrequente.mjs [1440|390]
// Trois élèves de la classe d'essai envoient la même réponse fausse ; le
// professeur, sur son direct, doit voir « Erreur fréquente · 3 élèves » sans
// recharger, puis « 📺 Au tableau » doit la projeter avec la bonne réponse.
import { ouvrirSonde } from './sonde.mjs';
const largeur = Number(process.argv[2] || 1440);
const s = await ouvrirSonde({ largeur, hauteur: largeur < 500 ? 844 : 900 });
const p = s.page;
try {
    await s.identifier();
    const e = await s.entrerCommeEleve();
    await p.waitForFunction(() => !document.getElementById('top-btn-direct').hidden, null, { timeout: 25000 });
    await p.click('#top-btn-direct');
    await p.waitForSelector('.dir-resume', { timeout: 15000 });
    console.log('avant : ligne d\'erreur =', await p.evaluate(() => !!document.querySelector('.dir-erreur')));
    // TROIS ÉLÈVES, PAR L'API DE LA SYNCHRONISATION : c'est le chemin que
    // prennent leurs réponses (un exercice tiré au hasard ne donnerait pas
    // trois fois la même question).
    const billets = (await s.billets()).slice(0, 3);
    const n = await p.evaluate(async (billets) => {
        let ok = 0;
        for (const [i, b] of billets.entries()) {
            const l = await (await fetch('api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ login: b.login, code: b.code }) })).json();
            if (!l.token) continue;
            const r = await fetch('api/sync', { method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + l.token },
                body: JSON.stringify({ deviceId: 'sonde', cursor: 0, events: [{ id: `abababab-0000-4000-8000-00000000000${i}`,
                    type: 'attempt', ts: Date.now(), payload: { exerciseId: 'calc-add', questionText: '−3 + 5',
                        given: '−8', expected: '2', correct: false } }] }) });
            if (r.ok) ok++;
        }
        return ok;
    }, billets);
    console.log('erreurs envoyées par', n, 'élèves :', billets.map(b => b.login).join(', '));
    const t0 = Date.now();
    await p.waitForSelector('.dir-erreur', { timeout: 30000 });
    console.log('ligne parue en', Date.now() - t0, 'ms, sans recharger :', (await p.textContent('.dir-erreur')).replace(/\s+/g, ' ').trim());
    await s.doitSeVoir('[data-erreur-tableau]');
    await p.screenshot({ path: `tools/tmp/erreur-direct-${largeur}.png` });
    await p.click('[data-erreur-tableau]');
    await p.waitForTimeout(500);   // la fenêtre s'ouvre en fondu
    await s.doitSeVoir('.dir-tableau');
    console.log('au tableau :', (await p.textContent('.dir-tableau')).replace(/\s+/g, ' ').trim());
    await p.screenshot({ path: `tools/tmp/erreur-tableau-${largeur}.png` });
    await e.fermer();
    console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), 'fenêtres', s.fenetresNatives.length);
} finally { await s.fermer(); }
