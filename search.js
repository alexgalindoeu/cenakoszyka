/* Motor de búsqueda de Cena Koszyka.
 * Sin dependencias. Se carga en el navegador (global createSearch) y en Node (module.exports) para las pruebas.
 * Qué resuelve:
 *  - Caracteres polacos: «maslo» encuentra «masło» y al revés (plegado letra a letra, conserva posiciones para resaltar).
 *  - Declinaciones y plurales: diccionario de formas frecuentes + un recortador de sufijos para el resto.
 *  - Sinónimos: «kartofle» y «pyry» = «ziemniaki», «bez gazu» = «niegazowana».
 *  - Errores ortográficos: distancia de edición acotada (1 error hasta 6 letras, 2 desde 7) y prefijos aproximados.
 *  - Formatos: «1,5%», «1,5 l», «500 g», «10 szt.» se interpretan como restricciones, no como texto.
 *  - Tipos de resultado: rodzaje produktów (grupos de equivalencias), produkty konkretne, kategorie y marki.
 */
;(function () {
  'use strict'

  // ---------- Plegado de caracteres (una letra entra, una letra sale) ----------
  const FOLD = { 'ą': 'a', 'ć': 'c', 'ę': 'e', 'ł': 'l', 'ń': 'n', 'ó': 'o', 'ś': 's', 'ź': 'z', 'ż': 'z', 'œ': 'o', 'æ': 'a', 'ß': 's' }
  function foldChar(ch) {
    const low = ch.toLowerCase()
    if (FOLD[low] !== undefined) return FOLD[low]
    const base = low.normalize('NFD')[0]
    return base && base.length === 1 ? base : low
  }
  function fold(s) { let out = ''; for (const ch of String(s)) out += foldChar(ch); return out }

  // ---------- Léxico polaco: lema, formas (declinación) y sinónimos ----------
  // Todas las palabras se escriben ya plegadas (sin diacríticos).
  const LEXICON = [
    { lemma: 'mleko', forms: ['mleka', 'mlekiem', 'mleku', 'mlek', 'mleczko'] },
    { lemma: 'jajo', forms: ['jaja', 'jaj', 'jajami', 'jajach', 'jajem'], syn: ['jajko', 'jajka', 'jajek', 'jajkami', 'jajeczka', 'jajeczko'] },
    { lemma: 'ziemniak', forms: ['ziemniaki', 'ziemniakow', 'ziemniakami', 'ziemniaczki', 'ziemniaka'], syn: ['kartofel', 'kartofle', 'kartofli', 'kartoflami', 'pyry', 'pyra', 'pyrki', 'grule', 'grula'] },
    { lemma: 'maslo', forms: ['masla', 'masle', 'maslem', 'maselko', 'maselka'] },
    { lemma: 'woda', forms: ['wody', 'wode', 'wod', 'wodzie', 'wodami', 'wodach'] },
    { lemma: 'niegazowana', forms: ['niegazowane', 'niegazowanej', 'niegazowany', 'niegazowanych'], syn: ['bezgazowa', 'bezgazowe', 'still'] },
    { lemma: 'gazowana', forms: ['gazowane', 'gazowanej', 'gazowany', 'gazowanych'], syn: ['musujaca', 'musujace', 'gazowka'] },
    { lemma: 'jogurt', forms: ['jogurty', 'jogurtu', 'jogurtow', 'jogurcik', 'jogurtem'], syn: ['yogurt', 'jogurtowy'] },
    { lemma: 'naturalny', forms: ['naturalne', 'naturalna', 'naturalnego', 'naturalnej', 'naturalnych'], syn: ['bialy', 'biale'] },
    { lemma: 'makaron', forms: ['makarony', 'makaronu', 'makaronow', 'makaronem'] },
    { lemma: 'spaghetti', forms: ['spagetti', 'spaghetii', 'szpagetti', 'spageti', 'spaghettti'] },
    { lemma: 'pomidor', forms: ['pomidory', 'pomidorow', 'pomidorki', 'pomidorek', 'pomidora'] },
    { lemma: 'banan', forms: ['banany', 'bananow', 'banana', 'bananami'] },
    { lemma: 'jablko', forms: ['jablka', 'jablek', 'jabluszka', 'jablkami'] },
    { lemma: 'marchew', forms: ['marchewka', 'marchewki', 'marchwi', 'marchewek'] },
    { lemma: 'ogorek', forms: ['ogorki', 'ogorkow', 'ogorka'] },
    { lemma: 'pomarancza', forms: ['pomarancze', 'pomaranczy', 'pomaranczowy', 'pomaranczowe'] },
    { lemma: 'brokul', forms: ['brokuly', 'brokulow', 'brokula'] },
    { lemma: 'awokado', forms: ['avocado'] },
    { lemma: 'ser', forms: ['sery', 'sera', 'serow', 'serek', 'serki'] },
    { lemma: 'smietanka', forms: ['smietanki', 'smietana', 'smietany', 'smietanke'] },
    { lemma: 'ryz', forms: ['ryzu', 'ryzem'] },
    { lemma: 'maka', forms: ['maki', 'make', 'maka'] },
    { lemma: 'cukier', forms: ['cukru', 'cukrem'] },
    { lemma: 'platki', forms: ['platkow', 'platek'] },
    { lemma: 'owsiane', forms: ['owsiany', 'owsianych', 'owsianka', 'owsianki'] },
    { lemma: 'kawa', forms: ['kawy', 'kawe', 'kawka'] },
    { lemma: 'herbata', forms: ['herbaty', 'herbate', 'herbatka', 'herbatki'] },
    { lemma: 'sok', forms: ['soki', 'soku', 'sokow'] },
    { lemma: 'chleb', forms: ['chleba', 'chlebek'], syn: ['pieczywo'] },
    { lemma: 'tostowy', forms: ['tostowe', 'tosty', 'tost'] },
    { lemma: 'oliwa', forms: ['oliwy', 'oliwe', 'oliwka'] },
    { lemma: 'tunczyk', forms: ['tunczyka', 'tunczyki'] },
    { lemma: 'papier', forms: ['papieru'] },
    { lemma: 'toaletowy', forms: ['toaletowego', 'toaletowe'], syn: ['wc'] },
    { lemma: 'mydlo', forms: ['mydla', 'mydel', 'mydelko'] },
    { lemma: 'worek', forms: ['worki', 'workow', 'workami'] },
    { lemma: 'smieci', forms: ['smiecie', 'smieciowe'] },
    { lemma: 'gabka', forms: ['gabki', 'gabek', 'zmywak', 'zmywaki'] },
    { lemma: 'kapsulka', forms: ['kapsulki', 'kapsulek'] },
    { lemma: 'pranie', forms: ['prania', 'proszek'] },
    { lemma: 'plyn', forms: ['plynu', 'plyny', 'plynie'] },
    { lemma: 'naczynia', forms: ['naczyn'] },
    { lemma: 'cola', forms: ['coli', 'cole'], syn: ['koka', 'kola'] },
    { lemma: 'pelnotluste', forms: ['pelnotlusty', 'pelnotlustego', 'pelne', 'pelny'], syn: ['tluste'] },
    { lemma: 'odtluszczone', forms: ['chude', 'chudy'] },
    { lemma: 'wybieg', forms: ['wybiegu', 'wolnowybiegowe', 'wolnego', 'wolny'] },
    { lemma: 'krem', forms: ['kremu', 'kremy'] },
    { lemma: 'czekolada', forms: ['czekolady', 'kakaowy', 'kakaowe', 'kakao'] },
    { lemma: 'mozzarella', forms: ['mozarella', 'mozzarelli', 'mocarella'] },
    { lemma: 'gouda', forms: ['goudy'] },
    { lemma: 'basmati', forms: [] },
    { lemma: 'nabial', forms: ['nabialu', 'mleczne', 'mleczny'] },
    { lemma: 'warzywo', forms: ['warzywa', 'warzyw'] },
    { lemma: 'owoc', forms: ['owoce', 'owocow'] },
    { lemma: 'napoj', forms: ['napoje', 'napojow', 'picie'] },
    { lemma: 'chemia', forms: ['chemii', 'czystosci', 'sprzatanie'] }
  ]
  const LEMMA = new Map()   // forma -> lema
  const SYN = new Set()     // formas que son sinónimos (no simples declinaciones)
  for (const e of LEXICON) {
    LEMMA.set(e.lemma, e.lemma)
    for (const f of e.forms || []) LEMMA.set(f, e.lemma)
    for (const f of e.syn || []) { LEMMA.set(f, e.lemma); SYN.add(f) }
  }
  const VOCAB = [...LEMMA.keys()]

  // Frases que se reescriben antes de trocear la consulta.
  const PHRASES = [
    [/\bbez gazu\b/g, 'niegazowana'], [/\bz gazem\b/g, 'gazowana'],
    [/\bwolny wybieg\b/g, 'wybieg'], [/\bpol ?tluste\b/g, 'polotluste']
  ]
  const STOP = new Set(['z', 'w', 'i', 'na', 'do', 'po', 'dla', 'oraz', 'nr', 'o', 'od', 'ze', 'we', 'a'])
  const SUFFIXES = ['owie', 'ami', 'ach', 'ego', 'emu', 'ych', 'ymi', 'ow', 'om', 'em', 'ie', 'ej', 'ym', 'a', 'e', 'i', 'o', 'u', 'y']
  function lemma(w) {
    if (LEMMA.has(w)) return LEMMA.get(w)
    if (w.length < 5 || /\d/.test(w)) return w
    for (const s of SUFFIXES) if (w.endsWith(s) && w.length - s.length >= 4) return w.slice(0, -s.length)
    return w
  }

  // Unidades de formato. Valor base: litros, kilos o unidades.
  const UNITS = {
    l: ['l', 1], litr: ['l', 1], litry: ['l', 1], litrow: ['l', 1], litra: ['l', 1], ml: ['l', 0.001], cl: ['l', 0.01],
    kg: ['kg', 1], kilo: ['kg', 1], kilogram: ['kg', 1], kilogramy: ['kg', 1], g: ['kg', 0.001], gr: ['kg', 0.001], gram: ['kg', 0.001], gramow: ['kg', 0.001], dag: ['kg', 0.01],
    szt: ['u', 1], sztuk: ['u', 1], sztuki: ['u', 1], sztuka: ['u', 1], pak: ['u', 1], rolek: ['u', 1], rolki: ['u', 1], kapsulek: ['u', 1], torebek: ['u', 1]
  }

  // Trocea un texto conservando posiciones del original (para resaltar).
  function tokens(text) {
    const out = []
    const re = /(\d+(?:[.,]\d+)?)|([\p{L}]+)|(%)/gu
    let m
    while ((m = re.exec(text))) {
      if (m[1]) out.push({ type: 'num', v: parseFloat(m[1].replace(',', '.')), start: m.index, end: m.index + m[1].length })
      else if (m[2]) { const f = fold(m[2]); out.push({ type: 'word', f, lem: lemma(f), start: m.index, end: m.index + m[2].length }) }
      else out.push({ type: 'pct', start: m.index, end: m.index + 1 })
    }
    return out
  }

  // Convierte números seguidos de % o de unidad en restricciones.
  function analyze(raw) {
    let text = fold(String(raw || '')).replace(/(\d)\s*x\s*(\d)/g, '$1 x $2')
    for (const [re, rep] of PHRASES) text = text.replace(re, rep)
    const toks = tokens(text)
    const words = [], pcts = [], qtys = [], nums = [], dims = []
    for (let k = 0; k < toks.length; k++) {
      const t = toks[k], next = toks[k + 1]
      if (t.type === 'num') {
        if (next && next.type === 'pct') { pcts.push(t.v); k++; continue }
        if (next && next.type === 'word' && UNITS[next.f]) { const [dim, f] = UNITS[next.f]; qtys.push({ dim, v: +(t.v * f).toFixed(4) }); k++; continue }
        nums.push(t.v); continue
      }
      if (t.type === 'word') {
        if (UNITS[t.f] && !LEMMA.has(t.f)) { if (t.f.length > 1 && toks.length > 1) dims.push(UNITS[t.f][0]); continue }
        if (STOP.has(t.f) && toks.length > 1) continue
        words.push(t)
      }
    }
    // Solo la última palabra se completa como prefijo (si no hay espacio al final).
    const open = !/\s$/.test(String(raw || ''))
    words.forEach((w, k) => { w.last = open && k === words.length - 1 && toks[toks.length - 1] === w })
    // «półtłuste» no aparece en los nombres: equivale a 1,5–2 %.
    const pIdx = words.findIndex(w => w.f === 'polotluste')
    if (pIdx >= 0) { words.splice(pIdx, 1); pcts.push(-1) }
    return { words, pcts, qtys, nums, dims, empty: !words.length && !pcts.length && !qtys.length && !nums.length && !dims.length }
  }

  // Distancia de edición con transposiciones, cortada en max.
  function distance(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1
    let prev2 = null, prev = Array.from({ length: b.length + 1 }, (_, j) => j)
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let best = i
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1
        let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost)
        if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1)
        cur.push(v); if (v < best) best = v
      }
      if (best > max) return max + 1
      prev2 = prev; prev = cur
    }
    return prev[b.length]
  }
  const allowed = n => (n >= 7 ? 2 : n >= 4 ? 1 : 0)

  // Precalcula, para cada palabra de la consulta, lemas alcanzables por prefijo o por error.
  function expand(w) {
    const viaPrefix = new Set(), viaFuzzy = new Map()
    if (w.last && w.f.length >= 3) for (const v of VOCAB) if (v.startsWith(w.f)) viaPrefix.add(LEMMA.get(v))
    const max = allowed(w.f.length)
    if (max && !LEMMA.has(w.f)) for (const v of VOCAB) {
      const d = distance(w.f, v, max)
      if (d <= max && (!viaFuzzy.has(LEMMA.get(v)) || viaFuzzy.get(LEMMA.get(v)).d > d)) viaFuzzy.set(LEMMA.get(v), { d, word: v })
    }
    return { viaPrefix, viaFuzzy, max, memo: new Map() }
  }

  // Relación entre una palabra de la consulta y un token, sin pesos. Se memoriza por texto del token.
  function relate(w, ex, tok) {
    if (tok.f === w.f) return { score: 1, kind: 'exact' }
    if (tok.lem === w.lem && w.lem.length >= 3) return { score: 0.93, kind: SYN.has(w.f) ? 'synonym' : 'form' }
    if (w.last && tok.f.startsWith(w.f)) return { score: w.f.length >= 2 ? 0.86 : 0.55, kind: 'prefix' }
    if (w.last && ex.viaPrefix.has(tok.lem)) return { score: 0.8, kind: 'prefix-lex' }
    if (ex.viaFuzzy.has(tok.lem)) { const z = ex.viaFuzzy.get(tok.lem); return { score: 0.74 - 0.08 * z.d, kind: 'fuzzy', fix: z.word } }
    if (ex.max) {
      const d = distance(w.f, tok.f, ex.max)
      if (d <= ex.max) return { score: 0.72 - 0.08 * d, kind: 'fuzzy' }
      if (w.last && w.f.length >= 4 && tok.f.length > w.f.length && distance(w.f, tok.f.slice(0, w.f.length), 1) <= 1) return { score: 0.58, kind: 'fuzzy-prefix' }
    }
    return null
  }
  // Mejor coincidencia de una palabra de la consulta con los tokens de una entrada.
  function bestMatch(w, ex, toks) {
    let best = null
    for (const tok of toks) {
      if (tok.type !== 'word') continue
      let r = ex.memo.get(tok.f)
      if (r === undefined) { r = relate(w, ex, tok); ex.memo.set(tok.f, r) }
      if (r && (!best || r.score * tok.weight > best.score * best.tok.weight)) best = { ...r, tok }
    }
    return best
  }

  const near = (a, b) => Math.abs(a - b) < 0.0051 * Math.max(1, Math.abs(b))

  function passes(entry, q) {
    for (const p of q.pcts) {
      if (p === -1) { if (!entry.pcts.some(v => v >= 1.5 && v <= 2)) return false }
      else if (!entry.pcts.some(v => near(v, p))) return false
    }
    for (const x of q.qtys) if (!entry.qtys.some(y => y.dim === x.dim && near(y.v, x.v))) return false
    for (const d of q.dims) if (!entry.qtys.some(y => y.dim === d)) return false
    for (const n of q.nums) if (!entry.nums.some(v => near(v, n)) && !entry.pcts.some(v => near(v, n)) && !entry.qtys.some(y => near(y.v, n) || near(y.v * 1000, n))) return false
    return true
  }

  function score(entry, q, exps) {
    if (!passes(entry, q)) return null
    if (!q.words.length) return entry.kind === 'product' || entry.kind === 'generic' ? { score: 0.5, hits: [] } : null
    let total = 0; const hits = []
    for (let k = 0; k < q.words.length; k++) {
      const m = bestMatch(q.words[k], exps[k], entry.toks)
      if (!m) return null
      total += m.score * m.tok.weight
      hits.push({ word: q.words[k], ...m })
    }
    let s = total / q.words.length
    if (hits[0].tok.field === 'name' && hits[0].tok.pos === 0) s += 0.06 // empieza por lo buscado
    if (hits.every(h => h.tok.field === 'name')) s += 0.03
    return { score: +s.toFixed(4), hits }
  }

  function percentsIn(text) {
    const out = []
    for (const m of fold(text).matchAll(/(\d+(?:[.,]\d+)?)\s*%/g)) out.push(parseFloat(m[1].replace(',', '.')))
    if (/pelnotlust/.test(fold(text))) out.push(3.2, 3.5) // leche entera habitual en Polonia
    return out
  }
  function field(text, name, weight) {
    let pos = 0
    return tokens(text || '').map(t => ({ ...t, field: name, weight, pos: t.type === 'word' ? pos++ : -1 }))
  }

  /**
   * opts: { products, groups, categories:[{name, keywords:[]}], country (índice de idioma en products), hiddenBrands:[] }
   */
  function createSearch(opts) {
    const c = opts.country ?? 1
    const hidden = new Set((opts.hiddenBrands || []).map(fold))
    const entries = []
    const cats = opts.categories || []
    opts.products.forEach((p, i) => {
      const group = (opts.groups || []).find(g => g.ids.includes(i))
      const cat = cats[p[3]]
      const qty = { dim: p[5], v: p[4] }
      entries.push({
        kind: 'product', ref: i, label: p[c], brand: p[2], cat: p[3],
        toks: [
          ...field(p[c], 'name', 1),
          ...field(p[2], 'brand', 0.95),
          ...(group ? field(group.names[c] + ' ' + group.family[c], 'group', 0.75) : []),
          ...(cat ? field(cat.name + ' ' + (cat.keywords || []).join(' '), 'category', 0.5) : [])
        ],
        pcts: percentsIn(p[c]), qtys: [qty],
        nums: tokens(p[c]).filter(t => t.type === 'num').map(t => t.v)
      })
    })
    ;(opts.groups || []).forEach((g, k) => {
      const first = opts.products[g.ids[0]], cat = cats[first[3]]
      entries.push({
        kind: 'generic', ref: k, label: g.names[c], cat: first[3],
        toks: [...field(g.names[c], 'name', 1), ...field(g.family[c], 'group', 0.9), ...(cat ? field(cat.name + ' ' + (cat.keywords || []).join(' '), 'category', 0.5) : [])],
        pcts: percentsIn(g.names[c]), qtys: g.ids.map(i => ({ dim: opts.products[i][5], v: opts.products[i][4] })),
        nums: tokens(g.names[c]).filter(t => t.type === 'num').map(t => t.v)
      })
    })
    cats.forEach((cat, k) => entries.push({ kind: 'category', ref: k, label: cat.name, toks: [...field(cat.name, 'name', 1), ...field((cat.keywords || []).join(' '), 'group', 0.85)], pcts: [], qtys: [], nums: [] }))
    const brands = new Map()
    opts.products.forEach((p, i) => { if (p[2] && !hidden.has(fold(p[2]))) { if (!brands.has(p[2])) brands.set(p[2], []); brands.get(p[2]).push(i) } })
    for (const [b, ids] of brands) entries.push({ kind: 'brand', ref: b, label: b, ids, toks: field(b, 'name', 1), pcts: [], qtys: [], nums: [] })

    const cache = new Map()
    function search(raw) {
      const key = String(raw || '')
      if (cache.has(key)) return cache.get(key)
      const res = run(key)
      cache.set(key, res)
      if (cache.size > 200) cache.delete(cache.keys().next().value)
      return res
    }
    function run(raw) {
      const q = analyze(raw)
      const res = { query: String(raw || ''), analysis: q, products: [], generics: [], categories: [], brands: [], corrected: null, synonyms: [] }
      if (q.empty) return res
      const exps = q.words.map(expand)
      const fixes = new Map(), syns = new Map()
      for (const e of entries) {
        const r = score(e, q, exps)
        if (!r) continue
        const hl = r.hits.filter(h => h.tok.field === 'name').map(h => [h.tok.start, h.kind === 'prefix' ? h.tok.start + h.word.f.length : h.tok.end])
        // Resalta también los números pedidos («1,5%» en «Mleko UHT 1,5%»).
        const wanted = [...q.pcts, ...q.nums]
        if (wanted.length) {
          const nt = e.toks.filter(t => t.field === 'name')
          nt.forEach((t, k) => { if (t.type === 'num' && wanted.some(v => near(t.v, v))) hl.push([t.start, nt[k + 1] && nt[k + 1].type === 'pct' ? nt[k + 1].end : t.end]) })
        }
        const item = { kind: e.kind, ref: e.ref, label: e.label, score: r.score, hl, via: r.hits.map(h => h.tok.field) }
        ;({ product: res.products, generic: res.generics, category: res.categories, brand: res.brands })[e.kind].push(item)
        for (const h of r.hits) {
          const surface = e.label && h.tok.field === 'name' ? e.label.slice(h.tok.start, h.tok.end) : null
          if ((h.kind === 'fuzzy' || h.kind === 'fuzzy-prefix') && !fixes.has(h.word.f)) fixes.set(h.word.f, h.fix || (surface || h.tok.f).toLowerCase())
          if (h.kind === 'synonym' && surface && !syns.has(h.word.f)) syns.set(h.word.f, surface.toLowerCase())
        }
      }
      // Especificidad: si una palabra ya coincide con el nombre de alguna referencia,
      // no se muestran las que solo coinciden por el nombre de su categoría («jaja» ⊂ «Nabiał i jaja»).
      for (const k of ['products', 'generics']) {
        const list = res[k]
        q.words.forEach((_, w) => {
          if (list.some(x => x.via[w] !== 'category')) res[k] = res[k].filter(x => x.via[w] !== 'category')
        })
      }
      const order = (a, b) => b.score - a.score || a.label.localeCompare(b.label, 'pl')
      for (const k of ['products', 'generics', 'categories', 'brands']) res[k].sort(order)
      // Una entrada exacta gana a las aproximadas: si hay coincidencias exactas no se sugieren correcciones.
      if (fixes.size) res.corrected = q.words.map(w => fixes.get(w.f) || w.f).join(' ')
      res.synonyms = [...syns]
      return res
    }
    return { search, analyze, entries }
  }

  const api = { createSearch, fold, lemma, analyze, distance }
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else Object.assign(globalThis, { createSearch, searchFold: fold })
})()
