import {pages,paginaPortada,pagina404} from './pages.mjs'
import {legalPages} from './site.mjs'
import {KATALOG,redireccionesFichas} from './katalog.mjs'
import {robotsTxt,manifest,llmsTxt,sitemapUrls,sitemapNoticias,sitemapIndex,fechaActualizacion,esNoindexSiempre,MAX_URLS_SITEMAP,paginaRedireccion} from './seo.mjs'
import {seccionPoradniki,DIR_IMAGENES} from './poradniki-sitio.mjs'
import {indiceBuscador} from './buscador.mjs'
import catalog from './data.js' // solo para las marcas (brands/)
import {copyFile,readFile,mkdir,writeFile,readdir,rm} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
// Los borradores de poradniki/articulos/ solo se ven en la vista previa local (server.mjs); jamás se publican.
if(process.env.PORADNIKI_BORRADORES)throw Error('PORADNIKI_BORRADORES es solo para la vista previa local (server.mjs): quítala para compilar')
for(const [country,repo] of [[1,'cenakoszyka']]){
 const folder='./dist'
 await mkdir(folder,{recursive:true})
 await mkdir(folder+'/fonts',{recursive:true})
 for(const file of ['archivo.ttf','OFL.txt','ibmplexmono.ttf','ibmplexmono.txt','publicsans.ttf','publicsans.txt'])await copyFile('fonts/'+file,folder+'/fonts/'+file)
 await mkdir(folder+'/ilustraciones',{recursive:true})
 for(const file of (await readdir('ilustraciones')).filter(f=>f.endsWith('.svg')))await copyFile('ilustraciones/'+file,folder+'/ilustraciones/'+file)
 await mkdir(folder+'/iconos',{recursive:true})
 for(const file of (await readdir('iconos')).filter(f=>/\.(svg|png)$/.test(f)))await copyFile('iconos/'+file,folder+'/iconos/'+file)
 await mkdir(folder+'/brands',{recursive:true})
 for(const file of Object.values(catalog.brandFiles))await copyFile('brands/'+file,folder+'/brands/'+file)
 // Versión del CSS y de los scripts en cada publicación: el navegador no reutiliza la copia vieja de caché.
 const v=createHash('sha1').update((await Promise.all(['style.css','szukaj.js','lista.js','barra.js','portada.js','consent.js','katalog.js'].map(f=>readFile(f,'utf8')))).join('')).digest('hex').slice(0,8)
 const version=html=>html.replace(/((?:href|src)="[^"]*?\.(?:css|js))"/g,'$1?v='+v+'"')
 // Índice del buscador (extensión .txt: dist no admite .json). Las fotos van aparte y se piden después.
 const ib=indiceBuscador()
 await mkdir(folder+'/szukaj',{recursive:true})
 await writeFile(folder+'/szukaj/indeks.txt',ib.indeks)
 await writeFile(folder+'/szukaj/fotos.txt',ib.fotos)
 const todas=pages()
 for(const [path,page] of todas){
  await mkdir(folder+'/'+path,{recursive:true})
  await writeFile(folder+'/'+path+'index.html',version(page))
 }
 // Redirecciones de fichas cuya ruta ha cambiado (CK-087): GitHub Pages no tiene redirecciones HTTP, así que la ruta antigua es una página con
 // meta refresh + canonical a la nueva + noindex (ver seo.mjs). Vienen del registro katalog/rutas.json; nunca pisan una página real ni entran en el sitemap.
 let redirecciones=0
 for(const [antigua,nueva] of redireccionesFichas()){
  if(todas.has(antigua))continue
  await mkdir(folder+'/'+antigua,{recursive:true})
  await writeFile(folder+'/'+antigua+'index.html',paginaRedireccion(antigua,nueva))
  redirecciones++
 }
 console.log('Redirecciones de fichas:',redirecciones)
 // Poradniki: feed RSS e imágenes de los artículos (las páginas ya van en `todas`). Los borradores no entran aquí.
 const poradniki=seccionPoradniki()
 await writeFile(folder+'/poradniki/feed.xml',poradniki.feedXml)
 await mkdir(folder+'/poradniki/img',{recursive:true})
 for(const file of (await readdir(DIR_IMAGENES)).filter(f=>/\.(svg|png|jpe?g|webp|gif)$/i.test(f)))await copyFile(DIR_IMAGENES+file,folder+'/poradniki/img/'+file)
 // Portada real generada desde el catálogo (ya no se copia el index.html de demostración).
 await writeFile(folder+'/index.html',version(paginaPortada().replace('<head>','<head><meta name="preview" content="static">')))
 // --- SEO (ver seo.mjs: LANZADO decide noindex y la línea Sitemap de robots.txt) ---
 const fecha=KATALOG?.fecha||new Date().toISOString().slice(0,10) // lastmod = fecha de los datos; la fecha de compilación no se usa
 const fechaLegal=new Map(legalPages().map(([path,,,html])=>[path,fechaActualizacion(html)||fecha]))
 const esFicha=path=>/^produkty\/[^/]+\/[^/]+\/[^/]+\/$/.test(path) // produkty/<cat>/<sub>/<slug>/
 const esPoradniki=path=>path.startsWith('poradniki/')
 const indexables=['',...todas.keys()].filter(p=>!esNoindexSiempre(p))
 const sekcje=indexables.filter(p=>!esFicha(p)&&!esPoradniki(p)).map(p=>[p,fechaLegal.get(p)||fecha]) // poradniki/ tiene su propio sitemap (lastmod por artículo)
 const fichas=indexables.filter(esFicha).map(p=>[p,fecha])
 await rm(folder+'/sitemaps',{recursive:true,force:true})
 await mkdir(folder+'/sitemaps',{recursive:true})
 const ficherosSitemap=['sitemaps/sekcje.xml']
 await writeFile(folder+'/sitemaps/sekcje.xml',sitemapUrls(sekcje))
 if(poradniki.sitemap.length){
  ficherosSitemap.push('sitemaps/poradniki.xml')
  await writeFile(folder+'/sitemaps/poradniki.xml',sitemapUrls(poradniki.sitemap))
 }
 if(poradniki.noticias.length){ // sitemap de Google News: solo noticias de los últimos 2 días
  ficherosSitemap.push('sitemaps/poradniki-news.xml')
  await writeFile(folder+'/sitemaps/poradniki-news.xml',sitemapNoticias(poradniki.noticias))
 }
 for(let i=0;i*MAX_URLS_SITEMAP<fichas.length;i++){
  const f='sitemaps/produkty-'+(i+1)+'.xml'
  ficherosSitemap.push(f)
  await writeFile(folder+'/'+f,sitemapUrls(fichas.slice(i*MAX_URLS_SITEMAP,(i+1)*MAX_URLS_SITEMAP)))
 }
 await writeFile(folder+'/sitemap.xml',sitemapIndex(ficherosSitemap,fecha))
 await writeFile(folder+'/robots.txt',robotsTxt())
 // llms.txt enumera las páginas más citables: precio de cada producto básico (ceny/) y artículos publicados (poradniki/).
 const tituloDe=p=>((todas.get(p)||'').match(/<title>([^<]*)<\/title>/)?.[1]||'').replace(/ \| Cena Koszyka$/,'').replaceAll('&amp;','&').replaceAll('&quot;','"')
 const paraLlms=pre=>indexables.filter(p=>p.startsWith(pre)&&p!==pre).sort().map(p=>[p,tituloDe(p)]).filter(([,t])=>t)
 await writeFile(folder+'/llms.txt',llmsTxt({fecha,nSieci:KATALOG?.cadenas.length||0,nProductos:KATALOG?.productos.length||0,ceny:paraLlms('ceny/').filter(([p])=>/Najtaniej/.test(todas.get(p))),poradniki:paraLlms('poradniki/')}))
 await writeFile(folder+'/manifest.webmanifest',manifest())
 await writeFile(folder+'/404.html',version(pagina404()))
 // Clave de IndexNow (opcional): un <32 hex>.txt en la raíz del proyecto cuyo contenido es su propio nombre.
 for(const f of await readdir('.'))if(/^[0-9a-f]{32}\.txt$/.test(f)&&(await readFile(f,'utf8')).trim()===f.slice(0,32))await copyFile(f,folder+'/'+f)
 console.log('Sitemaps:',ficherosSitemap.length,'ficheros;',sekcje.length,'secciones;',fichas.length,'fichas')
 for(const a of poradniki.avisos)console.warn('AVISO poradniki:',a)
 console.log('Poradniki:',poradniki.publicados.length,'publicados;',poradniki.borradores.length,'borradores;',poradniki.programados.length,'programados (no se publican)')
 for(const file of ['portada.js','szukaj.js','lista.js','barra.js','katalog.js','consent.js','logo.svg','favicon.svg','style.css'])await copyFile(file,folder+'/'+file)
}
