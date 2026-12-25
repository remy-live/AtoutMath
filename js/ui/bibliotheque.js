// LA BIBLIOTHÈQUE DU PROFESSEUR — des feuilles à imprimer, dans le site.
//
// Rémy, 25 décembre : « une partie bibliothèque activé QUE pour moi […] où on
// mettra les énigmes », puis « j'aimerai déposer des fichiers dans cette
// bibliothèque ».
//
// CET ÉCRAN NE PROTÈGE RIEN : c'est le serveur qui sait à qui il parle
// (`api/lib/bibliotheque.php`). Un autre professeur ne voit pas le bouton, et
// s'il appelait la route à la main il n'aurait rien non plus.
//
// UN FICHIER S'OUVRE PAR UN VRAI LIEN, signé et valable deux heures : l'onglet
// neuf de la tablette l'affiche avec son propre lecteur, et l'on imprime de là.

import { auServeur, envoyerUnFichier } from '../core/espaceProf.js';
import { adresseApiDeduite } from '../core/portail.js';
import { showModal, showConfirm, showToast } from './modal.js';

const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** « 3,2 Mo », « 480 Ko ». */
export function poidsLisible(octets) {
    const o = Number(octets) || 0;
    return o >= 1048576 ? (o / 1048576).toFixed(1).replace('.', ',') + ' Mo' : Math.max(1, Math.round(o / 1024)) + ' Ko';
}

/** Les rayons, dans l'ordre où ils paraissent, avec leur nombre de documents. */
export function rayonsDe(documents) {
    const r = new Map();
    documents.forEach(d => r.set(d.rayon, (r.get(d.rayon) || 0) + 1));
    return [...r].map(([nom, combien]) => ({ nom, combien }));
}

/** Sans accent ni majuscule : « enigme » trouve « Énigmes ». */
const plat = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const cherche = (documents, mots) => {
    const m = plat(mots).split(/\s+/).filter(Boolean);
    return documents.filter(d => m.every(x => plat(`${d.titre} ${d.dit} ${d.rayon}`).includes(x)));
};

/** « Énigme-n°1_solution (2).pdf » → la même clé que « enigme n 1.pdf ». */
const DIT_SOLUTION = /(solutions?|corriges?|correction|reponses?)/;
const cle = (nom) => plat(nom).replace(/\.[^.]+$/, '').replace(DIT_SOLUTION, ' ').replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(et|la|le|les|du|de|des|avec|feuille|sujet|enonce)\b/g, ' ').replace(/\s+/g, ' ').trim();

/**
 * LA SOLUTION SE RANGE TOUTE SEULE AVEC SA FEUILLE quand les noms se répondent :
 * « lundi.pdf » et « lundi corrigé.pdf » font UN document, pas deux. Une solution
 * qui ne répond à rien reste une feuille : on ne perd jamais un fichier déposé.
 */
export function apparier(fichiers, dejaLa = []) {
    const tas = [...dejaLa];
    const solutions = [];
    [...fichiers].forEach(f => (DIT_SOLUTION.test(plat(f.name)) ? solutions.push(f) : tas.push({ feuille: f, solution: null, titre: titreDe(f.name) })));
    solutions.forEach(f => {
        const hote = tas.find(t => !t.solution && cle(t.feuille.name) === cle(f.name));
        if (hote) hote.solution = f; else tas.push({ feuille: f, solution: null, titre: titreDe(f.name) });
    });
    return tas;
}
/** « mon-enigme_du_lundi.pdf » → « Mon enigme du lundi ». */
export function titreDe(nom) {
    const t = String(nom).replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90);
    return t.charAt(0).toUpperCase() + t.slice(1);
}

/**
 * LE BAC. Rémy : « fais un truc beau et sympa pour déposer le fichier comme un
 * gros bac ». Trois feuilles dépassent ; elles se soulèvent quand on approche un
 * fichier, et celle qu'on lâche tombe dedans (voir `.bib-bac` dans modules.css).
 */
const BAC = `<svg class="bib-dessin" viewBox="0 0 260 170" aria-hidden="true">
    <defs>
        <linearGradient id="bib-g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#818cf8"/><stop offset="1" stop-color="#4f46e5"/></linearGradient>
        <linearGradient id="bib-g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3730a3"/><stop offset="1" stop-color="#4338ca"/></linearGradient>
    </defs>
    <ellipse cx="130" cy="160" rx="104" ry="8" fill="#0f172a" opacity=".16"/>
    <path d="M44 72h172l-10 30H54z" fill="url(#bib-g2)"/>
    <g class="bib-f bib-f1"><g transform="rotate(-9 88 80)"><rect x="60" y="22" width="62" height="86" rx="6" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>
        <circle cx="91" cy="50" r="14" fill="#fde68a"/><path d="M72 78h38M72 88h28" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/></g></g>
    <g class="bib-f bib-f3"><g transform="rotate(8 172 80)"><rect x="140" y="26" width="62" height="86" rx="6" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>
        <path d="m152 66 14-18 10 12 7-8 10 14z" fill="#86efac"/><path d="M152 80h38M152 90h24" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/></g></g>
    <g class="bib-f bib-f2"><rect x="98" y="10" width="64" height="90" rx="6" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>
        <rect x="98" y="10" width="64" height="22" rx="6" fill="#ef4444"/><text x="130" y="26" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" font-family="inherit">PDF</text>
        <path d="M110 46h40M110 57h40M110 68h26" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/></g>
    <g class="bib-tombe"><rect x="104" y="-30" width="52" height="70" rx="6" fill="#fff" stroke="#a5b4fc" stroke-width="3"/><path d="M114 -10h32M114 2h32M114 14h20" stroke="#c7d2fe" stroke-width="5" stroke-linecap="round"/></g>
    <path d="M30 84h200l-14 66a10 10 0 0 1-10 8H54a10 10 0 0 1-10-8z" fill="url(#bib-g1)"/>
    <path d="M30 84h200l-2 11H32z" fill="#fff" opacity=".28"/>
    <rect x="98" y="112" width="64" height="20" rx="10" fill="#312e81" opacity=".55"/>
</svg>`;

/** La vignette d'une image déposée ; un PDF garde son pictogramme. */
async function vignetteDe(fichier) {
    if (!/^image\//.test(fichier.type)) return '';
    try {
        const i = await createImageBitmap(fichier);
        const c = document.createElement('canvas'); c.width = 260; c.height = Math.round(Math.min(2, i.height / i.width) * 260);
        c.getContext('2d').drawImage(i, 0, 0, 260, 260 * i.height / i.width);
        return c.toDataURL('image/jpeg', 0.75);
    } catch (e) { return ''; }
}

export async function ouvrirLaBibliotheque() {
    const f = showModal('📚 Ma bibliothèque', '<div class="bib" data-bib><p class="bib-mot">Chargement…</p></div>', { width: '1040px' });
    const hote = f.element.querySelector('[data-bib]');
    let docs = [], types = [], plafond = 0, rayon = '', mots = '', enAttente = [], dansQuel = 'Énigmes';

    const lire = async () => {
        const r = await auServeur('/teacher/bibliotheque', { action: 'liste' });
        if (r.erreur) { hote.innerHTML = `<p class="bib-mot">${esc(r.erreur)}</p>`; return false; }
        ({ documents: docs, types, plafond } = r);
        if (rayon && !docs.some(d => d.rayon === rayon)) rayon = '';
        return true;
    };

    const carte = (d) => {
        const lien = (x, garder) => esc(adresseApiDeduite() + x.lien + (garder ? '&garder=1' : ''));
        return `<article class="bib-carte" data-doc="${esc(d.id)}">
            <div class="bib-image">${d.vignette ? `<img src="${esc(d.vignette)}" alt="">`
                : `<span class="bib-genre">${esc(d.fichiers[0].type.toUpperCase())}</span>`}</div>
            <div class="bib-corps">
                <h4>${esc(d.titre)}</h4>
                ${d.dit ? `<p>${esc(d.dit)}</p>` : ''}
                <ul>${d.fichiers.map(x => `<li>
                    <a class="bib-ouvrir" href="${lien(x)}" target="_blank" rel="noopener">${esc(x.nom)}</a>
                    <a class="bib-garder" href="${lien(x, true)}" download title="Télécharger « ${esc(x.telecharge)} »"
                       aria-label="Télécharger ${esc(x.nom)}">⬇ ${poidsLisible(x.octets)}</a></li>`).join('')}</ul>
                ${d.livre ? '' : `<div class="bib-gestes"><button type="button" data-modifier>Modifier</button>
                    <button type="button" data-supprimer>Supprimer</button></div>`}
            </div></article>`;
    };

    const peindreLaListe = () => {
        const l = cherche(docs, mots).filter(d => !rayon || d.rayon === rayon);
        hote.querySelector('[data-liste]').innerHTML = l.length ? l.map(carte).join('')
            : `<p class="bib-mot">${docs.length ? 'Rien ne correspond.' : 'La bibliothèque est vide : glissez une première feuille dans le bac.'}</p>`;
        hote.querySelectorAll('[data-supprimer]').forEach(b => { b.onclick = () => supprimer(b.closest('[data-doc]').dataset.doc); });
        hote.querySelectorAll('[data-modifier]').forEach(b => { b.onclick = () => fiche(docs.find(d => d.id === b.closest('[data-doc]').dataset.doc)); });
    };

    const peindre = () => {
        const r = rayonsDe(docs);
        hote.innerHTML = `<label class="bib-bac" data-bac>${BAC}
                <span class="bib-bac-texte"><b data-dit>Déposez vos feuilles dans le bac</b>
                    <span class="bib-bac-bouton">ou choisissez-les</span>
                    <small>Plusieurs à la fois. « lundi.pdf » et « lundi corrigé.pdf » se rangent ensemble.${plafond ? ` ${poidsLisible(plafond)} au plus par envoi.` : ''}</small></span>
                <input type="file" id="bib-fichiers" multiple accept="${types.map(t => '.' + t).join(',')}"></label>
            <div class="bib-attente" data-attente></div>
            <datalist id="bib-rayons">${r.map(x => `<option value="${esc(x.nom)}">`).join('')}</datalist>
            <div class="bib-barre"><input type="search" id="bib-cherche" placeholder="Chercher dans la bibliothèque" aria-label="Chercher dans la bibliothèque" value="${esc(mots)}">
            ${r.length > 1 ? `<div class="bib-rayons" role="group" aria-label="Rayons">
                <button type="button" data-rayon="" aria-pressed="${!rayon}">Tout (${docs.length})</button>
                ${r.map(x => `<button type="button" data-rayon="${esc(x.nom)}" aria-pressed="${rayon === x.nom}">${esc(x.nom)} (${x.combien})</button>`).join('')}</div>` : ''}</div>
            <div class="bib-liste" data-liste></div>
            <p class="bib-pied">Vous seul voyez cette bibliothèque.</p>`;
        hote.querySelector('#bib-cherche').oninput = (e) => { mots = e.target.value; peindreLaListe(); };
        hote.querySelector('#bib-fichiers').onchange = (e) => { prendre(e.target.files); e.target.value = ''; };
        peindreAttente();
        hote.querySelectorAll('[data-rayon]').forEach(b => { b.onclick = () => { rayon = b.dataset.rayon; peindre(); }; });
        peindreLaListe();
    };

    const rafraichir = async () => { if (await lire()) peindre(); };

    const supprimer = (id) => {
        const d = docs.find(x => x.id === id);
        showConfirm(`« ${esc(d.titre)} » sera effacé du site, avec ${d.fichiers.length > 1 ? 'ses fichiers' : 'son fichier'}.`, async () => {
            const r = await auServeur('/teacher/bibliotheque', { action: 'supprimer', id });
            showToast(r.erreur || 'Document supprimé.', r.erreur ? 'error' : 'success');
            rafraichir();
        }, { bouton: 'Supprimer' });
    };

    /** Changer le titre, la phrase ou le rayon d'un document déjà rangé. */
    const fiche = (doc) => {
        const g = showModal('Modifier', `<form class="bib-fiche">
            <label>Titre <input type="text" id="bib-titre" maxlength="90" value="${esc(doc.titre)}"></label>
            <label>Une phrase (facultatif) <input type="text" id="bib-dit" maxlength="200" value="${esc(doc.dit)}"></label>
            <label>Rayon <input type="text" id="bib-rayon" maxlength="40" list="bib-rayons" value="${esc(doc.rayon)}"></label>
            <p class="bib-avis" data-avis role="status"></p>
            <button type="submit" class="bib-fort">Enregistrer</button></form>`, { width: '460px' });
        const q = (x) => g.element.querySelector(x);
        q('form').onsubmit = async (e) => {
            e.preventDefault();
            const r = await auServeur('/teacher/bibliotheque', { action: 'modifier', id: doc.id,
                titre: q('#bib-titre').value, dit: q('#bib-dit').value, rayon: q('#bib-rayon').value });
            if (r.erreur) { q('[data-avis]').textContent = r.erreur; return; }
            g.close(); showToast('C\'est enregistré.'); rafraichir();
        };
    };

    // --- Le bac ---------------------------------------------------------------

    const bac = () => hote.querySelector('[data-bac]');

    /** Des fichiers arrivent : ils tombent dans le bac, et leurs étiquettes paraissent. */
    const prendre = (liste) => {
        const bons = [...liste].filter(f => types.includes((f.name.split('.').pop() || '').toLowerCase()));
        const lourds = bons.filter(f => plafond && f.size > plafond);
        if (bons.length < liste.length) showToast('Un fichier n\'est pas d\'un genre accepté : PDF, images, Word, LibreOffice, GeoGebra, Scratch, zip.', 'error');
        if (lourds.length) showToast(`Trop lourd : ${esc(lourds[0].name)}. ${poidsLisible(plafond)} au plus.`, 'error');
        const pris = bons.filter(f => !lourds.includes(f));
        if (!pris.length) return;
        enAttente = apparier(pris, enAttente);
        const b = bac();
        b.classList.remove('bib-bac--tombe'); void b.offsetWidth; b.classList.add('bib-bac--tombe');
        peindreAttente();
    };

    const peindreAttente = () => {
        const z = hote.querySelector('[data-attente]');
        bac().classList.toggle('bib-bac--plein', enAttente.length > 0);
        if (!enAttente.length) { z.innerHTML = ''; return; }
        const r = rayonsDe(docs).map(x => x.nom);
        if (!r.includes('Énigmes')) r.unshift('Énigmes');
        z.innerHTML = enAttente.map((t, i) => `<div class="bib-ticket" data-i="${i}">
                <span class="bib-puce">${esc(t.feuille.name.split('.').pop().toUpperCase())}</span>
                <input type="text" value="${esc(t.titre)}" maxlength="90" aria-label="Titre" data-titre>
                ${t.solution ? `<span class="bib-sol">✓ avec sa solution <button type="button" data-sans aria-label="Séparer la solution">×</button></span>`
                    : '<label class="bib-plus">＋ sa solution<input type="file" data-solution></label>'}
                <button type="button" class="bib-oter" data-oter>Retirer</button>
                <progress max="1" value="0" hidden></progress></div>`).join('')
            + `<div class="bib-ranger"><span>Rayon</span>
                ${r.map(x => `<button type="button" class="bib-r" data-r="${esc(x)}" aria-pressed="${x === dansQuel}">${esc(x)}</button>`).join('')}
                <input type="text" id="bib-nouveau" maxlength="40" placeholder="＋ nouveau rayon" value="${r.includes(dansQuel) ? '' : esc(dansQuel)}" aria-label="Nouveau rayon">
                <button type="button" class="bib-fort" data-ranger>Ranger ${enAttente.length > 1 ? `les ${enAttente.length} documents` : 'dans la bibliothèque'}</button></div>`;
        z.querySelectorAll('.bib-ticket').forEach(el => {
            const t = enAttente[Number(el.dataset.i)];
            el.querySelector('[data-titre]').oninput = (e) => { t.titre = e.target.value; };
            el.querySelector('[data-oter]').onclick = () => { enAttente = enAttente.filter(x => x !== t); peindreAttente(); };
            const plus = el.querySelector('[data-solution]');
            if (plus) { plus.accept = types.map(x => '.' + x).join(','); plus.onchange = () => { t.solution = plus.files[0] || null; peindreAttente(); }; }
            const sans = el.querySelector('[data-sans]');
            if (sans) sans.onclick = () => { enAttente.push({ feuille: t.solution, solution: null, titre: titreDe(t.solution.name) }); t.solution = null; peindreAttente(); };
        });
        z.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => { dansQuel = b.dataset.r; peindreAttente(); }; });
        z.querySelector('#bib-nouveau').oninput = (e) => {
            dansQuel = e.target.value.trim() || 'Énigmes';
            z.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.r === dansQuel)));
        };
        z.querySelector('[data-ranger]').onclick = ranger;
    };

    /** Un par un : une barre par document, et ce qui a échoué reste dans le bac. */
    const ranger = async () => {
        const z = hote.querySelector('[data-attente]');
        z.querySelectorAll('button, input').forEach(b => { b.disabled = true; });
        const rates = []; let faits = 0;
        for (const [i, t] of enAttente.entries()) {
            const barre = z.querySelector(`[data-i="${i}"] progress`); barre.hidden = false;
            const c = new FormData();
            Object.entries({ action: 'deposer', titre: t.titre, dit: '', rayon: dansQuel, vignette: await vignetteDe(t.feuille) }).forEach(([k, v]) => c.append(k, v));
            c.append('fichier', t.feuille); if (t.solution) c.append('solution', t.solution);
            const r = await envoyerUnFichier('/teacher/bibliotheque', c, (p) => { barre.value = p; });
            if (r.erreur) { rates.push(t); showToast(r.erreur, 'error'); } else { faits++; z.querySelector(`[data-i="${i}"]`).classList.add('bib-ticket--fait'); }
        }
        enAttente = rates;
        if (faits) { showToast(faits > 1 ? `${faits} documents rangés dans « ${esc(dansQuel)} ».` : `Rangé dans « ${esc(dansQuel)} ».`); rayon = dansQuel; mots = ''; }
        await new Promise(ok => setTimeout(ok, 350));
        rafraichir();
    };

    // ON LÂCHE N'IMPORTE OÙ SUR LA FENÊTRE, c'est le bac qui répond : viser un
    // cadre avec un fichier au bout de la souris est pénible. Sans le
    // `preventDefault` du survol, le navigateur ouvrirait le PDF à la place du site.
    const dedans = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
    const survol = (oui) => { const b = bac(); if (b) { b.classList.toggle('bib-bac--survol', oui); b.querySelector('[data-dit]').textContent = oui ? 'Lâchez, je m\'en occupe !' : 'Déposez vos feuilles dans le bac'; } };
    let minuteur = 0;
    // ET LE DÉPÔT N'EST QUE POUR LE BAC. MESURÉ : la page entière accepte déjà un
    // parcours qu'on glisse, et son message « ce n'est pas un fichier AtoutMath »
    // recouvrait le bac au moment de ranger.
    ['dragenter', 'dragleave'].forEach(q => f.element.parentElement.addEventListener(q, (e) => { if (dedans(e)) e.stopPropagation(); }));
    f.element.parentElement.addEventListener('dragover', (e) => {
        if (!dedans(e)) return;
        e.preventDefault(); e.stopPropagation(); survol(true); f.element.querySelector('[data-bac]')?.scrollIntoView({ block: 'nearest' });
        clearTimeout(minuteur); minuteur = setTimeout(() => survol(false), 250);
    });
    f.element.parentElement.addEventListener('drop', (e) => {
        if (!dedans(e)) return;
        e.preventDefault(); e.stopPropagation(); clearTimeout(minuteur); survol(false); prendre(e.dataTransfer.files);
    });
    await rafraichir();
}
