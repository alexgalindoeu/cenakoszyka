// Portada (index.html) con datos reales de katalog/katalog.json. HTML estático: sin JS para el contenido.
// pages.mjs la envuelve con la misma cabecera y pie que el resto de páginas (frame, profundidad 0).
import { KATALOG as D, RUTA, ikona, JEDN, tiraLogos } from './katalog.mjs'
import catalog from './data.js'

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const zl = g => (g / 100).toFixed(2).replace('.', ',') + '\u00a0zł'
const NBSP = '\u00a0'

// Solo cadenas cuyas promociones salen de la propia cadena (no de apps de reparto, cuyo descuento puede ser de la app).
import { PROMO_PROPIA, PRODUKTOW_KATALOGU } from './sections-data.mjs'
import { bloquePortada } from './afiliados.mjs'
import { indiceBuscador } from './buscador.mjs'
import { BASE_URL } from './seo.mjs'
const BASICOS = ['mleko-1-5', 'jaja', 'maslo', 'cukier', 'maka-pszenna', 'banany', 'chleb-tostowy', 'ryz-basmati']
const FOTO_PEQUENA = ['w_360,h_360', 'w_240,h_240']

const logo = n => catalog.brandIcon(n, '')
const nombreProducto = p => p[0] + (p[1] && !p[0].toLowerCase().replace(/\s/g, '').includes(p[1].toLowerCase().replace(/\s/g, '')) ? ' ' + p[1] : '')
// Búsquedas rápidas bajo el buscador: lo que más se compra en Polonia.
// Búsquedas populares con su ilustración (iconos/<nombre>.svg)
const CHIPS = [['mleko', 'nabial-jaja-sery'], ['chleb', 'pieczywo'], ['kawa', 'kawa-herbata'], ['banany', 'owoce-i-warzywa'], ['czekolada', 'slodycze-i-przekaski']]
const CATS_PORTADA = ['spizarnia', 'nabial-jaja-sery', 'warzywa-i-owoce', 'napoje', 'mieso-i-wedliny', 'z-piekarni-i-cukierni',
  'domowe-porzadki', 'kawa-herbata-kakao', 'slodycze-przekaski-bakalie', 'mrozone']

// Botón «+ Lista» (lo gestiona lista.js): el id es el mismo que en la ficha del producto.
function botonLista(p) {
  const n = nombreProducto(p)
  return `<button type="button" class="lst-add pt-add" data-dodaj data-id="${esc(RUTA.get(p).split('/').at(-2))}" data-n="${esc(n)}" aria-pressed="false" aria-label="Dodaj do listy: ${esc(n)}">Lista</button>`
}

// Producto del catálogo que corresponde a la oferta más barata de un básico (misma cadena, mismo precio y nombre).
const plano = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9]+/g, ' ').trim()
let porPrecio = null
function productoDe(k, nombre, precio) {
  if (!porPrecio) {
    porPrecio = new Map()
    for (const p of D.productos) for (const [c, v] of Object.entries(p[5])) {
      const clave = c + '|' + v[0]
      if (!porPrecio.has(clave)) porPrecio.set(clave, [])
      porPrecio.get(clave).push(p)
    }
  }
  const c = porPrecio.get(k + '|' + precio) || [], n = plano(nombre)
  return c.find(p => plano(p[0]) === n) || c.find(p => plano(p[0]).includes(n) || n.includes(plano(p[0]))) || null
}

function basicos() {
  const ok = D.basicos.filter(b => Object.keys(b.cadenas).length >= 3)
  const elegidos = BASICOS.map(s => ok.find(b => b.slug === s)).filter(Boolean)
  for (const b of ok.slice().sort((a, b) => Object.keys(b.cadenas).length - Object.keys(a.cadenas).length)) {
    if (elegidos.length >= 6) break
    if (!elegidos.includes(b)) elegidos.push(b)
  }
  return elegidos.slice(0, 6).map(b => {
    const filas = Object.entries(b.cadenas).sort((x, y) => x[1][0] - y[1][0])
    const [k, v] = filas[0]
    const u = JEDN[b.unidad] || b.unidad
    // Ahorro frente a la media por unidad de las cadenas que lo venden.
    const media = filas.reduce((s, f) => s + f[1][0], 0) / filas.length
    const pct = Math.round((media - v[0]) / media * 100)
    const ahorro = pct >= 1 ? `<b class="pt-ahorro">−${pct}%</b><span>vs średnia</span>` : '<span>–</span>'
    const p = productoDe(k, v[1], v[2])
    return `<tr><th scope="row"><a href="ceny/${b.slug}/">${esc(b.nombre)}</a></th><td class="pt-donde">${logo(D.cadenas[k].n)}<span>${esc(D.cadenas[k].n)}</span></td><td class="pt-precio"><b>${zl(v[0])}</b><span>/${u}</span></td><td class="pt-oszcz">${ahorro}</td><td class="pt-akcja">${p ? botonLista(p) : ''}</td></tr>`
  }).join('')
}

function promociones() {
  const cand = []
  for (const p of D.productos) {
    let mejor = null
    for (const [k, v] of Object.entries(p[5])) {
      const n = D.cadenas[k].n
      if (!PROMO_PROPIA.has(n) || !v[2] || v[2] <= v[0] || v[0] < 50) continue
      const pct = Math.round((v[2] - v[0]) / v[2] * 100)
      if (pct < 10 || pct > 70) continue
      if (!mejor || pct > mejor.pct) mejor = { p, n, nuevo: v[0], viejo: v[2], pct }
    }
    if (mejor) cand.push(mejor)
  }
  cand.sort((a, b) => b.pct - a.pct || (b.p[8] ? 1 : 0) - (a.p[8] ? 1 : 0))
  // Variedad: como mucho 2 productos por cadena y 2 por marca (primera palabra del nombre)
  const porCadena = {}, porMarca = {}, out = []
  for (const c of cand) {
    const marca = c.p[0].split(' ')[0].toLowerCase()
    if ((porCadena[c.n] || 0) >= 2 || (porMarca[marca] || 0) >= 2) continue
    porCadena[c.n] = (porCadena[c.n] || 0) + 1
    porMarca[marca] = (porMarca[marca] || 0) + 1
    out.push(c)
    if (out.length === 10) break
  }
  return out
}

function tarjeta(c) {
  const p = c.p
  const foto = p[8]
    ? `<img src="${esc(p[8].replace(...FOTO_PEQUENA))}" alt="" width="120" height="120" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='iconos/sin-zdjecia.svg'">`
    : ikona('', D.cats[p[2]].s, 56)
  return `<li class="pt-oferta-li"><a class="pt-oferta" href="${RUTA.get(p)}"><span class="pt-foto">${foto}<b class="pt-pct">−${c.pct}%</b></span><span class="pt-nombre">${esc(nombreProducto(p))}</span><span class="pt-siec">${logo(c.n)}<span>${esc(c.n)}</span></span><span class="pt-cena"><b>${zl(c.nuevo)}</b><s>${zl(c.viejo)}</s></span></a>${botonLista(p)}</li>`
}

function marcas() {
  const filas = []
  const usadas = new Set()
  for (const m of D.marki) {
    const e = Object.entries(m.cadenas).sort((a, b) => a[1][0] - b[1][0])
    if (e.length < 4 || !e[0][1][3]) continue
    const n = D.cadenas[e[0][0]].n
    if (usadas.has(n) && filas.length < 3) continue
    usadas.add(n)
    filas.push(`<li><a href="ceny/${m.slug}/"><span class="pt-m-nombre">${esc(m.nombre)}</span><span class="pt-m-donde">najtaniej: ${logo(n)}<span>${esc(n)}</span></span><span class="pt-m-precio"><b>${zl(e[0][1][0])}</b><span>/${JEDN[m.unidad] || m.unidad}</span></span></a></li>`)
    if (filas.length === 4) break
  }
  return filas.join('')
}

export function contenidoPortada() {
  if (!D) throw Error('Falta katalog/katalog.json: no se puede generar la portada')
  const nSieci = D.cadenas.length
  const todas = D.cats.map(c => ({ c, n: D.productos.filter(p => D.cats[p[2]] === c).length }))
  // En la portada solo las categorías de la compra diaria (en este orden); el resto, en el catálogo.
  const cats = CATS_PORTADA.map(s => todas.find(x => x.c.s === s)).filter(Boolean)
  const title = 'Cena Koszyka – porównywarka cen w supermarketach'
  const description = `Porównaj ceny w ${nSieci} sieciach sklepów, m.in. ${D.cadenas.map(c => c.n).slice(0, 4).join(', ')}. Wyszukaj produkt i zobacz, gdzie jest najtaniej.`
  // WebSite + Organization (GEO: quién publica la web y cómo buscar en ella). URLs absolutas, como pide schema.org.
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': BASE_URL + '#organizacja', name: 'Cena Koszyka', url: BASE_URL,
      logo: { '@type': 'ImageObject', url: BASE_URL + 'iconos/icono-512.png', width: 512, height: 512 },
      email: 'kontakt@cenakoszyka.pl', description },
    { '@type': 'WebSite', '@id': BASE_URL + '#strona', name: 'Cena Koszyka', url: BASE_URL, inLanguage: 'pl',
      publisher: { '@id': BASE_URL + '#organizacja' },
      potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: BASE_URL + 'szukaj/?q={search_term_string}' }, 'query-input': 'required name=search_term_string' } }] }
  const head = `<script type="application/ld+json">${JSON.stringify(ld).replaceAll('<', '\\u003c')}</script><script defer src="portada.js"></script><script defer src="lista.js"></script>`
  const promo = promociones()
  const marc = marcas()
  const html = `<section class="pt-hero" aria-labelledby="pt-h1">
  <h1 id="pt-h1">Porównaj ceny w ${nSieci}${NBSP}sieciach sklepów</h1>
  <form class="szk-form pt-szukaj" role="search" action="szukaj/" method="get" data-indeks="szukaj/indeks.txt?v=${indiceBuscador().version}">
   <label class="szk-sr" for="pt-q">Nazwa lub marka produktu</label>
   <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg>
   <input id="pt-q" name="q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="np. mleko, kawa, masło">
   <button type="submit" class="szk-go">Szukaj</button>
  </form>
  <p class="pt-chips"><span>Popularne:</span>${CHIPS.map(([q, ico]) => `<a href="szukaj/?q=${encodeURIComponent(q)}"><img src="iconos/${ico}.svg" width="22" height="22" alt="">${esc(q)}</a>`).join('')}</p>
  <p class="pt-ufamy">${PRODUKTOW_KATALOGU} · ceny aktualizowane co${NBSP}tydzień</p>
  <p class="pt-strefa" id="pt-strefa"><a href="strefa/">Wybierz województwo</a></p>
 </section>
 ${tiraLogos('')}
 ${promo.length ? `<section class="pt-bloque" aria-labelledby="pt-h-promo">
  <div class="pt-cab"><h2 id="pt-h-promo">Promocje tygodnia</h2><a href="produkty/">Katalog produktów →</a></div>
  <ul class="pt-fila pt-ofertas">${promo.map(tarjeta).join('')}</ul>
 </section>` : ''}
 <section class="pt-bloque" aria-labelledby="pt-h-kat">
  <div class="pt-cab"><h2 id="pt-h-kat">Kategorie</h2><a href="produkty/">Cały katalog →</a></div>
  <ul class="pt-fila pt-cats">${cats.map(({ c, n }) => `<li><a href="produkty/${c.s}/">${ikona('', c.s, 32)}<span class="pt-cat-n">${esc(c.n)}</span><span class="pt-cat-c">${n.toLocaleString('pl-PL')}</span></a></li>`).join('')}</ul>
  <p class="pt-mas"><a class="pt-mas-btn" href="produkty/">Pokaż wszystkie kategorie (${todas.length})</a></p>
 </section>
 ${marc ? `<section class="pt-bloque" aria-labelledby="pt-h-marki">
  <div class="pt-cab"><h2 id="pt-h-marki">Marki własne</h2><a href="ceny/marki-wlasne/">Porównanie marek własnych →</a></div>
  <p class="pt-lede">Produkty marek własnych sieci bywają znacznie tańsze od markowych odpowiedników. Sprawdź, gdzie kupisz je najtaniej.</p>
  <ul class="pt-marki">${marc}</ul>
 </section>` : ''}
${bloquePortada()}
`
  return { title, description, head, html, realne: true, section: 'start', portada: true }
}
