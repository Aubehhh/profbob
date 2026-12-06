/* Banque du mini-DS Analyse (diapos « Limites » et « Suites numériques », HEI A1), alignée sur /cours/analyse/….
   Profil de notation « thermo » (indices seulement ; les indices des suites sont écrits en Unicode : uₙ, uₙ₊₁).
   Format d'un générateur : voir ds/statique/mini-ds/banque.js. Vérification : node outils/verif-minids.js 3000 analyse */
(function(){
const H={pos:'un nombre positif',sig:'avec son signe (+ ou −)',ent:'un nombre entier',dec:'décimal, avec son signe'};
const F0=x=>String(x).replace('.',',').replace('-','−');
const SUB=n=>String(n).split('').map(d=>'₀₁₂₃₄₅₆₇₈₉'[d]).join('');
const SUP=n=>String(n).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');
const coef=(c,x,first)=>{const m=Math.abs(c),co=m===1&&x?'':F0(m);return (first?(c<0?'−':''):(c<0?' − ':' + '))+co+x};
const poly=(cs,v='x')=>{const deg=cs.length-1;let out='';cs.forEach((c,i)=>{const p=deg-i;if(c===0)return;const x=p===0?'':p===1?v:v+SUP(p);out+=coef(c,x,out==='')});return out||'0'};
const FORMES=['+∞','−∞','0','forme indéterminée'];
// cas de « règles de calcul » : [lim f, lim g, opération, résultat]
const T_FORMES=[['+∞','−∞','f + g','forme indéterminée'],['+∞','+∞','f + g','+∞'],['−∞','−∞','f + g','−∞'],['3','+∞','f + g','+∞'],
  ['0','+∞','f × g','forme indéterminée'],['3','+∞','f × g','+∞'],['−2','+∞','f × g','−∞'],['−∞','−∞','f × g','+∞'],['+∞','−∞','f × g','−∞'],
  ['5','+∞','f / g','0'],['0','0','f / g','forme indéterminée'],['+∞','+∞','f / g','forme indéterminée'],['+∞','2','f / g','+∞'],['−∞','4','f / g','−∞'],
  ['4','0⁺','f / g','+∞'],['−4','0⁺','f / g','−∞'],['−3','+∞','f / g','0']];
const VARS=['croissante','décroissante','ni croissante ni décroissante'];
const CONCL=['elle converge','elle tend vers +∞','elle tend vers −∞','on ne peut pas conclure'];
const T_MONO=[['croissante et majorée','elle converge'],['croissante et non majorée','elle tend vers +∞'],['décroissante et minorée','elle converge'],
  ['décroissante et non minorée','elle tend vers −∞'],['bornée (sans autre information)','on ne peut pas conclure'],['croissante et minorée par 0','on ne peut pas conclure'],
  ['décroissante et majorée par 10','on ne peut pas conclure'],['croissante et bornée','elle converge']];

window.BANQUE_ANALYSE=[

/* ---------- Chapitre 1 : limites et continuité ---------- */

{id:'parametre',chap:'Continuité',pts:3,gen(R,F){
  const a=R.int(1,5),p=R.pick([1,1,2,3,-1]),q=2*a-p*a;
  const der=p===1;
  return{v:{a,p,q},text:`<p>f(x) = (x² − ${a*a})/(x − ${a}) si x &lt; ${a} ; f(${a}) = k ; f(x) = ${poly([p,q])} si x &gt; ${a}. Limite à gauche et à droite en ${a}, valeur de k qui rend f continue en ${a}, puis : f est-elle alors dérivable en ${a} ?</p>`,
    fields:[{label:'lim à gauche',unit:'',ans:2*a,d:2,tol:0.01,s:1,hint:H.sig},{label:'lim à droite',unit:'',ans:p*a+q,d:2,tol:0.01,s:1,hint:H.sig},{label:'k',unit:'',ans:2*a,d:2,tol:0.01,s:1,hint:H.sig},
      {label:'dérivable ?',type:'choix',options:['oui','non'],ans:der?0:1}],
    sol:`x &lt; ${a} : (x² − ${a*a})/(x − ${a}) = (x − ${a})(x + ${a})/(x − ${a}) = x + ${a}  →  ${2*a}
x &gt; ${a} : ${p===1?'':F0(p)+' × '}${a} ${q<0?'−':'+'} ${F0(Math.abs(q))} = ${p*a+q}
continuité : k = ${2*a}
pentes : à gauche (x + ${a})′ = 1 ; à droite ${F0(p)}  →  ${der?'égales : dérivable':'différentes : pas dérivable (la courbe fait un angle)'}`}}},

{id:'rationnelle',chap:'Formes indéterminées',pts:2,gen(R,F){
  let a,b,c,d,e,g;do{a=R.nz(-9,9);b=R.int(-12,12);c=R.nz(-9,9);d=R.nz(-6,6);e=R.int(-6,6);g=R.nz(-6,6)}while(false);
  return{v:{a,b,c,d,e,g},text:`<p>f(x) = (${poly([a,b,c,0])}) / (${poly([d,e,g,0])}). Limites de f en 0 et en +∞ ?</p>`,
    fields:[{label:'lim en 0',unit:'',ans:c/g,d:4,tol:0.002,s:1,hint:H.dec},{label:'lim en +∞',unit:'',ans:a/d,d:4,tol:0.002,s:1,hint:H.dec}],
    sol:`En 0, forme 0/0 : on factorise par x  →  f(x) = (${poly([a,b,c])})/(${poly([d,e,g])})  →  ${F0(c)}/${F0(g)} = ${F.n(c/g,4)}
En +∞, forme ∞/∞ : on factorise par x³  →  termes de plus haut degré : ${F0(a)}/${F0(d)} = ${F.n(a/d,4)}`,
    note:`<p class="mds-note">Piège : en 0 ce sont les termes de plus <b>bas</b> degré qui comptent, en ±∞ ceux de plus <b>haut</b> degré.</p>`}}},

{id:'conjugue',chap:'Formes indéterminées',pts:2,gen(R,F){
  const s=R.pick([1,2,3,4,5]),k=R.nz(-9,9);
  return{v:{s,k},text:`<p>Calcule lim<sub>x→0</sub> (√(${s*s} + ${k<0?'(':''}${F0(k)}${k<0?')':''}x) − ${s}) / x.</p>`,
    fields:[{label:'limite',unit:'',ans:k/(2*s),d:4,tol:0.002,s:1,hint:H.dec}],
    sol:`Forme 0/0 : on multiplie par le conjugué √(${s*s} + ${F0(k)}x) + ${s}
(√(${s*s} + ${F0(k)}x) − ${s})(√(${s*s} + ${F0(k)}x) + ${s}) = ${F0(k)}x
quotient = ${F0(k)} / (√(${s*s} + ${F0(k)}x) + ${s})  →  ${F0(k)} / ${2*s} = ${F.n(k/(2*s),4)}`}}},

{id:'hopital',chap:'L\'Hôpital',pts:2,gen(R,F){
  const t=R.int(0,2),k=R.nz(-6,6),m=R.nz(1,6);
  const num=['e^('+F0(k)+'x) − 1','sin('+F0(k)+'x)','ln(1 + '+(k<0?'('+F0(k)+')':F0(k))+'x)'][t];
  const dn=['('+F0(k)+') e^('+F0(k)+'x)','('+F0(k)+') cos('+F0(k)+'x)','('+F0(k)+') / (1 + '+F0(k)+'x)'][t];
  return{v:{t,k,m},text:`<p>Avec la règle de l'Hôpital, calcule lim<sub>x→0</sub> (${num}) / (${m===1?'':m}x).</p>`,
    fields:[{label:'limite',unit:'',ans:k/m,d:4,tol:0.002,s:1,hint:H.dec}],
    sol:`Forme 0/0. Dérivée du numérateur : ${dn}  →  ${F0(k)} en x = 0
Dérivée du dénominateur : ${m}
limite = ${F0(k)}/${m} = ${F.n(k/m,4)}`}}},

{id:'hopital2',chap:'L\'Hôpital',pts:2,gen(R,F){
  const k=R.int(1,6),m=R.int(1,5);
  return{v:{k,m},text:`<p>Calcule lim<sub>x→0</sub> (1 − cos(${k===1?'':k}x)) / (${m===1?'':m}x²).</p>`,
    fields:[{label:'limite',unit:'',ans:k*k/(2*m),d:4,tol:0.002,s:1,hint:H.dec}],
    sol:`0/0 : dérivées ${k===1?'':k+' '}sin(${k===1?'':k}x) / (${2*m}x)  →  encore 0/0
0/0 : dérivées ${k*k} cos(${k===1?'':k}x) / ${2*m}  →  ${k*k}/${2*m} = ${F.n(k*k/(2*m),4)}`,
    note:`<p class="mds-note">Piège : on vérifie la forme 0/0 avant chaque nouvelle application de la règle.</p>`}}},

{id:'formes',chap:'Formes indéterminées',pts:1,gen(R,F){
  const k=R.int(0,T_FORMES.length-1),[a,b,op,rep]=T_FORMES[k];
  return{v:{k},text:`<p>Quand x → c, f(x) → ${a} et g(x) → ${b}. Que peut-on dire de la limite de ${op} ?</p>`,
    fields:[{label:'limite',type:'choix',options:FORMES.slice(),ans:FORMES.indexOf(rep)}],
    sol:`${op} avec lim f = ${a} et lim g = ${b}
${rep==='forme indéterminée'?'c\'est l\'une des 4 formes indéterminées (∞ − ∞, 0 × ∞, 0/0, ∞/∞) : il faut transformer l\'expression':'règle de calcul (avec la règle des signes) : '+rep}`}}},

{id:'degres',chap:'Formes indéterminées',pts:2,gen(R,F){
  const p=R.int(1,4),q=R.int(1,4),a=R.nz(-7,7),b=R.nz(-7,7),ou=R.pick(['+∞','−∞']);
  const Q='le quotient des coefficients dominants',opts=['0','+∞','−∞',Q];
  const sg=ou==='+∞'||(p-q)%2===0?1:-1;
  const rep=p<q?'0':p===q?Q:(a/b*sg>0?'+∞':'−∞');
  const num=poly([a].concat(Array(p).fill(0).map((_,i)=>i===p-1?1:0))),den=poly([b].concat(Array(q).fill(0).map((_,i)=>i===q-1?-2:0)));
  return{v:{p,q,a,b,ou},text:`<p>Limite en ${ou} de f(x) = (${num}) / (${den}) ?</p>`,
    fields:[{label:'limite',type:'choix',options:opts,ans:opts.indexOf(rep)}],
    sol:`On garde les termes de plus haut degré : ${F0(a)}x${SUP(p)} / (${F0(b)}x${SUP(q)})
${p<q?'degré du haut &lt; degré du bas : limite 0':p===q?'mêmes degrés : limite = '+F0(a)+'/'+F0(b)+' = '+F.n(a/b,4)+' (quotient des coefficients dominants)':'degré du haut &gt; degré du bas : on obtient ('+F.n(a/b,4)+') × x'+SUP(p-q)+', qui tend vers '+rep+' en '+ou}`}}},

{id:'gendarmes',chap:'Gendarmes',pts:2,gen(R,F){
  const a=R.nz(-9,9),b=R.nz(-5,5),t=R.pick(['sin','cos']);
  return{v:{a,b},text:`<p>Calcule lim<sub>x→+∞</sub> (${F0(a)}x² ${b<0?'−':'+'} ${Math.abs(b)===1?'':Math.abs(b)+' '}${t} x) / (x² + 1).</p>`,
    fields:[{label:'limite',unit:'',ans:a,d:2,tol:0.01,s:1,hint:H.sig}],
    sol:`−1 ≤ ${t} x ≤ 1, donc (${F0(a)}x² − ${Math.abs(b)})/(x² + 1) ≤ f(x) ≤ (${F0(a)}x² + ${Math.abs(b)})/(x² + 1)
les deux encadrements tendent vers ${F0(a)} (termes de plus haut degré)
théorème des gendarmes : limite = ${F0(a)}`}}},

{id:'deuxsuites',chap:'Limite séquentielle',pts:2,gen(R,F){
  const k=R.nz(-5,5),m=R.int(-5,5),c=R.int(-3,3);
  const xc=c===0?'x':c>0?'(x − '+c+')':'(x + '+(-c)+')';
  return{v:{k,m,c},text:`<p>g(x) = ${k===1?'':k===-1?'−':F0(k)+' × '}|${xc}| / ${xc} ${m<0?'−':'+'} ${Math.abs(m)}, pour x ≠ ${c}. Calcule la limite de g(xₙ) pour xₙ = ${c} + 1/n, puis celle de g(yₙ) pour yₙ = ${c} − 1/n. g a-t-elle une limite en ${c} ?</p>`,
    fields:[{label:'lim g(xₙ)',unit:'',ans:k+m,d:2,tol:0.01,s:1,hint:H.sig},{label:'lim g(yₙ)',unit:'',ans:m-k,d:2,tol:0.01,s:1,hint:H.sig},{label:'limite en '+c+' ?',type:'choix',options:['oui','non'],ans:1}],
    sol:`xₙ − ${c} = 1/n &gt; 0 : |xₙ − ${c}|/(xₙ − ${c}) = 1  →  g(xₙ) = ${F0(k)} + ${F0(m)} = ${k+m}
yₙ − ${c} = −1/n &lt; 0 : le quotient vaut −1  →  g(yₙ) = −${k<0?'('+F0(k)+')':F0(k)} + ${F0(m)} = ${m-k}
deux suites qui tendent vers ${c}, deux limites différentes  →  g n'a pas de limite en ${c}`}}},

/* ---------- Chapitre 2 : suites numériques ---------- */

{id:'arith',chap:'Arithmétiques et géométriques',pts:2,gen(R,F){
  const u0=R.int(-20,20),r=R.nz(-7,7),n=R.int(8,40),un=u0+n*r;
  return{v:{u0,r,n},text:`<p>(uₙ) est arithmétique de premier terme u₀ = ${F0(u0)} et de raison r = ${F0(r)}. Calcule u${SUB(n)}, puis la somme S = u₀ + u₁ + … + u${SUB(n)}.</p>`,
    fields:[{label:'u'+SUB(n),unit:'',ans:un,d:0,tol:0.01,s:1,hint:H.sig},{label:'S',unit:'',ans:(n+1)*(u0+un)/2,d:1,tol:0.01,s:1,hint:H.sig}],
    sol:`uₙ = u₀ + n r = ${F0(u0)} + ${n} × ${F0(r)} = ${F0(un)}
S = (nombre de termes) × (u₀ + u${SUB(n)})/2 = ${n+1} × (${F0(u0)} + ${F0(un)})/2 = ${F.n((n+1)*(u0+un)/2,1)}`,
    note:`<p class="mds-note">Piège : de u₀ à u${SUB(n)}, il y a ${n+1} termes, pas ${n}.</p>`}}},

{id:'geom',chap:'Arithmétiques et géométriques',pts:2,gen(R,F){
  const u0=R.nz(-5,5),q=R.pick([2,3,-2,0.5,1.5,-0.5,0.9,1.1]),n=R.int(4,12);
  const un=u0*Math.pow(q,n),S=u0*(1-Math.pow(q,n+1))/(1-q);
  return{v:{u0,q,n},text:`<p>(uₙ) est géométrique de premier terme u₀ = ${F0(u0)} et de raison q = ${F0(q)}. Calcule u${SUB(n)}, puis S = u₀ + u₁ + … + u${SUB(n)}.</p>`,
    fields:[{label:'u'+SUB(n),unit:'',ans:un,d:4,s:1,hint:H.dec},{label:'S',unit:'',ans:S,d:4,s:1,hint:H.dec}],
    sol:`uₙ = u₀ qⁿ = ${F0(u0)} × ${F0(q)}${SUP(n)} = ${F.n(un,4)}
S = u₀ (1 − q^(n+1))/(1 − q) = ${F0(u0)} × (1 − ${F0(q)}${SUP(n+1)})/(1 − ${F0(q)}) = ${F.n(S,4)}`}}},

{id:'geominf',chap:'Arithmétiques et géométriques',pts:1,gen(R,F){
  const u0=R.nz(-10,10),q=R.pick([0.5,-0.5,0.2,0.8,0.25,-0.2,0.9,0.75]);
  return{v:{u0,q},text:`<p>Somme infinie u₀ + u₁ + u₂ + … d'une suite géométrique de premier terme u₀ = ${F0(u0)} et de raison ${F0(q)} ?</p>`,
    fields:[{label:'S',unit:'',ans:u0/(1-q),d:4,s:1,hint:H.dec}],
    sol:`|q| = ${F0(Math.abs(q))} &lt; 1 : la somme converge
S = u₀ / (1 − q) = ${F0(u0)} / (1 − ${q<0?'('+F0(q)+')':F0(q)}) = ${F.n(u0/(1-q),4)}`}}},

{id:'ag',chap:'Arithmético-géométriques',pts:3,gen(R,F){
  let a,b,u0,w;do{a=R.pick([2,3,-2,0.5,0.8,-0.5,1.5]);b=R.nz(-8,8);u0=R.int(-5,10);w=b/(1-a)}while(u0===w);
  const n=R.int(4,8),un=w+(u0-w)*Math.pow(a,n);
  return{v:{a,b,u0,n},text:`<p>uₙ₊₁ = ${F0(a)} uₙ ${b<0?'−':'+'} ${Math.abs(b)} et u₀ = ${F0(u0)}. Calcule u₁, le point fixe ω, puis u${SUB(n)} avec la forme explicite.</p>`,
    fields:[{label:'u₁',unit:'',ans:a*u0+b,d:4,s:1,hint:H.dec},{label:'ω',unit:'',ans:w,d:4,s:1,hint:H.dec},{label:'u'+SUB(n),unit:'',ans:un,d:4,s:1,hint:H.dec}],
    sol:`u₁ = ${F0(a)} × ${F0(u0)} ${b<0?'−':'+'} ${Math.abs(b)} = ${F.n(a*u0+b,4)}
ω = ${F0(a)} ω ${b<0?'−':'+'} ${Math.abs(b)}  →  ω = b/(1 − a) = ${F.n(w,4)}
vₙ = uₙ − ω est géométrique de raison ${F0(a)}  →  uₙ = ω + (u₀ − ω) × ${F0(a)}ⁿ
u${SUB(n)} = ${F.n(w,4)} + (${F.n(u0-w,4)}) × ${F0(a)}${SUP(n)} = ${F.n(un,4)}`}}},

{id:'aglimite',chap:'Arithmético-géométriques',pts:3,gen(R,F){
  const a=R.pick([0.5,0.6,0.7,0.8,0.9]),w=R.pick([20,50,100,150]),T0=w+R.pick([50,100,130,200]),eps=R.pick([1,5,10]);
  const b=Math.round(w*(1-a)*1000)/1000;
  let n=0;const lim=Math.log(eps/(T0-w))/Math.log(a);n=Math.floor(lim)+1;
  return{v:{a,b,T0,eps},text:`<p>Un objet refroidit selon Tₙ₊₁ = ${F0(a)} Tₙ + ${F0(b)}, avec T₀ = ${T0} °C. Température limite, puis premier rang n où l'écart à cette limite est strictement inférieur à ${eps} °C ?</p>`,
    fields:[{label:'limite',unit:'°C',ans:w,d:2,tol:0.01,hint:H.pos},{label:'n',unit:'',ans:n,d:0,tol:0,hint:H.ent}],
    sol:`ω = ${F0(a)} ω + ${F0(b)}  →  ω = ${F0(b)}/(1 − ${F0(a)}) = ${w} °C
Tₙ = ${w} + ${T0-w} × ${F0(a)}ⁿ
${T0-w} × ${F0(a)}ⁿ &lt; ${eps}  ⇔  n &gt; ln(${eps}/${T0-w}) / ln ${F0(a)} = ${F.n(lim,3)}  →  n = ${n}`,
    note:`<p class="mds-note">Piège : ln ${F0(a)} &lt; 0, l'inégalité change de sens quand on divise.</p>`}}},

{id:'seuil',chap:'Arithmétiques et géométriques',pts:2,gen(R,F){
  const t=R.pick([5,8,10,12,15,20]),k=R.pick([2,3,4,5,10]),q=1+t/100;
  const x=Math.log(k)/Math.log(q),n=Math.ceil(x-1e-12);
  return{v:{t,k},text:`<p>Une population augmente de ${t} % par période : Pₙ = P₀ × ${F0(q)}ⁿ. Au bout de combien de périodes (nombre entier) aura-t-elle été multipliée par ${k} au moins ?</p>`,
    fields:[{label:'n',unit:'',ans:n,d:0,tol:0,hint:H.ent}],
    sol:`${F0(q)}ⁿ ≥ ${k}  ⇔  n ≥ ln ${k} / ln ${F0(q)} = ${F.n(x,3)}
le plus petit entier : n = ${n}`}}},

{id:'conjsuite',chap:'Convergence',pts:2,gen(R,F){
  const a=R.nz(-9,9),c=R.int(1,4);
  return{v:{a,c},text:`<p>Limite de uₙ = √(${c*c===1?'':c*c}n² ${a<0?'−':'+'} ${Math.abs(a)}n) − ${c===1?'':c}n ?</p>`,
    fields:[{label:'limite',unit:'',ans:a/(2*c),d:4,tol:0.002,s:1,hint:H.dec}],
    sol:`Forme ∞ − ∞ : conjugué  →  uₙ = (${c*c}n² ${a<0?'−':'+'} ${Math.abs(a)}n − ${c*c}n²)/(√(${c*c}n² ${a<0?'−':'+'} ${Math.abs(a)}n) + ${c}n) = ${F0(a)}n/(√(…) + ${c}n)
on divise par n : ${F0(a)}/(√(${c*c} ${a<0?'−':'+'} ${Math.abs(a)}/n) + ${c})  →  ${F0(a)}/${2*c} = ${F.n(a/(2*c),4)}`}}},

{id:'limrat',chap:'Convergence',pts:1,gen(R,F){
  const a=R.nz(-9,9),b=R.int(-9,9),c=R.int(-9,9),d=R.nz(1,9),e=R.int(1,9);
  return{v:{a,b,c,d,e},text:`<p>Limite de uₙ = (${poly([a,b,c],'n')}) / (${poly([d,0,e],'n')}) ?</p>`,
    fields:[{label:'limite',unit:'',ans:a/d,d:4,tol:0.002,s:1,hint:H.dec}],
    sol:`On factorise par n² en haut et en bas : les autres termes tendent vers 0
limite = ${F0(a)}/${F0(d)} = ${F.n(a/d,4)}`}}},

{id:'variation',chap:'Variations et bornes',pts:1,gen(R,F){
  const t=R.int(0,3),a=R.nz(-6,6),b=R.int(-9,9),c=R.int(1,9),q=R.pick([2,3,0.5,0.25,-2,-0.5]),k=R.int(1,5);
  let txt,rep,why;
  if(t===0){txt=`uₙ = ${poly([a,b],'n')}`;rep=a>0?VARS[0]:VARS[1];why=`uₙ₊₁ − uₙ = ${F0(a)} ${a>0?'&gt;':'&lt;'} 0`}
  else if(t===1){txt=`uₙ = ${c} × ${q<0?'('+F0(q)+')':F0(q)}ⁿ`;rep=q<0?VARS[2]:q>1?VARS[0]:VARS[1];why=q<0?'q &lt; 0 : les termes changent de signe à chaque rang':`uₙ₊₁/uₙ = ${F0(q)} ${q>1?'&gt;':'&lt;'} 1 avec des termes positifs`}
  else if(t===2){txt=`uₙ = (n − ${k})² pour n ≥ 0`;rep=VARS[2];why=`les termes décroissent jusqu'à u${SUB(k)} = 0 puis croissent`}
  else{txt=`uₙ = ${c}/(n + 1)`;rep=VARS[1];why='le dénominateur augmente, le numérateur positif est fixe'}
  return{v:{t,a,b,c,q,k},text:`<p>Sens de variation de la suite ${txt} ?</p>`,
    fields:[{label:'variation',type:'choix',options:VARS.slice(),ans:VARS.indexOf(rep)}],
    sol:`${why}
réponse : ${rep}`}}},

{id:'extraites',chap:'Adjacentes et extraites',pts:2,gen(R,F){
  const a=R.int(0,5),b=R.nz(1,6);
  const conv=a===0;
  return{v:{a,b},text:`<p>uₙ = (−1)ⁿ (${a?a+' + ':''}${b}/n), pour n ≥ 1. Limites des sous-suites u₂ₙ et u₂ₙ₊₁ ; (uₙ) converge-t-elle ?</p>`,
    fields:[{label:'lim u₂ₙ',unit:'',ans:a,d:2,tol:0.01,s:1,hint:H.sig},{label:'lim u₂ₙ₊₁',unit:'',ans:-a,d:2,tol:0.01,s:1,hint:H.sig},{label:'converge ?',type:'choix',options:['oui','non'],ans:conv?0:1}],
    sol:`u₂ₙ = ${a?a+' + ':''}${b}/(2n)  →  ${a}
u₂ₙ₊₁ = −(${a?a+' + ':''}${b}/(2n + 1))  →  ${F0(-a)}
${conv?'les deux sous-suites tendent vers 0 (et couvrent tous les rangs) : (uₙ) converge vers 0':'deux limites différentes : (uₙ) diverge'}`}}},

{id:'monotone',chap:'Convergence',pts:1,gen(R,F){
  const k=R.int(0,T_MONO.length-1),[s,rep]=T_MONO[k];
  return{v:{k},text:`<p>Une suite est ${s}. Que peut-on en conclure ?</p>`,
    fields:[{label:'conclusion',type:'choix',options:CONCL.slice(),ans:CONCL.indexOf(rep)}],
    sol:`Théorème de convergence monotone : croissante + majorée, ou décroissante + minorée → converge ; croissante non majorée → +∞ ; décroissante non minorée → −∞
réponse : ${rep}`}}}

];
})();
