// UNE SÉANCE FAITE, PUIS MODIFIÉE — et son bilan.
//
//   node tools/seanceRetouchee.mjs              (≈ 1 minute 30)
//
// RÉMY, 7 décembre : « j'ai fait une séance avec une classe (que j'ai modifié
// après) mais je n'ai eu aucun bilan ».
//
// On refait son geste, dans l'ordre : le professeur donne et met en cours une
// séance de deux exercices ; l'élève la fait jusqu'au bout ; le professeur la
// MODIFIE dans Préparer — ses deux exercices remplacés par deux autres, même
// parcours, même identifiant — ; puis il ouvre « Les bilans » → « Par séance ».
//
// Ce qu'on regarde : le travail de l'élève est-il au serveur (témoin), et le
// TABLEAU à l'écran le montre-t-il ?
import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

let ratés = 0;
const dire = (q, ok, d = '') => {
    if (!ok) ratés++;
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${q}${d ? ` \x1b[2m— ${d}\x1b[0m` : ''}`);
};

const s = await ouvrirSonde({ largeur: 1400, hauteur: 950 });
await s.identifier();
const classeId = s.info.classe;
const NOM = 'Ordre et graduation';

console.log('\n\x1b[1mLE PROFESSEUR DONNE ET MET EN COURS\x1b[0m');
const donnee = await s.page.evaluate(async ([cid, nom]) => {
    const { state } = await import('./js/core/state.js');
    const { makePath, makeStep } = await import('./js/core/path.js');
    const { politiquePerso } = await import('./js/core/mesExercices.js');
    const { donnerAuServeur } = await import('./js/core/parcoursServeur.js');
    const { imposerLaSeance } = await import('./js/core/espaceProf.js');
    const p = makePath(nom, ['calc-add', 'calc-sub'].map((e, i) =>
        makeStep(e, {}, { stepId: 'e' + i, nbItems: 2, threshold: 0 })), politiquePerso());
    const entree = state.saveTeacherPath(p.name, p);
    const r = await donnerAuServeur(entree, cid);
    // ET UNE SECONDE, QUE PERSONNE NE FERA : elle doit rester en carte.
    const q = makePath('Jamais ouverte', [makeStep('calc-division', {}, { stepId: 'z0', nbItems: 2, threshold: 0 })], politiquePerso());
    const r2 = await donnerAuServeur(state.saveTeacherPath(q.name, q), cid);
    const i = await imposerLaSeance(cid, entree.id);
    return { id: entree.id, erreur: r.erreur || r2.erreur || i.erreur || '' };
}, [classeId, NOM]);
dire('la séance est donnée et mise en cours', !!donnee.id && !donnee.erreur, donnee.erreur);

const billet = await s.page.evaluate(async ([cid]) => {
    const { listeDeClasse } = await import('./js/core/espaceProf.js');
    const r = await listeDeClasse(cid);
    const e = (r.eleves || []).find((x) => x.login && x.code);
    return e ? `${e.login}/${e.code}` : null;
}, [classeId]);

const p = await s.ctx.newPage();
const erreursEleve = [];
p.on('pageerror', (e) => erreursEleve.push(String(e).slice(0, 160)));
p.on('dialog', async (d) => { erreursEleve.push('FENÊTRE NATIVE : ' + d.message()); await d.dismiss(); });
await p.goto(`http://127.0.0.1:${s.port}/index.html?poste=1#billet=${encodeURIComponent(billet)}`);
await p.waitForFunction(() => window.__atoutmathPret === true, { timeout: 30000 });

/** Répond jusqu'au bout de la séance ouverte chez l'élève. */
async function traverserChezLEleve(tours = 70) {
    // LA CARTE DE L'ÉLÈVE D'ABORD : une séance imposée CHARGE le parcours, elle
    // ne lance pas le meneur. C'est l'élève qui appuie sur « Jouer » depuis sa
    // carte (`.world-map-play`, js/ui/pathView.js), et sans ce dessin la sonde
    // tournait soixante-dix tours devant un écran qui n'avait rien à toucher —
    // puis annonçait un tableau vide, c'est-à-dire exactement le défaut qu'elle
    // mesure. Le témoin des clés l'a dit avant moi.
    await p.evaluate(async () => {
        const m = await import('./js/ui/pathView.js');
        try { m.renderStudentPathView(); } catch (e) { /* la carte peut être déjà là */ }
    });
    await dormir(1200);
    for (let i = 0; i < tours; i++) {
        const quoi = await p.evaluate(async () => {
            const { state } = await import('./js/core/state.js');
            const r = state.activeSequenceRunner;
            const vis = (e) => e.getBoundingClientRect().width > 0
                && e.dataset.eliminated !== '1' && getComputedStyle(e).pointerEvents !== 'none';
            // LA CORRECTION BLOQUANTE D'ABORD (`.fb-card--blocking .fb-close`),
            // puis les deux écrans d'entre-deux-étapes — tous LUS dans la
            // source, pas devinés.
            const compris = document.querySelector('.fb-card--blocking .fb-close');
            if (compris && compris.getBoundingClientRect().width > 0) { compris.click(); return 'correction'; }
            const choix = [...document.querySelectorAll('#game-layer [data-idx]')].filter(vis);
            if (choix.length) {
                const it = r && r.session && r.session.current;
                const bonne = it && (it.choices || []).find(c => c.correct);
                const t = bonne ? String(bonne.label).trim() : null;
                const c = t ? choix.find(b => (b.textContent || '').trim() === t) : null;
                (c || choix[0]).click();
                return 'question';
            }
            const champ = [...document.querySelectorAll('#game-layer input[type="text"], #game-layer input:not([type])')]
                .filter(e => e.getBoundingClientRect().width > 0)[0];
            if (champ) {
                const it = r && r.session && r.session.current;
                champ.focus();
                champ.value = it && it.answer !== undefined ? String(it.answer) : '0';
                champ.dispatchEvent(new Event('input', { bubbles: true }));
                champ.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
                return 'saisie';
            }
            const suite = document.getElementById('btn-run-next');
            if (suite && suite.getBoundingClientRect().width > 0) { suite.click(); return 'suite'; }
            const jouer = document.querySelector('.world-map-play');
            // PAS DE « JOUER » PENDANT QU'UN TRAVAIL TOURNE : la carte reste
            // dessous, mesurable, et la cliquer relançait un travail neuf à
            // chaque tour — vingt débuts pour vingt réponses, aucune étape close.
            if (jouer && !r && jouer.getBoundingClientRect().width > 0) { jouer.click(); return 'carte'; }
            const fin = document.getElementById('btn-report-close');
            if (fin && fin.getBoundingClientRect().width > 0) { fin.click(); return 'bilan'; }
            const b = [...document.querySelectorAll('#game-layer button')]
                .filter(x => x.getBoundingClientRect().width > 0)
                .find(x => /^(jouer|commencer|c'est parti|démarrer|à moi)/i
                    .test((x.textContent || '').trim()));
            if (b) { b.click(); return 'bouton'; }
            return 'rien';
        });
        if (quoi === 'bilan') return true;
        await dormir(600);
    }
    return false;
}


console.log('\n\x1b[1mL\'ÉLÈVE FAIT LA SÉANCE\x1b[0m');
await dormir(13000);
await traverserChezLEleve(60);
const reponses = await p.evaluate(async () => {
    const { journal } = await import('./js/core/journal.js');
    return journal.all().filter(e => e.type === 'attempt').length;
});
dire('TÉMOIN : il a vraiment répondu', reponses >= 2, `${reponses} réponse(s) au journal`);
await p.evaluate(async () => {
    const { syncNow } = await import('./js/core/sync.js');
    try { await syncNow({ silent: true }); } catch (e) { /* on relira */ }
});
await dormir(2500);

console.log('\n\x1b[1mLE PROFESSEUR LA MODIFIE ENSUITE\x1b[0m');
const modif = await s.page.evaluate(async ([pid]) => {
    const { state } = await import('./js/core/state.js');
    const { makeStep } = await import('./js/core/path.js');
    const { monterUnParcours } = await import('./js/core/parcoursServeur.js');
    const e = state.teacherPaths.find(x => x.id === pid);
    const data = JSON.parse(JSON.stringify(e.data));
    data.steps = ['calc-mult-flash', 'calc-division'].map((x, i) =>
        makeStep(x, {}, { stepId: 'n' + i, nbItems: 2, threshold: 0 }));
    state.updateTeacherPath(pid, e.name, data);
    const r = await monterUnParcours(state.teacherPaths.find(x => x.id === pid));
    return { monte: !!r.monte, erreur: r.erreur || '' };
}, [donnee.id]);
dire('la modification part au serveur', modif.monte, modif.erreur);

const cles = await s.page.evaluate(async ([cid]) => {
    const { auServeur, seancesDeLaClasse } = await import('./js/core/espaceProf.js');
    const rep = await auServeur('/teacher/report', { classId: cid });
    const seances = await seancesDeLaClasse(cid);
    return {
        seances: ((seances && seances.seances) || []).map(x => ({ nom: x.nom, pathId: x.pathId, exercices: x.exercices, faite: x.faite || null })),
        parEleve: ((rep && rep.students) || []).map(l => ({ qui: l.firstName, par: l.parSeance || {} }))
            .filter(l => Object.keys(l.par).length)
    };
}, [classeId]);
const laSeance = cles.seances.find(x => x.nom === NOM) || {};
const sonTravail = cles.parEleve.map(l => l.par[laSeance.pathId]).filter(Boolean);
dire('TÉMOIN : le travail de l\'élève est au serveur, sous la séance', sonTravail.length > 0,
    JSON.stringify(sonTravail[0] || {}));
console.log(`   la séance dit maintenant : [${(laSeance.exercices || []).join(', ')}]`);

// LA SÉANCE DE L'HEURE EST FINIE : on n'impose plus rien. C'est alors une
// séance « déjà faite » comme les autres.
await s.page.evaluate(async ([cid]) => {
    const { imposerLaSeance } = await import('./js/core/espaceProf.js');
    await imposerLaSeance(cid, null);
}, [classeId]);
dire('le serveur dit qui l\'a faite', !!(laSeance.faite && laSeance.faite.eleves >= 1),
    JSON.stringify(laSeance.faite));
const jamais = cles.seances.find(x => x.nom === 'Jamais ouverte') || {};
dire('… et personne pour celle que personne n\'a ouverte', !!jamais.faite && jamais.faite.eleves === 0,
    JSON.stringify(jamais.faite));

console.log('\n\x1b[1mL\'ONGLET « LES SÉANCES »\x1b[0m');
await s.page.reload();
await s.page.waitForFunction(() => window.__atoutmathPret === true, { timeout: 30000 });
await dormir(1200);
await s.page.evaluate(async () => {
    const m = await import('./js/ui/espaceClasses.js');
    await m.ouvrirEspaceClasses();
});
await dormir(2500);
await s.cliquer(`[data-ouvrir="${classeId}"]`, 'la carte de la classe');
await dormir(2000);
await s.cliquer('[data-onglet="seances"]', 'l\'onglet « Les séances »');
await dormir(2500);
await s.doitExister('[data-seances-faites]', 'le titre « Déjà faites par la classe »');
const liste = await s.page.evaluate((nom) => {
    const lignes = [...document.querySelectorAll('.ec-faite')];
    const sienne = lignes.find(l => (l.querySelector('.ec-faite-nom') || {}).textContent === nom);
    const cartes = [...document.querySelectorAll('.ec-seances > .ec-seance')].map(c => c.querySelector('b').textContent);
    const aFaire = [...document.querySelectorAll('.ec-faite--a-faire .ec-faite-nom')].map(b => b.textContent);
    const bilanAFaire = !!document.querySelector('.ec-faite--a-faire [data-voir-seance]');
    const h = sienne ? sienne.querySelector('.ec-faite-ligne').getBoundingClientRect().height : 0;
    return { lignes: lignes.length, sienne: !!sienne, hauteur: Math.round(h),
        pastille: sienne ? (sienne.querySelector('.ec-pastille--faite') || {}).textContent : '',
        cartes, aFaire, bilanAFaire };
}, NOM);
dire('la séance faite est sur UNE ligne', liste.sienne && liste.hauteur > 0 && liste.hauteur <= 44,
    `${liste.hauteur} px de haut`);
dire('… et sa pastille dit qui l\'a faite', /^faite par 1 \/ \d+/.test(liste.pastille || ''), liste.pastille);
// « MÊME LES SÉANCES NON FAITES, REPLIE LES » — Rémy, le même jour.
dire('celle que personne n\'a faite est une ligne aussi, dans « Pas encore faites »',
    liste.aFaire.includes('Jamais ouverte') && liste.cartes.length === 0,
    `lignes à faire : ${liste.aFaire.join(' | ')} · cartes : ${liste.cartes.join(' | ')}`);
dire('… sans « bilan », qui y serait vide', !liste.bilanAFaire);
await s.photo('.ec-corps', 'tools/tmp/seances-faites.png', 0).catch(() => {});

// « GÉRER » DÉPLIE LA CARTE : « mettre en cours » doit y être, et se voir.
await s.page.evaluate((nom) => {
    const l = [...document.querySelectorAll('.ec-faite')].find(x => x.querySelector('.ec-faite-nom').textContent === nom);
    l.querySelector('summary').click();
}, NOM);
await dormir(400);
const gestes = await s.page.evaluate((nom) => {
    const l = [...document.querySelectorAll('.ec-faite')].find(x => x.querySelector('.ec-faite-nom').textContent === nom);
    const vu = (q) => { const b = l.querySelector(q); return !!b && b.getBoundingClientRect().width > 0; };
    return { enCours: vu('[data-mettre-en-cours]'), echeance: vu('[data-echeance]'), ajouter: vu('[data-seance-ajouter]') };
}, NOM);
dire('dépliée, la ligne rend ses gestes : mettre en cours, échéance, + un exercice',
    gestes.enCours && gestes.echeance && gestes.ajouter, JSON.stringify(gestes));
await s.photo('.ec-corps', 'tools/tmp/seances-faites-depliee.png', 0).catch(() => {});

// AU TÉLÉPHONE : la ligne reste une ligne, rien ne déborde.
await s.page.setViewportSize({ width: 390, height: 844 });
await dormir(500);
const tel = await s.page.evaluate((nom) => {
    const l = [...document.querySelectorAll('.ec-faite')].find(x => x.querySelector('.ec-faite-nom').textContent === nom);
    l.querySelector('details').open = false;
    const r = l.getBoundingClientRect();
    return { deborde: document.documentElement.scrollWidth > innerWidth + 1, droite: Math.round(r.right), hauteur: Math.round(r.height) };
}, NOM);
dire('au téléphone, la ligne tient dans l\'écran', !tel.deborde && tel.droite <= 390 && tel.hauteur <= 90, JSON.stringify(tel));
await s.photo('.ec-faites', 'tools/tmp/seances-faites-390.png', 0).catch(() => {});
await s.page.setViewportSize({ width: 1400, height: 950 });
await dormir(500);

// « BILAN » MÈNE AU TABLEAU DE CETTE SÉANCE-LÀ.
await s.page.evaluate((nom) => {
    const l = [...document.querySelectorAll('.ec-faite')].find(x => x.querySelector('.ec-faite-nom').textContent === nom);
    l.querySelector('[data-voir-seance]').click();
}, NOM);
await dormir(3000);
const parLeBouton = await s.page.evaluate(() => {
    const sel = document.querySelector('[data-seance-detail]');
    const t = document.querySelector('.ec-table--croise');
    const cases = t ? [...t.querySelectorAll('tbody td.ec-case')] : [];
    return { choisie: sel ? sel.options[sel.selectedIndex].textContent.trim() : '',
        remplies: cases.filter(c => !c.classList.contains('ec-case--vide')).length,
        note: !!document.querySelector('[data-colonnes-retirees]') };
});
dire('« bilan » ouvre le tableau de CETTE séance, rempli', parLeBouton.choisie === NOM && parLeBouton.remplies > 0,
    JSON.stringify(parLeBouton));
dire('… et dit que la séance a été modifiée après coup', parLeBouton.note);

console.log('\n\x1b[1mLE BILAN « PAR SÉANCE », PAR LE MENU\x1b[0m');
await s.page.reload();
await s.page.waitForFunction(() => window.__atoutmathPret === true, { timeout: 30000 });
await dormir(1200);
/** Ouvre l'écran de la classe, l'onglet « Les bilans », puis « Par séance ». */
async function ouvrirLeTableau(nomDeLaSeance) {
    // ON ENTRE PAR LA PORTE DE RÉMY : l'écran des classes, puis SA carte.
    // `ouvrirEspaceClasses()` ne prend pas d'identifiant — elle ouvre la LISTE,
    // et c'est la carte `[data-ouvrir]` qui entre dans la classe. Lu dans la
    // source : la deviner aurait mesuré un écran de liste en croyant mesurer
    // un bilan.
    await s.page.evaluate(async () => {
        const m = await import('./js/ui/espaceClasses.js');
        await m.ouvrirEspaceClasses();
    });
    await dormir(2500);
    await s.cliquer(`[data-ouvrir="${classeId}"]`, 'la carte de la classe');
    await dormir(2500);
    await s.cliquer('[data-onglet="bilans"]', 'l\'onglet « Les bilans »');
    await dormir(2500);
    await s.cliquer('[data-sous-bilan="seance"]', 'le sous-onglet « Par séance »');
    await dormir(1500);
    // On choisit la séance dans le menu, par son NOM.
    await s.page.evaluate((nom) => {
        const sel = document.querySelector('[data-seance-detail]');
        if (!sel) return;
        const o = [...sel.options].find(x => (x.textContent || '').includes(nom));
        if (!o) return;
        sel.value = o.value;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
    }, nomDeLaSeance);
    await dormir(1500);
}

/**
 * CE QUE LE TABLEAU MONTRE — crochets LUS dans `detailParExerciceHtml` :
 * `.ec-table--croise` est le tableau, `td.ec-case` une case, et
 * `ec-case--vide` dit « cet élève n'a pas atteint cet exercice ».
 */
async function lireLeTableau() {
    return s.page.evaluate(() => {
        const t = document.querySelector('.ec-table--croise');
        const cases = t ? [...t.querySelectorAll('tbody td.ec-case')] : [];
        return {
            aUnTableau: !!t,
            colonnes: t ? t.querySelectorAll('thead th.ec-th-exo').length - 1 : 0,
            cases: cases.length,
            remplies: cases.filter(c => !c.classList.contains('ec-case--vide')).length,
            phrase: ((document.querySelector('.ec-phrase-tableau') || {}).textContent || '')
                .replace(/\s+/g, ' ').trim(),
            seanceChoisie: (() => {
                const sel = document.querySelector('[data-seance-detail]');
                if (!sel) return '';
                const o = sel.options[sel.selectedIndex];
                return o ? (o.textContent || '').trim() : '';
            })()
        };
    });
}


await ouvrirLeTableau(NOM);
await s.doitExister('[data-seance-detail]', 'le menu « La séance »');
const vu = await s.page.evaluate(() => {
    const t = document.querySelector('.ec-table--croise');
    const cases = t ? [...t.querySelectorAll('tbody td.ec-case')] : [];
    return {
        colonnes: t ? [...t.querySelectorAll('thead th.ec-th-exo')].map(th => th.getAttribute('title') || th.textContent.trim()) : [],
        remplies: cases.filter(c => !c.classList.contains('ec-case--vide')).length,
        cases: cases.length
    };
});
console.log(`   colonnes : ${vu.colonnes.join(' | ')}`);
await s.photo('.ec-corps', 'tools/tmp/seance-retouchee-bilan.png', 0).catch(() => {});
dire('LE TABLEAU MONTRE LE TRAVAIL FAIT AVANT LA MODIFICATION', vu.remplies > 0,
    `${vu.remplies} case(s) remplie(s) sur ${vu.cases}`);

console.log(`\nerreurs de page : ${s.erreurs.length + erreursEleve.length} · fenêtres natives : ${s.fenetresNatives.length}`);
[...s.erreurs, ...erreursEleve].slice(0, 6).forEach(e => console.log(`   ${e}`));
await s.fermer();
console.log(ratés ? `\n${ratés} exigence(s) non tenue(s).` : '\nTout tient.');
process.exit(ratés ? 1 : 0);
