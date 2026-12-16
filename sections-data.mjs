import { openSync, readSync, closeSync, readFileSync } from 'node:fs'
// Datos editoriales de las secciones «Sklepy» y «Ceny» (solo web polaca).
// Los textos son propios. Los índices de producto se refieren a data.js (filas polacas).

// Sieci: forma del locativo («w Lidlu»), tipo de tienda y una descripción neutra, sin cifras que no podamos verificar.
// El origen de los precios no se publica en ningún sitio.
export const CHAINS = {
  Frisco: { loc: 'we Frisco', kind: 'Supermarket internetowy',
    about: 'Sklep internetowy z dostawą do domu, z szerokim wyborem marek producentów i marką własną Frisco.' },
  Auchan: { loc: 'w Auchan', kind: 'Hipermarkety i supermarkety',
    about: 'Hipermarkety z szerokim wyborem marek producentów, także w dużych opakowaniach.' },
  Spar: { loc: 'w Sparze', kind: 'Supermarkety i sklepy osiedlowe',
    about: 'Sieć supermarketów i mniejszych sklepów prowadzonych często przez lokalnych przedsiębiorców.' },
  Carrefour: { loc: 'w Carrefourze', kind: 'Hipermarkety, supermarkety i sklepy osiedlowe',
    about: 'Sieć z hipermarketami, supermarketami i małymi sklepami osiedlowymi. Ceny w małych formatach bywają wyższe niż w hipermarketach.' },
  'Żabka': { loc: 'w Żabce', kind: 'Sklepy convenience',
    about: 'Małe sklepy blisko domu, otwarte do późna. Wygoda zwykle kosztuje więcej niż zakupy w dyskoncie.' },
  Lewiatan: { loc: 'w Lewiatanie', kind: 'Sieć sklepów franczyzowych',
    about: 'Sieć niezależnych sklepów spożywczych działających pod wspólnym szyldem.' },
  Biedronka: { loc: 'w Biedronce', kind: 'Sieć dyskontów',
    about: 'Sieć sklepów dyskontowych z krótką listą produktów i dużym udziałem marek własnych.' },
  Aldi: { loc: 'w Aldi', kind: 'Sieć dyskontów',
    about: 'Dyskont z krótką listą produktów, w większości marek własnych.' },
  Lidl: { loc: 'w Lidlu', kind: 'Sieć dyskontów',
    about: 'Dyskont z cotygodniowymi akcjami tematycznymi i własnymi markami w większości kategorii.' },
  Dino: { loc: 'w Dino', kind: 'Sieć supermarketów',
    about: 'Supermarkety blisko domu, najczęściej w mniejszych miejscowościach. Na razie mamy głównie produkty z oferty tygodnia.' },
  Stokrotka: { loc: 'w Stokrotce', kind: 'Sieć supermarketów',
    about: 'Supermarkety i sklepy osiedlowe, głównie we wschodniej i centralnej Polsce.' },
  Polomarket: { loc: 'w Polomarkecie', kind: 'Sieć supermarketów',
    about: 'Supermarkety i sklepy osiedlowe. Ceny w sklepach mogą się różnić, a część promocji obowiązuje tylko z kartą POLOkarta.' },
  'Intermarché': { loc: 'w Intermarché', kind: 'Supermarkety',
    about: 'Supermarkety prowadzone przez niezależnych właścicieli, z szerokim wyborem marek producentów i marek własnych. Ceny mogą się różnić między sklepami.' }
}

// Locativo con preposición («w Lidlu», «we Frisco») para cualquier cadena, también las que aún no tienen ficha en CHAINS.
const LOC_EXTRA = { Kaufland: 'w Kauflandzie', Netto: 'w Netto', 'E.Leclerc': 'w E.Leclerc', Makro: 'w Makro', Delikatesy: 'w Delikatesach' }
export const lokal = n => CHAINS[n]?.loc || LOC_EXTRA[n] || 'w ' + n

// Niedziele handlowe według ustawy o ograniczeniu handlu w niedziele (stan na grudzień 2026).
export const TRADING_SUNDAYS = {
  2026: ['2026-01-25', '2026-03-29', '2026-04-26', '2026-06-28', '2026-08-30', '2026-12-06', '2026-12-13', '2026-12-20'],
  2027: ['2027-01-31', '2027-03-21', '2027-04-25', '2027-06-27', '2027-08-29', '2027-12-05', '2027-12-12', '2027-12-19']
}

// Produkty podstawowe dla sekcji «Ceny»: nazwa, dopełniacz («Cena mleka»), produkty i wskazówka.
export const BASICS = [
  ['mleko-1-5', 'Mleko UHT 1,5%', 'mleka 1,5%', [0, 40], 'Porównujemy tylko mleko 1,5%: mleko 2% i 3,2% to inne produkty. Mleko UHT długo się przechowuje, więc większe opakowanie zwykle się opłaca.'],
  ['mleko-pelnotluste', 'Mleko UHT pełnotłuste', 'mleka pełnotłustego', [16, 41], 'Mleko pełnotłuste ma zwykle 3,2% lub 3,5% tłuszczu. Porównuj mleko o tej samej zawartości tłuszczu.'],
  ['jaja', 'Jaja', 'jaj', [1, 42], 'Pierwsza cyfra kodu na skorupce oznacza chów: 0 – ekologiczny, 1 – wolny wybieg, 2 – ściółkowy, 3 – klatkowy. Porównuj jaja tego samego chowu i rozmiaru.'],
  ['maslo', 'Masło', 'masła', [4], 'Masło ma co najmniej 80% tłuszczu mlecznego. Miksy tłuszczowe i „masełka” to inne produkty, więc sprawdzaj skład, zanim porównasz cenę.'],
  ['jogurt-naturalny', 'Jogurt naturalny', 'jogurtu naturalnego', [14, 43], 'Patrz na cenę za kilogram: małe kubeczki wychodzą zwykle drożej niż opakowania 400 g i większe.'],
  ['ser-gouda', 'Ser gouda', 'sera gouda', [18], 'Ser w plastrach kosztuje zwykle więcej za kilogram niż ten sam ser w kawałku.'],
  ['mozzarella', 'Mozzarella', 'mozzarelli', [15], 'Mozzarella jest sprzedawana w zalewie. Porównuj masę sera po odsączeniu, jeśli jest podana.'],
  ['smietanka-30', 'Śmietanka 30%', 'śmietanki 30%', [17], 'Do ubijania potrzebna jest śmietanka 30% lub 36%. Śmietana 12% i 18% to inne produkty.'],
  ['makaron-spaghetti', 'Makaron spaghetti', 'makaronu spaghetti', [2, 44], 'Makaron długo się przechowuje, więc duże opakowania i promocje wielosztukowe zwykle się opłacają.'],
  ['oliwa-z-oliwek', 'Oliwa z oliwek', 'oliwy z oliwek', [3], 'Szukaj oznaczenia „extra virgin” i daty zbioru. Ceny oliwy mocno się zmieniają, więc warto sprawdzać cenę przed zakupem i śledzić jej zmiany.'],
  ['ryz-basmati', 'Ryż basmati', 'ryżu basmati', [19], 'Ryż w woreczkach jest wygodny, ale za kilogram zwykle droższy niż ryż sypki.'],
  ['maka-pszenna', 'Mąka pszenna', 'mąki pszennej', [20], 'Typ mąki (450, 500, 650…) oznacza stopień przemiału. Porównuj mąki tego samego typu.'],
  ['cukier', 'Cukier biały', 'cukru', [21], 'Cukier biały różnych marek niewiele się różni, więc zwykle wystarczy wybrać najniższą cenę za kilogram.'],
  ['platki-owsiane', 'Płatki owsiane', 'płatków owsianych', [22], 'Płatki górskie i błyskawiczne różnią się grubością, ale zwykle kosztują podobnie. Droższe są płatki z dodatkami.'],
  ['kawa-mielona', 'Kawa mielona', 'kawy mielonej', [27], 'Porównuj cenę za kilogram i sprawdzaj, czy to 100% arabika, czy mieszanka z robustą.'],
  ['herbata-czarna', 'Herbata czarna', 'herbaty czarnej', [33], 'Przy herbacie w torebkach porównuj cenę za torebkę: opakowania po 100 sztuk są zwykle najtańsze.'],
  ['chleb-tostowy', 'Chleb tostowy', 'chleba tostowego', [26], 'Pieczywo pakowane ma różną masę opakowania. Porównuj cenę za kilogram, a nie za bochenek.'],
  ['tunczyk', 'Tuńczyk w puszce', 'tuńczyka w puszce', [24], 'Porównuj masę po odsączeniu, a nie masę całej puszki z zalewą.'],
  ['pomidory-krojone', 'Pomidory krojone', 'pomidorów krojonych', [25], 'Pomidory w kartonie i w puszce kosztują podobnie. Porównuj cenę za kilogram.'],
  ['krem-orzechowy', 'Krem orzechowo-kakaowy', 'kremu orzechowo-kakaowego', [23], 'Kremy różnych marek mają różną zawartość orzechów. Sprawdzaj skład, zanim porównasz cenę.'],
  ['woda-niegazowana', 'Woda niegazowana', 'wody niegazowanej', [28, 45], 'Najtańszy litr to zwykle butelki 1,5 l kupowane w zgrzewce. Woda źródlana jest tańsza niż mineralna.'],
  ['woda-gazowana', 'Woda gazowana', 'wody gazowanej', [29], 'Porównuj cenę za litr: małe butelki 0,5 l bywają dwa razy droższe za litr.'],
  ['sok-pomaranczowy', 'Sok pomarańczowy', 'soku pomarańczowego', [30], 'Sok 100% to nie nektar ani napój. Nektar ma mniej owoców i zwykle dodany cukier.'],
  ['sok-jablkowy', 'Sok jabłkowy', 'soku jabłkowego', [31], 'Sok tłoczony i sok z koncentratu różnią się ceną. Porównuj soki tego samego rodzaju.'],
  ['cola', 'Cola', 'coli', [32], 'Napoje w butelkach 1,5–2 l są zwykle tańsze za litr niż puszki i małe butelki.'],
  ['ziemniaki', 'Ziemniaki', 'ziemniaków', [8], 'Ziemniaki w siatkach 2–5 kg są zwykle tańsze za kilogram niż na wagę. Młode ziemniaki są droższe na początku sezonu.'],
  ['banany', 'Banany', 'bananów', [6], 'Banany sprzedawane na kilogramy są zwykle tańsze niż w kiściach pakowanych.'],
  ['jablka', 'Jabłka', 'jabłek', [7], 'Polskie jabłka są najtańsze jesienią i zimą. Odmiany deserowe bywają droższe niż jabłka „na szarlotkę”.'],
  ['pomidory', 'Pomidory', 'pomidorów', [5], 'Ceny pomidorów mocno zależą od sezonu. Zimą najtańsze bywają pomidory koktajlowe w opakowaniach.'],
  ['marchew', 'Marchew', 'marchwi', [9], 'Marchew w workach jest zwykle tańsza za kilogram niż na wagę.'],
  ['papier-toaletowy', 'Papier toaletowy', 'papieru toaletowego', [34], 'Porównuj cenę za rolkę, ale też liczbę warstw i listków. Rolki różnią się długością.'],
  ['plyn-do-naczyn', 'Płyn do mycia naczyń', 'płynu do mycia naczyń', [35], 'Koncentraty wystarczają na dłużej, więc niska cena za litr nie zawsze oznacza najtańsze mycie.'],
  // Nowe produkty: kategoria (pole cat) zamiast indeksu w data.js
  ['kefir', 'Kefir', 'kefiru', [], 'Kefir naturalny ma zwykle 1,5–2% tłuszczu. Porównuj cenę za kilogram, bo opakowania 400 g i 1 kg bardzo się różnią.', 1],
  ['maslanka', 'Maślanka naturalna', 'maślanki naturalnej', [], 'Maślanka naturalna bywa sprzedawana w kartonach i kubkach. Porównuj cenę za kilogram, a nie za opakowanie.', 1],
  ['twarog-poltlusty', 'Twaróg półtłusty', 'twarogu półtłustego', [], 'Twaróg w kostce jest zwykle tańszy za kilogram niż twaróg w kubku lub serek homogenizowany.', 1],
  ['serek-wiejski', 'Serek wiejski', 'serka wiejskiego', [], 'Serek wiejski w większych kubkach jest tańszy za kilogram. Wersje smakowe i z dodatkami kosztują więcej.', 1],
  ['smietana-18', 'Śmietana 18%', 'śmietany 18%', [], 'Do zup i sosów wystarczy śmietana 18%. Śmietana 12% i 30% to inne produkty.', 1],
  ['jogurt-grecki', 'Jogurt grecki naturalny', 'jogurtu greckiego', [], 'Jogurt typu greckiego ma gęstszą konsystencję i więcej tłuszczu niż zwykły jogurt naturalny. Porównuj cenę za kilogram.', 1],
  ['ser-zolty-plastry', 'Ser żółty w plastrach', 'sera żółtego w plastrach', [], 'Sery w plastrach kosztują więcej za kilogram niż ten sam ser w kawałku. Sprawdzaj, czy to ser, czy produkt seropodobny.', 1],
  ['maslo-klarowane', 'Masło klarowane', 'masła klarowanego', [], 'Masło klarowane to czysty tłuszcz mleczny, bez wody. Dobrze nadaje się do smażenia i długo się przechowuje.', 1],
  ['mleko-2', 'Mleko 2%', 'mleka 2%', [], 'Mleko 2% jest sprzedawane w kartonach. Mleko 1,5% i 3,2% to inne produkty.', 1],
  ['ser-feta', 'Ser feta', 'sera feta', [], 'Feta w kostce w zalewie jest zwykle tańsza za kilogram niż feta w małych opakowaniach. Porównuj masę sera.', 1],
  ['ser-camembert', 'Ser camembert', 'sera camembert', [], 'Camembert ma pleśń na skórce i dojrzewa po zakupie. Porównuj ser w typowym opakowaniu 120–125 g.', 1],
  ['margaryna', 'Margaryna do smarowania', 'margaryny do smarowania', [], 'Margaryna w kostce jest tańsza od tej w kubku. Do pieczenia wybieraj kostkę.', 1],
  ['mleko-zageszczone', 'Mleko skondensowane', 'mleka skondensowanego', [], 'Mleko skondensowane słodzone i niesłodzone to dwa różne produkty. Sprawdzaj, które kupujesz.', 1],
  ['parmezan', 'Ser typu parmezan', 'sera typu parmezan', [], 'Porównuj ser w kawałku lub starty. Prawdziwy Parmigiano Reggiano kosztuje kilkakrotnie więcej niż ser typu włoskiego.', 1],
  ['smietana-12', 'Śmietana 12%', 'śmietany 12%', [], 'Śmietana 12% jest lżejsza od śmietany 18%. Nie zagęszcza zup tak dobrze, ale łatwiej się z nią pracuje.', 1],
  ['jogurt-pitny-naturalny', 'Jogurt pitny naturalny', 'jogurtu pitnego naturalnego', [], 'Jogurt pitny to półpłynny jogurt w butelce. Porównuj cenę za kilogram, bez wersji smakowych.', 1],
  ['ser-mascarpone', 'Mascarpone', 'mascarpone', [], 'Mascarpone kupisz zwykle w kubkach 250 g. Duże opakowania 500 g są tańsze za kilogram.', 1],
  ['serek-smietankowy', 'Serek śmietankowy', 'serka śmietankowego', [], 'Serek śmietankowy naturalny kosztuje mniej niż marki premium. Wersje smakowe pomijamy.', 1],
  ['parowki', 'Parówki wieprzowe', 'parówek wieprzowych', [], 'Zwróć uwagę na zawartość mięsa: parówki z szynki mają go więcej niż zwykłe, a drobiowe to osobny produkt.', 5],
  ['szynka-gotowana', 'Szynka gotowana w plastrach', 'szynki gotowanej', [], 'Szynka w plasterkach z paczki jest droższa za kilogram niż z lady. Sprawdzaj zawartość mięsa i wody.', 5],
  ['kielbasa-slaska', 'Kiełbasa śląska', 'kiełbasy śląskiej', [], 'Kiełbasa śląska to kiełbasa parzona lub surowa do podgrzania. Porównuj cenę za kilogram, a nie za opakowanie.', 5],
  ['boczek-wedzony', 'Boczek wędzony', 'boczku wędzonego', [], 'Boczek w plastrach jest droższy za kilogram niż w kawałku. Przy boczku kupowanym w kawałku zwróć uwagę na ilość tłuszczu.', 5],
  ['piers-z-kurczaka', 'Filet z piersi kurczaka', 'filetu z piersi kurczaka', [], 'Filet pakowany ma zwykle stałą masę, a na wagę podajemy cenę za kilogram. Porównuj mięso schłodzone, nie mrożone.', 5],
  ['mieso-mielone', 'Mięso mielone wieprzowe', 'mięsa mielonego', [], 'Mięso mielone wieprzowe jest tańsze niż wołowe lub mieszane. Sprawdzaj, z jakiego mięsa jest zrobione.', 5],
  ['kabanosy', 'Kabanosy wieprzowe', 'kabanosów wieprzowych', [], 'Kabanosy cienkie i grube różnią się zawartością mięsa. Porównuj cenę za kilogram.', 5],
  ['salami', 'Salami', 'salami', [], 'Salami w plastrach jest droższe za kilogram niż salami w kawałku. Wersje pikantne pomijamy.', 5],
  ['pasztet', 'Pasztet pieczony', 'pasztetu pieczonego', [], 'Pasztet w puszce jest tańszy niż pieczony w foremce. Porównuj podobne opakowania.', 5],
  ['filet-z-indyka', 'Filet z indyka', 'filetu z indyka', [], 'Filet z indyka jest chudszy niż z kurczaka i zwykle droższy. Porównuj mięso schłodzone.', 5],
  ['makaron-penne', 'Makaron penne', 'makaronu penne', [], 'Makaron z pszenicy durum jest droższy od zwykłego. Porównuj cenę za kilogram opakowań 400–500 g.', 2],
  ['makaron-fusilli', 'Makaron fusilli', 'makaronu fusilli', [], 'Makaron świderki (fusilli) kupisz w opakowaniach 400–500 g. Droższe są makarony z mąki durum.', 2],
  ['kasza-gryczana', 'Kasza gryczana', 'kaszy gryczanej', [], 'Kasza gryczana biała (niepalona) i palona to dwa różne produkty. Porównuj cenę za kilogram.', 2],
  ['kasza-jeczmienna', 'Kasza jęczmienna', 'kaszy jęczmiennej', [], 'Kasza jęczmienna perłowa i pęczak to różne grubości. Porównuj kasze w woreczkach po 400–500 g.', 2],
  ['ryz-dlugoziarnisty', 'Ryż długoziarnisty', 'ryżu długoziarnistego', [], 'Ryż sypki jest zwykle tańszy za kilogram niż ryż w woreczkach do gotowania.', 2],
  ['maka-tortowa', 'Mąka tortowa', 'mąki tortowej', [], 'Mąka tortowa (typ 450) nadaje się do ciast i wypieków. Porównuj opakowania po 1 kg.', 2],
  ['cukier-puder', 'Cukier puder', 'cukru pudru', [], 'Cukier puder bywa sprzedawany w kartonikach i woreczkach. Porównuj cenę za kilogram.', 2],
  ['sol', 'Sól kuchenna', 'soli kuchennej', [], 'Sól kuchenna jodowana jest w sklepach najtańsza w opakowaniach 1 kg. Sól morska i himalajska kosztują więcej.', 2],
  ['pieprz-czarny', 'Pieprz czarny mielony', 'pieprzu czarnego mielonego', [], 'Przyprawy w małych torebkach są droższe za kilogram niż w słoiczkach. Porównuj podobną wielkość opakowania.', 2],
  ['olej-rzepakowy', 'Olej rzepakowy', 'oleju rzepakowego', [], 'Olej rzepakowy rafinowany nadaje się do smażenia. Olej tłoczony na zimno jest droższy.', 2],
  ['ocet-spirytusowy', 'Ocet spirytusowy', 'octu spirytusowego', [], 'Ocet spirytusowy 10% jest tani i uniwersalny. Ocet jabłkowy i balsamiczny to inne produkty.', 2],
  ['ketchup', 'Ketchup łagodny', 'ketchupu łagodnego', [], 'Ketchup w dużych butelkach 450–500 g jest tańszy za kilogram. Ostry i smakowy pomijamy.', 2],
  ['majonez', 'Majonez', 'majonezu', [], 'Majonez w słoikach 400 g jest zwykle tańszy niż w małych tubkach. Wersje lekkie to inny produkt.', 2],
  ['musztarda', 'Musztarda', 'musztardy', [], 'Musztarda stołowa w słoiczku 180–200 g kosztuje podobnie. Musztardy francuskie i sarepskie kosztują więcej.', 2],
  ['koncentrat-pomidorowy', 'Koncentrat pomidorowy', 'koncentratu pomidorowego', [], 'Koncentrat 30% jest bardziej skoncentrowany niż 15%. Porównuj koncentraty o tej samej zawartości.', 2],
  ['passata', 'Passata pomidorowa', 'passaty pomidorowej', [], 'Passata to przecier z pomidorów w butelce lub kartonie. Porównuj cenę za kilogram.', 2],
  ['fasola-w-puszce', 'Fasola w puszce', 'fasoli w puszce', [], 'Porównuj masę netto po odsączeniu, jeśli jest podana. Fasolę w sosie pomidorowym pomijamy.', 2],
  ['kukurydza-w-puszce', 'Kukurydza w puszce', 'kukurydzy w puszce', [], 'Kukurydza w puszkach 340–400 g kosztuje podobnie. Porównuj masę po odsączeniu.', 2],
  ['groszek-konserwowy', 'Groszek konserwowy', 'groszku konserwowego', [], 'Groszek z marchewką to inny produkt. Porównuj masę po odsączeniu.', 2],
  ['ogorki-konserwowe', 'Ogórki konserwowe', 'ogórków konserwowych', [], 'Ogórki konserwowe w słoikach 700–900 g kosztują podobnie. Porównuj masę po odsączeniu.', 2],
  ['dzem-truskawkowy', 'Dżem truskawkowy', 'dżemu truskawkowego', [], 'Dżem ma mniej owoców niż konfitura. Wersje „100% owoców” kosztują zwykle więcej.', 2],
  ['miod-wielokwiatowy', 'Miód wielokwiatowy', 'miodu wielokwiatowego', [], 'Miód z pasieki lokalnej bywa droższy niż miód ze sklepu. Porównuj cenę za kilogram.', 2],
  ['platki-kukurydziane', 'Płatki kukurydziane', 'płatków kukurydzianych', [], 'Płatki naturalne są tańsze niż czekoladowe i miodowe. Porównuj cenę za kilogram.', 2],
  ['musli', 'Musli', 'musli', [], 'Musli z owocami i orzechami kosztuje więcej niż podstawowe. Sprawdzaj masę i skład.', 2],
  ['kakao-ciemne', 'Kakao ciemne', 'kakao ciemnego', [], 'Kakao ciemne, naturalne w proszku, różni się od napojów instant. Porównuj cenę za kilogram.', 2],
  ['herbata-zielona', 'Herbata zielona', 'herbaty zielonej', [], 'Herbaty w torebkach porównuj za torebkę: opakowania po 100 sztuk są zwykle najtańsze.', 2],
  ['kawa-rozpuszczalna', 'Kawa rozpuszczalna', 'kawy rozpuszczalnej', [], 'Porównuj cenę za kilogram. Kawy w słoikach i w refillach (opakowaniach uzupełniających) kosztują różnie.', 2],
  ['kawa-ziarnista', 'Kawa ziarnista', 'kawy ziarnistej', [], 'Kawa ziarnista w opakowaniach 1 kg jest najtańsza za kilogram. Sprawdzaj, czy to 100% arabika, czy mieszanka.', 2],
  ['ryz-jasminowy', 'Ryż jaśminowy', 'ryżu jaśminowego', [], 'Ryż jaśminowy jest aromatyczny, długoziarnisty. Porównuj ryż sypki, a nie w woreczkach.', 2],
  ['kasza-manna', 'Kasza manna', 'kaszy manny', [], 'Kasza manna to drobna kasza pszenna. Porównuj opakowania 400–500 g.', 2],
  ['kasza-jaglana', 'Kasza jaglana', 'kaszy jaglanej', [], 'Kasza jaglana to kasza z prosa. Porównuj cenę za kilogram.', 2],
  ['kuskus', 'Kuskus', 'kuskusu', [], 'Kuskus jest zwykle sprzedawany w opakowaniach 250–500 g. Porównuj cenę za kilogram.', 2],
  ['makaron-nitki', 'Makaron nitki', 'makaronu nitki', [], 'Makaron nitki do zup jest najtańszy w dużych opakowaniach 250–500 g.', 2],
  ['maka-ziemniaczana', 'Mąka ziemniaczana', 'mąki ziemniaczanej', [], 'Mąka ziemniaczana (skrobia) kosztuje podobnie w różnych sklepach. Porównuj cenę za kilogram.', 2],
  ['proszek-do-pieczenia', 'Proszek do pieczenia', 'proszku do pieczenia', [], 'Proszek do pieczenia kupisz w saszetkach 30 g. Porównuj cenę za kilogram, nie za saszetkę.', 2],
  ['cukier-wanilinowy', 'Cukier wanilinowy', 'cukru wanilinowego', [], 'Cukier wanilinowy to nie to samo co cukier waniliowy z prawdziwą wanilią. Porównuj podobne produkty.', 2],
  ['drozdze', 'Drożdże świeże', 'drożdży świeżych', [], 'Drożdże świeże kupisz w kostkach 100 g. Porównuj cenę za kilogram.', 2],
  ['olej-slonecznikowy', 'Olej słonecznikowy', 'oleju słonecznikowego', [], 'Olej słonecznikowy rafinowany jest tańszy od tłoczonego na zimno. Porównuj butelki 1 l.', 2],
  ['sos-sojowy', 'Sos sojowy', 'sosu sojowego', [], 'Sos sojowy jasny kosztuje podobnie w butelkach 150–250 ml. Porównuj cenę za litr.', 2],
  ['ogorki-kiszone', 'Ogórki kiszone', 'ogórków kiszonych', [], 'Ogórki kiszone w słoikach lub na wagę kosztują inaczej. Porównuj cenę za kilogram.', 2],
  ['kapusta-kiszona', 'Kapusta kiszona', 'kapusty kiszonej', [], 'Kapusta kiszona w torebkach lub na wagę kosztuje inaczej. Porównuj cenę za kilogram.', 2],
  ['sledz-w-oleju', 'Śledź w oleju', 'śledzia w oleju', [], 'Śledź w oleju w słoikach kosztuje mniej niż filety w sosach. Porównuj masę netto.', 2],
  ['sardynki-w-oleju', 'Sardynki w oleju', 'sardynek w oleju', [], 'Sardynki w oleju kosztują podobnie w puszkach 120 g. Porównuj masę po odsączeniu.', 2],
  ['oliwki', 'Oliwki zielone', 'oliwek zielonych', [], 'Oliwki w słoikach i puszkach kosztują inaczej. Porównuj masę po odsączeniu.', 2],
  ['przyprawa-do-kurczaka', 'Przyprawa do kurczaka', 'przyprawy do kurczaka', [], 'Przyprawy w małych torebkach są droższe za kilogram niż w większych opakowaniach.', 2],
  ['papryka-mielona', 'Papryka słodka mielona', 'papryki słodkiej mielonej', [], 'Papryka słodka i ostra to dwie różne przyprawy. Porównuj podobne opakowania.', 2],
  ['cynamon-mielony', 'Cynamon mielony', 'cynamonu mielonego', [], 'Przyprawy w małych torebkach są droższe za kilogram niż w większych opakowaniach.', 2],
  ['majeranek', 'Majeranek suszony', 'majeranku suszonego', [], 'Majeranek w torebkach 8–10 g to najczęstsze opakowanie. Porównuj cenę za kilogram.', 2],
  ['buraczki-tarte', 'Buraczki tarte', 'buraczków tartych', [], 'Buraczki tarte w słoikach kosztują podobnie. Porównuj cenę za kilogram.', 2],
  ['chleb-zytni', 'Chleb żytni razowy', 'chleba żytniego', [], 'Chleb żytni na zakwasie jest zwykle droższy. Porównuj cenę za kilogram.', 6],
  ['wafle-ryzowe', 'Wafle ryżowe', 'wafli ryżowych', [], 'Wafle ryżowe naturalne kosztują mniej niż z dodatkami. Porównuj cenę za kilogram.', 6],
  ['herbatniki', 'Herbatniki', 'herbatników', [], 'Herbatniki maślane kosztują więcej niż zwykłe. Porównuj cenę za kilogram.', 6],
  ['czekolada-mleczna', 'Czekolada mleczna', 'czekolady mlecznej', [], 'Czekolada mleczna bez dodatków kosztuje najmniej. Wersje z orzechami i nadzieniem pomijamy.', 6],
  ['czekolada-gorzka', 'Czekolada gorzka', 'czekolady gorzkiej', [], 'Czekolada gorzka ma co najmniej 50% kakao. Porównuj czekolady o podobnej zawartości kakao.', 6],
  ['czekolada-biala', 'Czekolada biała', 'czekolady białej', [], 'Czekolada biała bez dodatków kosztuje najmniej. Wersje z nadzieniem pomijamy.', 6],
  ['czekolada-z-orzechami', 'Czekolada mleczna z orzechami', 'czekolady z orzechami', [], 'Porównuj czekolady z całymi orzechami laskowymi. Czekolady z nadzieniem pomijamy.', 6],
  ['zelki', 'Żelki owocowe', 'żelków owocowych', [], 'Żelki misie lub owocowe kosztują mniej niż wersje kwaśne i z nadzieniem. Porównuj cenę za kilogram.', 6],
  ['krakersy-slone', 'Krakersy słone', 'krakersów słonych', [], 'Krakersy mix i solone są tańsze niż smakowe. Porównuj cenę za kilogram.', 6],
  ['popcorn', 'Popcorn solony', 'popcornu solonego', [], 'Popcorn gotowy do jedzenia kosztuje więcej niż ziarna do prażenia.', 6],
  ['chrupki-kukurydziane', 'Chrupki kukurydziane', 'chrupek kukurydzianych', [], 'Chrupki naturalne kosztują mniej niż smakowe. Porównuj cenę za kilogram.', 6],
  ['chipsy-solone', 'Chipsy ziemniaczane solone', 'chipsów solonych', [], 'Chipsy solone kosztują mniej niż smakowe. Duże paczki są tańsze za kilogram.', 6],
  ['paluszki-slone', 'Paluszki słone', 'paluszków słonych', [], 'Paluszki słone są sprzedawane w woreczkach 100–200 g. Porównuj cenę za kilogram.', 6],
  ['orzeszki-ziemne', 'Orzeszki ziemne solone', 'orzeszków ziemnych', [], 'Orzeszki solone kosztują mniej niż prażone z dodatkami. Porównuj cenę za kilogram.', 6],
  ['frytki-mrozone', 'Frytki mrożone', 'frytek mrożonych', [], 'Frytki proste w workach 2,5 kg są tańsze za kilogram niż małe opakowania.', 7],
  ['pizza-margherita-mrozona', 'Pizza margherita mrożona', 'pizzy margherita', [], 'Pizza margherita to najprostsza i najtańsza wersja. Porównuj pizze o podobnej masie.', 7],
  ['warzywa-na-patelnie', 'Warzywa na patelnię mrożone', 'warzyw na patelnię', [], 'Mieszanki warzyw na patelnię kosztują podobnie. Porównuj cenę za kilogram.', 7],
  ['lody-waniliowe', 'Lody waniliowe', 'lodów waniliowych', [], 'Lody w kubełkach 1 l są tańsze za litr niż pojedyncze porcje. Lody waniliowe są najpopularniejsze.', 7],
  ['szpinak-mrozony', 'Szpinak mrożony', 'szpinaku mrożonego', [], 'Szpinak rozdrobniony kosztuje mniej niż w liściach. Porównuj cenę za kilogram.', 7],
  ['paluszki-rybne', 'Paluszki rybne mrożone', 'paluszków rybnych', [], 'Porównuj paluszki panierowane z filetów rybnych w opakowaniach 300–450 g.', 7],
  ['nuggetsy-mrozone', 'Nuggetsy z kurczaka mrożone', 'nuggetsów z kurczaka', [], 'Porównuj nuggetsy z piersi kurczaka w opakowaniach 300–540 g.', 7],
  ['pierogi-ruskie-mrozone', 'Pierogi ruskie mrożone', 'pierogów ruskich', [], 'Pierogi ruskie mrożone w dużych opakowaniach są tańsze za kilogram niż chłodzone z lady.', 7],
  ['napoj-cytrynowy-gazowany', 'Napój gazowany cytrynowy', 'napoju cytrynowego', [], 'Napoje w butelkach 1,5–2 l są tańsze za litr niż puszki. Sprawdzaj zawartość soku.', 3],
  ['napoj-pomaranczowy-gazowany', 'Napój gazowany pomarańczowy', 'napoju pomarańczowego', [], 'Napoje w butelkach 1,5–2 l są tańsze za litr niż puszki. Sprawdzaj zawartość soku.', 3],
  ['sok-multiwitamina', 'Sok multiwitamina', 'soku multiwitamina', [], 'Sok multiwitamina to mieszanka owoców i warzyw. Porównuj sok tego samego rodzaju.', 3],
  ['nektar-pomaranczowy', 'Nektar pomarańczowy', 'nektaru pomarańczowego', [], 'Nektar ma mniej owoców niż sok 100% i zwykle jest dosładzany.', 3],
  ['piwo-jasne', 'Piwo jasne', 'piwa jasnego', [], 'Piwo jasne w puszkach i butelkach kosztuje podobnie. Porównuj cenę za litr.', 3],
  ['piwo-bezalkoholowe', 'Piwo bezalkoholowe', 'piwa bezalkoholowego', [], 'Piwo 0,0% w puszkach i butelkach kosztuje podobnie. Smakowe i radlery pomijamy.', 3],
  ['energetyk', 'Napój energetyczny', 'napoju energetycznego', [], 'Napoje energetyczne w puszkach 250–500 ml. Porównuj cenę za litr.', 3],
  ['napoj-izotoniczny', 'Napój izotoniczny', 'napoju izotonicznego', [], 'Napoje izotoniczne w butelkach 0,5–0,75 l. Porównuj cenę za litr.', 3],
  ['tonik', 'Tonik', 'toniku', [], 'Tonik klasyczny kosztuje mniej niż wersje smakowe. Porównuj cenę za litr.', 3],
  ['cola-zero', 'Cola Zero', 'coli zero', [], 'Cola bez cukru w butelkach 1,5–2 l. Porównuj cenę za litr.', 3],
  ['napoj-owsiany', 'Napój owsiany', 'napoju owsianego', [], 'Napoje roślinne mają różny skład. Porównuj napoje w opakowaniach 1 l bez dodatków.', 3],
  ['napoj-sojowy', 'Napój sojowy', 'napoju sojowego', [], 'Napoje roślinne mają różny skład. Porównuj napoje w opakowaniach 1 l bez dodatków.', 3],
  ['cebula', 'Cebula', 'cebuli', [], 'Cebula w woreczkach 1–2 kg jest zwykle tańsza za kilogram niż na wagę.', 0],
  ['ogorki-swieze', 'Ogórki świeże', 'ogórków świeżych', [], 'Ceny ogórków zależą od sezonu: najtańsze są latem, zimą ogórki szklarniowe są droższe.', 0],
  ['papryka', 'Papryka świeża', 'papryki świeżej', [], 'Papryka czerwona i żółta jest droższa niż zielona. Porównuj paprykę tego samego koloru.', 0],
  ['cytryny', 'Cytryny', 'cytryn', [], 'Cytryny w siatkach są zwykle tańsze za kilogram niż luzem. Porównuj cenę za kilogram.', 0],
  ['pomarancze', 'Pomarańcze', 'pomarańczy', [], 'Pomarańcze deserowe i do wyciskania kosztują podobnie. Porównuj cenę za kilogram.', 0],
  ['czosnek', 'Czosnek', 'czosnku', [], 'Czosnek kupisz na główki lub w siatce. Porównuj cenę za kilogram.', 0],
  ['kapusta-biala', 'Kapusta biała', 'kapusty białej', [], 'Kapusta biała jest najtańsza jesienią i zimą. Porównuj cenę za kilogram.', 0],
  ['seler-korzeniowy', 'Seler korzeniowy', 'selera korzeniowego', [], 'Seler korzeniowy sprzedawany jest na sztuki lub na wagę. Porównuj cenę za kilogram.', 0],
  ['pieczarki', 'Pieczarki', 'pieczarek', [], 'Pieczarki w tackach 250–500 g kosztują podobnie. Porównuj cenę za kilogram.', 0],
  ['karma-kot-mokra', 'Karma mokra dla kota', 'karmy mokrej dla kota', [], 'Karma w saszetkach i puszkach kosztuje różnie. Porównuj cenę za kilogram i skład, zwłaszcza zawartość mięsa.', 8],
  ['karma-kot-sucha', 'Karma sucha dla kota', 'karmy suchej dla kota', [], 'Karma sucha w większych workach jest tańsza za kilogram. Sprawdzaj zawartość mięsa.', 8],
  ['karma-pies-sucha', 'Karma sucha dla psa', 'karmy suchej dla psa', [], 'Karma sucha w workach 10–15 kg jest tańsza za kilogram. Dopasuj karmę do wielkości psa.', 8],
  ['zwirek-dla-kota', 'Żwirek dla kota', 'żwirku dla kota', [], 'Żwirek bentonitowy zbrylający w workach 5–10 l. Porównuj cenę za litr.', 8],
  ['plyn-do-plukania', 'Płyn do płukania tkanin', 'płynu do płukania', [], 'Płyn do płukania w dużych butelkach jest tańszy za litr. Porównuj stężenie i liczbę prań.', 4],
  ['zel-do-prania', 'Żel do prania', 'żelu do prania', [], 'Żele do prania w dużych butelkach są tańsze za litr. Porównuj też liczbę prań.', 4],
  ['proszek-do-prania', 'Proszek do prania', 'proszku do prania', [], 'Proszek do prania w kartonach jest tańszy za kilogram niż w małych opakowaniach. Sprawdzaj liczbę prań.', 4],
  ['kapsulki-do-zmywarki', 'Kapsułki do zmywarki', 'kapsułek do zmywarki', [], 'Porównuj cenę za kapsułkę. Duże opakowania po 50–100 sztuk są najtańsze.', 4],
  ['reczniki-papierowe', 'Ręczniki papierowe', 'ręczników papierowych', [], 'Porównuj cenę za rolkę, ale też liczbę listków i warstw. Rolki różnią się długością.', 4],
  ['mydlo-w-plynie', 'Mydło w płynie', 'mydła w płynie', [], 'Zapas (uzupełnienie) mydła jest tańszy za litr niż mydło w pojemniku z pompką.', 9],
  ['szampon', 'Szampon do włosów', 'szamponu do włosów', [], 'Szampony do włosów w butelkach 400 ml. Porównuj cenę za litr i rodzaj włosów.', 9],
  ['pasta-do-zebow', 'Pasta do zębów', 'pasty do zębów', [], 'Pasty do zębów w tubkach 75–100 ml. Porównuj cenę za 100 ml i zawartość fluoru.', 9],
  ['worki-na-smieci-60l', 'Worki na śmieci 60 l', 'worków na śmieci 60 l', [], 'Worki 60 l w rolkach po 10–50 sztuk. Porównuj cenę za sztukę i grubość folii.', 4],
  ['plyn-do-wc', 'Płyn do WC', 'płynu do WC', [], 'Żele i płyny do toalet w butelkach 0,75–1 l kosztują inaczej. Porównuj cenę za litr.', 4],
  ['plyn-do-szyb', 'Płyn do mycia szyb', 'płynu do mycia szyb', [], 'Płyn do szyb w butelce z rozpylaczem 0,5–0,75 l. Porównuj cenę za litr.', 4],
  ['zel-pod-prysznic', 'Żel pod prysznic', 'żelu pod prysznic', [], 'Żele pod prysznic w butelkach 400–500 ml. Porównuj cenę za litr, nie za sztukę.', 9],
  ['dezodorant-antyperspirant', 'Dezodorant w sprayu', 'dezodorantu w sprayu', [], 'Dezodoranty w sprayu 150–200 ml. Porównuj cenę za 100 ml.', 9]
].map(([slug, name, gen, ids, tip, cat]) => ({ slug, name, gen, ids, tip, cat }))

// Cadenas cuyas promociones vienen de su propia web o archivo (no de plataformas de reparto).
// Las rebajas de las plataformas de reparto son suyas, no de la cadena: nunca se muestran como promoción de la cadena.
export const PROMO_PROPIA = new Set(['Frisco', 'Stokrotka', 'Carrefour', 'Auchan', 'Dino', 'Aldi', 'Lidl', 'Polomarket', 'Intermarché'])

// Cadenas «Wkrótce»: sin datos suficientes para comparar (sin tienda online o solo la oferta semanal).
// Se quitan del catálogo y de las comparaciones; en Sklepy y Gazetki salen con la etiqueta «Wkrótce» y el enlace a su gazetka oficial.
export const WKROTCE = ['Lidl', 'Aldi', 'Polomarket']

// Cifra única del catálogo total en toda la web (portada, buscador, /produkty/, llms.txt...). Con espacios duros.
// CK-075: ya no se escribe a mano. Sale de katalog/katalog.json (campo «total» de la cabecera, que escribe lector/publicar.mjs: productos únicos,
// no ofertas por cadena) y se redondea HACIA ABAJO al millar, para no anunciar nunca más de lo que hay. No sirve para recuentos por cadena o por categoría.
const totalKatalogu = () => {
  try {
    const f = new URL('./katalog/katalog.json', import.meta.url)
    const fd = openSync(f, 'r'), b = Buffer.alloc(300)
    readSync(fd, b, 0, 300, 0); closeSync(fd)
    const m = /"total":(\d+)/.exec(b.toString('utf8'))
    return m ? +m[1] : JSON.parse(readFileSync(f, 'utf8')).productos.length // sin «total» (archivo antiguo): se cuenta
  } catch { return 0 }
}
export const TOTAL_PRODUKTOW = totalKatalogu()
const NBSP = '\u00a0'
const agrupar = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP)
export const CIFRA_KATALOGU = TOTAL_PRODUKTOW >= 1000 ? `≈${NBSP}${agrupar(Math.floor(TOTAL_PRODUKTOW / 1000) * 1000)}` : `≈${NBSP}${TOTAL_PRODUKTOW ? Math.floor(TOTAL_PRODUKTOW / 100) * 100 || TOTAL_PRODUKTOW : 50000}`
// «≈ 55 000 produktów» (genitivo plural tras una cifra aproximada).
export const PRODUKTOW_KATALOGU = CIFRA_KATALOGU + ' produktów'
