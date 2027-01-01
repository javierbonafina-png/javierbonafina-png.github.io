// Referencias bibliográficas, sin depender de estadísticas ni consentimiento.
(()=>{if(/^\/(libros|ensayos|literatura|educacion|investigaciones|resenas)\//.test(location.pathname)||/^\/historia-de-(corea|vietnam)\/(?:index\.html)?$/.test(location.pathname)){const s=document.createElement("script");s.src="/citas.js?v=20261218-2";s.defer=true;document.head.append(s)}})();
// Herramientas locales de lectura; independientes de las estadísticas y del consentimiento.
(()=>{if(/^\/(ensayos|literatura|educacion|investigaciones|resenas)\//.test(location.pathname)){const s=document.createElement("script");s.src="/lectura.js?v=20261218-3";s.defer=true;document.head.append(s)}})();
// Herramientas de difusión locales, sin depender del consentimiento.
(()=>{const s=document.createElement("script");s.src="/difusion.js?v=20261218";s.defer=true;document.head.append(s)})();
(()=>{"use strict";
const ID="G-CESTZ52HPY", KEY="jb-analytics-consent", OWNER_KEY="jb-author-excluded";
let authorMode=false, authorActivated=false, authorPersisted=false;
try{authorMode=localStorage.getItem(OWNER_KEY)==="yes";authorPersisted=authorMode;}catch{}
try{const u=new URL(location.href);if(u.searchParams.get("modo")==="autor"){authorMode=true;authorActivated=true;try{localStorage.setItem(OWNER_KEY,"yes");localStorage.setItem(KEY,"no");authorPersisted=localStorage.getItem(OWNER_KEY)==="yes";}catch{}u.searchParams.delete("modo");history.replaceState(null,"",u.pathname+u.search+u.hash);}}catch{}
let enabled=false, started=false, interval, elapsed=0, reached=new Set(), last=performance.now();
const path=location.pathname.replace(/index\.html$/,"");
const full=/^\/(ensayos|literatura|educacion|investigaciones|resenas)\/[^/]+\/(?:original\.html)?$/.test(path)||path==="/lecturas/dialogos-imprudentes/";
const reader=()=>{if(!full)return null;const main=document.querySelector("main");if(!main||main.querySelector("iframe[src*=\".pdf\"],object[data*=\".pdf\"],embed[src*=\".pdf\"]"))return null;const articles=main.querySelectorAll("article");const body=articles.length===1?articles[0]:main.querySelector(".source,pre");return body&&body.textContent.trim().length>=600?body:null;};
const category=path.startsWith("/literatura/")?"Literatura":path.startsWith("/ensayos/")?"Ensayo":path.startsWith("/educacion/")?"Educación":path.startsWith("/libros/")||path.startsWith("/lecturas/dialogos")?"Libro":path.startsWith("/historia-")?"Historia":path.startsWith("/biblioteca")?"Biblioteca":path.startsWith("/investigaciones/")?"Investigación":path.startsWith("/resenas/")?"Reseña":path.startsWith("/difusion/")?"Difusión":path.startsWith("/cartas-desde-la-bruma/")?"Correspondencia":"Página";
const title=(document.querySelector("h1")?.textContent||document.title).trim().slice(0,100);
function send(name,params={}){if(enabled)window.gtag("event",name,{work_title:title,work_category:category,...params});}
window.addEventListener("jb:public-action",e=>{const action=e.detail?.action;if(["copy_link","copy_citation","native_share","share_whatsapp","share_email"].includes(action))send(action==="copy_citation"?"work_citation_copy":"work_share_action",{share_action:action});});
let lastActivity=performance.now(),target=null;
for(const name of ["scroll","pointerdown","keydown","touchstart"])window.addEventListener(name,()=>{lastActivity=performance.now()},{passive:true});
document.addEventListener("visibilitychange",()=>{last=performance.now();if(!document.hidden)lastActivity=last;});
function measure(){
 const now=performance.now(),delta=Math.min((now-last)/1000,2);last=now;
 if(!enabled||document.hidden||now-lastActivity>90000||!full)return;
 const el=target||(target=reader());if(!el)return;
 const r=el.getBoundingClientRect();if(r.top>=innerHeight||r.bottom<=0)return;
 elapsed+=delta;
 if(elapsed>=5&&!reached.has("start")){reached.add("start");send("reading_start");}
 if(elapsed>=30&&!reached.has("30s")){reached.add("30s");send("reading_active_30s");}
 const pct=Math.max(0,Math.min(100,(innerHeight-r.top)/Math.max(1,r.height)*100));
 for(const n of [25,50,75,90])if(pct>=n&&elapsed>=10&&!reached.has(n)){reached.add(n);send("reading_progress",{percent_read:n,active_seconds:Math.round(elapsed)});send("reading_depth_"+n,{active_seconds:Math.round(elapsed)});}
 if(pct>=90&&elapsed>=60&&!reached.has("engaged")){reached.add("engaged");send("reading_engaged",{percent_read:90,active_seconds:Math.round(elapsed)});}
}

// Contador optativo: una misma ruta para todo el sitio; GoatCounter deduplica
// recargas y navegación en la misma sesión (hasta ocho horas).
const GOAT="https://javierbonafina.goatcounter.com", GOAT_PATH="/visitas-sitio";
let goatRequested=false, goatCounted=false;
function recordVisitor(){
 if(!enabled||authorMode||goatCounted||navigator.webdriver)return;
 const gc=window.goatcounter;
 if(gc&&typeof gc.count==="function"){
  if(typeof gc.filter==="function"&&gc.filter())return;
  goatCounted=true;gc.count({path:GOAT_PATH,title:"Visitas del sitio",referrer:""});return;
 }
 if(goatRequested)return;
 goatRequested=true;
 const s=document.createElement("script");
 s.src="https://gc.zgo.at/count.js";s.async=true;s.referrerPolicy="no-referrer";
 s.setAttribute("data-goatcounter",GOAT+"/count");
 s.setAttribute("data-goatcounter-settings",JSON.stringify({no_onload:true,no_events:true,path:GOAT_PATH,title:"Visitas del sitio",referrer:""}));
 s.addEventListener("load",()=>{goatRequested=false;if(window.goatcounter&&typeof window.goatcounter.count==="function")recordVisitor();});
 s.addEventListener("error",()=>{goatRequested=false;});
 document.head.append(s);
}
function mountPublicCounter(){
 if(document.getElementById("jb-visitor-counter"))return;
 const footer=document.querySelector("footer")||document.body;
 const box=document.createElement("div");box.id="jb-visitor-counter";box.style.cssText="display:block;text-align:center;margin:12px auto;padding:6px 12px;max-width:34rem;font:14px/1.5 system-ui;color:inherit";
 const label=document.createElement("strong");label.textContent="Visitas registradas desde el 1 de enero de 2027: ";
 const value=document.createElement("span");value.textContent="Consultando…";value.setAttribute("aria-live","polite");
 const note=document.createElement("small");note.style.cssText="display:block;font:12px/1.5 system-ui;opacity:.9";note.textContent="Visitas con consentimiento; las recargas de una misma sesión no se suman. Actualización periódica.";
 box.append(label,value,note);footer.append(box);
 // Consultar el agregado público no registra una visita ni transmite el identificador de página.
 fetch(GOAT+"/counter/TOTAL.json",{credentials:"omit",referrerPolicy:"no-referrer"})
 .then(r=>{if(!r.ok)throw new Error("Contador no disponible");return r.json();})
 .then(data=>{const count=String(data.count??"");if(!/^\d[\d,.\s\u00a0\u202f]*$/.test(count))throw new Error("Respuesta inválida");value.textContent=count;})
 .catch(()=>{value.textContent="No disponible temporalmente";});
}

function start(){if(enabled||authorMode)return;enabled=true;window["ga-disable-"+ID]=false;if(!started){started=true;window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments);};window.gtag("js",new Date());window.gtag("config",ID,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+path});const script=document.createElement("script");script.async=true;script.src="https://www.googletagmanager.com/gtag/js?id="+ID;document.head.append(script);}else{window.gtag("config",ID,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+path});}last=lastActivity=performance.now();interval=setInterval(measure,1000);recordVisitor();}
function save(v){try{localStorage.setItem(KEY,v);}catch{}if(v==="yes")start();else{enabled=false;window["ga-disable-"+ID]=true;clearInterval(interval);for(const c of document.cookie.split(";")){const n=c.split("=")[0].trim();if(/^_ga(?:_|$)/.test(n))document.cookie=n+"=; Max-Age=0; path=/; SameSite=Lax";}}}
let choice;try{choice=localStorage.getItem(KEY);}catch{}if(authorMode){choice="no";save("no");}
const panel=document.createElement("aside");panel.id="jb-privacy-panel";panel.setAttribute("aria-label","Privacidad de estadísticas");panel.style.cssText="position:fixed;bottom:max(12px,env(safe-area-inset-bottom));left:12px;z-index:1000;max-height:calc(100dvh - 32px);overflow:auto;max-width:min(380px,calc(100vw - 24px));background:#f4f1e9;color:#273b3e;border:1px solid #b39a76;padding:14px;font:14px/1.5 system-ui;box-shadow:0 2px 12px #0002";panel.innerHTML='<strong>Estadísticas de lectura</strong><p>Con tu permiso, Google Analytics registra visitas, navegación, avance estimado de lectura, accesos a PDF y acciones de difusión mediante cookies. GoatCounter registra una visita por sesión para el contador público, sin almacenar tu dirección IP ni usar cookies. El agregado se consulta sin registrar tu visita. No solicitamos tu nombre. Puedes rechazar o cambiar tu elección. <a href="https://policies.google.com/privacy?hl=es" target="_blank" rel="noopener noreferrer">Privacidad de Google</a> · <a href="https://www.goatcounter.com/help/privacy" target="_blank" rel="noopener noreferrer">Privacidad de GoatCounter</a>.</p><button type="button" data-choice="yes">Aceptar estadísticas</button> <button type="button" data-choice="no">Rechazar</button>';if(authorMode)panel.innerHTML='<strong>Modo autor activo</strong><p>'+ (authorPersisted?'Las visitas de este navegador no se registrarán en las estadísticas de lectura. La exclusión se mantiene hasta que la desactives o borres los datos del sitio.':'Esta visita no se registra. El almacenamiento del navegador no permite guardar la exclusión para futuras visitas.') +'</p><button type="button" data-author-exit="yes">Desactivar modo autor</button> <button type="button" data-author-close="yes">Cerrar</button>';document.body.append(panel);const privacyStyle=document.createElement("style");privacyStyle.textContent="#jb-privacy-panel{background:#f4f1e9!important;color:#273b3e!important}#jb-privacy-panel p,#jb-privacy-panel strong,#jb-privacy-panel a{color:#273b3e!important}#jb-privacy-panel button{min-height:44px;padding:8px 10px;background:#faf8f2!important;color:#273b3e!important;border:1px solid #52666b;margin:3px;font:14px system-ui;cursor:pointer}#jb-privacy-panel[hidden]{display:none!important}#jb-privacy-panel button:focus-visible{outline:3px solid #815168;outline-offset:2px}";document.head.append(privacyStyle);panel.hidden=!!choice&&!authorActivated; if(choice==="yes")start();else window["ga-disable-"+ID]=true;
const settings=document.createElement("button");settings.type="button";settings.textContent=authorMode?"Privacidad y estadísticas (modo autor)":"Privacidad y estadísticas";settings.setAttribute("aria-controls",panel.id);settings.setAttribute("aria-expanded",String(!panel.hidden));settings.style.cssText="display:block;margin:12px auto;padding:7px;font:13px system-ui;background:transparent;color:inherit;border:1px solid currentColor";(document.querySelector("footer")||document.body).append(settings);settings.addEventListener("click",()=>{panel.hidden=!panel.hidden;settings.setAttribute("aria-expanded",String(!panel.hidden));if(!panel.hidden)panel.querySelector("[data-choice]")?.focus();});panel.addEventListener("click",e=>{if(e.target.closest("[data-author-exit]")){try{localStorage.removeItem(OWNER_KEY);localStorage.removeItem(KEY);}catch{}location.reload();return;}if(e.target.closest("[data-author-close]")){panel.hidden=true;settings.setAttribute("aria-expanded","false");return;}const v=e.target.closest("[data-choice]")?.dataset.choice;if(v){save(v);panel.hidden=true;settings.setAttribute("aria-expanded","false");}});
mountPublicCounter();
document.addEventListener("click",e=>{const a=e.target.closest("a[href]");if(!a||!enabled)return;let u;try{u=new URL(a.href);}catch{return;}if(!/^https?:$/.test(u.protocol))return;const card=a.closest("article");const work=(card?.querySelector("h3,h2")?.textContent||title).trim().slice(0,100);const label=(a.textContent||"").trim().slice(0,100);if(/\.pdf$/i.test(u.pathname)){send("work_pdf_click",{work_title:work,link_domain:u.hostname});send(a.hasAttribute("download")?"work_pdf_download_intent":"work_pdf_open",{work_title:work,link_domain:u.hostname});}else if(a.hasAttribute("download"))send("work_file_download_intent",{work_title:work,link_domain:u.hostname});else if(u.origin!==location.origin){send("work_external_click",{work_title:work,link_domain:u.hostname,link_label:label});if(u.hostname==="javierbonafina.substack.com"||(u.hostname==="whatsapp.com"&&u.pathname.startsWith("/channel/")))send("newsletter_open",{link_domain:u.hostname});}else if(u.pathname===location.pathname&&u.hash){if(/^#(?:leer|access|descargar)$/.test(u.hash))send("work_reader_intent",{work_title:work,link_target:u.hash});}else if(/^\/(literatura|ensayos|lecturas|libros|educacion|investigaciones|resenas)\//.test(u.pathname)||/^\/historia-/.test(u.pathname))send("work_open_click",{work_title:work,link_path:u.pathname});},true);
})();
/* Aportes voluntarios, independientes del consentimiento de estadísticas. */
(()=>{if(!/^\/(?:libros|ensayos|literatura|cuentos|educacion|investigaciones|resenas|lecturas)\/[^/]+\/(?:index\.html|original\.html)?$/.test(location.pathname))return;if(document.querySelector('script[data-jb-aportes]'))return;const s=document.createElement("script");s.src="/aportes-voluntarios.js?v=20261228";s.dataset.jbAportes="1";s.defer=true;document.head.append(s)})();
