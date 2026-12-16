// Secciones «Sklepy» y «Ceny» de la web polaca.
// Cada página se devuelve como {path, title, html, extra}; pages.mjs la envuelve con frame().
// Las dos usan los precios reales de katalog/katalog.json: «Sklepy» el catálogo completo por sieć;
// «Ceny» los productos básicos (campo basicos), con el más barato por sieć y los opakowania más baratos.
import catalog from './data.js'
import { CHAINS, TRADING_SUNDAYS, BASICS, lokal, WKROTCE } from './sections-data.mjs'
import { imgIlustracion } from './ilustraciones.mjs'
import { BASE_URL } from './seo.mjs'
import { katalogPages, KATALOG_COUNT, tiraLogos, CANDADO, KATALOG, RUTA, JEDN, miniatura, odznaka } from './katalog.mjs'
const { products, storePath, brandIcon } = catalog

const C = 1
const CAT_SLUGS = ['owoce-warzywa', 'nabial-jaja', 'spizarnia', 'napoje', 'dom', 'mieso-wedliny', 'pieczywo-slodycze', 'mrozonki', 'dla-zwierzat', 'higiena']
const CATS = ['Warzywa i owoce', 'Nabiał, jaja, sery', 'Spiżarnia', 'Napoje', 'Domowe porządki', 'Mięso i wędliny', 'Pieczywo, słodycze i przekąski', 'Mrożonki', 'Dla zwierząt', 'Higiena i kosmetyki']
const CAT_ICONS = ['owoce-i-warzywa', 'nabial-jaja-sery', 'spizarnia', 'napoje', 'chemia-dom', 'mieso-i-wedliny', 'slodycze-i-przekaski', 'mrozonki', 'dla-zwierzat', 'higiena']
const icono = (home, nombre) => `<img class="ico" src="${home}iconos/${nombre}.svg" width="20" height="20" alt="">`
const ZA = { l: 'litr', kg: 'kilogram', 'szt.': 'sztukę', szt: 'sztukę' }
const CAT_LOC = ['owoce i warzywa', 'nabiał i jaja', 'produkty ze spiżarni', 'napoje', 'chemia i artykuły domowe', 'mięso i wędliny', 'pieczywo, słodycze i przekąski', 'mrożonki', 'produkty dla zwierząt', 'higienę i kosmetyki']
const MONTHS = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia']

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const zl = v => (v / 100).toFixed(2).replace('.', ',') + ' zł'
const plural = (n, one, few, many) => n === 1 ? one : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) ? few : many
const count = (n, one, few, many) => n + ' ' + plural(n, one, few, many)
const ld = data => `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`
const dateText = iso => { const d = new Date(iso + 'T12:00:00'); return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear() }

// ---------- Componentes ----------
function faq(items) {
  return {
    html: `<section class="faq">${items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`,
    ld: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) }
  }
}

function nextSunday(today = new Date()) {
  const iso = today.toISOString().slice(0, 10)
  return Object.values(TRADING_SUNDAYS).flat().find(d => d >= iso)
}

// ---------- Sklepy (datos reales de katalog/katalog.json) ----------
// Para cada sieć: productos con precio, productos que también vende otra sieć, promociones
// (precio habitual mayor que el actual) y productos en los que esta sieć es la más barata.
const lp = (n, a, b, c) => n.toLocaleString('pl-PL') + ' ' + plural(n, a, b, c)
const LIMITE = 30

function chainStats(k) {
  const K = KATALOG
  const mine = K.productos.filter(p => p[5][k])
  const shared = mine.filter(p => Object.keys(p[5]).length > 1)
  const promos = mine.filter(p => p[5][k][2] > p[5][k][0])
    .map(p => ({ p, off: 1 - p[5][k][0] / p[5][k][2] }))
    .sort((a, b) => b.off - a.off || a.p[0].localeCompare(b.p[0], 'pl'))
  const cheapest = shared.map(p => {
    const own = p[5][k][0]
    const rival = Object.entries(p[5]).filter(([j]) => +j !== k).map(([j, v]) => ({ j: +j, cena: v[0] })).sort((a, b) => a.cena - b.cena)[0]
    return { p, own, rival, save: rival.cena - own }
  }).filter(x => x.save > 0).sort((a, b) => b.save - a.save || a.p[0].localeCompare(b.p[0], 'pl'))
  const perCat = K.cats.map((c, i) => ({ c, n: mine.filter(p => p[2] === i).length })).filter(x => x.n)
  return { mine, shared, promos, cheapest, perCat }
}

// Nota común: los precios son orientativos (no se dice de dónde salen).
function sourceNote() {
  return 'Ceny są orientacyjne i mogą się różnić w zależności od sklepu i miasta. Aktualną cenę sprawdzisz w sklepie.'
}

// Celda de producto como en las tablas del catálogo: miniatura, enlace a la ficha y tamaño.
function productCell(p, home) {
  return `<th scope="row" class="kt-has-img"><div class="kt-thc">${miniatura(p, home)}<a href="${home}${RUTA.get(p)}">${esc(p[0])}</a>${p[1] ? `<small>${esc(p[1])}</small>` : ''}</div></th>`
}
const perUnitCell = (p, v) => v[1] && p[4] ? `${zl(v[1])}/${JEDN[p[4]] || p[4]}` : '–'

function storePages() {
  const pages = []
  const crumbsHub = [['Sklepy', 'sklepy/']]
  const next = nextSunday()
  const K = KATALOG
  const chains = K ? K.cadenas.map((c, k) => ({ k, n: c.n, info: CHAINS[c.n] || { loc: 'w ' + c.n, kind: 'Sieć sklepów', about: '' }, path: storePath(c.n, C), st: chainStats(k) }))
    .sort((a, b) => b.st.mine.length - a.st.mine.length) : []
  const fecha = K ? dateText(K.fecha) : ''
  const strip = (home, current) => `<nav class="chain-strip" aria-label="Sklepy">${chains.map(x => `<a href="${home}${x.path}"${x === current ? ' aria-current="page"' : ''}>${brandIcon(x.n, home)}${esc(x.n)}</a>`).join('')}</nav>`

  // Hub
  {
    const home = '../'
    const cards = chains.map(x => `<article class="chain-card" id="${x.path.split('/')[1]}"><h3><a href="${home}${x.path}">${brandIcon(x.n, home)}${esc(x.n)}</a></h3>
      <p class="chain-kind">${x.info.kind}</p>${x.info.about ? `<p>${x.info.about}</p>` : ''}
      <p class="chain-stats">${lp(x.st.mine.length, 'produkt', 'produkty', 'produktów')} z ceną · ${x.st.shared.length ? `${lp(x.st.shared.length, 'produkt', 'produkty', 'produktów')} także w innych sieciach` : 'na razie bez odpowiedników w innych sieciach'}${x.st.cheapest.length ? ` · najtaniej w ${lp(x.st.cheapest.length, 'produkcie', 'produktach', 'produktach')}` : ''}${x.st.promos.length ? ` · ${lp(x.st.promos.length, 'promocja', 'promocje', 'promocji')}` : ''}</p>
      <p class="chain-links"><a href="${home}${x.path}">Ceny i promocje ${x.info.loc} →</a></p></article>`).join('')
    const names = chains.map(x => x.n).join(', ').replace(/, ([^,]*)$/, ' i $1')
    const q = faq([
      ['Które sieci porównujecie?', `${names}. Kolejne sieci dodamy, gdy będziemy mieć dla nich wiarygodne, publicznie dostępne ceny.`],
      ['Czy ceny są dokładne?', 'Ceny są orientacyjne i mogą się różnić w zależności od sklepu i miasta. Aktualizujemy je co tydzień, a aktualną cenę zawsze sprawdzisz w sklepie.'],
      ['Dlaczego w niektórych sieciach jest mało produktów?', 'Pokazujemy tylko te produkty, których cenę udało się odczytać z publicznie dostępnych stron. Niektóre sieci publikują w internecie tylko część oferty.'],
      ['Jak łączycie ten sam produkt w różnych sieciach?', 'Po kodzie kreskowym (EAN). Gdy go brakuje, po nazwie i gramaturze. Dzięki temu porównujemy dokładnie ten sam produkt, a nie podobny.']
    ])
    pages.push({ path: 'sklepy/', title: 'Sklepy, które porównujemy', section: 'sklepy', realne: true,
      description: `Ceny i promocje w ${lp(chains.length, 'sieci', 'sieciach', 'sieciach')}, m.in. ${chains.slice(0, 4).map(x => x.n).join(', ')}. Sprawdź, gdzie jest najtaniej.`,
      head: ld(q.ld),
      html: `<div class="shop-layout"><aside class="shop-side chain-side"><nav aria-label="Sklepy"><h2>Sklepy <span>${chains.length}</span></h2>${chains.map(x => `<a href="${home}${x.path}">${brandIcon(x.n, home)}${esc(x.n)}</a>`).join('')}${WKROTCE.map(n => `<span class="side-wk">${brandIcon(n, home)}${esc(n)} ${CANDADO}</span>`).join('')}<a href="${home}sklepy/niedziele-handlowe/">Niedziele handlowe</a></nav></aside><div>
      <h1>Sklepy, które porównujemy</h1>
      <p class="lede">Ceny z ${lp(chains.length, 'sieci', 'sieci', 'sieci')}, stan na ${fecha}. Ceny są orientacyjne i mogą się różnić w zależności od sklepu i miasta.</p>
      <nav class="section-links" aria-label="Na tej stronie"><a href="#sieci">Sieci</a><a href="${home}sklepy/niedziele-handlowe/">Niedziele handlowe</a><a href="${home}produkty/">Katalog produktów</a><a href="${home}ceny/marki-wlasne/">Marki własne</a></nav>
      <h2 id="sieci">Sieci i ich ceny</h2><div class="chain-cards">${cards}${WKROTCE.map(n => `<article class="chain-card chain-wkrotce"><h3>${brandIcon(n, home)}${esc(n)} ${CANDADO}</h3><p class="chain-kind">Wkrótce</p></article>`).join('')}</div>
      <h2>Niedziele handlowe</h2><p>Najbliższa niedziela handlowa: <b>${dateText(next)}</b>. <a href="${home}sklepy/niedziele-handlowe/">Wszystkie terminy →</a></p>
      <h2>Pytania o sklepy</h2>${q.html}</div></div>` })
  }

  // Página de cada sieć
  for (const x of chains) {
    const home = '../../', { k, n, info, st } = x, N = esc(n)
    const promos = st.promos.slice(0, LIMITE), cheapest = st.cheapest.slice(0, LIMITE)
    const promoTable = `<div class="kt-wrap"><table class="kt"><thead><tr><th scope="col">Produkt</th><th scope="col">Cena</th><th scope="col">Taniej o</th><th scope="col">Za jednostkę</th></tr></thead><tbody>${promos.map(({ p, off }) => {
      const v = p[5][k]
      return `<tr>${productCell(p, home)}<td><s>${zl(v[2])}</s>${zl(v[0])}</td><td class="kt-best">−${Math.round(off * 100)}%</td><td>${perUnitCell(p, v)}</td></tr>`
    }).join('')}</tbody></table></div>`
    const cheapTable = `<div class="kt-wrap"><table class="kt"><thead><tr><th scope="col">Produkt</th><th scope="col">${brandIcon(n, home)}<span>${N}</span></th><th scope="col">Następna najtańsza sieć</th><th scope="col">Oszczędzasz</th></tr></thead><tbody>${cheapest.map(({ p, own, rival, save }) =>
      `<tr>${productCell(p, home)}<td class="kt-best">${zl(own)}</td><td>${brandIcon(K.cadenas[rival.j].n, home)}${esc(K.cadenas[rival.j].n)}: ${zl(rival.cena)}</td><td>${zl(save)} (${Math.round(save / rival.cena * 100)}%)</td></tr>`).join('')}</tbody></table></div>`
    const q = faq([
      [`Czy ceny ${info.loc} są takie same w każdym sklepie?`, `Nie zawsze. Ceny mogą się różnić między sklepami tej samej sieci i między miastami. Aktualną cenę sprawdzisz w sklepie.`],
      [`Czy uwzględniacie ceny z kartą lojalnościową lub kuponami?`, 'Nie. Pokazujemy cenę widoczną na stronie sieci dla każdego klienta, bez kuponów i rabatów tylko dla członków programu lojalnościowego.'],
      [`Czy sklepy ${info.loc} są otwarte w niedzielę?`, `Duże sklepy są otwarte w niedziele handlowe. Najbliższa przypada ${dateText(next)}. Pełną listę znajdziesz na stronie <a href="${home}sklepy/niedziele-handlowe/">niedziele handlowe</a>. Mniejsze sklepy prowadzone przez właściciela mogą działać także w inne niedziele.`]
    ])
    pages.push({ path: x.path, title: `${n}: ceny i promocje`, section: 'sklepy', realne: true, crumbs: crumbsHub,
      description: `${n}: ${[lp(st.mine.length, 'produkt', 'produkty', 'produktów') + ' z ceną', st.promos.length && lp(st.promos.length, 'promocja', 'promocje', 'promocji'), st.cheapest.length && lp(st.cheapest.length, 'produkt', 'produkty', 'produktów') + ' taniej niż w innych sieciach'].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' i $1')}.`,
      head: ld(q.ld) + `<script defer src="${home}lista.js"></script>`,
      html: `${strip(home, x)}
      <h1>${brandIcon(n, home)}${N}: ceny i promocje</h1>
      <p class="lst-row"><button type="button" class="ul-add" data-siec-ulub="${esc(n)}" aria-pressed="false">Moja ulubiona sieć</button></p>
      <p class="lede">${lp(st.mine.length, 'produkt', 'produkty', 'produktów')} z ceną ${info.loc}${st.shared.length ? `, w tym ${lp(st.shared.length, 'produkt', 'produkty', 'produktów')} do porównania z innymi sieciami` : '. Żadnego z nich nie znaleźliśmy jeszcze w innych sieciach'}. Stan na ${fecha}.</p>
      <p class="note">${sourceNote()}</p>
      <nav class="section-links" aria-label="Na tej stronie"><a href="#dzialy">Działy</a><a href="#promocje">Promocje</a><a href="#najtaniej">Najtańsze w tej sieci</a><a href="#pytania">Pytania</a></nav>
      <h2 id="dzialy">Produkty ${info.loc} według działów</h2>
      <div class="kt-subs">${st.perCat.map(({ c, n: m }) => `<a href="${home}produkty/${c.s}/"><span>${esc(c.n)}</span><small>${m.toLocaleString('pl-PL')}</small></a>`).join('')}</div>
      <h2 id="promocje">Promocje ${info.loc}</h2>
      ${promos.length ? `<p>${st.promos.length > LIMITE ? `${LIMITE} największych obniżek z ${st.promos.length.toLocaleString('pl-PL')}` : lp(st.promos.length, 'produkt', 'produkty', 'produktów')}: obecna cena jest niższa niż zwykła cena podana przez sieć. Od największej obniżki.</p>${promoTable}` : `<p>W danych z ${fecha} nie ma produktów, przy których sieć podaje cenę promocyjną obok zwykłej.</p>`}
      <h2 id="najtaniej">Najtańsze ${info.loc}</h2>
      ${cheapest.length ? `<p>${st.cheapest.length > LIMITE ? `${LIMITE} produktów z ${st.cheapest.length.toLocaleString('pl-PL')}, które` : `${lp(st.cheapest.length, 'produkt', 'produkty', 'produktów')}, które`} ${info.loc} ${st.cheapest.length === 1 ? 'kosztuje' : 'kosztują'} mniej niż w każdej innej porównywanej sieci. Od największej różnicy w złotych.</p>${cheapTable}`
        : st.shared.length ? `<p>Spośród ${lp(st.shared.length, 'produktu', 'produktów', 'produktów')}, które znamy też z innych sieci, żaden nie jest ${info.loc} tańszy niż we wszystkich pozostałych.</p>`
        : `<p>Żadnego produktu z tej sieci nie znaleźliśmy jeszcze w innych sieciach, więc nie da się porównać cen.</p>`}
      <h2 id="pytania">Pytania o sieć ${N}</h2>${q.html}
      <p class="pill-links"><a href="${home}sklepy/">Wszystkie sklepy →</a><a href="${home}produkty/">Katalog produktów →</a></p>` })
  }

  // Niedziele handlowe
  {
    const home = '../../', today = new Date().toISOString().slice(0, 10)
    const q = faq([
      ['Kiedy jest najbliższa niedziela handlowa?', `${dateText(next)}.`],
      ['Ile jest niedziel handlowych w roku?', 'Według obecnych przepisów osiem: ostatnia niedziela stycznia, kwietnia, czerwca i sierpnia, niedziela przed Wielkanocą oraz trzy niedziele przed Bożym Narodzeniem.'],
      ['Czy w Wigilię sklepy są otwarte?', 'Nie. Od 2025 roku Wigilia (24 grudnia) jest dniem wolnym od pracy, więc duże sklepy są wtedy zamknięte.'],
      ['Które sklepy są otwarte w niedziele niehandlowe?', 'Między innymi sklepy, w których za ladą stoi sam właściciel, a także sklepy na stacjach paliw, dworcach i lotniskach. Supermarkety i dyskonty są zamknięte.']
    ])
    pages.push({ path: 'sklepy/niedziele-handlowe/', title: 'Niedziele handlowe 2026 i 2027', section: 'sklepy', crumbs: crumbsHub,
      description: `Niedziele handlowe 2026 i 2027: pełna lista terminów. Najbliższa: ${dateText(next)}.`, head: ld(q.ld),
      html: `<div class="prose"><h1>Niedziele handlowe 2026 i 2027</h1>
      <p class="next-sunday">Najbliższa niedziela handlowa: <b>${dateText(next)}</b></p>
      ${Object.entries(TRADING_SUNDAYS).map(([y, ds]) => `<h2>${y}</h2><ul class="sundays">${ds.map(d => `<li class="${d < today ? 'past' : d === next ? 'next' : ''}"><b>${dateText(d)}</b>${d < today ? ' · minęła' : d === next ? ' · najbliższa' : ''}</li>`).join('')}</ul>`).join('')}
      <h2>Zasady w skrócie</h2><ul><li>W Wielką Sobotę i 24 grudnia (Wigilię) duże sklepy działają krócej lub są zamknięte: Wigilia jest od 2025 roku dniem wolnym.</li><li>Terminy na ${Object.keys(TRADING_SUNDAYS).at(-1)} rok wynikają z obecnych przepisów i mogą się zmienić.</li><li>Godziny otwarcia sprawdzaj w swoim sklepie, bo różnią się między lokalizacjami.</li></ul>
      <p>Źródło: <a href="https://zielonalinia.gov.pl/niedziele-handlowe-w-2026-r/">Zielona Linia – niedziele handlowe w 2026 r.</a></p>
      <h2>Pytania o niedziele handlowe</h2>${q.html}
      <h2>Sklepy</h2><p class="pill-links">${chains.map(x => `<a href="${home}${x.path}">${esc(x.n)}</a>`).join('')}</p></div>` })
  }
  return pages
}

// ---------- Ceny (precios reales de katalog/katalog.json → basicos) ----------
// Por cada producto básico y sieć: el producto más barato por unidad (de cualquier marca), marcado si es marca propia,
// y un «top» con los opakowania más baratos entre todas las sieci. Con menos de dos sieci no comparamos nada.
const PZ = { l: 'litr', kg: 'kilogram', szt: 'sztukę' }
const SIECI = KATALOG ? KATALOG.cadenas.map(c => c.n) : []
const REAL = Object.fromEntries((KATALOG?.basicos || []).map(b => [b.slug, b]))
const locOf = lokal
const catOf = b => b.cat ?? products[b.ids[0]][3]

// Precios de un producto, ordenados por precio por unidad; null si no hay datos de al menos dos sieci.
function precios(b) {
  const r = REAL[b.slug]
  if (!r) return null
  const filas = Object.entries(r.cadenas)
    .map(([k, v]) => ({ k: +k, n: SIECI[k], porUnidad: v[0], nombre: v[1], precio: v[2], propia: v[3] === 1 }))
    .sort((a, c) => a.porUnidad - c.porUnidad || a.n.localeCompare(c.n, 'pl'))
  return { r, filas, min: filas[0].porUnidad, max: filas.at(-1).porUnidad, u: JEDN[r.unidad] || r.unidad, pz: PZ[r.unidad] || r.unidad }
}

// Koszyk: no sumamos precios de opakowań o różnej wielkości. Por sieć: en cuántos productos es la más barata
// y cuánto de media es más cara que la más barata (solo productos con precio en esa sieć).
// Solo entran sieci con precio para al menos el 70% de los productos.
function resumenSieci(lista) {
  const minimo = Math.ceil(lista.length * 0.7)
  return SIECI.map((n, k) => {
    const en = lista.map(p => ({ p, f: p.filas.find(x => x.k === k) })).filter(x => x.f)
    return { n, con: en.length, najtansza: en.filter(x => x.f.porUnidad === x.p.min).length,
      sredniaPowyzej: en.length ? en.reduce((s, x) => s + (x.f.porUnidad / x.p.min - 1), 0) / en.length : 0 }
  }).filter(s => s.con >= minimo).sort((a, b) => b.najtansza - a.najtansza || a.sredniaPowyzej - b.sredniaPowyzej)
}

function pricePages() {
  const pages = []
  const fecha = KATALOG ? dateText(KATALOG.fecha) : ''
  const aviso = (fecha ? `Ceny z ${fecha}. ` : '') + 'Ceny są orientacyjne i mogą się różnić w zależności od sklepu i miasta.'
  const datos = BASICS.map(b => ({ b, p: precios(b) }))
  const conDatos = datos.filter(x => x.p)

  // Hub
  {
    const home = '../'
    const resumen = resumenSieci(conDatos.map(x => x.p))
    // ItemList con las páginas de precio de cada producto (GEO: lista citable de lo que cubre la sección).
    const lista = { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Ceny podstawowych produktów w supermarketach',
      numberOfItems: conDatos.length, itemListElement: conDatos.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: `Cena ${x.b.gen}`, url: BASE_URL + 'ceny/' + x.b.slug + '/' })) }
    pages.push({ path: 'ceny/', title: 'Ceny podstawowych produktów w supermarketach', section: 'ceny', realne: true, head: ld(lista),
      description: `Ile kosztują podstawowe zakupy? Porównujemy ${count(conDatos.length, 'produkt', 'produkty', 'produktów')} z ${SIECI.length} ${plural(SIECI.length, 'sieci', 'sieci', 'sieci')}: ceny za kilogram, litr i sztukę.`,
      html: `<h1>Ile kosztują podstawowe zakupy w sieciach sklepów</h1>${tiraLogos(home)}
      ${KATALOG_COUNT ? `<p><a class="kt-cta" href="${home}ceny/marki-wlasne/">Marki własne: porównanie cen →</a> <a class="kt-cta" href="${home}produkty/">Katalog produktów →</a></p>` : ''}
      <p class="lede">Dla ${count(conDatos.length, 'produktu', 'produktów', 'produktów')} z ${BASICS.length} mamy ceny z co najmniej dwóch sieci${fecha ? `, stan na ${fecha}` : ''}. Porównujemy je za kilogram, litr lub sztukę, żeby było widać, gdzie naprawdę wychodzi taniej.</p>
      <nav class="section-links" aria-label="Działy">${CATS.map((c, k) => datos.some(x => catOf(x.b) === k) ? `<a href="#${CAT_SLUGS[k]}">${c}</a>` : '').join('')}<a href="#koszyk">Koszyk podstawowy</a></nav>
      ${CATS.map((c, k) => {
        const list = datos.filter(x => catOf(x.b) === k)
        return list.length ? `<h2 id="${CAT_SLUGS[k]}" class="with-ico">${icono(home, CAT_ICONS[k])}${c}</h2><div class="price-list">${list.map(({ b, p }) => p
          ? `<a href="${home}ceny/${b.slug}/"><span class="pl-name">${b.name}<small>${count(p.filas.length, 'sieć', 'sieci', 'sieci')} · do ${zl(p.max)}/${p.u}</small></span><span class="pl-best">${brandIcon(p.filas[0].n, home)}${esc(p.filas[0].n)}</span><span class="pl-price">od <b>${zl(p.min)}/${p.u}</b></span></a>`
          : `<a href="${home}ceny/${b.slug}/"><span class="pl-name">${b.name}<small>Na razie mamy za mało cen</small></span><span class="pl-best">–</span><span class="pl-price">–</span></a>`).join('')}</div>` : ''
      }).join('')}
      <h2 id="koszyk">Koszyk podstawowy</h2>
      <p>Nie sumujemy ceny całego koszyka, bo opakowania różnią się wielkością. Pokazujemy, w ilu produktach każda sieć jest najtańsza i o ile średnio droższa jest od najtańszej. Uwzględniamy sieci z ceną dla co najmniej 70% produktów.</p>
      <div class="kt-wrap"><table class="kt kt-mw"><thead><tr><th scope="col">Sieć</th><th scope="col">Najtańsza w produktach</th><th scope="col">Średnio droższa o</th><th scope="col">Produkty z ceną</th></tr></thead><tbody>
      ${resumen.map((s, i) => `<tr><th scope="row"><a href="${home}${storePath(s.n, C)}">${brandIcon(s.n, home)}${esc(s.n)}</a></th><td${i === 0 ? ' class="kt-best"' : ''}>${s.najtansza}</td><td>${Math.round(s.sredniaPowyzej * 100)}%</td><td>${s.con} z ${conDatos.length}</td></tr>`).join('')}</tbody></table></div>
      <p class="note">${aviso} <a href="${home}jak-to-dziala/">Jak porównujemy ceny →</a></p>` })
  }

  // Una página por producto básico
  for (const { b, p } of datos) {
    const home = '../../', k = catOf(b)
    const related = BASICS.filter(x => x !== b && catOf(x) === k)
    const relatedHtml = related.length ? `<h2>Ceny innych produktów: ${CATS[k].toLowerCase()}</h2><p class="pill-links">${related.map(x => `<a href="${home}ceny/${x.slug}/">${x.name}</a>`).join('')}</p>` : ''
    const pytania = p ? faq([
      [`Gdzie jest najniższa cena ${b.gen}?`, `Najtaniej ${locOf(p.filas[0].n)}: ${esc(p.filas[0].nombre)} kosztuje ${zl(p.filas[0].precio)}, czyli ${zl(p.min)} za ${p.pz}.`],
      [`Jaka jest różnica w cenie między sieciami?`, `Za ${p.pz} najtaniej jest za ${zl(p.min)}, a najdrożej za ${zl(p.max)}. Różnica to ${Math.round((p.max / p.min - 1) * 100)}%.`],
      [`Czy to ceny z jednego sklepu?`, 'Nie. Każda sieć ma w zestawieniu własną najtańszą ofertę tego produktu. Ceny pochodzą z różnych źródeł, a każda sieć ma swoje, podane na jej stronie.']
    ]) : faq([[`Dlaczego nie porównujemy tego produktu?`, 'Porównujemy produkt, gdy znajdziemy jego cenę w co najmniej dwóch sieciach. Ten produkt na razie tego warunku nie spełnia. Stronę uzupełnimy, gdy będzie więcej cen.']])

    if (!p) {
      pages.push({ path: 'ceny/' + b.slug + '/', title: `Cena ${b.gen}`, section: 'ceny', realne: true, crumbs: [['Ceny', 'ceny/']],
        description: `Cena ${b.gen}: na razie za mało cen, żeby porównać sieci. Porady, na co zwrócić uwagę przy zakupie.`,
        head: ld(pytania.ld),
        html: `<div class="sheet-head">${imgIlustracion(home, { tipo: b.slug })}<div><h1>Cena ${b.gen} w supermarketach</h1>
        <p class="lede">Na razie mamy za mało cen, żeby porównać ten produkt.</p></div></div>
        <p class="note">Ceny są orientacyjne i mogą się różnić w zależności od sklepu i miasta.</p>
        <h2 id="porady">Na co zwrócić uwagę</h2><p>${b.tip}</p>
        <h2 id="pytania">Pytania</h2>${pytania.html}
        ${relatedHtml}` })
      continue
    }

    const first = p.filas[0]
    pages.push({ path: 'ceny/' + b.slug + '/', title: `Cena ${b.gen}`, section: 'ceny', realne: true, crumbs: [['Ceny', 'ceny/']],
      description: `Cena ${b.gen}: od ${zl(p.min)}/${p.u} ${locOf(first.n)}. Porównanie ${count(p.filas.length, 'sieć', 'sieci', 'sieci')} i najtańsze opakowania.`,
      head: ld(pytania.ld),
      html: `<div class="sheet-head">${imgIlustracion(home, { tipo: b.slug })}<div><h1>Cena ${b.gen} w supermarketach</h1>
      <p class="lede">Najtaniej ${locOf(first.n)}: <b>${zl(p.min)}/${p.u}</b>. Porównujemy ${count(p.filas.length, 'sieć', 'sieci', 'sieci')} z ceną tego produktu.</p></div></div>
      <div class="cn-staty" role="group" aria-label="Ceny za ${p.pz} w skrócie">
       <div class="cn-st cn-st-min"><span>Najtaniej</span><b>${zl(p.min)}/${p.u}</b><small>${esc(first.n)}</small></div>
       <div class="cn-st"><span>Średnio</span><b>${zl(Math.round(p.filas.reduce((s, f) => s + f.porUnidad, 0) / p.filas.length))}/${p.u}</b><small>${count(p.filas.length, 'sieć', 'sieci', 'sieci')}</small></div>
       <div class="cn-st"><span>Najdrożej</span><b>${zl(p.max)}/${p.u}</b><small>${esc(p.filas.at(-1).n)}</small></div>
       <div class="cn-st cn-st-roz"><span>Różnica</span><b>${Math.round((p.max / p.min - 1) * 100)}%</b><small>między najtańszą a najdroższą</small></div>
      </div>
      <p class="note">${aviso}</p>
      <nav class="section-links" aria-label="Na tej stronie"><a href="#sieci">Porównanie sieci</a><a href="#najtansze">Najtańsze opakowania</a><a href="#porady">Porady</a><a href="#slowniczek">Słowniczek</a><a href="#pytania">Pytania</a></nav>
      <h2 id="sieci">Porównanie sieci</h2>
      <div class="kt-wrap"><table class="kt kt-mw kt-stack"><thead><tr><th scope="col">Sieć</th><th scope="col" class="kt-l">Produkt</th><th scope="col">Cena</th><th scope="col">Za ${ZA[p.u] || p.u}</th><th scope="col">Różnica</th></tr></thead><tbody>
      ${p.filas.map((f, i) => `<tr><th scope="row"><a href="${home}${storePath(f.n, C)}">${brandIcon(f.n, home)}${esc(f.n)}</a></th><td class="kt-l kt-prod" data-label="Produkt">${esc(f.nombre)}${f.propia ? '<small>marka własna</small>' : ''}${p.filas.filter(x => x.nombre.toLowerCase() === f.nombre.toLowerCase()).length === 1 ? odznaka('odpowiednik') : ''}</td><td data-label="Cena">${zl(f.precio)}</td><td${i === 0 ? ' class="kt-best"' : ''} data-label="Za ${ZA[p.u] || p.u}">${zl(f.porUnidad)}/${p.u}</td><td class="kt-roz" data-label="Różnica">${i === 0 ? 'najtaniej' : '+' + zl(f.porUnidad - p.min) + ' (' + Math.round((f.porUnidad / p.min - 1) * 100) + '%)'}</td></tr>`).join('')}</tbody></table></div>
      <h2 id="najtansze">Najtańsze opakowania</h2>
      <div class="kt-wrap"><table class="kt kt-mw kt-stack"><thead><tr><th scope="col">Sieć</th><th scope="col" class="kt-l">Produkt</th><th scope="col">Cena</th><th scope="col">Za ${ZA[p.u] || p.u}</th></tr></thead><tbody>
      ${p.r.top.map(([j, nombre, precio, porUnidad]) => `<tr><th scope="row"><a href="${home}${storePath(SIECI[j], C)}">${brandIcon(SIECI[j], home)}${esc(SIECI[j])}</a></th><td class="kt-l kt-prod" data-label="Produkt">${esc(nombre)}</td><td data-label="Cena">${zl(precio)}</td><td data-label="Za ${ZA[p.u] || p.u}">${zl(porUnidad)}/${p.u}</td></tr>`).join('')}</tbody></table></div>
      <h2 id="porady">Na co zwrócić uwagę</h2><p>${b.tip}</p>
      <ul><li>Porównuj cenę za ${p.pz}, nie za opakowanie.</li><li>Sprawdź <a href="${home}sklepy/">sklepy i ich promocje</a>, zanim zrobisz większe zakupy.</li></ul>
      <h2 id="slowniczek">Słowniczek</h2>
      <dl class="cn-slownik">
       <dt>Cena za ${p.pz}</dt><dd>Cena opakowania przeliczona na ${p.pz}. Pozwala uczciwie porównać opakowania różnej wielkości.</dd>
       <dt>Cena średnia</dt><dd>Średnia z najtańszych ofert tego produktu w każdej porównywanej sieci.</dd>
       <dt>Marka własna</dt><dd>Produkt sprzedawany pod marką sieci (np. Carrefour Classic albo Auchan). Zwykle tańszy od markowego odpowiednika.</dd>
       <dt>Promocja</dt><dd>Cena obniżona, którą sieć podaje obok ceny zwykłej. W porównaniu liczymy cenę, którą faktycznie płacisz.</dd>
      </dl>
      <h2 id="pytania">Pytania</h2>${pytania.html}
      ${relatedHtml}` })
  }
  return pages
}

export function sectionPages() {
  return [...storePages(), ...pricePages(), ...katalogPages()]
}
// sklepy/ + una página por sieć + niedziele handlowe, ceny/ + productos básicos, y el catálogo.
export const SECTION_COUNT = 1 + (KATALOG ? KATALOG.cadenas.length : 0) + 1 + 1 + BASICS.length + KATALOG_COUNT
