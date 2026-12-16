// Parte común de la web polaca: preguntas frecuentes, pie de página y páginas informativas y legales.
// Textos propios en polaco. Los datos del titular se rellenan solo en WLASCICIEL (más abajo).
import { KATALOG } from './katalog.mjs'
import { paginasAfiliados } from './afiliados.mjs'

// ───────── Datos del titular (ÚNICO sitio donde se escriben) ─────────
// El titular es una persona física residente en España, no una empresa. Mientras un campo esté vacío,
// las páginas usan una redacción genérica («właściciel serwisu») y no muestran huecos ni marcadores.
//   nazwa  → nombre o nombre comercial con el que se identifica (opcional)
//   email  → correo de contacto público (imprescindible antes de lanzar la web)
//   kraj   → país de residencia (para la ley aplicable y la autoridad de protección de datos)
//   adres  → domicilio postal (opcional; la LSSI-CE lo pide si hay actividad económica, p. ej. anuncios)
//   nif    → NIF/identificación fiscal (opcional; misma salvedad)
export const WLASCICIEL = { nazwa: 'Alex Galindo', email: 'kontakt@cenakoszyka.pl', kraj: 'Hiszpania', adres: 'Alameda San Mamés 1, 1.1, 48010 Bilbao', nif: '' }

export const LEGAL_PAGES = {
  method: 'jak-to-dziala/',
  faq: 'pytania/',
  about: 'o-serwisie/',
  privacy: 'prywatnosc/',
  terms: 'regulamin/',
  cookies: 'cookies/'
}

const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

// ───────── Ayudantes de identificación y contacto ─────────
const W = WLASCICIEL
const KRAJ_W = { Hiszpania: 'Hiszpanii' }
const krajW = KRAJ_W[W.kraj] || W.kraj
const mail = () => W.email ? `<a href="mailto:${esc(W.email)}">${esc(W.email)}</a>` : ''
// Dónde escribir: el correo si está relleno; si no, una frase genérica que remite a la página de contacto.
const kontakt = (home = '../') => mail() || `adres e-mail właściciela serwisu (<a href="${home}${LEGAL_PAGES.about}">O serwisie i kontakt</a>)`
const wlasciciel = () => W.nazwa ? esc(W.nazwa) : 'właściciel serwisu Cena Koszyka'
const dodatkowe = () => [W.adres && 'adres: ' + esc(W.adres), W.nif && 'NIF: ' + esc(W.nif)].filter(Boolean).join(', ')
const tozsamosc = () => `${wlasciciel()}, osoba fizyczna z miejscem zamieszkania w ${esc(krajW)}${dodatkowe() ? ' (' + dodatkowe() + ')' : ''}`

// Nombres de las cadenas, en la lista «A, B i C», tomados del catálogo (no se fija ningún número en el texto).
const sieci = () => (KATALOG?.cadenas || []).map(c => c.n)
const lista = xs => xs.join(', ').replace(/, ([^,]*)$/, ' i $1')
const plural = (n, a, b, c) => n === 1 ? a : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) ? b : c
const naSieciach = () => `${sieci().length} ${plural(sieci().length, 'sieci', 'sieciach', 'sieciach')}`

// ───────── Preguntas frecuentes ─────────
// «{home}» se sustituye por la ruta relativa a la portada al pintar la pregunta.
export function faqItems() {
  const s = sieci()
  return [
    ['Jak działa porównywarka cen?',
     'Wpisz nazwę produktu, na przykład „mleko” albo „jaja”. Pokażemy ceny w kilku sieciach, cenę za kilogram, litr lub sztukę i sieć, w której zapłacisz najmniej. Produkty możesz dodać do listy zakupów i sprawdzić, w której sieci cała lista wyjdzie najtaniej.'],
    ['Które sklepy porównujecie?',
     `Porównujemy ceny w ${naSieciach()}: ${lista(s)}. Kolejne sieci dodamy, gdy będziemy mieć dla nich wiarygodne, publicznie dostępne ceny.`],
    ['Skąd pochodzą ceny?',
     'Raz w tygodniu odczytujemy publicznie dostępne ceny ze sklepów internetowych i serwisów dostaw. Na stronach podajemy datę, z którą pochodzą dane.'],
    ['Jak często aktualizujecie ceny?',
     'Raz w tygodniu. Cena w sklepie mogła się zmienić od ostatniego odczytu, dlatego traktuj nasze ceny jako orientacyjne i sprawdzaj cenę na półce lub w sklepie internetowym.'],
    ['Czy porównywarka jest darmowa?',
     'Tak. Nie trzeba zakładać konta ani niczego płacić. Lista zakupów i wybrane województwo zapisują się tylko w Twojej przeglądarce.'],
    ['Dlaczego cena w moim sklepie jest inna?',
     'Ceny potrafią się różnić między sklepami tej samej sieci i między miastami oraz zmieniać z dnia na dzień. Ceny w serwisach dostaw bywają wyższe niż w sklepie stacjonarnym. Do tego dochodzą promocje dostępne tylko z aplikacją lub kartą lojalnościową, których nie uwzględniamy.'],
    ['Czy sieci płacą za miejsce w wynikach?',
     'Nie. Nikt nie płaci za pozycję ani wyróżnienie w wynikach porównania. Sekcja „Polecane” to oznaczone jako sponsorowane linki afiliacyjne do Amazon i jest osobna od porównania cen. Kolejność zależy od ceny produktu i ceny za kilogram, litr lub sztukę, a na liście zakupów także od tego, czy sieć ma wszystkie produkty i czy ma sklepy w wybranym przez Ciebie województwie. Szczegóły opisujemy na stronie <a href="{home}jak-to-dziala/#kolejnosc">Jak to działa</a>.'],
    ['Co to jest cena jednostkowa?',
     'To cena za kilogram, litr albo sztukę. Dzięki niej porównasz opakowania różnej wielkości: duże opakowanie nie zawsze wychodzi taniej.'],
    ['Czy uwzględniacie promocje i ceny z kartą lojalnościową?',
     'Pokazujemy cenę widoczną dla każdego klienta. Jeśli sieć podaje cenę zwykłą i obniżoną, oznaczamy promocję. Cen dostępnych tylko z aplikacją, kuponem lub kartą lojalnościową nie uwzględniamy. Historię cen zbieramy od grudnia 2026 roku. Najniższą cenę z ostatnich 30 dni pokażemy, gdy zbierzemy dane z pełnych 30 dni.'],
    ['Do czego służy wybór strefy?',
     'Strefa to Twoje województwo. Pokazuje, które sieci mają w nim sklepy (według danych OpenStreetMap), i oznacza pozostałe. Wybór zapisuje się tylko w Twojej przeglądarce. Sklep internetowy pokazujemy zawsze.'],
    ['Skąd są zdjęcia produktów?',
     'Zdjęcia wyświetlamy z serwerów sklepów. Należą do ich właścicieli i mają charakter poglądowy: opakowanie w sklepie może wyglądać inaczej.'],
    ['Czy w serwisie są reklamy lub śledzenie?',
     'Banerów reklamowych nie wyświetlamy. Sekcja „Polecane” zawiera linki afiliacyjne do Amazon i jest oznaczona jako treść sponsorowana. Statystyki odwiedzin (Microsoft Clarity i Google Analytics 4) włączają się tylko po Twojej zgodzie w banerze; bez zgody nie są ładowane. Decyzję zmienisz w każdej chwili w „Ustawieniach cookies” w stopce strony. Szczegóły znajdziesz w <a href="{home}prywatnosc/">polityce prywatności</a> i w <a href="{home}cookies/">plikach cookies</a>.'],
    ['Jak zgłosić błędną cenę?',
     `Napisz do nas i podaj produkt, sieć i datę. Każde zgłoszenie sprawdzamy, a błędną cenę poprawiamy lub usuwamy. Kontakt: ${kontakt('{home}')}.`]
  ]
}
export const FAQ = faqItems()

const odpowiedz = (a, home) => a.replaceAll('{home}', home)

export function faqBlock(limit = FAQ.length, home = '') {
  return `<section class="faq" aria-labelledby="faq-title"><h2 id="faq-title">Pytania o porównywarkę</h2>
  ${FAQ.slice(0, limit).map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${odpowiedz(a, home)}</p></details>`).join('')}
  ${limit < FAQ.length ? `<p class="faq-more"><a href="${home}${LEGAL_PAGES.faq}">Wszystkie pytania →</a></p>` : ''}</section>`
}

// Pie común. «home» es la ruta relativa a la portada (''/'../'/'../../').
export function siteFooter(home, { categories = [], categoryPaths = [] } = {}) {
  const col = (title, links) => `<div><h2>${title}</h2><ul>${links.map(([href, text]) => `<li><a href="${home}${href}">${text}</a></li>`).join('')}</ul></div>`
  return `<footer class="site"><div class="wrap">
  <div class="site-brand"><a href="${home}"><img src="${home}logo.svg" width="40" height="40" alt="">Cena Koszyka</a>
  <p>Porównujemy ceny codziennych zakupów w polskich supermarketach, także za kilogram, litr i sztukę.</p></div>
  ${col('Przeglądaj', [['produkty/', 'Katalog produktów'], ['sklepy/', 'Sklepy'], ['gazetki/', 'Gazetki'], ...(paginasAfiliados().length ? [['polecane/', 'Polecane do kuchni']] : []), ['poradniki/', 'Poradniki i aktualności'], ...categories.map((c, k) => [categoryPaths[k], c])])}
  ${col('Cena Koszyka', [[LEGAL_PAGES.method, 'Jak to działa'], [LEGAL_PAGES.faq, 'Pytania i odpowiedzi'], [LEGAL_PAGES.about, 'O serwisie i kontakt']])}
  ${col('Informacje prawne', [[LEGAL_PAGES.privacy, 'Polityka prywatności'], [LEGAL_PAGES.terms, 'Regulamin'], [LEGAL_PAGES.cookies, 'Pliki cookies i pamięć przeglądarki']])}
  </div><div class="wrap site-bottom">
  <p>© 2026 Cena Koszyka · Ceny są orientacyjne i mogą się różnić w zależności od sklepu i miasta.${W.email ? ' · Kontakt: ' + mail() : ''}</p>
  <p>Nazwy i logotypy sieci handlowych oraz zdjęcia produktów należą do ich właścicieli i służą wyłącznie do oznaczenia sklepów i poglądowego pokazania produktów. Cena Koszyka nie jest powiązana z żadną z tych sieci.</p>
  </div></footer>`
}

const section = (title, body, id = '') => `<h2${id ? ` id="${id}"` : ''}>${title}</h2>${body}`
const p = (...xs) => xs.map(x => `<p>${x}</p>`).join('')
const ul = xs => '<ul>' + xs.map(x => `<li>${x}</li>`).join('') + '</ul>'

// Páginas informativas y legales: [ruta, título, descripción, html, json-ld opcional]
export function legalPages() {
  const updated = '<p class="note">Ostatnia aktualizacja: 14 grudnia 2026 r.</p>'
  const faq = faqItems()
  return [
    [LEGAL_PAGES.method, 'Jak to działa: skąd biorą się ceny', 'Skąd bierzemy ceny, jak liczymy cenę za kilogram lub litr, jak ustalamy kolejność wyników i czego nasze dane nie obejmują.',
      '<h1>Jak działa Cena Koszyka</h1>' + updated +
      section('Skąd biorą się ceny', p(`Raz w tygodniu odczytujemy publicznie dostępne ceny ze sklepów internetowych i serwisów dostaw. Obecnie porównujemy ${sieci().length} ${plural(sieci().length, 'sieć', 'sieci', 'sieci')}: ${lista(sieci())}. Przy cenach podajemy datę ostatniego odczytu.`,
        'Jeśli strona blokuje odczyt, przerywamy i nie próbujemy tego obejść. Ceny w serwisach dostaw mogą być wyższe niż w sklepie stacjonarnym tej samej sieci.')) +
      section('Cena za kilogram, litr i sztukę', p('Cenę opakowania dzielimy przez jego zawartość podaną na etykiecie. Przykład: 1,5 l wody za 1,99 zł to 1,33 zł za litr. Przy produktach na sztuki, takich jak jaja, liczymy cenę jednej sztuki.')) +
      section('Jak łączymy ten sam produkt w różnych sieciach', p('Najpierw po kodzie kreskowym (EAN). Gdy go brakuje, po nazwie i gramaturze. Dzięki temu porównujemy dokładnie ten sam produkt, a nie podobny.',
        'Na stronach z cenami podstawowych produktów porównujemy opakowania tego samego rodzaju, na przykład mleko 1,5% z mlekiem 1,5%, a nie z pełnotłustym. Wątpliwe przypadki zostawiamy bez porównania.')) +
      section('Kolejność wyników', p('Nikt nie płaci za miejsce w wynikach ani za wyróżnienie sieci czy marki. Sekcja „Polecane” zawiera linki afiliacyjne do Amazon i jest oznaczona jako treść sponsorowana; nie wpływa na porównanie cen w sieciach. O kolejności decydują wyłącznie te parametry:') +
        ul(['<b>cena:</b> w tabelach sieci są ułożone od najtańszej, a gdy opakowania mają różną wielkość, według ceny za kilogram, litr lub sztukę;',
          '<b>dostępność w sieci:</b> sieć pojawia się w porównaniu tylko wtedy, gdy znamy cenę produktu;',
          '<b>wybrana strefa:</b> na liście zakupów sieci mające sklepy w Twoim województwie są przed sieciami, które ich tam nie mają, a potem liczy się to, czy sieć ma wszystkie produkty z listy, i łączna cena;',
          '<b>trafność zapytania:</b> w wyszukiwarce najpierw pokazujemy produkty najlepiej pasujące do wpisanej frazy, a potem te dostępne w większej liczbie sieci.']) +
        p('Na stronie głównej w sekcji z promocjami pokazujemy produkty z największą obniżką ceny względem ceny zwykłej, którą podaje sieć.'), 'kolejnosc') +
      section('Promocje', p('Za promocję uznajemy produkt, przy którym sieć podaje cenę obniżoną obok ceny zwykłej. Informacja pochodzi od sieci i nie sprawdzamy jej niezależnie. Historię cen zbieramy od grudnia 2026 roku. Najniższą cenę z ostatnich 30 dni pokażemy, gdy zbierzemy dane z pełnych 30 dni.')) +
      section('Strefa', p('Strefa to województwo, które wybierasz sam lub wskazujesz kodem pocztowym. Kod jest zamieniany na województwo w Twojej przeglądarce i nie jest nigdzie zapisywany. Dane o liczbie sklepów w województwach pochodzą z OpenStreetMap i mogą być niepełne.')) +
      section('Ograniczenia', ul(['Ceny mogą się różnić między sklepami tej samej sieci i między miastami.',
        'Nie uwzględniamy cen dostępnych tylko z aplikacją, kuponem lub kartą lojalnościową.',
        'Dostępność produktów może się zmieniać, a cena mogła się zmienić od ostatniego odczytu.',
        'Zawsze sprawdzaj cenę na półce, przy kasie lub w sklepie internetowym.'])) +
      section('Licencje i prawa osób trzecich', ul(['Lokalizacje sklepów w strefach: © współtwórcy <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, licencja ODbL.',
        'Zdjęcia produktów wyświetlamy z serwerów sklepów. Należą do ich właścicieli i mają charakter poglądowy.',
        'Nazwy i logotypy sieci handlowych należą do ich właścicieli. Cena Koszyka nie jest z nimi powiązana.',
        'Kroje pisma Archivo, Public Sans i IBM Plex Mono: SIL Open Font License.']))],

    [LEGAL_PAGES.faq, 'Pytania i odpowiedzi', 'Odpowiedzi na najczęstsze pytania o porównywarkę cen Cena Koszyka.',
      '<h1>Pytania i odpowiedzi</h1>' + faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${odpowiedz(a, '../')}</p></details>`).join(''),
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: odpowiedz(a, '../').replace(/<[^>]+>/g, '') } })) }],

    [LEGAL_PAGES.about, 'O serwisie i kontakt', 'Kim jesteśmy, jak działa Cena Koszyka i jak się z nami skontaktować, także w sprawie błędnej ceny.',
      '<h1>O serwisie i kontakt</h1>' + updated +
      section('Czym jest Cena Koszyka', p('Cena Koszyka to darmowa porównywarka cen codziennych zakupów w polskich supermarketach. Wpisujesz produkt i widzisz, gdzie jest najtaniej, także w przeliczeniu na kilogram, litr lub sztukę. Z produktów możesz ułożyć listę zakupów i sprawdzić, w której sieci wyjdzie najtaniej.',
        `Serwis prowadzi ${tozsamosc()}. Jest niezależny od sieci handlowych, a ceny odczytujemy z publicznie dostępnych stron. Szczegóły opisujemy w części <a href="../${LEGAL_PAGES.method}">Jak to działa</a>.`)) +
      section('Jak się utrzymujemy', p('Serwis jest bezpłatny dla użytkowników i działa bez kont oraz bez banerów reklamowych. Część linków w sekcji „Polecane” to linki afiliacyjne do Amazon: jako Partner Amazon zarabiamy na kwalifikujących się zakupach. Nikt nie płaci za pozycję w wynikach porównania cen: kolejność zależy wyłącznie od ceny i dostępności, a nie od tego, kto zapłaci.')) +
      section('Kontakt', p(W.email ? `Napisz do nas: ${mail()}.` : 'Napisz do właściciela serwisu na jego adres e-mail.',
        'Odpowiadamy zwykle w ciągu kilku dni roboczych. Nie odpowiadamy na pytania o konkretne zakupy ani nie doradzamy w wyborze produktów: to porównywarka cen.') +
        ul(['<b>Błędna cena.</b> Podaj produkt, sieć, datę i miejsce, w którym zobaczyłeś właściwą cenę. Sprawdzamy każde zgłoszenie i poprawiamy lub usuwamy cenę.',
          '<b>Sprawy dotyczące danych osobowych.</b> Zobacz <a href="../' + LEGAL_PAGES.privacy + '">politykę prywatności</a>.',
          '<b>Prośby właścicieli praw</b> (zdjęcia, znaki towarowe). Wskaż, czego dotyczy zgłoszenie, a sprawdzimy je i w razie potrzeby usuniemy treść.',
          '<b>Pomysły i uwagi</b> do serwisu.'])) +
      section('Zobacz też', p(`<a href="../${LEGAL_PAGES.faq}">Pytania i odpowiedzi</a> · <a href="../${LEGAL_PAGES.terms}">Regulamin</a> · <a href="../${LEGAL_PAGES.privacy}">Polityka prywatności</a>`))],

    [LEGAL_PAGES.privacy, 'Polityka prywatności', 'Jakie dane przetwarza Cena Koszyka, w jakim celu i jakie prawa Ci przysługują.',
      '<h1>Polityka prywatności</h1>' + updated +
      section('W skrócie', ul(['Serwis działa bez konta i bez banerów reklamowych.',
        'Lista zakupów i wybrane województwo zapisują się tylko w Twojej przeglądarce i nie są do nas wysyłane.',
        'Statystyki odwiedzin (Microsoft Clarity i Google Analytics 4) działają wyłącznie po Twojej zgodzie. Bez zgody nie są ładowane.',
        'Sekcja „Polecane” zawiera linki afiliacyjne do Amazon.',
        'Dane osobowe dostajemy tylko wtedy, gdy sam do nas napiszesz albo zgodzisz się na statystyki.',
        'Nie sprzedajemy danych i nie tworzymy profili reklamowych.'])) +
      section('1. Administrator', p(`Administratorem danych osobowych jest ${tozsamosc()}. Kontakt, także w sprawach danych osobowych: ${kontakt()}.`,
        'Przetwarzamy dane zgodnie z rozporządzeniem (UE) 2016/679 (RODO) oraz przepisami hiszpańskimi o ochronie danych (LOPDGDD), ponieważ administrator ma miejsce zamieszkania w Hiszpanii.')) +
      section('2. Jakie dane przetwarzamy, po co i na jakiej podstawie',
        '<h3>2.1. Odwiedzanie serwisu</h3>' + p('Aby wyświetlić stronę, Twoja przeglądarka łączy się z serwerami, które ją udostępniają. Dostawca hostingu widzi wtedy adres IP, żądaną stronę oraz dane przeglądarki i może zapisać je w logach technicznych.') +
        ul(['Cel: wyświetlenie serwisu i ochrona przed nadużyciami.', 'Podstawa: nasz prawnie uzasadniony interes w działającym i bezpiecznym serwisie (art. 6 ust. 1 lit. f RODO).', 'Okres: dostawca hostingu przechowuje logi zgodnie ze swoimi zasadami, zwykle krótko.']) +
        '<h3>2.2. Dane zapisane w Twojej przeglądarce</h3>' + p('Lista zakupów (<code>lista-v2</code>) i wybrane województwo (<code>strefa-v1</code>) zostają na Twoim urządzeniu. Nie mamy do nich dostępu, a kod pocztowy wpisany w strefie jest zamieniany na województwo w przeglądarce i nie jest zapisywany. Szczegóły: <a href="../' + LEGAL_PAGES.cookies + '">pliki cookies i pamięć przeglądarki</a>.') +
        '<h3>2.3. Zdjęcia i linki do sklepów</h3>' + p('Zdjęcia produktów wyświetlamy z serwerów sklepów, więc te serwery widzą adres IP i dane przeglądarki osoby, która otwiera stronę ze zdjęciem. Po kliknięciu „Zobacz w sklepie” opuszczasz nasz serwis i obowiązują zasady danego sklepu. Nie mamy wpływu na to, jak sklepy przetwarzają dane.') +
        '<h3>2.4. Wiadomości do nas</h3>' + p('Gdy piszesz na nasz adres e-mail, przetwarzamy Twój adres i treść wiadomości, aby odpowiedzieć i obsłużyć zgłoszenie, na przykład o błędnej cenie.') +
        ul(['Podstawa: nasz prawnie uzasadniony interes w odpowiedzi na wiadomość (art. 6 ust. 1 lit. f RODO), a gdy prosisz o działanie wobec Ciebie, także art. 6 ust. 1 lit. b RODO.', 'Okres: do załatwienia sprawy, a następnie nie dłużej niż 12 miesięcy, chyba że przepisy wymagają dłuższego przechowywania lub potrzebujemy danych do obrony roszczeń.']) +
        p('Podanie danych jest dobrowolne. Bez nich nie możemy jednak odpowiedzieć na wiadomość.') +
        '<h3>2.5. Statystyki odwiedzin: Microsoft Clarity i Google Analytics 4 (tylko za zgodą)</h3>' + p('Jeśli w banerze zgodzisz się na statystyki, ładujemy dwa narzędzia. <b>Google Analytics 4</b> (usługa Google Ireland Limited, Irlandia) pokazuje, ile osób odwiedza serwis, skąd przychodzą i które strony czytają. <b>Microsoft Clarity</b> (Microsoft Corporation, USA) pokazuje, jak użytkownicy poruszają się po stronie: mapy kliknięć i przewijania oraz nagrania sesji. Nagrania są anonimizowane: teksty i pola formularzy są maskowane, więc nie zapisujemy treści, które wpisujesz.') +
        ul(['Cel: sprawdzenie, które części serwisu są przydatne i gdzie użytkownicy mają trudności, oraz poprawa działania serwisu.',
          'Podstawa: Twoja zgoda (art. 6 ust. 1 lit. a RODO). Zgodę wyrażasz w banerze i możesz ją cofnąć w dowolnym momencie w „Ustawieniach cookies” w stopce strony. Cofnięcie nie wpływa na zgodność z prawem przetwarzania przed jego cofnięciem.',
          'Okres: nagrania sesji Clarity są przechowywane 30 dni, a dane zdarzeń w Google Analytics 4 są przechowywane 14 miesięcy. Potem są usuwane.',
          'Pliki cookies: patrz <a href="../' + LEGAL_PAGES.cookies + '">pliki cookies i pamięć przeglądarki</a>.']) +
        '<h3>2.6. Linki afiliacyjne Amazon</h3>' + p('W sekcji „Polecane” podajemy linki do produktów na amazon.pl. Jako Partner Amazon zarabiamy na kwalifikujących się zakupach: link zawiera nasz identyfikator partnera (tzw. etykietę afiliacyjną). Nie otrzymujemy od Amazon danych o Tobie ani o Twoich zakupach. Po wejściu na amazon.pl Amazon przetwarza Twoje dane na zasadach własnej polityki prywatności i może ustawić własne pliki cookies. Nie mamy na to wpływu.')) +
      section('3. Odbiorcy danych i przekazywanie danych poza EOG', p('Dane mogą przetwarzać dostawcy usług technicznych, którzy działają na nasze zlecenie: dostawca hostingu, dostawca poczty e-mail oraz, tylko jeśli zgodzisz się na statystyki, Microsoft Corporation (Microsoft Clarity) i Google Ireland Limited (Google Analytics 4). Microsoft i Google przetwarzają dane w imieniu serwisu na warunkach swoich umów dotyczących przetwarzania danych. Dane możemy ujawnić organom publicznym, jeśli wymaga tego prawo. Nie sprzedajemy danych.') +
        p('<b>Przekazywanie danych poza Europejski Obszar Gospodarczy.</b> Microsoft Corporation ma siedzibę w USA, a Google Ireland Limited korzysta z usług podmiotów w USA, w tym Google LLC. Przekazanie danych do USA opiera się na decyzji Komisji Europejskiej o adekwatności ochrony w ramach Data Privacy Framework (art. 45 RODO) albo, gdy dostawca nie jest w tym programie, na standardowych klauzulach umownych zatwierdzonych przez Komisję Europejską (art. 46 RODO). Szczegóły zabezpieczeń znajdziesz w dokumentacji tych dostawców.')) +
      section('4. Brak profilowania', p('Nie podejmujemy wobec Ciebie decyzji w sposób zautomatyzowany. Nie budujemy profili użytkowników ani profili reklamowych. W Google Analytics 4 wyłączamy funkcje reklamowe i sygnały Google, a Microsoft Clarity nie łączymy z danymi reklamowymi.')) +
      section('5. Twoje prawa', p('Masz prawo do dostępu do danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia danych oraz sprzeciwu wobec przetwarzania opartego na prawnie uzasadnionym interesie. Aby skorzystać z tych praw, napisz na adres: ' + kontakt() + '. Zgodę na statystyki cofniesz w każdej chwili w „Ustawieniach cookies” w stopce strony.',
        'Masz też prawo wnieść skargę do organu nadzorczego. Ponieważ administrator mieszka w Hiszpanii, organem wiodącym jest hiszpańska Agencja Ochrony Danych (<a href="https://www.aepd.es/">AEPD</a>, C/ Jorge Juan 6, 28001 Madryt). Możesz też złożyć skargę do polskiego Prezesa Urzędu Ochrony Danych Osobowych (<a href="https://uodo.gov.pl/">UODO</a>, ul. Stawki 2, 00-193 Warszawa), który przekaże ją organowi wiodącemu.')) +
      section('6. Zmiany', p('O istotnych zmianach tej polityki poinformujemy na tej stronie, z nową datą aktualizacji. Zmiana sposobu przetwarzania danych, na przykład dodanie nowego narzędzia statystycznego, wymaga zaktualizowania tej polityki przed jego uruchomieniem, a tam, gdzie wymaga tego prawo, także nowej zgody.'))],

    [LEGAL_PAGES.terms, 'Regulamin', 'Zasady korzystania z porównywarki cen Cena Koszyka.',
      '<h1>Regulamin serwisu Cena Koszyka</h1>' + updated +
      section('§ 1. Postanowienia ogólne', p('Regulamin określa zasady korzystania z serwisu Cena Koszyka (dalej: Serwis), w tym rodzaje i warunki świadczenia usług drogą elektroniczną w rozumieniu ustawy z dnia 18 lipca 2002 r. o świadczeniu usług drogą elektroniczną.',
        `Usługodawcą jest ${tozsamosc()}. Kontakt: ${kontakt()}.`,
        'Ponieważ Usługodawca mieszka w Hiszpanii, jego działalność podlega także hiszpańskiej ustawie 34/2002 o usługach społeczeństwa informacyjnego i handlu elektronicznego (LSSI-CE). Serwis jest skierowany do użytkowników w Polsce.')) +
      section('§ 2. Usługi', p('Serwis bezpłatnie umożliwia:') + ul(['wyszukiwanie produktów i porównywanie ich cen w wybranych sieciach sklepów;',
        'porównywanie cen za kilogram, litr lub sztukę;',
        'przeglądanie sklepów, promocji i niedziel handlowych;',
        'przeglądanie produktów w sekcji „Polecane”, które zawierają linki afiliacyjne do Amazon;',
        'tworzenie listy zakupów w przeglądarce i sprawdzanie, w której sieci wyjdzie najtaniej;',
        'wybór strefy (województwa), w której robisz zakupy.']) +
        p('Umowa o korzystanie z Serwisu zostaje zawarta z chwilą wejścia na stronę i rozwiązana z chwilą jej opuszczenia. Korzystanie z Serwisu nie wymaga konta.')) +
      section('§ 3. Wymagania techniczne', p('Do korzystania z Serwisu potrzebne jest urządzenie z dostępem do internetu i aktualną przeglądarką z włączoną obsługą JavaScriptu i pamięci lokalnej. Lista zakupów i wyszukiwarka nie działają bez JavaScriptu.')) +
      section('§ 4. Ceny mają charakter informacyjny', p('Ceny pochodzą z publicznie dostępnych sklepów internetowych i serwisów dostaw, są odczytywane raz w tygodniu i mogą być nieaktualne lub różnić się od cen w danym sklepie lub mieście. Nie są ofertą w rozumieniu Kodeksu cywilnego. Serwis nie sprzedaje produktów i nie pośredniczy w sprzedaży. Informacje o promocjach pochodzą od sieci.',
        'Nikt nie płaci za pozycję w wynikach. Kolejność zależy od ceny, ceny jednostkowej, dostępności produktu w sieci i wybranej strefy. Opisujemy to na stronie <a href="../' + LEGAL_PAGES.method + '#kolejnosc">Jak to działa</a>.',
        'Sekcja „Polecane” jest treścią promocyjną (sponsorowaną). Jako Partner Amazon zarabiamy na kwalifikujących się zakupach: linki do produktów na amazon.pl zawierają nasz identyfikator partnera. Nie pokazujemy cen z Amazon, a wybór produktów w tej sekcji jest naszą rekomendacją, nie ofertą Amazon. Zakup dokonujesz na stronie Amazon, na jego warunkach.')) +
      section('§ 5. Zasady korzystania', p('Nie wolno przekazywać do Serwisu treści bezprawnych, próbować uzyskać dostępu do części Serwisu lub serwera, które nie są przeznaczone dla użytkowników, ani zakłócać działania Serwisu, w tym przez masowe, automatyczne pobieranie danych.')) +
      section('§ 6. Odpowiedzialność', p('Usługodawca dba o rzetelność danych, ale nie gwarantuje, że ceny są zawsze aktualne i kompletne. Nie odpowiada za decyzje zakupowe podjęte na podstawie porównania ani za przerwy spowodowane przez osoby trzecie, na przykład dostawców hostingu. Postanowienia te nie wyłączają odpowiedzialności, której prawo nie pozwala wyłączyć, i nie ograniczają praw konsumenta.')) +
      section('§ 7. Reklamacje', p('Reklamacje dotyczące działania Serwisu możesz zgłaszać na adres: ' + kontakt() + '. Opisz problem i podaj adres e-mail do odpowiedzi. Odpowiemy w ciągu 14 dni.',
        'Błędne ceny zgłaszaj w ten sam sposób. Podaj produkt, sieć i datę.')) +
      section('§ 8. Prawa autorskie i prawa osób trzecich', p('Układ i teksty Serwisu są chronione prawem autorskim. Nazwy i logotypy sieci handlowych oraz zdjęcia produktów należą do ich właścicieli i służą wyłącznie do oznaczenia sklepów i poglądowego pokazania produktów. Dane o sklepach w strefach pochodzą z OpenStreetMap (© współtwórcy OpenStreetMap, licencja ODbL). Serwis zawiera linki do stron sklepów i do Amazon, nad którymi Usługodawca nie ma kontroli.')) +
      section('§ 9. Pozasądowe rozwiązywanie sporów', p('Jako konsument możesz skorzystać z pozasądowych sposobów rozpatrywania reklamacji i dochodzenia roszczeń. Informacje znajdziesz na stronie <a href="https://uokik.gov.pl/">Urzędu Ochrony Konkurencji i Konsumentów</a> oraz w Europejskim Centrum Konsumenckim.')) +
      section('§ 10. Zmiany regulaminu i prawo właściwe', p('O zmianach regulaminu poinformujemy na tej stronie z co najmniej 7-dniowym wyprzedzeniem. Zmiany nie wpływają na prawa nabyte przed ich wprowadzeniem.',
        `Do umowy stosuje się prawo ${esc(W.kraj === 'Hiszpania' ? 'hiszpańskie' : 'państwa Usługodawcy')}. Wybór prawa nie pozbawia konsumenta ochrony, jaką zapewniają mu bezwzględnie obowiązujące przepisy państwa, w którym ma zwykłe miejsce pobytu, w tym przepisy polskie.`))],

    [LEGAL_PAGES.cookies, 'Pliki cookies i pamięć przeglądarki', 'Jakich plików cookies i jakiej pamięci przeglądarki używa Cena Koszyka.',
      '<h1>Pliki cookies i pamięć przeglądarki</h1>' + updated +
      p('Serwis używa pamięci lokalnej przeglądarki (localStorage), która jest potrzebna do listy zakupów i wyboru strefy. Dane z tej pamięci nie są do nas wysyłane. Dodatkowo, <b>tylko po Twojej zgodzie</b>, ustawiamy pliki cookies narzędzi statystycznych: Microsoft Clarity i Google Analytics 4. Bez zgody te pliki nie są zapisywane.') +
      '<table><thead><tr><th>Klucz</th><th>Kto ustawia</th><th>Do czego służy</th><th>Jak długo</th></tr></thead><tbody>' +
      [['lista-v2', 'Serwis (pamięć przeglądarki)', 'Twoja lista zakupów: identyfikatory produktów i ilości', 'Do usunięcia przez Ciebie'],
        ['strefa-v1', 'Serwis (pamięć przeglądarki)', 'Wybrane województwo i sieci, które mają w nim sklepy', 'Do usunięcia przez Ciebie lub wyboru „cała Polska”'],
        ['_clck', 'Microsoft Clarity (tylko po zgodzie)', 'Identyfikator użytkownika w Clarity, aby łączyć odwiedziny w statystykach', '1 rok'],
        ['_clsk', 'Microsoft Clarity (tylko po zgodzie)', 'Łączy strony odwiedzone w jednej sesji w nagranie', '1 dzień'],
        ['_ga', 'Google Analytics 4 (tylko po zgodzie)', 'Odróżnia użytkowników na potrzeby statystyk odwiedzin', '2 lata'],
        ['_ga_*', 'Google Analytics 4 (tylko po zgodzie)', 'Zapisuje stan sesji w GA4 dla danego strumienia danych', '2 lata']]
        .map(([k, o, v, t]) => `<tr><td><code>${k}</code></td><td>${o}</td><td>${v}</td><td>${t}</td></tr>`).join('') + '</tbody></table>' +
      section('Czy potrzebujemy Twojej zgody?', p('Pamięć lokalna, z której korzystają lista zakupów i wybór strefy, nie wymaga zgody, bo służy wyłącznie funkcjom, o które sam prosisz. Zgodnie z art. 5 ust. 3 dyrektywy 2002/58/WE, art. 399 Prawa komunikacji elektronicznej i art. 22 ust. 2 hiszpańskiej ustawy LSSI takie zapisy nie wymagają zgody.',
        'Pliki Microsoft Clarity i Google Analytics 4 wymagają zgody. Zapisujemy je tylko wtedy, gdy zaakceptujesz statystyki w banerze. Podstawą jest art. 6 ust. 1 lit. a RODO oraz art. 399 Prawa komunikacji elektronicznej i art. 22 ust. 2 LSSI.')) +
      section('Ustawienia statystyk', p('Zgodę możesz w każdej chwili zmienić lub cofnąć w linku „Ustawienia cookies” w stopce strony. Po cofnięciu zgody narzędzia nie będą ładowane przy kolejnych wizytach. Już zapisane pliki usuniesz w ustawieniach przeglądarki.')) +
      section('Linki do Amazon', p('Linki w sekcji „Polecane” prowadzą do amazon.pl z naszym identyfikatorem partnera. Po wejściu na Amazon jego pliki cookies ustawia Amazon, na zasadach jego własnej polityki cookies. Nie mamy wpływu na te pliki.')) +
      section('Zdjęcia z serwerów sklepów', p('Zdjęcia produktów ładują się z serwerów sklepów. Niczego do nich nie dodajemy, ale te serwery widzą adres IP i dane przeglądarki. Piszemy o tym w <a href="../' + LEGAL_PAGES.privacy + '">polityce prywatności</a>. Czcionki są częścią naszego serwisu i nie są pobierane od osób trzecich.')) +
      section('Jak usunąć te dane', p('W ustawieniach przeglądarki wybierz usunięcie danych witryny dla Cena Koszyka. Produkty z listy usuniesz na stronie listy, a strefę zmienisz na stronie „Strefa”. Pliki statystyczne usuniesz w ustawieniach przeglądarki albo wycofasz zgodę w „Ustawieniach cookies”.'))]
  ]
}
