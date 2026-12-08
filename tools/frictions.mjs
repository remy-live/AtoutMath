#!/usr/bin/env node
// LE JOURNAL DES FRICTIONS, LU PAR UNE MACHINE — docs/frictions.md.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// POURQUOI CE FICHIER EXISTE (remarque 111, `/distill` du 8 décembre).
//
// Le rappel de début de session comptait les entrées par `^## \*\*` — la forme
// des titres des trois premiers jours. Le journal en a pris QUATRE autres
// depuis (`## Titre`, `**Titre** — date`, `**~~Titre~~**`, des titres sans
// date) : mesuré le 8 décembre, le rappel annonçait 43 entrées en attente sur
// 435, et n'en voyait plus aucune depuis le 29 septembre. Un rappel qui se tait
// ressemble exactement à un journal vide.
//
// UNE ENTRÉE, C'EST : un titre, puis une liste à puces. On ne s'appuie donc
// pas sur la FORME du titre, qui a changé, mais sur ce qui le suit — la
// première puce. C'est ce qui ne change pas d'une écriture à l'autre.
//
//   node tools/frictions.mjs                  le compte, et les dix entrées les plus récidivistes
//   node tools/frictions.mjs --compte         le nombre d'entrées ouvertes, seul (pour le rappel)
//   node tools/frictions.mjs --liste          toutes les entrées ouvertes : ligne · date · récidives · titre
//   node tools/frictions.mjs --normaliser     réécrit chaque titre en « ## Titre — date » (fermé : « ## ~~Titre~~ — date »)
//   node tools/frictions.mjs --fermer <fermetures.json>
//        [{ "ligne": 1234, "par": "ce qui la remplace" }, …] — barre chaque entrée et écrit sous
//        son titre ce qui la remplace. Refuse tout si une ligne ne désigne pas un titre ouvert.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ICI = dirname(fileURLToPath(import.meta.url));
export const JOURNAL = join(ICI, '..', 'docs', 'frictions.md');

/** Un titre, débarrassé de ses habits : `## `, `**…**`, `~~…~~`, et la date à part. */
function lireTitre(ligne) {
    let t = ligne.replace(/^##\s+/, '').trim();
    let date = '';
    // LA DATE est ce qui suit le DERNIER « — » — un titre peut en contenir un
    // (« L'accent grave, douzième fois — et cette fois c'est bash… ») : on ne
    // la prend que si elle ressemble à une date.
    const d = t.match(/\s+—\s+([^—]+)$/);
    if (d && /\d{4}|\d{1,2}(er)?\s+[a-zéû]+/.test(d[1]) && d[1].length < 40) { date = d[1].trim(); t = t.slice(0, d.index).trim(); }
    const ferme = /~~/.test(t);
    t = t.replace(/^\*\*(.*)\*\*$/, '$1').replace(/^~~(.*)~~$/, '$1').replace(/^\*\*(.*)\*\*$/, '$1').trim();
    return { titre: t, date, ferme };
}

/**
 * LES ENTRÉES DU JOURNAL : `{ ligne, titre, date, ferme, recidives }`.
 * `ligne` est le numéro (à partir de 1) de la ligne du titre.
 */
export function lireLeJournal(texte) {
    const lignes = texte.split('\n');
    // LE PRÉAMBULE s'arrête au premier séparateur `---` : ses lignes en gras
    // (« **Format** : … ») ne sont pas des entrées.
    const debut = Math.max(0, lignes.findIndex(l => /^---\s*$/.test(l)));
    const entrees = [];
    for (let i = debut + 1; i < lignes.length; i++) {
        const l = lignes[i];
        const titre = /^##\s+\S/.test(l) || /^\*\*[^*\s].*\*\*(\s+—\s+.+)?\s*$/.test(l);
        if (!titre) continue;
        // CE QUI SUIT LE TITRE EST UNE PUCE — ou une citation de Rémy (« > »)
        // avant les puces. La date peut aussi tenir seule sur la ligne
        // suivante (« — 13 octobre 2026 ») : quatorze entrées d'octobre.
        let j = i + 1;
        while (j < lignes.length && !lignes[j].trim()) j++;
        let dateSeule = '';
        const d = j < lignes.length && lignes[j].match(/^—\s+(.+)$/);
        if (d) { dateSeule = d[1].trim(); j++; while (j < lignes.length && !lignes[j].trim()) j++; }
        if (j >= lignes.length || !/^\s*(?:-\s|>)/.test(lignes[j])) continue;
        const t = lireTitre(l);
        entrees.push({ ligne: i + 1, ...t, date: t.date || dateSeule, dateSeule: !!dateSeule, recidives: 0 });
    }
    // LES RÉCIDIVES : les « | » de la ligne « Combien de fois », dans le corps de chaque entrée.
    entrees.forEach((e, k) => {
        const fin = k + 1 < entrees.length ? entrees[k + 1].ligne - 1 : lignes.length;
        const corps = lignes.slice(e.ligne, fin).join('\n');
        const m = corps.match(/Combien de fois[^\n]*(?:\n(?!\s*-\s)[^\n]*)*/);
        e.recidives = m ? (m[0].match(/\|/g) || []).length : 0;
    });
    return entrees;
}

const entreesOuvertes = (texte) => lireLeJournal(texte).filter(e => !e.ferme);

/** « ## Titre — date », ou « ## ~~Titre~~ — date ». */
const titreNormal = (e) => `## ${e.ferme ? `~~${e.titre}~~` : e.titre}${e.date ? ` — ${e.date}` : ''}`;

function normaliser(texte) {
    const lignes = texte.split('\n');
    let changees = 0;
    for (const e of lireLeJournal(texte)) {
        const neuf = titreNormal(e);
        if (lignes[e.ligne - 1] !== neuf) { lignes[e.ligne - 1] = neuf; changees++; }
        // LA DATE QUI TENAIT SEULE SOUS LE TITRE y est remontée : sa ligne se
        // vide (et ne disparaît pas — les numéros des autres entrées restent).
        if (e.dateSeule) {
            let j = e.ligne;
            while (j < lignes.length && !lignes[j].trim()) j++;
            if (/^—\s+/.test(lignes[j])) lignes[j] = '';
        }
    }
    return { texte: lignes.join('\n'), changees };
}

function fermer(texte, fermetures, quand) {
    const entrees = lireLeJournal(texte);
    const parLigne = new Map(entrees.map(e => [e.ligne, e]));
    const fautes = [];
    for (const f of fermetures) {
        const e = parLigne.get(Number(f.ligne));
        if (!e) fautes.push(`ligne ${f.ligne} : ce n'est pas un titre d'entrée`);
        else if (e.ferme) fautes.push(`ligne ${f.ligne} : « ${e.titre} » est déjà fermée`);
        else if (!String(f.par || '').trim()) fautes.push(`ligne ${f.ligne} : il faut dire ce qui la remplace (« par »)`);
    }
    if (fautes.length) return { fautes };
    const lignes = texte.split('\n');
    // DU BAS VERS LE HAUT : chaque fermeture ajoute une ligne, et les numéros
    // des entrées au-dessus ne bougent pas.
    for (const f of [...fermetures].sort((a, b) => b.ligne - a.ligne)) {
        const e = parLigne.get(Number(f.ligne));
        lignes[e.ligne - 1] = titreNormal({ ...e, ferme: true });
        lignes.splice(e.ligne, 0, '', `- *Fermée le ${quand}* — ${String(f.par).trim()}`);
    }
    return { texte: lignes.join('\n'), fautes: [] };
}

// ── LA LIGNE DE COMMANDE ─────────────────────────────────────────────────
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const args = process.argv.slice(2);
    const texte = readFileSync(JOURNAL, 'utf8');
    if (args[0] === '--compte') {
        console.log(entreesOuvertes(texte).length);
    } else if (args[0] === '--liste') {
        for (const e of entreesOuvertes(texte)) {
            console.log(`${String(e.ligne).padStart(5)} · ${(e.date || 'sans date').padEnd(18)} · ${'|'.repeat(e.recidives).padEnd(6)} · ${e.titre}`);
        }
    } else if (args[0] === '--normaliser') {
        const r = normaliser(texte);
        writeFileSync(JOURNAL, r.texte);
        console.log(`${r.changees} titre(s) réécrit(s) en « ## Titre — date ».`);
    } else if (args[0] === '--fermer') {
        const fermetures = JSON.parse(readFileSync(args[1], 'utf8'));
        const quand = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
        const r = fermer(texte, fermetures, quand);
        if (r.fautes.length) {
            console.error(`RIEN N'EST ÉCRIT — ${r.fautes.length} fermeture(s) refusée(s) :\n  ${r.fautes.join('\n  ')}`);
            process.exit(1);
        }
        writeFileSync(JOURNAL, r.texte);
        console.log(`${fermetures.length} entrée(s) fermée(s) ; ${entreesOuvertes(r.texte).length} restent ouvertes.`);
    } else {
        const toutes = lireLeJournal(texte);
        const ouvertes = toutes.filter(e => !e.ferme);
        console.log(`${toutes.length} entrées, ${ouvertes.length} ouvertes, ${toutes.length - ouvertes.length} fermées.`);
        console.log('Les plus récidivistes :');
        for (const e of [...ouvertes].sort((a, b) => b.recidives - a.recidives).slice(0, 10)) {
            console.log(`  ${'|'.repeat(e.recidives).padEnd(10)} l. ${e.ligne} — ${e.titre}`);
        }
    }
}
