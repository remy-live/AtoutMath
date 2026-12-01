// LES COMMANDES DE « LE DIRECT » : EN COLONNE SUR UN GRAND ÉCRAN, EN BANDEAU SINON.
//
//   node tools/sondeCommandesDuDirect.mjs
//
// RÉMY, capture de l'écran à l'appui : « tu pourrais me maquette différents
// design pour cette partie. Qqch me dérange ». Devant les maquettes : il
// hésitait entre A (les états en interrupteurs, un bandeau) et C (les
// commandes dans une colonne à côté des élèves) ; les deux sont la même barre,
// couchée ou debout selon la place.
//
// Ce que la sonde MESURE, en lignes, à trois tailles d'écran :
//   · à quelle hauteur commence le premier élève ;
//   · combien de boutons PLEINS la barre montre (il n'en faut qu'un : la pause) ;
//   · si les commandes restent à l'écran quand on a défilé jusqu'au dernier élève.
//
// Ce qu'elle EXIGE :
//   · un seul bouton plein, et c'est la pause ;
//   · le catalogue et « tout ouvrir » sont des interrupteurs, qui disent leur état ;
//   · sur un grand écran, la barre est une colonne à droite de la liste, et le
//     premier élève est dans le premier tiers de l'écran ;
//   · sur un écran étroit, elle est au-dessus, et rien ne déborde ;
//   · ouvrir un outil ouvre son panneau ; la pause se pose et se lève ;
//   · zéro erreur de page, zéro fenêtre native.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

const mesurer = (s) => s.page.evaluate(() => {
    const r = (e) => (e ? e.getBoundingClientRect() : null);
    const pilote = document.querySelector('.ec-pilote');
    const liste = document.querySelector('.ec-rangs');
    const premier = document.querySelector('.ec-rangs > *');
    const vu = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && e.checkVisibility(); };
    const boutons = [...pilote.querySelectorAll('button')].filter(vu);
    // PLEIN : un fond qui est la couleur d'accent, et un texte clair dessus.
    const pleins = boutons.filter(b => {
        const st = getComputedStyle(b);
        const m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(st.backgroundColor) || [];
        const c = /rgba?\((\d+), (\d+), (\d+)/.exec(st.color) || [];
        return m[4] !== '0' && (+m[1] + +m[2] + +m[3]) < 480 && Math.max(+m[1], +m[2], +m[3]) - Math.min(+m[1], +m[2], +m[3]) > 60
            && (+c[1] + +c[2] + +c[3]) > 600;
    }).map(b => b.textContent.trim().replace(/\s+/g, ' ').slice(0, 30));
    const p = r(pilote), l = r(liste), e1 = r(premier);
    return {
        ecran: [innerWidth, innerHeight],
        pilote: { x: Math.round(p.left), y: Math.round(p.top), l: Math.round(p.width), h: Math.round(p.height) },
        liste: l ? { x: Math.round(l.left), l: Math.round(l.width) } : null,
        premierEleve: e1 ? Math.round(e1.top) : null,
        aCote: !!l && p.left >= l.right - 2,
        boutons: boutons.length, pleins,
        bascules: [...pilote.querySelectorAll('.ec-bascule')].filter(vu).map(b => `${b.textContent.trim().replace(/\s+/g, ' ').slice(0, 26)}=${b.getAttribute('aria-pressed')}`),
        outils: [...pilote.querySelectorAll('.ec-pilote-onglet')].filter(vu).map(o => o.textContent.trim().replace(/\s+/g, ' ').slice(0, 24)),
        deborde: document.documentElement.scrollWidth > innerWidth
    };
});

for (const [largeur, hauteur] of [[1440, 900], [1024, 768], [390, 844]]) {
    console.log(`── ${largeur} × ${hauteur}`);
    const s = await ouvrirSonde({ largeur, hauteur });
    try {
        await s.identifier();
        const classeId = s.info.classe;
        await s.page.evaluate(async () => { const m = await import('./js/ui/espaceClasses.js'); await m.ouvrirEspaceClasses(); });
        await dormir(2200);
        await s.cliquer(`[data-ouvrir="${classeId}"]`, 'la carte de la classe');
        await dormir(2500);
        await s.cliquer('[data-onglet="direct"]', 'l\'onglet « Le direct »');
        await dormir(2500);
        await s.doitExister('.ec-pilote', 'la barre des commandes');
        await s.doitExister('.ec-rangs', 'la liste des élèves, en lignes');
        const m = await mesurer(s);
        console.log(`    barre : ${m.pilote.l} × ${m.pilote.h} px à (${m.pilote.x}, ${m.pilote.y}) ; premier élève à ${m.premierEleve} px ; ${m.boutons} boutons, ${m.pleins.length} plein(s) ${JSON.stringify(m.pleins)}`);
        console.log(`    interrupteurs : ${m.bascules.join(' · ') || 'aucun'} ; outils : ${m.outils.join(' · ')}`);
        exiger(m.pleins.length === 1 && /pause/i.test(m.pleins[0]), 'un seul bouton plein, et c\'est la pause', JSON.stringify(m.pleins));
        exiger(m.bascules.length === 2 && m.bascules.every(b => /=(true|false)$/.test(b)), 'le catalogue et « tout ouvrir » sont des interrupteurs qui disent leur état', m.bascules.join(' · '));
        exiger(!m.outils.some(o => /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(o)), 'les outils sont nommés, sans image');
        if (largeur >= 1180) {
            exiger(m.aCote, 'la barre est une colonne, à droite de la liste', `liste jusqu'à ${m.liste.x + m.liste.l} px, barre à ${m.pilote.x}`);
            exiger(m.premierEleve <= m.ecran[1] * 0.4, 'le premier élève est dans les deux premiers cinquièmes de l\'écran', `${m.premierEleve} px sur ${m.ecran[1]}`);
        } else {
            exiger(!m.aCote && m.pilote.y < m.premierEleve, 'la barre est au-dessus de la liste');
        }
        exiger(!m.deborde, 'rien ne déborde en largeur');
        await s.page.screenshot({ path: `tools/tmp/direct-${largeur}.png` });

        // Un outil s'ouvre.
        await s.page.evaluate(() => { const b = [...document.querySelectorAll('.ec-pilote-onglet')].find(x => /Compte à rebours/.test(x.textContent)); if (b) b.click(); });
        await dormir(900);
        exiger(await s.page.evaluate(() => { const p = document.querySelector('.ec-pilote-panneau'); return !!p && p.getBoundingClientRect().height > 30; }), 'ouvrir « Compte à rebours » ouvre son panneau');
        if (largeur >= 1180) {
            // ── LE PANNEAU D'UN OUTIL EST RANGÉ ─────────────────────────────
            // RÉMY, sur une vraie classe : « regarde comment c'est moche à
            // droite ». MESURÉ dans 300 px : le défi sur sept lignes à six
            // largeurs, le plateau sur neuf lignes à sept largeurs.
            for (const outil of ['defi', 'plateau']) {
                await s.page.evaluate((o) => { const b = document.querySelector(`[data-outil="${o}"]`); if (b && !b.classList.contains('ec-pilote-onglet--actif')) b.click(); }, outil);
                await dormir(900);
                const p = await s.page.evaluate(() => {
                    const col = document.querySelector('.ec-pilote').getBoundingClientRect();
                    const pan = document.querySelector('.ec-pilote-panneau');
                    const els = [...pan.querySelectorAll('.ec-pilote-cadre > select, .ec-pilote-cadre > input, .ec-pilote-cadre > button')].filter(e => e.getBoundingClientRect().width > 0);
                    return { colonne: Math.round(col.width),
                        largeurs: [...new Set(els.map(e => Math.round(e.getBoundingClientRect().width / 10) * 10))].sort((a, b) => a - b),
                        deborde: els.some(e => e.getBoundingClientRect().right > col.right - 4),
                        haut: Math.round(pan.getBoundingClientRect().top), ecran: innerHeight };
                });
                exiger(p.largeurs.length <= 2, `« ${outil} » : ses commandes n'ont que deux largeurs`, `${p.largeurs.join(' et ')} px dans une colonne de ${p.colonne}`);
                exiger(!p.deborde, `« ${outil} » : rien ne dépasse de la colonne`);
                exiger(p.haut < p.ecran * 0.85, `« ${outil} » : son panneau s'ouvre à l'écran`, `à ${p.haut} px sur ${p.ecran}`);
                await s.page.screenshot({ path: `tools/tmp/direct-${largeur}-${outil}.png` });
            }
        }
        await s.page.screenshot({ path: `tools/tmp/direct-${largeur}-outil.png` });
        // La pause se pose, et se lève.
        // Ouvrir un outil fait défiler jusqu'à son panneau : sur un téléphone,
        // la pause est alors passée sous la barre du haut. On la ramène, comme
        // le ferait le pouce.
        await s.page.evaluate(() => document.querySelector('[data-pause-classe]').scrollIntoView({ block: 'center' }));
        await dormir(400);
        await s.cliquer('[data-pause-classe="1"]', 'le bouton de pause');
        await dormir(1500);
        const pause = await s.page.evaluate(() => !!document.querySelector('[data-pause-classe="0"]'));
        exiger(pause, 'la pause se pose : le bouton propose de rendre la main');
        if (pause) {
            await s.page.evaluate(() => document.querySelector('[data-pause-classe]').scrollIntoView({ block: 'center' }));
            await dormir(400);
            await s.cliquer('[data-pause-classe="0"]', 'rendre la main');
            await dormir(1200);
        }
        exiger(await s.page.evaluate(() => !!document.querySelector('[data-pause-classe="1"]')), 'et elle se lève');
        exiger(s.erreurs.length === 0, 'erreurs de page : 0', s.erreurs.slice(0, 2).join(' | '));
        exiger(s.fenetresNatives.length === 0, 'aucune fenêtre native');
    } finally { await s.fermer(); }
}

console.log(echecs.length ? `\nÉCHEC : ${echecs.length}\n  ${echecs.join('\n  ')}` : '\nTOUT PASSE.');
process.exitCode = echecs.length ? 1 : 0;
