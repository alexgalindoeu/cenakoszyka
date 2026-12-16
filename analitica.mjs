// Analítica con consentimiento previo (RODO / ePrivacy): Microsoft Clarity y Google Analytics 4.
// Sin consentimiento no se carga ningún script ni se escribe ninguna cookie de analítica.
// Rellena los identificadores para activarla; vacíos, la web no muestra banner ni carga nada.
//   clarity: ID del proyecto de Clarity (clarity.microsoft.com → Settings → Overview, p. ej. "abcd1234ef")
//   ga4:     ID de medición de GA4 (Administrar → Flujos de datos → Web, p. ej. "G-XXXXXXXXXX")
export const ANALITICA = { clarity: 'zsyiqv2vfy', ga4: 'G-3JXDNW176W' }

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const analiticaActiva = () => !!(ANALITICA.clarity || ANALITICA.ga4)

// Banner + script (al final del <body>). El banner sale oculto y consent.js lo muestra si no hay decisión guardada.
export function analitica(home) {
  if (!analiticaActiva()) return ''
  return `<div class="cc" id="cc" role="dialog" aria-modal="false" aria-labelledby="cc-t" hidden><div class="cc-in">
<p class="cc-t" id="cc-t">Pliki cookies</p>
<p class="cc-p">Za Twoją zgodą używamy Microsoft Clarity i Google Analytics, żeby ulepszać stronę.<span class="cc-dop"> Bez zgody nie zapisujemy żadnych plików cookies analitycznych. Zgodę możesz zmienić w każdej chwili.</span> <a href="${home}cookies/">Więcej o cookies</a></p>
<div class="cc-b"><button type="button" class="cc-btn" data-cc="nie">Odrzucam</button><button type="button" class="cc-btn" data-cc="tak">Akceptuję</button></div>
</div></div><script src="${home}consent.js" data-clarity="${esc(ANALITICA.clarity)}" data-ga="${esc(ANALITICA.ga4)}" defer></script>`
}

// Enlace del pie para volver a abrir el banner y cambiar la decisión.
export const enlaceAjustes = () => analiticaActiva() ? '<p><button type="button" class="cc-ajustes" data-cc-abrir>Ustawienia cookies</button></p>' : ''
