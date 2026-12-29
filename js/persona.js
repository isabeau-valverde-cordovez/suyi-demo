// Entradas por código QR: una guía, un puesto o el enlace propio de una persona.
import { LOGO, NOMBRE } from './marca.js?v=578b55df93';
import { h, crudo, imagen, leerLocal, guardarLocal } from './util.js?v=578b55df93';
import { menuAcc } from './accesibilidad.js?v=578b55df93';
import { api, SinRed } from './api.js?v=578b55df93';
import { montarGuia, conAviso, vaciar } from './guia.js?v=578b55df93';

const PERSONA = 'amuley-persona';
const guias = d => d.tareas || [d];
// Con plan de pago la guía queda guardada en el teléfono para usarla sin señal.
async function traer(accion, token) {
  const k = `amuley-guia-${accion}-${token}`;
  try {
    const d = await api(accion, { token });
    if (guias(d).length && guias(d).every(g => g.sinConexion)) {
      guardarLocal(k, d);
      if ('caches' in window) for (const g of guias(d)) for (const p of g.pasos) if (p.imagen?.tipo === 'foto') fetch('/media/' + p.imagen.id).catch(() => {});
    } else guardarLocal(k, null);
    return d;
  } catch (e) {
    const g = e instanceof SinRed && leerLocal(k, null);
    if (g) return g;
    if (!(e instanceof SinRed)) guardarLocal(k, null);
    throw e;
  }
}
const marco = (el, cuerpo) => {
  el.innerHTML = h`<div class="telefono"><div class="guia"><header><span class="g-marca">${crudo(LOGO)}${NOMBRE}</span>${menuAcc(false)}</header><main>${cuerpo}</main></div></div>`;
  el.querySelector('h1')?.focus({ preventScroll: true });
};

export async function vistaPersona(el, tipo, token) {
  let fin = () => {}, vivo = true;
  const accion = { guia: 'guia.abrir', puesto: 'puesto.abrir', persona: 'persona.abrir' }[tipo];
  marco(el, h`<h1 tabindex="-1">Abriendo la guía…</h1>`);
  vaciar();
  const cerrar = () => { vivo = false; fin(); };
  let d;
  try { d = await traer(accion, token); }
  catch (e) {
    if (vivo) {
      marco(el, h`<h1 tabindex="-1">No se pudo abrir la guía</h1><p>${e instanceof SinRed ? 'No hay señal. Busca a una persona cerca para que te ayude.' : e.message}</p><button class="go" id="otra-vez">Intentar otra vez</button>`);
      el.querySelector('#otra-vez').onclick = () => { vistaPersona(el, tipo, token).then(f => { fin = f; }); };
    }
    return cerrar;
  }
  if (tipo === 'persona') guardarLocal(PERSONA, token);
  const persona = tipo === 'persona' ? token : leerLocal(PERSONA, null);
  const abrir = (g, volver) => {
    fin(); el.innerHTML = '<div class="telefono"></div>';
    fin = montarGuia(el.firstChild, g, { adapt: conAviso(persona), salir: volver, textoSalir: volver ? 'Mis tareas' : 'Inicio' });
  };
  const menu = () => {
    fin(); fin = () => {};
    marco(el, h`<h1 tabindex="-1">${tipo === 'puesto' ? d.nombre : 'Mis tareas'}</h1>
      ${d.tareas.length ? h`<p>Toca la tarea que vas a hacer.</p>` : h`<p>Todavía no hay tareas aquí. Pregunta a la persona que te acompaña.</p>`}
      ${d.tareas.map((g, i) => h`<button class="task" data-i="${i}">${imagen(g.pasos.at(-1).imagen)}<span>${g.titulo}<small>${g.pasos.length} pasos</small></span></button>`)}
      ${tipo === 'persona' && h`<details class="g-caja"><summary>Qué guarda ${NOMBRE} sobre mí</summary><p>Tu código: <b>${d.codigo}</b>. No guarda tu nombre ni tu diagnóstico.</p><p>Guarda tu puesto y la fecha en que entraste a trabajar.</p><p>Guarda las tareas que haces, cuánto dura cada paso y cuándo pides ayuda. Van ${d.sesiones}.</p><p>Sirve para mejorar las guías. No es una nota y no se debe usar para despedirte.</p><p>Puedes pedir que lo borren. Díselo a la persona que te acompaña.</p><button id="olvidar">Usar este teléfono sin mi código</button></details>`}`);
    el.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => abrir(d.tareas[+b.dataset.i], menu); });
    const o = el.querySelector('#olvidar');
    if (o) o.onclick = () => { guardarLocal(PERSONA, null); marco(el, h`<h1 tabindex="-1">Listo</h1><p>Este teléfono ya no usa tu código. Escanea el código QR del puesto para abrir una tarea.</p>`); };
  };
  if (vivo) tipo === 'guia' ? abrir(d) : menu();
  return cerrar;
}
