// « MON RÉSULTAT » — l'élève sans compte montre ce qu'il a fait (remarque 254).
//
// RÉMY : « À la fin, l'élève tape son prénom et un QR code s'affiche. Tu le
// scannes avec ta tablette […]. De chez lui, il peut t'envoyer un lien à la
// place. »
//
// L'ÉLÈVE QUI A UN COMPTE N'EN A PAS BESOIN : son professeur voit déjà tout, et
// un QR code de plus lui ferait croire que non. Le bouton n'est donc posé que
// pour les autres — voir `boutonResultat` dans ui/reportUI.js.
//
// RIEN NE PART TOUT SEUL. C'est lui qui montre, ou qui envoie ; l'écran le dit,
// parce qu'un enfant à qui l'on demande son prénom a le droit de savoir où il va.

import { showModal, showToast } from './modal.js';
import { qrcodeSVG } from '../core/qrcode.js';
import { propre, resultatDuBilan, coderLeResultat, adresseDuResultat } from '../core/resultat.js';

const CLE = 'atoutmath-prenom';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Son prénom de la dernière fois : on ne le redemande pas à chaque parcours. */
function prenomConnu() {
    try { return propre(localStorage.getItem(CLE), 24); } catch (e) { return ''; }
}

export function ouvrirMonResultat(bilan) {
    // LA DATE DU TRAVAIL, pas celle du QR code : un bilan rouvert trois jours
    // plus tard ne se fait pas passer pour le travail d'aujourd'hui.
    const quand = bilan.finiLe || Date.now();
    const fenetre = showModal('Mon résultat', '<div class="resq-eleve" data-resq></div>', { width: '430px' });
    const boite = fenetre.element.querySelector('[data-resq]');

    const demander = (valeur) => {
        boite.innerHTML = `
            <form class="resq-form">
                <label class="resq-label" for="resq-prenom">Écris ton prénom</label>
                <input id="resq-prenom" class="resq-champ" type="text" maxlength="24" autocomplete="off"
                    spellcheck="false" value="${esc(valeur)}" placeholder="Prénom">
                <button type="submit" class="btn-toggle glass-btn primary active resq-fort">Faire mon QR code</button>
                <p class="resq-mot">Ton professeur saura que c'est toi. Rien ne part tout seul :
                    c'est toi qui montres le code.</p>
            </form>`;
        const champ = boite.querySelector('#resq-prenom');
        champ.focus();
        boite.querySelector('form').onsubmit = (e) => {
            e.preventDefault();
            const prenom = propre(champ.value, 24);
            if (!prenom) { champ.classList.add('resq-champ--vide'); champ.focus(); return; }
            try { localStorage.setItem(CLE, prenom); } catch (err) { /* on le redemandera */ }
            montrer(prenom);
        };
    };

    const montrer = async (prenom) => {
        const lien = adresseDuResultat(await coderLeResultat(
            resultatDuBilan(bilan, { prenom, quand, avancement: bilan.avancement })));
        boite.innerHTML = `
            <p class="resq-qui"><b>${esc(prenom)}</b>
                <button type="button" class="resq-lien" data-resq-changer>Changer</button></p>
            <div class="resq-qr">${qrcodeSVG(lien, { titre: `Le résultat de ${prenom}` })}</div>
            <p class="resq-mot"><b>Montre ce code à ton professeur.</b> Il verra ton score,
                tes points forts et ce qu'il te reste à travailler.</p>
            <button type="button" class="btn-toggle glass-btn active resq-fort" data-resq-envoyer>Je suis chez moi : envoyer le lien</button>`;
        boite.querySelector('[data-resq-changer]').onclick = () => demander(prenom);
        boite.querySelector('[data-resq-envoyer]').onclick = async () => {
            // LE PARTAGE DU TÉLÉPHONE D'ABORD : il propose la messagerie de
            // l'élève. Là où il n'existe pas (un ordinateur), on copie.
            if (navigator.share) {
                try { await navigator.share({ title: `Le résultat de ${prenom}`, url: lien }); return; }
                catch (err) { if (err && err.name === 'AbortError') return; }
            }
            try {
                await navigator.clipboard.writeText(lien);
                showToast('Lien copié : colle-le dans un message à ton professeur.', 'success');
            } catch (err) {
                // NI PARTAGE NI PRESSE-PAPIERS (une tablette d'école) : on
                // montre le lien, il se sélectionne d'un doigt.
                const champ = document.createElement('input');
                champ.className = 'resq-champ'; champ.readOnly = true; champ.value = lien;
                boite.appendChild(champ); champ.select();
            }
        };
    };

    const connu = prenomConnu();
    if (connu) montrer(connu); else demander('');
    return fenetre;
}
