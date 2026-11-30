// TOUTES LES RÈGLES « À RETENIR » SUR UNE FEUILLE, pour que Rémy les relise.
//
//   node tools/feuilleDesRegles.mjs [sortie.pdf]     → tools/tmp/regles-a-retenir.pdf
//
// RÉMY : « Oui fais moi une seule feuille qui les liste toutes ». Chaque notion
// a un court texte de cours, imprimé en tête de sa page ; ils ont été rédigés
// par la machine, et c'est à lui de dire s'ils sont SON cours. Soixante-quatre
// pages à feuilleter ne se relisent pas ; une feuille recto verso, si.
//
// ELLES SONT NUMÉROTÉES, dans l'ordre de la galerie : « la 37 » se dit plus
// vite que son titre, et une correction dictée ne se trompe pas de notion.
//
// LES FRACTIONS SONT EN COLONNES, ici comme partout — « je ne veux que des
// fractions en colonnes ». C'est pourquoi la feuille se fabrique DANS
// l'application, avec ses feuilles de style et `afficherEnColonnes`, et pas à
// partir du texte brut : un fichier texte les aurait remises à plat.
//
// ON LA REFAIT APRÈS CHAQUE CORRECTION : elle lit les règles où elles vivent
// (le champ `retenir` de chaque notion), jamais une copie.

import { ouvrirSonde } from './sonde.mjs';

const sortie = process.argv[2] || 'tools/tmp/regles-a-retenir.pdf';
const s = await ouvrirSonde({ largeur: 1100, hauteur: 900 });
try {
    await s.identifier();
    const compte = await s.page.evaluate(async () => {
        const { notionsEnImages } = await import('./js/core/galerieDiaporamas.js');
        const { diaporamaDe } = await import('./js/core/diaporama.js');
        const { afficherEnColonnes } = await import('./js/core/maths/fractionColonne.js');
        const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const notions = notionsEnImages().map(n => diaporamaDe(n.id)).filter(Boolean);
        const feuilles = [...document.querySelectorAll('link[rel="stylesheet"]')].map(l => l.href);
        const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Les règles « À retenir »</title>
${feuilles.map(h => `<link rel="stylesheet" href="${h}">`).join('')}
<style>
    @page { size: A4; margin: 11mm 10mm; }
    html, body { display: block !important; height: auto !important; width: auto !important; overflow: visible !important;
        background: #fff !important; color: #111; }
    body { margin: 0; padding: 0; font-family: Helvetica, Arial, sans-serif; font-size: 8.4pt; line-height: 1.34; }
    .fr-tete { border-bottom: 2px solid #111; padding-bottom: 4px; margin-bottom: 7px; display: flex; justify-content: space-between; align-items: baseline; }
    .fr-tete h1 { font-size: 13pt; margin: 0; }
    .fr-tete span { font-size: 8pt; color: #475569; }
    .fr-liste { column-count: 2; column-gap: 7mm; column-rule: 1px solid #cbd5e1; }
    .fr-regle { break-inside: avoid; margin: 0 0 5.5px; }
    .fr-regle b { font-weight: 800; }
    .fr-num { display: inline-block; min-width: 1.9em; font-weight: 800; }
</style></head><body>
    <div class="fr-tete"><h1>Les ${notions.length} règles « À retenir »</h1><span>à relire — donnez le numéro et la phrase à changer</span></div>
    <div class="fr-liste">${notions.map((d, i) => `<p class="fr-regle"><span class="fr-num">${i + 1}.</span><b>${esc(d.titre)}.</b> ${afficherEnColonnes(d.retenir)}</p>`).join('')}</div>
</body></html>`;
        document.open(); document.write(html); document.close();
        await new Promise(r => setTimeout(r, 900));
        await document.fonts.ready;
        return { notions: notions.length, sansRegle: notions.filter(d => !d.retenir).map(d => d.id),
            fractions: document.querySelectorAll('.fr-liste [class*="frac"]').length };
    });
    await s.page.emulateMedia({ media: 'print' });
    await s.page.pdf({ path: sortie, format: 'A4', printBackground: true, preferCSSPageSize: true });
    console.log(`${compte.notions} règles → ${sortie} — fractions en colonnes : ${compte.fractions}`
        + (compte.sansRegle.length ? ` — SANS RÈGLE : ${compte.sansRegle.join(', ')}` : ''));
} finally { await s.fermer(); }
