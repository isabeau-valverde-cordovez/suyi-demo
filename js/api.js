// Una sola puerta a los datos. Con servidor llama a /api; en la demostración ejecuta
// las mismas reglas de core.js sobre los datos de este navegador.
import { ejecutar, nuevoId, ErrorAmuley } from './core.js?v=737fd1aa86';
import { datosDeEjemplo } from './demo-datos.js?v=737fd1aa86';

const CLAVE = 'amuley-demo-1', ROL = 'amuley-demo-rol';
export const demo = {
  activa: document.querySelector('meta[name="amuley-modo"]')?.content === 'demo',
  estado: null,
  leer() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(CLAVE)); } catch { /* sin almacenamiento */ }
    if (s) this.estado = s;
    if (!this.estado) { this.estado = datosDeEjemplo(Date.now()); this.escribir(); }
    return this.estado;
  },
  escribir() {
    try { localStorage.setItem(CLAVE, JSON.stringify(this.estado)); }
    catch (e) { if (e.name === 'QuotaExceededError') throw new ErrorAmuley('Este navegador se quedó sin espacio para la demostración. Borra fotos o reinicia los datos.'); }
  },
  foto(id) { const m = this.leer().media?.[id]; return m ? `data:${m.mime};base64,${m.b64}` : ''; },
  reiniciar(vacio) {
    const s = datosDeEjemplo(Date.now());
    if (vacio) { s.sesion = {}; s.aviso = {}; s.persona = {}; s.apoyo = {}; delete s.org.demo.ejemplo; }
    this.estado = s; this.escribir();
  },
  rol(r) { try { r === undefined || sessionStorage.setItem(ROL, r || ''); return sessionStorage.getItem(ROL) || ''; } catch { if (r !== undefined) this.r = r; return this.r || ''; } }
};
const almacen = s => ({
  get: (k, id) => Object.hasOwn(s[k] || {}, id) ? structuredClone(s[k][id]) : null,
  list: (k, org) => Object.values(s[k] || {}).filter(o => o.org === org).map(o => structuredClone(o)),
  find: (k, clave) => structuredClone(Object.values(s[k] || {}).find(o => o.clave === clave)) || null,
  put: (k, o) => { (s[k] ||= {})[o.id] = structuredClone(o); },
  del: (k, id) => { delete s[k]?.[id]; }
});

export class SinRed extends Error {}

export async function api(accion, datos = {}) {
  if (demo.activa) {
    const s = demo.leer(), rol = demo.rol();
    const user = rol ? Object.values(s.usuario).find(u => u.rol === rol) : null;
    const antes = JSON.stringify(s), r = ejecutar(almacen(s), { user, ahora: Date.now(), id: nuevoId }, accion, datos);
    if (JSON.stringify(s) !== antes) {
      try { demo.escribir(); } catch (e) { demo.estado = JSON.parse(antes); throw e; }
    }
    return structuredClone(r);
  }
  let r;
  try { r = await fetch('/api/' + accion, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(datos) }); }
  catch { throw new SinRed('No hay conexión. Revisa la señal e intenta otra vez.'); }
  const j = await r.json().catch(() => null);
  if (!j && r.status >= 500) throw new SinRed('El servidor no responde. Intenta otra vez en unos minutos.');
  if (!r.ok || !j) throw new ErrorAmuley(j?.error || 'Algo salió mal. Intenta otra vez.', r.status);
  return j.datos;
}
