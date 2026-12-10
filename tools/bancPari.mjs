// LE BANC DU PARI — remarques 156 et 159, sans écran.
//
// Les cinq gestes d'élève du banc de l'eau, joués sur chaque triangle du pari
// (les angles de `ANGLES_PARI`) : la figure se retourne, se pose sur sa pente,
// et quand l'eau ne bouge plus depuis quatre secondes l'élève suit l'indice.
// L'eau a-t-elle fini (`finDeVerse`) — seule, avec l'indice, ou jamais ? Et
// ce qui reste ou ce qui manque est-il bien le compte (BC² − 25) ?
//
// À refaire avec `tools/bancLiquide.mjs` avant de toucher un réglage de la
// simulation (les goulots, `RAIDEUR`, `TAILLE`, `PLAFOND`, `SEUIL_PLEIN`).
//
//   node tools/bancPari.mjs [angle]      # ≈ 1 min
//
// Dernière mesure : remarque 159 (docs/remarques-2026-10-15.md).

import { creerBassin, geometrieLiquide, ANGLES_PARI, finDeVerse, carreaux } from '../js/core/pythagoreLiquide.js';
const DEG = Math.PI / 180, H = 1 / 360;
const GESTES = [[-9, 1, 0], [15, 1, 0], [-30, 1, 0], [25, 2, 0], [-9, 3, 0]];
const angles = process.argv[2] ? [Number(process.argv[2])] : ANGLES_PARI;
for (const angle of angles) {
  const geo = geometrieLiquide(angle);
  let seuls = 0, guides = 0, rates = 0; const lignes = [];
  for (const [fin, duree, tient] of GESTES) {
    const b = creerBassin({ angle, graine: 3 });
    const P = geo.THETA_PLEIN, c1 = P + Math.PI + fin * DEG; let theta = P, fait = null, cible = geo.THETA_VIDE, guide = 0, calme = 0, avant = '';
    for (let im = 0; im < 60 * 45 && fait === null; im++) {
      const t = im / 60, dt = 1 / 60;
      if (t < duree) theta = P + (c1 - P) * t / duree; else if (t < duree + tient) theta = c1; else theta += (cible - theta) * Math.min(1, dt * 4);
      for (let s = 0; s < 6; s++) b.pas(theta, H);
      const r = b.remplissage(theta);
      if (finDeVerse(r, geo)) { fait = t; break; }
      const c = carreaux(r, geo), dit = `${c.a} ${c.b} ${c.c}`;
      calme = dit === avant ? calme + dt : 0; avant = dit;
      if (calme > 4 && t > duree + tient + 2 && guide < 3) {
        guide++; calme = 0;
        const versA = c.a >= 9 ? false : c.b >= 16 ? true : c.a / 9 <= c.b / 16;
        cible = P + Math.PI + (versA ? 25 : -25) * DEG;
      }
    }
    if (fait === null) rates++; else if (guide) guides++; else seuls++;
    lignes.push(`  ${String(fin).padStart(3)}° en ${duree} s → ${fait === null ? 'PAS FINI' : (guide ? `indice ×${guide}, ` : 'seul, ') + fait.toFixed(1) + ' s'} ${JSON.stringify(carreaux(b.remplissage(theta), geo))}`);
  }
  console.log(`angle ${angle.toFixed(1)}° (${geo.cas}, ${geo.CARREAUX.c} carreaux) : ${seuls} seuls, ${guides} avec l'indice, ${rates} pas finis`);
  console.log(lignes.join('\n'));
}
