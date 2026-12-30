// LE BANC D'ESSAI EN UN SEUL FICHIER, à double-cliquer sur un ordinateur, sans Internet :  node tools/bancEnUnFichier.mjs <sortie.html>
//
// Rémy : « Il me faudrait aussi la version html pour mon ordi ». Un navigateur refuse les modules ouverts depuis le disque : on les met
// donc bout à bout, avec la feuille de style, la police et pdf.js. Rien n'est recopié à la main : ce qu'on corrige dans banc/ est corrigé
// ici au tour suivant.
import { readFileSync, writeFileSync } from 'node:fs';
const R = new URL('..', import.meta.url).pathname, lire = (f) => readFileSync(R + f, 'utf8'), b64 = (f) => readFileSync(R + f).toString('base64');
const ORDRE = ['noyau', 'pont', 'magasin', 'icones', 'feuille', 'source', 'app'], vus = new Set();
const js = ORDRE.map(m => {
    const noms = [], s = lire(`banc/js/${m}.js`)
        .replace(/^import (?:\* as (\w+)|(\{[^}]*\})) from '\.\/(\w+)\.js';/gm, (_, tout, des, q) => { if (!vus.has(q)) throw new Error(`${m}.js a besoin de ${q}.js, placé après lui`); return `const ${tout || des} = $${q};`; })
        .replace(/^export (const|let|function|async function) (\w+)/gm, (_, k, n) => { noms.push(n); return `${k} ${n}`; });
    if (/^\s*(import|export)\b/m.test(s)) throw new Error(`${m}.js : une forme d'import que je ne connais pas`);
    vus.add(m); return `const $${m} = (() => {\n${s}\nreturn { ${noms.join(', ')} };\n})();`;
}).join('\n').replace("'vendor/pdfjs/pdf.min.js'", "window.PDFJS('lib')").replace("'vendor/pdfjs/pdf.worker.min.js'", "window.PDFJS('ouvrier')").replace(/<\/script/gi, '<\\/script');
if ((js.match(/window\.PDFJS\(/g) || []).length !== 2) throw new Error('pdf.js n’est plus chargé comme avant');
const police = lire('vendor/outfit/outfit.css').replace(/url\('\.\/([^']+)'\)/g, (_, f) => `url(data:font/woff2;base64,${b64('vendor/outfit/' + f)})`);
const pdf = (q, f) => `<script type="text/plain" id="pdf-${q}">${b64('banc/vendor/pdfjs/' + f)}</script>\n`;
const amorce = "window.PDFJS = (q) => URL.createObjectURL(new Blob([Uint8Array.from(atob(document.getElementById('pdf-' + q).textContent), c => c.charCodeAt(0))], { type: 'text/javascript' }));";
const page = lire('banc/index.html').replace(/<!--[\s\S]*?-->\n?/g, '').replace(/<link rel="(?:manifest|icon|stylesheet)"[^>]*>\n?/g, '')
    .replace('</head>', () => `<link rel="icon" href="data:image/png;base64,${b64('banc/icone-192.png')}">\n<style>${police}\n${lire('banc/banc.css')}</style>\n</head>`)
    .replace('<script type="module" src="js/app.js"></script>', () => `${pdf('lib', 'pdf.min.js')}${pdf('ouvrier', 'pdf.worker.min.js')}<script>${amorce}\n(() => {\n${js}\n})();</script>`);
if (!page.includes('$app')) throw new Error('le programme n’est pas dans la page');
writeFileSync(process.argv[2], page); console.log('fait :', process.argv[2], Math.round(page.length / 1024), 'Ko');
