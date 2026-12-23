// L'ÉCRAN D'UN ÉLÈVE PENDANT LA PARTIE.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Le même écran sert en classe (les gestes partent au serveur) et dans « Essayer
// seul » (ils restent ici, et deux équipiers sont tenus par l'ordinateur). Il ne
// sait pas lequel des deux il joue : on lui donne `agir(quoi, avecQuoi)`.
//
// CE QUI RESTE SUR LA TABLETTE : le calcul en train de s'écrire. L'équipe ne le
// voit qu'une fois proposé — on a le droit de tâtonner sans témoin.

import { valeur, fr, avecUnite, aere } from './calcul.js?e=1';
import {
    FORMES, RAISONS, ESSAIS, REFUS_AVANT_MAJORITE, SECONDES_AVANT_LA_MAIN,
    calculateur, accordsVoulus, nomDe, carteDe, surLaTable, pointsDe, presents
} from './partie.js?e=1';
import { dessin } from './dessins.js?e=1';

/** Un prénom vient d'une autre tablette : il ne devient jamais du HTML. */
export const ech = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const forme = (i, taille = 24) => {
    const f = FORMES[i % FORMES.length];
    return `<svg width="${taille}" height="${taille}" viewBox="0 0 24 24" aria-hidden="true"><polygon points="${f[2]}" fill="${f[1]}"/></svg>`;
};
export const nomEquipe = (i) => FORMES[i % FORMES.length][0];

const rang = (S, id) => `j${S.membres.findIndex((m) => m.id === id) % 4}`;
export const prenom = (S, id) => `<span class="nom ${rang(S, id)}">${ech(nomDe(S, id))}</span>`;

const TOUCHES = ['7', '8', '9', '÷', '(', '4', '5', '6', '×', ')', '1', '2', '3', '−', '⌫', '0', ',', 'C', '+'];

export function leFil(S, combien) {
    if (!S.fil.length) return '<p>La partie commence.</p>';
    return S.fil.slice(0, combien).map((m) => `<p class="${m.c}">${m.w ? `${prenom(S, m.w)} ` : ''}${ech(m.h)}</p>`).join('');
}

export function laTable(S) {
    if (!S.table.length && !S.res.length) return '<p class="rien">Encore rien. Posez les cartes qui servent.</p>';
    const resultats = S.res.map((x) => `<div class="ca r">${ech(x.nom)}<b>${avecUnite(x.v, x.u)}</b></div>`);
    const cartes = S.finie ? [] : S.table.map((x) => {
        const c = carteDe(S, x.c);
        return `<div class="ca ${rang(S, x.w)}">${ech(c.t)}<b>${ech(c.n)}</b><small>${ech(nomDe(S, x.w))}</small></div>`;
    });
    return `<div class="cartes table">${resultats.concat(cartes).join('')}</div>`;
}

export function laCorrection(S) {
    return `<ol class="corrige">${S.questions.map((q, i) => {
        const r = S.res[i];
        const dit = !r ? '' : r.essai === 1 ? '<span class="bon">juste du premier coup</span>'
            : r.essai ? '<span class="bon">juste au deuxième essai</span>' : '<span class="faux">à revoir</span>';
        const arrondi = q.arrondi ? `, on arrondit ${q.arrondi}` : '';
        return `<li><p>${ech(q.t)}</p><p><b>${aere(q.calc)}${q.arrondi ? '' : ` = ${avecUnite(q.v, q.u)}`}</b>${arrondi ? `${arrondi} : <b>${avecUnite(q.v, q.u)}</b>` : ''}</p>${dit}</li>`;
    }).join('')}</ol>`;
}

/**
 * Monte l'écran dans `racine`.
 * @param {{ moi:string, equipe?:number, agir:(quoi:string, avec:any)=>void, maintenant:()=>number }} o
 */
export function monterLeJeu(racine, o) {
    const L = { calc: '', rep: null, champ: 'calc', refus: 0, q: -1 };
    let S = null;
    let etat = {};

    const reponse = () => {
        if (L.rep !== null) return L.rep;
        const v = valeur(L.calc);
        return Number.isNaN(v) || v < 0 ? '' : fr(v);
    };
    const pret = () => !Number.isNaN(valeur(L.calc)) && /^\d{1,8}(,\d{1,3})?$/.test(reponse());
    const peutPrendreLaMain = () => {
        const c = calculateur(S);
        return !S.finie && !S.prop && c !== o.moi
            && o.maintenant() - Math.max(S.tQuestion, S.geste[c] || 0) >= SECONDES_AVANT_LA_MAIN;
    };

    function panneau() {
        const q = S.questions[S.q];
        const calc = calculateur(S);
        const b = (id, f, a, t, k = 'b', x = '') => `<button id="${id}" type="button" class="${k}" data-f="${f}" data-a="${ech(JSON.stringify(a))}" ${x}>${t}</button>`;
        if (S.prop && S.prop.w !== o.moi) {
            const dit = S.ok.includes(o.moi)
                ? '<p>Tu es d\'accord. On attend les autres.</p>'
                : L.refus === S.prop.no
                    ? `<p>Pourquoi ?</p><div class="duo">${RAISONS.map((r, i) => b(`r${i}`, 'non', [S.prop.no, i], r)).join('')}</div>`
                    : `<div class="duo">${b('oui', 'oui', S.prop.no, 'D\'accord')}${b('non', '_refus', S.prop.no, 'Pas d\'accord')}</div>`;
            return `<div class="act v"><p>${prenom(S, S.prop.w)} propose</p><p class="gros">${aere(S.prop.calc)}<br>Réponse : ${ech(S.prop.rep)} ${q.u}</p>${dit}
                ${S.refus >= REFUS_AVANT_MAJORITE ? '<p>Trop de refus sur cette question : un seul accord suffit maintenant.</p>' : ''}</div>`;
        }
        if (S.prop) {
            const reste = accordsVoulus(S) - S.ok.length;
            return `<div class="act"><p>Tu as proposé</p><p class="gros">${aere(S.prop.calc)}<br>Réponse : ${ech(S.prop.rep)} ${q.u}</p><p>Encore ${reste} accord${reste > 1 ? 's' : ''} avant l'envoi.</p></div>`;
        }
        if (calc === o.moi) {
            const r = reponse();
            return `<div class="act moi"><p><b>C'est toi qui calcules.</b>${S.essais ? ' Dernier essai.' : ''}</p>
                ${b('champ-calc', '_champ', 'calc', `<small>Ton calcul</small>${aere(L.calc) || '&nbsp;'}`, 'champ', `aria-pressed="${L.champ === 'calc'}"`)}
                ${b('champ-rep', '_champ', 'rep', `<small>Ta réponse, à changer si besoin</small>${ech(r) || '…'} ${q.u}`, 'champ', `aria-pressed="${L.champ === 'rep'}"`)}
                <div class="pave">${TOUCHES.map((t, i) => b(`k${i}`, '_touche', t, t, /[\d,]/.test(t) ? 'b' : 'b o', t === '⌫' ? 'aria-label="Effacer"' : t === 'C' ? 'aria-label="Tout effacer"' : '')).join('')}</div>
                ${b('proposer', '_proposer', 0, 'Proposer à l\'équipe', 'b p', pret() ? '' : 'disabled')}</div>`;
        }
        return `<div class="act"><p>${prenom(S, calc)} calcule cette fois. Pose les cartes utiles.</p>
            ${peutPrendreLaMain() ? `<p>Rien ne bouge depuis un moment.</p>${b('main', 'main', null, 'Je calcule à sa place')}` : ''}</div>`;
    }

    function dessiner() {
        const foyer = document.activeElement && racine.contains(document.activeElement) ? document.activeElement.id : '';
        const tete = `<div class="tete">${o.equipe === undefined ? '' : forme(o.equipe)}<span>${o.equipe === undefined ? '' : nomEquipe(o.equipe)}</span>
            <span class="pts" role="img" aria-label="Question ${Math.min(S.q + 1, 4)} sur 4">${S.questions.map((_, i) => `<i class="${i < S.q ? 'f' : i === S.q ? 'c' : ''}"></i>`).join('')}</span>
            <span class="score">${pointsDe(S)} points</span><b class="nom ${rang(S, o.moi)}">${ech(nomDe(S, o.moi))}</b></div>`;
        if (etat.pause) {
            racine.innerHTML = `<section class="el">${tete}<div class="corps seul"><p class="act v gros">Pause. On écoute le professeur.</p></div></section>`;
            return;
        }
        const mes = (S.mains[o.moi] || []).filter((id) => !surLaTable(S, id)).map((id) => carteDe(S, id));
        const cherche = S.cherche && S.cherche.w !== o.moi && !S.finie
            ? `<p class="cherche">${prenom(S, S.cherche.w)} <b>cherche ${S.cherche.k}.</b></p>` : '';
        const signe = S.signe && S.signe.w === o.moi && o.maintenant() - S.signe.t < 40 && !S.finie
            ? '<p class="act v" role="status">Ton professeur te fait signe : ton équipe a besoin de toi.</p>' : '';
        const encore = S.essais && !S.finie ? '<p class="faux">Une réponse fausse déjà : il reste un essai.</p>' : '';
        const fin = S.finie ? `<div class="act v"><p class="gros">${ech(S.probleme.fin(S.d))}</p><p>${pointsDe(S)} points.${S.inutiles ? ` ${S.inutiles} carte${S.inutiles > 1 ? 's' : ''} posée${S.inutiles > 1 ? 's' : ''} pour rien.` : ' Aucune carte posée pour rien.'}</p></div>
            <div><p class="t">Ce qu'il fallait faire</p>${laCorrection(S)}</div>` : '';
        racine.innerHTML = `<section class="el">${tete}<div class="corps"><div class="g">
            ${S.q === 0 && !S.finie ? `<p class="intro">${ech(S.probleme.intro)}</p>` : ''}${dessin(S)}
            ${S.finie ? '' : `<p class="q">${ech(S.questions[S.q].t)}</p>${encore}`}
            <div class="bloc-table"><p class="t">${S.finie ? 'Vos quatre réponses' : 'Sur la table'}</p>${laTable(S)}</div>
            <div class="fil"><p class="t">Ce qui s'est passé</p>${leFil(S, 5)}</div></div>
            <div class="d">${signe}${S.finie ? fin : `${panneau()}
            <div>${cherche}<p class="t">Tes cartes, que toi seul vois</p>${mes.length ? `<div class="cartes">${mes.map((c) => `<button id="c-${c.id}" type="button" class="ca ${rang(S, o.moi)}" data-f="poser" data-a="${ech(JSON.stringify(c.id))}">${ech(c.t)}<b>${ech(c.n)}</b><small>Poser</small></button>`).join('')}</div>` : '<p class="rien">Tu as posé toutes tes cartes.</p>'}</div>
            <div><p class="t">Demander à l'équipe : « Qui a… »</p><div class="dem">${S.natures.map((k, i) => `<button id="d${i}" type="button" class="b" data-f="demander" data-a="${i}">${k} ?</button>`).join('')}</div></div>`}</div></div></section>`;
        if (foyer) { const e = document.getElementById(foyer); if (e) e.focus({ preventScroll: true }); }
    }

    function touche(t) {
        if (L.champ === 'rep') {
            const r = L.rep ?? '';
            if (t === '⌫') L.rep = r.slice(0, -1);
            else if (t === 'C') L.rep = '';
            else if (/[\d,]/.test(t) && r.length < 9) L.rep = r + t;
        } else {
            if (t === '⌫') L.calc = L.calc.slice(0, -1);
            else if (t === 'C') L.calc = '';
            else if (L.calc.length < 40) L.calc += t;
            L.rep = null;                          // un autre calcul : la réponse se refait
        }
    }
    const proposer = () => { if (pret()) { o.agir('proposer', [L.calc, reponse()]); } };

    const clic = (ev) => {
        const e = ev.target.closest('[data-f]');
        if (!e || e.disabled || !S) return;
        const a = JSON.parse(e.dataset.a);
        const f = e.dataset.f;
        if (f === '_touche') touche(a);
        else if (f === '_champ') { L.champ = a; if (a === 'rep' && L.rep === null) L.rep = ''; }
        else if (f === '_refus') L.refus = a;
        else if (f === '_proposer') { proposer(); return; }
        else { o.agir(f, a); return; }
        dessiner();
    };
    // AU CLAVIER D'UN ORDINATEUR, on tape comme on tape : * et / deviennent × et ÷.
    const CLAVIER = { '*': '×', x: '×', '/': '÷', ':': '÷', '-': '−', '+': '+', '(': '(', ')': ')', '.': ',', ',': ',', Backspace: '⌫' };
    const clavier = (ev) => {
        if (!S || S.finie || S.prop || etat.pause || calculateur(S) !== o.moi || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        if (ev.key === 'Enter' && !(document.activeElement && document.activeElement.tagName === 'BUTTON')) { ev.preventDefault(); proposer(); return; }
        const t = /^\d$/.test(ev.key) ? ev.key : CLAVIER[ev.key];
        if (!t) return;
        ev.preventDefault();
        touche(t);
        dessiner();
    };
    racine.addEventListener('click', clic);
    document.addEventListener('keydown', clavier);

    // « Rien ne bouge depuis un moment » n'est déclenché par aucun geste : c'est
    // justement qu'il n'y en a pas. On regarde donc l'heure, sans redessiner pour rien.
    let montrait = false;
    const veille = setInterval(() => {
        if (!S || etat.pause) return;
        const m = peutPrendreLaMain();
        if (m !== montrait) { montrait = m; dessiner(); }
    }, 3000);

    return {
        afficher(nouvel, e = {}) {
            // QUESTION SUIVANTE : le brouillon de la précédente s'efface.
            if (nouvel.q !== L.q) { L.q = nouvel.q; L.calc = ''; L.rep = null; L.champ = 'calc'; }
            S = nouvel;
            etat = e;
            dessiner();
        },
        etat: () => ({ S, L, presents: presents(S).length }),
        detruire() {
            clearInterval(veille);
            racine.removeEventListener('click', clic);
            document.removeEventListener('keydown', clavier);
            racine.innerHTML = '';
        }
    };
}
export { ESSAIS };
