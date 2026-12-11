// LE CHAT GÉOMÈTRE NE SE FIGE PLUS QUAND ON SORT UN BLOC D'UNE BOUCLE —
// remarque 164. Rémy : « un élève met des blocs dans une boucle, le jette ça
// plante. Ça a planté que lors des boucles ».
//
// MESURÉ AVANT CORRECTION : on pose une boucle, deux « avancer » dedans, on sort
// le second pour le poser sous la boucle — « geste : FIGÉE », « page : NE
// RÉPOND PLUS ». L'appui partait vers la pièce ET vers sa boucle.
//
//   node tools/sondeChatBoucle.mjs      (sort en 1 si la page se fige)
import { ouvrirSonde } from './sonde.mjs';
const s = await ouvrirSonde({ largeur: 1300, hauteur: 900 });
await s.identifier();
await s.ouvrirExercice('geo-chat-libre');
await s.page.waitForTimeout(1200);
const p = s.page;
const pal = async (mot) => { const h = await p.evaluateHandle((m) => [...document.querySelectorAll('.sc-pal-piece')].find(b => b.textContent.includes(m)), mot); const b = await h.asElement().boundingBox(); return { x: b.x + 25, y: b.y + b.height / 2 }; };
const pieces = () => p.evaluate(() => [...document.querySelectorAll('.sc-atelier .sc-piece--vive')].map(g => { const r = g.querySelector('.sc-piece-forme').getBoundingClientRect(); const t = g.querySelector('.sc-piece-texte'); return { t: t && t.textContent, x: r.x, y: r.y }; }));
const glisser = async (de, vers) => { await p.mouse.move(de.x, de.y); await p.mouse.down(); for (let i = 1; i <= 12; i++) await p.mouse.move(de.x + (vers.x - de.x) * i / 12, de.y + (vers.y - de.y) * i / 12); await p.mouse.up(); await p.waitForTimeout(350); };
const rep = await pal('répéter'); await p.mouse.click(rep.x, rep.y); await p.waitForTimeout(300);
for (let i = 0; i < 2; i++) { const av = await pal('avancer'); const b = (await pieces()).find(x => x.t.startsWith('répéter')); await glisser(av, { x: b.x + 30, y: b.y + 50 }); }
let ps = await pieces(); console.log('avant', ps.map(x => `${x.t}@${Math.round(x.x)},${Math.round(x.y)}`).join(' | '));
// on sort le 2e avancer de la boucle et on le pose juste SOUS la boucle (geste courant)
const second = ps.filter(x => x.t.startsWith('avancer'))[1];
const boucle = ps.find(x => x.t.startsWith('répéter'));
const r = await Promise.race([
  glisser({ x: second.x + 20, y: second.y + 12 }, { x: boucle.x + 20, y: second.y + 120 }).then(() => 'ok'),
  new Promise(res => setTimeout(() => res('FIGÉE'), 8000))]);
console.log('geste :', r);
const vivante = await Promise.race([p.evaluate(() => 1).then(() => 'répond'), new Promise(res => setTimeout(() => res('NE RÉPOND PLUS'), 5000))]);
console.log('page :', vivante);
if (vivante === 'répond') { ps = await pieces(); console.log('après', ps.map(x => `${x.t}@${Math.round(x.x)},${Math.round(x.y)}`).join(' | ')); }
// ET JETER UN BLOC DE LA BOUCLE N'EMPORTE PAS LA BOUCLE.
let garde = false;
if (vivante === 'répond') {
    ps = await pieces();
    const dedans = ps.filter(x => x.t.startsWith('avancer'))[0];
    const palR = await p.evaluate(() => { const r = document.querySelector('.sc-palette').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await glisser({ x: dedans.x + 20, y: dedans.y + 12 }, palR);
    await p.waitForTimeout(400);
    garde = (await pieces()).some(x => x.t.startsWith('répéter'));
    console.log('la boucle reste quand on jette son bloc :', garde ? 'oui' : 'NON');
}
console.log('erreurs', JSON.stringify(s.erreurs).slice(0, 400));
const bon = r === 'ok' && vivante === 'répond' && garde && !s.erreurs.length;
console.log(bon ? 'TOUT TIENT' : 'DÉFAUT');
await s.fermer().catch(() => {}); process.exit(bon ? 0 : 1);
