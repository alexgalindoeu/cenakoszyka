// Consentimiento de analítica (Clarity y GA4). Decisión guardada en localStorage («cc-zgoda»: «tak» o «nie»).
// Solo con «tak» se cargan los scripts. Retirar la zgoda borra sus cookies y recarga la página sin ellos.
(function () {
  var s = document.currentScript, CLARITY = s.dataset.clarity, GA = s.dataset.ga
  var CLAVE = 'cc-zgoda', banner = document.getElementById('cc')
  // La decisión vive en localStorage (mismo origen: vale para todas las rutas). Si el navegador lo bloquea, sessionStorage y, en último caso, memoria de la página.
  var memoria = null
  var leer = function () {
    try { var v = localStorage.getItem(CLAVE); if (v) return v } catch (e) {}
    try { var w = sessionStorage.getItem(CLAVE); if (w) return w } catch (e) {}
    return memoria
  }
  var guardar = function (v) {
    memoria = v
    try { localStorage.setItem(CLAVE, v); return } catch (e) {}
    try { sessionStorage.setItem(CLAVE, v) } catch (e) {}
  }

  function cargar() {
    if (GA) {
      window.dataLayer = window.dataLayer || []
      window.gtag = function () { dataLayer.push(arguments) }
      gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' })
      gtag('js', new Date())
      gtag('config', GA)
      var g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA); document.head.appendChild(g)
    }
    if (CLARITY) {
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments) }
      var c = document.createElement('script'); c.async = true; c.src = 'https://www.clarity.ms/tag/' + encodeURIComponent(CLARITY); document.head.appendChild(c)
      window.clarity('consent')
    }
  }
  // Borra las cookies de Clarity y GA4 en este dominio y en el principal.
  function borrar() {
    var host = location.hostname, dominios = ['', host, '.' + host, '.' + host.split('.').slice(-2).join('.')]
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim()
      if (/^(_ga|_gid|_gat|_clck|_clsk|CLID|ANONCHK|MR|MUID|SM)/.test(n)) dominios.forEach(function (d) {
        document.cookie = n + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '')
      })
    })
  }
  // Mientras el banner se ve, el body deja sitio debajo para que no tape el final del contenido.
  function hueco() { document.body.style.paddingBottom = banner && !banner.hidden ? banner.offsetHeight + 24 + 'px' : '' }
  function mostrar(v) { if (banner) { banner.hidden = !v; hueco() } }
  window.addEventListener('resize', hueco)

  // Dispositivos del equipo fuera de las estadísticas: abrir una vez la web con ?nie-licz marca este navegador
  // y ya no carga ni GA4 ni Clarity (desde cualquier red). ?licz lo deshace. La marca vive solo en localStorage.
  var EXCLUIR = 'cc-nie-licz', q = location.search, excluido = false
  try {
    if (/[?&]nie-licz\b/.test(q)) localStorage.setItem(EXCLUIR, '1')
    else if (/[?&]licz\b/.test(q)) localStorage.removeItem(EXCLUIR)
    excluido = localStorage.getItem(EXCLUIR) === '1'
  } catch (e) {}
  if (/[?&](nie-)?licz\b/.test(q)) {
    // Aviso breve visible también en el móvil (sin consola).
    var aviso = document.createElement('div')
    aviso.setAttribute('role', 'status')
    aviso.textContent = excluido ? 'Ta przeglądarka nie jest liczona w statystykach.' : 'Statystyki znowu włączone w tej przeglądarce.'
    aviso.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;background:#103e35;color:#faf8ef;padding:12px 18px;border-radius:4px;font:600 15px Archivo,Arial,sans-serif;max-width:90vw'
    document.body.appendChild(aviso)
    setTimeout(function () { aviso.remove() }, 5000)
    try { history.replaceState(null, '', location.pathname + location.hash) } catch (e) {}
  }
  if (excluido) { borrar(); cargar = function () {} }

  var decision = leer()
  if (excluido) mostrar(false)
  else if (decision === 'tak') cargar(); else if (decision !== 'nie') mostrar(true)

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cc]')
    if (b) {
      var antes = leer(), v = b.getAttribute('data-cc')
      guardar(v); mostrar(false)
      if (v === 'tak' && antes !== 'tak') cargar()
      if (v === 'nie' && antes === 'tak') { borrar(); location.reload() }
      return
    }
    if (e.target.closest('[data-cc-abrir]')) { mostrar(true); var p = banner && banner.querySelector('.cc-btn'); if (p) p.focus() }
  })
})()
