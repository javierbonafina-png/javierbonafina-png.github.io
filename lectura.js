(()=>{"use strict";
if(!/^\/(ensayos|literatura|educacion|investigaciones|resenas)\//.test(location.pathname))return;
const main=document.querySelector("main");if(!main||main.querySelector('iframe[src*=".pdf"],object[data*=".pdf"],embed[src*=".pdf"]'))return;
const articles=main.querySelectorAll("article");const target=articles.length===1?articles[0]:main.querySelector(".source,pre");
if(!target||target.textContent.trim().length<600||document.querySelector(".jb-reading-tools"))return;
const clean=target.cloneNode(true);clean.querySelectorAll("nav,details,header,footer,script,style,button,aside").forEach(x=>x.remove());const words=clean.textContent.trim().split(/\s+/).filter(Boolean).length;
if(words<100)return;
const css=document.createElement("link");css.rel="stylesheet";css.href="/lectura.css?v=20261218";document.head.append(css);
document.body.classList.add("jb-reading-page");target.classList.add("jb-reading-content");
const root=document.createElement("aside");root.className="jb-reading-tools";root.setAttribute("aria-label","Opciones de lectura");
const meta=document.createElement("div");meta.className="jb-reading-meta";meta.textContent="Lectura estimada: "+Math.max(1,Math.ceil(words/210))+" min";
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
const heading=main.querySelector("h1");
if(heading&&target.contains(heading)){heading.after(root)}else{target.before(root)}
function setSize(v){size=v;const nodes=[...target.querySelectorAll("p,li,blockquote,pre,td,figcaption")].filter(e=>!e.closest("nav,.jb-reading-tools,.jb-related,details.toc"));if(target.matches(".source,pre"))nodes.push(target);for(const el of nodes){if(!el.dataset.jbOriginalFont)el.dataset.jbOriginalFont=String(parseFloat(getComputedStyle(el).fontSize)||18)}for(const el of nodes){el.style.setProperty("font-size",(Number(el.dataset.jbOriginalFont)*size).toFixed(2)+"px","important")}status.textContent=Math.round(size*100)+" %";minus.disabled=size===values[0];plus.disabled=size===values[values.length-1];store(sizeKey,String(size));schedule()}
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