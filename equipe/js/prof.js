// L'ÉCRAN DU PROFESSEUR : le salon, les équipes, la course, le bilan.
//
// Rémy : « comment faire pour que cela ne soit pas bruyant. Est-ce qu'on
// envisage, si j'ai 15 élèves, de faire des groupes de façon automatique ».
//
// UN SEUL ÉCRAN À LA FOIS, et toujours un bouton principal : on lance ça debout,
// devant une classe. Ce que les élèves peuvent lire au tableau et ce que le
// professeur seul doit voir sont séparés par un bouton, « Vue du tableau ».

import { PROBLEMES, problemeDe } from './problemes.js?e=1';
import { nouvellePartie, appliquer, former, pointsDe, calculateur, nomDe, attenduDe, surLaTable } from './partie.js?e=1';
import { forme, nomEquipe, ech, leFil, laCorrection } from './jeu.js?e=1';
import { choixDuProbleme } from './solo.js?e=1';
import { boucle } from './reseau.js?e=1';
import { avecUnite } from './calcul.js?e=1';

const NIVEAUX = ['à l\'aise', 'moyen', 'fragile'];
const DORT = 60;                // secondes avant de signaler un élève qu'on attend
const BLOQUE = 240;             // secondes sur la même question avant de proposer un indice
const pl = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const duree = (s) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 >= 30 ? ' 30' : ''}`);

export function monterProf(racine, source, { entete, retour, oublier }) {
    const U = { pb: 'chambre', mode: 'silence', equipes: null, choisi: null, tableau: false, detail: 0, nb: 15, efface: false, probleme: false };
    let V = null;
    let parties = [];
    let manche = -1;
    let derniere = '';
    let panne = '';
    const envoyes = {};         // « signe » ou « indice » envoyé, et quand

    const niv = (id) => (V.eleves.find((e) => e.id === id) || { niv: 1 }).niv;
    const nomEleve = (id) => (V.eleves.find((e) => e.id === id) || { p: '…' }).p;
    const presents = () => V.eleves.filter((e) => e.la);

    function rejouer() {
        if (V.manche !== manche || parties.length !== V.equipes.length) {
            manche = V.manche;
            parties = V.equipes.map((e, i) => ({ n: 0, S: nouvellePartie({ pb: V.pb, graine: V.graine + i * 7919, membres: e.membres }) }));
        }
        V.equipes.forEach((e, i) => { const x = parties[i]; while (x.n < e.gestes.length) appliquer(x.S, e.gestes[x.n++]); });
    }

    function refaireLesEquipes() {
        U.equipes = former(presents().map((e) => ({ id: e.id, niv: e.niv })));
        U.choisi = null;
    }

    // ─── Les vues ────────────────────────────────────────────────────────────
    const reglages = () => `<div><h3>Comment ils jouent</h3><div class="duo">
        <button id="m-s" type="button" class="b" data-mode="silence" aria-pressed="${U.mode === 'silence'}">En silence</button>
        <button id="m-v" type="button" class="b" data-mode="voix" aria-pressed="${U.mode === 'voix'}">À voix basse</button></div>
        <p class="mut" style="margin-top:8px">${U.mode === 'silence' ? 'Chacun reste à sa place et tout passe par l\'écran. Les autres équipes ont d\'autres nombres : copier sur son voisin ne sert à rien.' : 'Les équipiers se rapprochent et peuvent chuchoter. Les boutons restent là.'}</p></div>`;

    function vSalon() {
        const n = presents().length;
        const adresse = `${location.origin}${location.pathname.replace(/index\.html$/, '')}`;
        const entree = source.demo
            ? `<div class="pan"><h2 style="margin:0">Une classe fictive</h2><p>Les élèves sont joués par l'ordinateur, le temps va six fois plus vite. En classe, cet endroit montre le code et le QR code à scanner.</p>
               <div class="barre" style="margin:0"><button id="moins" type="button" class="b" data-nb="-1" aria-label="Un élève de moins" ${U.nb <= 4 ? 'disabled' : ''}>−</button><b style="font-size:30px">${pl(U.nb, 'élève')}</b><button id="plus" type="button" class="b" data-nb="1" aria-label="Un élève de plus" ${U.nb >= 30 ? 'disabled' : ''}>+</button></div></div>`
            : `<div class="pan adresse"><div class="qr" id="qr">${U.qr || ''}</div><div><p>Les élèves ouvrent <b style="display:inline;font-size:inherit;letter-spacing:0">${ech(adresse.replace(/^https?:\/\//, ''))}</b> et tapent</p><b>${ech(V.code)}</b></div></div>`;
        return `<div class="deux"><div class="reg">${entree}
            <div><h2>${n ? pl(n, 'élève') + (n > 1 ? ' connectés' : ' connecté') : 'Personne encore'}</h2>
            <div class="salle">${V.eleves.map((e) => `<span class="puce ${e.la ? '' : 'loin'}"><button id="n-${e.id}" type="button" class="b" data-niv="${e.id}">${ech(e.p)} <small>${e.la ? NIVEAUX[e.niv] : 'déconnecté'}</small></button><button id="x-${e.id}" type="button" class="b" data-retirer="${e.id}" aria-label="Retirer ${ech(e.p)}">×</button></span>`).join('')}</div>
            <p class="mut" style="margin-top:10px">${V.eleves.length ? 'Touchez un prénom pour changer son niveau : les équipes mélangent les trois. Eux ne le voient pas.' : 'Leurs prénoms apparaîtront ici.'}</p></div></div>
            <div class="reg"><button id="faire" type="button" class="b p g2" data-faire ${n < 2 ? 'disabled' : ''}>Faire les équipes</button>${reglages()}
            <div><h3>Le problème</h3><div class="duo">${PROBLEMES.map((p) => `<button id="s-${p.id}" type="button" class="b" style="flex-basis:100%;text-align:left" data-choix="${p.id}" aria-pressed="${U.pb === p.id}">${ech(p.titre)}<br><small>${ech(p.theme)}</small></button>`).join('')}</div></div></div></div>`;
    }

    function vEquipes() {
        const E = U.equipes;
        const de = (k) => E.filter((e) => e.length === k).length;
        const compte = [4, 3, 2, 1].map((k) => (de(k) ? `${pl(de(k), 'équipe')} de ${k}` : '')).filter(Boolean).join(' et ');
        const places = new Set(E.flat());
        const nouveaux = presents().filter((e) => !places.has(e.id));
        const partis = V.eleves.filter((e) => !e.la && places.has(e.id));
        const choisi = U.choisi && nomEleve(E[U.choisi[0]][U.choisi[1]]);
        return `<div class="deux"><div><h2>${compte}</h2>
            ${nouveaux.length ? `<div class="al"><p><b>${ech(nouveaux.map((e) => e.p).join(', '))}</b> vien${nouveaux.length > 1 ? 'nent' : 't'} d'arriver.</p><button id="ajouter" type="button" class="b" data-ajouter>Ajouter aux plus petites équipes</button></div>` : ''}
            ${partis.length ? `<div class="al"><p><b>${ech(partis.map((e) => e.p).join(', '))}</b> ${partis.length > 1 ? 'ont' : 'a'} perdu la connexion. Vous pouvez mélanger à nouveau, ou l'attendre.</p></div>` : ''}
            <div class="eqs">${E.map((e, i) => `<div class="eq"><h3>${forme(i)}${nomEquipe(i)}<span>${pl(e.length, 'élève')}</span></h3>${e.map((id, j) => `<button id="e-${id}" type="button" class="b" data-ech="${i},${j}" aria-pressed="${!!U.choisi && U.choisi[0] === i && U.choisi[1] === j}">${ech(nomEleve(id))}<small>${NIVEAUX[niv(id)]}</small></button>`).join('')}</div>`).join('')}</div>
            <p class="mut" style="margin-top:14px">${choisi ? `Touchez un autre élève : il prendra la place de ${ech(choisi)}.` : 'Deux voisins de table dans la même équipe, ou deux élèves à séparer ? Touchez l\'un, puis celui qui prendra sa place.'}</p></div>
            <div class="reg"><button id="lancer" type="button" class="b p g2" data-lancer>Lancer la partie</button><p>Problème : <b>${ech(problemeDe(U.pb).titre)}</b></p>${reglages()}
            <div class="duo"><button id="melange" type="button" class="b" data-faire>Mélanger à nouveau</button><button id="salon" type="button" class="b" data-salon>Revenir</button></div></div></div>`;
    }

    const classement = () => parties.map((x, i) => ({ i, S: x.S })).sort((a, b) => pointsDe(b.S) - pointsDe(a.S) || b.S.q - a.S.q || (a.S.tFin ?? 1e9) - (b.S.tFin ?? 1e9));

    const piste = (liste, rangs = false) => `<div class="piste">${liste.map(({ i, S }, k) => `<button id="l-${i}" type="button" class="l" data-det="${i}" aria-pressed="${!U.tableau && U.detail === i}"><span>${rangs ? `<span class="rg">${k + 1}</span>` : ''}${forme(i)}${nomEquipe(i)}</span><span class="v4"><i style="width:${Math.max(3, S.q * 25)}%;background:${couleur(i)}"></i><u style="left:25%"></u><u style="left:50%"></u><u style="left:75%"></u></span><em><span>${S.finie ? 'Terminé' : `Question ${S.q + 1}`}</span><span>${pointsDe(S)} pts</span></em></button>`).join('')}</div>`;
    const couleur = (i) => /fill="([^"]+)"/.exec(forme(i))[1];

    function aRegarder() {
        const t = V.t;
        const l = [];
        parties.forEach(({ S }, i) => {
            if (S.finie) return;
            for (const m of S.membres) {
                if (S.absents.includes(m.id)) { l.push({ s: 0, h: `<b>${ech(m.p)}</b>, ${nomEquipe(i)}, a perdu la connexion. Ses cartes utiles sont sur la table, l'équipe continue.` }); continue; }
                const quoi = attenduDe(S, m.id);
                const depuis = t - Math.max(S.tQuestion, S.geste[m.id] || 0, S.dernier);
                if (quoi && depuis >= DORT) l.push({ s: depuis, k: `s-${i}-${m.id}`, i, id: m.id, quoi: 'signe', b: 'Lui faire signe', h: `<b>${ech(m.p)}</b>, ${nomEquipe(i)}, ${quoi}. Rien ne bouge depuis ${duree(depuis)}.` });
            }
            const bloque = t - S.tQuestion;
            if (bloque >= BLOQUE || (S.essais && bloque >= 90)) l.push({ s: bloque, k: `i-${i}-${S.q}`, i, quoi: 'indice', b: 'Leur donner un indice', h: `<b>${nomEquipe(i)}</b> est sur la question ${S.q + 1} depuis ${duree(bloque)}${S.essais ? ', avec déjà une réponse fausse' : ''}.` });
        });
        return l.filter((a) => !a.k || !envoyes[a.k] || t - envoyes[a.k] < 25 || t - envoyes[a.k] > 120).sort((a, b) => b.s - a.s).slice(0, 5);
    }

    function vJeu() {
        const ordre = parties.map((x, i) => ({ i, S: x.S }));
        const titre = `<h2>${ech(problemeDe(V.pb).titre)}</h2>`;
        const pause = V.pause ? '<p class="stop" role="status">Tous les écrans sont en pause. Les élèves lisent : « On écoute le professeur. »</p>' : '';
        if (U.tableau) return `${pause}${titre}<div class="tableau">${piste(ordre)}</div>`;
        const S = (parties[U.detail] || parties[0]).S;
        const q = S.questions[Math.min(S.q, 3)];
        const al = aRegarder();
        const finies = parties.filter((x) => x.S.finie).length;
        return `${pause}<div class="deux"><div>${titre}${piste(ordre)}
            <div class="pan detail"><h3 style="margin:0;display:flex;gap:9px;align-items:center">${forme(U.detail)}${nomEquipe(U.detail)} : ${ech(S.membres.map((m) => m.p).join(', '))}</h3>
            ${S.finie ? `<p>Les quatre questions sont faites.</p>${laCorrection(S)}` : `<p><b>${ech(q.t)}</b><br><span class="mut">Réponse attendue : ${avecUnite(q.v, q.u)}. ${ech(nomDe(S, calculateur(S)))} calcule. ${S.cartes.filter((c) => c.q !== undefined && c.q <= S.q && surLaTable(S, c.id)).length} cartes utiles posées sur ${S.cartes.filter((c) => c.q !== undefined && c.q <= S.q).length}.</span></p>`}
            <div class="fil">${leFil(S, 5)}</div></div></div>
            <div><h2>À regarder</h2><p class="t">Pour vous seul, pas pour le tableau</p>
            ${al.length ? al.map((a) => `<div class="al"><p>${a.h}</p>${a.b ? `<button id="al-${a.k}" type="button" class="b" data-aide="${a.quoi},${a.i},${a.id || ''},${a.k}" ${envoyes[a.k] && V.t - envoyes[a.k] < 25 ? 'disabled' : ''}>${envoyes[a.k] && V.t - envoyes[a.k] < 25 ? 'Envoyé' : a.b}</button>` : ''}</div>`).join('') : `<p class="rien">${finies === parties.length ? 'Toutes les équipes ont fini.' : 'Tout le monde travaille.'}</p>`}
            <div class="reg" style="gap:10px;margin-top:14px"><button id="pause" type="button" class="b ${V.pause ? 'p' : ''}" data-pause="${V.pause ? 0 : 1}">${V.pause ? 'Reprendre la partie' : 'Trop de bruit : pause pour tous'}</button>
            <button id="finir" type="button" class="b ${finies === parties.length ? 'p' : ''}" data-finir>${finies === parties.length ? 'Voir le classement' : 'Arrêter la partie'}</button></div></div></div>`;
    }

    function vFin() {
        const l = classement();
        const juste = [0, 1, 2, 3].map((k) => parties.filter((x) => x.S.res[k] && x.S.res[k].essai === 1).length);
        const Q = problemeDe(V.pb);
        const noms = ['Question 1', 'Question 2', 'Question 3', 'Question 4'];
        if (U.probleme) return `<h2>Quel problème, avec les mêmes équipes ?</h2>${choixDuProbleme(undefined, 'data-encore')}`;
        return `<div class="deux"><div><h2>Classement : ${ech(Q.titre)}</h2>${piste(l, true)}</div>
            <div class="reg"><div><h3>Justes du premier coup</h3>${noms.map((n, k) => `<p>${n} : <b>${juste[k]} équipe${juste[k] > 1 ? 's' : ''} sur ${parties.length}</b></p>`).join('')}</div>
            <button id="encore" type="button" class="b p" data-memes>Un autre problème, mêmes équipes</button>
            <button id="refaire" type="button" class="b" data-revenir>Refaire les équipes</button></div>
            <div class="pan" style="grid-column:1/-1"><h3 style="margin:0">Corrigé, avec les nombres de l'équipe ${nomEquipe(U.detail)}</h3><p class="mut">Touchez une autre équipe pour voir ses nombres.</p>${laCorrection((parties[U.detail] || parties[0]).S)}</div></div>`;
    }

    function dessiner() {
        if (!V) return;
        const vue = V.phase === 'jeu' ? vJeu() : V.phase === 'fini' ? vFin() : U.equipes ? vEquipes() : vSalon();
        const boutons = V.phase === 'jeu' ? `<button id="tableau" type="button" class="b" data-tableau>${U.tableau ? 'Revenir à mon écran' : 'Vue du tableau'}</button>` : '';
        const html = `${entete('Problèmes en équipe', '', `${V.phase === 'salon' ? '' : `<span class="code">${ech(V.code)}</span>`}${boutons}${U.tableau && V.phase === 'jeu' ? '' : `<button id="effacer" type="button" class="b" data-effacer>${source.demo ? 'Quitter' : 'Terminer et effacer'}</button>`}`)}
            <main class="cote"><div>${panne ? `<p class="stop">${ech(panne)}</p>` : ''}${vue}</div></main>
            ${U.efface ? '<div class="fondm"><div class="pan" role="dialog" aria-modal="true" aria-label="Terminer"><h2 style="margin:0">Terminer et tout effacer ?</h2><p>Les prénoms et les parties disparaissent du serveur. Les élèves sont déconnectés.</p><div class="duo"><button id="ef-oui" type="button" class="b p" data-effacer="oui">Tout effacer</button><button id="ef-non" type="button" class="b" data-effacer="non">Continuer</button></div></div></div>' : ''}`;
        if (html === derniere) return;
        derniere = html;
        const foyer = document.activeElement ? document.activeElement.id : '';
        racine.innerHTML = html;
        if (foyer) { const e = document.getElementById(foyer); if (e) e.focus({ preventScroll: true }); }
    }

    async function demander(quoi, avec) {
        try {
            const v = await source.lire(quoi, avec);
            panne = '';
            if (v.efface) { retour(true); return; }
            V = v;
            rejouer();
        } catch (err) {
            if (['inconnue', 'cle'].includes(err.code)) { oublier(); retour(true, err.message); return; }
            panne = err.message;
            dessiner();
            throw err;
        }
        dessiner();
    }
    const tours = boucle(() => demander('etat'), source.pas);

    const lancer = (equipes, pb) => {
        // L'ORDRE DANS L'ÉQUIPE EST CELUI DES CALCULS : on le bat, sinon l'élève
        // à l'aise, rangé premier par `former`, calculerait la 1 et la 4 partout.
        const melees = equipes.map((e) => e.map((id) => [Math.random(), id]).sort((a, b) => a[0] - b[0]).map((x) => x[1])).filter((e) => e.length);
        U.detail = 0; U.tableau = false; U.probleme = false;
        for (const k of Object.keys(envoyes)) delete envoyes[k];
        return demander('lancer', { equipes: melees, pb, mode: U.mode }).catch(() => {});
    };

    const clic = (ev) => {
        const e = ev.target.closest('button');
        if (!e || e.disabled || !V) return;
        const d = e.dataset;
        const envoi = (q, a) => demander(q, a).catch(() => {});
        if (d.niv) { envoi('niveau', { id: d.niv, niv: (niv(d.niv) + 1) % 3 }); return; }
        if (d.retirer) { envoi('retirer', { id: d.retirer }); return; }
        if (d.nb) { U.nb += Number(d.nb); source.nombre(U.nb); envoi('etat'); return; }
        if (d.lancer !== undefined) { lancer(U.equipes, U.pb); return; }
        if (d.encore) { U.pb = d.encore; lancer(V.equipes.map((x) => x.membres.map((m) => m.id)), d.encore); return; }
        if (d.pause !== undefined) { envoi('pause', { oui: d.pause === '1' }); return; }
        if (d.finir !== undefined) { U.tableau = false; envoi('finir'); return; }
        if (d.revenir !== undefined) { U.equipes = null; envoi('salon').then(() => { refaireLesEquipes(); dessiner(); }); return; }
        if (d.aide) { const [quoi, i, id, k] = d.aide.split(','); envoyes[k] = V.t; envoi(quoi, { i: Number(i), id }); return; }
        if (d.effacer !== undefined) {
            if (source.demo) { retour(true); return; }
            if (d.effacer === 'oui') { oublier(); envoi('effacer'); return; }
            U.efface = d.effacer !== 'non';
        } else if (d.mode) U.mode = d.mode;
        else if (d.choix) U.pb = d.choix;
        else if (d.faire !== undefined) refaireLesEquipes();
        else if (d.salon !== undefined) U.equipes = null;
        else if (d.memes !== undefined) U.probleme = true;
        else if (d.tableau !== undefined) U.tableau = !U.tableau;
        else if (d.det) U.detail = Number(d.det);
        else if (d.ajouter !== undefined) {
            const places = new Set(U.equipes.flat());
            presents().filter((x) => !places.has(x.id)).forEach((x) => {
                const petite = U.equipes.reduce((a, b) => (b.length < a.length ? b : a));
                // Quatre au plus : à cinq, il y a moins de cartes utiles que d'élèves.
                if (petite.length < 4) petite.push(x.id); else U.equipes.push([x.id]);
            });
        } else if (d.ech) {
            const [i, j] = d.ech.split(',').map(Number);
            if (!U.choisi) U.choisi = [i, j];
            else {
                const [a, b] = U.choisi;
                [U.equipes[a][b], U.equipes[i][j]] = [U.equipes[i][j], U.equipes[a][b]];
                U.choisi = null;
            }
        } else return;
        dessiner();
    };
    racine.addEventListener('click', clic);

    // LE QR CODE VIENT DU LOGICIEL VOISIN, s'il est là. Sans lui, le code à quatre
    // lettres suffit : c'est un confort, jamais une condition.
    if (!source.demo) {
        import('../../js/core/qrcode.js').then((m) => {
            U.qr = m.qrcodeSVG(`${location.origin}${location.pathname}#${source.code}`, { module: 4, marge: 2, titre: 'Rejoindre la partie' });
            dessiner();
        }).catch(() => {});
    }

    return { detruire() { tours.arreter(); racine.removeEventListener('click', clic); } };
}
