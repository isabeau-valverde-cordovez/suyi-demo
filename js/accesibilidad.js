// Accesibilidad: menú del encabezado y barra inferior.
// Las preferencias se guardan en el navegador y valen para toda la web.
import { h, crudo, pref, cambiarPref, anunciar, decir, callar } from './util.js?v=578b55df93';

export const TAMANOS = [['A', 'normal'], ['A+', 'grande'], ['A++', 'muy grande']];
// Ayudas que solo se encienden desde la barra. La guía las muestra si están activas, para poder apagarlas.
export const AYUDAS = [['regla', 'Guía de lectura'], ['resaltar', 'Resaltar objetos'], ['cursor', 'Cursor grande'], ['audio', 'Audio lectura']];

const trazo = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
const persona = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.2" r="2.2" fill="currentColor"/><path d="M4.5 8.6 12 10l7.5-1.4M12 10v5m0 0-3.6 6M12 15l3.6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const BARRA = [
  ['mas', 'Agrandar', '<b aria-hidden="true">A+</b>'], ['menos', 'Disminuir', '<b aria-hidden="true">A−</b>'],
  ['regla', 'Guía de lectura', trazo('<path d="M3 9h18M3 15h18M7 5h10M7 19h10"/>')],
  ['contraste', 'Contraste', '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg>'],
  ['resaltar', 'Resaltar objetos', trazo('<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><path d="M9 12h6"/>')],
  ['cursor', 'Cursor grande', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v16l4.2-4 2.6 6 3-1.3-2.6-5.900H19z" fill="currentColor"/></svg>'],
  ['audio', 'Audio lectura', trazo('<path d="M4 9.500v5h3.500L12 18V6L7.5 9.500zM15.5 9.500a4 4 0 0 1 0 5M18 7a8 8 0 0 1 0 10"/>')],
  ['quieto', 'Pausar animaciones', trazo('<path d="M9 5v14M15 5v14"/>')]
];

export const menuAcc = (mas = true) => h`<div class="acw"><button class="acw-b" type="button" aria-expanded="false" aria-label="Accesibilidad" title="Accesibilidad">${crudo(persona)}<span>Accesibilidad</span></button>
  <div class="acw-m" role="group" aria-label="Accesibilidad" hidden><p>Accesibilidad</p>
    <div class="acw-f"><span id="acw-t">Tamaño del texto</span><div class="acw-s" role="group" aria-labelledby="acw-t">${TAMANOS.map(([t, n], i) => h`<button type="button" data-tam="${i}" aria-label="${t}, ${n}" aria-pressed="${String(pref.tam === i)}">${t}</button>`)}</div></div>
    ${[['quieto', 'Pausar animaciones'], ['contraste', 'Alto contraste']].map(([k, t]) => h`<button type="button" class="acw-f" role="switch" data-int="${k}" aria-checked="${String(!!pref[k])}"><span>${t}</span><i aria-hidden="true"></i></button>`)}
    ${mas && h`<button type="button" class="acw-mas">Más opciones</button>`}</div></div>`;

const raiz = document.documentElement, barra = document.createElement('section'), regla = document.createElement('div');
barra.className = 'acb'; barra.hidden = true; barra.setAttribute('aria-label', 'Barra de accesibilidad');
barra.innerHTML = h`<button type="button" class="acb-p" aria-expanded="false" aria-controls="acb-l"><svg class="acb-o" viewBox="0 0 200 64" preserveAspectRatio="none" aria-hidden="true"><path d="M0 65C48 65 50 1 100 1s52 64 100 64"/></svg><i>${crudo(persona)}</i><span>Accesibilidad</span></button>
  <div class="acb-l" id="acb-l" hidden>${BARRA.map(([k, t, i]) => h`<button type="button" data-acb="${k}"><i>${crudo(i)}</i>${t}</button>`)}</div>`;
regla.className = 'acb-regla'; regla.setAttribute('aria-hidden', 'true');
document.body.append(barra, regla);
const pestana = barra.firstElementChild, lista = barra.lastElementChild;
const equis = trazo('<path d="M6 6l12 12M18 6L6 18"/>');
let dentro = false, visible = false, origen = null;

const alto = () => raiz.style.setProperty('--barra', barra.hidden ? '0px' : barra.offsetHeight + 'px');
new ResizeObserver(alto).observe(barra);
const abrir = (si, foco) => {
  lista.hidden = !si;
  pestana.setAttribute('aria-expanded', String(si)); pestana.lastElementChild.textContent = si ? 'Cerrar' : 'Accesibilidad'; pestana.children[1].innerHTML = si ? equis : persona;
  alto();
  if (foco) { cambiarPref('barra', si); (si ? lista.firstElementChild : origen?.isConnected ? origen : pestana).focus(); origen = null; }
};
// main.js avisa en cada cambio de pantalla. En las guías no hay barra: taparía «Necesito ayuda».
export const pantallaAcc = tipo => {
  dentro = tipo === 'dentro'; visible = tipo !== 'guia'; barra.hidden = !visible;
  // Parte abierta en pantallas anchas. En el teléfono parte cerrada, porque ocupa un tercio de la pantalla.
  abrir(visible && (pref.barra ?? innerWidth > 900)); callar();
};

const pinta = () => {
  document.querySelectorAll('[data-tam]').forEach(x => x.setAttribute('aria-pressed', String(pref.tam === Number(x.dataset.tam))));
  document.querySelectorAll('[data-int]').forEach(x => x.setAttribute('aria-checked', String(!!pref[x.dataset.int])));
  lista.querySelectorAll('[data-acb]').forEach(x => {
    const k = x.dataset.acb;
    if (k === 'mas' || k === 'menos') x.setAttribute('aria-disabled', String(k === 'mas' ? pref.tam === 2 : pref.tam === 0));
    else x.setAttribute('aria-pressed', String(!!pref[k]));
  });
};
pinta();

const cerrarMenu = foco => {
  const b = document.querySelector('.acw-b[aria-expanded=true]');
  if (!b) return false;
  b.setAttribute('aria-expanded', 'false'); b.nextElementSibling.hidden = true;
  if (foco) b.focus();
  return true;
};
// Se escucha en el documento porque cada pantalla vuelve a dibujar su encabezado.
document.addEventListener('click', e => {
  const cerca = s => e.target.closest(s), b = cerca('.acw-b');
  if (b) {
    if (dentro) { origen = b; return abrir(lista.hidden, true); }
    const abre = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(abre)); b.nextElementSibling.hidden = !abre; return;
  }
  if (cerca('.acb-p')) return abrir(lista.hidden, true);
  if (cerca('.acw-mas')) { origen = cerca('.acw').firstElementChild; cerrarMenu(); return abrir(true, true); }
  const t = cerca('[data-tam]'), i = cerca('[data-int]'), k = cerca('[data-acb]')?.dataset.acb;
  if (t) cambiarPref('tam', Number(t.dataset.tam));
  else if (i) cambiarPref(i.dataset.int);
  else if (k === 'mas' || k === 'menos') { cambiarPref('tam', Math.max(0, Math.min(2, pref.tam + (k === 'mas' ? 1 : -1)))); anunciar(`Texto ${TAMANOS[pref.tam][1]}`); }
  else if (k) {
    cambiarPref(k);
    if (k === 'audio') { if (!pref.audio) callar(); else if (!decir('Audio lectura activada')) anunciar('Este navegador no puede leer en voz alta.', true); }
  } else if (!cerca('.acw-m')) return void cerrarMenu();
  pinta();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !cerrarMenu(true) && !lista.hidden) abrir(false, true); });

// Guía de lectura: una línea que sigue el puntero, un poco más abajo para no tapar el texto, el dedo o el foco del teclado.
const mover = y => { regla.style.top = y + 14 + 'px'; };
mover(innerHeight / 3);
for (const ev of ['pointermove', 'pointerdown']) document.addEventListener(ev, e => { if (pref.regla) mover(e.clientY); }, { passive: true });

// Audio lectura: lee lo que está bajo el puntero, lo que se toca o lo que recibe el foco.
const LEE = 'button,a,label,input,select,textarea,summary,h1,h2,h3,h4,p,li,td,th,figcaption,strong,svg[aria-label]';
let ultimo = null, espera = 0;
const leer = x => {
  const el = x.closest?.(LEE);
  if (!pref.audio || !el || el === ultimo) return;
  const t = (el.getAttribute('aria-label') || el.labels?.[0]?.innerText || el.innerText || '').replace(/\s+/g, ' ').trim();
  if (t) { ultimo = el; decir(t.slice(0, 600)); }
};
document.addEventListener('pointerover', e => { clearTimeout(espera); if (pref.audio && e.pointerType === 'mouse') espera = setTimeout(leer, 350, e.target); });
document.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') leer(e.target); });
document.addEventListener('focusin', e => {
  if (!e.target.closest('.acw')) cerrarMenu();
  if (!e.target.matches(':focus-visible')) return;
  if (pref.regla) { const r = e.target.getBoundingClientRect(); mover(r.bottom); }
  leer(e.target);
});
