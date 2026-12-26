// CE QUE L'APPAREIL SAIT FAIRE — la liseuse par son application, l'ordinateur par son navigateur, et le reste du banc n'en sait rien.
//
// Dans l'application Android, c'est `window.Pont` qui répond (tools/banc-apk/…/Activite.java) : il choisit les fichiers, les range, dessine
// les pages du PDF avec le moteur d'Android — un livre de 60 Mo passe alors sans être chargé en mémoire — et ouvre le menu « Partager ».
const P = window.Pont || null;
export const surAndroid = !!P;

/** Le menu « Partager » de l'appareil, ou à défaut un téléchargement. Rend le mot à dire ensuite. */
export async function partager(nom, mime, octets, texte = '') {
    if (P) { envoyerAuPont(nom, octets); P.partager(mime, texte); return ''; }
    const f = new File([octets], nom, { type: mime });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: nom }); return ''; } catch (e) { if (e.name === 'AbortError') return ''; } }
    return enregistrer(nom, mime, octets);
}
export async function enregistrer(nom, mime, octets) {
    if (P) { envoyerAuPont(nom, octets); P.enregistrer(mime); return ''; }
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob([octets], { type: mime })); a.href = u; a.download = nom; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
    return `« ${nom} » est dans tes téléchargements.`;
}
export async function copier(texte) {
    if (P) { P.copier(texte); return true; }
    try { await navigator.clipboard.writeText(texte); return true; } catch (e) { return false; }
}
/** Par morceaux : une chaîne de vingt mégaoctets d'un coup fait tomber le pont sur une petite machine. */
function envoyerAuPont(nom, octets) {
    P.debut(nom); const u = octets instanceof Uint8Array ? octets : new Uint8Array(octets), M = 196608;
    for (let i = 0; i < u.length; i += M) { let s = ''; const v = u.subarray(i, i + M); for (let k = 0; k < v.length; k += 8192) s += String.fromCharCode.apply(null, v.subarray(k, k + 8192)); P.morceau(btoa(s)); }
}
/** Pendant la lecture, les boutons de volume tournent les pages : beaucoup de liseuses n'ont que ceux-là. */
export const enLecture = (oui) => { if (P) P.lecture(!!oui); };
export const choisir = () => P.choisir();
export const oublier = (id) => { if (P) P.oublier(id); };
export const pagesDe = (id) => P.pages(id);
