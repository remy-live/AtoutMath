// « DEMAIN À 8 H 30 » — l'heure d'un direct programmé, dite comme on la dit.
//
// Sorti de ui/parcoursClasses.js (remarque 226) : le direct et Mes classes le
// disent aussi, et un module d'écran ne s'importe pas d'un autre écran sans
// risquer la boucle. Fonction pure.

/** « demain à 8 h 30 », « aujourd'hui à 14 h », « jeudi 19 à 10 h 05 ». */
export function direQuand(secondes, maintenant = Date.now()) {
    const d = new Date(Number(secondes) * 1000);
    const minuit = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const ecart = Math.round((minuit(d) - minuit(new Date(maintenant))) / 86400000);
    const h = `${d.getHours()} h${d.getMinutes() ? ' ' + String(d.getMinutes()).padStart(2, '0') : ''}`;
    if (ecart === 0) return `aujourd'hui à ${h}`;
    if (ecart === 1) return `demain à ${h}`;
    const jour = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'][d.getDay()];
    return `${jour} ${d.getDate()} à ${h}`;
}
