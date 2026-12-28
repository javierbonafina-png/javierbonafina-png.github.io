/* Aportes voluntarios: enlace externo oficial; no se recogen datos de pago. */
(()=>{"use strict";
const routes=/^\/(?:libros|ensayos|literatura|cuentos|educacion|investigaciones|resenas|lecturas)\/[^/]+\/(?:index\.html|original\.html)?$/;
if(!routes.test(location.pathname))return;
function add(){if(document.getElementById("jb-paypal-aporte"))return;const main=document.querySelector("main");const footer=document.querySelector("footer");if(!main&&!footer)return;
const section=document.createElement("aside");section.id="jb-paypal-aporte";section.setAttribute("aria-labelledby","jb-paypal-titulo");section.style.cssText="margin:2rem auto;padding:1.25rem 1.5rem;border:1px solid #b39a76;border-left:3px solid #b39a76;background:#f4f1e9;color:#273b3e;max-width:900px;box-sizing:border-box";
const title=document.createElement("h2");title.id="jb-paypal-titulo";title.textContent="Acompañar la escritura y la investigación";title.style.cssText="font-size:1.3rem;margin:0 0 .6rem;font-weight:normal";
const p=document.createElement("p");p.textContent="Si querés acompañar este proyecto intelectual independiente, podés realizar un aporte voluntario desde cualquier lugar del mundo. La lectura de las obras de acceso libre no requiere pago.";p.style.margin="0 0 .9rem";
const a=document.createElement("a");a.href="https://www.paypal.com/ncp/payment/BGZTW3WXQMPHG";a.target="_blank";a.rel="noopener noreferrer";a.textContent="Colaborar mediante PayPal · USD";a.style.cssText="display:inline-block;background:#003087;color:#fff;text-decoration:none;padding:12px 18px;border-radius:4px;font:600 14px/1.4 system-ui;max-width:100%;box-sizing:border-box";
const local=document.createElement("a");local.href="/#colaborar";local.textContent="Otras formas de colaborar";local.style.cssText="display:inline-block;margin:12px 0 0 12px;color:#273b3e;font:14px system-ui;text-decoration:underline";
section.append(title,p,a,local);if(main)main.append(section);else footer.before(section);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",add,{once:true});else add();
})();