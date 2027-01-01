// CE QUE RÉMY RENVOIE DEPUIS LE BANC D'ESSAI, remis à plat pour être lu :  node tools/lireRapportBanc.mjs <rapport.pdf> [dossier]
//
// Le PDF porte les images des pages annotées, et, rangés à part, ses avis et ses traits exacts (positions en dix-millièmes de la largeur de la page). On écrit les images et avis.json dans le dossier, et l'on dit page par page ce
// qui est écrit. Son écriture se LIT sur les images : un mot douteux se demande, il ne se devine pas.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { desserrer } from '../banc/js/noyau.js';
const [, , f, d = f && f.replace(/\.pdf$/i, '')] = process.argv; if (!f) { console.error('quel rapport ?'); process.exit(1); } const b = readFileSync(f), t = b.toString('latin1'); mkdirSync(d, { recursive: true });
let n = 0; for (const m of t.matchAll(/\/Filter\/DCTDecode\/Length (\d+)>>stream\n/g)) { const i = m.index + m[0].length; writeFileSync(`${d}/${String(++n).padStart(3, '0')}.jpg`, b.subarray(i, i + +m[1])); }
const m = t.match(/<<\/BancEssai 1\/Length (\d+)>>stream\n/); if (!m) { console.log(`${n} images dans ${d}. Ce rapport vient d'une version d'avant la 1.2 : pas de traits à part.`); process.exit(0); }
const c = JSON.parse(b.subarray(m.index + m[0].length, m.index + m[0].length + +m[1]).toString('utf8')); for (const p of c.pages) for (const k of Object.keys(p.traits)) p.traits[k] = desserrer(p.traits[k]); writeFileSync(`${d}/avis.json`, JSON.stringify(c, null, 1));
console.log(`${c.livre.nom} ${c.livre.version} · ${c.neuf ? 'le nouveau' : 'tout'} · ${c.avis.length} page(s) · ${n} images et avis.json dans ${d}`);
for (const a of c.avis) { const p = c.pages.find(x => x.page === a.page); console.log(`${a.page ? 'p. ' + a.page : 'LE LIVRE ENTIER'} : ${[a.verdict, a.note && a.note + '/5', a.reponse && `réponse « ${a.reponse} »`, ...a.etiquettes, a.remarque && `« ${a.remarque} »`, ...(a.epingles || []).map(e => `épingle ${e.k} (${e.etiquettes.join(', ')}${e.texte ? ' « ' + e.texte + ' »' : ''})`), p && 'à la main : ' + Object.entries(p.traits).map(([k, v]) => `${k} ${v.length}`).join(', ')].filter(Boolean).join(' · ')}`); }
