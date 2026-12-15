// UN ÉCOUTEUR QU'ON RETIRE DOIT EXISTER.
//
// `removeEventListener('message', surDebout)` avec un `surDebout` qui n'était
// déclaré nulle part : rien ne se voyait au chargement, et quinze secondes
// après chaque lancement de Python, la limite de patience levait une
// ReferenceError sur l'écran où l'élève se trouvait alors (balayage du
// 15 décembre, « don-probabilites » ouvert après « Python Pas à Pas »).
//
// La règle est étroite : dans un même fichier, le nom passé à
// `removeEventListener` doit y être déclaré (const, let, function) ou reçu en
// paramètre. Elle ne juge pas QUEL écouteur on retire, seulement qu'il existe.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { sansCommentaires } from './helpers.mjs';

function fichiers(dossier) {
    return fs.readdirSync(dossier, { withFileTypes: true }).flatMap(d => {
        const p = path.join(dossier, d.name);
        return d.isDirectory() ? fichiers(p) : (p.endsWith('.js') ? [p] : []);
    });
}

test('UN ÉCOUTEUR RETIRÉ EST UN NOM QUI EXISTE DANS SON FICHIER', () => {
    const fautes = [];
    for (const f of fichiers('js')) {
        const src = sansCommentaires(fs.readFileSync(f, 'utf8'));
        const retraits = /removeEventListener\(\s*['"`][\w-]+['"`]\s*,\s*([A-Za-z_$][\w$]*)\s*[,)]/g;
        // LES APPELS DE RETRAIT SONT EFFACÉS AVANT DE CHERCHER LA DÉCLARATION :
        // sans cela, « , surDebout) » se reconnaissait lui-même comme un
        // paramètre, et l'épreuve passait avec le défaut (vu tomber à vide).
        const reste = src.replace(retraits, '');
        for (const m of src.matchAll(retraits)) {
            const nom = m[1];
            const declare = new RegExp(`(const|let|var|function)\\s+${nom}\\b|[(,]\\s*${nom}\\s*[,)=]|\\b${nom}\\s*=>`).test(reste);
            if (!declare) fautes.push(`${f} : ${nom}`);
        }
    }
    assert.deepEqual(fautes, []);
});
