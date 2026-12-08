// REMPLACER UN TEXTE FRANÇAIS DANS UN FICHIER, SANS SE TROMPER DE PLACE.
//
// SEPT SCRIPTS JETABLES DANS LA SEULE JOURNÉE DU 26 SEPTEMBRE, et une dizaine
// de plus depuis. La friction est écrite dans le journal : l'outil `Edit` ne
// sait pas remplacer un texte contenant `«`, `»` ou une espace insécable, et
// l'on réécrit donc à chaque fois le même script Python de cinq lignes.
//
// DEUX PIÈGES QUE CE PETIT OUTIL FERME :
//
//   · **Le remplacement qui ne remplace rien.** `String.replace` sur un motif
//     absent rend la chaîne inchangée et s'en va content. On a écrit le
//     fichier, on n'a rien changé, et rien ne le dit. Ici, zéro occurrence est
//     une ERREUR.
//   · **Le remplacement à moitié fait.** Quand plusieurs paires sont demandées
//     et qu'une seule échoue, les précédentes ne doivent PAS rester : on écrit
//     le fichier une seule fois, à la fin, ou pas du tout. C'est exactement ce
//     que le journal reproche aux scripts Python écrits à la main, où un
//     `assert` qui tombe au milieu laisse le fichier dans un état bâtard.
//
//     node tools/remplacer.mjs <fichier> <ancien> <nouveau> [<ancien> <nouveau> …]
//     node tools/remplacer.mjs <fichier> --depuis <fichier.json>
//     node tools/remplacer.mjs --depuis <fichier.json>       (chaque paire nomme son fichier)
//     node tools/remplacer.mjs <fichier> ... --combien 2     (exige 2 occurrences)
//     node tools/remplacer.mjs <fichier> ... --voir          (ne change rien, montre)
//     node tools/remplacer.mjs <fichier> ... --gros          (accepte d'effacer beaucoup)
//     node tools/remplacer.mjs <fichier> ... --echappements  (accepte un « ’ » en six signes)
//
// Le fichier JSON est une liste de paires, sous l'une OU L'AUTRE forme :
//
//     [["ancien", "nouveau"], …]
//     [{ "ancien": "…", "nouveau": "…", "combien": 3, "fichier": "js/x.js" }, …]
//
// C'est le seul moyen commode de porter un texte multiligne, et il évite les
// guillemets du terminal — qui sont l'autre moitié du problème. Les deux
// formes sont acceptées parce que la seconde vient tout aussi naturellement
// sous la main, et qu'elle rendait jusqu'ici un `TypeError` sorti des
// entrailles de cet outil, sur une pile d'appels qui ne nommait même pas le
// fichier fautif.
//
// APRÈS COUP, CET OUTIL LANCE `node --check` sur les fichiers JavaScript. Le
// piège de l'accent grave a été payé SEPT FOIS dans ce dépôt : un accent grave
// dans un commentaire, à l'intérieur d'un gabarit, ferme le gabarit, et le
// message d'erreur désigne une ligne sans rapport. Une seconde de vérification
// ici vaut le quart d'heure qu'on passe sinon à chercher au mauvais endroit.
//
// ── ET IL DIT POURQUOI IL REFUSE (remarque 111, outil 4 de la distillation) ──
//
// DOUZE ENTRÉES DU JOURNAL, et la friction avait été close en septembre avant
// de revenir. Le refus était juste ; c'est son SILENCE qui coûtait. « 0
// occurrence » ne dit pas qu'il y a, dans le fichier, une espace insécable là
// où l'on a tapé une espace, ou douze espaces de retrait au lieu de vingt — et
// l'on retapait le texte trois fois avant de relire le fichier. L'outil a le
// fichier en main : il cherche le passage le plus RESSEMBLANT, et nomme le
// premier signe qui diffère. Il dit aussi où sont les occurrences en trop, ce
// qu'il va effacer, et il n'imprime plus « ok » sur une paire qui ne sera pas
// écrite.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/** Au-delà de ce SOLDE de lignes perdues, une paire demande `--gros`. */
export const PERTE_MAX = 30;

// ─────────────────────────── LE DIAGNOSTIC ───────────────────────────────

/**
 * LES SIGNES QUI SE RESSEMBLENT ET NE SONT PAS LES MÊMES. C'est presque
 * toujours l'un d'eux : on tape l'un, le fichier porte l'autre, et à l'écran
 * ils sont identiques.
 */
const NOMS = new Map([
    [' ', 'une espace'],
    [' ', 'une espace INSÉCABLE (U+00A0)'],
    [' ', 'une espace fine insécable (U+202F)'],
    ['\t', 'une tabulation'],
    ['\n', 'un saut de ligne'],
    ['\'', 'une apostrophe droite \''],
    ['’', 'une apostrophe COURBE ’ (U+2019)'],
    ['"', 'un guillemet droit "'],
    ['«', 'un guillemet «'],
    ['»', 'un guillemet »'],
    ['-', 'un trait d\'union -'],
    ['−', 'un signe MOINS − (U+2212)'],
    ['–', 'un tiret demi-cadratin – (U+2013)'],
    ['—', 'un tiret cadratin — (U+2014)'],
    ['…', 'des points de suspension … (U+2026)'],
    ['\\', 'une barre oblique inverse \\'],
    ['`', 'un accent grave `']
]);

/** Le nom d'un signe, tel qu'on le comprend en le lisant. */
export function nommerSigne(c) {
    if (c === undefined) return 'la fin du texte';
    return NOMS.get(c) || `« ${c} »`;
}

const trigrammes = (t) => {
    const m = new Map();
    for (let i = 0; i + 3 <= t.length; i++) {
        const g = t.slice(i, i + 3);
        m.set(g, (m.get(g) || 0) + 1);
    }
    return m;
};

/**
 * Ressemblance d'une fenêtre au texte cherché, de 0 à 1 : la part des
 * trigrammes du texte cherché qu'on retrouve dans la fenêtre.
 *
 * PAS LE COEFFICIENT DE DICE, qui divise par la longueur des DEUX : mesuré, un
 * morceau de neuf signes (« 'l'élève' ») cherché dans une ligne de trente
 * tombait à 27 %, et l'outil répondait « rien de ressemblant » à côté de la
 * ligne même qui le portait, à une apostrophe courbe près. Dice ne sert qu'à
 * départager deux fenêtres qui contiennent autant.
 */
function ressemblance(a, b) {
    let commun = 0, na = 0, nb = 0;
    for (const v of a.values()) na += v;
    for (const v of b.values()) nb += v;
    if (!na || !nb) return { r: 0, dice: 0 };
    for (const [g, v] of a) commun += Math.min(v, b.get(g) || 0);
    return { r: commun / na, dice: (2 * commun) / (na + nb) };
}

/**
 * LE PASSAGE DU FICHIER QUI RESSEMBLE LE PLUS AU TEXTE CHERCHÉ, et la première
 * différence entre les deux.
 *
 * On compare des fenêtres d'autant de lignes que le texte cherché, puis l'on
 * aligne : le plus long DÉBUT du texte cherché qui se trouve dans la fenêtre
 * dit où il commence, et le signe d'après est celui qui diffère. Un texte qui
 * n'est qu'un morceau de ligne s'aligne de la même façon.
 *
 * @returns {null | {ligne:number, ressemblance:number, concordent:number,
 *   demande:string, trouve:string, extrait:string, repetition?:string}}
 */
export function candidatLePlusProche(texte, cherche) {
    if (!cherche) return null;
    const lignes = texte.split('\n');
    const k = cherche.split('\n').length;
    const ref = trigrammes(cherche);
    let meilleur = null;
    for (let i = 0; i + k <= lignes.length; i++) {
        const morceau = lignes.slice(i, i + k).join('\n');
        const { r, dice } = ressemblance(ref, trigrammes(morceau));
        if (!meilleur || r > meilleur.r || (r === meilleur.r && dice > meilleur.dice)) meilleur = { i, r, dice, morceau };
    }
    if (!meilleur || meilleur.r < 0.34) return null;
    const m = meilleur.morceau;
    // LE PLUS LONG DÉBUT QUI SE TROUVE TEL QUEL : la recherche est
    // dichotomique, `indexOf` est monotone en la longueur du préfixe.
    let bas = 0, haut = cherche.length;
    while (bas < haut) {
        const milieu = Math.ceil((bas + haut) / 2);
        if (m.includes(cherche.slice(0, milieu))) bas = milieu; else haut = milieu - 1;
    }
    const L = bas;
    const ou = L ? m.indexOf(cherche.slice(0, L)) : 0;
    const demande = cherche[L];
    const trouve = m[ou + L];
    const sortie = {
        ligne: meilleur.i + 1 + (m.slice(0, ou + L).split('\n').length - 1),
        ressemblance: Math.round(meilleur.r * 100),
        concordent: L, demande, trouve,
        extrait: m.slice(Math.max(0, ou + L - 30), ou + L + 30)
    };
    // « TU AS DEMANDÉ 20 ESPACES, LE FICHIER EN A 12 » (journal, 12 novembre) :
    // quand la différence tombe dans une suite d'espaces — un retrait, le plus
    // souvent —, on la compte des deux côtés.
    const espaceInsecable = (c) => c === '\u00A0' || c === '\u202F' || c === '\t';
    if (demande !== trouve && (demande === ' ' || trouve === ' ')
        && !espaceInsecable(demande) && !espaceInsecable(trouve)) {
        const nd = espacesAutour(cherche, L), nf = espacesAutour(m, ou + L);
        if (nd !== nf) sortie.repetition = `tu demandes ${nd} espace(s) à cet endroit, le fichier en a ${nf}`;
    }
    return sortie;
}

/** La longueur de la suite d'espaces qui contient (ou touche) la position `i`. */
function espacesAutour(t, i) {
    let a = i, b = i;
    while (a > 0 && t[a - 1] === ' ') a--;
    while (b < t.length && t[b] === ' ') b++;
    return b - a;
}

/** Les numéros de ligne où le texte se trouve. */
export function lignesOu(texte, cherche) {
    const out = [];
    let i = texte.indexOf(cherche);
    while (i >= 0 && out.length < 12) {
        out.push(texte.slice(0, i).split('\n').length);
        i = texte.indexOf(cherche, i + Math.max(1, cherche.length));
    }
    return out;
}

/**
 * Combien de LIGNES un texte occupe — zéro pour un morceau de ligne. Un texte
 * de cinquante lignes terminé par son saut de ligne en fait cinquante, pas
 * cinquante et une : mesuré, l'outil l'annonçait d'une unité trop haut.
 */
const lignesDe = (t) => (t.includes('\n') ? t.split('\n').length - (t.endsWith('\n') ? 1 : 0) : 0);

/** Les séquences « \uXXXX » écrites en six signes. */
const echappements = (t) => t.match(/\\u[0-9a-fA-F]{4}/g) || [];

// ─────────────────────────────── L'OUTIL ─────────────────────────────────

function lirePaires(args, fichierParDefaut) {
    const nus = args.nus;
    const iDepuis = args.brut.indexOf('--depuis');
    if (iDepuis >= 0) {
        const cheminJson = args.brut[iDepuis + 1];
        if (!cheminJson) { console.error('--depuis attend un fichier JSON'); process.exit(2); }
        // LE FICHIER DE PAIRES EST LU AVEC INDULGENCE, ET SES DÉFAUTS SONT DITS.
        //
        // Il s'écrit à la main, souvent assemblé par un script jetable, et la
        // forme attendue — un tableau de `[ancien, nouveau]` — n'est pas la seule
        // à laquelle on pense : `[{ ancien, nouveau }]` vient tout aussi
        // naturellement. Elle rendait un `TypeError: object is not iterable`
        // DEPUIS LES ENTRAILLES de l'outil, vingt lignes plus bas, sur une pile
        // d'appels qui ne dit rien du fichier qu'on vient d'écrire.
        //
        // On accepte donc les deux, et tout le reste est refusé EN NOMMANT la
        // ligne fautive. Un outil qui jette sa propre pile d'appels fait croire
        // qu'il est cassé, alors que c'est l'entrée qui l'est.
        const brut = JSON.parse(readFileSync(cheminJson, 'utf8'));
        if (!Array.isArray(brut)) {
            console.error(`${cheminJson} doit contenir un TABLEAU de paires.`);
            process.exit(2);
        }
        return brut.map((p, i) => {
            let paire = null;
            if (Array.isArray(p) && p.length === 2) paire = { vieux: p[0], neuf: p[1] };
            else if (p && typeof p === 'object'
                && typeof p.ancien === 'string' && typeof p.nouveau === 'string') {
                paire = { vieux: p.ancien, neuf: p.nouveau, combien: p.combien, fichier: p.fichier };
            }
            if (!paire) {
                console.error(`${cheminJson}, paire ${i + 1} : attendu [ancien, nouveau] ou`
                    + ' { "ancien": …, "nouveau": … }, reçu ' + JSON.stringify(p).slice(0, 70));
                process.exit(2);
            }
            // UNE RETOUCHE SUR PLUSIEURS FICHIERS ne s'arrête plus au milieu
            // (journal, 1er décembre) : chaque paire peut nommer le sien, et
            // aucun n'est écrit tant qu'un seul texte manque.
            paire.fichier = paire.fichier || fichierParDefaut;
            if (!paire.fichier) {
                console.error(`${cheminJson}, paire ${i + 1} : aucun fichier — le donner en premier`
                    + ' argument, ou écrire "fichier" dans la paire.');
                process.exit(2);
            }
            return paire;
        });
    }
    const reste = nus.slice(1);
    if (!reste.length || reste.length % 2) {
        console.error('il faut un nombre PAIR de textes : <ancien> <nouveau> <ancien> <nouveau> …');
        process.exit(2);
    }

    // ── UN TEXTE DE PLUSIEURS LIGNES NE PASSE PLUS PAR LA LIGNE DE COMMANDE ──
    //
    // LE PIÈGE DE L'ACCENT GRAVE, QUATORZIÈME FOIS. Dans une chaîne entre
    // guillemets doubles, l'interpréteur de commandes EXÉCUTE ce qui est entre
    // accents graves. Un commentaire français qui cite un nom de classe entre
    // accents graves arrive donc AMPUTÉ : les mots ont disparu, le fichier est
    // syntaxiquement valide, `node --check` se tait, aucune épreuve ne le voit.
    // Seule une relecture à l'œil le trouve — et l'on ne relit pas ce qu'on
    // vient d'écrire.
    //
    // LA RÈGLE ÉTAIT DÉJÀ ÉCRITE dans CLAUDE.md, et je l'ai enfreinte deux
    // fois dans la même journée. Une règle qu'on doit se rappeler n'est pas
    // une règle : c'est un vœu. Celle-ci devient donc mécanique.
    //
    // POURQUOI LE CRITÈRE EST « PLUSIEURS LIGNES » ET NON « CONTIENT UN ACCENT
    // GRAVE » : quand l'interpréteur a fait son œuvre, les accents graves ont
    // DISPARU du texte reçu. Cet outil ne peut donc pas voir le dégât ; il ne
    // peut que fermer le chemin par lequel il arrive. Or le dégât n'arrive que
    // sur de la prose — un commentaire, une consigne —, c'est-à-dire sur du
    // multiligne. Les retouches d'une ligne, elles, restent commodes.
    const multi = reste.find((t) => t.includes('\n'));
    if (multi !== undefined) {
        console.error('Un texte de PLUSIEURS LIGNES ne passe pas par la ligne de commande :');
        console.error(`  « ${multi.split('\n')[0].slice(0, 60)}… »`);
        console.error('');
        console.error('L\'interpréteur exécute ce qui est entre accents graves, et un');
        console.error('commentaire arrive alors amputé sans que rien ne le signale.');
        console.error('Écrire les paires dans un fichier JSON, puis :');
        console.error('  node tools/remplacer.mjs ' + fichierParDefaut + ' --depuis tools/tmp/paires.json');
        process.exit(2);
    }

    // ET « \n » ÉCRIT EN DEUX CARACTÈRES N'EST PAS DU MULTILIGNE — c'est le
    // piège que le refus ci-dessus laissait grand ouvert.
    //
    // MESURÉ, et ce n'est pas une précaution théorique. Quatre lignes — trois
    // de commentaire et un `if (…) continue;` — sont passées en un seul
    // argument séparé par des « \n ». L'outil a écrit UNE ligne, donc tout
    // derrière le « // » du premier commentaire, `continue` compris. Il a
    // annoncé « 1 remplacement écrit », et il avait raison.
    //
    // ET `node --check` A DIT QUE LA SYNTAXE TENAIT, parce qu'un commentaire
    // très long est du JavaScript parfaitement valide. Le garde-fou le plus
    // solide de cet outil était donc aveugle : la seule chose qui a parlé est
    // une épreuve tombée vingt minutes plus tard, et j'ai d'abord cherché le
    // défaut dans le code mesuré.
    //
    // PERSONNE N'A JAMAIS VOULU ÉCRIRE CES DEUX CARACTÈRES dans du code ou de
    // la prose française. Les refuser ne coûte donc rien, et les accepter coûte
    // une demi-heure la première fois.
    const faussementMulti = reste.find((t) => /\\[nt]/.test(t));
    if (faussementMulti !== undefined) {
        console.error('Une séquence « \\n » ou « \\t » écrite EN DEUX CARACTÈRES :');
        console.error(`  « ${faussementMulti.slice(0, 70)}… »`);
        console.error('');
        console.error('La ligne de commande ne l\'interprète pas : tout arriverait sur UNE');
        console.error('seule ligne — et si la première est un commentaire, le reste part');
        console.error('derrière le « // » sans que « node --check » puisse le voir.');
        console.error('Écrire les paires dans un fichier JSON, puis :');
        console.error('  node tools/remplacer.mjs ' + fichierParDefaut + ' --depuis tools/tmp/paires.json');
        process.exit(2);
    }

    const paires = [];
    for (let i = 0; i < reste.length; i += 2) paires.push({ vieux: reste[i], neuf: reste[i + 1], fichier: fichierParDefaut });
    return paires;
}

function principal() {
    const brut = process.argv.slice(2);
    const VOIR = brut.includes('--voir');
    const GROS = brut.includes('--gros');
    const ECHAP = brut.includes('--echappements');
    const iCombien = brut.indexOf('--combien');
    const COMBIEN = iCombien >= 0 ? Number(brut[iCombien + 1]) : 1;
    const iDepuis = brut.indexOf('--depuis');
    const nus = brut.filter((a, i) => !a.startsWith('--')
        && !(iCombien >= 0 && i === iCombien + 1) && !(iDepuis >= 0 && i === iDepuis + 1));

    const fichier = nus[0];
    if (!fichier && iDepuis < 0) {
        console.error('emploi : node tools/remplacer.mjs <fichier> <ancien> <nouveau> [...]');
        console.error('         node tools/remplacer.mjs [<fichier>] --depuis <paires.json>');
        process.exit(2);
    }
    const paires = lirePaires({ brut, nus }, fichier);

    // --- 1. ON COMPTE TOUT D'ABORD, ON N'ÉCRIT RIEN -------------------------
    //
    // C'est ce qui rend l'opération tout-ou-rien : on connaît le sort de chaque
    // paire avant d'avoir touché au disque — de CHAQUE fichier.
    const avants = new Map();
    for (const p of paires) {
        if (avants.has(p.fichier)) continue;
        if (!existsSync(p.fichier)) { console.error(`${p.fichier} : ce fichier n'existe pas.`); process.exit(2); }
        avants.set(p.fichier, readFileSync(p.fichier, 'utf8'));
    }
    const bilan = paires.map((p, i) => {
        const avant = avants.get(p.fichier);
        const voulu = Number.isFinite(Number(p.combien)) && p.combien !== undefined ? Number(p.combien) : COMBIEN;
        const n = avant.split(p.vieux).length - 1;
        const fautes = [];
        if (n !== voulu) fautes.push('compte');
        // LE PIÈGE DE LA SÉQUENCE D'ÉCHAPPEMENT, PAR LA PORTE DU JSON (journal,
        // 18 novembre) : « \\u2019 », écrit pour passer le JSON, arrive en SIX
        // signes dans le fichier. JavaScript le lit, `node --check` est vert, et
        // la règle du dépôt — les caractères français écrits DIRECTEMENT — est
        // violée sans un mot. Un texte qui en APPORTE est donc refusé ; celui
        // qui ne fait que garder ceux de l'ancien passe.
        const apportes = echappements(p.neuf).length - echappements(p.vieux).length;
        if (apportes > 0 && !ECHAP) fautes.push('echappement');
        // CE QU'ON VA EFFACER SE DIT, ET AU-DELÀ D'UN SEUIL SE DEMANDE (journal,
        // 21 octobre) : un motif de six mille signes imprimé sur cinquante ne
        // montre pas qu'il emporte soixante-dix-sept lignes.
        const moins = lignesDe(p.vieux) * n;
        const plus = lignesDe(p.neuf) * n;
        if (moins - plus > PERTE_MAX && !GROS) fautes.push('gros');
        return { ...p, i, n, voulu, fautes, apportes, moins, plus };
    });

    const rates = bilan.filter(b => b.fautes.length);
    const apercu = (t) => t.replace(/\n/g, '⏎').slice(0, 58);
    const volume = (b) => (b.moins > 3 || b.plus > 3 ? `  (−${b.moins} ligne(s), +${b.plus})` : '');
    const plusieurs = avants.size > 1;
    for (const b of bilan) {
        const ou = plusieurs ? `${b.fichier}, ` : '';
        if (!b.fautes.length) {
            // UN « ok » NE SE DIT QUE S'IL SERA ÉCRIT (journal, 8 novembre) :
            // un vert qui ne veut pas dire « écrit » est un vert qui ment.
            const marque = rates.length ? '  ·   ' : '  ok  ';
            const suiteDite = rates.length ? ' — trouvée, PAS écrite : une autre paire manque' : '';
            console.log(`${marque}${ou}paire ${b.i + 1} : ${b.n} occurrence(s)${volume(b)}  « ${apercu(b.vieux)} »${suiteDite}`);
            continue;
        }
        console.log(`  RATÉ  ${ou}paire ${b.i + 1} : ${b.n} occurrence(s)${b.n !== b.voulu ? ` au lieu de ${b.voulu}` : ''}${volume(b)}  « ${apercu(b.vieux)} »`);
        const avant = avants.get(b.fichier);
        if (b.fautes.includes('compte') && b.n === 0) {
            const c = candidatLePlusProche(avant, b.vieux);
            if (!c) console.log('        rien de ressemblant dans le fichier : est-ce le bon ?');
            else {
                console.log(`        le plus proche : ligne ${c.ligne} (ressemblance ${c.ressemblance} %)`);
                console.log(`        les ${c.concordent} premiers signes concordent, puis :`);
                console.log(`          tu as      ${nommerSigne(c.demande)}`);
                console.log(`          le fichier ${nommerSigne(c.trouve)}`);
                if (c.repetition) console.log(`          ${c.repetition}`);
                console.log(`        là : « ${c.extrait.replace(/\n/g, '⏎')} »`);
            }
        } else if (b.fautes.includes('compte')) {
            console.log(`        trouvée aux lignes ${lignesOu(avant, b.vieux).join(', ')}. Allonger le texte pour qu'il`
                + ` ne désigne qu'une place, ou écrire "combien": ${b.n} dans la paire si c'est voulu.`);
        }
        if (b.fautes.includes('echappement')) {
            console.log(`        le nouveau texte apporte ${b.apportes} séquence(s) écrite(s) EN SIX SIGNES — `
                + `${echappements(b.neuf).slice(0, 3).join(', ')} : écrire le caractère lui-même.`);
            console.log('        (Du code qui veut vraiment un échappement : --echappements.)');
        }
        if (b.fautes.includes('gros')) {
            console.log(`        elle efface ${b.moins} ligne(s) pour en écrire ${b.plus} : relire ce qu'elle emporte,`
                + ' puis relancer avec --gros si c\'est voulu.');
        }
    }

    if (rates.length) {
        console.error(`\n${rates.length} paire(s) ne passent pas : RIEN n'est écrit${plusieurs ? ', dans aucun fichier' : ''}.`);
        process.exit(1);
    }

    // --- 2. ON APPLIQUE, EN MÉMOIRE ------------------------------------------
    const ecrits = new Map();
    for (const [f, avant] of avants) {
        let apres = avant;
        for (const { vieux, neuf } of bilan.filter(b => b.fichier === f)) apres = apres.split(vieux).join(neuf);
        if (apres !== avant) ecrits.set(f, apres);
    }

    if (!ecrits.size) {
        console.error('\nRien ne change : l\'ancien et le nouveau sont identiques.');
        process.exit(1);
    }
    if (VOIR) {
        console.log(`\n--voir : ${[...ecrits.keys()].join(', ')} n'${ecrits.size > 1 ? 'ont' : 'a'} PAS été modifié${ecrits.size > 1 ? 's' : ''}.`);
        process.exit(0);
    }

    // --- 3. ON ÉCRIT, PUIS ON VÉRIFIE LA SYNTAXE ------------------------------
    for (const [f, texte] of ecrits) writeFileSync(f, texte);
    for (const [f] of ecrits) {
        console.log(`\n${f} : ${bilan.filter(b => b.fichier === f).length} remplacement(s) écrits.`);
    }
    for (const [f] of ecrits) {
        if (!/\.(mjs|js)$/.test(f)) continue;
        try {
            execFileSync('node', ['--check', f], { stdio: 'pipe' });
            console.log(`node --check ${plusieurs ? f + ' ' : ''}: la syntaxe tient.`);
        } catch (e) {
            // ON REMET LE FICHIER — TOUS LES FICHIERS. Un JavaScript cassé
            // n'est pas un remplacement réussi, et le laisser en place, c'est
            // déplacer le problème dans le commit suivant ; laisser les AUTRES
            // fichiers d'une même retouche, c'est la couper en deux.
            for (const [g] of ecrits) writeFileSync(g, avants.get(g));
            console.error(`\nnode --check REFUSE ${f} — ${ecrits.size > 1 ? 'tous les fichiers ont' : 'il a'} été remis comme avant :`);
            console.error(String(e.stderr || e.message).split('\n').slice(0, 6).join('\n'));
            console.error('\nSi l\'erreur désigne une ligne sans rapport, chercher un ACCENT GRAVE');
            console.error('dans un commentaire à l\'intérieur d\'un gabarit : il le ferme.');
            process.exit(1);
        }
    }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) principal();
