// Géométrie, solveur, langage de pose. s = 2√2.
export const R2 = Math.SQRT2, S = 2 * R2;
export const BASE = {
  grand1: [[0,0],[8,0],[4,4]], grand2: [[0,0],[8,0],[4,4]], moyen: [[0,0],[0,4],[4,4]],
  parallelo: [[0,0],[2,2],[2,6],[0,4]], carre: [[2,0],[4,2],[2,4],[0,2]],
  petit1: [[0,0],[2,2],[0,4]], petit2: [[0,0],[2,2],[0,4]]
};
const rot = (P, h) => { const c = Math.cos(h*Math.PI/4), n = Math.sin(h*Math.PI/4); return P.map(([x,y]) => [x*c-y*n, x*n+y*c]); };
export const place = (id,h,f,dx,dy) => rot(f ? BASE[id].map(([x,y])=>[-x,y]) : BASE[id], h).map(([x,y])=>[x+dx,y+dy]);
export const dedans = (poly,x,y) => { let ok=false; for (let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j]; if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi) ok=!ok;} return ok; };
// --- solveur sur la grille A (carreau de 2, quarts d'aire 1)
const QC = [[1,1/3],[5/3,1],[1,5/3],[1/3,1]]; // N E S W, centres
export function resoudre(cellules) { // Set de 'i,j,q'
  const idx = new Map([...cellules].map((c,k)=>[c,k])); if (idx.size!==64) return {erreur:'aire '+idx.size};
  let i0=99,i1=-99,j0=99,j1=-99; for (const c of idx.keys()){const [i,j]=c.split(',').map(Number);i0=Math.min(i0,i);i1=Math.max(i1,i);j0=Math.min(j0,j);j1=Math.max(j1,j);}
  const poses = {};
  for (const id of ['grand1','moyen','parallelo','carre','petit1']) { poses[id]=[]; const vus=new Set();
    for (const f of id==='parallelo'?[0,1]:[0]) for (let q=0;q<4;q++) {
      const b=place(id,q*2,f,0,0).map(p=>p.map(v=>Math.round(v)));
      for (let i=i0-5;i<=i1+5;i++) for (let j=j0-5;j<=j1+5;j++) {
        const P=b.map(([x,y])=>[x+2*i,y+2*j]); const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);
        let m=0n, ok=true;
        for (let a=Math.min(...xs)/2; ok&&a<Math.max(...xs)/2;a++) for (let c=Math.min(...ys)/2;ok&&c<Math.max(...ys)/2;c++) for (let k=0;k<4;k++) if (dedans(P,2*a+QC[k][0]+.001,2*c+QC[k][1]+.0007)) { const n=idx.get(`${a},${c},${k}`); if(n===undefined){ok=false;break;} m|=1n<<BigInt(n); }
        if (ok&&m&&!vus.has(m)) { vus.add(m); poses[id].push([m,[id,q*2,f,2*i,2*j]]); } } } }
  const tout=(1n<<64n)-1n, sol=[]; const ordre=['grand1','grand2','moyen','parallelo','carre','petit1','petit2'];
  let n=0;
  const va=(k,m,min)=>{ if(k===7){ if(m===tout) {n++; if(!sol.length) sol.push(...pris.slice());} return; }
    if (n>400) return; const id=ordre[k], L=poses[id==='grand2'?'grand1':id==='petit2'?'petit1':id];
    for (let a=(id==='grand2'||id==='petit2')?min:0;a<L.length;a++) { if (L[a][0]&m) continue; pris[k]=[id,...L[a][1].slice(1)]; va(k+1,m|L[a][0],a+1); } };
  const pris=[]; va(0,0n,0); return {n, sol};
}
const CH = {'█':[1,1,1,1],'◢':[0,1,1,0],'◣':[0,0,1,1],'◤':[1,0,0,1],'◥':[1,1,0,0],'^':[1,0,0,0],'>':[0,1,0,0],'v':[0,0,1,0],'<':[0,0,0,1],'.':[0,0,0,0],' ':[0,0,0,0],'A':[0,1,1,1],'V':[1,1,0,1],'D':[1,0,1,1],'C':[1,1,1,0]};
export function dessinA(lignes) { const s=new Set(); lignes.forEach((l,j)=>[...l].forEach((c,i)=>CH[c].forEach((v,k)=>{if(v)s.add(`${i},${j},${k}`);}))); return s; }
// dessin sur la grille B (carreau de s) : tourné de −45° pour tomber sur la grille A
export function dessinB(lignes) { const s=new Set(); const N=40;
  for (let i=-N;i<N;i++) for (let j=-N;j<N;j++) for (let k=0;k<4;k++) { const x=2*i+QC[k][0]+.001,y=2*j+QC[k][1]+.0007; const [[X,Y]]=rot([[x,y]],1); const a=Math.floor(X/S),b=Math.floor(Y/S); const c=lignes[b]&&[...lignes[b]][a]; if(!c) continue; const u=X/S-a-.5,v=Y/S-b-.5; const q=Math.abs(u)>Math.abs(v)?(u>0?1:3):(v>0?2:0); if(CH[c][q]) s.add(`${i},${j},${k}`);} return s; }
export const tournerFigure = (P,h) => P.map(([id,k,f,dx,dy])=>{ const [[x,y]]=rot([[dx,dy]],h); return [id,(k+h+8)%8,f,x,y]; });
// --- langage de pose
const G='◤▲◥▶◢▼◣◀';
const canon = { tri:(L)=>[[0,0],[L,0],[0,L]], carre:[[0,0],[S,0],[S,S],[0,S]], P:[[0,0],[4,0],[6,2],[2,2]], Q:[[0,0],[-4,0],[-6,2],[-2,2]] };
const NOM={G:'grand1',H:'grand2',M:'moyen',C:'carre',P:'parallelo',Q:'parallelo',p:'petit1',q:'petit2'};
const LEG={G:2*S,H:2*S,M:4,p:S,q:S};
export function lire(txt) { const pts={}, out=[];
  for (const bout of txt.split(/\s+/).filter(Boolean)) {
    const m=/^([GHMCPQpq])(.)([A-D]{1,2})@(.+)$/u.exec(bout); if(!m) throw new Error('illisible : '+bout);
    const [,L,g,anc,cible]=m;
    let P; if('PQ'.includes(L)) P=rot(canon[L],+g); else if(L==='C') P=rot(canon.carre,g==='◆'?1:0); else { const k=G.indexOf(g); if(k<0) throw new Error(bout); P=rot(canon.tri(LEG[L]),k); }
    const pt=(P,a)=>{const v=[...a].map(c=>P['ABCD'.indexOf(c)]); return [v.reduce((s,p)=>s+p[0],0)/v.length,v.reduce((s,p)=>s+p[1],0)/v.length];};
    const nb=(t)=>[...t.matchAll(/([+-]?)(\d*\.?\d*)(s?)/g)].filter(x=>x[0]).reduce((s,x)=>s+(x[1]==='-'?-1:1)*(x[2]===''?1:+x[2])*(x[3]?S:1),0);
    let c; const mm=/^([GHMCPQpq])\.([A-D]{1,2})(?:([+-][^,]*|0),(.+))?$/.exec(cible);
    if(mm){ const k=mm[1]==='Q'?'P':mm[1]; if(!pts[k]) throw new Error(bout+' : pas encore posé'); c=pt(pts[k],mm[2]); if(mm[3]) c=[c[0]+nb(mm[3]),c[1]+nb(mm[4])]; } else c=cible.split(',').map(nb);
    const a=pt(P,anc); const F=P.map(([x,y])=>[x-a[0]+c[0],y-a[1]+c[1]]); pts[L==='Q'?'P':L]=F;
    // retrouver la pose [id,h,f,dx,dy] qui donne ce polygone
    const id=NOM[L]; let t=null;
    for (const f of id==='parallelo'?[0,1]:[0]) for(let h=0;h<8&&!t;h++){ const Z=place(id,h,f,0,0); const cz=[0,1].map(i=>Z.reduce((s,p)=>s+p[i],0)/Z.length), cf=[0,1].map(i=>F.reduce((s,p)=>s+p[i],0)/F.length); const d=[cf[0]-cz[0],cf[1]-cz[1]]; if(Z.every(z=>F.some(q=>Math.hypot(z[0]+d[0]-q[0],z[1]+d[1]-q[1])<1e-6))) t=[id,h,f,d[0],d[1]]; }
    if(!t) throw new Error('pose introuvable '+bout); out.push(t); }
  return out; }
// --- contrôle : chevauchement par échantillons
export function chevauche(polys) { const all=polys.flat(); const b=[0,1].map(i=>[Math.min(...all.map(p=>p[i])),Math.max(...all.map(p=>p[i]))]); const w=[]; let n=0; for(let x=b[0][0]+.03;x<b[0][1];x+=.11)for(let y=b[1][0]+.03;y<b[1][1];y+=.11){const d=polys.map((p,i)=>dedans(p,x,y)?i:-1).filter(i=>i>=0); if(d.length>1){n++; const k=d.join('-'); if(!w.includes(k))w.push(k);} } return n>6?`${n*.0121|0}u² (${w})`:''; }

// --- CHERCHER UNE FIGURE À PARTIR D'UN CROQUIS : ce qui DOIT être couvert, ce qui PEUT l'être.
// On rend toutes les silhouettes possibles (jusqu'à `max`), sans doublon.
export function chercher(doit, peut, max = 30, budget = 3e6) {
  const tout = new Set([...doit, ...peut]); const cells = [...tout]; const idx = new Map(cells.map((c, k) => [c, k]));
  let i0=99,i1=-99,j0=99,j1=-99; for (const c of cells){const [i,j]=c.split(',').map(Number);i0=Math.min(i0,i);i1=Math.max(i1,i);j0=Math.min(j0,j);j1=Math.max(j1,j);}
  const types = ['grand1','moyen','parallelo','carre','petit1'], stock0 = [2,1,1,1,2], tail=[16,8,8,8,4]; const poses = []; const par = cells.map(() => []);
  types.forEach((id, t) => { const vus = new Set();
    for (const f of id==='parallelo'?[0,1]:[0]) for (let q=0;q<4;q++) { const b=place(id,q*2,f,0,0).map(p=>p.map(v=>Math.round(v)));
      for (let i=i0-5;i<=i1+5;i++) for (let j=j0-5;j<=j1+5;j++) { const P=b.map(([x,y])=>[x+2*i,y+2*j]); const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]); let m=0n,ok=true; const l=[];
        for (let a=Math.min(...xs)/2;ok&&a<Math.max(...xs)/2;a++) for(let c=Math.min(...ys)/2;ok&&c<Math.max(...ys)/2;c++) for(let k=0;k<4;k++) if(dedans(P,2*a+QC[k][0]+.001,2*c+QC[k][1]+.0007)){const n=idx.get(`${a},${c},${k}`); if(n===undefined){ok=false;break;} m|=1n<<BigInt(n); l.push(n);}
        if(ok&&m&&!vus.has(m)){vus.add(m); const p={t,m,pose:[id,q*2,f,2*i,2*j]}; poses.push(p); l.forEach(n=>par[n].push(p));} } } });
  let D=0n; for (const c of doit) D|=1n<<BigInt(idx.get(c));
  const sols=new Map(); let essais=0; const pris=[]; const stock=stock0.slice();
  const va=(m,reste)=>{ if(sols.size>=max||++essais>budget) return; if(reste===0){ if((m&D)===D&&!sols.has(m)) sols.set(m,pris.slice()); return; }
    const manque=D&~m; let L=poses; if(manque){ let c=0; let z=manque; while(!(z&1n)){z>>=1n;c++;} L=par[c]; }
    for(const p of L){ if(!stock[p.t]||(p.m&m)) continue; stock[p.t]--; pris.push(p); va(m|p.m,reste-tail[p.t]); pris.pop(); stock[p.t]++; } };
  va(0n,64);
  return [...sols.values()].map(l=>{ const nb={}; return l.map(p=>{ const [id,...r]=p.pose; nb[id]=(nb[id]||0)+1; const nom=nb[id]===2?(id==='grand1'?'grand2':'petit2'):id; return [nom,...r]; }); });
}

// --- LE CROQUIS D'ABORD : les silhouettes possibles les plus PROCHES d'un croquis (de n'importe quelle aire).
// Séparation et évaluation : on ne garde que ce qui s'écarte le moins du croquis.
export function proches(ideal, { max = 6, ms = 4000, marge = 1 } = {}) {
  const I = new Set(ideal); const large = new Set(I);
  for (const c of I) { const [i,j,k]=c.split(',').map(Number); for (let l=0;l<4;l++) large.add(`${i},${j},${l}`); if(marge){ const v=[[0,-1],[1,0],[0,1],[-1,0]][k]; for(let l=0;l<4;l++) large.add(`${i+v[0]},${j+v[1]},${l}`);} }
  const cells=[...large]; const idx=new Map(cells.map((c,k)=>[c,k])); const poidsCell=cells.map(c=>I.has(c)?1:0);
  const types=['grand1','moyen','parallelo','carre','petit1'], tail=[16,8,8,8,4]; const P=types.map(()=>[]);
  let i0=99,i1=-99,j0=99,j1=-99; for (const c of cells){const [i,j]=c.split(',').map(Number);i0=Math.min(i0,i);i1=Math.max(i1,i);j0=Math.min(j0,j);j1=Math.max(j1,j);}
  types.forEach((id,t)=>{ const vus=new Set(); for(const f of id==='parallelo'?[0,1]:[0]) for(let q=0;q<4;q++){ const b=place(id,q*2,f,0,0).map(p=>p.map(v=>Math.round(v)));
    for(let i=i0-5;i<=i1+5;i++) for(let j=j0-5;j<=j1+5;j++){ const pp=b.map(([x,y])=>[x+2*i,y+2*j]); const xs=pp.map(p=>p[0]),ys=pp.map(p=>p[1]); let m=0n,ok=true,g=0;
      for(let a=Math.min(...xs)/2;ok&&a<Math.max(...xs)/2;a++) for(let c=Math.min(...ys)/2;ok&&c<Math.max(...ys)/2;c++) for(let k=0;k<4;k++) if(dedans(pp,2*a+QC[k][0]+.001,2*c+QC[k][1]+.0007)){const n=idx.get(`${a},${c},${k}`); if(n===undefined){ok=false;break;} m|=1n<<BigInt(n); g+=poidsCell[n];}
      if(ok&&m&&!vus.has(m)){vus.add(m); P[t].push({m,g,pose:[id,q*2,f,2*i,2*j]});} } } P[t].sort((a,b)=>b.g-a.g); });
  // ordre : les deux grands, puis moyen, parallélogramme, carré, les petits ; borne = tout le reste tombe dans le croquis
  const ordre=[0,0,1,2,3,4,4]; const reste=[64,48,32,24,16,8,4,0]; const garde=[]; let seuil=-1; const fin=Date.now()+ms; const vues=new Set(); const pris=[];
  let n=0; const va=(k,m,g,dep)=>{ if((++n&1023)===0&&Date.now()>fin) return true; if(k===7){ if(vues.has(m)) return; vues.add(m); garde.push({m,g,l:pris.slice()}); garde.sort((a,b)=>b.g-a.g); if(garde.length>max){garde.pop(); seuil=garde[max-1].g;} return; }
    const L=P[ordre[k]]; for(let a=(k===1||k===6)?dep:0;a<L.length;a++){ const p=L[a]; if(g+p.g+reste[k+1]<=seuil) break; if(p.m&m) continue; pris.push(p); if(va(k+1,m|p.m,g+p.g,a+1)) {pris.pop(); return true;} pris.pop(); } };
  va(0,0n,0,0);
  return garde.map(({g,l})=>{ const nb={}; return { g, poses:l.map(p=>{ const [id,...r]=p.pose; nb[id]=(nb[id]||0)+1; return [nb[id]===2?(id==='grand1'?'grand2':'petit2'):id,...r]; }) }; });
}
