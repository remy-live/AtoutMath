// Une planche PNG des figures, pour les JUGER À L'ŒIL : node tools/tangram/planche.mjs <json {nom: poses}> <image.png> [--plein]
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { place } from './noyau.mjs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [, , src, dst, plein] = process.argv;
const F = JSON.parse(readFileSync(src, 'utf8'));
const COUL = { grand1:'#ef4444', grand2:'#f97316', moyen:'#22c55e', parallelo:'#a855f7', carre:'#eab308', petit1:'#3b82f6', petit2:'#06b6d4' };
const vues = Object.entries(F).map(([nom, poses]) => { const P = poses.map(p => [p[0], place(...p)]); const a = P.flatMap(p => p[1]);
  const x0=Math.min(...a.map(p=>p[0])),x1=Math.max(...a.map(p=>p[0])),y0=Math.min(...a.map(p=>p[1])),y1=Math.max(...a.map(p=>p[1])); const c=Math.max(x1-x0,y1-y0,12)+1;
  return `<div><svg viewBox="${(x0+x1-c)/2} ${(y0+y1-c)/2} ${c} ${c}">${P.map(([id,s])=>`<polygon points="${s.map(p=>p.join()).join(' ')}" fill="${plein?'#334':COUL[id]}" stroke="${plein?'#334':'#222'}" stroke-width=".08"/>`).join('')}</svg><b>${nom}</b></div>`; }).join('');
const nav = await chromium.launch(); const page = await nav.newPage({ viewport: { width: 1500, height: 400 } });
await page.setContent(`<style>body{margin:8px;display:grid;grid-template-columns:repeat(12,1fr);gap:6px;font:13px sans-serif;text-align:center}div{border:1px solid #ccc}svg{width:100%;height:104px;display:block}</style>${vues}`);
await page.screenshot({ path: dst, fullPage: true }); await nav.close();
