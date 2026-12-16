import {siteFooter,legalPages} from './site.mjs'
import {analitica,enlaceAjustes} from './analitica.mjs'
import {sectionPages} from './sections.mjs'
import {paginaBuscador} from './buscador.mjs'
import {paginaStrefa} from './strefa.mjs'
import {paginaLista} from './lista.mjs'
import {contenidoPortada} from './portada.mjs'
import {poradnikiPages} from './poradniki-sitio.mjs'
import {KATALOG} from './katalog.mjs'
import {gazetkiPages} from './gazetki.mjs'
import {paginasAfiliados} from './afiliados.mjs'
import {metaHead,RAIZ_SERVIDA,BASE_URL,urlAbsoluta} from './seo.mjs'
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
// Categorías reales del catálogo que se enlazan desde el pie (las cinco de uso diario).
const PIE=['warzywa-i-owoce','nabial-jaja-sery','spizarnia','napoje','domowe-porzadki']
const catsPie=PIE.map(s=>(KATALOG?.cats||[]).find(c=>c.s===s)).filter(Boolean)
const footer=home=>siteFooter(home,{categories:catsPie.map(c=>c.n),categoryPaths:catsPie.map(c=>'produkty/'+c.s+'/')})
const name='Cena Koszyka'
let frameHome=null
// BreadcrumbList a partir de las migas visibles (GEO/SEO). Se omite si la página ya trae el suyo (poradniki) o no tiene URL propia.
function migasLd(title,extra){
 if(extra.portada||extra.path==null||/BreadcrumbList/.test((extra.head||'')+(extra.html||'')))return ''
 const items=[['Start',BASE_URL],...(extra.crumbs||[]).map(([l,h])=>[l,BASE_URL+h]),[title,urlAbsoluta(extra.path)]]
 const ld={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map(([name,item],i)=>({'@type':'ListItem',position:i+1,name:String(name).replace(/<[^>]+>/g,''),item}))}
 return `<script type="application/ld+json">${JSON.stringify(ld).replaceAll('<','\\u003c')}</script>`
}
// Envuelve el contenido de cada página con la cabecera y el pie comunes.
function frame(depth,title,content,extra={}){
 const home=extra.home??'../'.repeat(depth)
 const description=extra.description||title
 const nav=[['','Porównywarka','start'],['sklepy/','Sklepy','sklepy'],['ceny/','Ceny','ceny'],['gazetki/','Gazetki','gazetki'],['produkty/','Katalog','produkty'],['poradniki/','Poradniki','poradniki']]
 return `<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>${(extra.portada||extra.sinMarca)?title:title+' | '+name}</title><meta name="description" content="${safe(description)}">${metaHead({path:extra.path,title:(extra.portada||extra.sinMarca)?title:title+' | '+name,description,home,noindex:extra.noindex,ogType:extra.ogType,image:extra.image})}${migasLd(title,extra)}<link rel="stylesheet" href="${home}style.css"><link rel="icon" href="${home}favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${home}iconos/apple-touch-icon.png"><link rel="alternate" type="application/rss+xml" title="Cena Koszyka: poradniki i aktualności" href="${home}poradniki/feed.xml">${extra.head||''}</head>
  <body class="sheet${extra.portada?' portada':''}"><header><div class="wrap"><a id="brand" href="${home}"><svg class="lg" width="36" height="36" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><g class="lg-kosz"><path d="M17 31V27a15 15 0 0 1 30 0v4" fill="none" stroke="#103e35" stroke-width="5.5"/><path fill="#103e35" fill-rule="evenodd" d="M8 27h48a2.5 2.5 0 0 1 2.4 3.2L52.6 53a5 5 0 0 1-4.8 4H16.2a5 5 0 0 1-4.8-4L5.6 30.2A2.5 2.5 0 0 1 8 27Zm10 9.5v11a2 2 0 0 0 4 0v-11a2 2 0 0 0-4 0Zm9.5 0v11a2 2 0 0 0 4 0v-11a2 2 0 0 0-4 0Z"/></g><g class="lg-metka"><path fill="#faf8ef" transform="rotate(-14 44 43)" stroke="#faf8ef" stroke-width="7" stroke-linejoin="round" d="M37 37.5 44 31l7 6.5V53H37Z"/><path fill="#ffca3b" transform="rotate(-14 44 43)" fill-rule="evenodd" stroke="#ffca3b" stroke-width="2" stroke-linejoin="round" d="M37 37.5 44 31l7 6.5V53H37Zm7 1.5a2.4 2.4 0 1 0 0-.01Z"/></g></svg>${name}</a><nav id="nav" aria-label="Działy serwisu">${nav.map(([href,text,key])=>`<a class="nav-link${key===extra.section?' active':''}" href="${home}${href}"${key===extra.section?' aria-current="page"':''}>${text}</a>`).join('')}</nav><div id="tools"><a id="find" href="${home}szukaj/" aria-label="Szukaj produktów" title="Szukaj produktów"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg></a><a id="zone" href="${home}strefa/"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg><span>Strefa</span></a><a id="bag" href="${home}lista/">Lista <b data-lista>0</b></a><button id="menu" type="button" aria-expanded="false" aria-controls="nav" aria-label="Menu"><span></span></button></div></div></header>
  <script>try{localStorage.removeItem('lista-v1-1');const l=JSON.parse(localStorage.getItem('lista-v2')||'[]');document.querySelector('[data-lista]').textContent=l.reduce((a,b)=>a+(+b.q||0),0)}catch{}try{const z=JSON.parse(localStorage.getItem('strefa-v1')||'null');if(z){document.querySelector('#zone span').textContent=z.n;const S=new Set(z.sieci);document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('[data-siec]').forEach(e=>{if(!S.has(e.dataset.siec)){e.classList.add('poza-strefa');e.title='Brak sklepów tej sieci w województwie: '+z.n}}))}}catch{}document.addEventListener('click',e=>{const m=e.target.closest('#menu');if(m){const o=m.getAttribute('aria-expanded')!=='true';m.setAttribute('aria-expanded',o);document.body.classList.toggle('menu-open',o)}})</script>
  <main class="wrap">${extra.portada?'':`<div class="crumb"><a href="${home}">Start</a> / ${extra.crumbs?extra.crumbs.map(([l,h])=>'<a href="'+home+h+'">'+l+'</a> / ').join('')+title:title}</div>`}
  ${content}</main>${footer(home).replace('</div></footer>',enlaceAjustes()+'</div></footer>')}${analitica(home)}<script defer src="${home}barra.js"></script></body></html>`
}
export function pages(){
 const out=new Map(),put=out.set.bind(out)
 out.set=(path,html)=>{if(out.has(path))throw Error('Ruta duplicada: '+path);return put(path,html)}
 const add=pg=>out.set(pg.path,frame(pg.path.split('/').length-1,pg.title,pg.html,pg))
 for(const [path,title,description,html,ld] of legalPages())out.set(path,frame(1,title,'<div class="prose">'+html+'</div>',{path,description,head:ld?`<script type="application/ld+json">${JSON.stringify(ld).replaceAll('<','\\u003c')}</script>`:''}))
 for(const pg of sectionPages())add(pg)
 for(const pg of poradnikiPages())add(pg)
 for(const pg of gazetkiPages())add(pg)
 for(const pg of paginasAfiliados())add(pg)
 for(const pg of [paginaBuscador(),paginaLista(),paginaStrefa()])if(pg)add(pg)
 frameHome=(title,content,extra)=>frame(0,title,content,extra)
 return out
}
// Portada real (portada.mjs) con la cabecera y el pie comunes.
export function paginaPortada(){
 if(!frameHome)pages()
 const p=contenidoPortada()
 return frameHome(p.title,p.html,{...p,path:''})
}
// Página 404 (GitHub Pages sirve dist/404.html en cualquier ruta inexistente): enlaces absolutos desde la raíz servida.
export function pagina404(){
 const h=RAIZ_SERVIDA
 const html=`<div class="prose"><h1>Nie znaleziono strony</h1><p>Strona, której szukasz, nie istnieje albo została przeniesiona. Spróbuj jednej z tych dróg:</p><ul><li><a href="${h}">Strona główna: porównaj ceny w supermarketach</a></li><li><a href="${h}szukaj/">Wyszukaj produkt po nazwie lub marce</a></li><li><a href="${h}produkty/">Przeglądaj katalog produktów</a></li><li><a href="${h}ceny/">Ceny podstawowych produktów</a></li><li><a href="${h}sklepy/">Sieci sklepów</a></li><li><a href="${h}poradniki/">Poradniki i aktualności</a></li></ul></div>`
 return frame(0,'Nie znaleziono strony',html,{home:h,path:null,noindex:true,description:'Nie znaleziono strony. Wróć na stronę główną, wyszukaj produkt lub przeglądaj katalog cen.'})
}
