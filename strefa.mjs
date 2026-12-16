// Página «Twoja strefa» (strefa/): qué sieci mają sklepy w każdym województwie, según OpenStreetMap
// (zonas/zonas.json, generado por lector/zonas.mjs). La elección se guarda en localStorage («strefa-v1»)
// y la cabecera de todas las páginas la muestra; las filas con data-siec de una cadena ausente se marcan.
import { readFileSync, existsSync } from 'node:fs'
import catalog from './data.js'
import { KATALOG } from './katalog.mjs'

const RUTA = new URL('./zonas/zonas.json', import.meta.url)
const Z = existsSync(RUTA) ? JSON.parse(readFileSync(RUTA, 'utf8')) : null
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
// Sklepy internetowe: no tienen tiendas físicas, se muestran siempre.
const ONLINE = new Set(['Frisco'])
const MIN = 3 // menos de 3 tiendas en el voivodato = «brak» (puede ser un error de mapa)

export function paginaStrefa() {
  if (!Z || !KATALOG) return null
  const home = '../'
  const sieci = KATALOG.cadenas.map(c => c.n)
  const fisicas = sieci.filter(s => !ONLINE.has(s))
  const dane = {
    woj: Z.wojewodztwa.map(w => ({ s: w.s, n: w.n, sieci: sieci.filter(s => ONLINE.has(s) || (w.sieci[s] || 0) >= MIN) })),
    kody: Z.kody
  }
  const logo = s => catalog.brandFiles[s] ? `<img src="${home}brands/${catalog.brandFiles[s]}" alt="" width="18" height="18" class="kt-logo">` : ''
  const tabela = `<div class="kt-wrap"><table class="kt strefa-tab"><caption>Liczba sklepów każdej sieci w województwach (OpenStreetMap, stan na ${esc(Z.fecha)})</caption>
  <thead><tr><th scope="col">Województwo</th>${fisicas.map(s => `<th scope="col">${logo(s)}${esc(s)}</th>`).join('')}</tr></thead><tbody>
  ${Z.wojewodztwa.map(w => `<tr data-woj="${w.s}"><th scope="row">${esc(w.n)}</th>${fisicas.map(s => { const n = w.sieci[s] || 0; return `<td${n < MIN ? ' class="strefa-brak"' : ''}>${n < MIN ? '–' : n.toLocaleString('pl-PL')}</td>` }).join('')}</tr>`).join('')}
  </tbody></table></div>`
  const html = `<h1>Twoja strefa</h1>
  <p class="lede">Wybierz województwo albo wpisz kod pocztowy. Pokażemy, które sieci mają sklepy w Twojej okolicy, a na stronach produktów oznaczymy te, których u Ciebie nie ma.</p>
  <form class="strefa-form" id="strefa-form">
    <label>Województwo<select id="strefa-woj"><option value="">— cała Polska —</option>${Z.wojewodztwa.map(w => `<option value="${w.s}">${esc(w.n)}</option>`).join('')}</select></label>
    <label>albo kod pocztowy<input id="strefa-kod" inputmode="numeric" autocomplete="postal-code" placeholder="00-001" pattern="\\d{2}-?\\d{3}" maxlength="6"></label>
  </form>
  <p id="strefa-wynik" class="note" aria-live="polite"></p>
  <ul class="pill-links" id="strefa-sieci"></ul>
  <h2>Sieci w województwach</h2>
  ${tabela}
  <p class="note">Liczby sklepów pochodzą z OpenStreetMap (© autorzy OpenStreetMap, licencja ODbL) i mogą być niepełne. ${[...ONLINE].filter(s => sieci.includes(s)).join(', ')} to sklep internetowy, więc pokazujemy go zawsze. Ceny są orientacyjne i mogą się różnić w zależności od sklepu i miasta.</p>
  <script type="application/json" id="strefa-dane">${JSON.stringify(dane).replaceAll('<', '\\u003c')}</script>
  <script>(()=>{const D=JSON.parse(document.getElementById('strefa-dane').textContent),sel=document.getElementById('strefa-woj'),kod=document.getElementById('strefa-kod'),out=document.getElementById('strefa-wynik'),lista=document.getElementById('strefa-sieci');
  const pokaz=s=>{const w=D.woj.find(x=>x.s===s);document.querySelectorAll('.strefa-tab tr[data-woj]').forEach(r=>r.classList.toggle('strefa-wybrana',r.dataset.woj===s));
   if(!w){out.textContent='Pokazujemy ceny ze wszystkich sieci.';lista.innerHTML='';try{localStorage.removeItem('strefa-v1')}catch{};return}
   out.textContent='Województwo '+w.n.toLowerCase()+': '+w.sieci.length+' z ${sieci.length} sieci, które porównujemy.';
   lista.innerHTML=w.sieci.map(n=>'<li>'+n+'</li>').join('');
   try{localStorage.setItem('strefa-v1',JSON.stringify({s:w.s,n:w.n,sieci:w.sieci}))}catch{}
   const z=document.querySelector('#zone span');if(z)z.textContent=w.n};
  let zap=null;try{zap=JSON.parse(localStorage.getItem('strefa-v1')||'null')}catch{}
  if(zap){sel.value=zap.s;pokaz(zap.s)}
  sel.onchange=()=>{kod.value='';pokaz(sel.value)};
  kod.oninput=()=>{const m=kod.value.match(/^(\\d{2})-?\\d{0,3}$/);if(!m)return;const s=D.kody[m[1]];if(s){sel.value=s;pokaz(s)}else out.textContent='Nie znamy tego kodu pocztowego. Wybierz województwo z listy.'};
  document.getElementById('strefa-form').onsubmit=e=>e.preventDefault()})()</script>`
  return {
    path: 'strefa/', title: 'Twoja strefa: sieci sklepów w Twoim województwie', html, section: 'strefa', realne: true,
    description: `Które sieci sklepów są w Twoim województwie? Wybierz województwo lub wpisz kod pocztowy: ${sieci.length} sieci, 16 województw.`
  }
}
