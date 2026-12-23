// LES RÉSULTATS REÇUS PAR QR CODE — côté professeur (remarque 254).
//
// RÉMY : « Tu le scannes avec ta tablette et tu vois son score, ses points
// forts et ce qui reste à travailler. »
//
// TROIS PORTES, UN SEUL ENDROIT : le scanner (toute une classe à la file, sans
// refermer la fenêtre), un lien collé, et l'adresse ouverte telle quelle — le
// professeur qui vise avec l'appareil photo de son téléphone, ou l'élève qui a
// envoyé le lien.
//
// LA LISTE RESTE SUR CET APPAREIL. Ces élèves n'ont pas de compte : écrire leur
// prénom et leurs résultats au serveur ferait exactement ce que « sans compte »
// promet de ne pas faire. L'écran le dit, et tout s'efface d'un bouton.

import { showModal, showToast } from './modal.js';
import { ouvrirLeScanner, laCameraEstPossible } from './scannerQr.js';
import { lireLeResultat, resultatDansLeTexte, aTravailler, pointsForts, tauxDe } from '../core/resultat.js';
import { jetonProf } from '../core/verrouProf.js';

const CLE = 'atoutmath-resultats';
const AU_PLUS = 500;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// --- La liste -----------------------------------------------------------------

export function resultatsRecus() {
    try {
        const l = JSON.parse(localStorage.getItem(CLE) || '[]');
        return Array.isArray(l) ? l.filter(r => r && r.id && Array.isArray(r.notions)) : [];
    } catch (e) { return []; }
}

const ecrire = (liste) => {
    try { localStorage.setItem(CLE, JSON.stringify(liste.slice(0, AU_PLUS))); return true; }
    catch (e) { return false; }
};
const memePrenom = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * RANGER UN RÉSULTAT. Le même scanné deux fois ne compte qu'une fois ; et le
 * même travail sous un AUTRE prénom se signale — c'est le seul copiage qu'on
 * sache voir sans serveur.
 *
 * @returns {{neuf:boolean, copieDe:string}}
 */
export function garder(r) {
    const liste = resultatsRecus();
    if (liste.some(x => x.id === r.id && memePrenom(x.prenom, r.prenom))) return { neuf: false, copieDe: '' };
    const autre = liste.find(x => x.id === r.id);
    const copieDe = autre ? autre.prenom : '';
    ecrire([{ ...r, recu: Date.now(), ...(copieDe ? { copieDe } : {}) }, ...liste]);
    return { neuf: true, copieDe };
}

// --- Les mots -----------------------------------------------------------------

/** Le bouton de « Mes classes ». */
export const direLaListe = (n) => (n ? `Voir les résultats reçus (${n})` : 'Résultats reçus');

const pct = (r) => (r.questions ? Math.round(100 * r.premier / r.questions) : 0);
const direScore = (r) => (r.note !== null ? `${String(r.note).replace('.', ',')}/${r.sur}`
    : `${r.premier} sur ${r.questions}`);
const direQuand = (t) => {
    const d = new Date(t);
    return `${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} à ${
        d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
};
const direDuree = (s) => (s < 60 ? `${s} s` : `${Math.round(s / 60)} min`);
const pasFini = (r) => (r.total && r.faites < r.total ? `${r.faites} étape${r.faites > 1 ? 's' : ''} sur ${r.total}` : '');

const barre = (n) => `<li class="resq-notion"><span>${esc(n.nom)}</span>
    <span class="resq-barre"><i style="width:${Math.round(100 * tauxDe(n))}%"></i></span>
    <b>${n.premier}/${n.questions}</b></li>`;

function detailHtml(r) {
    const paquet = (titre, liste, classe) => (liste.length
        ? `<h4 class="resq-h4 ${classe}">${titre}</h4><ul class="resq-notions ${classe}">${liste.map(barre).join('')}</ul>` : '');
    return paquet('À travailler', aTravailler(r), 'resq--afaire')
        + paquet('Points forts', pointsForts(r), 'resq--forts')
        || '<p class="resq-mot">Ce parcours ne donne pas de détail par notion.</p>';
}

// --- Un résultat ouvert par son adresse ---------------------------------------

/**
 * MONTRER LE RÉSULTAT PORTÉ PAR UN TEXTE. Chez le professeur, il se range tout
 * seul ; ailleurs (l'élève qui rouvre son propre lien), on le montre seulement.
 *
 * @returns {Promise<boolean>} faux si ce n'est pas un résultat lisible
 */
export async function montrerUnResultat(texte) {
    const r = await lireLeResultat(texte);
    if (!r) {
        showModal('Résultat', `<p class="resq-mot">Ce lien est abîmé : il en manque un morceau.
            Demandez à l'élève de le renvoyer en entier.</p>`, { width: '420px' });
        return false;
    }
    const prof = !!jetonProf();
    const { copieDe } = prof ? garder(r) : { copieDe: '' };
    const f = showModal(`Le résultat de ${esc(r.prenom)}`, `
        <div class="resq-fiche">
            <p class="resq-score"><b>${esc(direScore(r))}</b> <span>${r.note !== null ? '' : 'du premier coup'}</span></p>
            <p class="resq-mot">${esc(r.parcours)} · ${esc(direQuand(r.quand))} · ${esc(direDuree(r.secondes))}${
    pasFini(r) ? ` · <b>${esc(pasFini(r))}</b>` : ''}</p>
            ${copieDe ? `<p class="resq-alerte">C'est le même travail que ${esc(copieDe)}.</p>` : ''}
            ${detailHtml(r)}
            ${prof ? `<button type="button" class="btn-toggle glass-btn active resq-fort" data-resq-liste>Voir tous les résultats reçus</button>`
        : ''}
        </div>`, { width: '460px' });
    const b = f.element.querySelector('[data-resq-liste]');
    if (b) b.onclick = () => { f.close(); ouvrirLesResultats(); };
    return true;
}

// --- Le scanner, toute la classe à la file ------------------------------------

/**
 * SCANNER SANS REFERMER. Vingt-cinq élèves passent avec leur téléphone : fermer
 * et rouvrir la fenêtre entre chacun ferait vingt-cinq demandes de caméra.
 * Chaque résultat s'annonce sous l'image, et l'on vise le suivant.
 */
export function scannerDesResultats(apres) {
    let dernier = '', mot = '', combien = 0, enCours = false;
    return ouvrirLeScanner({
        titre: 'Scanner des résultats',
        consigne: 'Visez le QR code sur l\'écran de l\'élève. La fenêtre reste ouverte pour les suivants.',
        surCode: (texte) => {
            const code = resultatDansLeTexte(texte);
            if (!code) return { dire: 'Ce n\'est pas un résultat. Sur l\'écran de l\'élève : « Mon résultat ».' };
            // LE MÊME QR CODE EST LU DIX FOIS PAR SECONDE tant qu'il est là.
            if (code !== dernier && !enCours) {
                dernier = code; enCours = true; mot = 'Je lis…';
                lireLeResultat(code).then((r) => {
                    enCours = false;
                    if (!r) { mot = 'QR code illisible : demandez à l\'élève de le refaire.'; return; }
                    const { neuf, copieDe } = garder(r);
                    if (neuf) combien++;
                    mot = `${neuf ? '✓' : 'Déjà reçu :'} ${r.prenom} — ${direScore(r)}`
                        + (copieDe ? ` (même travail que ${copieDe})` : '')
                        + (combien ? ` · ${combien} reçu${combien > 1 ? 's' : ''}` : '');
                    try { if (neuf && navigator.vibrate) navigator.vibrate(60); } catch (e) { /* tant pis */ }
                    if (neuf && apres) apres(r);
                });
            }
            return { dire: mot };
        }
    });
}

// --- La liste, à l'écran ------------------------------------------------------

/** Une ligne par élève, une colonne par chose : ce qu'un tableur attend. */
export function pourLeTableur(liste) {
    const lignes = [['Prénom', 'Parcours', 'Date', 'Du premier coup', 'Questions', '%', 'Note', 'À travailler', 'Points forts']];
    for (const r of liste) {
        lignes.push([r.prenom, r.parcours, direQuand(r.quand), r.premier, r.questions, pct(r),
            r.note !== null ? direScore(r) : '', aTravailler(r).map(n => n.nom).join(', '),
            pointsForts(r).map(n => n.nom).join(', ')]);
    }
    return lignes.map(l => l.map(c => String(c).replace(/[\t\n]/g, ' ')).join('\t')).join('\n');
}

export function ouvrirLesResultats() {
    const f = showModal('Résultats reçus par QR code', '<div class="resq-prof" data-resq></div>', { width: '760px' });
    const boite = f.element.querySelector('[data-resq]');
    const ouverts = new Set();
    let aEffacer = false;

    const ligne = (r) => {
        const cle = `${r.id}|${r.prenom}`;
        const faible = aTravailler(r);
        return `<li class="resq-ligne${ouverts.has(cle) ? ' resq-ligne--ouverte' : ''}">
            <button type="button" class="resq-tete" data-resq-cle="${esc(cle)}" aria-expanded="${ouverts.has(cle)}">
                <span class="resq-prenom">${esc(r.prenom)}</span>
                <span class="resq-pct${pct(r) >= 80 ? ' resq-pct--bien' : pct(r) < 50 ? ' resq-pct--bas' : ''}">${esc(direScore(r))}</span>
                <span class="resq-resume">${faible.length ? `À travailler : ${esc(faible.map(n => n.nom).join(', '))}`
        : 'Rien à reprendre'}${pasFini(r) ? ` · pas fini (${esc(pasFini(r))})` : ''}</span>
                <span class="resq-date">${esc(direQuand(r.quand))}</span>
            </button>
            ${r.copieDe ? `<p class="resq-alerte">Même travail que ${esc(r.copieDe)}.</p>` : ''}
            ${ouverts.has(cle) ? `<div class="resq-detail">${detailHtml(r)}
                <button type="button" class="resq-lien" data-resq-retirer="${esc(cle)}">Retirer ce résultat</button></div>` : ''}
        </li>`;
    };

    const peindre = () => {
        const liste = resultatsRecus();
        // LE COMPTE DE « MES CLASSES », DERRIÈRE, SUIT : sans cela il annonçait
        // encore zéro après avoir scanné toute la classe.
        const compte = document.querySelector('[data-resultats-liste]');
        if (compte) compte.textContent = direLaListe(liste.length);
        const parParcours = new Map();
        for (const r of liste) {
            if (!parParcours.has(r.parcours)) parParcours.set(r.parcours, []);
            parParcours.get(r.parcours).push(r);
        }
        boite.innerHTML = `
            <div class="resq-barre-outils">
                ${laCameraEstPossible() ? '<button type="button" class="btn-toggle glass-btn primary active" data-resq-scanner>📷 Scanner</button>' : ''}
                <form class="resq-coller" data-resq-coller>
                    <input class="resq-champ" type="text" aria-label="Lien envoyé par un élève"
                        placeholder="Coller un lien envoyé par un élève" autocomplete="off">
                    <button type="submit" class="btn-toggle glass-btn">Ajouter</button>
                </form>
            </div>
            ${liste.length ? [...parParcours].map(([nom, rs]) => `
                <h4 class="resq-h4">${esc(nom)} <span>${rs.length} élève${rs.length > 1 ? 's' : ''}</span></h4>
                <ul class="resq-liste">${rs.slice().sort((a, b) => a.prenom.localeCompare(b.prenom, 'fr')).map(ligne).join('')}</ul>`).join('')
        : `<p class="resq-vide">Aucun résultat pour l'instant. À la fin d'un parcours ouvert par un lien,
                l'élève touche <b>« Mon résultat »</b>, écrit son prénom et vous montre le QR code.</p>`}
            <div class="resq-pied">
                <p class="resq-mot">Cette liste reste sur cet appareil : rien n'est envoyé au site.
                    Un élève peut truquer un résultat : c'est fait pour suivre un devoir, pas pour noter.</p>
                ${liste.length ? `<div class="resq-pied-actions">
                    <button type="button" class="btn-toggle glass-btn" data-resq-copier>Copier pour le tableur</button>
                    <button type="button" class="btn-toggle glass-btn" data-resq-vider>${aEffacer ? 'Oui, tout effacer' : 'Tout effacer'}</button>
                </div>` : ''}
            </div>`;
        const sur = (sel, g) => { const e = boite.querySelector(sel); if (e) e.onclick = g; };
        sur('[data-resq-scanner]', () => scannerDesResultats(peindre));
        sur('[data-resq-copier]', async () => {
            try {
                await navigator.clipboard.writeText(pourLeTableur(resultatsRecus()));
                showToast('Liste copiée : collez-la dans votre tableur.', 'success');
            } catch (e) { showToast('La copie est refusée par ce navigateur.', 'error'); }
        });
        // DEUX CLICS POUR EFFACER, et pas de fenêtre par-dessus la fenêtre : le
        // bouton change de mot, et reprend le sien si l'on fait autre chose.
        sur('[data-resq-vider]', () => {
            if (!aEffacer) { aEffacer = true; peindre(); return; }
            aEffacer = false; ecrire([]); peindre();
        });
        boite.querySelectorAll('[data-resq-cle]').forEach(b => { b.onclick = () => {
            aEffacer = false;
            const c = b.dataset.resqCle;
            if (ouverts.has(c)) ouverts.delete(c); else ouverts.add(c);
            peindre();
        }; });
        boite.querySelectorAll('[data-resq-retirer]').forEach(b => { b.onclick = () => {
            ecrire(resultatsRecus().filter(r => `${r.id}|${r.prenom}` !== b.dataset.resqRetirer));
            peindre();
        }; });
        boite.querySelector('[data-resq-coller]').onsubmit = async (e) => {
            e.preventDefault();
            const champ = e.target.querySelector('input');
            const r = await lireLeResultat(champ.value);
            if (!r) { showToast('Ce lien n\'est pas un résultat, ou il en manque un morceau.', 'error'); return; }
            const { neuf } = garder(r);
            showToast(neuf ? `Résultat de ${r.prenom} ajouté.` : `Le résultat de ${r.prenom} était déjà là.`, 'success');
            ouverts.add(`${r.id}|${r.prenom}`);
            peindre();
        };
    };
    peindre();
    f.rafraichir = peindre;
    return f;
}
