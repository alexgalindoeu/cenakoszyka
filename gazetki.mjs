// Sección «Gazetki» (folletos semanales): solo enlaces a la gazetka oficial de cada cadena, sin copiar folletos.
// Las URL se comprobaron a mano (200 OK) el 2026-12-13; las cadenas sin URL verificada no tienen página.
import catalog from './data.js'
import { CHAINS, PROMO_PROPIA, WKROTCE } from './sections-data.mjs'
import { KATALOG, RUTA } from './katalog.mjs'
const { storePath, brandIcon } = catalog
export const GAZETKI = {
  Biedronka: 'https://www.biedronka.pl/pl/gazetki', Lidl: 'https://www.lidl.pl/c/nasze-gazetki/s10008614',
  Aldi: 'https://www.aldi.pl/gazetki.html', 'Żabka': 'https://www.zabka.pl/gazetka-promocyjna/',
  Stokrotka: 'https://stokrotka.pl/oferta/gazetki-promocyjne/', Lewiatan: 'https://lewiatan.pl/aktualna-gazetka',
  'Intermarché': 'https://intermarche.pl/gazetka', Dino: 'https://marketdino.pl/gazetki/lista/standard',
  // Comprobadas el 2026-12-14: índice de gazetki de SPAR y de POLOmarket (200 OK).
  Spar: 'https://spar.pl/promocje/', Polomarket: 'https://polomarket.pl/gazetka',
  // Sacadas del menú de su web el 2026-12-14 (Frisco no tiene gazetka).
  Carrefour: 'https://www.carrefour.pl/gazetka-handlowa', Auchan: 'https://www.auchan.pl/pl/gazetki'
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const zl = v => (v / 100).toFixed(2).replace('.', ',') + ' zł'
const ld = d => `<script type="application/ld+json">${JSON.stringify(d).replaceAll('<', '\\u003c')}</script>`
const faq = items => ({
  html: `<section class="faq">${items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`,
  ld: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) }
})
const chains = () => KATALOG ? KATALOG.cadenas.map((c, k) => ({ k, n: c.n, loc: CHAINS[c.n]?.loc || 'w ' + c.n, url: GAZETKI[c.n], slug: storePath(c.n, 1).split('/')[1] })).filter(x => x.url) : []
// Solo promociones de la propia cadena (PROMO_PROPIA); las de plataformas de reparto no cuentan.
const promosOf = (k, lim) => !PROMO_PROPIA.has(KATALOG.cadenas[k].n) ? [] : KATALOG.productos.filter(p => p[5][k] && p[5][k][2] > p[5][k][0])
  .map(p => ({ p, k, off: 1 - p[5][k][0] / p[5][k][2] })).sort((a, b) => b.off - a.off || a.p[0].localeCompare(b.p[0], 'pl')).slice(0, lim)
const row = (home, { p, k, off }, conSieć) => { const v = p[5][k]
  return `<tr><th scope="row"><a href="${home}${RUTA.get(p)}">${esc(p[0])}</a>${p[1] ? `<small>${esc(p[1])}</small>` : ''}</th>${conSieć ? `<td>${brandIcon(KATALOG.cadenas[k].n, home)}${esc(KATALOG.cadenas[k].n)}</td>` : ''}<td>${zl(v[0])}</td><td><s>${zl(v[2])}</s></td><td class="kt-best">−${Math.round(off * 100)}%</td></tr>` }
// Iconos de los botones de cada cadena (trazo; heredan el color del texto).
const IKONA_GAZETKA = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h12v14H6a2 2 0 0 1-2-2z"/><path d="M16 9h4v8a2 2 0 0 1-2 2h-2"/><path d="M7 9h6M7 12h6M7 15h4"/></svg>'
const IKONA_PROMO = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/></svg>'
const table = (home, rows, conSieć) => `<div class="kt-wrap"><table class="kt kt-gaz${conSieć ? ' kt-gaz-s' : ''}"><thead><tr><th scope="col">Produkt</th>${conSieć ? '<th scope="col">Sieć</th>' : ''}<th scope="col">Cena</th><th scope="col">Cena zwykła</th><th scope="col">Taniej o</th></tr></thead><tbody>${rows.map(r => row(home, r, conSieć)).join('')}</tbody></table></div>`

export function gazetkiPages() {
  const cs = chains(); if (!cs.length) return []
  const pages = [], crumbs = [['Gazetki', 'gazetki/']]
  {
    const home = '../'
    const top = cs.flatMap(x => promosOf(x.k, 5)).sort((a, b) => b.off - a.off).slice(0, 15)
    const q = faq([['Gdzie znaleźć aktualne gazetki sklepów?', 'Na tej stronie zebraliśmy linki do oficjalnych stron z gazetkami sieci. Po kliknięciu przechodzisz na stronę sklepu.'],
      ['Jak często zmieniają się gazetki?', 'Większość sieci publikuje nowe gazetki co tydzień, ale dokładne terminy podaje każda sieć na swojej stronie.'],
      ['Czy kopiujecie gazetki?', 'Nie. Tylko linkujemy do oficjalnych stron sieci. Obok pokazujemy promocje z naszego katalogu, czyli ceny niższe niż zwykłe.']])
    pages.push({ path: 'gazetki/', title: 'Gazetki promocyjne sklepów', section: 'gazetki', realne: true,
      description: `Aktualne gazetki: ${cs.slice(0, 4).map(x => x.n).join(', ')} i inne. Linki do oficjalnych gazetek i promocje tygodnia.`.slice(0, 159), head: ld(q.ld),
      html: `<h1>Gazetki promocyjne sklepów</h1><p class="lede">Linki do oficjalnych gazetek sieci oraz największe promocje tygodnia z naszego katalogu. Ceny są orientacyjne.</p>
      <div class="chain-cards">${cs.map(x => `<article class="chain-card"><h3><a href="${home}gazetki/${x.slug}/">${brandIcon(x.n, home)}Gazetka ${esc(x.n)}</a></h3><p class="chain-links gz-btns"><a class="gz-btn gz-btn-main" href="${home}gazetki/${x.slug}/">${IKONA_PROMO}<span>Promocje ${x.loc}</span></a><a class="gz-btn gz-btn-of" href="${esc(x.url)}" rel="noopener" target="_blank">${IKONA_GAZETKA}<span>Oficjalna gazetka</span></a></p></article>`).join('')}</div>
      <h2>Wkrótce w porównywarce</h2><div class="chain-cards">${WKROTCE.filter(n => GAZETKI[n]).map(n => `<article class="chain-card chain-wkrotce"><h3>${brandIcon(n, home)}Gazetka ${esc(n)} <span class="wk-pill">Wkrótce</span></h3><p class="chain-links gz-btns gz-solo"><a class="gz-btn gz-btn-of" href="${esc(GAZETKI[n])}" rel="noopener" target="_blank">${IKONA_GAZETKA}<span>Oficjalna gazetka</span></a></p></article>`).join('')}</div>
      <h2>Największe promocje tygodnia</h2>${table(home, top, true)}
      <h2>Pytania o gazetki</h2>${q.html}` })
  }
  for (const x of cs) {
    const home = '../../', N = esc(x.n), pr = promosOf(x.k, 30)
    const q = faq([[`Kiedy nowa gazetka ${N}?`, `Nowe gazetki są publikowane zwykle co tydzień. Dokładną datę i godziny ważności podaje ${N} na <a href="${esc(x.url)}" rel="noopener" target="_blank">oficjalnej stronie z gazetkami</a>.`],
      [`Gdzie znaleźć gazetkę ${N}?`, `Oficjalna gazetka jest na stronie sieci: <a href="${esc(x.url)}" rel="noopener" target="_blank">${esc(x.url)}</a>. My tylko linkujemy, nie kopiujemy gazetek.`],
      [`Czy ceny z gazetki są takie same jak w sklepie?`, `Nie zawsze. Pokazujemy ceny z naszego katalogu, w których cena obecna jest niższa niż zwykła. Ceny są orientacyjne, więc sprawdź je w sklepie.`]])
    pages.push({ path: `gazetki/${x.slug}/`, title: `Gazetka ${x.n}`, section: 'gazetki', realne: true, crumbs,
      description: `Gazetka ${x.n}: link do oficjalnej gazetki i promocje ${x.loc} z naszego katalogu. Kiedy nowa gazetka?`.slice(0, 159), head: ld(q.ld),
      html: `<h1>${brandIcon(x.n, home)}Gazetka ${N}</h1><p class="lede">Oficjalna gazetka i promocje ${x.loc} z naszego katalogu.</p>
      <p><a class="kt-cta" href="${esc(x.url)}" rel="noopener" target="_blank">Otwórz gazetkę ${N} na stronie sieci →</a></p>
      <h2>Promocje ${x.loc} w tym tygodniu</h2>${pr.length ? table(home, pr, false) : (PROMO_PROPIA.has(x.n) ? '<p>W naszych danych nie ma teraz produktów z ceną niższą niż zwykła.</p>' : `<p>Aktualne promocje ${x.loc} znajdziesz w <a href="${esc(x.url)}" rel="noopener" target="_blank">oficjalnej gazetce</a>. Zwykłe ceny tej sieci porównasz w naszym katalogu.</p>`)}
      <p class="pill-links"><a href="${home}${storePath(x.n, 1)}">Ceny ${x.loc} →</a><a href="${home}gazetki/">Wszystkie gazetki →</a></p>
      <h2>Pytania o gazetkę ${N}</h2>${q.html}` })
  }
  return pages
}
export const GAZETKI_COUNT = chains().length + (chains().length ? 1 : 0)
