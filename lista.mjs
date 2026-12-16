// Página lista/: la lista de la compra real. El contenido lo pinta lista.js en el navegador
// (lista en localStorage + precios del índice szukaj/indeks.txt). La registra pages.mjs.
import { KATALOG as D } from './katalog.mjs'
import { indiceBuscador } from './buscador.mjs'

export function paginaLista() {
  if (!D) return null
  const { version } = indiceBuscador()
  const home = '../'
  const html = `<h1 id="lst-h" tabindex="-1">Lista zakupów</h1>
  <p class="lede">Dodawaj produkty ze strony produktu lub z wyszukiwarki. Pokażemy, w której sieci cała lista wyjdzie najtaniej.</p>
  <div class="lst" id="lst" data-indeks="${home}szukaj/indeks.txt?v=${version}" data-home="${home}">
   <p class="lst-status lst-sr" id="lst-status" role="status" aria-live="polite"></p>
   <div id="lst-items"><p class="lst-info">Wczytuję listę…</p></div>
   <div id="lst-sklepy"></div>
  </div>
  <div id="lst-ulub" data-home="${home}"></div>
  <noscript><p class="note">Lista zakupów wymaga JavaScriptu. Produkty znajdziesz też w <a href="${home}produkty/">katalogu</a>.</p></noscript>`
  return {
    path: 'lista/', title: 'Lista zakupów', section: 'lista', realne: true,
    description: 'Twoja lista zakupów: sprawdź, w której sieci cała lista wyjdzie najtaniej.',
    head: '<script defer src="../szukaj.js"></script><script defer src="../lista.js"></script>',
    html
  }
}
