// SEO: configuración única y ayudantes del <head> (canonical, Open Graph, robots).
//
// INTERRUPTOR DE LANZAMIENTO. El día que cenakoszyka.pl esté conectado, basta con:
//   1. poner LANZADO = true (aquí abajo);
//   2. ejecutar node build.mjs y publicar dist/;
//   3. dar de alta https://cenakoszyka.pl/sitemap.xml en Search Console y Bing Webmaster;
//   4. opcional: IndexNow (ver narzedzia/indexnow.mjs).
// Con LANZADO = false (seguro por defecto) todas las páginas llevan noindex, robots.txt no
// anuncia ningún sitemap y no se bloquea el rastreo (Allow: /), así que la vista previa en
// GitHub Pages sigue funcionando. Con LANZADO = true se quita el noindex, salvo en szukaj/ y
// lista/ (noindex,follow), y robots.txt declara el sitemap.
import { PRODUKTOW_KATALOGU } from './sections-data.mjs'
export const BASE_URL ='https://cenakoszyka.pl/'
export const LANZADO = true

// Logotipo cuadrado (512 px) para los datos estructurados (Organization, publisher).
export const IMAGEN_OG = 'iconos/icono-512.png'
// Imagen para compartir por defecto (1200×630, twitter:card=summary_large_image). Generada con Edge sin interfaz a partir de los colores y fuentes de la marca.
export const IMAGEN_COMPARTIR = 'iconos/og-cenakoszyka.png'
export const COLOR_TEMA = '#103e35'
export const NOMBRE = 'Cena Koszyka'

// Rutas que nunca se indexan aunque el sitio esté lanzado (resultados dinámicos / contenido personal).
// Las páginas de etiqueta de poradniki/tag/ son listados repetidos de artículos: tampoco se indexan.
const SIEMPRE_NOINDEX = ['szukaj/', 'lista/']
// INDEXACIÓN POR FASES (decisión del dueño, 15-12-2026; se avanza según Search Console, no por calendario):
//   1 = lanzamiento: se indexan las páginas principales (~500); las fichas de producto llevan noindex,follow y no van al sitemap.
//   2 = se añaden las fichas con precio en ≥2 cadenas (~13 000), cuando ~80 % de la fase 1 esté indexada.
//   3 = el resto de fichas, por tandas, cuando >60–70 % de la fase 2 esté indexada.
export const FASE_INDEXACION = 1
export const esFichaProducto = path => /^produkty\/[^/]+\/[^/]+\/[^/]+\/$/.test(path) // produkty/<cat>/<sub>/<slug>/
export const esNoindexSiempre = path => SIEMPRE_NOINDEX.includes(path) || path.startsWith('poradniki/tag/')
  || (FASE_INDEXACION < 2 && esFichaProducto(path))

// El sitio ya se sirve en el dominio propio (cenakoszyka.pl, en la raíz «/»), aunque siga sin indexarse.
// Va aparte de LANZADO: el dominio y la indexación son decisiones distintas.
export const DOMINIO_PROPIO = true
// Prefijo de ruta en el que se sirve el sitio ahora mismo (solo lo usa la 404, que necesita rutas absolutas).
export const RAIZ_SERVIDA = DOMINIO_PROPIO ? '/' : '/cenakoszyka/'

const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

// Valor de <meta name="robots"> o null si la página es indexable.
export function robotsMeta(path, { forzarNoindex = false } = {}) {
  if (forzarNoindex || !LANZADO) return 'noindex'
  return esNoindexSiempre(path) ? 'noindex,follow' : null
}

export const urlAbsoluta = path => BASE_URL + encodeURI(path || '')

// Etiquetas SEO del <head>. `path` es la ruta con barra final ('' = portada); null si no tiene URL propia (404).
// ogType: 'website' (por defecto) o 'article'; image: URL absoluta de la imagen para compartir (por defecto IMAGEN_COMPARTIR, 1200×630).
export function metaHead({ path, title, description, home, noindex = false, ogType = 'website', image = null }) {
  const robots = robotsMeta(path, { forzarNoindex: noindex })
  const url = path == null ? null : urlAbsoluta(path)
  return [
    robots ? `<meta name="robots" content="${robots}">` : '',
    url ? `<link rel="canonical" href="${esc(url)}">` : '',
    `<meta name="theme-color" content="${COLOR_TEMA}">`,
    `<meta property="og:site_name" content="${NOMBRE}">`,
    `<meta property="og:locale" content="pl_PL">`,
    `<meta property="og:type" content="${ogType}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    url ? `<meta property="og:url" content="${esc(url)}">` : '',
    image ? `<meta property="og:image" content="${esc(image)}">` : `<meta property="og:image" content="${esc(BASE_URL + IMAGEN_COMPARTIR)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Cena Koszyka – porównywarka cen w supermarketach">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(description)}">`,
    `<meta name="twitter:image" content="${esc(image || BASE_URL + IMAGEN_COMPARTIR)}">`,
    `<link rel="manifest" href="${home}manifest.webmanifest">`
  ].filter(Boolean).join('')
}

// Página de redirección para una ruta de ficha que ha cambiado (CK-087). GitHub Pages no admite redirecciones HTTP (301), así que se escribe en la
// ruta antigua una página con meta refresh inmediato + rel=canonical hacia la nueva + noindex (siempre, aunque el sitio esté lanzado: la antigua no debe indexarse).
// Las rutas son relativas: valen en la vista previa (subcarpeta) y en el dominio final. Nunca entra en el sitemap.
export function paginaRedireccion(rutaAntigua, rutaNueva) {
  const subida = '../'.repeat(rutaAntigua.split('/').filter(Boolean).length)
  const destino = subida + rutaNueva
  return `<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Ta strona została przeniesiona</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><link rel="canonical" href="${esc(urlAbsoluta(rutaNueva))}"><meta http-equiv="refresh" content="0; url=${esc(destino)}"></head><body><p>Ta strona została przeniesiona. <a href="${esc(destino)}">Przejdź do produktu</a>.</p></body></html>`
}

// ---- Ficheros de rastreo (los escribe build.mjs en dist/) ----

export function robotsTxt() {
  if (!LANZADO) return 'User-agent: *\nAllow: /\n'
  // Se permiten expresamente los buscadores y asistentes de IA. Los dos .txt del buscador son datos, no páginas.
  const bots = ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'Google-Extended', 'PerplexityBot',
    'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'Applebot-Extended', 'DuckAssistBot']
  return `Sitemap: ${BASE_URL}sitemap.xml\n\n# Buscadores y asistentes de IA son bienvenidos.\n# Resumen para modelos de lenguaje: ${BASE_URL}llms.txt\n\n`
    + bots.map(b => `User-agent: ${b}\nAllow: /\n`).join('\n')
    + `\nUser-agent: *\nAllow: /\nDisallow: /szukaj/indeks.txt\nDisallow: /szukaj/fotos.txt\n`
}

export function manifest() {
  // Rutas relativas: valen tanto en la vista previa (subcarpeta) como en el dominio final.
  return JSON.stringify({
    name: 'Cena Koszyka: porównywarka cen w supermarketach', short_name: NOMBRE, lang: 'pl', dir: 'ltr',
    start_url: './', scope: './', display: 'standalone', background_color: '#fcfcf8', theme_color: COLOR_TEMA,
    categories: ['shopping', 'utilities'],
    icons: [
      { src: 'iconos/icono-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'iconos/icono-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'iconos/icono-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml' }
    ]
  }, null, 2) + '\n'
}

const MESES = { stycznia: 1, lutego: 2, marca: 3, kwietnia: 4, maja: 5, czerwca: 6, lipca: 7, sierpnia: 8, września: 9, października: 10, listopada: 11, grudnia: 12 }
// «Ostatnia aktualizacja: 12 grudnia 2026 r.» → 2026-12-12 (o null si el HTML no la trae).
export function fechaActualizacion(html) {
  const m = /Ostatnia aktualizacja: (\d{1,2}) ([a-ząćęłńóśźż]+) (\d{4})/.exec(html)
  if (!m || !MESES[m[2]]) return null
  return `${m[3]}-${String(MESES[m[2]]).padStart(2, '0')}-${m[1].padStart(2, '0')}`
}

const xml = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
export const sitemapUrls = (entradas) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
  + entradas.map(([path, lastmod]) => `<url><loc>${xml(urlAbsoluta(path))}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n') + '\n</urlset>\n'
export const sitemapIndex = (ficheros, lastmod) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
  + ficheros.map(f => `<sitemap><loc>${xml(BASE_URL + f)}</loc><lastmod>${lastmod}</lastmod></sitemap>`).join('\n') + '\n</sitemapindex>\n'

// Sitemap de Google News (opcional): [{path, titulo, fecha}] de noticias de los últimos 2 días.
export const sitemapNoticias = (entradas) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n`
  + entradas.map(e => `<url><loc>${xml(urlAbsoluta(e.path))}</loc><news:news><news:publication><news:name>${xml(NOMBRE)}</news:name><news:language>pl</news:language></news:publication>`
    + `<news:publication_date>${e.fecha}</news:publication_date><news:title>${xml(e.titulo)}</news:title></news:news></url>`).join('\n') + '\n</urlset>\n'

export const MAX_URLS_SITEMAP = 45000

export function llmsTxt({ fecha, nSieci, nProductos, ceny = [], poradniki = [] }) {
  const lista = l => l.map(([p, t]) => `- [${t}](${urlAbsoluta(p)})`).join('\n')
  return `# ${NOMBRE}

> Cena Koszyka (${BASE_URL}) to darmowa porównywarka cen w supermarketach w Polsce: znajdź produkt i zobacz, w której sieci kosztuje najmniej. / Free price comparison of supermarket products in Poland.

Stan danych: ${fecha}. Katalog obejmuje ${PRODUKTOW_KATALOGU} w ${nSieci} sieciach sklepów. Ceny odświeżamy raz w tygodniu; są orientacyjne i mogą różnić się w zależności od sklepu i miasta. / Prices are refreshed weekly and are indicative only.

## Główne działy / Main sections

- [Katalog produktów](${BASE_URL}produkty/): kategorie, podkategorie i karty produktów z ceną w każdej sieci i ceną za kilogram lub litr.
- [Ceny podstawowych produktów](${BASE_URL}ceny/): porównanie cen koszyka podstawowych produktów w sieciach.
- [Sklepy](${BASE_URL}sklepy/): sieci, które porównujemy, promocje, obniżki i niedziele handlowe.
- [Poradniki i aktualności](${BASE_URL}poradniki/): porady zakupowe i aktualności ze sklepów (godziny otwarcia, niedziele handlowe, ceny świąteczne); kanał RSS: ${BASE_URL}poradniki/feed.xml.
- [Gazetki](${BASE_URL}gazetki/): linki do oficjalnych gazetek sieci i promocje tygodnia z katalogu.
- [Wyszukiwarka](${BASE_URL}szukaj/): szukanie produktów po nazwie, marce, rozmiarze opakowania.
- [Jak to działa](${BASE_URL}jak-to-dziala/): skąd biorą się ceny i jak je porównujemy.
- [Najczęstsze pytania](${BASE_URL}pytania/)
${ceny.length ? `
## Ceny produktów / Product prices

Każda strona podaje najtańszą sieć, cenę średnią i najwyższą (za kilogram, litr lub sztukę) oraz datę cen. / Each page lists the cheapest chain, average and highest unit price, and the price date.

${lista(ceny)}
` : ''}${poradniki.length ? `
## Poradniki i aktualności / Guides and news

${lista(poradniki)}
` : ''}`
}
