// LE MOT SECRET — la table d'essai du professeur : les cinquante pages, une à une.
//
// RÉMY, 24 décembre : « mets-le dans une zone de debug pour que je puisse
// tester ». Elle s'ouvre depuis l'Espace d'essais (l'engrenage de Préparer).
//
// CE QU'ON Y FAIT ET QU'ON NE FAIT PAS AILLEURS : passer d'une page à l'autre
// sans créer de parcours, retirer les nombres, y cacher un mot, regarder le
// corrigé, et remplir une ligne d'un geste pour voir l'étape suivante. RIEN
// N'EST ENREGISTRÉ : ni carnet, ni statistique, ni reprise d'élève.

import { STYLE_MOT, GABARIT_MOT, monterMotSecret } from '../games/motSecretMoteur.js';
import { PAGES, nettoyerMot, solution, image } from '../core/motSecret/pages.js';

const CLE = 'atoutmath.motSecret.essai';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const STYLE = `
:host { position: fixed; inset: 0; z-index: 2147479000; display: flex; flex-direction: column; background: #1d2430; font: 500 15px/1.3 Outfit, system-ui, sans-serif; }
[hidden] { display: none !important; }
.barre { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding: 8px 12px; color: #fff; }
.barre select, .barre input, .barre button { min-height: 40px; border-radius: 9px; border: 2px solid #55607a; background: #2b3447; color: #fff;
    font: 600 15px Outfit, system-ui, sans-serif; padding: 4px 10px; }
.barre select { max-width: min(420px, 60vw); }
.barre input { width: 130px; text-transform: uppercase; }
.barre input::placeholder { text-transform: none; color: #b9c2d3; }
.barre button { cursor: pointer; }
.barre button[aria-pressed="true"] { background: #ffcf3f; color: #1d2430; border-color: #ffcf3f; }
.barre .fermer { margin-left: auto; border-color: #ef4444; }
.barre :focus-visible { outline: 3px solid #7db3ff; outline-offset: 2px; }
.dit { flex-basis: 100%; color: #ffcf3f; font-weight: 600; }
.dit:empty { display: none; }
.scene { flex: 1; min-height: 0; position: relative; }
.jeu { height: 100%; }
.corrige { position: absolute; inset: auto 0 0 0; max-height: 72%; overflow: auto; background: #fff; border-top: 5px solid #ffcf3f; padding: 12px; z-index: 3; }
.corrige svg { display: block; width: 100%; max-width: 978px; height: auto; margin: 0 auto; }
`;

export function ouvrirLesPagesDuMotSecret() {
    const hote = document.createElement('div');
    hote.setAttribute('role', 'dialog');
    hote.setAttribute('aria-modal', 'true');
    hote.setAttribute('aria-label', 'Le mot secret, essai des cinquante pages');
    document.body.appendChild(hote);
    const r = hote.attachShadow({ mode: 'open' });
    let page = 1;
    try { page = Number(localStorage.getItem(CLE)) || 1; } catch (e) { /* navigation privée */ }
    let tour = 1;
    r.innerHTML = `<style>${STYLE}</style>
        <div class="barre">
            <button type="button" data-va="-1" aria-label="Page précédente">‹</button>
            <select data-page aria-label="Quelle page">${[6, 5, 4, 3].map(n => `<optgroup label="${n}e">${PAGES.filter(p => p.niveau === n)
        .map(p => `<option value="${p.n}">${p.n}. ${esc(p.titre)} — ${esc(p.maths.join(', '))}</option>`).join('')}</optgroup>`).join('')}</select>
            <button type="button" data-va="1" aria-label="Page suivante">›</button>
            <button type="button" data-nombres>Autres nombres</button>
            <input type="text" data-mot maxlength="12" placeholder="Votre mot" aria-label="Le mot à cacher, de 4 à 8 lettres" autocomplete="off" spellcheck="false">
            <button type="button" data-cacher>Cacher ce mot</button>
            <button type="button" data-remplir>Remplir une ligne</button>
            <button type="button" data-corrige aria-pressed="false">Corrigé</button>
            <button type="button" data-imprimer>Imprimer</button>
            <button type="button" class="fermer" data-fermer>Fermer</button>
            <span class="dit" role="status"></span>
        </div>
        <div class="scene"><div class="jeu"></div><div class="corrige" hidden></div></div>`;
    const q = (s) => r.querySelector(s);
    const racine = q('.jeu').attachShadow({ mode: 'open' });
    racine.innerHTML = `<style>:host{height:100%}${STYLE_MOT}</style>${GABARIT_MOT}`;
    const dire = (t) => { q('.dit').textContent = t; };
    const graine = () => `essai-${tour}`;
    const suite = { mot: 'Page suivante', geste: () => aller(1) };
    const jeu = monterMotSecret(racine, { page, graine: graine(), suite });
    q('[data-page]').value = String(page);

    const corrige = () => { const s = solution(jeu.pageCourante()); q('.corrige').innerHTML = image(978, s.h, s.s); };
    const montrer = (x) => {
        const mot = jeu.changer({ page, graine: graine(), mot: '', ...x });
        try { localStorage.setItem(CLE, String(page)); } catch (e) { /* tant pis */ }
        q('[data-page]').value = String(page);
        corrige();
        return mot;
    };
    // LES FLÈCHES SUIVENT LA LISTE, rangée par niveau : celle qu'on a sous les yeux.
    const ordre = [6, 5, 4, 3].flatMap(n => PAGES.filter(p => p.niveau === n).map(p => p.n));
    const aller = (d) => { page = ordre[(ordre.indexOf(page) + d + ordre.length) % ordre.length]; dire(''); montrer(); };
    const cacher = () => {
        const voulu = nettoyerMot(q('[data-mot]').value);
        if (!voulu) { dire('Il faut un mot de 4 à 8 lettres.'); return; }
        dire(montrer({ mot: voulu }) === voulu ? `« ${voulu} » est caché dans cette page.` : `Cette page ne sait pas cacher « ${voulu} » : essayez-en une autre.`);
    };
    corrige();

    const fermer = () => { jeu.arreter(); hote.remove(); document.removeEventListener('keydown', echap, true); };
    const echap = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fermer(); } };
    document.addEventListener('keydown', echap, true);
    q('[data-page]').onchange = (e) => { page = Number(e.target.value); dire(''); montrer(); };
    r.querySelectorAll('[data-va]').forEach(b => { b.onclick = () => aller(Number(b.dataset.va)); });
    q('[data-nombres]').onclick = () => { tour++; dire(''); montrer({ mot: jeu.pageCourante().mot }); };
    q('[data-cacher]').onclick = cacher;
    q('[data-mot]').onkeydown = (e) => { if (e.key === 'Enter') cacher(); };
    q('[data-corrige]').onclick = (e) => {
        const z = q('.corrige'); z.hidden = !z.hidden;
        e.currentTarget.setAttribute('aria-pressed', String(!z.hidden));
    };
    q('[data-remplir]').onclick = () => jeu.remplirUneLigne();
    // LA FEUILLE DE CETTE PAGE-CI, avec le mot qu'on y a caché : la table d'essai se
    // referme, la fenêtre d'impression est la même que celle des autres exercices.
    q('[data-imprimer]').onclick = async () => {
        const [{ getExerciseById }, { ouvrirFicheModal }] = await Promise.all([import('../data/catalog.js'), import('./printSheet.js')]);
        const P = jeu.pageCourante();
        fermer();
        ouvrirFicheModal(getExerciseById('logi-mot-secret'), { page: String(P.c.n), mot: P.mot === P.c.mot ? '' : P.mot });
    };
    q('[data-fermer]').onclick = fermer;
    // POUR LES SONDES, ET POUR ELLES SEULES.
    hote.jeuMotSecret = { jeu };
    hote.dataset.motSecretEssais = '';
    return { fermer, jeu };
}
