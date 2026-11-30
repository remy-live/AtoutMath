// « LES NOTIONS EN IMAGES » — la planche des diaporamas, et la suite.
//
// RÉMY, 30 novembre : « il faudrait que tu me fasse un parcours diaporama pour
// que je puiss vérifier tout ce que tu as fait ».
//
// UNE PLANCHE, PUIS LE PLEIN ÉCRAN. La planche montre chaque notion par sa
// dernière image FINIE — on reconnaît un diaporama à son dessin, pas à son
// titre — avec les exercices qu'elle sert. Toucher une notion ouvre la suite À
// PARTIR D'ELLE : « Notion suivante → » enchaîne, la flèche du clavier aussi.
//
// CE QUI A ÉTÉ REGARDÉ JUSQU'AU BOUT EST MARQUÉ, sur cet appareil. Relire 95
// vues ne se fait pas d'une traite : il faut pouvoir s'arrêter à la douzième
// notion et reprendre là le lendemain.
//
// Elle servira après la relecture : projeter une notion à la classe sans
// ouvrir un exercice — « il faudrait pouvoir les mettre en plein écran pour
// pouvoir montrer aux élèves ».

import { diaporamaDe } from '../core/diaporama.js';
import { notionsEnImages, regardeesLues, ouReprendre, direLesExercices, CLEF_REGARDEES } from '../core/galerieDiaporamas.js';
import { ouvrirLaSuite } from './diaporamaUI.js';
import { showModal, showToast } from './modal.js';
import { imprimerLeCours } from './polycopieNotions.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// LE STOCKAGE PEUT MANQUER (navigation privée, réglage du collège) : la
// planche marche sans lui, elle oublie seulement ce qu'on a regardé.
const lire = () => { try { return regardeesLues(localStorage.getItem(CLEF_REGARDEES)); } catch (e) { return {}; } };
const noter = (id) => {
    const r = lire();
    if (r[id]) return;
    r[id] = true;
    try { localStorage.setItem(CLEF_REGARDEES, JSON.stringify(r)); } catch (e) { /* tant pis : on relira */ }
};

export function ouvrirLaGalerie() {
    const notions = notionsEnImages();
    const vues = notions.reduce((s, n) => s + n.vues, 0);
    const servis = new Set(notions.flatMap(n => n.exercices.map(e => e.id))).size;
    const m = showModal('Les notions en images', `
        <div class="gd" data-gd>
            <div class="gd-tete">
                <p class="gd-resume">${notions.length} notions, ${vues} vues, sous ${servis} exercices. Chacune s'ouvre aussi
                    depuis son exercice : « ? », puis « ▶ En images ».</p>
                <button type="button" class="ec-bouton" data-gd-suite></button>
                <button type="button" class="ec-bouton ec-bouton--doux" data-gd-polys>🖨 Tous les cours</button>
            </div>
            <ol class="gd-planche" data-gd-planche></ol>
        </div>`, { width: '1120px' });
    const boite = m && m.element;
    if (!boite) return null;

    const lancer = (depart) => {
        ouvrirLaSuite(notions.map(n => diaporamaDe(n.id)), depart, {
            // REGARDÉE = SA DERNIÈRE VUE A ÉTÉ MONTRÉE. Pas « ouverte » : on
            // ouvre une notion par curiosité, on la valide en allant au bout.
            surVue: (d, i, n) => { if (i === n - 1) noter(d.id); },
            surFermer: () => { if (boite.isConnected) peindre(); }
        });
    };
    const peindre = () => {
        const regardees = lire();
        const faites = notions.filter(n => regardees[n.id]).length;
        const k = ouReprendre(notions, regardees);
        const suite = boite.querySelector('[data-gd-suite]');
        suite.textContent = !faites ? '▶ Tout regarder à la suite'
            : faites === notions.length ? '▶ Tout revoir depuis le début'
            : `▶ Reprendre à la notion ${k + 1} — ${notions[k].titre}`;
        suite.onclick = () => lancer(k);
        boite.querySelector('[data-gd-planche]').innerHTML = notions.map((n, i) => {
            const d = diaporamaDe(n.id);
            const fin = d.vues[d.vues.length - 1];
            return `<li class="gd-carte${regardees[n.id] ? ' gd-carte--vue' : ''}">
                <button type="button" class="gd-ouvrir" data-gd-ouvrir="${i}" aria-label="Regarder « ${esc(n.titre)} », notion ${i + 1} sur ${notions.length}">
                    <span class="gd-vignette" aria-hidden="true">${fin.svg}</span>
                    <span class="gd-nom"><span class="gd-rang">${i + 1}</span> ${esc(n.titre)}</span>
                </button>
                <p class="gd-detail">${n.vues} vues${regardees[n.id] ? ' · <b class="gd-vu">✓ regardée</b>' : ''}
                    <button type="button" class="gd-poly" data-gd-poly="${esc(n.id)}" aria-label="Imprimer le cours « ${esc(n.titre)} »">🖨 Cours</button></p>
                <p class="gd-sert" title="${esc(n.exercices.map(e => e.titre).join(' · '))}">${esc(direLesExercices(n.exercices))}</p>
            </li>`;
        }).join('');
    };
    // LE POLYCOPIÉ — Rémy : « tu me fait les polycopiés ». Une notion, ou les
    // vingt-trois d'un coup (une page chacune) ; le format se choisit dans la
    // fenêtre d'impression. Voir ui/polycopieNotions.js.
    const imprimer = (ids) => {
        if (!imprimerLeCours(ids)) {
            showToast("Le navigateur a bloqué la fenêtre d'impression. "
                + 'Autorisez les fenêtres pour ce site, puis réessayez.', 'error');
        }
    };
    boite.querySelector('[data-gd-polys]').onclick = () => imprimer(notions.map(n => n.id));
    boite.querySelector('[data-gd-planche]').onclick = (ev) => {
        const p = ev.target.closest('[data-gd-poly]');
        if (p) return imprimer([p.dataset.gdPoly]);
        const b = ev.target.closest('[data-gd-ouvrir]');
        if (b) lancer(Number(b.dataset.gdOuvrir));
    };
    peindre();
    return m;
}
