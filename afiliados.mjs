// Sección «Polecane»: menaje y pequeño electrodoméstico con enlaces de afiliado de Amazon.
// Solo se genera si existe afiliados/config.json con "activo": true (ver afiliados/LEEME.md).
// Reglas de Amazon: aviso de afiliado visible, sin precios (no tenemos su API), enlaces
// rel="sponsored nofollow", y fotos solo desde los servidores de imágenes de Amazon.
// Diseño: cabecera ilustrada y tarjetas enteras clicables (un toque lleva a Amazon).
import {existsSync,readFileSync} from 'node:fs'

const CONFIG=new URL('./afiliados/config.json',import.meta.url)
// Aviso que exige el contrato de Amazon Afiliados: una línea pequeña al pie de la sección.
export const AVISO='Jako Partner Amazon zarabiamy na kwalifikujących się zakupach.'

// Categorías (menaje, nada de comida): nombre, frase de cabecera y color de fondo de la foto (tintes de la paleta).
// Orden: primero lo más atractivo y de más valor (más comisión); al final lo más barato.
export const CATEGORIAS={
 'male-agd':['Małe AGD','Sprzęty, dzięki którym taniej zrobisz w domu to, co zwykle kupujesz gotowe.','#fff1c2'],
 'przechowywanie':['Przechowywanie','Mniej wyrzuconego jedzenia i porządek w zapasach z promocji.','#f3f1e6'],
 'garnki-i-patelnie':['Garnki i patelnie','Naczynia, które posłużą latami i oszczędzają energię.','#fff1c2'],
 'noze-i-deski':['Noże i deski','Podstawowe narzędzia do szybkiego i bezpiecznego krojenia.','#e2ece7'],
 'akcesoria':['Akcesoria','Drobiazgi, które ułatwiają zakupy i porządek w kuchni.','#f3f1e6'],
 'pieczenie':['Pieczenie','Domowe ciasta i chleb bez jednorazowych dodatków.','#e2ece7']
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

// Lee y valida la configuración. Devuelve null si no existe o no está activa.
// Si está activa pero es incorrecta, el build falla para no publicar enlaces rotos.
function leerConfig(){
 if(!existsSync(CONFIG))return null
 const cfg=JSON.parse(readFileSync(CONFIG,'utf8'))
 if(cfg.activo!==true)return null
 const error=m=>{throw Error('afiliados/config.json: '+m)}
 if(!/^amazon\.[a-z]{2,3}$/.test(cfg.tienda||''))error('"tienda" debe ser p. ej. "amazon.pl"')
 if(!/^[A-Za-z0-9-]+$/.test(cfg.tag||''))error('"tag" no válido')
 if(!Array.isArray(cfg.productos))error('"productos" debe ser una lista')
 for(const p of cfg.productos){
  if(!/^[A-Z0-9]{10}$/.test(p.asin))error('ASIN no válido: '+p.asin)
  if(typeof p.nombre!=='string'||typeof p.nota!=='string')error('"nombre" y "nota" deben ser texto')
  if(!CATEGORIAS[p.categoria])error('categoría desconocida: '+p.categoria)
  // La foto solo puede venir de los servidores de imágenes de Amazon.
  if(p.imagen!=null&&!/^https:\/\/(m\.media-amazon\.com|images-[a-z]{2}\.ssl-images-amazon\.com)\//.test(p.imagen))error('imagen no permitida: '+p.imagen)
 }
 return cfg
}

// Ilustración de la cabecera: encimera con objetos de cocina (formas planas, colores de la marca).
const ESCENA=`<svg class="af-escena" viewBox="0 0 420 220" aria-hidden="true" focusable="false"><path d="M92 58c-8-10 8-16 0-28M112 54c-8-10 8-16 0-28M132 58c-8-10 8-16 0-28" fill="none" stroke="#faf8ef" stroke-width="5" stroke-linecap="round" opacity=".55"/><rect x="52" y="96" width="120" height="96" rx="14" fill="#ffca3b"/><rect x="38" y="112" width="18" height="10" rx="5" fill="#ffca3b"/><rect x="168" y="112" width="18" height="10" rx="5" fill="#ffca3b"/><path d="M46 96c0-16 30-26 66-26s66 10 66 26z" fill="#faf8ef"/><rect x="104" y="60" width="16" height="12" rx="6" fill="#faf8ef"/><rect x="52" y="140" width="120" height="8" fill="#103e35" opacity=".12"/><rect x="206" y="78" width="62" height="114" rx="12" fill="#faf8ef"/><rect x="200" y="66" width="74" height="18" rx="6" fill="#2e6b5d"/><rect x="214" y="124" width="46" height="60" rx="6" fill="#ffca3b"/><rect x="214" y="110" width="46" height="10" rx="4" fill="#ffca3b" opacity=".5"/><rect x="290" y="150" width="118" height="42" rx="10" fill="#e8b92e"/><circle cx="396" cy="171" r="6" fill="#103e35" opacity=".35"/><path d="M300 140l78-30c8-3 12 6 4 10l-74 28z" fill="#faf8ef"/><rect x="372" y="104" width="36" height="12" rx="6" transform="rotate(-21 390 110)" fill="#2e6b5d"/></svg>`

let cacheDatos
function datos(){
 if(cacheDatos!==undefined)return cacheDatos
 return cacheDatos=calcularDatos()
}
function calcularDatos(){
 const cfg=leerConfig()
 if(!cfg||!cfg.productos.length)return null
 const porCat=new Map(Object.keys(CATEGORIAS).map(k=>[k,[]]))
 for(const p of cfg.productos)porCat.get(p.categoria).push(p)
 const llenas=[...porCat].filter(([,ps])=>ps.length)
 const enlace=p=>`https://www.${cfg.tienda}/dp/${p.asin}?tag=${encodeURIComponent(cfg.tag)}`
 // Tarjeta entera clicable: foto (o icono de la categoría sobre su color), etiqueta de categoría, nombre, nota y llamada.
 const tarjeta=(p,home)=>`<li><a class="af-card" href="${enlace(p)}" rel="sponsored nofollow noopener" target="_blank">`
  +`<span class="af-foto" style="background:${p.imagen?'#fff':CATEGORIAS[p.categoria][2]}">${p.imagen
   ?`<img src="${esc(p.imagen)}" alt="" width="142" height="142" loading="lazy" decoding="async">`
   :`<img class="af-ico" src="${home}iconos/${p.categoria}.svg" alt="" width="64" height="64">`}<span class="af-pill">${CATEGORIAS[p.categoria][0]}</span></span>`
  +`<span class="af-cuerpo"><strong class="af-nombre">${esc(p.nombre)}</strong><span class="af-nota">${esc(p.nota)}</span><span class="af-cta">Zobacz na Amazon <span aria-hidden="true">→</span></span></span></a></li>`
 const rejilla=(ps,home)=>`<ul class="af-grid">${ps.map(p=>tarjeta(p,home)).join('')}</ul>`
 return {cfg,llenas,tarjeta,rejilla}
}

// Cabecera ilustrada (verde de la marca, sin degradados).
const cabecera=(titulo,texto,extra,nivel='h1')=>`<div class="af-hero"><div class="af-hero-txt"><span class="af-sello">Linki partnerskie Amazon</span><${nivel} class="af-titulo">${titulo}</${nivel.split(" ")[0]}><p>${texto}</p>${extra}</div>${ESCENA}</div>`

// Bloque para la portada: cabecera corta y 3 productos destacados (el primero de cada categoría).
export function bloquePortada(home=''){
 const d=datos(); if(!d)return ''
 // Los marcados con "destacado": true en la configuración; si no hay, el primero de cada categoría.
 const marcados=d.cfg.productos.filter(p=>p.destacado)
 const dest=(marcados.length?marcados:d.llenas.map(([,ps])=>ps[0])).slice(0,3)
 return `<section class="pt-bloque af-portada" aria-labelledby="pt-h-polecane">`
  +cabecera('Polecane do kuchni','Rzeczy, które pomagają mniej wydawać i nie marnować jedzenia. Wybrane według ocen na Amazon.',`<a class="af-hero-btn" href="${home}polecane/">Zobacz wszystkie (${d.cfg.productos.length}) <span aria-hidden="true">→</span></a>`,'h2 id="pt-h-polecane"')
  +d.rejilla(dest,home)+`</section>`
}

export function paginasAfiliados(){
 const d=datos(); if(!d)return []
 const {cfg,llenas,rejilla}=d
 const pills=(home,actual)=>`<nav class="af-cats" aria-label="Kategorie polecanych"><a href="${home}polecane/"${actual?'':' aria-current="page"'}>Wszystkie</a>${llenas.map(([k])=>`<a href="${home}polecane/${k}/"${k===actual?' aria-current="page"':''}><img src="${home}iconos/${k}.svg" alt="" width="20" height="20">${CATEGORIAS[k][0]}</a>`).join('')}</nav>`
 const pie=`<p class="af-aviso">${AVISO}</p>`
 const paginas=[{
  path:'polecane/',title:'Polecane akcesoria kuchenne',section:'polecane',realne:true,
  description:'Akcesoria kuchenne i małe AGD, które pomagają oszczędzać na zakupach i gotowaniu. Linki partnerskie Amazon.',
  html:cabecera('Polecane do kuchni','Rzeczy, które pomagają mniej wydawać: gotować na zapas, nie marnować jedzenia i robić w domu to, co zwykle kupuje się gotowe.',`<span class="af-hero-btn af-hero-n">${cfg.productos.length} produktów</span>`)
   +pills('../')+llenas.map(([k,ps])=>`<section class="af-sec"><h2><a href="${k}/">${CATEGORIAS[k][0]} <span aria-hidden="true">›</span></a></h2>${rejilla(ps,'../')}</section>`).join('')+pie
 }]
 for(const [k,ps] of llenas)paginas.push({
  path:`polecane/${k}/`,title:`${CATEGORIAS[k][0]} · Polecane`,section:'polecane',realne:true,crumbs:[['Polecane','polecane/']],
  description:`${CATEGORIAS[k][0]}: ${CATEGORIAS[k][1]} Linki partnerskie Amazon.`,
  html:cabecera(CATEGORIAS[k][0],CATEGORIAS[k][1],`<span class="af-hero-btn af-hero-n">${ps.length} ${ps.length===1?'produkt':ps.length<5?'produkty':'produktów'}</span>`)+pills('../../',k)+rejilla(ps,'../../')+pie
 })
 return paginas
}
export const AFILIADOS_COUNT=()=>paginasAfiliados().length

// ───────── «Przyda się w kuchni»: bloque pequeño al pie de los listados del catálogo ─────────
// Mapeo fácil de editar. Clave: «categoria» (todas sus subcategorías) o «categoria/subcategoria» (esta manda sobre la categoría).
// Valor: hasta 2 ASIN de afiliados/config.json. Las categorías que no aparecen aquí no llevan bloque; nunca en fichas ni en el buscador.
export const PRZYDA_SIE={
 'warzywa-i-owoce':['B0GX7GP71M','B0BBM44TMZ'], // Pojemniki szklane na żywność · Organizery do lodówki
 'mieso-i-wedliny':['B086VVWJ6K','B07XDMC4Z8'], // Zgrzewarka próżniowa · Zestaw desek do krojenia
 'z-piekarni-i-cukierni':['B093T7F1YP','B0GX7GP71M'], // Wypiekacz do chleba · Pojemniki szklane na żywność
 'spizarnia/sypkie-i-produkty-zbozowe':['B084L99RZV','B0F3CTF66V'], // makarony, ryż, mąka: Garnek 5 l · Pojemniki na produkty sypkie
 'spizarnia/wypieki-i-desery':['B000UO7GGC','B0H1X29553'], // dodatki do ciast: Forma do pieczenia · Mata silikonowa
 'kawa-herbata-kakao/kawa-ziarnista':['B07J6JLW11','B08V91DXWB'], // Młynek do kawy · Termos
 'napoje/woda':['B0BSXFVB6M','B0BY39M8GY'], // Dzbanek filtrujący · Butelka filtrująca
 'napoje/gazowane':['B09TCKJWHB'], // Saturator
 'napoje/syropy':['B09TCKJWHB'], // Saturator (syrop + woda gazowana = napój)
 'nabial-jaja-sery/jogurty':['B0GJTLWN1B'], // Jogurtownica
 'nabial-jaja-sery/mleko-kefiry-i-napoje-mleczne':['B0GJTLWN1B'], // Jogurtownica (jogurt z mleka)
 'warzywa-i-owoce/cebula-czosnek-por':['B00B3VJQEG','B0GX7GP71M'], // Rozdrabniacz · Pojemniki szklane
 'warzywa-i-owoce/ziola-i-natki':['B00B3VJQEG'], // Rozdrabniacz
 'spizarnia/bakalie':['B00B3VJQEG','B0F3CTF66V'], // Rozdrabniacz · Pojemniki na produkty sypkie
 'slodycze-przekaski-bakalie/bakalie':['B00B3VJQEG','B0F3CTF66V'], // Rozdrabniacz · Pojemniki na produkty sypkie
 // Huecos cubiertos con productos que ya tenemos
 'mrozone/frytki-i-ziemniaczki':['B0CQMDMSGL'], // Frytkownica beztłuszczowa
 'mrozone/ryby-i-mieso':['B086VVWJ6K','B0BNN57KHC'], // Zgrzewarka próżniowa · Worki próżniowe
 'mrozone':['B086VVWJ6K','B0GX7GP71M'], // Zgrzewarka próżniowa · Pojemniki szklane
 'nabial-jaja-sery/sery-zolte':['B086VVWJ6K'], // Zgrzewarka próżniowa (ser dłużej świeży)
 'spizarnia/konserwy-i-przetwory':['B0GY47M673','B0GX7GP71M'], // Słoiki na przetwory · Pojemniki szklane
 'spizarnia/dzemy-miody-i-kremy':['B0GY47M673'], // Słoiki na przetwory
 'spizarnia/musli-platki-granole':['B0FN4CRLRC'], // Dozownik do płatków
 'warzywa-i-owoce/kiszonki-surowki-i-salatki':['B0H7VPKK29','B0GY47M673'], // Słoik do kiszenia · Słoiki
 'dla-zwierzat/karma-sucha-dla-psa':['B0G4RK5VWC'], // Pojemnik na karmę
 'dla-zwierzat/karma-sucha-dla-kota':['B0G4RK5VWC'], // Pojemnik na karmę
 'mrozone/lody-familijne-i-lod-w-kostkach':['B0H8X7KMNZ'], // Foremki do lodu
 'kawa-herbata-kakao':['B08V91DXWB'], // Termos (resto de café y té)
 'dania-gotowe':['B0GX7GP71M'], // Pojemniki szklane na żywność
 'ryby-i-owoce-morza':['B086VVWJ6K','B07XDMC4Z8'], // Zgrzewarka próżniowa · Deski
 'kawa-herbata-kakao/kawa-mielona':['B07J6JLW11'] // Młynek: przejście z mielonej na ziarnistą
}
// Devuelve el HTML del bloque (cadena vacía si no hay mapeo, ASIN válido o el módulo de afiliados está desactivado).
export function bloqueCocina(cat,sub,home){
 const d=datos(); if(!d)return ''
 const asins=PRZYDA_SIE[cat+'/'+sub]||PRZYDA_SIE[cat]
 if(!asins)return ''
 const ps=asins.map(a=>d.cfg.productos.find(p=>p.asin===a)).filter(Boolean).slice(0,2)
 if(!ps.length)return ''
 const enlace=p=>`https://www.${d.cfg.tienda}/dp/${p.asin}?tag=${encodeURIComponent(d.cfg.tag)}`
 return `<aside class="af-kuchnia" aria-label="Przyda się w kuchni"><h2 class="af-k-h">Przyda się w kuchni</h2><ul class="af-k-lista">`
  +ps.map(p=>`<li><a class="af-k-link" href="${enlace(p)}" rel="sponsored nofollow noopener" target="_blank"><span class="af-k-foto">${p.imagen
   ?`<img src="${esc(p.imagen)}" alt="" width="56" height="56" loading="lazy" decoding="async">`
   :`<img class="af-k-ico" src="${home}iconos/${p.categoria}.svg" alt="" width="32" height="32" loading="lazy">`}</span><span class="af-k-txt"><strong>${esc(p.nombre)}</strong><span>Zobacz na Amazon <span aria-hidden="true">→</span></span></span></a></li>`).join('')
  +`</ul><p class="af-k-aviso">Linki partnerskie.</p></aside>`
}
