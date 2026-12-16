// Pruebas rápidas de la sección Poradniki (no importa katalog.mjs, que tarda minutos).
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { markdownAHtml, parsearFrontmatter } from './markdown.mjs'
import { construirSeccion, leerArticulos } from './poradniki.mjs'
import { crearBloques } from './poradniki-bloques.mjs'

// Markdown
const m = markdownAHtml('# T\n\n**a** *b* <script>x</script> [l](https://e.com)\n\n- x\n  - y\n\n| A | B |\n| - | -: |\n| 1 | 2 |\n\n> q\n\n<!-- c -->')
assert.match(m.html, /<h2 id="t">T<\/h2>/); assert.match(m.html, /<strong>a<\/strong> <em>b<\/em>/)
assert.ok(!m.html.includes('<script>')); assert.match(m.html, /rel="noopener nofollow"/); assert.match(m.html, /<ul><li>x\n<ul><li>y/)
assert.match(m.html, /<table class="kt">/); assert.match(m.html, /<blockquote>/); assert.ok(!m.html.includes('c --'))
assert.throws(() => markdownAHtml('[x](javascript:alert(1))'))
assert.throws(() => markdownAHtml('{{ceny x}}'))
assert.deepEqual(parsearFrontmatter('---\na: "b"\nl: [x, y]\nz: true\n---\ncuerpo').datos, { a: 'b', l: ['x', 'y'], z: true })

// Shortcodes con catálogo de mentira
const K = { fecha: '2026-12-13', cadenas: [{ n: 'Lidl' }, { n: 'Żabka' }], cats: [{ s: 'spizarnia', n: 'Spiżarnia' }],
  basicos: [{ slug: 'mleko', nombre: 'Mleko', gen: 'mleka', unidad: 'l', cadenas: { 0: [200, 'M1', 200, 1], 1: [300, 'M2', 300, 0] } }],
  productos: [['Mleko', '', 0, 0, 'l', { 0: [200, 200, 300, ''], 1: [300, 300, 300, ''] }]] }
const usos = { cadenas: new Set(), productos: new Set(), vivo: false }
const b = crearBloques({ K, home: '../', usos, rutaProducto: () => 'produkty/x/', storePath: n => 'sklepy/' + n + '/' })
assert.match(b('ceny mleko'), /2,00 zł\/l/); assert.match(b('ranking'), /1 z 1/); assert.match(b('promocje Lidl'), /−33%/); assert.match(b('najtaniej zabka'), /Brak|nie ma produktów/)
assert.ok(usos.vivo && usos.productos.has('mleko') && usos.cadenas.has('Lidl'))
assert.throws(() => b('ceny nope')); assert.throws(() => b('foo'))

// Sección: los borradores no salen; RSS válido
const dir = './poradniki/articulos/'
const raws = leerArticulos(dir)
const s = construirSeccion({ raws, hoy: '2026-12-13', K: null, existeImagen: n => existsSync('./poradniki/img/' + n) })
assert.ok(s.borradores.length >= 3) // las guías migradas quedan en borrador hasta revisar sus cifras
const blob = JSON.stringify(s.pages) + s.feedXml + JSON.stringify(s.sitemap)
assert.ok(!blob.includes('reduflacja-wyjasniona') && !blob.includes('gdzie-najtaniej-kupisz-mleko') && !blob.includes('biedronka-promocje-tygodnia'))
const etiquetas = [...s.feedXml.matchAll(/<(\/?)([\w:]+)[^>]*?(\/?)>/g)].filter(t => !t[0].startsWith('<?'))
const pila = []
for (const [, cierra, nombre, auto] of etiquetas) { if (auto) continue; if (cierra) assert.equal(pila.pop(), nombre); else pila.push(nombre) }
assert.equal(pila.length, 0); assert.match(s.feedXml, /<rss version="2.0"/)
assert.equal((s.feedXml.match(/<item>/g) || []).length, s.publicados.length)
for (const p of s.pages) { assert.ok(p.title.length <= 60, p.title); assert.ok(p.description.length <= 160, p.path); assert.ok(p.path.endsWith('/')) }
// CK-076/077: se parsea de verdad cada bloque JSON-LD de TODAS las páginas de poradniki y se exigen sus campos; si no hay artículos, la prueba falla (no pasa en vacío).
{
  const URL_ABS = /^https:\/\/cenakoszyka\.pl\//
  let bloques = 0, articulos = 0, migas = 0
  // Hoy (2026-12-13) todos los artículos reales son borradores o programados y no generan páginas: se construyen los que se pueden generar sin catálogo, ya publicados.
  const sueltos = raws.map(r => ({ ...r, datos: { ...r.datos, borrador: false, fecha: '2026-12-01' } })).filter(r => { try { construirSeccion({ raws: [r], hoy: '2026-12-15', K: null, existeImagen: () => true }); return true } catch { return false } })
  const real = construirSeccion({ raws: sueltos, hoy: '2026-12-15', K: null, existeImagen: () => true })
  const hayArticulos = real.pages.filter(p => p.ogType === 'article')
  assert.ok(hayArticulos.length > 0, 'CK-076: no hay ningún artículo publicado que comprobar')
  for (const p of real.pages) {
    const lds = [...p.head.matchAll(/ld\+json">(.*?)<\/script>/g)].map(m => JSON.parse(m[1].replaceAll('\\u003c', '<')))
    if (p.ogType === 'article') assert.ok(lds.some(l => /Article$/.test(l['@type'])) && lds.some(l => l['@type'] === 'BreadcrumbList'), `${p.path}: un artículo debe llevar Article y BreadcrumbList`)
    for (const l of lds) {
      bloques++
      assert.equal(l['@context'], 'https://schema.org', p.path)
      if (/Article$/.test(l['@type'])) {
        articulos++
        for (const k of ['headline', 'datePublished', 'dateModified', 'description']) assert.ok(typeof l[k] === 'string' && l[k].length > 0, `${p.path}: Article sin ${k}`)
        assert.ok(l.headline.length <= 110, p.path)
        assert.match(l.datePublished, /^\d{4}-\d{2}-\d{2}/, p.path)
        assert.ok(l.author?.name && l.publisher?.name && l.publisher?.logo?.url, `${p.path}: Article sin autor o editor`)
        assert.match(l.mainEntityOfPage?.['@id'] || '', URL_ABS, p.path)
        assert.ok(Array.isArray(l.image) && l.image.length > 0 && l.image.every(i => URL_ABS.test(i)), `${p.path}: imagen`)
      } else if (l['@type'] === 'BreadcrumbList') {
        migas++
        assert.ok(l.itemListElement.length >= 2, p.path)
        l.itemListElement.forEach((it, i) => { assert.equal(it.position, i + 1, p.path); assert.ok(it.name && URL_ABS.test(it.item), `${p.path}: miga ${i + 1}`) })
      } else assert.fail(`${p.path}: tipo JSON-LD inesperado ${l['@type']}`)
    }
  }
  assert.ok(bloques >= hayArticulos.length * 2 && articulos === hayArticulos.length && migas >= hayArticulos.length, `JSON-LD de poradniki: ${bloques} bloques, ${articulos} artículos, ${migas} migas`)
}
// Con vista previa sí aparecen
const v = construirSeccion({ raws: raws.filter(r => r.datos.borrador !== true), hoy: '2026-12-13', K: null, existeImagen: () => true })
assert.equal(v.articulos.length, v.publicados.length)
// Slug repetido y programados
assert.throws(() => construirSeccion({ raws: [raws[0], raws[0]], hoy: '2026-12-13' }), /repetido/)
const fut = construirSeccion({ raws: raws.filter(r => r.datos.borrador !== true), hoy: '2020-01-01', K: null, existeImagen: () => true })
assert.equal(fut.publicados.length, 0)
console.log('test-poradniki OK:', s.pages.length, 'páginas,', s.publicados.length, 'publicados,', s.borradores.length, 'borradores')
