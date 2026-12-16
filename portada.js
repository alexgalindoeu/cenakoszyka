// Portada: muestra la zona elegida y redirige los enlaces antiguos #lista y #poradniki.
(()=>{
 const zona=document.getElementById('pt-strefa')
 try{
  const z=JSON.parse(localStorage.getItem('strefa-v1')||'null')
  if(zona&&z&&z.n){
   // Todo dentro del botón que va sobre el mapa: «Twoja strefa: X · zmień»
   const a=zona.querySelector('a');a.textContent='Twoja strefa: '
   const b=document.createElement('b');b.textContent=z.n
   a.append(b,' · zmień')
  }
 }catch{}
 // Enlaces antiguos: #lista ahora es la página lista/ y #poradniki (antes un diálogo) es la sección poradniki/.
 if(location.hash==='#lista')location.replace('lista/')
 else if(location.hash==='#poradniki')location.replace('poradniki/')
 window.addEventListener('hashchange',()=>{if(location.hash==='#poradniki')location.replace('poradniki/')})
 // Atajo «/» y búsquedas recientes, como en szukaj.js: misma clave de sessionStorage (solo mientras la pestaña está abierta) y mismo estilo (.szk-ost).
 const q=document.getElementById('pt-q'),form=q&&q.form
 // Índice del buscador: se descarga por adelantado en cuanto la persona va a buscar (misma URL que usa szukaj.js, así llega desde la caché).
 if(form&&form.dataset.indeks){
  let hecho=false
  const precargar=()=>{if(hecho)return;hecho=true;const l=document.createElement('link');l.rel='prefetch';l.href=form.dataset.indeks;document.head.appendChild(l)}
  form.addEventListener('focusin',precargar,{once:true})
  form.addEventListener('pointerenter',precargar,{once:true})
 }
 if(q&&form){
  const OST='szk-ostatnie',MAX=5
  const norm=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l')
  const leer=()=>{try{const a=JSON.parse(sessionStorage.getItem(OST)||'[]');return Array.isArray(a)?a.filter(x=>typeof x==='string').slice(0,MAX):[]}catch{return[]}}
  const guardar=a=>{try{sessionStorage.setItem(OST,JSON.stringify(a.slice(0,MAX)))}catch{}}
  const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
  const caja=document.createElement('div');caja.className='szk-ost';caja.hidden=true;form.appendChild(caja)
  const ocultar=()=>{caja.hidden=true}
  const mostrar=()=>{
   const a=leer()
   if(q.value.trim()||!a.length){ocultar();return}
   caja.innerHTML='<div class="szk-ost-h"><span>Ostatnie wyszukiwania</span><button type="button" class="szk-ost-x" data-wyczysc>Wyczyść</button></div><ul>'+a.map(x=>'<li><button type="button" data-ost="'+esc(x)+'">'+esc(x)+'</button></li>').join('')+'</ul>'
   caja.hidden=false
  }
  const alSalir=()=>setTimeout(()=>{if(!form.contains(document.activeElement))ocultar()},150)
  caja.addEventListener('mousedown',e=>{if(e.target.closest('button'))e.preventDefault()})
  caja.addEventListener('click',e=>{
   if(e.target.closest('[data-wyczysc]')){guardar([]);ocultar();q.focus();return}
   const b=e.target.closest('[data-ost]')
   if(b){q.value=b.dataset.ost;ocultar();form.requestSubmit?form.requestSubmit():form.submit()}
  })
  caja.addEventListener('focusout',alSalir)
  form.addEventListener('submit',()=>{const v=q.value.trim();if(norm(v).replace(/[^a-z0-9]/g,''))guardar([v,...leer().filter(x=>norm(x)!==norm(v))])})
  q.addEventListener('focus',mostrar);q.addEventListener('click',mostrar)
  q.addEventListener('input',()=>{q.value.trim()?ocultar():mostrar()})
  q.addEventListener('keydown',e=>{if(e.key==='Escape')ocultar()})
  q.addEventListener('blur',alSalir)
  // «/» enfoca el buscador (solo con ratón y teclado), salvo que ya se esté escribiendo en un campo.
  document.addEventListener('keydown',e=>{
   if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented)return
   const t=e.target,tag=t&&t.tagName
   if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t&&t.isContentEditable))return
   if(!matchMedia('(hover: hover) and (pointer: fine)').matches)return
   e.preventDefault();q.focus();q.select()
  })
 }
})()
