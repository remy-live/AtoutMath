// LA CARTE D'UN LIVRE, RANGÉE DANS SON PDF : pour chaque page d'énigme, son numéro, son titre, le fichier qui la dessine, la page de sa solution.
//
// Rémy : « j'aurai au moins 200 pages et il faut […] que tu saches le bon fichier si je te fais un rapport ». Le numéro de page ne suffit pas :
// d'une édition à l'autre l'ordre change. Le Banc d'essai (banc/) lit cette carte et la recopie dans le rapport.
//
//   import { graver } from './carte.mjs';  graver('livre.pdf', { livre: 'De fil en aiguille', version: 'v1508', pages: [[3, 1, 'Titre', 'fil/pages/001.mjs', 104], …] })
//
// ON AJOUTE À LA FIN, ON NE RÉÉCRIT RIEN : c'est la « mise à jour incrémentale » prévue par le format PDF — un objet de plus, une petite table, et
// l'adresse de la table d'avant. Les 60 Mo d'images ne bougent pas, et tous les lecteurs l'acceptent.
import { appendFileSync, closeSync, fstatSync, openSync, readSync } from 'node:fs';

const lireBout = (f, de, n) => { const d = openSync(f, 'r'), t = fstatSync(d).size, a = de < 0 ? Math.max(0, t + de) : de, b = Buffer.alloc(Math.min(n, t - a)); readSync(d, b, 0, b.length, a); closeSync(d); return { t, s: b.toString('latin1') }; };
export function graver(fichier, carte) {
    const { t, s } = lireBout(fichier, -65536, 65536), sx = [...s.matchAll(/startxref\s+(\d+)\s+%%EOF/g)].pop(), tr = [...s.matchAll(/trailer\s*<<([\s\S]*?)>>\s*startxref/g)].pop(); if (!sx || !tr) throw new Error('ce PDF n’a pas de table classique : ' + fichier);
    const lu = (re) => (tr[1].match(re) || [])[1], taille = Number(lu(/\/Size\s+(\d+)/)), racine = lu(/\/Root\s+(\d+\s+\d+\s+R)/), id = (tr[1].match(/\/ID\s*\[[\s\S]*?\]/) || [''])[0]; if (!taille || !racine) throw new Error('fin de PDF illisible : ' + fichier);
    const b64 = Buffer.from(JSON.stringify(carte), 'utf8').toString('base64'), titre = '<FEFF' + Buffer.from(carte.livre, 'utf16le').swap16().toString('hex').toUpperCase() + '>', debut = `\n${taille} 0 obj\n<</Title ${titre} /AtoutMathCarte (`, objet = `${debut}${b64})>>\nendobj\n`, xref = t + objet.length;
    appendFileSync(fichier, Buffer.from(`${objet}xref\n${taille} 1\n${String(t + 1).padStart(10, '0')} 00000 n \ntrailer\n<</Size ${taille + 1} /Root ${racine} /Info ${taille} 0 R ${id} /Prev ${sx[1]}>>\nstartxref\n${xref}\n%%EOF\n`, 'latin1')); return b64.length;
}
