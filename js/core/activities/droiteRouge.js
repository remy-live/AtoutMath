// LA DROITE ROUGE — la phrase se compose, morceau par morceau.
//
// RÉMY, 28 novembre : « je veux bien qu'on apprenne à écrire les notations à
// dire, la droite en rouge est la perpendiculaire à (d) passant par A. Idem
// pour les parallèles », puis « médiatrice aussi » et « Oui pour LA plutôt
// que une ».
//
//     La droite rouge est  [la perpendiculaire]  [à (d)]  [passant par A] .
//                           la parallèle          à (d')   passant par B
//                           la médiatrice         de [AB]  (rien de plus)
//
// TROIS RANGÉES, ET LA PHRASE S'ÉCRIT AU-DESSUS À MESURE QU'ON CHOISIT. Une
// liste de quatre phrases toutes faites ferait comparer des phrases à l'œil ;
// ici, chaque morceau se décide, et c'est le morceau faux que la correction
// désigne (`jugerPhrase` dans core/droites.js).
//
// AUCUN TRACÉ. La figure est déjà dessinée : on la REGARDE et on la DIT. La
// ligne rouge du logiciel tient.

import { hintBar, wireHint } from './choice.js';
import { createDemoCursor, createDemoGate, DEMO_SPEED } from '../demoPointer.js';
import { meneurDemo } from '../meneurDemo.js';
import { MORCEAUX, jugerPhrase, phraseDe } from '../droites.js';

const ORDRE = ['nature', 'ref', 'point'];
const TITRES = { nature: 'Ce qu\'elle est', ref: 'Par rapport à quoi', point: 'Par quel point' };

const STYLE = `
<style>
    .drr-scene { display: flex; flex-direction: column; gap: 10px; align-items: center; width: 100%; }
    .drr-scene .figure-wrap { max-width: min(100%, 340px); }
    /* SUR UN ÉCRAN LARGE MAIS BAS, LA FIGURE PASSE À GAUCHE. Rémy : « parfois
       c'est coulé en bas quand c'est pas en plein écran ». Empilés, figure,
       phrase, trois rangées et Valider font 840 px : MESURÉ à 1366 × 625, le
       plateau en a 555, et Valider était 290 px sous le bas. Côte à côte, ils
       tiennent dans la hauteur. */
    @container plateau (min-width: 860px) and (max-height: 820px) {
        .drr-scene { display: grid; grid-template-columns: minmax(0, 340px) minmax(0, 560px);
            column-gap: 36px; row-gap: 10px; justify-content: center; align-items: center; justify-items: center; }
        .drr-scene > * { grid-column: 2; }
        .drr-scene > .figure-wrap { grid-column: 1; grid-row: 1 / span 6; }
    }
    .drr-phrase {
        font-size: clamp(1.05rem, 4.2vw, 1.4rem); font-weight: 700; text-align: center;
        padding: 10px 16px; border-radius: 14px; max-width: 34ch; line-height: 1.5;
        background: var(--bg-panel, #fff); border: 2px solid var(--border, #e2e8f0);
        color: var(--text-main, #0f172a);
    }
    .drr-trou { color: var(--text-muted, #64748b); }
    .drr-mot { color: var(--primary, #4f46e5); }
    .drr-mot--ko { color: var(--danger, #b91c1c); text-decoration: underline wavy; text-underline-offset: 4px; }
    .drr-rangees { display: flex; flex-direction: column; gap: 8px; width: min(100%, 560px); }
    .drr-rangee { display: grid; grid-template-columns: 8.5em 1fr; gap: 8px; align-items: center; }
    .drr-titre { font-size: .82rem; font-weight: 700; color: var(--text-muted, #64748b); text-align: right; }
    .drr-choix { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
    .drr-rangee--ko .drr-choix { outline: 3px solid var(--danger, #dc2626); outline-offset: 3px; border-radius: 12px; }
    .drr-etiq {
        min-height: 44px; padding: 6px 8px; border-radius: 12px;
        border: 2px solid var(--border, #cbd5e1); background: var(--bg-panel, #fff);
        color: var(--text-main, #0f172a); font: inherit; font-weight: 700; cursor: pointer;
    }
    .drr-etiq[aria-pressed="true"] {
        border-color: var(--primary, #4f46e5);
        background: color-mix(in srgb, var(--primary, #4f46e5) 14%, var(--bg-panel, #fff));
    }
    .drr-etiq:focus-visible, .drr-ok:focus-visible { outline: 3px solid var(--primary, #4f46e5); outline-offset: 2px; }
    .drr-ok {
        min-height: 48px; padding: 0 28px; border-radius: 12px; border: 0;
        background: var(--primary, #4f46e5); color: #fff; font: inherit; font-weight: 800; cursor: pointer;
    }
    .drr-ok:disabled { opacity: .45; cursor: default; }
    .drr-note { min-height: 1.4em; margin: 0; text-align: center; font-weight: 700; color: var(--danger, #b91c1c); max-width: 50ch; }
    @media (max-width: 520px) {
        .drr-rangee { grid-template-columns: 1fr; gap: 4px; }
        .drr-titre { text-align: left; }
        /* REGARDÉ EN 390 PX : « la perpendiculaire » sortait de son étiquette.
           Le mot se coupe à la française, et le corps se resserre un peu. */
        .drr-etiq { font-size: .86rem; padding: 6px 4px; hyphens: auto; -webkit-hyphens: auto; overflow-wrap: anywhere; }
    }
</style>`;

export function mount(container, session, opts = {}) {
    let destroyed = false;
    let item = null;
    let choix = null;
    let fautif = null;
    let cursor = null;
    let gate = null;

    function renderNext() {
        if (destroyed) return;
        item = session.next();
        if (opts.rendreLaMain && opts.rendreLaMain(item)) return;
        demarrer();
    }

    function demarrer() {
        choix = { nature: null, ref: null, point: null };
        fautif = null;
        render();
        if (session.isDemo && !session.frozen) runDemo();
    }

    const libelle = (k, v) => (MORCEAUX[k].find(m => m.value === v) || {}).label;

    function phraseHtml() {
        const mot = (k) => {
            if (!choix[k]) return '<span class="drr-trou">……</span>';
            if (k === 'point' && choix.point === 'rien') return '';
            return `<span class="drr-mot${fautif === k ? ' drr-mot--ko' : ''}">${libelle(k, choix[k])}</span>`;
        };
        const p = mot('point');
        return `La droite rouge est ${mot('nature')} ${mot('ref')}${p ? ` ${p}` : ''}.`;
    }

    function render() {
        const pret = ORDRE.every(k => choix[k]);
        container.innerHTML = `${STYLE}
            <div class="drr-scene">
                ${item.prompt.html || ''}
                <div class="drr-phrase" data-phrase data-fig role="status" aria-live="polite">${phraseHtml()}</div>
                <div class="drr-rangees">
                    ${ORDRE.map(k => `
                        <div class="drr-rangee${fautif === k ? ' drr-rangee--ko' : ''}" data-rangee="${k}" role="group" aria-label="${TITRES[k]}">
                            <span class="drr-titre">${TITRES[k]}</span>
                            <div class="drr-choix">
                                ${MORCEAUX[k].map(m => `<button type="button" class="drr-etiq" data-morceau="${k}" data-valeur="${m.value}"
                                    aria-pressed="${choix[k] === m.value}">${m.label}</button>`).join('')}
                            </div>
                        </div>`).join('')}
                </div>
                <p class="drr-note" data-note role="status"></p>
                <button type="button" class="drr-ok" data-valider ${pret ? '' : 'disabled'}>Valider</button>
            </div>
            ${hintBar(session)}`;
        wireHint(container, session);
        brancher();
    }

    const note = (texte) => {
        const el = container.querySelector('[data-note]');
        if (el) el.textContent = texte || '';
    };

    function brancher() {
        container.querySelectorAll('[data-morceau]').forEach(b => {
            b.onclick = () => poser(b.dataset.morceau, b.dataset.valeur);
        });
        const v = container.querySelector('[data-valider]');
        if (v) v.onclick = valider;
    }

    function poser(k, v) {
        if (session.locked || !choix) return;
        choix[k] = v;
        if (fautif === k) fautif = null;
        note('');
        render();
    }

    function valider() {
        if (destroyed || session.locked) return;
        if (!ORDRE.every(k => choix[k])) return;
        const verdict = jugerPhrase(item.meta.juste, choix);
        const result = session.submit(`${choix.nature}|${choix.ref}|${choix.point}`, {
            element: container.querySelector('[data-fig]'),
            ...(verdict.juste ? {} : { misconception: verdict.pourquoi })
        });
        if (result.ignored) return;
        if (!result.correct) {
            // ON MARQUE SANS REDESSINER : la carte « Ce n'est pas ça » vient de
            // se poser dans ce conteneur, et un `render()` l'effacerait — la
            // même leçon que l'écriture scientifique en deux temps.
            fautif = verdict.faux;
            const r = container.querySelector(`[data-rangee="${verdict.faux}"]`);
            if (r) r.classList.add('drr-rangee--ko');
            const ph = container.querySelector('[data-phrase]');
            if (ph) ph.innerHTML = phraseHtml();
            note(verdict.pourquoi);
        }
        result.dismissed.then(() => {
            if (destroyed) return;
            if (result.correct) return renderNext();
            if (result.revealed) {
                remplir();
                setTimeout(() => { if (!destroyed) renderNext(); }, 2400);
                return;
            }
            // CE QUI ÉTAIT JUSTE RESTE POSÉ : seul le morceau faux se vide, et
            // la rangée reste marquée jusqu'à ce qu'on le change.
            choix = { ...choix, [verdict.faux]: null };
            render();
            note(verdict.pourquoi);
        });
    }

    function remplir() {
        choix = { ...item.meta.juste };
        fautif = null;
        render();
    }

    // --- Le robot ------------------------------------------------------------

    async function runDemo() {
        if (!cursor) cursor = createDemoCursor();
        if (!gate) gate = createDemoGate(container);
        const robot = meneurDemo(cursor, gate, () => !destroyed, null, { rangementSeul: true });
        const j = item.meta.juste;
        const vise = (s) => container.querySelector(s);
        const DIRE = {
            nature: j.nature === 'mediatrice'
                ? 'Le petit carré ET les deux codages du milieu : c\'est la médiatrice.'
                : j.nature === 'perpendiculaire' ? 'Un petit carré : c\'est la perpendiculaire.'
                    : 'Même pente qu\'une autre droite : c\'est la parallèle.',
            ref: j.ref === 'AB' ? 'La médiatrice d\'un segment : ici, [AB].'
                : `Le codage la relie à ${j.ref === 'd' ? '(d)' : '(d\')'}.`,
            point: j.point === 'rien' ? 'Une médiatrice est déjà unique : rien à ajouter.'
                : `Elle passe par ${j.point} — et il faut le dire, sinon il y en aurait une infinité.`
        };
        for (const k of ORDRE) {
            if (!await robot.tour()) return;
            cursor.say(DIRE[k], vise(`[data-rangee="${k}"]`));
            const el = vise(`[data-morceau="${k}"][data-valeur="${j[k]}"]`);
            if (!el || !await robot.toucher(el, DEMO_SPEED.move) || destroyed) return;
            poser(k, j[k]);
        }
        if (!await robot.tour()) return;
        cursor.say(phraseDe(j), vise('[data-phrase]'));
        if (!await robot.pause(DEMO_SPEED.between)) return;
        renderNext();
    }

    if (opts.item) { item = opts.item; demarrer(); } else renderNext();

    return {
        showNext: renderNext,
        showPrevious() { if (session.rewind()) renderNext(); },
        montrerSolution() { if (item) remplir(); },
        destroy() {
            destroyed = true;
            if (cursor) { cursor.destroy(); cursor = null; }
            if (gate) { gate.destroy(); gate = null; }
            container.innerHTML = '';
            session.finish();
        }
    };
}
