// LE SOLVEUR DU MOT SECRET — il ne reçoit que ce qui est DESSINÉ.
//
// Il n'importe aucun générateur : il refait chaque mécanisme autrement (il suit
// le labyrinthe, essaie les chiffres, colorie la grille) à partir de `vd`, `vm`,
// `vf` et des gommettes. S'il retrouve le mot, un élève peut le retrouver ; et
// il jette dès qu'une étape a deux réponses possibles.

import { TRACES, CH35 } from '../js/core/motSecret/debuts.js';
import { PIX } from '../js/core/motSecret/fins.js';

const X = { TRACES, CH35, PIX };
const AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const seul=(l,q)=>{if(l.length!==1)throw Error(q+' : '+l.length+' solutions '+JSON.stringify(l));return l[0];},C9=[1,2,3,4,5,6,7,8,9],d2=[0,...C9];
const vals=(K,f,q)=>Array.from({length:K},(_,i)=>seul(C9.concat(10,11,12,13,14,15).filter(v=>f(v,i)),q+i));
const D = {
 laby:V=>V.map(L=>{const pr={[L.a]:-1},f=[L.a],S=new Set(L.ouv);while(f.length){const k=f.shift();for(const n of [k-1,k+1,k-7,k+7])if(S.has(k<n?k+'-'+n:n+'-'+k)&&!(n in pr)){pr[n]=k;f.push(n);}}const c=new Set();let k=L.b;while(k!==-1){c.add(k);k=pr[k];}
   return seul([2,3,4,5,6,7,8,9].filter(v=>{const t=X.TRACES[v],s=new Set();for(let i=0;i<t.length-1;i++){const [a,b]=t[i],[x,y]=t[i+1];for(let u=Math.min(a,x);u<=Math.max(a,x);u++)for(let w=Math.min(b,y);w<=Math.max(b,y);w++)s.add(w*7+u);}return s.size===c.size&&[...s].every(q=>c.has(q));}),'laby');}),
 points:V=>V.map(L=>{const s=[...L].sort((a,b)=>a[2]-b[2]);if(new Set(L.map(q=>q[2])).size<L.length)throw Error('égalité');const S=s.map(q=>[q[0],q[1]]);const F={'0,0.6':2,'0,0':S.length===3?7:3,'1.5,4':4,'2,0':5,'1.9,0':6,'1.6,1.4':9};return F[S[0].join()];}),
 pixels:V=>V.G.map(G=>{const n=V.oui,m=V.non,R=[x=>x%2===0,x=>x%3===0,x=>x%7===0,x=>{for(let i=2;i<x;i++)if(x%i===0)return false;return x>1;}].filter(f=>n.every(f)&&!m.some(f));const f=seul(R,'règle'),s=G.map(x=>f(x)?1:0).join('');return +seul(Object.keys(X.CH35).filter(k=>X.CH35[k]===s),'chiffre');}),
 balances:V=>brute(4,V.map(e=>v=>{const s=l=>l.reduce((a,q)=>a+(q.m||v[q.k]),0);return s(e.G)===s(e.D);})),
 images:V=>brute(5,V.map(q=>v=>eval(q.l.map(k=>typeof k==='number'?v[k]:k==='×'?'*':k==='−'?'-':k).join(''))===q.s)),
 robot:V=>V.prog.map((P,k)=>{let i=V.G.indexOf('d'+k),x=i%V.X,y=(i-x)/V.X;for(const [n,d] of P){if(d==='→')x+=n;if(d==='←')x-=n;if(d==='↑')y-=n;if(d==='↓')y+=n;if(x<0||y<0||x>=V.X||y>=V.Y)throw Error('sort de la grille');}return V.G[y*V.X+x];}),
 horloges:V=>V.map(q=>((q.b-q.a)/60+12)%12), triangles:V=>V.map(q=>q.h===null?Math.sqrt(q.a**2+q.b**2):Math.sqrt(q.h**2-q.b**2)),
 aires:V=>V.map(q=>q.f==='c'?Math.sqrt(q.A):q.f==='t'?2*q.A/q.s:q.A/q.s), disques:V=>V.map(q=>q.T/q.b*q.a),
 suites:V=>V.map(L=>{const i=L.indexOf(null),k=L.map((v,j)=>[v,j]).filter(q=>q[0]!==null),d=(k[1][0]-k[0][0])/(k[1][1]-k[0][1]);if(k.some(([v,j])=>v!==k[0][0]+d*(j-k[0][1])))throw Error('suite');return k[0][0]+d*(i-k[0][1]);}),
 pyramides:V=>V.map(q=>seul(C9.filter(v=>{for(let z=1;z<20;z++){const b=q.b.map(x=>x==='*'?v:x===null?z:x);if(b[0]+2*b[1]+b[2]===q.h&&(q.m[0]===null||q.m[0]===b[0]+b[1])&&(q.m[1]===null||q.m[1]===b[1]+b[2]))return true;}}),'pyramide')),
 magique:V=>{const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]],G=V.slice(),v=[];const S=L.find(l=>l.every(i=>typeof G[i]==='number')).reduce((a,i)=>a+G[i],0);for(let t=0;t<9;t++)for(const l of L){const u=l.filter(i=>typeof G[i]!=='number');if(u.length===1){v[+G[u[0]][1]]=G[u[0]]=S-l.filter(i=>i!==u[0]).reduce((a,i)=>a+G[i],0);}}return v;},
 divisible:V=>V.map(D=>{const l=d2.filter(v=>+D.map(d=>d===null?v:d).join('')%9===0);return seul(l,'÷9');}),
 posee:V=>{const o=[];for(const q of V){const ks=[...new Set(q.D.flat().filter(d=>typeof d==='string'))],s=[];const go=(i,m)=>{if(i===ks.length){const n=q.D.map(L=>+L.map(d=>typeof d==='string'?m[d]:d).join(''));if(q.D.every((L,j)=>String(n[j]).length===3)&&(q.op==='+'?n[0]+n[1]===n[2]:n[0]-n[1]===n[2]))s.push({...m});return;}for(const v of d2)go(i+1,{...m,[ks[i]]:v});};go(0,{});const m=seul(s,'posée');for(const k in m)o[+k[1]]=m[k];}return o;},
 thermo:V=>V.map(q=>Math.abs(q.b-q.a)), graduee:V=>V.map(q=>{const [[a,x],[b,y]]=Object.entries(q.L).map(([k,v])=>[+k,v]);return x+(y-x)/(b-a)*(q.i-a);}), barres:V=>V, cubes:V=>V.map(H=>{H.forEach((h,k)=>{const x=k%3;if((x&&H[k-1]<h)||(k>2&&H[k-3]<h))throw Error('cube caché');});return H.reduce((a,b)=>a+b,0);}),
 symetrie:V=>V.map(q=>q.f==='losange'||q.f==='rectangle'?2:q.n), engrenages:V=>V.map(q=>q.N/q.n), batteries:V=>V.map(q=>q.q*q.T/100), moyenne:V=>V.map(q=>q.M*q.L.length-q.L.reduce((a,b)=>a+(b||0),0)), ombres:V=>V.map(q=>q.S*q.h/q.s),
 machine:V=>vals(5,(v,i)=>{let x=v;for(const o of V[i].o){const n=+o.slice(2);x=o[0]==='×'?x*n:o[0]==='+'?x+n:x-n;}return x===V[i].s;},'machine'), equations:V=>V.map(q=>(q.D[1]-q.G[1])/(q.G[0]-q.D[0])), puissances:V=>V.map(q=>seul(C9.filter(v=>q.b**v===q.r),'puissance')), urne:V=>V.map(q=>q.N*q.a/q.b), pieces:V=>V.map(q=>q.P/q.q),
 fils:V=>V.C[0].map((_,i)=>{const j=V.C[0].indexOf(i);return j;}).map((_,j)=>{const i=V.C[0].indexOf(j);const f=V.C.at(-1)[i];return V.T[f][0]/V.T[f][1];}), segments:V=>V.map(([A,B])=>{const S={2:'01346',3:'01236',4:'1256',5:'02356',6:'023456',7:'012',8:'0123456',9:'012356'},u=[...new Set([...A,...B])].sort().join('');return +seul(Object.keys(S).filter(k=>S[k]===u),'segments');}),
 egales:V=>V.map(q=>{const [[a,b],[c,d]]=q.l;return a===null?b*c/d:b===null?a*d/c:c===null?a*d/b:b*c/a;}), camembert:V=>V.A.map(a=>a*V.S/360)
};
function brute(K,eq){const S=[];const go=v=>{if(v.length===K){if(eq.every(f=>f(v)))S.push([...v]);return;}for(const x of C9){v.push(x);go(v);v.pop();}};go([]);return seul(S,'système');}
const js=(l,v)=>l.map(q=>typeof q!=='object'?String(q):q.k!==undefined?'('+v[q.k]+')':q.p?`((${js([q.p[0]],v)})**${js([q.p[1]],v)})`:`((${js([q.f[0]],v)})/${js([q.f[1]],v)})`).join(' ').replace(/−/g,'-').replace(/×/g,'*').replace(/(\d)\(/g,'$1*(').replace(/(\d)x/g,'$1*x');
const ev=(l,v,x)=>Function('x','return '+js(l,v))(x);
const jus=q=>Math.round(q*1e6)/1e6;
const M={expr:(V,v)=>ev(V.l,v),relatifs:(V,v)=>ev(V.l,v),carres:(V,v)=>ev(V.l,v),fraction:(V,v)=>ev(V.l,v),litteral:(V,v)=>ev(V.l,v,v[V.k]),
 pyramide:(V,v)=>{const [a,b,c]=V.b.map(q=>typeof q==='object'?v[q.k]:q);return a+b+b+c;},recettes:(V,v)=>V.L.reduce((a,j)=>a+v[j],0),
 aires:(V,v)=>{if(V.s<0&&(V.m>=v[V.k]||V.n>=v[V.j]))throw Error('découpe impossible');if(V.s>0&&V.m>=v[V.k])throw Error('ajout trop haut');return v[V.k]*v[V.j]+V.s*V.m*V.n;},volumes:(V,v)=>v[V.k]*v[V.j]*V.m,ticket:(V,v)=>V.x*v[V.k]+V.y*v[V.j]+V.c,proportion:(V,v)=>v[V.k]*(V.a*V.m)/V.a,
 ascenseur:(V,v)=>V.o.reduce((a,[k,s])=>{const e=a+(k===null?s:s*v[k]);if(e<-6||e>19)throw Error('hors de l\'immeuble');return e;},V.c),moyenne:(V,v)=>V.L.reduce((a,q)=>a+(typeof q==='object'?v[q.k]:q),0)/V.L.length,vitesse:(V,v)=>V.v*v[V.k],phares:(V,v)=>{for(let s=1;;s++)if(s%v[V.k]===0&&s%V.m===0)return s;},squares:(V,v)=>v[V.k]**2+v[V.j]**2,
 angles:(V,v)=>180-V.y-(+(''+v[V.k]+V.x).slice(0,-String(V.x).length)*10+V.x),soldes:(V,v)=>jus(V.P*(1-(+(v[V.k]+'0'))/100)),machine:(V,v)=>v[V.k]*V.m+V.c,echelle:(V,v)=>v[V.k]*V.m};
const MB={table:(V,v)=>V.Q.map(q=>{const S=[];V.L.forEach((l,j)=>v.forEach((c,i)=>{if(l*c===q)S.push(V.C[j*v.length+i]);}));return seul(S,'table');}),trajets:(V,v)=>{const i=V.G.indexOf(null);return V.M.map(P=>{let x=i%V.X,y=(i-x)/V.X;for(const [k,d] of P){x+=d==='→'?v[k]:d==='←'?-v[k]:0;y+=d==='↓'?v[k]:d==='↑'?-v[k]:0;}if(x<0||y<0||x>=V.X||y>=V.Y)throw Error('sort');return V.G[y*V.X+x];});},
 graph:(V,v)=>V.Q.map(([k,c])=>V.C[c][v[k]]),double:(V,v)=>V.R.map(q=>q.s-q.c.reduce((a,x)=>a+(x===null?0:typeof x==='object'?v[x.k]:x),0)),serpent:(V,v)=>{let a=v[0];return V.O.map(o=>a+=o.s*v[o.k]+o.c);}};
const F={rang:(V,T)=>AL[T-1],polybe:(V,T)=>V.G[(Math.floor(T/10)-1)*6+T%10-1],casiers:(V,T)=>seul(V.C.filter(q=>q[0]===T),'casier')[1],cesar:(V,T,i)=>AL[(AL.indexOf(V.C[i])-T+260)%26],telephone:(V,T)=>({2:'ABC',3:'DEF',4:'GHI',5:'JKL',6:'MNO',7:'PQRS',8:'TUV',9:'WXYZ'})[Math.floor(T/10)][T%10-1],lexique:(V,T)=>V.L[Math.floor(T/10)-1][T%10-1],cadran:(V,T)=>V.C[T/15],immeuble:(V,T)=>V.E[19-T],molettes:(V,T,i)=>seul(V.R[i].filter(q=>q[0]===T),'molette')[1],ampoules:(V,T)=>seul(V.P.filter(q=>q[0]===T),'lampes')[1],
 traits:(V,T,i)=>{const n=V.n,y0=30+V.g.indexOf(i)*(V.H-60)/(n-1),j=V.d.indexOf(T);if(j<0||V.d.lastIndexOf(T)!==j)throw Error('trait');const y1=22+j*(V.H-44)/(n+1);return seul(V.P.filter(q=>{const L=Math.hypot(700,y1-y0);return Math.abs((y1-y0)*q.x*700-700*(q.y-y0))/L<24;}),'trait').l;}};
export const resoudre = (P) => {const {c,tags,vd,vm,vf,n}=P,v=D[c.D](vd).map(jus);if(v.some(x=>!Number.isInteger(x)||x<2||x>9))throw Error('valeurs '+v);if(new Set(v).size<v.length)throw Error('valeurs égales');const Tc=(MB[c.M]?MB[c.M](vm,v):vm.map(q=>M[c.M](q,v))).map(jus);if(Tc.some(x=>!Number.isInteger(x)))throw Error('non entier '+Tc);
 if(c.F==='croissant'){if(new Set(Tc).size<n)throw Error('ex aequo');return tags.map((L,i)=>[Tc[i],L]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]).join('');}
 if(c.F==='barrer')return vf.C.filter(q=>Tc.includes(q[0])).map(q=>q[1]).join('');
 if(c.F==='mur'){const G=[];vf.B.forEach((x,i)=>{(G[Math.floor(i/vf.C)]??=[])[i%vf.C]=Tc.includes(x)?1:0;});let m='';for(let o=1;o<vf.R;o+=6){let x=0;while(x<vf.C){if([0,1,2,3,4].some(y=>G[o+y][x])){const k=[0,1,2,3,4].map(y=>[0,1,2,3,4].map(z=>G[o+y][x+z]||0).join('')).join(' ');m+=seul(Object.keys(X.PIX).filter(l=>X.PIX[l]===k),'lettre');x+=6;}else x++;}}return m;}
 const m=[];tags.forEach((g,i)=>{m[g]=F[c.F](vf,Tc[i],g);});return m.join('');};
