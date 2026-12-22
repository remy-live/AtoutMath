// LES AUTOMATISMES PAR UN LIEN, ET LA FEUILLE D'UN SEUL ÉLÈVE.
//
//   node tools/sondeLienAutomatismes.mjs
//
// RÉMY, 2 décembre : « J'aimerai bien aussi pouvoir imprimer les automatismes
// et pouvoir les envoyer en lien noté et corrigé si l'élève a des difficultés. »
//
// Le chemin de chacun, dans l'ordre où il se vit :
//
//   · le PROFESSEUR ouvre « Épreuve d'automatismes » ; Tom n'a encore rien
//     rendu, le menu « Pour » le dit et ne le propose pas ; il touche
//     « 🔗 Envoyer par lien » : la fenêtre de partage, SANS « boîte à jeux » ;
//   · TOM, connecté à son compte, ouvre ce lien : la copie de dix questions —
//     les MÊMES que sur la fenêtre du professeur —, il la rend, lit sa note
//     sur 10 et sa correction, avec « Voir comment faire » ;
//   · la copie ARRIVE dans le bilan du professeur, sans que la séance ait été
//     lancée en classe ;
//   · le professeur rouvre la fenêtre : « Tom — N thèmes à reprendre ». Il le
//     choisit, la feuille se recompose sur ce que Tom rate, « Lancer » s'efface
//     (il imposerait à toute la classe), le lien et la feuille imprimée portent
//     son prénom ;
//   · un appareil SANS COMPTE ouvre le lien : la feuille se fait quand même.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

const s = await ouvrirSonde({ largeur: 1400, hauteur: 950 });
const ctxs = [];
const erreursEleve = [];
try {
    await s.identifier();
    await dormir(1200);
    await s.page.evaluate(async () => {
        const { mesClasses, garderLesAutomatismes } = await import('./js/core/espaceProf.js');
        const r = await mesClasses();
        const c = ((r && r.classes) || r || []).find((x) => /6e B/.test(x.name || ''));
        return garderLesAutomatismes(c.id, { recentes: 6, themes: {
            nombres: '2026-09-10', calcul: '2026-09-20', angles: '2026-09-25', fractions: '2026-09-28', decimaux: '2026-10-05',
            perimetres: '2026-10-20', donnees: '2026-10-25', durees: '2026-11-20' } });
    });
    const ouvrirLaFenetre = async () => {
        await s.doitExister('#top-btn-classe', 'la porte « Mes classes »');
        await s.page.click('#top-btn-classe');
        await dormir(2500);
        await s.page.evaluate(() => {
            const nom = [...document.querySelectorAll('#ec-racine [data-ouvrir] .ec-carte-nom')]
                .find((e) => /6e B/.test(e.textContent || ''));
            if (nom) nom.click();
        });
        await dormir(1800);
        await s.doitExister('#ec-racine [data-onglet="seances"]', 'l\'onglet « Les séances »');
        await s.page.click('#ec-racine [data-onglet="seances"]');
        await dormir(900);
        await s.doitExister('[data-epreuve-auto]', 'le bouton « Épreuve d\'automatismes »');
        await s.page.click('[data-epreuve-auto]');
        await dormir(1500);   // le bilan frais arrive
        await s.doitExister('[data-epa-questions] .epa-q', 'la feuille et ses questions');
    };
    const lire = () => s.page.evaluate(() => ({
        pourVisible: !document.querySelector('[data-epa-pour-bloc]').hidden,
        options: [...document.querySelectorAll('[data-epa-pour] option')].map(o => ({ v: o.value, t: o.textContent.trim(), off: o.disabled })),
        pour: document.querySelector('[data-epa-pour]').value,
        pourDit: document.querySelector('[data-epa-pour-dit]').textContent.trim(),
        // AU PIXEL, pas à l'attribut : une règle `display: flex` l'emporte sur
        // `hidden`, et le curseur restait à l'écran en se disant caché.
        dose: document.querySelector('[data-epa-dose]').getBoundingClientRect().width > 0,
        piedDit: document.querySelector('[data-epa-pied-dit]').textContent.trim(),
        go: (() => { const b = document.querySelector('[data-epreuve-auto-go]'); return !b.hidden && b.getBoundingClientRect().width > 0; })(),
        lienDoux: document.querySelector('[data-epreuve-auto-lien]').classList.contains('ec-bouton--doux'),
        etat: document.querySelector('[data-epa-etat]').textContent.replace(/\s+/g, ' ').trim(),
        themes: [...document.querySelectorAll('[data-epa-questions] .epa-q-theme')].map(e => e.firstChild.textContent.replace(/\s+/g, ' ').trim()),
        etiquettes: [...document.querySelectorAll('[data-epa-questions] .epa-q-theme small')].map(e => e.textContent.trim()),
        sujet: JSON.parse(document.querySelector('[data-epa]').dataset.epaSujet),
        textes: [...document.querySelectorAll('[data-epa-questions] .epa-q-enonce')].map(e => {
            const c = e.cloneNode(true);
            c.querySelectorAll('[data-trou]').forEach(t => { t.textContent = ''; });
            c.style.cssText = 'position:absolute;left:-9999px';
            document.body.appendChild(c);
            const t = c.innerText.replace(/\s+/g, ' ').trim();
            c.remove();
            return t;
        })
    }));
    const lirePartage = () => s.page.evaluate(() => {
        const l = document.querySelector('#partage-lien');
        const boite = document.querySelector('#partage-boite-bloc');
        const fen = l && l.closest('.modal-overlay');
        return {
            lien: l ? l.value : '',
            titre: fen ? (fen.querySelector('h3') || {}).textContent || '' : '',
            boiteVisible: !!boite && boite.getBoundingClientRect().width > 0,
            aSavoir: (document.querySelector('#partage-a-savoir') || {}).textContent || '',
            qr: !!(fen && fen.querySelector('svg')),
            puces: fen ? fen.querySelectorAll('ul li').length : -1
        };
    });

    // ── 1. LE PROFESSEUR ENVOIE L'ÉPREUVE DE LA CLASSE PAR UN LIEN ────────
    console.log('\n1. Le professeur : l\'épreuve de la classe, par un lien');
    await ouvrirLaFenetre();
    let fen = await lire();
    exiger(fen.pourVisible && fen.options[0].v === '' && /toute la classe/.test(fen.options[0].t),
        'le menu « Pour » s\'ouvre sur « toute la classe »', fen.options.map(o => o.t).join(' | '));
    const tomAvant = fen.options.find(o => /tom/i.test(o.t));
    exiger(!!tomAvant && tomAvant.off && /aucune épreuve rendue/.test(tomAvant.t),
        'un élève qui n\'a rien rendu est nommé, et grisé', tomAvant ? tomAvant.t : 'Tom absent du menu');
    exiger(fen.go && fen.lienDoux, 'pour la classe, « Lancer l\'épreuve » reste le geste principal');
    const feuilleClasse = fen.textes.slice();
    await s.doitExister('[data-epreuve-auto-lien]', 'le bouton « Envoyer par lien »');
    await s.page.click('[data-epreuve-auto-lien]');
    await s.page.waitForSelector('#partage-lien', { timeout: 8000 });
    let part = await lirePartage();
    exiger(/\/\??[A-Z]{4}$/.test(part.lien), 'la fenêtre de partage donne un lien de quatre lettres', part.lien.slice(0, 70) + '…');
    exiger(!part.boiteVisible, 'pas de « boîte à jeux » pour une épreuve notée');
    exiger(/note sur 10/.test(part.aSavoir) && /Voir comment faire/.test(part.aSavoir), 'elle dit ce que l\'élève recevra', part.aSavoir.slice(0, 90));
    exiger(part.qr, 'et un QR code');
    exiger(part.puces === 0, 'sans la liste des réglages « qui ne savent pas s\'écrire en lettres »', `${part.puces} puce(s)`);
    await s.page.screenshot({ path: 'tools/tmp/lien-auto-partage.png' });
    const lienClasse = part.lien;
    await s.page.click('#partage-fermer');
    await dormir(300);
    exiger(await s.page.evaluate(() => !!document.querySelector('[data-epa-questions] .epa-q')),
        'la fenêtre de partage refermée, la feuille est toujours là');

    // ── 2. TOM OUVRE LE LIEN DEPUIS SON COMPTE ────────────────────────────
    console.log('\n2. Tom, connecté : il ouvre le lien');
    const ouvrirCopie = async (lien, { connecte }) => {
        const c = await s.nav.newContext({ viewport: { width: 1200, height: 1400 } });
        ctxs.push(c);
        const eleve = await c.newPage();
        eleve.on('pageerror', (e) => erreursEleve.push(String(e).slice(0, 140)));
        eleve.on('dialog', async (d) => { erreursEleve.push('FENÊTRE NATIVE'); await d.dismiss(); });
        if (connecte) {
            await eleve.goto(`http://127.0.0.1:${s.port}/index.html`);
            await eleve.waitForFunction(() => window.__atoutmathPret === true, { timeout: 20000 });
            await eleve.fill('#portail-login', 'tom.b');
            await eleve.fill('#portail-code-eleve', '7777');
            await eleve.click('#portail-connecter');
            await dormir(2500);
        }
        await eleve.goto(lien);
        await eleve.waitForFunction(() => window.__atoutmathPret === true, { timeout: 20000 });
        let copie = false;
        for (let i = 0; i < 24 && !copie; i++) {
            await dormir(700);
            copie = await eleve.evaluate(() => !!document.querySelector('#game-layer .au-feuille'));
            if (copie) break;
            const debut = await eleve.$('#btn-run-begin');
            if (debut && await debut.isVisible()) { await debut.click({ timeout: 2500 }).catch(() => {}); continue; }
            const carte = await eleve.$('button.world-map-play');
            if (carte && await carte.isVisible()) await carte.click({ timeout: 2500 }).catch(() => {});
        }
        if (!copie) { await eleve.screenshot({ path: `tools/tmp/lien-auto-bloque-${connecte ? 'compte' : 'sans'}.png` }); return null; }
        return eleve;
    };
    const textesDe = (p) => p.evaluate(() => [...document.querySelectorAll('#game-layer .au-q .au-enonce')].map(e => e.innerText.replace(/\s+/g, ' ').trim()));
    const tom = await ouvrirCopie(lienClasse, { connecte: true });
    exiger(!!tom, 'la copie s\'ouvre chez Tom');
    let themesRates = [];
    if (tom) {
        const vus = await textesDe(tom);
        exiger(vus.length === 10 && vus.every((t, i) => t === feuilleClasse[i]), 'ce sont les dix questions de la fenêtre du professeur', (() => {
            const k = vus.findIndex((t, i) => t !== feuilleClasse[i]);
            return k < 0 ? vus[0].slice(0, 50) : `question ${k + 1} : fenêtre « ${feuilleClasse[k]} » / élève « ${vus[k]} »`;
        })());
        // LES RÉPONSES : justes aux trois premières questions à un seul champ,
        // « 1 » ailleurs. Le sujet se recalcule de sa graine côté professeur —
        // il n'est jamais envoyé en clair à l'élève.
        const reponses = await s.page.evaluate(async (sujet) => {
            const { sujetDeLEpreuve } = await import('./js/core/automatismes.js');
            return sujetDeLEpreuve(sujet).map(q => ({ theme: q.theme, cases: q.cases, reponse: q.reponse }));
        }, fen.sujet);
        let justes = 0;
        const attendues = [];
        for (let i = 0; i < reponses.length; i++) {
            const champs = await tom.$$(`#game-layer [data-champ="${i}"]`);
            const bonne = reponses[i].cases === 1 && champs.length === 1 && justes < 3;
            if (bonne) { await champs[0].fill(reponses[i].reponse.replace('−', '-')); justes++; attendues.push(true); }
            else { for (const c of champs) await c.fill('1'); attendues.push(null); }
        }
        await tom.click('#game-layer [data-rendre]');
        await tom.click('#game-layer [data-rendre]');
        await dormir(800);
        const rendu = await tom.evaluate(() => ({
            note: (document.querySelector('#game-layer .au-note') || {}).textContent || '',
            justes: document.querySelectorAll('#game-layer .au-q--juste').length,
            faux: document.querySelectorAll('#game-layer .au-q--faux').length,
            rangsJustes: [...document.querySelectorAll('#game-layer .au-q--juste')].map(e => Number(e.dataset.q)),
            reponses: [...document.querySelectorAll('#game-layer .au-corrige--faux')].filter(e => /La réponse était/.test(e.textContent)).length,
            methodes: document.querySelectorAll('#game-layer details.au-methode').length,
            ratees: [...document.querySelectorAll('#game-layer .au-q--faux')].map(e => Number(e.dataset.q))
        }));
        exiger(/^\s*\d+\s*\/\s*10\s*$/.test(rendu.note) && rendu.justes >= 3, 'la copie est NOTÉE sur 10', `${rendu.note.trim()} — ${rendu.justes} justes, ${rendu.faux} fausses`
            // LA RÉPONSE DU LOGICIEL REFUSÉE PAR LE LOGICIEL est nommée : sans
            // elle, on cherchait dans la note ce qui était dans une question.
            + attendues.map((v, i) => (v && !rendu.rangsJustes.includes(i)
                ? ` ; refusée : « ${reponses[i].reponse} » (${reponses[i].theme})` : '')).join(''));
        exiger(rendu.faux > 0 && rendu.reponses === rendu.faux, 'et CORRIGÉE : la bonne réponse sous chaque erreur', `${rendu.reponses} / ${rendu.faux}`);
        exiger(rendu.methodes > 0, '« Voir comment faire » sous les erreurs qui ont une méthode', `${rendu.methodes} sur ${rendu.faux}`);
        themesRates = [...new Set(rendu.ratees.map(i => reponses[i].theme))];
        await tom.evaluate(() => { const d = document.querySelector('#game-layer details.au-methode'); if (d) { d.open = true; d.scrollIntoView({ block: 'center' }); } });
        await tom.screenshot({ path: 'tools/tmp/lien-auto-copie.png' });
        await tom.click('#game-layer [data-terminer]');

        // ── 3. LA COPIE ARRIVE AU PROFESSEUR ──────────────────────────────
        console.log('\n3. Le professeur : la copie est arrivée');
        let recu = null;
        for (let i = 0; i < 40 && !recu; i++) {
            await dormir(1000);
            recu = await s.page.evaluate(async () => {
                const { mesClasses, auServeur } = await import('./js/core/espaceProf.js');
                const r = await mesClasses();
                const c = ((r && r.classes) || r || []).find((x) => /6e B/.test(x.name || ''));
                const b = await auServeur('/teacher/report', { classId: c.id });
                const t = (b.students || []).find(x => /tom/i.test(x.firstName || ''));
                // LA NOTE ARRIVE APRÈS LES RÉPONSES : elle attend la fin de la
                // séance (« Voir mon bilan »), et la synchronisation qui la suit.
                return t && t.automatismes && t.automatismes.epreuves && (t.notes || []).length
                    ? { auto: t.automatismes, notes: t.notes || [], prenom: t.firstName } : null;
            });
        }
        exiger(!!recu, 'le serveur a rangé la copie de Tom, thème par thème — sans séance lancée en classe',
            recu ? Object.entries(recu.auto.themes).map(([t, v]) => `${t} ${v.justes}/${v.posees}`).join(' ') : 'rien après 40 s');
        const note = recu && recu.notes.find(n => /Automatismes/.test(n.pathName || ''));
        exiger(!!note && Number(note.sur) === 10, 'et sa note sur 10', note ? `${note.pathName} : ${note.note} / ${note.sur}` : JSON.stringify(recu && recu.notes));
    }

    // ── 4. LA FEUILLE DE TOM ──────────────────────────────────────────────
    console.log('\n4. Le professeur : une feuille pour Tom');
    await s.page.evaluate(() => { const f = document.querySelector('[data-epa]'); const b = f && f.closest('.modal-overlay').querySelector('.modal-close-btn'); if (b) b.click(); });
    await dormir(400);
    await s.page.click('[data-epreuve-auto]');
    await dormir(1800);
    fen = await lire();
    const tomApres = fen.options.find(o => /tom/i.test(o.t));
    exiger(!!tomApres && !tomApres.off && /thèmes? à reprendre/.test(tomApres.t), 'Tom est proposé, avec ce qu\'il a à reprendre', tomApres ? tomApres.t : '');
    if (tomApres) {
        await s.page.selectOption('[data-epa-pour]', tomApres.v);
        await dormir(400);
        fen = await lire();
        // LE NOM TEL QUE LA CLASSE L'ÉCRIT (« Bernard Tom » sur le site d'essai).
        const nomTom = tomApres.t.split(' — ')[0];
        exiger(fen.pour === tomApres.v && fen.pourDit.includes(nomTom), 'la fenêtre dit pour qui est la feuille', fen.pourDit);
        exiger(!fen.go, '« Lancer l\'épreuve » s\'efface : il imposerait la feuille à toute la classe');
        exiger(!fen.lienDoux, '« Envoyer par lien » devient le geste principal');
        exiger(!fen.dose, 'le curseur « Récent / Révisions » s\'efface : la feuille d\'un élève n\'a ni l\'un ni l\'autre');
        exiger(/Tom/.test(fen.etat) && /\(0 sur \d\)/.test(fen.etat), 'elle dit d\'où vient la feuille, avec les nombres', fen.etat.slice(0, 150));
        const nomsRates = await s.page.evaluate(async (ids) => {
            const { themesDuNiveau } = await import('./js/core/automatismes.js');
            return ids.map(id => (themesDuNiveau('6ème').find(t => t.id === id) || {}).nom || id);
        }, themesRates);
        exiger(fen.themes.length === 10 && nomsRates.includes(fen.themes[0]), 'la feuille commence par un thème que Tom a raté',
            `${fen.themes[0]} — ratés : ${nomsRates.join(', ')}`);
        const debut = fen.themes.slice(0, Math.min(10, 2 * nomsRates.length));
        exiger(debut.every(t => nomsRates.includes(t)), 'et ce qu\'il a raté passe avant tout le reste', fen.themes.join(' | '));
        const parTheme = fen.themes.reduce((m, t) => ({ ...m, [t]: (m[t] || 0) + 1 }), {});
        exiger(Math.max(...Object.values(parTheme)) <= 2, 'jamais plus de deux questions d\'un même chapitre', JSON.stringify(parTheme));
        exiger(/^0 sur \d$/.test(fen.etiquettes[0]), 'chaque question dit ce que Tom en a réussi', fen.etiquettes.join(' | '));
        await s.page.screenshot({ path: 'tools/tmp/lien-auto-fenetre-tom.png' });
        const feuilleTom = fen.textes.slice();

        await s.page.click('[data-epreuve-auto-lien]');
        await s.page.waitForSelector('#partage-lien', { timeout: 8000 });
        part = await lirePartage();
        exiger(part.titre.includes(nomTom) && part.aSavoir.includes(`La feuille de ${nomTom}`), 'le partage porte son prénom', part.titre.trim());
        exiger(part.lien !== lienClasse && /\/\??[A-Z]{4}$/.test(part.lien), 'et c\'est un AUTRE lien que celui de la classe');
        const lienTom = part.lien;
        await s.page.click('#partage-fermer');
        await dormir(300);

        const [papier] = await Promise.all([s.page.waitForEvent('popup'), s.page.click('[data-epreuve-auto-imprimer]')]);
        await papier.waitForLoadState('load');
        await dormir(500);
        const imprime = await papier.evaluate(() => ({ cadre: document.querySelector('.sj-cadre').textContent, q: document.querySelectorAll('.sj-q').length }));
        exiger(imprime.cadre.replace(/\s+/g, ' ').includes(`Nom : ${nomTom}`) && imprime.q === 10, 'la feuille imprimée porte son prénom', imprime.cadre.replace(/\s+/g, ' ').slice(0, 40));
        await papier.close();

        // ── 5. SANS COMPTE : la feuille de Tom s'ouvre quand même ─────────
        console.log('\n5. Un appareil sans compte ouvre le lien de Tom');
        const anonyme = await ouvrirCopie(lienTom, { connecte: false });
        exiger(!!anonyme, 'la copie s\'ouvre sans compte');
        if (anonyme) {
            const vus = await textesDe(anonyme);
            exiger(vus.length === 10 && vus.every((t, i) => t === feuilleTom[i]), 'et c\'est la feuille composée pour Tom', (() => {
                const k = vus.findIndex((t, i) => t !== feuilleTom[i]);
                return k < 0 ? vus[0].slice(0, 50) : `question ${k + 1} : fenêtre « ${feuilleTom[k]} » / appareil « ${vus[k]} »`;
            })());
        }

        // ── 6. RETOUR À LA CLASSE, PUIS AU TÉLÉPHONE ──────────────────────
        console.log('\n6. Retour à la classe, et la fenêtre sur un téléphone');
        await s.page.selectOption('[data-epa-pour]', '');
        await dormir(300);
        fen = await lire();
        exiger(fen.go && fen.lienDoux && /toute la classe/.test(fen.pourDit), '« toute la classe » remet « Lancer l\'épreuve »', fen.pourDit);
        await s.page.selectOption('[data-epa-pour]', tomApres.v);
        await s.page.setViewportSize({ width: 390, height: 844 });
        await dormir(500);
        const etroit = await s.page.evaluate(() => {
            const r = (sel) => { const e = document.querySelector(sel); return e ? e.getBoundingClientRect() : null; };
            const menu = r('[data-epa-pour]'), lien = r('[data-epreuve-auto-lien]'), boite = document.querySelector('[data-epa]');
            return { menuDroite: menu ? Math.round(menu.right) : -1, menuHaut: menu ? Math.round(menu.height) : 0,
                lienBas: lien ? Math.round(lien.bottom) : -1, lienHaut: lien ? Math.round(lien.height) : 0,
                // L'EN-TÊTE, et lui seul : le pied collant déborde EXPRÈS de vingt
                // pixels de chaque côté (marges négatives, pour aller d'un bord à
                // l'autre de la fenêtre) — le compter serait mesurer un choix.
                deborde: Math.max(0, ...[...boite.querySelectorAll('.epa-tete, .epa-tete *')]
                    .map(e => Math.round(e.getBoundingClientRect().right - boite.getBoundingClientRect().right))) };
        });
        exiger(etroit.menuDroite > 0 && etroit.menuDroite <= 390 && etroit.menuHaut >= 44, 'le menu « Pour » tient dans 390 px, et se touche au doigt',
            `bord droit ${etroit.menuDroite}, haut de ${etroit.menuHaut}`);
        exiger(etroit.lienBas > 0 && etroit.lienBas <= 844 && etroit.lienHaut >= 44, '« Envoyer par lien » reste sous le pouce', `bas à ${etroit.lienBas}`);
        exiger(etroit.deborde <= 1, 'l\'en-tête ne déborde pas en largeur', `${etroit.deborde} px`);
        await s.page.screenshot({ path: 'tools/tmp/lien-auto-telephone.png' });
    }
} finally {
    for (const c of ctxs) await c.close().catch(() => {});
    const bruit = [...s.erreurs, ...erreursEleve];
    exiger(bruit.length === 0 && s.fenetresNatives.length === 0, 'aucune erreur de page, aucune fenêtre native',
        bruit.slice(0, 3).join(' | '));
    await s.fermer();
}
console.log(echecs.length ? `\n${echecs.length} EXIGENCE(S) NON TENUE(S) :\n  - ${echecs.join('\n  - ')}` : '\nTOUT TIENT.');
process.exit(echecs.length ? 1 : 0);
