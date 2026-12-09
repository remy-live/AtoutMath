// LES BULLES D'AIDE TROP LONGUES OU QUI CRIENT — l'inventaire (remarque 140).
//
// Rémy : « au niveau des aides. Ca fait des gros blocs illisibles. Il
// faudrait revoir le texte et la pagination. »
//
//   node tools/bullesDAide.mjs            # les textes à revoir, du plus long au plus court
//   node tools/bullesDAide.mjs --tout     # tous les textes de bulle trouvés
//   node tools/bullesDAide.mjs --compter  # une ligne : combien, et combien à revoir
//
// CE QU'IL LIT : les `title="…"` écrits en dur (index.html, gabarits de js/),
// et les `x.title = …` / `title: …` faits de chaînes collées (« '…' + '…' »).
// Une bulle se lit d'un regard, et la règle qu'on se donne la dit en chiffres :
//   · plus de LONGUEUR_MAX signes (sans compter les interpolations) d'un seul
//     tenant, c'est un bloc — à couper : une ligne de tête, une ligne vide,
//     puis l'essentiel (js/ui/miseEnPageBulle.js en fait une tête en gras, des
//     paragraphes et des puces « · ») ;
//   · deux mots de quatre lettres ou plus EN CAPITALES à la suite, dans une
//     phrase (plus de 30 signes), c'est un cri — « AJOUTER UN EXERCICE À LA
//     FIN » se lit plus mal qu'en minuscules. Un titre court d'écran de jeu
//     (« PARTIE TERMINÉE ») n'est pas une bulle, et ne compte pas.
// Il ne lit pas les commentaires (un commentaire cite souvent le texte qu'il
// remplace) et ne juge pas le sens : c'est le métier de celui qui réécrit.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const LONGUEUR_MAX = 220;
const CRI = /\b[A-ZÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŸ]{4,}(?:[\s'’,-]+[A-ZÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŸ]{2,}){1,}\b/;

function fichiers(dossier, out = []) {
    for (const nom of readdirSync(dossier)) {
        const p = join(dossier, nom);
        if (statSync(p).isDirectory()) { if (nom !== 'vendor' && nom !== 'node_modules') fichiers(p, out); }
        else if (/\.(js|html)$/.test(nom)) out.push(p);
    }
    return out;
}

/** Les lignes de commentaire deviennent vides : on garde les numéros de ligne. */
function sansCommentaires(src) {
    return src.split('\n').map((l) => (/^\s*(\/\/|\*|\/\*)/.test(l) ? '' : l)).join('\n');
}

/** Le texte d'une expression faite de chaînes collées : '…' + "…" + `…${x}…`. */
function texteDe(expr) {
    let t = '';
    const re = /'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;
    let m;
    while ((m = re.exec(expr))) t += (m[1] ?? m[2] ?? m[3] ?? '');
    return t.replace(/\$\{[^}]*\}/g, '…').replace(/\\n/g, '\n').replace(/\\'/g, '\'').replace(/&amp;/g, '&');
}

export function inventaire(racine = '.') {
    const liste = [...fichiers(join(racine, 'js')), join(racine, 'index.html')];
    const trouves = [];
    for (const f of liste) {
        const src = sansCommentaires(readFileSync(f, 'utf8'));
        const ligneDe = (i) => src.slice(0, i).split('\n').length;
        // 1 · title="…" écrit en dur (HTML ou gabarit)
        for (const m of src.matchAll(/\btitle="([^"]{12,})"/g)) {
            trouves.push({ fichier: f, ligne: ligneDe(m.index), texte: texteDe(`"${m[1]}"`).replace(/\$\{[^}]*\}/g, '…') });
        }
        // 2 · x.title = '…' + '…' ;  et  title: '…' (objets)
        for (const m of src.matchAll(/(?:\.title\s*=|\btitle:)\s*((?:\s*(?:'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)\s*\+?)+)/g)) {
            const t = texteDe(m[1]);
            if (t.length >= 12) trouves.push({ fichier: f, ligne: ligneDe(m.index), texte: t });
        }
    }
    return trouves.map((t) => ({
        ...t,
        longueur: t.texte.replace(/…/g, '').length,
        misEnPage: /\n\s*\n/.test(t.texte),
        crie: t.texte.length > 30 && CRI.test(t.texte),
    })).map((t) => ({ ...t, aRevoir: (t.longueur > LONGUEUR_MAX && !t.misEnPage) || t.crie }));
}

if (import.meta.url === `file://${process.argv[1]}`) {
    const tout = inventaire();
    const aRevoir = tout.filter((t) => t.aRevoir).sort((a, b) => b.longueur - a.longueur);
    if (process.argv.includes('--compter')) {
        console.log(`${tout.length} textes de bulle · ${aRevoir.length} à revoir (${aRevoir.filter((t) => t.longueur > LONGUEUR_MAX).length} trop longs, ${aRevoir.filter((t) => t.crie).length} qui crient)`);
    } else {
        for (const t of (process.argv.includes('--tout') ? tout : aRevoir)) {
            console.log(`${String(t.longueur).padStart(4)} ${t.crie ? 'CRI' : '   '} ${t.fichier}:${t.ligne}  ${t.texte.replace(/\s+/g, ' ').slice(0, 110)}`);
        }
        console.log(`\n${aRevoir.length} à revoir sur ${tout.length} (au-delà de ${LONGUEUR_MAX} signes, ou des capitales qui crient).`);
    }
}
