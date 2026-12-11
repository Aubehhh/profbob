/* Service worker de profbob.fr : le site marche hors connexion.
   - pages : réseau d'abord (toujours la dernière version), copie gardée pour le hors-ligne ;
   - fichiers du site (css, js, images) : réseau d'abord aussi, copie en cache pour le hors-ligne ;
   - polices Google : cache d'abord (elles ne changent pas).
   Les compteurs de visites et le formulaire de contact ne passent jamais par le cache.
   Changer VERSION force le renouvellement du cache. */
const VERSION='pb-v24';
const CORE=['/','/matieres/','/mini-ds/','/flashcards/','/recherche/','/flashcards/cartes.js','/assets/recherche-index.js','/assets/progression.js','/notes/','/cours/statique/vecteurs/','/cours/statique/equilibre/','/cours/statique/moments/','/cours/statique/rigide/','/cours/thermo/concepts/','/cours/thermo/premier-principe/','/cours/thermo/proprietes/','/cours/thermo/volume-controle/','/cours/thermo/second-principe/','/cours/thermo/entropie/','/mini-ds/banques/thermo.js','/cours/chimie/atome/','/cours/chimie/classification/','/cours/chimie/molecules/','/cours/analyse/limites/','/cours/analyse/suites/','/cours/analyse/series/','/cours/analyse/dl/','/cours/analyse/formulaire/','/cours/statique/formulaire/','/cours/thermo/formulaire/','/cours/chimie/formulaire/','/cours/elec/formulaire/','/cours/maths/formulaire/','/cours/web/formulaire/','/cours/embarque/formulaire/','/cours/crea/formulaire/','/assets/formulaire.css','/cours/chimie/organique/','/cours/chimie/description/','/mini-ds/banques/chimie.js','/cours/elec/bases/','/cours/elec/continu/','/cours/elec/theoremes/','/cours/elec/sinusoidal/','/cours/elec/triphase/','/mini-ds/banques/elec.js','/cours/maths/complexes/','/cours/maths/derivation/','/cours/maths/integration/','/cours/maths/trigonometrie/','/mini-ds/banques/outils.js','/cours/web/bases/','/cours/web/structure/','/cours/web/css/','/cours/web/formulaires/','/mini-ds/banques/web.js','/cours/embarque/systemes/','/cours/embarque/arduino/','/cours/embarque/controle/','/cours/embarque/temps/','/mini-ds/banques/embarque.js','/mini-ds/banques/crea.js','/mini-ds/banques/analyse.js','/cours/crea/explorer/','/cours/crea/imaginer/','/cours/crea/innover/','/contact/','/404.html',
  '/assets/site.css','/assets/matieres.css','/assets/accueil.css','/assets/accueil.js','/assets/minids.css','/assets/notation.css','/assets/cours.css','/assets/cours.js',
  '/assets/minids.js','/assets/notation.js','/assets/notations.js','/assets/stats.js','/assets/pwa.js',
  '/mini-ds/matieres.js','/mini-ds/methodes.js','/assets/ue-s1.js','/ds/statique/mini-ds/banque.js','/notes/maquette-s1.js','/assets/favicon.svg','/assets/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!font)return; // compteurs, formulaires… : réseau direct
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp));return res})
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('/'))));
    return;
  }
  // fichiers du site : réseau d'abord (pour avoir tout de suite les mises à jour), cache si hors connexion ; polices : cache d'abord
  if(font){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp));return res})));return}
  e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})));
});
