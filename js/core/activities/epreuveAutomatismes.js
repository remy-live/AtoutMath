// LA COPIE D'AUTOMATISMES — dix questions sur une seule feuille.
//
// RÉMY, 28 novembre : « des épreuves à automatismes comme c'est demandé.
// 10 questions de 10 thèmes différents », et, sur la proposition : réponses
// « tapé », note « sur 10 ».
//
// UNE FEUILLE, ET NON DIX ÉCRANS. Au brevet, l'élève a les dix questions sous
// les yeux : il commence par ce qu'il sait, saute ce qui le bloque, et y
// revient. Dix écrans à la suite lui retireraient exactement ce geste-là — le
// premier qu'on enseigne avant une épreuve.
//
// RIEN NE SE CORRIGE EN COURS DE ROUTE. On tape, on corrige soi-même, on rend.
// La correction de la copie entière arrive d'un coup, avec la note.
//
// LE CHRONO EST CELUI DE LA FEUILLE : vingt minutes, et la copie se rend
// toute seule quand il arrive à zéro — ce qui est écrit compte.
//
// COMMENT LES DIX QUESTIONS PASSENT PAR LA SESSION. La session ne tient
// qu'une question à la fois ; la feuille les veut toutes. Le générateur de
// l'épreuve est donc DÉTERMINISTE — la question du rang i se tire de la
// graine du sujet et de i (voir `core/automatismes.js`). La feuille les tire
// d'avance pour les montrer, puis, au moment de rendre, demande à la session
// les mêmes, dans l'ordre, et lui donne chaque réponse : la note, le relevé
// et les compétences passent par le chemin de toutes les autres questions.

import { lireUneMesure } from '../uniteEcrite.js';
import { afficherEnColonnes } from '../maths/fractionColonne.js';
import { automatismesGenerator, nouvelleGraine, casesDe, MINUTES_EPREUVE, reponseLisible as lisible, themesDesParams } from '../automatismes.js';
import { evaluate } from '../items.js';
import { journal } from '../journal.js';

// ── LA COPIE NE SE PERD PLUS AU RECHARGEMENT ──────────────────────────────
//
// Balayage de décembre (docs/audit-2026-12.md, ligne C3), mesuré par une
// sonde qui suit l'élève arrivé par le lien du professeur : trois réponses
// écrites, la page rechargée, ZÉRO réponse — et le chronomètre repartait de
// 19:59. Un élève qui recharge regagnait ses vingt minutes ; un autre, dont
// la tablette s'était mise en veille, perdait sa copie.
//
// LE BROUILLON EST GARDÉ À CHAQUE FRAPPE, dans le navigateur de l'élève, sous
// une clé qui désigne CETTE copie : le profil, le sujet (sa graine) et
// l'étape. Il porte l'INSTANT DU DÉBUT, rangé une fois : le temps restant se
// recalcule à partir de lui, jamais à partir du montage de la page. Rendre
// la copie efface le brouillon.
//
// Un sujet sans graine donnée (l'élève s'entraîne seul) en tire une neuve à
// chaque montage : ce n'est plus la même copie, et il n'y a rien à reprendre.
const PREFIXE_BROUILLON = 'atoutmath-copie-auto:';
const cleDuBrouillon = (session) => PREFIXE_BROUILLON + [journal.profileId || 'anonyme',
    session.params.graine, session.stepId || '', session.nbItems || ''].join('|');
function lireBrouillon(cle) {
    try { return JSON.parse(window.localStorage.getItem(cle) || 'null'); } catch (e) { return null; }
}
function ecrireBrouillon(cle, b) {
    try { window.localStorage.setItem(cle, JSON.stringify(b)); } catch (e) { /* stockage refusé : la copie vit, sans filet */ }
}
function effacerBrouillon(cle) {
    try { window.localStorage.removeItem(cle); } catch (e) { /* rien à effacer */ }
}

const STYLE = `
<style>
    .au-copie { display: flex; flex-direction: column; gap: 14px; width: min(100%, 1100px); margin: 0 auto; }
    .au-tete {
        position: sticky; top: 0; z-index: 2; display: flex; flex-wrap: wrap; gap: 10px 18px;
        align-items: center; justify-content: space-between; padding: 10px 14px; border-radius: 14px;
        background: var(--bg-panel, #fff); border: 2px solid var(--border, #e2e8f0);
    }
    .au-chrono { font-size: 1.35rem; font-weight: 800; font-variant-numeric: tabular-nums; }
    .au-chrono--presse { color: var(--warning, #d97706); }
    .au-chrono--fini { color: var(--danger, #b91c1c); }
    .au-compte { font-weight: 700; color: var(--text-muted, #64748b); }
    .au-note { font-size: 1.5rem; font-weight: 800; }
    .au-feuille { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 330px), 1fr)); gap: 12px; }
    .au-q {
        display: flex; flex-direction: column; gap: 8px; padding: 12px 14px; border-radius: 14px;
        background: var(--bg-panel, #fff); border: 2px solid var(--border, #e2e8f0);
    }
    .au-q--juste { border-color: var(--success, #16a34a); }
    .au-q--faux { border-color: var(--danger, #dc2626); }
    .au-num { display: flex; gap: 8px; align-items: baseline; font-size: .8rem; font-weight: 700;
        color: var(--text-muted, #64748b); text-transform: uppercase; letter-spacing: .04em; }
    .au-num b { font-size: 1.05rem; color: var(--text-main, #0f172a); }
    .au-enonce .game-question { font-size: 1.05rem; font-weight: 700; margin: 0; text-align: left; }
    /* LA FIGURE PREND LA LARGEUR DE LA CARTE. Regardé : à sa taille d'origine,
       la droite graduée de la question 2 tenait en un trait de deux
       centimètres, et ses graduations ne se comptaient plus. */
    .au-enonce .figure-wrap { width: 100%; max-width: 300px; margin: 6px auto 0; }
    .au-enonce .figure-wrap svg { width: 100%; height: auto; max-width: 100%; }
    .au-champ, .au-trou {
        font: inherit; font-size: 1.1rem; font-weight: 700; padding: 6px 10px; border-radius: 10px;
        border: 2px solid var(--border, #cbd5e1); background: var(--bg-hover, #f8fafc);
        color: var(--text-main, #0f172a); min-width: 0;
    }
    .au-champ { width: 100%; }
    /* LES TOUCHES SONT A COTE DU CHAMP, PLUS AU PIED DE LA COPIE. Remy : « Je vois
       qu'il est tout en bas mais c'est pas pratique, il ne faudrait pas le
       mettre a cote ? ». (Sans accent grave ici : il fermerait le gabarit.) */
    .au-saisie { display: flex; gap: 6px; align-items: stretch; }
    .au-saisie .au-champ { flex: 1 1 0; width: auto; min-width: 0; }
    .au-saisie--seule { justify-content: flex-end; }
    .au-touche.au-touche--pi { color: var(--primary-texte, #4338ca); border-color: var(--primary, #4f46e5); font-size: 1.15rem; }
    .au-touche[hidden] { display: none; }
    .au-trou { width: 4.2em; text-align: center; padding: 2px 4px; }
    .au-champ:focus, .au-trou:focus { outline: 3px solid var(--primary, #4f46e5); outline-offset: 1px; }
    .au-champ:disabled, .au-trou:disabled { opacity: 1; }
    .au-corrige { font-weight: 700; }
    .au-corrige--juste { color: var(--success, #15803d); }
    .au-corrige--faux { color: var(--danger, #b91c1c); }
    .au-methode { border-top: 1px dashed var(--border, #cbd5e1); padding-top: 6px; }
    .au-methode summary { cursor: pointer; font-weight: 700; color: var(--primary, #4f46e5); min-height: 32px;
        display: flex; align-items: center; }
    .au-methode p { margin: 6px 0 0; line-height: 1.45; }
    .au-methode-dessin { margin-top: 6px; max-width: 320px; }
    .au-methode-dessin svg { width: 100%; height: auto; }
    /* LE REPÈRE DE LA CORRECTION À LA TAILLE DE CELUI DE LA QUESTION. À 320 px
       il était plus grand que la figure qu'il corrige, et sur un téléphone il
       prenait l'écran entier : REGARDÉ, on ne voyait plus la question et son
       corrigé ensemble. Sans accent grave ici : ce commentaire vit dans un gabarit. */
    .au-methode-dessin svg.fd-repere { display: block; max-width: 250px; margin: 0 auto; }
    .au-methode-dessin svg.fd-equation, .au-methode-dessin svg.fd-machine { display: block; max-width: 280px; margin: 0 auto; }
    .au-pied { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; align-items: center; padding-bottom: 8px; }
    .au-touche, .au-rendre {
        font: inherit; font-weight: 800; border-radius: 12px; cursor: pointer; min-height: 44px;
    }
    .au-touche { min-width: 48px; border: 1px solid var(--border, #cbd5e1); background: var(--bg-panel, #fff); color: var(--text-main, #0f172a); }
    .au-rendre { padding: 0 24px; border: 0; background: var(--primary, #4f46e5); color: #fff; }
    .au-rendre--sur { background: var(--danger, #b91c1c); }
    .au-rendre:focus-visible, .au-touche:focus-visible { outline: 3px solid var(--primary, #4f46e5); outline-offset: 2px; }
    /* LES PASTILLES 1 A 10, dans l'en-tete qui reste en haut. Au telephone, dix
       questions font plus de trois ecrans, et rien ne menait a celle restee
       vide (balayage de decembre, ligne F5). Une pastille pleine : la question
       a sa reponse. Un toucher : on y va, le curseur dans la case vide. Apres
       le rendu, elles disent juste ou faux. (Sans accent grave ici.) */
    .au-pastilles { flex: 1 1 100%; display: grid; gap: 3px;
        grid-template-columns: repeat(var(--au-n, 10), minmax(0, 1fr)); }
    .au-pastille {
        font: inherit; font-size: .9rem; font-weight: 800; min-height: 34px; padding: 0; min-width: 0;
        border-radius: 9px; cursor: pointer; font-variant-numeric: tabular-nums;
        border: 2px solid var(--border, #cbd5e1); background: var(--bg-hover, #f1f5f9);
        color: var(--text-muted, #64748b);
    }
    .au-pastille--faite { border-color: var(--primary, #4f46e5); color: var(--primary-texte, #4338ca);
        background: color-mix(in srgb, var(--primary, #4f46e5) 14%, var(--bg-panel, #fff)); }
    .au-pastille--juste { border-color: var(--success, #16a34a); color: var(--success-texte, #15803d);
        background: color-mix(in srgb, var(--success, #16a34a) 14%, var(--bg-panel, #fff)); }
    .au-pastille--faux { border-color: var(--danger, #dc2626); color: var(--danger-texte, #b91c1c);
        background: color-mix(in srgb, var(--danger, #dc2626) 12%, var(--bg-panel, #fff)); }
    .au-pastille:focus-visible { outline: 3px solid var(--primary, #4f46e5); outline-offset: 2px; }
</style>`;

/** « 19:58 » */
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, '0')}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function mount(container, session, opts = {}) {
    let destroyed = false;
    let rendue = false;
    let minuteur = null;
    let surLePointDeRendre = null;

    // LE SUJET A TOUJOURS UNE GRAINE. Donnée par le professeur, elle fait la
    // même copie pour toute la classe ; absente — l'élève s'entraîne seul —,
    // on en tire une ici, et c'est elle que la session relira en rendant.
    const graineDonnee = !!session.params.graine;
    if (!session.params.graine) session.params.graine = nouvelleGraine();
    const n = Number(session.nbItems) || themesDesParams(session.params).length || 10;
    const questions = [];
    for (let i = 0; i < n; i++) questions.push(automatismesGenerator.generate(session.params, { index: i }));

    const minutes = Number(session.params.minutes) || MINUTES_EPREUVE;
    // LE DÉBUT EST CELUI DE LA COPIE, PAS CELUI DE LA PAGE (voir plus haut).
    const cle = graineDonnee ? cleDuBrouillon(session) : null;
    const brouillon = (cle && lireBrouillon(cle)) || null;
    const debut = brouillon && Number(brouillon.debut) > 0 ? Number(brouillon.debut) : Date.now();
    const fin = debut + minutes * 60 * 1000;
    const garder = () => {
        if (!cle || rendue || destroyed) return;
        const valeurs = {};
        questions.forEach((_, i) => {
            const v = champsDe(i).map(c => c.value);
            if (v.some(x => x !== '')) valeurs[i] = v;
        });
        ecrireBrouillon(cle, { debut, valeurs });
    };
    if (cle && !brouillon) ecrireBrouillon(cle, { debut, valeurs: {} });

    // ── LES TOUCHES QUE LE CLAVIER NE DONNE PAS, À CÔTÉ DE CHAQUE RÉPONSE ───
    //
    // Rémy, devant une question de l'épreuve — « Calcule le volume de ce cône.
    // Donne la valeur EXACTE, avec π. » — : « Comment fait on pour faire Pi ?
    // Je vois qu'il est tout en bas mais c'est pas pratique, il ne faudrait pas
    // le mettre à côté ? »
    //
    // Les deux touches, « − » et « π », étaient au PIED de la copie, à côté de
    // « Je rends ma copie » : pour écrire π à la troisième question d'une
    // feuille de dix, il fallait descendre tout en bas, toucher, remonter.
    // MESURÉ (tools/sondePiDesAutomatismes.mjs, téléphone de 390 px) : la
    // touche jusqu'à 1 272 px du champ où l'on en a besoin — un écran et demi.
    //
    // « − » EST À CÔTÉ DE CHAQUE CHAMP, et non des seules réponses négatives :
    // une touche qui n'apparaîtrait que là dirait le signe de la réponse.
    // « π », lui, n'est qu'aux questions qui le demandent — leur énoncé le dit
    // déjà (« valeur exacte, avec π »), et sur « 7 × 8 » il ferait chercher
    // un piège qui n'existe pas.
    const veutPi = (q) => /π/.test(String(q.answer ?? '')) || !!(q.meta && q.meta.pi);
    const touches = (q, i) => `
        <button type="button" class="au-touche" data-symbole="−" data-pour="${i}"
            aria-label="Signe moins, question ${i + 1}">−</button>
        ${veutPi(q) ? `<button type="button" class="au-touche au-touche--pi" data-symbole="π" data-pour="${i}"
            aria-label="Pi, question ${i + 1}">π</button>` : ''}`;

    function render() {
        container.innerHTML = `${STYLE}
            <div class="au-copie">
                <div class="au-tete">
                    <span class="au-chrono" data-chrono role="timer" aria-live="off">${mmss(minutes * 60)}</span>
                    <span class="au-compte" data-compte></span>
                    <span class="ec-note">Sans calculatrice · seule la réponse compte</span>
                    <nav class="au-pastilles" aria-label="Aller à une question"
                         style="--au-n: ${Math.min(n, 12)}">
                        ${questions.map((_, i) => `<button type="button" class="au-pastille" data-aller="${i}"
                            aria-label="Aller à la question ${i + 1}">${i + 1}</button>`).join('')}
                    </nav>
                </div>
                <div class="au-feuille">
                    ${questions.map((q, i) => `
                        <section class="au-q" data-q="${i}" aria-label="Question ${i + 1}">
                            <div class="au-num"><b>${i + 1}.</b> ${esc(q.meta.automatisme.nom)}</div>
                            <div class="au-enonce">${q.prompt.html || `<div class="game-question">${esc(q.prompt.text)}</div>`}</div>
                            <div class="au-saisie${casesDe(q) > 1 ? ' au-saisie--seule' : ''}">
                                ${casesDe(q) > 1 ? '' : `<input class="au-champ" data-champ="${i}" type="text" inputmode="decimal"
                                    autocomplete="off" spellcheck="false" aria-label="Réponse à la question ${i + 1}">`}
                                ${touches(q, i)}
                            </div>
                            <div class="au-corrige" data-corrige="${i}" hidden></div>
                        </section>`).join('')}
                </div>
                <div class="au-pied">
                    <button type="button" class="au-rendre" data-rendre>Je rends ma copie</button>
                </div>
            </div>`;
        // UNE FRACTION A SES DEUX CASES DANS L'ÉNONCÉ MÊME — numérateur au-
        // dessus, dénominateur au-dessous —, là où le pavé les remplit. On y
        // pose un champ chacune, à la même place.
        questions.forEach((q, i) => {
            if (casesDe(q) < 2) return;
            container.querySelectorAll(`[data-q="${i}"] [data-trou]`).forEach((t, k) => {
                t.innerHTML = `<input class="au-trou" data-champ="${i}" data-case="${k}" type="text"
                    inputmode="numeric" autocomplete="off" aria-label="Question ${i + 1}, case ${k + 1}">`;
            });
        });
        // LE BROUILLON REVIENT À SA PLACE, case par case.
        if (brouillon && brouillon.valeurs) {
            for (const [i, v] of Object.entries(brouillon.valeurs)) {
                champsDe(i).forEach((c, k) => { if (Array.isArray(v) && v[k] != null) c.value = String(v[k]); });
            }
        }
        brancher();
        compter();
    }

    const champsDe = (i) => [...container.querySelectorAll(`[data-champ="${i}"]`)];
    const valeurDe = (i) => champsDe(i).map(c => c.value.trim().replace(/−/g, '-').replace(/\s+/g, ' ')).join('|');
    const remplie = (i) => champsDe(i).every(c => c.value.trim() !== '');

    function compter() {
        const el = container.querySelector('[data-compte]');
        if (!el || rendue) return;
        const faites = questions.filter((_, i) => remplie(i)).length;
        el.textContent = `${faites} / ${n} réponses`;
        container.querySelectorAll('[data-aller]').forEach(p => {
            const i = Number(p.dataset.aller);
            p.classList.toggle('au-pastille--faite', remplie(i));
            p.setAttribute('aria-label', `Aller à la question ${i + 1}${remplie(i) ? ', répondue' : ', sans réponse'}`);
        });
    }

    let dernierChamp = null;
    function brancher() {
        container.querySelectorAll('[data-champ]').forEach(c => {
            c.addEventListener('focus', () => { dernierChamp = c; });
            c.addEventListener('input', () => { compter(); desarmer(); garder(); });
            c.addEventListener('keydown', (ev) => {
                if (ev.key !== 'Enter') return;
                ev.preventDefault();
                // Entrée passe au champ suivant : on ne rend pas une copie par mégarde.
                const tous = [...container.querySelectorAll('[data-champ]')];
                const k = tous.indexOf(c);
                if (tous[k + 1]) tous[k + 1].focus();
            });
        });
        // LES TOUCHES QUE LE CLAVIER D'UNE TABLETTE CACHE : le vrai signe moins
        // et π. Chacune écrit dans le champ de SA question, à la place du
        // curseur — et non dans « le dernier champ touché » : posée à côté
        // d'une réponse, une touche qui écrirait dans une autre serait un
        // piège. Une fraction a deux cases : c'est celle qu'on vient de
        // toucher, sinon la première restée vide.
        container.querySelectorAll('[data-symbole]').forEach(b => {
            b.addEventListener('pointerdown', (ev) => ev.preventDefault());
            b.addEventListener('click', () => {
                const siens = champsDe(b.dataset.pour);
                const c = (dernierChamp && siens.includes(dernierChamp)) ? dernierChamp
                    : (siens.find(x => x.value === '') || siens[0]);
                if (!c || c.disabled) return;
                const a = c.selectionStart ?? c.value.length, z = c.selectionEnd ?? c.value.length;
                c.value = c.value.slice(0, a) + b.dataset.symbole + c.value.slice(z);
                c.focus();
                c.setSelectionRange(a + 1, a + 1);
                compter();
                garder();
            });
        });
        container.querySelector('[data-rendre]').addEventListener('click', demanderARendre);
        // UNE PASTILLE MÈNE À SA QUESTION, et pose le curseur dans la première
        // case vide — sans le clavier qui s'ouvre au téléphone si la question
        // est déjà remplie : on y va pour relire, pas pour réécrire.
        container.querySelectorAll('[data-aller]').forEach(p => {
            p.addEventListener('click', () => {
                const i = Number(p.dataset.aller);
                const carte = container.querySelector(`[data-q="${i}"]`);
                if (!carte) return;
                carte.scrollIntoView({ block: 'center', behavior: 'smooth' });
                const vide = rendue ? null : champsDe(i).find(c => c.value.trim() === '');
                if (vide) vide.focus({ preventScroll: true });
            });
        });
    }

    // RENDRE EN DEUX TOUCHERS, SANS FENÊTRE. « Aucune fenêtre native » — et une
    // copie rendue par un doigt qui glisse ne se reprend pas. Le premier
    // toucher dit ce qui manque ; le second, dans les quatre secondes, rend.
    function demanderARendre() {
        if (rendue) return;
        const b = container.querySelector('[data-rendre]');
        if (surLePointDeRendre) { rendre(); return; }
        const vides = questions.filter((_, i) => !remplie(i)).length;
        b.classList.add('au-rendre--sur');
        b.textContent = vides
            ? `${vides} sans réponse — toucher encore pour rendre`
            : 'Toucher encore pour rendre';
        surLePointDeRendre = setTimeout(desarmer, 4000);
    }
    function desarmer() {
        if (!surLePointDeRendre) return;
        clearTimeout(surLePointDeRendre);
        surLePointDeRendre = null;
        const b = container.querySelector('[data-rendre]');
        if (b) { b.classList.remove('au-rendre--sur'); b.textContent = 'Je rends ma copie'; }
    }

    function tic() {
        if (destroyed || rendue) return;
        const reste = Math.max(0, Math.round((fin - Date.now()) / 1000));
        const el = container.querySelector('[data-chrono]');
        if (el) {
            el.textContent = mmss(reste);
            el.classList.toggle('au-chrono--presse', reste <= 120 && reste > 0);
            el.classList.toggle('au-chrono--fini', reste === 0);
        }
        if (reste === 0) rendre();
    }

    /**
     * RENDRE : chaque réponse passe à la session, dans l'ordre de la feuille.
     * La dernière attend que l'élève ait lu sa correction — la donner tout de
     * suite ferait conclure l'étape par-dessus la copie corrigée.
     */
    function rendre() {
        if (rendue || destroyed) return;
        rendue = true;
        if (cle) effacerBrouillon(cle);
        desarmer();
        clearInterval(minuteur);
        container.querySelectorAll('[data-champ]').forEach(c => { c.disabled = true; });
        // Une copie rendue ne s'écrit plus : ses touches s'en vont avec.
        container.querySelectorAll('[data-symbole]').forEach(b => { b.hidden = true; });
        const verdicts = [];
        const donner = (i) => {
            const item = session.next();
            // La session tire la MÊME question que la feuille : même graine, même
            // rang. Si ce n'était plus le cas, on le dirait plutôt que de noter
            // une réponse contre une autre question.
            if (!item || item.meta.clef !== questions[i].meta.clef || String(item.answer) !== String(questions[i].answer)) {
                console.warn('[automatismes] la session ne repose pas la question de la feuille', i);
            }
            const r = session.submit(valeurDe(i), { copie: true, element: container.querySelector(`[data-q="${i}"]`) });
            verdicts[i] = !!r.correct;
        };
        for (let i = 0; i < n - 1; i++) donner(i);
        // LA DERNIÈRE : on la juge ici pour l'afficher, la session la recevra
        // quand l'élève quittera sa copie corrigée.
        const derniere = n - 1;
        const valeurDerniere = valeurDe(derniere);
        const itemDernier = session.next();
        // LE MÊME JUGE QUE LA SESSION : `evaluate`, et non une comparaison
        // écrite ici, qui finirait par ne pas dire la même chose.
        verdicts[derniere] = evaluate(itemDernier || questions[derniere], valeurDerniere).correct;
        montrerLaCorrection(verdicts, () => {
            session.submit(valeurDerniere, { copie: true, element: container.querySelector(`[data-q="${derniere}"]`) });
        });
    }

    function montrerLaCorrection(verdicts, terminer) {
        const montrer = session.policy.correction !== 'aucune';
        const bonnes = verdicts.filter(Boolean).length;
        questions.forEach((q, i) => {
            const carte = container.querySelector(`[data-q="${i}"]`);
            carte.classList.add(verdicts[i] ? 'au-q--juste' : 'au-q--faux');
            const pastille = container.querySelector(`[data-aller="${i}"]`);
            if (pastille) {
                pastille.classList.remove('au-pastille--faite');
                pastille.classList.add(verdicts[i] ? 'au-pastille--juste' : 'au-pastille--faux');
                pastille.setAttribute('aria-label', `Question ${i + 1}, ${verdicts[i] ? 'juste' : 'fausse'}`);
            }
            const c = container.querySelector(`[data-corrige="${i}"]`);
            c.hidden = false;
            c.className = `au-corrige au-corrige--${verdicts[i] ? 'juste' : 'faux'}`;
            // LA FRACTION EN COLONNE, ici comme partout — Rémy, 30 novembre :
            // « pour les fractions mets-les toujours en colonne et considère ce
            // réglage par défaut ». `afficherEnColonnes` échappe tout le reste.
            c.innerHTML = verdicts[i] ? '✓ Juste'
                : montrer ? `✗ La réponse était : ${afficherEnColonnes(lisible(q))}` : '✗';
            // « 48 cm » POUR UNE AIRE : sans un mot, l'élève relit « 48 cm² »,
            // retrouve son 48 et croit à une erreur du logiciel.
            const ecrite = valeurDe(i);
            const unite = !verdicts[i] && montrer && lireUneMesure(ecrite) && evaluate(q, ecrite).misconception;
            if (unite) c.append(document.createElement('br'), unite);
            // « VOIR COMMENT FAIRE », REPLIÉ. Rémy : « Comment un élève qui se
            // plante à une question peut s'améliorer ? ». La réponse seule lui
            // dit QU'il s'est trompé, pas POURQUOI ; l'exercice d'origine sait
            // dire sa méthode, et parfois la dessiner (la loupe des arrondis).
            // Replié : la copie reste courte, celui qui veut comprendre ouvre.
            if (!verdicts[i] && montrer && (q.explanation || (q.meta && q.meta.schemaCorrection))) {
                const d = document.createElement('details');
                d.className = 'au-methode';
                d.innerHTML = '<summary>Voir comment faire</summary>';
                if (q.explanation) {
                    const p = document.createElement('p');
                    // Échappé (« 87,451 < 87,452 » n'est pas une balise), et les
                    // fractions empilées : voir `afficherEnColonnes`.
                    p.innerHTML = afficherEnColonnes(q.explanation);
                    d.appendChild(p);
                }
                if (q.meta && q.meta.schemaCorrection) {
                    const s = document.createElement('div');
                    s.className = 'au-methode-dessin';
                    s.innerHTML = q.meta.schemaCorrection;   // produit par le générateur, jamais par l'élève
                    d.appendChild(s);
                }
                c.after(d);
            }
        });
        const tete = container.querySelector('[data-compte]');
        if (tete) {
            tete.className = 'au-note';
            tete.textContent = `${bonnes} / ${n}`;
        }
        const pied = container.querySelector('.au-pied');
        pied.innerHTML = '<button type="button" class="au-rendre" data-terminer>Voir mon bilan</button>';
        const b = pied.querySelector('[data-terminer]');
        b.addEventListener('click', () => { b.disabled = true; terminer(); }, { once: true });
        container.querySelector('.au-copie').scrollIntoView({ block: 'start' });
    }

    render();
    minuteur = setInterval(tic, 500);
    tic();
    const premier = container.querySelector('[data-champ]');
    if (premier && !('ontouchstart' in window)) premier.focus();

    return {
        showNext() {},
        showPrevious() {},
        montrerSolution() {},
        destroy() {
            destroyed = true;
            clearInterval(minuteur);
            desarmer();
            container.innerHTML = '';
            session.finish();
        }
    };
}
