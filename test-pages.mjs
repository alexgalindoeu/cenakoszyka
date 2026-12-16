import './build.mjs'
import {pages} from './pages.mjs'
import catalog from './data.js'
import {SECTION_COUNT} from './sections.mjs'
import {PORADNIKI_COUNT} from './poradniki-sitio.mjs'
import {GAZETKI_COUNT} from './gazetki.mjs'
import {AFILIADOS_COUNT} from './afiliados.mjs'
import {LANZADO,esNoindexSiempre} from './seo.mjs'
import assert from 'node:assert/strict'
import {readFile,access,readdir} from 'node:fs/promises'
const {products}=catalog
assert.equal(new Set(products.map(p=>p[9])).size,products.length)
for(const [c,repo] of [[1,'cenakoszyka']]){
 const base='./dist'+'/'
 const paths=pages(),titles=new Set()
 // Informativas (6: jak-to-dziala, pytania, o-serwisie, prywatnosc, regulamin, cookies) + secciones (sklepy, ceny, catálogo) + buscador, lista y zonas (3). La portada va aparte.
 assert.equal(paths.size,6+SECTION_COUNT+3+PORADNIKI_COUNT+GAZETKI_COUNT+AFILIADOS_COUNT())
 for(const route of ['',...paths.keys()]){
  const html=await readFile(base+route+'index.html','utf8')
  // Antes del lanzamiento todo es noindex; después, solo szukaj/ y lista/ (ver seo.mjs).
  if(!LANZADO||esNoindexSiempre(route))assert.match(html,/name="robots" content="noindex/)
  else assert.doesNotMatch(html,/name="robots"/)
  assert.match(html,/<link rel="canonical" href="https:\/\/cenakoszyka\.pl\//)
  assert.ok(html.includes('lang="'+(c?'pl':'fr')+'"'))
  const title=html.match(/<title>(.*?)<\/title>/)[1]
  assert.ok(!titles.has(title),title)
  titles.add(title)
  for(const [,link] of html.matchAll(/(?:href|src)="([^"]*)"/g)){
   if(/^(https?|mailto):/.test(link))continue // enlaces externos (fuentes y licencias) y correo de contacto
   const target=new URL(link,'https://test.local/site/'+route).pathname
   assert.ok(target.startsWith('/site/'))
   await access(base+target.slice(6)+(target.endsWith('/')?'index.html':''))
  }
 }
 assert.ok(!(await readdir(base,{recursive:true})).some(p=>/\.json$|\.listas|observations/.test(p)))
 console.log(repo,titles.size)
}
