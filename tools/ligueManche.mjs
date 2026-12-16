// LA LIGUE, LOT 2 : LA MANCHE POUR TOUTE LA SALLE, PUIS LA DÉMO — de bout en bout.
//
//   node tools/ligueManche.mjs
//
// Rémy : « je suis souvent en salle informatique avec 15 ou 25 élèves. Je peux
// lancer une ligue avec tout le monde ? », « je travaille par demi groupe »,
// puis « il y a un mode démo pour comprendre ? ».
//
// SEPT NAVIGATEURS, le chemin de chacun :
//   · le PROFESSEUR ouvre « Le direct », l'onglet « La Ligue », coche une
//     notion (Flash Mult) et ouvre la ligue ;
//   · CINQ ÉLÈVES entrent par leur porte (Tom au poste 1366 × 768, Emma au
//     téléphone 390 × 844, les trois autres à 1100 × 800). Noé, sixième de la
//     liste, NE se connecte PAS : c'est le demi-groupe resté chez lui ;
//   · le professeur lance une manche : DEUX PAIRES ET UN FANTÔME, et Noé
//     n'est apparié à personne. Chacun voit son duel ARRIVER, sans recharger
//     (le bandeau) ; ils jouent ; le professeur suit l'avancement, projette le
//     mur ; une manche 2 donne d'autres paires, et « Terminer » la clôt ;
//   · puis la DÉMO, de bout en bout, chez le professeur — sans une requête
//     d'écriture au serveur.
//
// Photos dans tools/tmp/ligue2/. Aucune fenêtre native, aucune erreur de page.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';
import { mkdirSync } from 'node:fs';

const DOSSIER = 'tools/tmp/ligue2';
mkdirSync(DOSSIER, { recursive: true });
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
// LA PAGE ENTIÈRE SE PHOTOGRAPHIE SANS MARGE : elle fait déjà la fenêtre.
const photo = (s, sel, nom) => s.photo(sel, `${DOSSIER}/${nom}.png`, sel === 'body' ? 0 : 8)
    .catch((e) => console.log('   (photo ratée)', nom, e.message));
const cle = (x, y) => (x < y ? `${x}|${y}` : `${y}|${x}`);

const t0 = Date.now();
const s = await ouvrirSonde({ largeur: 1366, hauteur: 900 });
const eleves = [];
try {
    await s.identifier();
    await dormir(800);

    // ── LE PROFESSEUR OUVRE LA LIGUE ─────────────────────────────────────────
    await s.cliquer('#top-btn-classe', 'la porte « Mes classes »');
    await dormir(2200);
    await s.page.evaluate(() => {
        const nom = [...document.querySelectorAll('#ec-racine [data-ouvrir] .ec-carte-nom')]
            .find((x) => /6e B/.test(x.textContent || ''));
        if (nom) nom.click();
    });
    await dormir(1600);
    await s.cliquer('#ec-racine [data-onglet="direct"]', 'l\'onglet « Le direct »');
    await dormir(1600);
    await s.cliquer('[data-outil="ligue"]', 'l\'onglet « La Ligue »');
    await s.page.waitForSelector('[data-ligue-cherche]', { timeout: 8000 });
    await s.page.fill('[data-ligue-cherche]', 'flash mult');
    await dormir(300);
    await s.doitExister('[data-ligue-notion][value="calc-mult-flash"]', 'la case de Flash Mult');
    await s.page.check('[data-ligue-notion][value="calc-mult-flash"]');
    await dormir(700);
    await s.page.fill('[data-ligue-cherche]', '');
    await s.page.check('[data-ligue-active]');
    await dormir(1500);
    await s.doitExister('[data-ligue-lancer]', 'le bouton « Lancer une manche »');
    await s.doitExister('[data-ligue-demo]', 'le bouton « Voir en démo »');

    // ── CINQ ÉLÈVES ENTRENT, NOÉ RESTE CHEZ LUI ──────────────────────────────
    const billets = await s.billets();
    exiger(billets.length === 5, 'cinq billets dans la 6e B d\'essai', billets.map((b) => b.prenom).join(', '));
    const tailles = { 'tom.b': [1366, 768] };
    let telephone = null;
    for (const b of billets) {
        const [l, h] = tailles[b.login] || (telephone === null ? [390, 844] : [1100, 800]);
        if (!tailles[b.login] && telephone === null) telephone = b.login;
        const e = await s.entrerCommeEleve({ login: b.login, code: b.code, largeur: l, hauteur: h });
        e.prenom = b.prenom;
        eleves.push(e);
    }
    const tom = eleves.find((e) => e.eleve === 'tom.b');
    const tel = eleves.find((e) => e.eleve === telephone);
    // TOM, LUI, EST DÉJÀ SUR SON ONGLET « ⚔ La Ligue » : la carte de la manche
    // doit y paraître sans qu'il recharge. Les quatre autres sont à l'accueil.
    const versLaLigue = async (e) => {
        const bouton = (await e.seVoit('#top-btn-profile')) ? '#top-btn-profile' : '#mob-btn-profile';
        await e.cliquer(bouton, 'le profil');
        let vu = false;
        for (let i = 0; i < 30 && !vu; i++) {
            vu = await e.seVoit('[data-onglet="ligue"]');
            if (!vu) await dormir(800);
        }
        await e.cliquer('[data-onglet="ligue"]', 'l\'onglet « ⚔ La Ligue »');
        await e.page.waitForSelector('.ligue-ma', { timeout: 10000 });
    };
    await versLaLigue(tom);

    // NOÉ (SANS BILLET) A ÉTÉ « VU » À LA CRÉATION DU SITE D'ESSAI, vingt
    // secondes avant : il faut que ses quatre-vingt-dix secondes de présence
    // soient passées, sans quoi le serveur aurait RAISON de l'apparier.
    const reste = 100000 - (Date.now() - t0);
    if (reste > 0) { console.log(`   (on laisse passer ${Math.round(reste / 1000)} s : Noé doit être hors ligne)`); await dormir(reste); }
    // LES CINQ BATTENT : un battement neuf pour chacun, comme toutes les dix secondes.
    await Promise.all(eleves.map((e) => e.page.evaluate(async () => { const m = await import('./js/core/sync.js'); await m.rafraichirSeance(); }).catch(() => {})));
    await dormir(1500);

    // ── LA MANCHE 1 ──────────────────────────────────────────────────────────
    const lireManche = () => s.page.evaluate(async () => {
        const { mancheDeLaLigue } = await import('./js/core/espaceProf.js');
        const cid = document.querySelector('[data-ligue-manche]').dataset.ligueManche;
        return mancheDeLaLigue(cid);
    });
    const avantLancer = await lireManche();
    exiger(avantLancer.enLigne === 5, 'le professeur voit cinq élèves en ligne', String(avantLancer.enLigne));
    const enLigneDit = await s.page.evaluate(() => (document.querySelector('[data-ligue-en-ligne]') || {}).textContent || '');
    await photo(s, '.ligue-prof-haut', 'prof-boutons-1366');
    await photo(s, '.ligue-prof-manche', 'prof-avant-manche-1366');
    await s.cliquer('[data-ligue-lancer]', '« ⚔ Lancer une manche »');
    await s.page.waitForFunction(() => /Manche 1 ·/.test((document.querySelector('[data-ligue-avancement]') || {}).textContent || ''), null, { timeout: 8000 });
    const m1 = (await lireManche()).manche;
    const paires1 = m1.duels.filter((d) => !d.fantome).map((d) => [d.a, d.b]);
    const apparies = paires1.flat();
    exiger(paires1.length === 2 && m1.attente && m1.total === 3 && new Set([...apparies, m1.attente]).size === 5,
        'MANCHE 1 : deux paires et un fantôme attendu, cinq élèves différents',
        `${paires1.map((p) => p.join('–')).join(' · ')} · seul : ${m1.attente}`);
    exiger(![...apparies, m1.attente].some((p) => /Noé/.test(p)), 'Noé, qui ne s\'est pas connecté, n\'est apparié à personne');
    const avancement = await s.page.evaluate(() => (document.querySelector('[data-ligue-avancement]') || {}).textContent.trim());
    exiger(/Manche 1 · 0 duel sur 3/.test(avancement), 'le professeur lit « Manche 1 · 0 duel sur 3 joué »', avancement);
    await photo(s, '.ligue-prof-manche', 'prof-manche-lancee-1366');

    // ── CHACUN VOIT SON DUEL ARRIVER, SANS RECHARGER ─────────────────────────
    const lancee = Date.now();
    const bandeaux = new Map();
    await Promise.all(eleves.map(async (e) => {
        for (let i = 0; i < 60; i++) {
            const t = await e.page.evaluate(() => (document.querySelector('.ligue-banniere') || {}).textContent || '').catch(() => '');
            if (t.trim()) { bandeaux.set(e, { dit: t.replace(/\s+/g, ' ').trim(), ms: Date.now() - lancee }); return; }
            await dormir(500);
        }
    }));
    for (const e of eleves) {
        const b = bandeaux.get(e);
        exiger(!!b, `${e.prenom} voit son bandeau arriver sans recharger`, b ? `${(b.ms / 1000).toFixed(1)} s · « ${b.dit} »` : 'rien en 30 s');
    }
    const seulEleve = eleves.find((e) => e.prenom.startsWith(m1.attente.split(' ')[0]) || m1.attente.startsWith(e.prenom.split(' ')[0]));
    exiger(!!seulEleve && /fantôme d'un camarade : il arrive dès qu'un duel est fini/.test((bandeaux.get(seulEleve) || {}).dit || ''),
        'celui qui est seul lit « Ton adversaire sera le fantôme d\'un camarade : il arrive dès qu\'un duel est fini »',
        seulEleve ? (bandeaux.get(seulEleve) || {}).dit : '?');
    const prets = eleves.filter((e) => e !== seulEleve);
    exiger(prets.every((e) => /Manche 1 : ton duel contre .+ est prêt/.test((bandeaux.get(e) || {}).dit || '')),
        'les quatre autres lisent « ⚔ Manche 1 : ton duel contre … est prêt »');
    const carteTom = await tom.page.evaluate(() => (document.querySelector('[data-ligue-manche-carte]') || {}).textContent || '');
    exiger(/Manche 1/.test(carteTom), 'Tom, sur son onglet Ligue, voit la carte de la manche en tête, sans recharger', carteTom.replace(/\s+/g, ' ').trim());
    await photo(tom, 'body', 'eleve-bandeau-1366');
    await photo(tel, 'body', 'eleve-bandeau-390');

    // ── ILS JOUENT ───────────────────────────────────────────────────────────
    const jouer = async (e, fautes) => {
        for (let q = 0; q < 5; q++) {
            let m = null;
            for (let i = 0; i < 80; i++) {
                m = await e.page.evaluate(() => { const v = document.querySelector('.ligue-voile--duel'); return v && v.mesure ? v.mesure() : null; });
                if (m && m.phase === 'question' && m.rang === q) break;
                await dormir(150);
            }
            if (!m || m.phase !== 'question') return `bloqué à la question ${q + 1}`;
            const faux = fautes.includes(q);
            if (faux) await dormir(1400);
            await e.page.click(`.ligue-voile--duel [data-k="${faux ? (m.bonne + 1) % 4 : m.bonne}"]`);
        }
        await e.page.waitForSelector('.ligue-voile--resultat', { timeout: 15000 });
        const titre = await e.page.evaluate(() => (document.querySelector('[data-ligue-titre]') || {}).textContent || '');
        return titre;
    };
    const parBandeau = async (e) => {
        await e.cliquer('[data-ligue-banniere-jouer]', `« Jouer » sur le bandeau de ${e.prenom}`);
        await e.page.waitForSelector('.ligue-voile--duel', { timeout: 10000 });
    };
    const fermerResultat = async (e) => { await e.cliquer('[data-ligue-fermer]', '« Retour à ma ligue »'); await dormir(500); };
    const nomDe = (e) => e.prenom;
    const eleveDe = (prenom) => eleves.find((e) => e.prenom === prenom);
    const [pa, pb] = paires1;
    const a1 = eleveDe(pa[0]);
    await parBandeau(a1);
    const r1 = await jouer(a1, [3]);
    exiger(/4 sur 5|Tu as fait 4/.test(r1), `${nomDe(a1)} joue son duel de manche : 4 sur 5`, r1);
    await fermerResultat(a1);

    // LE FANTÔME ARRIVE CHEZ LE SEUL.
    let ditSeul = '';
    for (let i = 0; i < 40; i++) {
        ditSeul = await seulEleve.page.evaluate(() => (document.querySelector('.ligue-banniere') || {}).textContent || '');
        if (/fantôme d.+ est prêt/.test(ditSeul)) break;
        await dormir(500);
    }
    exiger(new RegExp(`fantôme d(e |')${pa[0].split(' ')[0]}`).test(ditSeul),
        `le fantôme arrive chez ${m1.attente} : celui de ${pa[0]}, qui vient de jouer`, ditSeul.replace(/\s+/g, ' ').trim());
    await photo(seulEleve, '.ligue-banniere', 'bandeau-fantome');
    await parBandeau(seulEleve);
    const ligneFantome = await seulEleve.page.evaluate(() => (document.querySelector('[data-fantome]') || {}).textContent || '');
    exiger(/Tu joues contre le fantôme d.+ 4 sur 5/.test(ligneFantome), 'son duel dit « Tu joues contre le fantôme de … : 4 sur 5 »', ligneFantome.trim());
    await photo(seulEleve, '.ligue-ecran', 'duel-fantome');
    const rS = await jouer(seulEleve, [0, 2]);
    const sousS = await seulEleve.page.evaluate(() => (document.querySelector('.ligue-voile--resultat .ligue-corps .ligue-petit') || {}).textContent || '');
    exiger(/fantôme .+ gagne 4 à 3/i.test(rS) && /seule ta cote bouge/.test(sousS), 'le seul perd 3 à 4 contre le fantôme, et lit « seule ta cote bouge »', `${rS} · ${sousS}`);
    await photo(seulEleve, '.ligue-ecran', 'resultat-fantome');
    await fermerResultat(seulEleve);

    // LE PROFESSEUR SUIT L'AVANCEMENT.
    await dormir(4500);
    const av = await s.page.evaluate(() => ({
        titre: (document.querySelector('[data-ligue-avancement]') || {}).textContent.trim(),
        pasFini: ((document.querySelector('[data-ligue-pas-fini]') || {}).textContent || '').trim()
    }));
    exiger(/Manche 1 · 1 duel sur 3/.test(av.titre) && av.pasFini.includes(pa[1]) && av.pasFini.includes(pb[0]) && !av.pasFini.includes(pa[0]),
        'le professeur voit « Manche 1 · 1 duel sur 3 », et qui n\'a pas fini', `${av.titre} · ${av.pasFini}`);
    await photo(s, '.ligue-prof-manche', 'prof-avancement-1366');

    for (const [prenom, fautes] of [[pa[1], [1]], [pb[0], []], [pb[1], [0, 1]]]) {
        const e = eleveDe(prenom);
        await parBandeau(e);
        await jouer(e, fautes);
        if (e === tel) await photo(tel, '.ligue-ecran', 'resultat-manche-390');
        await fermerResultat(e);
    }
    await s.page.waitForFunction(() => /Manche 1 terminée/.test((document.querySelector('[data-ligue-avancement]') || {}).textContent || ''), null, { timeout: 12000 }).catch(() => {});
    const finM1 = await s.page.evaluate(() => (document.querySelector('[data-ligue-avancement]') || {}).textContent.replace(/\s+/g, ' ').trim());
    exiger(/Manche 1 terminée · 3 duels sur 3 joués/.test(finM1), 'TOUT JOUÉ : la manche se termine seule', finM1);

    // ── LE MUR ───────────────────────────────────────────────────────────────
    await s.cliquer('[data-ligue-mur]', '« Projeter le mur »');
    await s.page.waitForSelector('[data-mur-manche]', { timeout: 8000 });
    await dormir(600);
    const mur = await s.page.evaluate(() => ({
        manche: document.querySelector('[data-mur-manche] h3').textContent.trim(),
        resultats: [...document.querySelectorAll('[data-mur-manche] .ligue-mur-resultat')].map((x) => x.textContent.trim()),
        fil: [...document.querySelectorAll('.ligue-mur-fil .ligue-mur-l')].map((l) => l.textContent.replace(/\s+/g, ' ').trim())
    }));
    exiger(/Manche 1 terminée · 3 duels sur 3 joués/.test(mur.manche) && mur.resultats.length === 3,
        'le mur annonce la manche et ses trois résultats', `${mur.manche} | ${mur.resultats.join(' | ')}`);
    exiger(mur.fil.some((l) => /fantôme d/.test(l)), 'son fil dit le duel contre le fantôme pour ce qu\'il est', mur.fil.join(' | '));
    await photo(s, '.ligue-mur', 'mur-manche-1366');
    await s.page.keyboard.press('Escape');
    await dormir(400);

    // ── LA MANCHE 2 : D'AUTRES PAIRES ────────────────────────────────────────
    await Promise.all(eleves.map((e) => e.page.evaluate(async () => { const m = await import('./js/core/sync.js'); await m.rafraichirSeance(); }).catch(() => {})));
    await s.cliquer('[data-ligue-lancer]', '« ⚔ Lancer la manche 2 »');
    await s.page.waitForFunction(() => /Manche 2 ·/.test((document.querySelector('[data-ligue-avancement]') || {}).textContent || ''), null, { timeout: 8000 });
    const m2 = (await lireManche()).manche;
    const paires2 = m2.duels.filter((d) => !d.fantome).map((d) => [d.a, d.b]);
    const avant = new Set(paires1.map(([x, y]) => cle(x, y)));
    exiger(paires2.length === 2 && !paires2.some(([x, y]) => avant.has(cle(x, y))),
        'MANCHE 2 : les paires changent', `avant ${paires1.map((p) => p.join('–')).join(' · ')} → ${paires2.map((p) => p.join('–')).join(' · ')}`);
    exiger(m2.attente && m2.attente !== m1.attente, 'et le seul n\'est pas le même', `${m1.attente} puis ${m2.attente}`);
    let vuM2 = 0;
    for (let i = 0; i < 30 && vuM2 < 5; i++) {
        vuM2 = (await Promise.all(eleves.map((e) => e.page.evaluate(() => /Manche 2/.test((document.querySelector('.ligue-banniere') || {}).textContent || '')).catch(() => false)))).filter(Boolean).length;
        if (vuM2 < 5) await dormir(500);
    }
    exiger(vuM2 === 5, 'les cinq voient « Manche 2 » arriver', `${vuM2} sur 5`);
    await s.cliquer('[data-ligue-terminer]', '« Terminer la manche »');
    await dormir(1500);
    const finM2 = await s.page.evaluate(() => (document.querySelector('[data-ligue-avancement]') || {}).textContent.replace(/\s+/g, ' ').trim());
    exiger(/Manche 2 terminée · 0 duel sur/.test(finM2), '« Terminer » clôt la manche 2, rien de joué', finM2);
    let restants = 5;
    for (let i = 0; i < 30 && restants; i++) {
        restants = (await Promise.all(eleves.map((e) => e.page.evaluate(() => !!document.querySelector('.ligue-banniere')).catch(() => false)))).filter(Boolean).length;
        if (restants) await dormir(500);
    }
    exiger(restants === 0, 'et les bandeaux s\'effacent chez les élèves', `${restants} encore affiché(s)`);
    exiger(/5 élèves en ligne/.test(enLigneDit), 'avant la manche, le bloc disait « 5 élèves en ligne »', enLigneDit.replace(/\s+/g, ' ').trim());

    // ── LA DÉMO, DE BOUT EN BOUT, CHEZ LE PROFESSEUR ─────────────────────────
    const ecritures = [];
    const surRequete = (r) => {
        const corps = r.postData() || '';
        if (/\/ligue\b/.test(r.url()) || /"action":"ligue(Reglages|Manche)"/.test(corps) && /"(active|notions|quoi)":("lancer"|"terminer"|true|false|\[)/.test(corps)) ecritures.push(r.url() + ' ' + corps.slice(0, 80));
    };
    s.page.on('request', surRequete);
    const demo = async (p, suffixe) => {
        await p.cliquer('[data-ligue-demo]', '« ▶ Voir en démo »');
        await p.page.waitForSelector('.ldm-bulle', { timeout: 8000 });
        await dormir(600);
        const b1 = await p.page.evaluate(() => document.querySelector('[data-ldm-dit]').textContent);
        exiger(/Ma ligue/.test(b1) && await p.seVoit('.ldm-ecran .ligue-ma'), `[${suffixe}] étape 1 : la page « Ma ligue » de Lina, et sa bulle`, b1.slice(0, 90));
        const classe = await p.page.evaluate(() => document.querySelectorAll('.ldm-liste li').length);
        exiger(classe === 15, `[${suffixe}] la classe fictive : 15 élèves`, String(classe));
        await photo(p, 'body', `demo-1-ma-ligue-${suffixe}`);
        await p.cliquer('[data-ldm-suivant]', '« Jouer son duel ▶ »');
        await p.page.waitForSelector('.ligue-voile--duel', { timeout: 8000 });
        await dormir(2600);
        const b2 = await p.page.evaluate(() => ({ dit: document.querySelector('[data-ldm-dit]').textContent,
            lui: document.querySelectorAll('[data-lui] .ligue-pas--ok, [data-lui] .ligue-pas--ko').length,
            fantome: (document.querySelector('[data-fantome]') || {}).textContent || '' }));
        exiger(/À vous de jouer/.test(b2.dit) && /joue en même temps que toi/.test(b2.fantome),
            `[${suffixe}] étape 2 : le professeur joue, l'adversaire répond en même temps`, b2.fantome.trim());
        await photo(p, 'body', `demo-2-duel-${suffixe}`);
        const bulleDuel = await p.page.evaluate(() => {
            const b = document.querySelector('.ldm-bulle').getBoundingClientRect();
            const e = document.querySelector('.ligue-voile--duel .ligue-ecran').getBoundingClientRect();
            const choix = [...document.querySelectorAll('.ligue-voile--duel .ligue-choix-btn')].map((x) => x.getBoundingClientRect());
            return { recouvre: Math.round(b.bottom - e.top), choixSousLeBord: choix.filter((c) => c.bottom > innerHeight).length };
        });
        exiger(bulleDuel.recouvre <= 0, `[${suffixe}] la bulle ne recouvre pas l'écran du duel`, JSON.stringify(bulleDuel));
        const r = await jouer(p, [1]);
        exiger(/sur 5|gagne|nul/i.test(r), `[${suffixe}] le duel se joue jusqu'au résultat`, r);
        const b3 = await p.page.evaluate(() => ({ dit: document.querySelector('[data-ldm-dit]').textContent,
            erreurs: document.querySelectorAll('.ligue-voile--resultat .ligue-erreur').length,
            expl: (document.querySelector('.ligue-voile--resultat .ligue-expl') || {}).textContent || '' }));
        exiger(/étape 3/i.test(await p.page.evaluate(() => document.querySelector('[data-ldm-etape]').textContent)) && b3.erreurs === 1 && b3.expl.length > 5,
            `[${suffixe}] étape 3 : la correction de la question ratée, avec son explication`, b3.expl.slice(0, 80));
        await photo(p, 'body', `demo-3-correction-${suffixe}`);
        // L'ENTRAÎNEMENT : celui de Lina si elle a perdu, celui de l'adversaire sinon.
        if (await p.page.$('[data-ligue-entr]')) {
            await p.cliquer('[data-ligue-entr]', '« S\'entraîner »');
        } else {
            await p.cliquer('[data-ligue-fermer]', '« Retour »');
            await dormir(600);
            if (await p.page.$('[data-ldm-suivant]')) await p.cliquer('[data-ldm-suivant]', '« S\'entraîner à la place de Lina »');
            else {
                await p.page.waitForSelector('.ligue-voile--resultat [data-ligue-entr]', { timeout: 6000 });
                const vu = await p.page.evaluate(() => document.querySelector('[data-ldm-dit]').textContent);
                exiger(/Voici l'écran de/.test(vu), `[${suffixe}] Lina a gagné : la démo montre l'écran du perdant`, vu.slice(0, 80));
                await p.cliquer('[data-ligue-entr]', '« S\'entraîner » (le perdant)');
            }
        }
        await p.page.waitForSelector('.ligue-voile--entrainement', { timeout: 8000 });
        const repondre = async (juste) => {
            let mm = null;
            for (let i = 0; i < 60; i++) {
                mm = await p.page.evaluate(() => { const v = document.querySelector('.ligue-voile--entrainement'); return v && v.mesure ? v.mesure() : null; });
                if (mm && mm.phase === 'entrainement') break;
                await dormir(150);
            }
            await p.page.click(`.ligue-voile--entrainement [data-k="${juste ? mm.bonne : (mm.bonne + 1) % 4}"]`);
            await dormir(1500);
        };
        await repondre(false);
        await p.cliquer('[data-ligue-suite]', '« J\'ai compris »');
        for (let i = 0; i < 3; i++) await repondre(true);
        await p.page.waitForSelector('[data-ligue-go]', { timeout: 8000 });
        const b4 = await p.page.evaluate(() => document.querySelector('[data-ldm-dit]').textContent);
        exiger(/trois bonnes réponses DE SUITE/.test(b4), `[${suffixe}] l'entraînement : une erreur, puis trois de suite, la revanche s'ouvre`, b4.slice(0, 80));
        await photo(p, 'body', `demo-3-entrainement-${suffixe}`);
        await p.cliquer('.ligue-voile--entrainement [data-ligue-fermer]', '✕ (fermer l\'entraînement)');
        await p.page.waitForSelector('.ldm-mur', { timeout: 8000 });
        await p.cliquer('[data-ldm-suivant]', '« ⚔ Lancer une manche »');
        await p.page.waitForFunction(() => /Manche terminée/.test((document.querySelector('[data-ldm-dit]') || {}).textContent || ''), null, { timeout: 20000 });
        const fin = await p.page.evaluate(() => ({
            bloc: document.querySelector('[data-ldm-bloc] [data-ligue-avancement]').textContent.replace(/\s+/g, ' ').trim(),
            resultats: document.querySelectorAll('.ldm-mur [data-mur-manche] .ligue-mur-resultat').length,
            fantome: [...document.querySelectorAll('.ldm-mur .ligue-mur-fil .ligue-mur-l')].some((l) => /fantôme d/.test(l.textContent)),
            bouges: [...document.querySelectorAll('.ldm-mur .ligue-mur-col .ligue-mur-monte')].length
        }));
        exiger(/Manche 1 terminée · 8 duels sur 8 joués/.test(fin.bloc) && fin.resultats === 8 && fin.fantome && fin.bouges > 0,
            `[${suffixe}] étape 4 : la manche fictive se joue seule, le mur se remplit, les cotes bougent`, JSON.stringify(fin));
        await photo(p, 'body', `demo-4-manche-${suffixe}`);
        await p.cliquer('[data-ldm-quitter]', '« Quitter la démo »');
        await dormir(400);
        exiger(!(await p.page.$('.ldm-voile, .ldm-bulle, .ligue-voile')), `[${suffixe}] « Quitter » ne laisse rien à l'écran`);
    };
    await demo(s, '1366');
    // AU TÉLÉPHONE, LE MÊME CHEMIN : le direct à 390 px, le même bouton.
    await s.page.setViewportSize({ width: 390, height: 844 });
    await dormir(1200);
    const bouton390 = await s.seVoit('[data-ligue-demo]');
    if (!bouton390) await s.page.evaluate(() => document.querySelector('[data-ligue-demo]').scrollIntoView({ block: 'center' }));
    await demo(s, '390');
    s.page.off('request', surRequete);
    exiger(ecritures.length === 0, 'LA DÉMO N\'A RIEN ÉCRIT AU SERVEUR (aucune requête /ligue, aucun réglage, aucune manche)', ecritures.slice(0, 3).join(' | '));
    const apres = await lireManche();
    exiger(apres.manche && apres.manche.numero === 2, 'et la vraie classe en est toujours à sa manche 2', String(apres.manche && apres.manche.numero));

    const erreurs = [...s.erreurs, ...eleves.flatMap((e) => e.erreurs)];
    const fenetres = [...s.fenetresNatives, ...eleves.flatMap((e) => e.fenetresNatives)];
    exiger(erreurs.length === 0, 'erreurs de page : 0', erreurs.slice(0, 3).join(' | '));
    exiger(fenetres.length === 0, 'fenêtres natives : 0', fenetres.join(' | '));
} catch (e) {
    echecs.push('la sonde s\'est arrêtée : ' + e.message);
    console.log('  ✗ ' + e.stack);
} finally {
    for (const e of eleves) await e.fermer().catch(() => {});
    await s.fermer();
}
console.log(echecs.length ? `\n${echecs.length} échec(s) :\n  · ${echecs.join('\n  · ')}` : '\nLA MANCHE ET LA DÉMO TIENNENT DE BOUT EN BOUT.');
process.exit(echecs.length ? 1 : 0);
