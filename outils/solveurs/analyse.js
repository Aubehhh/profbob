/* Solveurs indépendants du mini-DS Analyse (outils/verif-minids.js).
   Calculs refaits autrement que dans la banque : limites par évaluation numérique près du point
   (extrapolation de Richardson), limites à l'infini par évaluation en très grand x, suites par itération
   de la récurrence et sommes terme à terme, seuils par boucle, cas « choix » par des règles écrites à part. */
'use strict';
// limite en 0⁺ de f par extrapolation de Richardson (pas h, h/2, h/4…)
function lim0(f,side=1){
  const N=10;const T=[];let h=0.05;
  for(let i=0;i<N;i++){T.push([f(side*h)]);h/=2}
  for(let j=1;j<N;j++)for(let i=j;i<N;i++){const p=Math.pow(2,j);T[i][j]=(p*T[i][j-1]-T[i-1][j-1])/(p-1)}
  return T[N-1][N-1];
}
const limInf=(f)=>{const a=f(1e7),b=f(2e7);return 2*b-a}; // erreur en 1/x éliminée
const pw=(x,n)=>{let r=1;for(let i=0;i<n;i++)r*=x;return r};
const evalPoly=(cs,x)=>cs.reduce((s,c)=>s*x+c,0);
// règles de calcul des limites, écrites indépendamment
const val=s=>s==='+∞'?Infinity:s==='−∞'?-Infinity:s==='0⁺'?{zp:1}:Number(s.replace('−','-'));
function regle(a,b,op){
  const A=val(a),B=val(b),fin=x=>typeof x==='number'&&isFinite(x);
  if(op==='f + g'){if(A===Infinity&&B===-Infinity||A===-Infinity&&B===Infinity)return 'forme indéterminée';
    const s=A+B;return s===Infinity?'+∞':s===-Infinity?'−∞':String(s)}
  if(op==='f × g'){if((A===0&&!fin(B))||(B===0&&!fin(A)))return 'forme indéterminée';const s=A*B;return s===Infinity?'+∞':s===-Infinity?'−∞':String(s)}
  if(op==='f / g'){
    if(typeof B==='object'){if(A===0)return 'forme indéterminée';return A>0?'+∞':'−∞'}
    if(A===0&&B===0)return 'forme indéterminée';
    if(!fin(A)&&!fin(B))return 'forme indéterminée';
    if(fin(A)&&!fin(B))return '0';
    if(!fin(A)&&fin(B)&&B!==0){const s=A/B;return s>0?'+∞':'−∞'}
    return String(A/B)}
}
const CONCL=['elle converge','elle tend vers +∞','elle tend vers −∞','on ne peut pas conclure'];
const MONO_CAS=['croissante et majorée','croissante et non majorée','décroissante et minorée','décroissante et non minorée','bornée (sans autre information)','croissante et minorée par 0','décroissante et majorée par 10','croissante et bornée'];
function mono(desc){ // règle du théorème de convergence monotone
  const cr=desc.startsWith('croissante'),de=desc.startsWith('décroissante');
  if(cr&&(/et majorée|et bornée/.test(desc)))return CONCL[0];
  if(cr&&/non majorée/.test(desc))return CONCL[1];
  if(de&&/et minorée|et bornée/.test(desc))return CONCL[0];
  if(de&&/non minorée/.test(desc))return CONCL[2];
  return CONCL[3];
}
module.exports={
  parametre:({a,p,q})=>{const L=lim0(h=>((a-h)*(a-h)-a*a)/((a-h)-a)),Rr=lim0(h=>p*(a+h)+q);
    const dl=lim0(h=>(((a-h)+a)-L)/(-h)),dr=lim0(h=>(p*(a+h)+q-Rr)/h);
    return [L,Rr,L,Math.abs(dl-dr)<1e-6?'oui':'non']},
  rationnelle:({a,b,c,d,e,g})=>{const f=x=>evalPoly([a,b,c,0],x)/evalPoly([d,e,g,0],x);return [lim0(f),limInf(f)]},
  conjugue:({s,k})=>[lim0(x=>(Math.sqrt(s*s+k*x)-s)/x)],
  hopital:({t,k,m})=>{const f=[x=>Math.exp(k*x)-1,x=>Math.sin(k*x),x=>Math.log(1+k*x)][t];return [lim0(x=>f(x)/(m*x))]},
  hopital2:({k,m})=>[lim0(x=>(2*Math.sin(k*x/2)**2)/(m*x*x))], // 1 − cos u = 2 sin²(u/2), sans annulation numérique
  formes:({k})=>{const T=[['+∞','−∞','f + g'],['+∞','+∞','f + g'],['−∞','−∞','f + g'],['3','+∞','f + g'],['0','+∞','f × g'],['3','+∞','f × g'],['−2','+∞','f × g'],['−∞','−∞','f × g'],['+∞','−∞','f × g'],
    ['5','+∞','f / g'],['0','0','f / g'],['+∞','+∞','f / g'],['+∞','2','f / g'],['−∞','4','f / g'],['4','0⁺','f / g'],['−4','0⁺','f / g'],['−3','+∞','f / g']][k];return [regle(...T)]},
  degres:({p,q,a,b,ou})=>{ // évaluation numérique en ±1e6 (puis 1e7) : le rapport se stabilise, ou explose, ou s'éteint
    const s=ou==='+∞'?1:-1,f=x=>(a*pw(x,p)+1)/(b*pw(x,q)-2),y1=f(s*1e6),y2=f(s*1e7);
    if(Math.abs(y2)<1e-4)return ['0'];if(Math.abs(y2-y1)<1e-4*Math.max(1,Math.abs(y2)))return ['le quotient des coefficients dominants'];return [y2>0?'+∞':'−∞']},
  gendarmes:({a,b})=>[limInf(x=>(a*x*x+b*Math.sin(x))/(x*x+1))],
  deuxsuites:({k,m,c})=>{const g=x=>k*Math.abs(x-c)/(x-c)+m;const n=1e6;return [g(c+1/n),g(c-1/n),'non']},
  arith:({u0,r,n})=>{let u=u0,S=0;for(let i=0;i<=n;i++){S+=u;if(i<n)u+=r}return [u,S]},
  geom:({u0,q,n})=>{let u=u0,S=0;for(let i=0;i<=n;i++){S+=u;if(i<n)u*=q}return [u,S]},
  geominf:({u0,q})=>{let u=u0,S=0;for(let i=0;i<5000;i++){S+=u;u*=q}return [S]},
  ag:({a,b,u0,n})=>{let u=u0;const u1=a*u0+b;for(let i=0;i<n;i++)u=a*u+b;
    let lo=-1e6,hi=1e6;const h=x=>x-(a*x+b);const up=h(hi)>0;for(let i=0;i<200;i++){const mid=(lo+hi)/2;if((h(mid)>0)===up)hi=mid;else lo=mid}
    return [u1,(lo+hi)/2,u]},
  aglimite:({a,b,T0,eps})=>{let T=T0;for(let i=0;i<5000;i++)T=a*T+b;const w=T;T=T0;let n=0;while(Math.abs(T-w)>=eps){T=a*T+b;n++}return [w,n]},
  seuil:({t,k})=>{let x=1,n=0;const q=1+t/100;while(x<k-1e-12){x*=q;n++}return [n]},
  conjsuite:({a,c})=>[limInf(n=>{const r=Math.sqrt(c*c*n*n+a*n);return a*n/(r+c*n)})],
  limrat:({a,b,c,d,e})=>[limInf(n=>evalPoly([a,b,c],n)/evalPoly([d,0,e],n))],
  variation:({t,a,b,c,q,k})=>{const u=[0,1,2].map(()=>null);const f=[n=>a*n+b,n=>c*Math.pow(q,n),n=>(n-k)*(n-k),n=>c/(n+1)][t];
    let up=true,down=true;for(let n=0;n<30;n++){const d=f(n+1)-f(n);if(d<0)up=false;if(d>0)down=false}
    return [up?'croissante':down?'décroissante':'ni croissante ni décroissante']},
  extraites:({a,b})=>{const u=n=>Math.pow(-1,n)*(a+b/n);const p=limInf(x=>u(2*Math.round(x))),i=limInf(x=>u(2*Math.round(x)+1));return [p,i,Math.abs(p-i)<1e-6?'oui':'non']},
  monotone:({k})=>[mono(MONO_CAS[k])],
  // chapitre 3 : sommes partielles calculées terme à terme, rayons par le rapport en n grand
  geomk:({a,q,k})=>{let S=0,t=a*Math.pow(q,k);for(let n=k;n<k+4000;n++){S+=t;t*=q}return [S]},
  reste:({q,p})=>{const S=1/(1-q);let SN=0,N=0;for(;;N++){SN+=Math.pow(q,N);if(Math.abs(S-SN)<Math.pow(10,-p))return [N]}},
  telesc:({a,c})=>{let S=0;const M=200000;for(let n=a;n<M;n++)S+=c/(n*(n+1));return [S+c/M]},
  nature:({s})=>{const CV=['Σ 1/n³','Σ 2ⁿ/n!','Σ 1/nⁿ','Σ (2n/(3n + 1))ⁿ','Σ (−1)ⁿ/n (n ≥ 1)','Σ sin n / n²','Σ 1/(n² + 1)'];
    const DV=['Σ 1/√n','Σ 1/n','Σ n!/2ⁿ','Σ 1/(n ln n) (n ≥ 2)','Σ 3 × 1,1ⁿ','Σ n/(n + 1)','Σ nⁿ/n!'];return [CV.includes(s)?'converge':DV.includes(s)?'diverge':'?']},
  rayon:({b,a,p})=>{const q=n=>b*Math.pow((n+1)/n,p);const n=1e5;return [2*q(2*n)-q(n),a]},   // |cₙ/cₙ₊₁| en n grand, erreur en 1/n éliminée
  // chapitre 4 : coefficient de xᵏ par la formule intégrale de Cauchy (complexes), limites par Richardson
  dlcoef:(v)=>{const k=v.k,M=256,r=0.05;let re=0;
    const C={mul:(x,y)=>[x[0]*y[0]-x[1]*y[1],x[0]*y[1]+x[1]*y[0]],exp:z=>[Math.exp(z[0])*Math.cos(z[1]),Math.exp(z[0])*Math.sin(z[1])],
      log:z=>[Math.log(Math.hypot(z[0],z[1])),Math.atan2(z[1],z[0])],inv:z=>{const d=z[0]*z[0]+z[1]*z[1];return [z[0]/d,-z[1]/d]}};
    const f=z=>{const cz=[v.c*z[0],v.c*z[1]];
      if(v.typ===0)return C.exp(cz);if(v.typ===1)return C.log([1+cz[0],cz[1]]);if(v.typ===2)return C.inv([1-cz[0],-cz[1]]);
      if(v.typ===3){const L=C.log([1+z[0],z[1]]);return C.exp([v.al*L[0],v.al*L[1]])}
      const e1=C.exp([-cz[1],cz[0]]),e2=C.exp([cz[1],-cz[0]]);return [(e1[0]+e2[0])/2,(e1[1]+e2[1])/2]};
    for(let j=0;j<M;j++){const t=2*Math.PI*j/M,z=[r*Math.cos(t),r*Math.sin(t)],w=C.mul(f(z),[Math.cos(-k*t),Math.sin(-k*t)]);re+=w[0]}
    return [re/M/Math.pow(r,k)]},
  limdl:({a,typ})=>{const F=[x=>(Math.exp(a*x)-1-a*x)/(x*x),x=>(Math.sin(a*x)-a*x)/(x*x*x),x=>(Math.log1p(a*x)-a*x)/(x*x),x=>(1-Math.cos(a*x))/(x*x),x=>(Math.exp(a*x)-Math.exp(-a*x)-2*a*x)/(x*x*x)][typ];
    const g=x=>F(x)+F(-x);return [g(1e-3)/2-(g(2e-3)/2-g(1e-3)/2)/3]},
  approx:({al,h})=>{const f=x=>Math.pow(1+x,al),e=1e-3,d1=(f(e)-f(-e))/(2*e),d2=(f(e)-2*f(0)+f(-e))/(e*e);return [f(0)+d1*h+d2/2*h*h]}
};
