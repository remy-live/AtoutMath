// LE BANC DE L'EAU DE PYTHAGORE — remarque 154, sans écran.
//
// Seize gestes d'élève (deux graines × huit façons de retourner la figure :
// vite ou lentement, penchée d'un côté ou de l'autre, tenue ou lâchée), joués
// sur le module pur. La figure lâchée se pose sur sa pente, comme dans la
// vue ; quand l'eau ne bouge plus depuis quatre secondes, l'élève fait ce que
// dit l'indice : pencher vers le carré qui n'est pas plein.
//
// C'est la mesure à refaire avant de toucher un réglage de la simulation
// (`RAIDEUR`, `TAILLE`, `PLAFOND`, `SEUIL_PLEIN`, les goulots) : chacun a été
// choisi sur elle, et un réglage qui fait gagner un geste en perd souvent
// deux autres.
//
//   node tools/bancLiquide.mjs           # ≈ 3 min
//
// Mesure de la v1387 : 10 seuls + 6 avec l'indice sur 16 ; seul, rempli en
// 8,6 à 9,7 s. Dernière (v1391, goulots de 4,5 à 4, remarque 159) : toujours
// 10 + 6, les mêmes gestes ; seul en 9,8 à 10,4 s, avec l'indice en 13,9 à 15,6.

import {
    creerBassin, THETA_PLEIN, THETA_VIDE, estRempli, carreaux
} from '../js/core/pythagoreLiquide.js';

const DEG = Math.PI / 180, H = 1 / 360;
const GESTES = [
    // [pente finale, durée du retournement (s), tenue avant de lâcher (s)]
    [-9, 1, 0], [15, 1, 0], [-30, 1, 0], [25, 2, 0], [-25, 2, 1], [20, 1.5, 2], [0, 1, 0], [-9, 3, 0]
];

let total = 0, seuls = 0, guides = 0, rates = 0;
for (const graine of [3, 8]) {
    for (const [fin, duree, tient] of GESTES) {
        const b = creerBassin({ graine });
        total++;
        const c1 = THETA_PLEIN + Math.PI + fin * DEG;
        let theta = THETA_PLEIN, fait = null, cible = THETA_VIDE, guide = false, calme = 0, avant = '';
        for (let im = 0; im < 60 * 40 && fait === null; im++) {
            const t = im / 60, dt = 1 / 60;
            if (t < duree) theta = THETA_PLEIN + (c1 - THETA_PLEIN) * t / duree;
            else if (t < duree + tient) theta = c1;
            else theta += (cible - theta) * Math.min(1, dt * 4);
            for (let s = 0; s < 6; s++) b.pas(theta, H);
            const r = b.remplissage(theta);
            if (estRempli(r)) { fait = t; break; }
            const c = carreaux(r), dit = `${c.a} ${c.b} ${c.c}`;
            calme = dit === avant ? calme + dt : 0;
            avant = dit;
            if (!guide && t > duree + tient + 2 && calme > 4) {
                guide = true;
                cible = THETA_PLEIN + Math.PI + (c.a < 9 ? 25 : -25) * DEG;
            }
        }
        if (fait === null) rates++;
        else if (guide) guides++;
        else seuls++;
        console.log(`graine ${graine} · ${String(fin).padStart(3)}° en ${duree} s, tenue ${tient} s → `
            + (fait === null ? 'PAS REMPLI' : `${guide ? 'avec l\'indice' : 'seul'}, ${fait.toFixed(1)} s`)
            + `  ${JSON.stringify(b.compter(theta))}`);
    }
}
console.log(`\n${seuls} seuls + ${guides} avec l'indice sur ${total}${rates ? ` — ${rates} PAS REMPLIS` : ''}`);
process.exit(rates ? 1 : 0);
