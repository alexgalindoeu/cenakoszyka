// Rutas de las fichas de producto y registro de rutas publicadas (CK-087).
// - calcularRutas: la ÚNICA función que decide la ruta de cada ficha (la usan publicar.mjs y katalog.mjs; no se duplica la lógica).
//   Ruta = produkty/<categoría>/<subcategoría>/<nombre>-<sufijo del id permanente>/. El sufijo sale del id del producto
//   (EAN o «cadena-id»), que no cambia entre publicaciones; lo que sí puede cambiar es el nombre o la categoría.
// - katalog/rutas.json (versionado en git): por id, la última ruta publicada («r») y las rutas anteriores («a»).
//   Si una ruta cambia, la anterior pasa a «a» y la build escribe en ella una página de redirección hacia la nueva
//   (GitHub Pages no tiene redirecciones HTTP: meta refresh 0 + rel=canonical + noindex).
import { createHash } from 'node:crypto'
import { readFileSync, existsSync } from 'node:fs'

export const slugify = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const FICHERO_RUTAS = new URL('../katalog/rutas.json', import.meta.url)

// productos: lista de fichas [nombre, tamaño, cat, sub, unidad, precios, id, ...]; cats: [{ s, subs: [{ s }] }].
// Devuelve Map(ficha → ruta). El orden de la lista decide quién se queda el sufijo corto si dos rutas coinciden.
export function calcularRutas(productos, cats) {
  const usadas = new Set(), rutas = new Map()
  for (const p of productos) {
    const c = cats[p[2]], s = c.subs[p[3]]
    const id = slugify(String(p[6]))
    const base = `produkty/${c.s}/${s.s}/${slugify(p[0]).slice(0, 60).replace(/-$/, '')}-`
    let corto = id.slice(-8), r = base + corto + '/'
    // Si dos productos darían la misma ruta, el sufijo se alarga con más cifras del id y, como último recurso, con un hash del id
    // (nunca con un contador: el contador cambiaría la ruta al cambiar el orden del catálogo).
    while (usadas.has(r)) {
      corto = corto.length < id.length ? id.slice(-(corto.length + 4)) : createHash('sha1').update(id + usadas.size).digest('hex').slice(0, 6)
      r = base + corto + '/'
    }
    usadas.add(r); rutas.set(p, r)
  }
  return rutas
}

// Lee katalog/rutas.json; sin archivo, registro vacío.
export function leerRegistro(url = FICHERO_RUTAS) {
  try { if (existsSync(url)) { const j = JSON.parse(readFileSync(url, 'utf8')); return { v: 1, r: j.r || {}, a: j.a || {} } } } catch { /* registro ilegible: se trata como vacío */ }
  return { v: 1, r: {}, a: {} }
}

// Actualiza el registro con las rutas actuales. En «r» van sin el prefijo «produkty/» (ocupa menos).
// Devuelve { registro, cambiadas } con el nº de fichas cuya ruta cambió respecto a la última publicada.
export function actualizarRegistro(registro, productos, rutas) {
  const r = { ...registro.r }, a = { ...registro.a }
  let cambiadas = 0
  for (const p of productos) {
    const id = String(p[6]), nueva = rutas.get(p).replace(/^produkty\//, '')
    const antes = r[id]
    if (antes && antes !== nueva) { a[id] = [...new Set([...(a[id] || []), antes])]; cambiadas++ }
    if (a[id]) { a[id] = a[id].filter(x => x !== nueva); if (!a[id].length) delete a[id] }
    r[id] = nueva
  }
  return { registro: { v: 1, r, a }, cambiadas }
}

// Redirecciones a generar: [rutaAntigua, rutaNueva] para cada ficha cuyo id sigue en el catálogo.
// Una ruta antigua que hoy es de otra ficha no se redirige (no se pisa una página real).
export function redirecciones(registro, productos, rutas) {
  const actuales = new Map(productos.map(p => [String(p[6]), rutas.get(p)]))
  const enUso = new Set(actuales.values())
  const out = []
  for (const [id, viejas] of Object.entries(registro.a || {})) {
    const nueva = actuales.get(id)
    if (!nueva) continue
    for (const v of viejas) { const antigua = 'produkty/' + v; if (antigua !== nueva && !enUso.has(antigua)) out.push([antigua, nueva]) }
  }
  return out
}
