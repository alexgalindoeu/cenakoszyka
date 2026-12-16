// Índice del buscador (szukaj/): se genera en cada publicación a partir de katalog/katalog.json.
// Dos ficheros con extensión .txt (contenido JSON; así test-pages sigue sin admitir .json en dist):
//  - szukaj/indeks.txt: columnas paralelas, ordenadas por nº de cadenas (desc) y nombre.
//  - szukaj/fotos.txt: sufijos de foto alineados con el índice; se pide aparte, después de pintar los resultados.
import { createHash } from 'node:crypto'
import { KATALOG as D, RUTA, IKONY } from './katalog.mjs'
import catalog from './data.js'
import { PRODUKTOW_KATALOGU } from './sections-data.mjs'

// Formato 1 del índice (CK-084/085). Cada oferta es UN entero: precio en grosze * 16 + índice de cadena (4 bits: máximo 16 cadenas), y la categoría
// es categoría * 32 + subcategoría (5 bits: máximo 32 subcategorías por categoría). szukaj.js decodifica con `& 15`, `>> 4` y `>> 5`.
// Si se supera un límite los códigos colisionarían sin dar error: la build se detiene aquí con un mensaje claro. Para ampliar hay que subir `fmt`,
// cambiar a la vez la codificación y szukaj.js (p. ej. *64 / *64 y máscaras de 6 bits) y mantener el índice anterior hasta que caduque su caché.
export const MAX_CADENAS = 16, MAX_SUBCATEGORIAS = 32, FORMATO_INDICE = 1
export function comprobarLimitesIndice(cadenas, cats) {
  if (cadenas.length > MAX_CADENAS) throw Error(`Índice del buscador: hay ${cadenas.length} cadenas y el formato ${FORMATO_INDICE} admite ${MAX_CADENAS} (precio*16 + cadena). Amplía el formato antes de añadir más.`)
  for (const c of cats) if (c.subs.length > MAX_SUBCATEGORIAS) throw Error(`Índice del buscador: la categoría «${c.n}» tiene ${c.subs.length} subcategorías y el formato ${FORMATO_INDICE} admite ${MAX_SUBCATEGORIAS} (categoría*32 + sub). Amplía el formato antes de seguir.`)
}

const FOTO_PREFIJO = 'https://res.cloudinary.com/dj484tw6k/f_auto,q_auto,c_pad,b_white,w_360,h_360/'

let cache = null
export function indiceBuscador() {
  if (cache) return cache
  if (!D) return (cache = { indeks: '{}', fotos: '[]', version: '0', total: 0, cadenas: [] })
  comprobarLimitesIndice(D.cadenas, D.cats)
  const orden = D.productos
    .map((p, i) => i)
    .sort((a, b) => {
      const pa = D.productos[a], pb = D.productos[b]
      return Object.keys(pb[5]).length - Object.keys(pa[5]).length || pa[0].localeCompare(pb[0], 'pl') || a - b
    })
  const n = [], t = [], k = [], r = [], p = [], f = []
  const slugify = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  for (const i of orden) {
    const x = D.productos[i]
    const ruta = RUTA.get(x)
    const [, cs, ss, seg] = /^produkty\/([^/]+)\/([^/]+)\/([^/]+)\/$/.exec(ruta)
    // La ficha es <slug del nombre>-<sufijo>: solo se guarda el sufijo (el cliente reconstruye el slug).
    const slug = slugify(x[0]).slice(0, 60).replace(/-$/, '')
    if (D.cats[x[2]].s !== cs || D.cats[x[2]].subs[x[3]].s !== ss) throw Error('Ruta inesperada: ' + ruta)
    // El tamaño se omite si ya aparece en el nombre.
    const sinEsp = s => s.toLowerCase().replace(/\s/g, '')
    n.push(x[0]); t.push(!x[1] || sinEsp(x[0]).includes(sinEsp(x[1])) ? '' : x[1])
    k.push(x[2] * MAX_SUBCATEGORIAS + x[3])
    r.push(seg.startsWith(slug + '-') ? seg.slice(slug.length + 1) : '=' + seg)
    // Un entero por cadena: precio en grosze * 16 + índice de cadena.
    p.push(Object.entries(x[5]).map(([c, v]) => v[0] * MAX_CADENAS + Number(c)).sort((a, b) => a - b))
    f.push(x[8] && x[8].startsWith(FOTO_PREFIJO) ? x[8].slice(FOTO_PREFIJO.length) : '')
  }
  const cadenas = D.cadenas.map(c => c.n)
  const indeks = JSON.stringify({
    fmt: FORMATO_INDICE, fecha: D.fecha, u: FOTO_PREFIJO.replace('w_360,h_360', 'w_96,h_96'),
    c: cadenas, l: cadenas.map(c => catalog.brandFiles[c]),
    k: D.cats.map(c => [c.s, c.subs.map(s => s.s)]),
    n, t, kk: k, r, p
  })
  const fotos = JSON.stringify(f)
  const version = createHash('sha1').update(indeks).update(fotos).digest('hex').slice(0, 8)
  return (cache = { indeks, fotos, version, total: n.length, cadenas })
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

// Página szukaj/: la registra pages.mjs (frame() añade cabecera y pie). Rutas relativas a szukaj/ (un nivel).
export function paginaBuscador() {
  if (!D) return null
  const { version, total, cadenas } = indiceBuscador()
  const home = '../'
  const pills = cadenas.map((c, i) => `<button type="button" class="szk-pill" data-c="${i}" aria-pressed="false"><img src="${home}brands/${catalog.brandFiles[c]}" alt="" width="18" height="18">${esc(c)}</button>`).join('')
  const html = `<h1>Szukaj produktów</h1>
  <p class="lede">Wpisz nazwę lub markę i porównaj ceny w ${cadenas.length} sieciach. W bazie jest ${PRODUKTOW_KATALOGU} z prawdziwych cenników.</p>
  <div class="szk" id="szk" data-indeks="${home}szukaj/indeks.txt?v=${version}" data-fotos="${home}szukaj/fotos.txt?v=${version}" data-home="${home}" data-ikony="${esc(JSON.stringify(IKONY))}">
   <form class="szk-form" id="szk-form" role="search" action="./" method="get">
    <label class="szk-sr" for="szk-q">Nazwa lub marka produktu</label>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg>
    <input id="szk-q" name="q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="np. mleko, kawa ziarnista, żubrówka" role="combobox" aria-expanded="false" aria-controls="szk-sug" aria-autocomplete="list" aria-haspopup="listbox">
    <button type="submit" class="szk-go">Szukaj</button>
    <ul id="szk-sug" class="szk-sug" role="listbox" aria-label="Podpowiedzi" hidden></ul>
   </form>
   <div class="szk-pills" role="group" aria-label="Pokaż tylko produkty dostępne w sieci">${pills}</div>
   <p class="szk-status" id="szk-status" role="status" aria-live="polite"></p>
   <ol class="szk-list" id="szk-list"></ol>
   <button type="button" class="szk-more" id="szk-more" hidden>Pokaż więcej</button>
   <noscript><p class="note">Wyszukiwarka wymaga JavaScriptu. Produkty znajdziesz też w <a href="${home}produkty/">katalogu</a>.</p></noscript>
  </div>`
  return {
    path: 'szukaj/', title: 'Szukaj produktów i porównaj ceny', section: 'szukaj', realne: true,
    description: `Wyszukiwarka ${PRODUKTOW_KATALOGU} z cenami w ${cadenas.length} sieciach: Biedronka, Carrefour, Kaufland, Auchan i inne. Wpisz nazwę lub markę i porównaj ceny.`,
    head: '<script defer src="../lista.js"></script><script defer src="../szukaj.js"></script>',
    html
  }
}
