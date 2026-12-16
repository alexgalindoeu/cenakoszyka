// Pruebas del buscador polaco: node test-search.mjs
import assert from 'node:assert/strict'
import catalog from './data.js'
import engine from './search.js'
import config from './search-config.js'
const {CATEGORIES}=config
const {products,groups}=catalog
const s=engine.createSearch({products,groups,categories:CATEGORIES,country:1,hiddenBrands:['Démo']})
const names=r=>r.products.map(x=>products[x.ref][1])
const keys=r=>r.products.map(x=>products[x.ref][9])
const has=(r,key)=>keys(r).includes(key)
let n=0;const t=(title,fn)=>{fn();n++;console.log('ok',title)}

t('mleko: todas las leches y los dos tipos genéricos',()=>{
 const r=s.search('mleko')
 assert.deepEqual(new Set(keys(r)),new Set(['demo-001','demo-017','demo-041','demo-042']))
 assert.equal(r.generics.length,2)
})
t('mleko 1,5%: solo la semidesnatada',()=>{
 for(const q of ['mleko 1,5%','mleko 1.5%','mleko 1,5 %','Mleko 1,5']){
  const r=s.search(q)
  assert.deepEqual(new Set(keys(r)),new Set(['demo-001','demo-041']),q)
  assert.deepEqual(r.generics.map(g=>g.label),['Mleko UHT 1,5%'],q)
 }
})
t('mleko 3,2% y pełne: la entera',()=>{
 assert.deepEqual(new Set(keys(s.search('mleko 3,2%'))),new Set(['demo-017','demo-042']))
 assert.deepEqual(new Set(keys(s.search('mleko pełne'))),new Set(['demo-017','demo-042']))
})
t('jajka y declinaciones → jaja',()=>{
 for(const q of ['jajka','jajko','jaja','jajek','JAJA z wolnego wybiegu','jaja wolny wybieg'])assert.deepEqual(new Set(keys(s.search(q))),new Set(['demo-002','demo-043']),q)
 assert.deepEqual(s.search('jajka').synonyms,[['jajka','jaja']])
})
t('ziemniaki, kartofle, pyry, ziemniaków',()=>{
 for(const q of ['ziemniaki','kartofle','pyry','ziemniaków','ziemniak','kartofel'])assert.deepEqual(keys(s.search(q)),['demo-009'],q)
 assert.deepEqual(s.search('kartofle').synonyms,[['kartofle','ziemniaki']])
})
t('masło con y sin tilde',()=>{
 for(const q of ['masło','maslo','MASŁO','masła','masełko'])assert.deepEqual(keys(s.search(q)),['demo-005'],q)
})
t('woda niegazowana no devuelve la gaseosa',()=>{
 for(const q of ['woda niegazowana','woda bez gazu','niegazowana','woda niegaz'])assert.deepEqual(new Set(keys(s.search(q))),new Set(['demo-029','demo-046']),q)
 assert.deepEqual(keys(s.search('woda gazowana')),['demo-030'])
 assert.deepEqual(keys(s.search('woda z gazem')),['demo-030'])
 assert.equal(s.search('woda').products.length,3)
})
t('errores ortográficos',()=>{
 for(const [q,key] of [['mlko','demo-001'],['ziemnaiki','demo-009'],['kartofl','demo-009'],['jogrt','demo-015'],['spagetti','demo-003'],['pomidroy','demo-006'],['banay','demo-007'],['brokół','demo-014'],['herbta','demo-034']]){
  assert.ok(has(s.search(q),key),q+' → '+names(s.search(q)))
 }
 assert.equal(s.search('ziemnaiki').corrected,'ziemniaki')
})
t('autocompletado por prefijo',()=>{
 assert.ok(has(s.search('mle'),'demo-001'))
 assert.ok(has(s.search('ziem'),'demo-009'))
 assert.ok(has(s.search('kartof'),'demo-009'))
 assert.ok(has(s.search('woda niegaz'),'demo-029'))
 assert.equal(s.search('mleko ').products.length,4)
})
t('marca, categoría y formato',()=>{
 assert.deepEqual(keys(s.search('barilla')),['demo-003'])
 assert.deepEqual(s.search('barilla').brands.map(b=>b.label),['Barilla'])
 assert.equal(s.search('dano').brands[0]?.label,'Danone')
 assert.deepEqual(s.search('nabiał').categories.map(c=>c.label),['Nabiał, jaja, sery'])
 assert.deepEqual(s.search('chemia').categories.map(c=>c.label),['Domowe porządki'])
 assert.deepEqual(new Set(keys(s.search('woda 1,5 l'))),new Set(['demo-029']))
 assert.deepEqual(new Set(keys(s.search('mleko 2 l'))),new Set(['demo-041','demo-042']))
 assert.deepEqual(keys(s.search('jogurt 500 g')),['demo-044'])
 assert.deepEqual(keys(s.search('jaja 10 szt')),['demo-002'])
 assert.equal(s.search('Démo').brands.length,0)
})
t('genérico frente a referencia concreta',()=>{
 const r=s.search('spaghetti')
 assert.deepEqual(r.generics.map(g=>g.label),['Spaghetti nr 5'])
 assert.equal(r.products.length,2)
 assert.deepEqual(s.search('makaron barilla').generics,[])
})
t('sin falsos positivos evidentes',()=>{
 // CK-080: cada negativa va con su positiva; si el motor dejara de devolver nada, estas líneas fallan.
 assert.ok(has(s.search('mleko'),'demo-041'),'mleko debe seguir encontrando la leche')
 assert.ok(has(s.search('ser'),'demo-029')===false&&s.search('ser').products.length>0,'«ser» debe devolver otros productos')
 assert.equal(s.search('xyzqw').products.length,0)
 assert.ok(!has(s.search('ser'),'demo-029'))
 assert.ok(!has(s.search('mleko'),'demo-018'),'śmietanka no es leche')
 assert.equal(s.search('').products.length,0)
 assert.equal(s.search('   ').products.length,0)
})
t('resaltado dentro del nombre original',()=>{
 const r=s.search('masl'),hit=r.products[0]
 assert.deepEqual(hit.hl,[[0,4]])
 assert.equal(hit.label.slice(0,4),'Masł')
})
t('rendimiento: cada pulsación por debajo de 8 ms sin caché',()=>{
 const typed=[...'woda niegazowana'].map((_,k,a)=>a.slice(0,k+1).join('')).concat([...'ziemnaiki'].map((_,k,a)=>a.slice(0,k+1).join('')))
 const fresh=engine.createSearch({products,groups,categories:CATEGORIES,country:1})
 const t0=performance.now()
 for(const q of typed)fresh.search(q)
 const each=(performance.now()-t0)/typed.length
 console.log('   ',each.toFixed(2),'ms por pulsación')
 assert.ok(each<8)
})
console.log(n,'pruebas superadas')
