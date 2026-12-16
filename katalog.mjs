// Katalog: kategoria → podkategoria → produkt → cena w każdej sieci, z danych w katalog/katalog.json
// (przygotowanych przez lector/publicar.mjs). Do tego porównanie marek własnych.
// Bez pliku z danymi nie powstaje żadna strona.
import { readFileSync, existsSync } from 'node:fs'
import catalog from './data.js'
import { lokal, WKROTCE, PRODUKTOW_KATALOGU } from './sections-data.mjs'
import { bloqueCocina } from './afiliados.mjs'
import { BASE_URL } from './seo.mjs'
import { calcularRutas, leerRegistro, redirecciones as calcularRedirecciones } from './lector/rutas.mjs'
const { brandIcon } = catalog

// Solo se enlaza la tienda online de la propia cadena; nunca plataformas de reparto (el origen de los precios no se muestra).
const POSREDNICY = /(^|\.)(wolt\.com|glovoapp\.com|deliveryhero\.io|bolt\.eu|ubereats\.com|pyszne\.pl)$/
const wlasnySklep = u => { try { return u && !POSREDNICY.test(new URL(u).host) ? u : "" } catch { return "" } }
const PLIK = new URL('./katalog/katalog.json', import.meta.url)
const D = existsSync(PLIK) ? JSON.parse(readFileSync(PLIK, 'utf8')) : null

// Datos de Open Food Facts por EAN (katalog/off.json, lo genera lector/publicar.mjs desde la caché de lector/off.mjs).
// Opcional: sin el archivo, las fichas salen sin la sección de składu.
const PLIK_OFF = new URL('./katalog/off.json', import.meta.url)
const OFF = existsSync(PLIK_OFF) ? JSON.parse(readFileSync(PLIK_OFF, 'utf8')) : {}
// Los 14 alérgenos de la UE (códigos cortos de lector/off.mjs).
const ALERGENY = { gl: 'Zboża zawierające gluten', sk: 'Skorupiaki', ja: 'Jaja', ry: 'Ryby', ar: 'Orzeszki ziemne (arachidowe)', so: 'Soja', ml: 'Mleko (z laktozą)',
  or: 'Orzechy', se: 'Seler', go: 'Gorczyca', sz: 'Sezam', si: 'Dwutlenek siarki i siarczyny', lu: 'Łubin', mi: 'Mięczaki' }
// Filas de la tabla nutricional, en el orden de lector/off.mjs (NUTR): [etiqueta, unidad, sangrado]
const WARTOSCI = [['Wartość energetyczna', 'kcal', 0], ['Tłuszcz', 'g', 0], ['w tym kwasy tłuszczowe nasycone', 'g', 1], ['Węglowodany', 'g', 0], ['w tym cukry', 'g', 1], ['Błonnik', 'g', 0], ['Białko', 'g', 0], ['Sól', 'g', 0]]
const NUTRI_KOLOR = { a: '#038141', b: '#85bb2f', c: '#fecb02', d: '#ee8100', e: '#e63e11' }

// Sección «Skład i wartości odżywcze»; cadena vacía si no hay datos para ese EAN.
function sklad(ean, unidad) {
  const o = ean && OFF[ean]
  if (!o) return ''
  const num = (v, u) => `${v.toLocaleString('pl-PL', { maximumFractionDigits: v < 1 && u !== 'kcal' ? 2 : 1 })} ${u}`
  const por = unidad === 'l' ? '100 ml' : '100 g'
  const al = (o.a || []).map(c => ALERGENY[c]).filter(Boolean), tr = (o.t || []).map(c => ALERGENY[c]).filter(Boolean)
  const wiersze = o.n ? WARTOSCI.map(([e, u, s], i) => o.n[i] == null ? '' : `<tr${s ? ' class="kt-sub"' : ''}><th scope="row">${e}</th><td>${num(o.n[i], u)}</td></tr>`).join('') : ''
  const html = `<section class="kt-sklad"><h2>Skład i wartości odżywcze</h2>
      ${o.g ? `<p class="kt-nutri">Nutri-Score <span class="kt-ns" style="background:${NUTRI_KOLOR[o.g]}" title="Nutri-Score ${o.g.toUpperCase()}">${o.g.toUpperCase()}</span></p>` : ''}
      ${o.i ? `<h3>Składniki</h3><p class="kt-ing">${esc(o.i).replace(/_([^_]+)_/g, '<b>$1</b>')}</p>` : ''}
      ${al.length ? `<p class="kt-alerg"><strong>Alergeny:</strong> ${al.map(a => `<span>${esc(a)}</span>`).join('')}</p>` : ''}
      ${tr.length ? `<p class="kt-alerg kt-slady"><strong>Może zawierać:</strong> ${tr.map(a => `<span>${esc(a)}</span>`).join('')}</p>` : ''}
      ${wiersze ? `<h3>Wartości odżywcze na ${por}</h3><table class="kt-nut"><tbody>${wiersze}</tbody></table>` : ''}
      <p class="note kt-off"><strong>Sprawdź skład na opakowaniu.</strong> Dane pochodzą z bazy <a href="https://world.openfoodfacts.org/product/${esc(ean)}" target="_blank" rel="noopener">Open Food Facts</a> (dodają je użytkownicy i producenci) i mogą być nieaktualne lub niepełne. Licencja bazy: <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL</a>, zawartość: <a href="https://opendatacommons.org/licenses/dbcl/1-0/" target="_blank" rel="noopener">DbCL</a>.</p></section>`
  return html
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const zl = g => (g / 100).toFixed(2).replace('.', ',') + ' zł'
const JEDN = { kg: 'kg', l: 'l', szt: 'szt.' }
const liczba = (n, a, b, c) => `${n.toLocaleString('pl-PL')} ${n === 1 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? b : c}`
const data = d => new Date(d + 'T12:00:00').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' })
// Fecha de observación de un precio: la más reciente de los datos (D.fecha) menos su antigüedad en días (CK-088).
const diaCorto = (d, edad) => new Date(Date.parse(d + 'T12:00:00') - edad * 864e5).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' })
// Solo se indica la fecha de un precio si es de hace 3 días o más respecto al dato más reciente (las lecturas de cada cadena no caen el mismo día).
const EDAD_AVISO = 3
// Canal del precio (CK-068): solo se indica «cena w sklepie» (precio de tienda física); el precio online no se etiqueta. Nunca el nombre de plataformas.


// Iconos de categoría (iconos/*.svg) para las categorías del catálogo.
export const IKONY = { spizarnia: 'spizarnia', napoje: 'napoje', 'nabial-jaja-sery': 'nabial-jaja-sery', 'slodycze-przekaski-bakalie': 'slodycze-i-przekaski',
  alkohole: 'alkohole', 'kosmetyki-i-higiena-osobista': 'higiena', 'domowe-porzadki': 'chemia-dom', 'mieso-i-wedliny': 'mieso-i-wedliny',
  'kawa-herbata-kakao': 'kawa-herbata', 'dla-malucha-i-rodzicow': 'dla-dzieci', 'warzywa-i-owoce': 'owoce-i-warzywa', 'dla-zwierzat': 'dla-zwierzat',
  'z-piekarni-i-cukierni': 'pieczywo', mrozone: 'mrozonki', 'ryby-i-owoce-morza': 'ryby' }
// Miniatura del producto: su foto o, si no tiene (o falla al cargar), el icono de su categoría sobre fondo suave.
// CK-089: el respaldo es la imagen propia iconos/sin-zdjecia.svg (las fotos de terceros se siguen enlazando, nunca se descargan).
export const FOTO_RESPALDO = 'iconos/sin-zdjecia.svg'
export const miniatura = (p, home) => { const ico = `${home}${FOTO_RESPALDO}`
  return p[8] ? `<img class="kt-thumb" src="${esc(p[8])}" alt="" width="44" height="44" loading="lazy" onerror="this.onerror=null;this.src='${ico}';this.classList.add('kt-ph')">` : `<img class="kt-thumb kt-ph" src="${ico}" alt="" width="44" height="44" loading="lazy">` }
const ikona = (home, slug, size = 26) => `<img class="kt-ico" src="${home}iconos/${IKONY[slug] || 'koszyk'}.svg" width="${size}" height="${size}" alt="">`

// Tira de logos que se desplaza sola (se para al pasar el ratón y si el sistema pide menos movimiento).
// Tira en movimiento: cada logo lleva a la página de esa cadena (sus productos, promociones y precios).
// La primera vuelta es navegable con teclado; las copias que hacen el bucle se ocultan a lectores y al tabulador.
// Candado para las cadenas «Wkrótce» (sin datos suficientes todavía).
export const CANDADO = '<svg class="candado" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><rect x="5" y="11" width="14" height="10" rx="2" fill="#103e35"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#103e35" stroke-width="2.2"/><circle cx="12" cy="16" r="1.6" fill="#ffca3b"/></svg>'

// Proporción real de cada logo (PNG: cabecera; SVG: viewBox o width/height; ICO: cuadrado), para que el <img> reserve su ancho y no mueva la página al cargar.
const ANCHO_LOGO = new Map()
function anchoLogo(archivo, alto) {
  if (!ANCHO_LOGO.has(archivo)) {
    let r = 1
    try {
      const b = readFileSync(new URL('./brands/' + archivo, import.meta.url))
      if (archivo.endsWith('.png')) r = b.readUInt32BE(16) / b.readUInt32BE(20)
      else if (archivo.endsWith('.svg')) {
        const t = b.toString('utf8', 0, 600), vb = t.match(/viewBox="[\d.\-]+[ ,]+[\d.\-]+[ ,]+([\d.]+)[ ,]+([\d.]+)"/), w = t.match(/<svg[^>]*\swidth="([\d.]+)"/), h = t.match(/<svg[^>]*\sheight="([\d.]+)"/)
        r = vb ? vb[1] / vb[2] : w && h ? w[1] / h[1] : 1
      }
    } catch { r = 1 }
    ANCHO_LOGO.set(archivo, r > 0 && isFinite(r) ? r : 1)
  }
  return Math.max(1, Math.round(alto * ANCHO_LOGO.get(archivo)))
}

export function tiraLogos(home) {
  if (!D) return ''
  const vuelta = oculto => D.cadenas.map(c => `<li${oculto ? ' aria-hidden="true"' : ''}><a href="${home}${catalog.storePath(c.n, true)}"${oculto ? ' tabindex="-1"' : ''} title="Ceny i produkty: ${esc(c.n)}"><img src="${home}brands/${catalog.brandFiles[c.n]}" alt="" width="${anchoLogo(catalog.brandFiles[c.n], 34)}" height="34"><span>${esc(c.n)}</span></a></li>`).join('')
    + WKROTCE.map(n => `<li${oculto ? ' aria-hidden="true"' : ''}><span class="tira-wk" title="${esc(n)}: wkrótce"><img src="${home}brands/${catalog.brandFiles[n]}" alt="" width="${anchoLogo(catalog.brandFiles[n], 34)}" height="34"><span>${esc(n)} ${CANDADO}<span class="vh">wkrótce</span></span></span></li>`).join('')
  const vueltas = Math.max(2, Math.ceil(12 / D.cadenas.length))
  const pista = vuelta(false) + Array.from({ length: vueltas * 2 - 1 }, () => vuelta(true)).join('')
  return `<nav class="tira" aria-label="Sieci, których ceny porównujemy"><ul class="tira-pista">${pista}</ul></nav>`
}

function zrodla(home) {
  return `<p class="note kt-src">Ceny z ${data(D.fecha)}. Ceny są orientacyjne i mogą się różnić w zależności od sklepu i miasta. Ten sam produkt w różnych sieciach łączymy po kodzie kreskowym (EAN).</p>`
}

// Distintivos de coincidencia (icono dibujado en CSS, texto corto). Solo se afirma lo que dicen los datos:
//  ean = el mismo EAN en varias cadenas · odpowiednik = mismo tipo de producto (básicos / marcas propias), otra marca · alternatywa = sustituto más barato.
const ODZNAKI = { ean: ['Ten sam produkt (EAN)', 'Ten sam kod kreskowy (EAN) w każdej z tych sieci'], odpowiednik: ['Odpowiednik', 'Ten sam rodzaj produktu, ale inna marka'], alternatywa: ['Alternatywa', 'Podobny produkt, który może zastąpić wybrany'] }
export const odznaka = t => `<span class="kt-od kt-od-${t}" title="${ODZNAKI[t][1]}">${ODZNAKI[t][0]}</span>`
// Productos con el mismo EAN en 2 o más cadenas (los unidos sin EAN, por nombre y tamaño, no llevan distintivo).
const mismoEAN = p => !!p[7] && Object.keys(p[5]).length > 1
const idLista = p => RUTA_TODAS.get(p).split('/').at(-2)
const nombreLista = p => `${p[0]}${p[1] && !p[0].includes(p[1]) ? ' ' + p[1] : ''}`
// «+ Lista» del catálogo; katalog.js lo convierte en «− N +» cuando el producto ya está en la lista.
const botonLista = p => `<span class="kt-q" data-id="${esc(idLista(p))}" data-n="${esc(nombreLista(p))}"><button type="button" class="lst-add kt-add" data-dodaj data-id="${esc(idLista(p))}" data-n="${esc(nombreLista(p))}" aria-pressed="false" aria-label="Dodaj do listy: ${esc(nombreLista(p))}">Lista</button></span>`
const skrypty = home => `<script defer src="${home}lista.js"></script><script defer src="${home}katalog.js"></script>`
const slugSieci = n => n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9]+/g, '')

// Ordenar y filtrar (katalog.js): barra encima de la tabla. Los parámetros van en la URL (?sort=, porown=, min=, max=, bez=).
function filtry(uzyte, home) {
  return `<form class="kt-filtry" data-kt-filtry aria-label="Sortowanie i filtry">
    <label class="kt-f"><span>Sortuj</span><select name="sort"><option value="">Domyślnie</option><option value="zl">Największa oszczędność (zł)</option><option value="pct">Największa oszczędność (%)</option><option value="jedn">Cena za jednostkę</option></select></label>
    <label class="kt-f kt-f-chk"><input type="checkbox" name="porown"><span>Tylko porównywalne</span></label>
    <fieldset class="kt-f kt-f-cena"><legend>Cena (zł)</legend><input type="number" name="min" inputmode="decimal" min="0" step="0.01" placeholder="od" aria-label="Cena od (zł)"><span aria-hidden="true">–</span><input type="number" name="max" inputmode="decimal" min="0" step="0.01" placeholder="do" aria-label="Cena do (zł)"></fieldset>
    <details class="kt-f kt-f-bez"><summary>Wyklucz sieci</summary><div class="kt-bez">${uzyte.map(k => `<label><input type="checkbox" name="bez" value="${slugSieci(D.cadenas[k].n)}" data-k="${k}"><span>${brandIcon(D.cadenas[k].n, home)}${esc(D.cadenas[k].n)}</span></label>`).join('')}</div></details>
    <button type="button" class="kt-f-reset" data-reset hidden>Wyczyść filtry</button>
    <p class="kt-f-st" role="status" aria-live="polite"></p>
  </form>`
}

function tabela(lista, home, conFiltros = false) {
  const uzyte = [...new Set(lista.flatMap(p => Object.keys(p[5]).map(Number)))].sort((a, b) => a - b)
  const wiersze = lista.map(p => {
    const ceny = Object.entries(p[5]).map(([k, v]) => [+k, v])
    const min = Math.min(...ceny.map(([, v]) => v[0]))
    // data-p: «cadena:precio:precio por unidad» de cada cadena; katalog.js ordena y filtra con ello sin volver a leer el DOM.
    // Los productos «do weryfikacji» no llevan data-p: katalog.js no los ordena por ahorro ni por precio por unidad.
    const dp = conFiltros && !p[10] ? ` data-p="${ceny.map(([k, v]) => `${k}:${v[0]}:${p[4] ? v[1] || 0 : 0}`).join(',')}" data-u="${p[4] || ''}"` : ''
    return `<tr${dp}><th scope="row" class="kt-has-img"><div class="kt-thc kt-thc2">${miniatura(p, home)}<div class="kt-nm"><a href="${home}${RUTA_TODAS.get(p)}" title="${esc(nombreLista(p))}">${esc(p[0])}</a>${p[1] ? `<small>${esc(p[1])}</small>` : ''}${mismoEAN(p) ? odznaka('ean') : ''}</div>${botonLista(p)}</div></th>${uzyte.map(k => {
      const v = p[5][k]
      if (!v) return `<td class="kt-no" data-k="${k}">–</td>`
      const naj = ceny.length > 1 && v[0] === min && !p[10]
      return `<td data-k="${k}" data-s="${esc(D.cadenas[k].n)}"${naj ? ' class="kt-best"' : ''}>${v[2] && v[2] > v[0] ? `<s>${zl(v[2])}</s>` : ''}${zl(v[0])}${v[1] && p[4] ? `<small>${zl(v[1])}/${JEDN[p[4]] || p[4]}</small>` : ''}</td>`
    }).join('')}</tr>`
  }).join('')
  return `${conFiltros ? filtry(uzyte, home) : ''}<div class="kt-wrap"><table class="kt"${conFiltros ? ' data-kt' : ''}><thead><tr><th scope="col" class="kt-th-prod">Produkt</th>${uzyte.map(k => `<th scope="col" data-k="${k}">${brandIcon(D.cadenas[k].n, home)}<span>${esc(D.cadenas[k].n)}</span></th>`).join('')}</tr></thead><tbody>${wiersze}</tbody></table></div>`
}

// Ficha de cada producto: produkty/<kategoria>/<podkategoria>/<nazwa>-<id>/ (el id no cambia entre publicaciones).
const slugify = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
// Las rutas las decide lector/rutas.mjs (la misma función que usa publicar.mjs para el registro katalog/rutas.json, CK-087).
// RUTA_TODAS: todas las fichas (también las «do weryfikacji»); RUTA, la que ven los demás módulos (buscador, portada, secciones): solo las verificadas.
const RUTA_TODAS = D ? calcularRutas(D.productos, D.cats) : new Map()
const RUTA = new Map(D ? D.productos.filter(p => !p[10]).map(p => [p, RUTA_TODAS.get(p)]) : [])
// Fichas «do weryfikacji» (CK-069/071/072): p[10] es una máscara (1 = rebaja >60 %, 2 = precio por unidad >3× entre cadenas). Siguen teniendo ficha,
// pero fuera de rankings, ahorros y promociones: los demás módulos reciben KATALOG sin ellas (`todos` las incluye).
const VISTA = D && { ...D, productos: D.productos.filter(p => !p[10]), todos: D.productos }
// Redirecciones de rutas antiguas (CK-087): [rutaAntigua, rutaNueva]. build.mjs escribe en cada una la página de seo.paginaRedireccion.
export const redireccionesFichas = () => D ? calcularRedirecciones(leerRegistro(), D.productos, RUTA_TODAS) : []


const porzadek = (a, b) => Object.keys(b[5]).length - Object.keys(a[5]).length || a[0].localeCompare(b[0], 'pl')

function strony() {
  if (!D) return []
  const out = []
  const wCat = D.cats.map((c, i) => D.productos.filter(p => p[2] === i))
  const ileSieci = n => liczba(n, 'sieci', 'sieciach', 'sieciach')
  const wielu = D.productos.filter(p => Object.keys(p[5]).length > 1).length
  const wSubAll = D.cats.map((c, i) => c.subs.map((s, j) => wCat[i].filter(p => p[3] === j)))

  // Strona główna katalogu
  {
    const home = '../'
    out.push({ path: 'produkty/', title: 'Katalog produktów i cen w supermarketach', section: 'produkty', realne: true,
      description: `${PRODUKTOW_KATALOGU} z cenami w ${D.cadenas.length} sieciach: ${D.cadenas.map(c => c.n).join(', ')}.`,
      html: `<h1>Katalog produktów</h1>
      <p class="lede">${PRODUKTOW_KATALOGU} z cenami w ${D.cadenas.length} sieciach. ${liczba(wielu, 'produkt jest', 'produkty są', 'produktów jest')} w co najmniej dwóch, więc od razu widać, gdzie jest taniej.</p>
      ${tiraLogos(home)}
      <p><a class="kt-cta" href="${home}ceny/marki-wlasne/">Porównanie marek własnych →</a></p>
      <div class="kt-cats">${D.cats.map((c, i) => `<div class="kt-cat"><h2>${ikona(home, c.s)}<a href="${home}produkty/${c.s}/">${esc(c.n)}</a> <small>${wCat[i].length.toLocaleString('pl-PL')}</small></h2><p>${c.subs.map(s => `<a href="${home}produkty/${c.s}/${s.s}/">${esc(s.n)}</a>`).join(' · ')}</p></div>`).join('')}</div>
      ${zrodla(home)}` })
  }

  D.cats.forEach((c, i) => {
    const home = '../../'
    const lista = wCat[i]
    const wSub = c.subs.map((s, j) => lista.filter(p => p[3] === j))
    const top = lista.filter(p => Object.keys(p[5]).length > 1 && !p[10]).sort(porzadek).slice(0, 25)
    out.push({ path: `produkty/${c.s}/`, title: `${c.n}: ceny w supermarketach`, section: 'produkty', realne: true, crumbs: [['Katalog', 'produkty/']],
      description: `${c.n}: ${liczba(lista.length, 'produkt', 'produkty', 'produktów')} z cenami w supermarketach.`,
      // ItemList de las subcategorías (GEO): qué cubre la categoría, con enlaces absolutos.
      head: `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'ItemList', name: c.n,
        numberOfItems: c.subs.length, itemListElement: c.subs.map((s, j) => ({ '@type': 'ListItem', position: j + 1, name: s.n, url: `${BASE_URL}produkty/${c.s}/${s.s}/` })) }).replace(/</g, '\\u003c')}</script>` + skrypty(home),
      html: `<h1 class="kt-h1">${ikona(home, c.s, 40)}${esc(c.n)}</h1>${tiraLogos(home)}<p class="lede">${liczba(lista.length, 'produkt', 'produkty', 'produktów')} w ${liczba(c.subs.length, 'podkategorii', 'podkategoriach', 'podkategoriach')}.</p>
      <div class="kt-subs">${c.subs.map((s, j) => `<a href="${home}produkty/${c.s}/${s.s}/"><span>${esc(s.n)}</span><small>${wSub[j].length}</small></a>`).join('')}</div>
      ${top.length ? `<h2>W kilku sieciach naraz</h2>${tabela(top, home)}` : ''}${zrodla(home)}` })

    c.subs.forEach((s, j) => {
      const home = '../../../'
      const l = wSub[j].sort(porzadek)
      const n = l.filter(p => Object.keys(p[5]).length > 1).length
      out.push({ path: `produkty/${c.s}/${s.s}/`, title: `${s.n}${D.cats.some(o => o !== c && o.subs.some(x => x.n === s.n)) ? ` (${c.n.toLowerCase()})` : ''}: porównanie cen`, section: 'produkty', realne: true, crumbs: [['Katalog', 'produkty/'], [c.n, `produkty/${c.s}/`]],
        description: `${s.n}: ${liczba(l.length, 'produkt', 'produkty', 'produktów')} z cenami w supermarketach.`, head: skrypty(home),
        html: `<h1 class="kt-h1">${ikona(home, c.s, 40)}${esc(s.n)}</h1><p class="lede">${liczba(l.length, 'produkt', 'produkty', 'produktów')}${n ? `, ${n} w więcej niż jednej sieci (na górze listy). Najniższa cena jest zaznaczona.` : '.'}</p>
        ${tabela(l, home, l.length >= 8)}${bloqueCocina(c.s, s.s, home)}
        <p class="pill-links">${c.subs.filter(x => x !== s).map(x => `<a href="${home}produkty/${c.s}/${x.s}/">${esc(x.n)}</a>`).join('')}</p>${zrodla(home)}` })
    })
  })

  // «Gdzie taniej»: por subcategoría, cada producto con su precio por unidad más bajo y las palabras del nombre.
  const SLOWA_OGOLNE = new Set(['extra', 'classic', 'premium', 'super', 'mini', 'maxi', 'duza', 'duzy', 'male', 'maly', 'opakowanie', 'zestaw', 'nowy', 'nowa'])
  const slowa = n => new Set(slugify(n).split('-').filter(w => w.length >= 4 && !/\d/.test(w) && !SLOWA_OGOLNE.has(w)))
  const jednostkowo = p => {
    let mejor = null
    for (const [k, v] of Object.entries(p[5])) if (v[1] > 0 && (!mejor || v[1] < mejor.jedn)) mejor = { k: +k, jedn: v[1], cena: v[0] }
    return mejor
  }
  const wSubInfo = wSubAll.map(subs => subs.map(l => l.map(p => ({ p, j: p[4] && !p[10] ? jednostkowo(p) : null, w: slowa(p[0]) })).filter(x => x.j)))
  // Porcentajes del nombre («3,2%», «82 %»): si los dos los tienen, deben coincidir (leche 3,2 % ≠ 2 %).
  const procenty = n => [...String(n).matchAll(/(\d+(?:[.,]\d+)?)\s*%/g)].map(m => m[1].replace(',', '.')).sort().join('|')
  function tansze(p) {
    // Por «szt.» las fuentes cuentan cosas distintas (un paquete de 8 rollos = 1 szt.): no se compara.
    const mio = p[4] && p[4] !== 'szt' && !p[10] ? jednostkowo(p) : null
    if (!mio) return []
    const w = slowa(p[0]), pr = procenty(p[0])
    if (!w.size) return []
    const out = []
    for (const x of wSubInfo[p[2]][p[3]] || []) {
      if (x.p[10] || x.p === p || x.p[4] !== p[4] || x.j.jedn >= mio.jedn * 0.97) continue
      // Más de un 75 % más barato por unidad casi siempre es otro producto o un dato mal leído.
      if (x.j.jedn < mio.jedn * 0.25) continue
      if (pr) { const o = procenty(x.p[0]); if (o && o !== pr) continue }
      let wspolne = 0
      for (const s of x.w) if (w.has(s)) wspolne++
      if (wspolne >= Math.min(2, w.size)) out.push(x)
    }
    return out.sort((a, b) => a.j.jedn - b.j.jedn).slice(0, 5).map(x => ({ ...x, pct: Math.round((1 - x.j.jedn / mio.jedn) * 100) }))
  }

  // Fichas de producto
  const tytuly = new Map()
  for (const p of D.productos) { const t = `${p[0]}${p[1] && !p[0].includes(p[1]) ? ' ' + p[1] : ''}`; tytuly.set(t, (tytuly.get(t) || 0) + 1) }
  const vistos = new Map()
  for (const p of D.productos) {
    const c = D.cats[p[2]], s = c.subs[p[3]], home = '../../../../'
    const nombre = `${p[0]}${p[1] && !p[0].includes(p[1]) ? ' ' + p[1] : ''}`
    const sieci = Object.entries(p[5]).map(([k, v]) => ({ k: +k, n: D.cadenas[k].n, cena: v[0], jedn: v[1], przed: v[2], url: wlasnySklep(v[3]), edad: v[4] | 0, canal: v[5] === 's' ? 'sklep' : 'online' })).sort((a, b) => a.cena - b.cena)
    const min = sieci[0], max = sieci.at(-1)
    let tytul = `${nombre}: cena${sieci.length > 1 ? ` w ${sieci.length} sieciach` : ` ${lokal(min.n)}`}`
    if (tytuly.get(nombre) > 1) { const n = (vistos.get(nombre) || 0) + 1; vistos.set(nombre, n); tytul += n > 1 ? ` (wariant ${n})` : '' }
    const u = JEDN[p[4]] || p[4]
    const taniej = tansze(p)
    const podobne = (wSubAll[p[2]][p[3]] || []).filter(x => x !== p && !x[10] && !taniej.some(t => t.p === x)).sort((a, b) => Object.keys(b[5]).length - Object.keys(a[5]).length).slice(0, 6)
    // Los datos estructurados coinciden con lo visible: las fichas «do weryfikacji» muestran sus precios (como cualquier otra), así que también los declaran.
    const ld = { '@context': 'https://schema.org', '@type': 'Product', name: p[0], url: 'https://cenakoszyka.pl/' + RUTA_TODAS.get(p), ...(p[7] ? { [String(p[7]).length === 8 ? 'gtin8' : String(p[7]).length === 13 ? 'gtin13' : 'gtin'] : p[7] } : {}), category: `${c.n} > ${s.n}`, ...(p[8] ? { image: p[8] } : {}),
      offers: { '@type': 'AggregateOffer', priceCurrency: 'PLN', lowPrice: (min.cena / 100).toFixed(2), highPrice: (max.cena / 100).toFixed(2), offerCount: sieci.length } }
    out.push({ path: RUTA_TODAS.get(p), title: tytul, section: 'produkty', realne: true, sinMarca: true,
      crumbs: [['Katalog', 'produkty/'], [c.n, `produkty/${c.s}/`], [s.n, `produkty/${c.s}/${s.s}/`]],
      description: `${nombre}: ${sieci.length > 1 ? `od ${zl(min.cena)} (${min.n}) do ${zl(max.cena)} (${max.n})` : `${zl(min.cena)} ${lokal(min.n)}`}. Porównanie cen w supermarketach.`,
      head: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script><script defer src="${home}lista.js"></script>`,
      html: `<div class="sheet-head">${p[8] ? `<figure class="kt-photo"><img src="${esc(p[8])}" alt="${esc(p[0])}" width="180" height="180" decoding="async" onerror="this.onerror=null;this.src='${home}${FOTO_RESPALDO}';this.parentNode.classList.add('kt-photo-ph')"></figure>` : `<figure class="kt-photo kt-photo-ph"><img src="${home}${FOTO_RESPALDO}" width="180" height="180" alt=""></figure>`}<div><h1>${esc(p[0])}</h1>
      <p class="lede">${p[1] ? `${esc(p[1])} · ` : ''}${p[9] && !String(p[1]).includes(p[9]) ? `${esc(p[9])} · ` : ''}${esc(s.n)}${p[7] ? ` · <span class="kt-ean">EAN ${esc(p[7])}</span>` : ''}${mismoEAN(p) ? ` ${odznaka('ean')}` : ''}</p>
      <p class="kt-verdict">${sieci.length > 1 ? `Najtaniej ${lokal(min.n).replace(/^(\S+) (.*)$/, '$1 <b>$2</b>')}: <b>${zl(min.cena)}</b>${max.cena > min.cena ? `, o ${zl(max.cena - min.cena)} (${Math.round((max.cena - min.cena) / max.cena * 100)} %) mniej niż ${esc(lokal(max.n))}` : ''}.` : `Cena ${lokal(min.n).replace(/^(\S+) (.*)$/, '$1 <b>$2</b>')}: <b>${zl(min.cena)}</b>. Na razie znamy cenę tylko w tej sieci.`}</p>
      <p class="lst-row"><button type="button" class="lst-add" data-dodaj data-id="${esc(RUTA_TODAS.get(p).split('/').at(-2))}" data-n="${esc(nombre)}" aria-pressed="false" aria-label="Dodaj do listy: ${esc(nombre)}">Dodaj do listy</button> <button type="button" class="ul-add" data-ulub data-id="${esc(RUTA_TODAS.get(p).split('/').at(-2))}" data-n="${esc(nombre)}" data-h="${esc(RUTA_TODAS.get(p))}" aria-pressed="false" aria-label="Ulubione: ${esc(nombre)}">Ulubione</button> <a class="lst-link" href="${home}lista/">Zobacz listę</a></p></div></div>
      <h2>Ceny w sieciach</h2>
      <table class="rank kt-sheet"><thead><tr><th>#</th><th>Sieć</th><th>Cena</th><th>Za ${u || 'opak.'}</th><th>Różnica</th><th></th></tr></thead><tbody>
      ${sieci.map((x, i) => `<tr data-siec="${esc(x.n)}"${i === 0 && sieci.length > 1 ? ' class="kt-win"' : ''}><td>${i + 1}</td><td>${brandIcon(x.n, home)}${esc(x.n)} ${x.canal === 'sklep' || x.edad >= EDAD_AVISO ? `<small class="kt-kanal">${[x.canal === 'sklep' ? 'cena w sklepie' : '', x.edad >= EDAD_AVISO ? `z ${diaCorto(D.fecha, x.edad)}` : ''].filter(Boolean).join(', ')}</small>` : ''}</td><td>${x.przed && x.przed > x.cena ? `<s>${zl(x.przed)}</s> ` : ''}<b>${zl(x.cena)}</b>${x.przed && x.przed > x.cena ? ' <em class="kt-promo">promocja</em>' : ''}</td><td>${x.jedn ? `${zl(x.jedn)}/${u}` : '–'}</td><td>${i === 0 ? (sieci.length > 1 ? 'najtaniej' : '–') : `+${zl(x.cena - min.cena)}`}</td><td>${x.url ? `<a class="kt-go" href="${esc(x.url)}" target="_blank" rel="nofollow noopener">Zobacz w sklepie →</a>` : ''}</td></tr>`).join('')}
      </tbody></table>
            <p class="note">Ceny z ${data(D.fecha)}. Ceny są orientacyjne i mogą się różnić w zależności od sklepu i miasta. ${p[7] ? 'Ten sam produkt w różnych sieciach łączymy po kodzie kreskowym.' : 'Produkty bez kodu kreskowego łączymy po nazwie i gramaturze.'}</p>
      ${taniej.length ? `<h2>Gdzie taniej: podobne produkty</h2><p>Podobne produkty z tej samej kategorii, które wychodzą taniej za ${u}.</p><ul class="kt-taniej">${taniej.map(x => `<li><span class="kt-t-nm"><a href="${home}${RUTA_TODAS.get(x.p)}">${esc(x.p[0])}${x.p[1] && !x.p[0].includes(x.p[1]) ? ` <small>${esc(x.p[1])}</small>` : ''}</a>${odznaka('alternatywa')}</span><span class="kt-t-siec">${brandIcon(D.cadenas[x.j.k].n, home)}${esc(D.cadenas[x.j.k].n)}</span><span class="kt-t-cena"><b>${zl(x.j.jedn)}/${u}</b><em>${x.pct}% taniej za ${u}</em></span></li>`).join('')}</ul>` : ''}
      ${sklad(p[7], p[4])}
      ${podobne.length ? `<h2>Podobne produkty</h2><ul class="kt-similar">${podobne.map(x => { const m = Math.min(...Object.values(x[5]).map(v => v[0])); return `<li><a href="${home}${RUTA_TODAS.get(x)}">${esc(x[0])}</a> <span>od ${zl(m)}</span></li>` }).join('')}</ul>` : ''}
      <p class="pill-links"><a href="${home}produkty/${c.s}/${s.s}/">Wszystkie: ${esc(s.n)} →</a><a href="${home}produkty/${c.s}/">${esc(c.n)} →</a></p>` })
  }

  // Marki własne
  {
    const home = '../../'
    const uzyte = [...new Set(D.marki.flatMap(m => Object.keys(m.cadenas).map(Number)))].sort((a, b) => a - b)
    const wygrane = Object.fromEntries(uzyte.map(k => [k, 0]))
    D.marki.forEach(m => { const e = Object.entries(m.cadenas); if (e.length > 1) wygrane[e.sort((a, b) => a[1][0] - b[1][0])[0][0]]++ })
    const ranking = uzyte.slice().sort((a, b) => wygrane[b] - wygrane[a])
    out.push({ path: 'ceny/marki-wlasne/', title: 'Marki własne: która sieć ma najtańsze podstawowe produkty', section: 'ceny', realne: true, crumbs: [['Ceny', 'ceny/']],
      description: 'Porównanie marek własnych Biedronki, Carrefoura, Kaufland, Auchan, Żabki i Frisco: cena za kilogram, litr lub sztukę podstawowych produktów.',
      html: `<h1>Marki własne: gdzie najtaniej</h1>
      <p class="lede">Dla każdego podstawowego produktu bierzemy najtańszy odpowiednik marki własnej sieci (np. Carrefour Classic, Auchan, K-Classic w Kauflandzie). Gdy sieć nie ma marki własnej w danej kategorii, pokazujemy jej najtańszy produkt i oznaczamy go gwiazdką.</p>
      <h2>Kto wygrywa najczęściej</h2><ol class="kt-rank">${ranking.map(k => `<li>${brandIcon(D.cadenas[k].n, home)}<b>${esc(D.cadenas[k].n)}</b> <span>${liczba(wygrane[k], 'produkt', 'produkty', 'produktów')} najtaniej</span></li>`).join('')}</ol>
      <h2>Cena za jednostkę</h2>
      <div class="kt-wrap"><table class="kt kt-mw"><thead><tr><th scope="col">Produkt</th>${uzyte.map(k => `<th scope="col">${brandIcon(D.cadenas[k].n, home)}<span>${esc(D.cadenas[k].n)}</span></th>`).join('')}</tr></thead><tbody>
      ${D.marki.map(m => {
        const min = Math.min(...Object.values(m.cadenas).map(v => v[0]))
        return `<tr><th scope="row"><a href="${home}ceny/${m.slug}/">${esc(m.nombre)}</a><small>za ${JEDN[m.unidad] || m.unidad}</small>${odznaka('odpowiednik')}</th>${uzyte.map(k => {
          const v = m.cadenas[k]
          return v ? `<td data-s="${esc(D.cadenas[k].n)}"${v[0] === min ? ' class="kt-best"' : ''} title="${esc(v[1])} · ${zl(v[2])}">${zl(v[0])}${v[3] ? '' : ' <abbr title="nie marka własna">*</abbr>'}<small>${esc(v[1].length > 34 ? v[1].slice(0, 33) + '…' : v[1])}</small></td>` : '<td class="kt-no">–</td>'
        }).join('')}</tr>`
      }).join('')}</tbody></table></div>
      <p class="note">* najtańszy produkt sieci, nie marka własna. Porównujemy cenę za kilogram, litr lub sztukę.</p>${zrodla(home)}` })
  }
  return out
}

let cache = null
export const katalogPages = () => (cache ||= strony())
export const KATALOG_COUNT = D ? katalogPages().length : 0
// Para la sección «Sklepy» (sections.mjs): datos del catálogo, rutas de las fichas e iconos de categoría.
export { VISTA as KATALOG, RUTA, ikona, JEDN }
