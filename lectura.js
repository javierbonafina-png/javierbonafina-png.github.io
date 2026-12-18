(()=>{"use strict";
if(!/^\/(ensayos|literatura|educacion|investigaciones|resenas)\//.test(location.pathname))return;
const main=document.querySelector("main");if(!main||main.querySelector('iframe[src*=".pdf"],object[data*=".pdf"],embed[src*=".pdf"]'))return;
const articles=main.querySelectorAll("article");const transcribed=articles.length!==1&&!!main.querySelector(".source,pre");const target=articles.length===1?articles[0]:transcribed?main:null;
if(!target||target.textContent.trim().length<600||document.querySelector(".jb-reading-tools"))return;
const clean=target.cloneNode(true);
// Contar y escuchar el texto de la obra, no la navegación ni el aparato editorial.
clean.querySelectorAll("nav,details,header,footer,script,style,button,aside,.byline,.eyebrow,.keywords,.download,.jb-related,.jb-reading-tools,.jb-citation,.jb-reference,.jb-auto-index,#como-citar,[hidden],[aria-hidden='true'],sup a").forEach(x=>x.remove());
const end=[...clean.querySelectorAll("h2,h3,h4")].find(h=>/^(?:\d+[\s.)-]+)?(?:bibliograf[ií]a|referencias(?: bibliogr[aá]ficas)?|fuentes(?: documentales| consultadas)?|notas(?: al pie| y referencias)?|c[oó]mo citar)(?:\s|$|:)/i.test(h.textContent.trim()));
if(end){const range=document.createRange();range.selectNodeContents(clean);range.setStartBefore(end);range.deleteContents()}
clean.querySelectorAll("p").forEach(p=>{if(/^(?:Javier(?: Gustavo)? Bonafina|C[oó]mo citar este (?:ensayo|texto|art[ií]culo))\s*$/i.test(p.textContent.trim())||p.querySelector("a[href='#como-citar']"))p.remove()});
clean.querySelectorAll("br").forEach(br=>br.replaceWith(document.createTextNode(" ")));
const blockSelector="h1,h2,h3,h4,h5,h6,p,li,blockquote,pre,td,th,figcaption";
let blocks=[...clean.querySelectorAll(blockSelector)].filter(el=>!el.querySelector(blockSelector)).map(el=>el.textContent.replace(/\s+/g," ").trim()).filter(Boolean);
if(transcribed){const pages=[...clean.querySelectorAll(".source,pre")].filter(el=>!el.parentElement?.closest(".source,pre"));const raw=pages.map(el=>el.textContent).join("\n\n");const part=raw.split(/^\s*(?:referencias bibliogr[aá]ficas|bibliograf[ií]a(?: general)?|fuentes documentales)\s*:?\s*$/im)[0];blocks=part.split(/\n\s*\n/).map(s=>s.replace(/\s+/g," ").trim()).filter(Boolean)}
if(!blocks.length){const plain=clean.textContent.trim();if(plain)blocks.push(plain)}
const words=blocks.join(" ").trim().split(/\s+/).filter(Boolean).length;
if(words<100)return;
const css=document.createElement("link");css.rel="stylesheet";css.href="/lectura.css?v=20261218-3";document.head.append(css);
document.body.classList.add("jb-reading-page");target.classList.add("jb-reading-content");
const root=document.createElement("aside");root.className="jb-reading-tools";root.setAttribute("aria-label","Opciones de lectura");
const meta=document.createElement("div");meta.className="jb-reading-meta";meta.textContent="Lectura estimada: "+Math.max(1,Math.round(words/300))+" min";meta.title="Lectura silenciosa: 300 palabras por minuto, sin bibliografía final.";
const actions=document.createElement("div");actions.className="jb-reading-actions";
function button(label,aria,fn){const b=document.createElement("button");b.type="button";b.textContent=label;if(aria)b.setAttribute("aria-label",aria);b.addEventListener("click",fn);actions.append(b);return b}
const sizeKey="jb-reading-font",themeKey="jb-reading-theme";const values=[0.9,1,1.12,1.25,1.4,1.55];let size=1;let dark=false;
try{let n=Number(localStorage.getItem(sizeKey));if(values.includes(n))size=n;dark=localStorage.getItem(themeKey)==="dark"}catch{}
const status=document.createElement("span");status.className="jb-reading-size";status.setAttribute("aria-live","polite");
function store(k,v){try{localStorage.setItem(k,v)}catch{}}
const minus=button("A−","Reducir el tamaño de letra",()=>setSize(values[Math.max(0,values.indexOf(size)-1)]));
actions.append(status);
const plus=button("A+","Aumentar el tamaño de letra",()=>setSize(values[Math.min(values.length-1,values.indexOf(size)+1)]));
button("Restablecer","Restablecer el tamaño de letra",()=>setSize(1));
const mode=button("Modo nocturno",null,()=>setTheme(!dark));mode.setAttribute("aria-pressed","false");
button("Imprimir",null,()=>window.print());
const bar=document.createElement("progress");bar.className="jb-reading-progress";bar.max=100;bar.value=0;bar.setAttribute("aria-label","Avance de lectura");
const pct=document.createElement("span");pct.className="jb-reading-pct";pct.textContent="0 %";pct.setAttribute("aria-hidden","true");
const progressRow=document.createElement("div");progressRow.className="jb-reading-progress-row";progressRow.append(bar,pct);
root.append(meta,actions,progressRow);
// Reproducción voluntaria, accesible con teclado y lectores de pantalla.
const listen=document.createElement("section");listen.className="jb-listen";listen.setAttribute("aria-label","Escuchar la obra");
const listenHeading=document.createElement("h2");listenHeading.textContent="Escuchar el texto";
const listenInfo=document.createElement("p");listenInfo.className="jb-listen-info";
const live=document.createElement("p");live.className="jb-listen-status";live.setAttribute("role","status");live.setAttribute("aria-live","polite");
const controls=document.createElement("div");controls.className="jb-reading-actions";
listen.append(listenHeading,listenInfo,controls,live);root.append(listen);
function listenButton(label,fn){const b=document.createElement("button");b.type="button";b.textContent=label;b.addEventListener("click",fn);controls.append(b);return b}
const synth=window.speechSynthesis;
let generation=0,active=false,paused=false,pos=0,current=null;
const chunks=[];
for(const block of blocks){let remainder=block;while(remainder.length>240){let cut=remainder.lastIndexOf(" ",240);if(cut<1)cut=240;const sentence=Math.max(remainder.lastIndexOf(". ",cut),remainder.lastIndexOf("? ",cut),remainder.lastIndexOf("! ",cut));if(sentence>90)cut=sentence+1;chunks.push(remainder.slice(0,cut).trim());remainder=remainder.slice(cut).trim()}if(remainder)chunks.push(remainder)}
let play,pause,stop;
function reset(message){generation++;active=false;paused=false;pos=0;current=null;if(synth)synth.cancel();if(play){play.disabled=false;pause.disabled=true;pause.textContent="Pausar";stop.disabled=true}live.textContent=message}
function speakNext(token){if(token!==generation||!active)return;if(pos>=chunks.length){reset("Lectura finalizada.");return}
const u=new SpeechSynthesisUtterance(chunks[pos]);u.lang="es-AR";u.rate=1;
const voices=synth.getVoices().filter(v=>/^es(?:[-_]|$)/i.test(v.lang));
const voice=voices.find(v=>/^es[-_]AR$/i.test(v.lang)&&v.localService)||voices.find(v=>/^es[-_]AR$/i.test(v.lang))||voices.find(v=>v.localService)||voices[0];if(voice){u.voice=voice;u.lang=voice.lang}
current=u;u.onend=()=>{if(token!==generation||!active)return;pos++;speakNext(token)};u.onerror=e=>{if(token!==generation)return;reset("No se pudo continuar la lectura. Probá de nuevo o usá tu lector de pantalla.")};synth.speak(u)}
if(synth&&typeof window.SpeechSynthesisUtterance==="function"){
listenInfo.textContent="Voz sintética en español del navegador o dispositivo; no es la voz de Javier Bonafina. Duración orientativa: "+Math.max(1,Math.round(words/150))+" min.";
play=listenButton("Reproducir voz sintética",()=>{if(active)return;generation++;const token=generation;pos=0;active=true;paused=false;play.disabled=true;pause.disabled=false;stop.disabled=false;live.textContent="Reproduciendo voz sintética.";try{synth.cancel();speakNext(token)}catch{reset("No se pudo iniciar la lectura.")}});
pause=listenButton("Pausar",()=>{if(!active)return;try{if(paused){synth.resume();paused=false;pause.textContent="Pausar";live.textContent="Lectura reanudada."}else{synth.pause();paused=true;pause.textContent="Reanudar";live.textContent="Lectura en pausa."}}catch{reset("No se pudo pausar o reanudar.")}});pause.disabled=true;
stop=listenButton("Detener",()=>reset("Lectura detenida."));stop.disabled=true;
window.addEventListener("pagehide",()=>{if(active)reset("")});
}else{listenInfo.textContent="La lectura automática no está disponible en este navegador. El texto HTML se mantiene accesible para tu lector de pantalla."}
// Las grabaciones aprobadas por el autor reemplazan la voz sintética cuando están disponibles.
fetch("/narraciones.json",{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error("Sin catálogo");return r.json()}).then(catalog=>{
const path=location.pathname.replace(/index\.html$/,"").replace(/\/?$/,"/");
const record=catalog[path];if(!record||typeof record.src!=="string"||!["grabacion","voz-sintetica-autorizada"].includes(record.tipo))return;
const url=new URL(record.src,location.origin);if(url.origin!==location.origin||!/^https?:$/.test(url.protocol))return;
const audio=document.createElement("audio");audio.controls=true;audio.preload="none";audio.src=url.href;
audio.setAttribute("aria-label",record.tipo==="grabacion"?"Grabación de Javier Bonafina":"Narración con voz sintética personalizada autorizada por Javier Bonafina");
const fallback=document.createElement("button");fallback.type="button";fallback.textContent="Usar lectura sintética del dispositivo";fallback.hidden=!play;
audio.addEventListener("play",()=>{if(active)reset("")});
fallback.addEventListener("click",()=>{audio.pause();controls.hidden=false;fallback.hidden=true;play?.focus()});
if(active)reset("");controls.hidden=true;listenInfo.textContent=record.tipo==="grabacion"?"Narrado por Javier Bonafina.":"Narración con voz sintética personalizada y autorizada por Javier Bonafina.";
listen.insertBefore(audio,controls);listen.insertBefore(fallback,controls);
}).catch(()=>{});

const heading=main.querySelector("h1");
if(heading&&target.contains(heading)){heading.after(root)}else{target.before(root)}
function setSize(v){size=v;const nodes=[...target.querySelectorAll("p,li,blockquote,pre,td,figcaption,.source")].filter(e=>!e.closest("nav,.jb-reading-tools,.jb-related,details.toc"));if(target.matches(".source,pre"))nodes.push(target);for(const el of nodes){if(!el.dataset.jbOriginalFont)el.dataset.jbOriginalFont=String(parseFloat(getComputedStyle(el).fontSize)||18)}for(const el of nodes){el.style.setProperty("font-size",(Number(el.dataset.jbOriginalFont)*size).toFixed(2)+"px","important")}status.textContent=Math.round(size*100)+" %";minus.disabled=size===values[0];plus.disabled=size===values[values.length-1];store(sizeKey,String(size));schedule()}
function setTheme(v){dark=v;document.documentElement.classList.toggle("jb-night",dark);mode.setAttribute("aria-pressed",String(dark));mode.textContent=dark?"Modo claro":"Modo nocturno";store(themeKey,dark?"dark":"light")}
let queued=false;function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;const r=target.getBoundingClientRect();const start=Math.max(0,window.innerHeight-r.top);const percent=Math.round(Math.min(100,Math.max(0,start/Math.max(1,r.height)*100)));bar.value=percent;pct.textContent=percent+" %"})}
setSize(size);setTheme(dark);window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule,{passive:true});
const existing=[...main.querySelectorAll("nav,details")].find(x=>/índice|contenido|sumario/i.test((x.getAttribute("aria-label")||"")+" "+(x.querySelector("h2,summary")?.textContent||""))&&x.querySelectorAll('a[href^="#"]').length>=2);
if(existing){if(!existing.id)existing.id="jb-indice-lectura";const a=document.createElement("a");a.className="jb-index-link";a.href="#"+existing.id;a.textContent="Índice";a.addEventListener("click",()=>{if(existing.tagName==="DETAILS")existing.open=true});actions.append(a)}else{
const headings=[...target.querySelectorAll("h2,h3")].filter(h=>!h.closest("nav,details,.jb-reading-tools")&&!h.matches(".subtitulo,.subtitle,.page")&&!/^(índice|referencias|bibliografía|fuentes)$/i.test(h.textContent.trim()));
if(headings.length>=3){const toc=document.createElement("details");toc.className="jb-auto-index";const summary=document.createElement("summary");summary.textContent="Índice de lectura";const list=document.createElement("ol");headings.forEach((h,i)=>{if(!h.id){let id="jb-apartado-"+(i+1);while(document.getElementById(id))id+="-x";h.id=id}const li=document.createElement("li"),a=document.createElement("a");a.href="#"+h.id;a.textContent=h.textContent.trim();li.append(a);list.append(li)});toc.append(summary,list);root.after(toc)}
}
const kind=location.pathname.split("/")[1];const routes={ensayos:["/territorios/cine/","Cine y ensayos","/territorios/pensamiento/","Historia y pensamiento"],literatura:["/territorios/literatura/","Literatura y poesía","/recorridos/#grupo-5","La ternura frente a la crueldad"],educacion:["/territorios/educacion/","Biblioteca pedagógica","/recorridos/#grupo-4","Las infancias y el conocimiento"],investigaciones:["/territorios/pensamiento/","Historia y pensamiento","/recorridos/#grupo-3","Poder, justicia y desigualdad"],resenas:["/#articulos","Artículos y reseñas","/territorios/pensamiento/","Historia y pensamiento"]};const r=routes[kind];if(r){const path=location.pathname;const thematic=[[/memoria|aftersun|universidad|benjamin|vencidos|recuerdo|ausentes/,"/recorridos/#grupo-1","Memoria, identidades y pertenencias"],[/ciudad|plata|territorio|buenos-aires|rastrero/,"/recorridos/#grupo-2","Ciudades, territorios y vida cotidiana"],[/poder|desigual|republica|1848|estado|baron|justicia|revolucion/,"/recorridos/#grupo-3","Poder, justicia y desigualdad"],[/infancia|educa|didactica|escuela|primaria/,"/recorridos/#grupo-4","Las infancias y el conocimiento"],[/amor|ternura|duelo|humanidad|herida|espera/,"/recorridos/#grupo-5","La ternura frente a la crueldad"],[/mito|dios|religion|oraculo|reencarn|espiritual/,"/recorridos/#grupo-6","Creencias, mitologías y espiritualidad"]].find(x=>x[0].test(path));if(thematic&&!r.includes(thematic[1]))r.unshift(thematic[1],thematic[2]);const box=document.createElement("aside");box.className="jb-related";const h=document.createElement("h2");h.textContent="Continuar leyendo";box.append(h);const list=document.createElement("ul");for(let i=0;i<r.length;i+=2){const li=document.createElement("li"),a=document.createElement("a");a.href=r[i];a.textContent=r[i+1];li.append(a);list.append(li)}const li=document.createElement("li"),a=document.createElement("a");a.href="/recorridos/";a.textContent="Todos los recorridos temáticos";li.append(a);list.append(li);box.append(list);const letters=document.createElement("p"),subscribe=document.createElement("a");subscribe.href="/#correspondencia";subscribe.textContent="Cartas desde la bruma";letters.append("Para recibir nuevas publicaciones y lecturas: ",subscribe,".");box.append(letters);target.after(box)}
schedule();
})();