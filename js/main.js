import { aplicarPref, callar, h } from './util.js?v=737fd1aa86';
import { vistaInicio, vistaPrueba, vistaEntrar } from './sitio.js?v=737fd1aa86';
import { vistaPersona } from './persona.js?v=737fd1aa86';
import { vistaPanel } from './panel.js?v=737fd1aa86';
import { pantallaAcc } from './accesibilidad.js?v=737fd1aa86';
import { demo } from './api.js?v=737fd1aa86';

const el = document.getElementById('app'), TITULO = document.title;
const SECCIONES = ['como-funciona', 'ahorro', 'planes', 'validacion', 'contacto', 'privacidad', 'fuentes'];
let cerrar = null, turno = 0, enInicio = false;

async function ruta() {
  const r = location.hash.slice(1), yo = ++turno;
  if (r === 'contenido') return; // enlace para saltar al contenido
  if (SECCIONES.includes(r) && enInicio) { if (r === 'fuentes') el.querySelector('#fuentes details').open = true; return; }
  const f = cerrar; cerrar = null; f?.(); callar();
  enInicio = false; document.title = TITULO;
  const [a, ...resto] = r.split('-'), b = resto.join('-');
  pantallaAcc(['guia', 'puesto', 'persona'].includes(a) || ['carpeta', 'sobre'].includes(r) || (a === 'prueba' && b) ? 'guia' : ['panel', 'entrar', 'crear', 'invitacion'].includes(a) ? 'dentro' : 'sitio');
  let x;
  try {
    if (['guia', 'puesto', 'persona'].includes(a) && b) x = await vistaPersona(el, a, b);
    else if (r === 'carpeta' || r === 'sobre') x = vistaPrueba(el, r);
    else if (a === 'prueba') x = vistaPrueba(el, b);
    else if (a === 'panel') x = await vistaPanel(el, resto[0] || '', resto.slice(1).join('-'));
    else if (r === 'entrar') x = await vistaEntrar(el, 'entrar');
    else if (r === 'crear-cuenta') x = await vistaEntrar(el, 'crear');
    else if (a === 'invitacion') x = await vistaEntrar(el, 'invitacion', b);
    else { enInicio = true; x = vistaInicio(el, SECCIONES.includes(r) ? r : ''); }
  } catch (e) {
    console.error(e);
    if (yo !== turno) return;
    if (e.codigo === 401) { location.hash = 'entrar'; return; }
    el.innerHTML = h`<main class="ancho acceso"><h1 tabindex="-1">No se pudo abrir esta página</h1><p>${e.message}</p><button id="reintenta">Intentar otra vez</button> <a href="#inicio">Ir al inicio</a></main>`;
    el.querySelector('#reintenta').onclick = ruta;
  }
  if (yo !== turno) x?.(); else cerrar = x;
}
document.querySelector('.saltar').onclick = e => { const m = el.querySelector('main'); if (m) { e.preventDefault(); m.tabIndex = -1; m.focus(); m.scrollIntoView(); } };
addEventListener('hashchange', ruta);
aplicarPref();
ruta();
if (!demo.activa && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
