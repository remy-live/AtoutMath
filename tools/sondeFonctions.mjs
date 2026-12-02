// LES EXERCICES DE FONCTIONS, JOUÉS — la question, l'indice dessiné, le pavé.
//
// ─────────────────────────────────────────────────────────────────────────────
//
//   node tools/sondeFonctions.mjs              (≈ 1 minute)
//
// RÉMY, 2 décembre : « fais moi des exercices sur les fonctions […] il faut que
// les indices soit visuel et clair et que ca puiise rentrer dans les
// automatismes. »
//
// `tests/fonctionsAffines.test.mjs` garde les questions et leurs dessins dans
// leur source. IL NE VOIT PAS L'ÉCRAN, et c'est là que se joue « visuel et
// clair » :
//
//   · QUE LE DESSIN DE L'INDICE SOIT ASSEZ GRAND POUR ÊTRE LU, dans la carte
//     puis posé sous l'énoncé — Rémy, deux fois : « je ne vois pas le schéma » ;
//   · QUE LE PAVÉ RESTE ENTIER SUR UN TÉLÉPHONE, « Valider » compris, avec un
//     graphique au-dessus — puis avec le dessin de l'indice posé ;
//   · QUE L'INDICE POSÉ REMPLACE LA FIGURE au lieu de s'y ajouter ;
//   · ET QUE LA BONNE RÉPONSE, TAPÉE AU PAVÉ avec son signe, soit comptée.

import { setTimeout as dormir } from 'node:timers/promises';
import { ouvrirSonde } from './sonde.mjs';

let ratés = 0;
const dire = (q, ok, d = '') => {
    if (!ok) ratés++;
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${q}${d ? ` \x1b[2m— ${d}\x1b[0m` : ''}`);
};

const ECRANS = [
    { nom: 'téléphone', largeur: 390, hauteur: 844 },
    { nom: 'tablette', largeur: 1024, hauteur: 768 }
];
// UNE MARCHE PAR DESSIN : la machine, le tableau, le repère, deux droites, l'équation.
const CAS = [
    { exo: 'alg-fonction-lineaire', marche: 'lin-antecedent', dessin: 'fd-machine', figure: null },
    { exo: 'alg-fonction-lectures', marche: 'tab-image', dessin: 'fd-tableau', figure: 'table.fn-valeurs' },
    { exo: 'alg-fonction-lectures', marche: 'graph-image', dessin: 'fd-repere', figure: '.fd-figure svg' },
    { exo: 'alg-fonction-intersection', marche: 'graph-inter', dessin: 'fd-repere', figure: '.fd-figure svg' },
    { exo: 'alg-fonction-affine', marche: 'aff-equation', dessin: 'fd-machine', figure: null }
];

for (const ecran of ECRANS) {
    console.log(`\n${ecran.nom.toUpperCase()} — ${ecran.largeur} × ${ecran.hauteur}`);
    console.log('─'.repeat(64));
    const s = await ouvrirSonde({ largeur: ecran.largeur, hauteur: ecran.hauteur });
    for (const c of CAS) {
        const raté = await s.ouvrirExercice(c.exo, { marches: [c.marche] }, { questions: 3 });
        if (raté) { dire(`${c.marche} s'ouvre`, false, raté); continue; }
        await s.doitExister('.numpad-key--ok', 'la touche « Valider » du pavé');
        const mesure = () => s.page.evaluate(([figure]) => {
            const boite = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { l: Math.round(r.width), h: Math.round(r.height), haut: Math.round(r.top), bas: Math.round(r.bottom) }; };
            const vu = (el) => { const b = boite(el); return !!b && b.l > 0 && b.h > 0; };
            const pose = document.querySelector('.hint-schema--pose svg');
            return {
                question: (document.querySelector('.game-question') || {}).textContent || '',
                figure: figure ? boite(document.querySelector(figure)) : null,
                figureVue: figure ? vu(document.querySelector(figure)) : false,
                valider: boite(document.querySelector('.numpad-key--ok')),
                moins: vu(document.querySelector('[data-key="-"], [data-key="−"], [data-key="±"], .numpad-key--signe')),
                pose: boite(pose), poseClasse: pose ? pose.getAttribute('class') : '',
                hauteur: window.innerHeight, defile: document.documentElement.scrollHeight > window.innerHeight + 2
            };
        }, [c.figure]);
        let m = await mesure();
        if (c.figure) {
            dire(`${c.marche} : la figure de l'énoncé se voit, assez grande pour s'y lire`,
                // UN CARREAU D'AU MOINS QUINZE PIXELS : c'est ce qu'il faut pour
                // compter dessus. La fenêtre fait au moins huit carreaux de côté.
                m.figureVue && (c.figure.startsWith('table') ? m.figure.l >= 150 && m.figure.h >= 50
                    : Math.min(m.figure.l, m.figure.h) >= 125 && Math.max(m.figure.l, m.figure.h) >= 150),
                m.figure ? `${m.figure.l} × ${m.figure.h} px` : 'absente');
        }
        dire(`${c.marche} : le pavé tient en entier, « Valider » compris`,
            !!m.valider && m.valider.bas <= m.hauteur, m.valider ? `bas de « Valider » à ${m.valider.bas} px sur ${m.hauteur}` : 'pas de pavé');

        // ── L'INDICE : SA CARTE, PUIS LE DESSIN POSÉ ───────────────────────
        await s.doitExister('[data-hint]', 'le bouton d\'indice');
        let carte = null;
        // Jusqu'au deuxième indice : c'est lui qui porte le chemin ou la remontée.
        for (let k = 0; k < 2; k++) {
            await s.cliquer('[data-hint]', 'le bouton d\'indice');
            await dormir(650);
            carte = await s.page.evaluate(() => {
                const svg = document.querySelector('.fb-card .hint-schema svg, .fb-overlay .hint-schema svg, [class*="fb-"] .hint-schema svg');
                const b = svg ? svg.getBoundingClientRect() : null;
                const texte = (document.querySelector('.fb-message') || {}).textContent || '';
                const fermer = document.querySelector('.fb-close');
                return { classe: svg ? svg.getAttribute('class') : '', l: b ? Math.round(b.width) : 0, h: b ? Math.round(b.height) : 0,
                    bas: b ? Math.round(b.bottom) : 0, texte: texte.trim(), fermer: !!fermer,
                    fermerBas: fermer ? Math.round(fermer.getBoundingClientRect().bottom) : 0, hauteur: window.innerHeight };
            });
            if (k === 1) await s.page.screenshot({ path: `tools/tmp/fonctions-${ecran.nom}-${c.marche}-carte.png` });
            await s.cliquer('.fb-close', '« Merci ! »');
            await dormir(450);
        }
        dire(`${c.marche} : la carte du deuxième indice porte son DESSIN, lisible`,
            !!carte && Math.max(carte.l, carte.h) >= 200 && Math.min(carte.l, carte.h) >= 60 && carte.texte.length > 20,
            carte ? `${carte.classe} ${carte.l} × ${carte.h} px — « ${carte.texte.slice(0, 60)}… »` : 'pas de carte');
        dire(`${c.marche} : la carte tient dans l'écran, son bouton « Merci ! » compris`,
            !!carte && carte.fermer && carte.fermerBas <= carte.hauteur, carte ? `bouton jusqu'à ${carte.fermerBas} px sur ${carte.hauteur}` : '');
        m = await mesure();
        dire(`${c.marche} : la carte fermée, le dessin reste POSÉ sous l'énoncé`,
            !!m.pose && Math.max(m.pose.l, m.pose.h) >= 150 && Math.min(m.pose.l, m.pose.h) >= 50, m.pose ? `${m.poseClasse} ${m.pose.l} × ${m.pose.h} px` : 'rien de posé');
        if (c.figure) {
            dire(`${c.marche} : il REMPLACE la figure — pas deux ${c.figure.startsWith('table') ? 'tableaux' : 'graphiques'} l'un sous l'autre`,
                !m.figureVue, m.figureVue ? `la figure d'origine fait encore ${m.figure.l} × ${m.figure.h} px` : '');
        }
        dire(`${c.marche} : et le pavé tient TOUJOURS en entier`,
            !!m.valider && m.valider.bas <= m.hauteur, m.valider ? `bas de « Valider » à ${m.valider.bas} px sur ${m.hauteur}` : '');
        await s.page.screenshot({ path: `tools/tmp/fonctions-${ecran.nom}-${c.marche}-pose.png` });

        // ── LA RÉPONSE, TAPÉE AU PAVÉ ──────────────────────────────────────
        // LA QUESTION SE RECONNAÎT À SON TEXTE COMPLET, pas à ce qu'on en lit à
        // l'écran : deux graphiques différents portent la même phrase, « Lis
        // l'image de 2 », et la sonde concluait que rien n'avait avancé.
        const courante = () => s.page.evaluate(() => {
            const c = window.__sondeRunner && window.__sondeRunner.session && window.__sondeRunner.session.current;
            return c ? { reponse: String(c.answer), texte: String(c.prompt.text) } : { reponse: '', texte: '' };
        });
        const { reponse: attendu, texte: avant } = await courante();
        let tape = attendu !== '';
        for (const ch of attendu.replace('-', '−')) {
            const ok = await s.page.evaluate((touche) => {
                const b = [...document.querySelectorAll('.numpad [data-key]')].find(x =>
                    x.dataset.key === touche || (touche === '−' && /^[-−±]$|signe/.test(x.dataset.key + x.className)));
                if (b) b.click();
                return !!b;
            }, ch);
            tape = tape && ok;
            await dormir(90);
        }
        await s.cliquer('.numpad-key--ok', '« Valider »');
        await dormir(1700);
        const apres = { question: (await courante()).texte,
            erreur: await s.page.evaluate(() => !!document.querySelector('.fb-icon--ko')) };
        dire(`${c.marche} : la bonne réponse (${attendu}), tapée au pavé, est comptée juste`,
            tape && !apres.erreur && apres.question !== avant, tape ? (apres.erreur ? 'comptée fausse' : '') : `réponse « ${attendu} » : une touche manque`);
    }
    dire('aucune erreur de page ni fenêtre native', s.erreurs.length === 0 && s.fenetresNatives.length === 0,
        [...s.erreurs, ...s.fenetresNatives].join(' | '));
    await s.fermer();
}
console.log(ratés ? `\n\x1b[31m${ratés} exigence(s) manquée(s).\x1b[0m` : '\n\x1b[32mLES FONCTIONS SE LISENT, ET LEURS INDICES SE VOIENT.\x1b[0m');
process.exit(ratés ? 1 : 0);
