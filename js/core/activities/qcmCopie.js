// LA COPIE D'UN QCM DU PROFESSEUR.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, remarque 95 : un QCM « noté ou les questions et les réponses sont
// définis » ; remarques 97 et 100 pour les règles (docs/qcm.md).
//
// LA SŒUR DE LA COPIE D'AUTOMATISMES : une seule feuille, dans l'ordre libre,
// un en-tête qui reste en haut avec ses pastilles, rendue en deux touchers et
// corrigée d'un coup. Une différence, et elle décide de tout le reste : LA CLÉ
// N'EST PAS ICI. Le sujet arrive du serveur sans les bonnes réponses ; la
// copie y repart, et c'est lui qui dit ce qui est juste (Rémy : « On reste
// connecté pas de hors ligne »).
//
// CE QUE VOIT L'ÉLÈVE, d'après l'étude (partie H de docs/audit-2026-12.md) :
//   · des propositions repérées par A, B, C, D — pour en parler en classe ;
//   · une case RONDE quand une seule réponse est bonne, CARRÉE sinon, et
//     « Plusieurs réponses possibles » écrit en toutes lettres ;
//   · « Je ne sais pas », seulement quand une faute coûte des points ;
//   · la copie gardée à chaque coche : un rechargement ne perd rien.
//
// LE CHRONO PAR QUESTION (remarques 106 et 107 : « un chrono par question avec
// temps supplémentaire pour certains élèves si dys »). Quand le QCM en a un,
// la feuille change de forme — c'est le seul cas :
//   · UNE QUESTION À LA FOIS, et pas de retour en arrière : sans cela, le
//     chrono ne voudrait rien dire (on lirait tout, puis on reviendrait) ;
//   · une BARRE DISCRÈTE qui se vide, et non un compte à rebours rouge qui
//     clignote : la pression mesure le stress, pas les mathématiques ;
//   · à zéro, la question passe avec ce qui est coché — rien de coché, elle
//     compte « sans réponse » : 0, jamais de pénalité (`creditDeQuestion`) ;
//   · après la dernière, la copie part toute seule : il n'y a plus rien à
//     changer, et un « Je rends » de plus ne servirait qu'à l'oublier ;
//   · LE TEMPS VIENT DU SERVEUR, temps majoré de l'élève compris : il reçoit
//     des secondes, et rien d'autre ne le distingue de son voisin ;
//   · un rechargement ne remet pas le chrono à zéro : la question et l'instant
//     où elle a commencé sont gardés avec les coches. Une question dont le
//     temps est passé pendant qu'on rechargeait passe à la suivante.

import { afficherEnColonnes } from '../maths/fractionColonne.js';
import { journal } from '../journal.js';
import { state } from '../state.js';
import { lettreDe } from '../qcm.js';

const STYLE = `
<style>
    .qc-copie { display: flex; flex-direction: column; gap: 14px; width: min(100%, 900px); margin: 0 auto; }
    .qc-tete {
        position: sticky; top: 0; z-index: 2; display: flex; flex-wrap: wrap; gap: 8px 16px;
        align-items: center; justify-content: space-between; padding: 10px 14px; border-radius: 14px;
        background: var(--bg-panel, #fff); border: 2px solid var(--border, #e2e8f0);
    }
    .qc-titre { font-weight: 800; font-size: 1.05rem; color: var(--text-main, #0f172a); }
    .qc-compte { font-weight: 700; color: var(--text-muted, #64748b); }
    .qc-note { font-size: 1.4rem; font-weight: 800; color: var(--text-main, #0f172a); }
    .qc-pastilles { flex: 1 1 100%; display: grid; gap: 3px;
        grid-template-columns: repeat(var(--qc-n, 10), minmax(0, 1fr)); }
    .qc-pastille { font: inherit; font-size: .9rem; font-weight: 800; min-height: 34px; min-width: 0; padding: 0;
        border-radius: 9px; cursor: pointer; border: 2px solid var(--border, #cbd5e1);
        background: var(--bg-hover, #f1f5f9); color: var(--text-muted, #64748b); }
    .qc-pastille--faite { border-color: var(--primary, #4f46e5); color: var(--primary-texte, #4338ca);
        background: color-mix(in srgb, var(--primary, #4f46e5) 14%, var(--bg-panel, #fff)); }
    .qc-pastille--juste { border-color: var(--success, #16a34a); color: var(--success-texte, #15803d);
        background: color-mix(in srgb, var(--success, #16a34a) 14%, var(--bg-panel, #fff)); }
    .qc-pastille--faux { border-color: var(--danger, #dc2626); color: var(--danger-texte, #b91c1c);
        background: color-mix(in srgb, var(--danger, #dc2626) 12%, var(--bg-panel, #fff)); }
    .qc-pastille--partiel { border-color: var(--warning, #d97706); color: var(--warning-texte, #92400e);
        background: color-mix(in srgb, var(--warning, #d97706) 14%, var(--bg-panel, #fff)); }
    .qc-q { display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; border-radius: 14px;
        background: var(--bg-panel, #fff); border: 2px solid var(--border, #e2e8f0); }
    .qc-q--juste { border-color: var(--success, #16a34a); }
    .qc-q--faux { border-color: var(--danger, #dc2626); }
    .qc-q--partiel { border-color: var(--warning, #d97706); }
    .qc-num { display: flex; gap: 10px; align-items: baseline; flex-wrap: wrap; }
    .qc-num b { font-size: 1.05rem; color: var(--text-main, #0f172a); }
    .qc-plusieurs { font-size: .8rem; font-weight: 700; color: var(--primary-texte, #4338ca); }
    .qc-points { font-size: .8rem; color: var(--text-muted, #64748b); }
    .qc-enonce { font-size: 1.08rem; font-weight: 650; line-height: 1.45; color: var(--text-main, #0f172a);
        white-space: pre-line; }
    .qc-props { display: flex; flex-direction: column; gap: 6px; margin: 0; padding: 0; border: 0; }
    .qc-prop { display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 6px 12px;
        border-radius: 12px; border: 2px solid var(--border, #e2e8f0); cursor: pointer;
        background: var(--bg-app, #f8fafc); color: var(--text-main, #0f172a); }
    .qc-prop input { width: 22px; height: 22px; margin: 0; flex: 0 0 auto; accent-color: var(--primary, #4f46e5); }
    .qc-prop:has(input:checked) { border-color: var(--primary, #4f46e5);
        background: color-mix(in srgb, var(--primary, #4f46e5) 10%, var(--bg-panel, #fff)); }
    .qc-lettre { font-weight: 800; min-width: 1.4em; color: var(--text-muted, #64748b); }
    .qc-prop--nsp { border-style: dashed; color: var(--text-muted, #64748b); }
    /* APRÈS LE RENDU, LE VERDICT L'EMPORTE SUR « COCHÉE » : deux classes,
       et écrites après la règle :has(), sans quoi la proposition cochée
       gardait son bord violet au lieu du vert ou du rouge (vu au téléphone). */
    .qc-prop.qc-prop--bonne { border-color: var(--success, #16a34a); }
    .qc-prop--bonne .qc-lettre { color: var(--success-texte, #15803d); }
    .qc-prop.qc-prop--fausse { border-color: var(--danger, #dc2626);
        background: color-mix(in srgb, var(--danger, #dc2626) 8%, var(--bg-panel, #fff)); }
    .qc-marque { margin-left: auto; font-weight: 800; }
    .qc-pourquoi { margin: 0; font-size: .92rem; color: var(--danger-texte, #b91c1c); }
    .qc-neutre { margin: 0; font-size: .92rem; font-weight: 700; color: var(--text-muted, #64748b); }
    .qc-q--neutre { border-style: dashed; }
    .qc-pastille--neutre { border-style: dashed; color: var(--text-muted, #64748b); }
    .qc-explication { margin: 0; font-size: .92rem; color: var(--text-muted, #64748b); line-height: 1.45; }
    .qc-pied { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; padding-bottom: 8px; }
    .qc-rendre { font: inherit; font-weight: 800; min-height: 44px; padding: 0 24px; border: 0;
        border-radius: 12px; cursor: pointer; background: var(--primary, #4f46e5); color: #fff; }
    .qc-rendre--sur { background: var(--danger, #b91c1c); }
    .qc-vide { padding: 30px 18px; text-align: center; color: var(--text-muted, #64748b); line-height: 1.6; }
    .qc-rendre:focus-visible, .qc-pastille:focus-visible { outline: 3px solid var(--primary, #4f46e5); outline-offset: 2px; }
    .qc-temps { flex: 1 1 100%; height: 6px; border-radius: 999px; overflow: hidden;
        background: var(--border, #e2e8f0); }
    .qc-temps > span { display: block; height: 100%; width: 100%; border-radius: inherit;
        background: var(--primary, #4f46e5); transition: width .25s linear; }
    .qc-pastille:disabled { cursor: default; }
    .qc-pastille[aria-current="step"] { border-color: var(--primary, #4f46e5); color: var(--primary-texte, #4338ca);
        box-shadow: inset 0 0 0 1px var(--primary, #4f46e5); }
    .qc-suivante { font: inherit; font-weight: 800; min-height: 44px; padding: 0 24px; border-radius: 12px;
        cursor: pointer; border: 2px solid var(--primary, #4f46e5); background: var(--bg-panel, #fff);
        color: var(--primary-texte, #4338ca); }
    .qc-suivante:focus-visible { outline: 3px solid var(--primary, #4f46e5); outline-offset: 2px; }
    @media (prefers-reduced-motion: reduce) { .qc-temps > span { transition: none; } }
    /* « hidden » NE CACHE RIEN QUE « display: flex » MONTRE : la règle de
       .qc-q l'emporte sur celle du navigateur. Dite ici, en toutes lettres. */
    .qc-q[hidden], .qc-rendre[hidden], .qc-temps[hidden] { display: none; }
</style>`;

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
/** Le texte d'un professeur, échappé, fractions en colonnes (« aucune fraction à plat »). */
const texte = (s) => afficherEnColonnes(String(s ?? ''));

/**
 * PARLER AU SERVEUR : l'élève par son jeton de classe, le professeur qui
 * essaie sa séance par le sien. Une réponse refusée revient en phrase.
 */
async function auQcm(corps) {
    try {
        if (state.isTeacherMode) {
            const { auServeur } = await import('../espaceProf.js');
            const r = await auServeur('/qcm', corps);
            if (r && r.erreur) throw new Error(r.erreur);
            return r;
        }
        const { apiEleve } = await import('../sync.js');
        return await apiEleve('/qcm', corps);
    } catch (e) {
        // « HTTP 403 {"error":…,"message":"…"} » → le message, sinon une phrase.
        const m = /"message"\s*:\s*"([^"]+)"/.exec(String(e && e.message));
        throw new Error(m ? m[1] : (/classe rattachée/.test(String(e && e.message))
            ? 'Ce QCM se fait connecté à ta classe : entre avec ton billet.'
            : 'Le serveur ne répond pas. Ta copie n\'est pas perdue : réessaie dans un instant.'));
    }
}

const PREFIXE_BROUILLON = 'atoutmath-copie-qcm:';
const lireBrouillon = (cle) => { try { return JSON.parse(localStorage.getItem(cle) || 'null'); } catch (e) { return null; } };
const ecrireBrouillon = (cle, b) => { try { localStorage.setItem(cle, JSON.stringify(b)); } catch (e) { /* sans filet */ } };
const effacerBrouillon = (cle) => { try { localStorage.removeItem(cle); } catch (e) { /* rien */ } };

export function mount(container, session) {
    let destroyed = false;
    let rendue = false;
    let surLePointDeRendre = null;
    let sujet = null;
    const id = session.params && session.params.qcm;
    const cle = PREFIXE_BROUILLON + [journal.profileId || 'anonyme', id || '', session.stepId || ''].join('|');
    // rang d'origine → identifiants cochés (ou ['nsp']).
    const brouillon = lireBrouillon(cle) || {};
    const coches = new Map(Object.entries(brouillon.coches || {})
        .map(([r, v]) => [Number(r), Array.isArray(v) ? v : []]));
    // LE CHRONO : la question en cours et l'instant où elle a commencé.
    let temps = 0;            // secondes par question, temps majoré compris ; 0 : pas de chrono
    let enCours = 0;
    let debut = 0;
    let horloge = null;
    const garde = brouillon.chrono && Number.isInteger(brouillon.chrono.i) ? brouillon.chrono : null;
    const enChrono = () => temps > 0 && !rendue;

    const dire = (html) => { container.innerHTML = `${STYLE}<div class="qc-vide">${html}</div>`; };

    if (!id) {
        dire('Ce QCM n\'est relié à aucune question. Ton professeur doit le choisir dans sa séance.');
        return coquille();
    }
    dire('On va chercher le sujet…');
    auQcm({ action: 'sujet', id }).then((r) => {
        if (destroyed) return;
        sujet = r.sujet;
        temps = Math.max(0, Number(sujet.chrono) || 0);
        if (r.corrige) {
            // DÉJÀ RENDUE (une autre fois, un autre appareil) : la correction
            // de la PREMIÈRE copie, et pas une feuille blanche à refaire.
            rendue = true;
            dessiner();
            corriger(r.corrige);
        } else {
            dessiner();
        }
    }).catch((e) => { if (!destroyed) dire(esc(e.message)); });

    function dessiner() {
        const qs = sujet.questions;
        const chrono = enChrono();
        container.innerHTML = `${STYLE}
        <div class="qc-copie${chrono ? ' qc-copie--chrono' : ''}">
            <div class="qc-tete">
                <span class="qc-titre">${esc(sujet.titre)}</span>
                <span class="qc-compte" data-compte></span>
                <nav class="qc-pastilles" aria-label="${chrono ? 'Les questions' : 'Aller à une question'}" style="--qc-n: ${Math.min(qs.length, 12)}">
                    ${qs.map((_, i) => `<button type="button" class="qc-pastille" data-aller="${i}" ${chrono ? 'disabled' : ''}>${i + 1}</button>`).join('')}
                </nav>
                ${chrono ? `<div class="qc-temps" data-temps role="progressbar" aria-label="Temps pour cette question"
                    aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><span></span></div>` : ''}
            </div>
            ${qs.map((q, i) => `
            <section class="qc-q" data-q="${i}" aria-label="Question ${i + 1}" ${chrono ? 'hidden' : ''}>
                <div class="qc-num"><b>${i + 1}.</b>
                    ${q.plusieurs ? '<span class="qc-plusieurs">Plusieurs réponses possibles</span>' : ''}
                    ${Number(q.points) !== 1 ? `<span class="qc-points">${esc(String(q.points).replace('.', ','))} points</span>` : ''}
                </div>
                <div class="qc-enonce">${texte(q.texte)}</div>
                <fieldset class="qc-props" aria-label="Propositions de la question ${i + 1}">
                    ${q.propositions.map((p, k) => `
                    <label class="qc-prop" data-prop="${p.id}">
                        <input type="${q.plusieurs ? 'checkbox' : 'radio'}" name="qc-${i}" value="${p.id}"
                            ${(coches.get(q.rang) || []).includes(p.id) ? 'checked' : ''}>
                        <span class="qc-lettre">${lettreDe(k)}</span><span>${texte(p.texte)}</span>
                    </label>`).join('')}
                    ${sujet.jeNeSaisPas ? `
                    <label class="qc-prop qc-prop--nsp" data-prop="nsp">
                        <input type="${q.plusieurs ? 'checkbox' : 'radio'}" name="qc-${i}" value="nsp"
                            ${(coches.get(q.rang) || []).includes('nsp') ? 'checked' : ''}>
                        <span class="qc-lettre">?</span><span>Je ne sais pas — ne coûte rien</span>
                    </label>` : ''}
                </fieldset>
                <div class="qc-corrige" data-corrige="${i}" hidden></div>
            </section>`).join('')}
            <div class="qc-pied">${chrono
                ? '<button type="button" class="qc-suivante" data-suivante>Question suivante →</button>'
                : ''}<button type="button" class="qc-rendre" data-rendre ${chrono ? 'hidden' : ''}>Je rends ma copie</button></div>
        </div>`;
        brancher();
        compter();
        if (chrono) demarrerLeChrono();
    }

    // ── LE CHRONO ────────────────────────────────────────────────────────
    function demarrerLeChrono() {
        const n = sujet.questions.length;
        enCours = garde ? Math.min(Math.max(0, garde.i), n) : 0;
        debut = garde && Number(garde.debut) > 0 ? Number(garde.debut) : Date.now();
        // RECHARGÉE APRÈS LA FIN DE SON TEMPS : la question est passée.
        if (Date.now() - debut >= temps * 1000) { enCours++; debut = Date.now(); }
        if (enCours >= n) { finirLeChrono(); return; }
        montrer(enCours);
        horloge = setInterval(tic, 250);
    }

    function montrer(i) {
        const qs = sujet.questions;
        container.querySelectorAll('.qc-q').forEach((s) => { s.hidden = Number(s.dataset.q) !== i; });
        // LES QUESTIONS PASSÉES SE FERMENT : pas de retour en arrière.
        for (let k = 0; k < i; k++) container.querySelectorAll(`[data-q="${k}"] input`).forEach(x => { x.disabled = true; });
        const p = container.querySelector(`[data-aller="${i}"]`);
        container.querySelectorAll('.qc-pastille').forEach(b => b.removeAttribute('aria-current'));
        if (p) p.setAttribute('aria-current', 'step');
        const suivante = container.querySelector('[data-suivante]');
        if (suivante) suivante.textContent = i === qs.length - 1 ? 'Terminer et rendre ma copie' : 'Question suivante →';
        const compte = container.querySelector('[data-compte]');
        if (compte) compte.textContent = `Question ${i + 1} sur ${qs.length}`;
        ecrireBrouillon(cle, { coches: Object.fromEntries(coches), chrono: { i, debut } });
        tic();
        const carte = container.querySelector(`[data-q="${i}"]`);
        if (carte && carte.scrollIntoView) carte.scrollIntoView({ block: 'nearest' });
    }

    function tic() {
        if (!enChrono()) return;
        const reste = Math.max(0, temps * 1000 - (Date.now() - debut));
        const barre = container.querySelector('[data-temps]');
        if (barre) {
            const pc = Math.round((reste / (temps * 1000)) * 100);
            barre.firstElementChild.style.width = `${pc}%`;
            barre.setAttribute('aria-valuenow', String(pc));
        }
        if (reste <= 0) passer();
    }

    /** La question en cours s'en va — avec ce qui est coché — et la suivante arrive. */
    function passer() {
        if (!enChrono()) return;
        compter();
        enCours++;
        debut = Date.now();
        if (enCours >= sujet.questions.length) { finirLeChrono(); return; }
        montrer(enCours);
    }

    function arreterLeChrono() {
        if (horloge) clearInterval(horloge);
        horloge = null;
    }

    /** Après la dernière : la copie part toute seule (voir l'en-tête). */
    function finirLeChrono() {
        arreterLeChrono();
        container.querySelectorAll('.qc-props input').forEach(x => { x.disabled = true; });
        const barre = container.querySelector('[data-temps]');
        if (barre) barre.hidden = true;
        const suivante = container.querySelector('[data-suivante]');
        if (suivante) suivante.remove();
        const b = container.querySelector('[data-rendre]');
        if (b) b.hidden = false;
        compter();
        ecrireBrouillon(cle, { coches: Object.fromEntries(coches), chrono: { i: sujet.questions.length, debut } });
        rendre();
    }

    function lire(i) {
        const q = sujet.questions[i];
        return [...container.querySelectorAll(`[data-q="${i}"] input:checked`)]
            .map(x => (x.value === 'nsp' ? 'nsp' : Number(x.value)))
            .filter(v => v === 'nsp' || q.propositions.some(p => p.id === v));
    }

    function compter() {
        if (rendue) return;
        const qs = sujet.questions;
        let faites = 0;
        qs.forEach((q, i) => {
            const v = lire(i);
            coches.set(q.rang, v);
            if (v.length) faites++;
            const p = container.querySelector(`[data-aller="${i}"]`);
            if (p) {
                p.classList.toggle('qc-pastille--faite', v.length > 0);
                p.setAttribute('aria-label', `Aller à la question ${i + 1}${v.length ? ', répondue' : ', sans réponse'}`);
            }
        });
        const el = container.querySelector('[data-compte]');
        if (el && !enChrono()) el.textContent = `${faites} / ${qs.length} réponses`;
        ecrireBrouillon(cle, { coches: Object.fromEntries(coches), ...(enChrono() ? { chrono: { i: enCours, debut } } : {}) });
    }

    function brancher() {
        container.querySelectorAll('.qc-props input').forEach(x => x.addEventListener('change', () => {
            // « JE NE SAIS PAS » EXCLUT LE RESTE, et le reste l'exclut : on ne
            // peut pas à la fois répondre et dire qu'on ne sait pas.
            if (x.type === 'checkbox' && x.checked) {
                const voisins = [...x.closest('.qc-props').querySelectorAll('input')];
                voisins.forEach(v => { if (v !== x && (x.value === 'nsp' || v.value === 'nsp')) v.checked = false; });
            }
            desarmer();
            compter();
        }));
        container.querySelectorAll('[data-aller]').forEach(p => p.addEventListener('click', () => {
            if (enChrono()) return;
            const carte = container.querySelector(`[data-q="${p.dataset.aller}"]`);
            if (carte) carte.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }));
        container.querySelector('[data-rendre]').addEventListener('click', demanderARendre);
        const suivante = container.querySelector('[data-suivante]');
        if (suivante) suivante.addEventListener('click', passer);
    }

    // RENDRE EN DEUX TOUCHERS, SANS FENÊTRE — comme la copie d'automatismes.
    function demanderARendre() {
        if (rendue) return;
        const b = container.querySelector('[data-rendre]');
        if (surLePointDeRendre) { rendre(); return; }
        const vides = sujet.questions.filter((_, i) => !lire(i).length).length;
        b.classList.add('qc-rendre--sur');
        b.textContent = vides ? `${vides} sans réponse — toucher encore pour rendre` : 'Toucher encore pour rendre';
        surLePointDeRendre = setTimeout(desarmer, 4000);
    }
    function desarmer() {
        if (!surLePointDeRendre) return;
        clearTimeout(surLePointDeRendre);
        surLePointDeRendre = null;
        const b = container.querySelector('[data-rendre]');
        if (b) { b.classList.remove('qc-rendre--sur'); b.textContent = 'Je rends ma copie'; }
    }

    async function rendre() {
        desarmer();
        const b = container.querySelector('[data-rendre]');
        b.disabled = true;
        b.textContent = 'Correction…';
        const reponses = {};
        sujet.questions.forEach((q, i) => { reponses[q.rang] = lire(i); });
        let r;
        try {
            r = await auQcm({ action: 'rendre', id, reponses });
        } catch (e) {
            // LE SERVEUR NE RÉPOND PAS : la copie reste, cochée, et l'on peut
            // réessayer. Rien n'est noté tant qu'il n'a pas corrigé.
            b.disabled = false;
            b.textContent = 'Je rends ma copie';
            const p = document.createElement('p');
            p.className = 'qc-pourquoi';
            p.textContent = e.message;
            b.after(p);
            setTimeout(() => p.remove(), 6000);
            return;
        }
        if (destroyed) return;
        rendue = true;
        effacerBrouillon(cle);
        corriger(r.corrige);
    }

    /** Montrer la correction du serveur, et l'inscrire à la session. */
    function corriger(corrige) {
        // APRÈS UN QCM CHRONOMÉTRÉ, LA CORRECTION SE LIT EN ENTIER : toutes
        // les questions reviennent, et les pastilles mènent de nouveau à elles.
        arreterLeChrono();
        container.querySelectorAll('.qc-q[hidden]').forEach((x) => { x.hidden = false; });
        container.querySelectorAll('.qc-pastille').forEach((b) => { b.disabled = false; b.removeAttribute('aria-current'); });
        const barre = container.querySelector('[data-temps]');
        if (barre) barre.remove();
        const parRang = new Map((corrige.questions || []).map(c => [Number(c.rang), c]));
        container.querySelectorAll('.qc-props input').forEach(x => { x.disabled = true; });
        const verdicts = sujet.questions.map((q, i) => {
            const c = parRang.get(q.rang) || { credit: 0, juste: false, choix: [] };
            const choix = (c.choix || []).map(v => (v === 'nsp' ? 'nsp' : Number(v)));
            // LA COPIE MONTRÉE EST CELLE QUE LE SERVEUR A CORRIGÉE : si elle
            // avait été rendue ailleurs, ce sont SES coches qu'on voit.
            container.querySelectorAll(`[data-q="${i}"] input`).forEach(x => {
                x.checked = choix.includes(x.value === 'nsp' ? 'nsp' : Number(x.value));
            });
            // UNE QUESTION NEUTRALISÉE PAR LE PROFESSEUR se montre comme
            // telle : ni verte ni rouge, et l'on dit pourquoi elle ne compte pas.
            const etat = c.neutralisee ? 'neutre' : c.credit >= 1 ? 'juste' : c.credit > 0 ? 'partiel' : 'faux';
            container.querySelector(`[data-q="${i}"]`).classList.add(`qc-q--${etat}`);
            const pastille = container.querySelector(`[data-aller="${i}"]`);
            if (pastille) {
                pastille.classList.remove('qc-pastille--faite');
                pastille.classList.add(`qc-pastille--${etat}`);
                pastille.setAttribute('aria-label', `Question ${i + 1}, ${etat === 'neutre' ? 'neutralisée'
                    : etat === 'juste' ? 'juste' : etat === 'partiel' ? 'en partie juste' : 'fausse'}`);
            }
            const bonnes = Array.isArray(c.bonnes) ? c.bonnes.map(Number) : null;
            q.propositions.forEach((p) => {
                const l = container.querySelector(`[data-q="${i}"] [data-prop="${p.id}"]`);
                if (!l) return;
                const cochee = choix.includes(p.id);
                if (bonnes && bonnes.includes(p.id)) {
                    l.classList.add('qc-prop--bonne');
                    l.insertAdjacentHTML('beforeend', '<span class="qc-marque" aria-label="bonne réponse">✓</span>');
                // PAS DE CROIX SUR UNE QUESTION NEUTRALISÉE : elle ne compte
                // plus, et « faux » contredirait la phrase qui le dit dessous.
                } else if (cochee && etat !== 'juste' && etat !== 'neutre') {
                    l.classList.add('qc-prop--fausse');
                    l.insertAdjacentHTML('beforeend', '<span class="qc-marque" aria-label="fausse">✗</span>');
                }
            });
            const zone = container.querySelector(`[data-corrige="${i}"]`);
            const pourquoi = c.pourquoi ? Object.values(c.pourquoi) : [];
            zone.innerHTML = (c.neutralisee ? '<p class="qc-neutre">Question neutralisée par ton professeur : '
                + 'elle ne compte pas dans la note.</p>' : '')
                + pourquoi.map(t => `<p class="qc-pourquoi">${texte(t)}</p>`).join('')
                + (c.explication ? `<p class="qc-explication">${texte(c.explication)}</p>` : '');
            zone.hidden = !zone.innerHTML;
            return { q, c, choix, bonnes };
        });
        const tete = container.querySelector('[data-compte]');
        if (tete) {
            tete.className = 'qc-note';
            tete.textContent = `${String(corrige.points).replace('.', ',')} / ${String(corrige.total).replace('.', ',')}`;
        }
        // CHAQUE QUESTION ENTRE À LA SESSION AVEC LE VERDICT DU SERVEUR. La
        // dernière attend « Voir mon bilan » : c'est elle qui clôt l'étape, et
        // la correction doit rester sous les yeux tant qu'on la lit.
        const inscrire = (v) => {
            const item = session.next();
            if (!item) return;
            item.prompt.text = v.q.texte;
            const lettres = (ids) => ids.map(x => (x === 'nsp' ? 'Je ne sais pas'
                : `${lettreDe(v.q.propositions.findIndex(p => p.id === x))}. ${(v.q.propositions.find(p => p.id === x) || {}).texte || ''}`)).join(' ; ');
            session.submit(v.choix.join(','), {
                copie: true,
                verdict: { correct: v.c.credit >= 1 },
                credit: Number(v.c.credit) || 0,
                qcm: { id, rang: v.q.rang, choix: v.choix, ...(v.c.neutralisee ? { neutralisee: true } : {}) },
                dire: { given: v.choix.length ? lettres(v.choix) : '(sans réponse)',
                    expected: v.bonnes ? lettres(v.bonnes) : '' },
                element: container.querySelector(`[data-q="${sujet.questions.indexOf(v.q)}"]`)
            });
        };
        verdicts.slice(0, -1).forEach(inscrire);
        const pied = container.querySelector('.qc-pied');
        pied.innerHTML = '<button type="button" class="qc-rendre" data-terminer>Voir mon bilan</button>';
        const fin = pied.querySelector('[data-terminer]');
        fin.addEventListener('click', () => { fin.disabled = true; inscrire(verdicts[verdicts.length - 1]); }, { once: true });
        container.querySelector('.qc-copie').scrollIntoView({ block: 'start' });
    }

    function coquille() {
        return {
            showNext() {}, showPrevious() {}, montrerSolution() {},
            destroy() {
                destroyed = true;
                arreterLeChrono();
                desarmer();
                container.innerHTML = '';
                session.finish();
            }
        };
    }
    return coquille();
}
