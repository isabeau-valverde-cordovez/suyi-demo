import { dibujo } from './dibujos.js?v=737fd1aa86';
import { qrcode } from '../vendor/qrcode.js?v=737fd1aa86';
import { demo } from './api.js?v=737fd1aa86';

// Plantillas HTML que escapan todo por defecto. crudo() marca lo que ya es HTML seguro.
class Crudo { constructor(s) { this.s = s; } toString() { return this.s; } }
export const crudo = s => new Crudo(s);
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const une = v => v instanceof Crudo ? v.s : Array.isArray(v) ? v.map(une).join('') : v === false || v == null ? '' : esc(v);
export const h = (t, ...v) => crudo(t.reduce((a, s, i) => a + s + (i < v.length ? une(v[i]) : ''), ''));

export const guardarLocal = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const leerLocal = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };

export const hora = t => new Date(t).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
export const fecha = t => new Date(t).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' });
export const cuando = t => new Date(t).toDateString() === new Date().toDateString() ? `hoy, ${hora(t)}` : `${fecha(t)}, ${hora(t)}`;
export const hace = t => { const m = Math.floor((Date.now() - t) / 6e4); return m < 1 ? 'recién' : m < 60 ? `hace ${m} min` : cuando(t); };
export const pesos = n => '$' + Math.round(n).toLocaleString('es-CL');
export const numero = n => n.toLocaleString('es-CL');
export const diaLocal = () => new Date().toLocaleDateString('en-CA');
export const hoja = d => d.split('-').reverse().join('-');

export function imagen(im) {
  if (im?.tipo === 'dibujo') return crudo(dibujo(im.id));
  if (im?.tipo === 'foto') return h`<img src="${demo.activa ? demo.foto(im.id) : '/media/' + im.id}" alt="${im.alt}">`;
  return '';
}
export function qr(texto) {
  const q = qrcode(0, 'M'); q.addData(texto); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return crudo(`<svg class="qr" viewBox="-4 -4 ${n + 8} ${n + 8}" role="img" aria-label="Código QR" shape-rendering="crispEdges"><path fill="#fff" d="M-4-4h${n + 8}v${n + 8}h-${n + 8}z"/><path d="${d}"/></svg>`);
}
const meta = n => document.querySelector(`meta[name="${n}"]`)?.content || '';
export const enlace = ruta => (meta('amuley-url') || location.href.split('#')[0]) + '#' + ruta;
export const puedeImprimir = window.self === window.top;

export async function copiar(texto, boton) {
  const antes = boton.textContent;
  try { await navigator.clipboard.writeText(texto); boton.textContent = '✓ Copiado'; }
  catch { boton.textContent = 'No se pudo copiar'; }
  setTimeout(() => { boton.textContent = antes; }, 2500);
}
export function descargar(nombre, contenido, tipo) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([contenido], { type: tipo }));
  a.download = nombre; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// Punto y coma y BOM para que Excel en español lo abra bien. El apóstrofo evita que una celda se ejecute como fórmula.
export const csv = filas => '\ufeff' + filas.map(f => f.map(c => {
  let s = String(c ?? ''); if (/^[=+\-@\t]/.test(s) && !/^-?[\d.,]+$/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}).join(';')).join('\r\n');

export function anunciar(t, malo = false) {
  const e = document.getElementById('anuncio');
  e.textContent = t; e.className = 'ver' + (malo ? ' malo' : '');
  clearTimeout(anunciar.t); anunciar.t = setTimeout(() => { e.className = ''; e.textContent = ''; }, malo ? 8000 : 4000);
}

// ---------- preferencias de accesibilidad, iguales en toda la web ----------
export const pref = Object.assign({ tam: 0, contraste: false, quieto: false, regla: false, resaltar: false, cursor: false, audio: false, auto: false, lenta: false }, leerLocal('amuley-pref', {}));
if (pref.grande) pref.tam ||= 1; // preferencia guardada antes de tener tres tamaños
delete pref.grande;
export const aplicarPref = () => { const c = document.documentElement.classList; for (const k of ['contraste', 'quieto', 'regla', 'resaltar', 'cursor']) c.toggle(k, !!pref[k]); c.toggle('t1', pref.tam === 1); c.toggle('t2', pref.tam === 2); };
export const cambiarPref = (k, v = !pref[k]) => { pref[k] = v; guardarLocal('amuley-pref', pref); aplicarPref(); };
export const callar = () => { try { speechSynthesis.cancel(); } catch { /* sin voz */ } };
export const decir = t => {
  try {
    callar();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'es-CL'; u.rate = pref.lenta ? .7 : .9;
    const v = speechSynthesis.getVoices(); u.voice = v.find(x => /^es[-_]CL/i.test(x.lang)) || v.find(x => /^es[-_](419|US|MX|AR)/i.test(x.lang)) || v.find(x => /^es/i.test(x.lang)) || null;
    speechSynthesis.speak(u); return true;
  } catch { return false; }
};
