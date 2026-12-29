// Panel de trabajo: avisos, tareas, fichas, personas, indicadores, validación y cuenta.
import { LOGO, NOMBRE } from './marca.js?v=578b55df93';
import { MOTIVOS, OPINIONES, RESULTADOS, TERMINOS, ROLES, PLANES } from './core.js?v=578b55df93';
import { DIBUJOS } from './dibujos.js?v=578b55df93';
import { menuAcc } from './accesibilidad.js?v=578b55df93';
import { PLANTILLAS } from './plantillas.js?v=578b55df93';
import { h, crudo, imagen, qr, enlace, copiar, anunciar, hace, cuando, fecha, hoja, diaLocal, puedeImprimir, descargar, pesos, numero } from './util.js?v=578b55df93';
import { api, demo } from './api.js?v=578b55df93';
import { vistaValidacion } from './validacion.js?v=578b55df93';

const MENU = [['panel', 'Avisos', ['gestora', 'jefatura']], ['panel-tareas', 'Tareas', ['gestora', 'prevencion', 'jefatura']], ['panel-indicadores', 'Indicadores', ['gestora', 'jefatura']], ['panel-personas', 'Personas', ['gestora']], ['panel-validacion', 'Validación', ['gestora']], ['panel-cuenta', 'Cuenta', ['gestora', 'prevencion', 'jefatura']]];
const ESTADO = { borrador: 'Borrador', revision: 'Espera aprobación', devuelta: 'Hay que corregir', publicada: 'Publicada' };
const ir = r => { location.hash = r; };
let yo = null, pendientes = null, vivo = 0;

export async function vistaPanel(el, sub, id) {
  const turno = ++vivo;
  yo = await api('yo');
  if (turno !== vivo) return;
  if (!yo) return ir('entrar');
  if (sub === '' && yo.rol === 'prevencion') sub = 'tareas';
  const vista = { '': avisos, tareas, tarea: editor, ficha, personas, indicadores, validacion: vistaValidacion, cuenta }[sub];
  const actual = { tarea: 'panel-tareas', ficha: 'panel-tareas', '': 'panel' }[sub] || 'panel-' + sub;
  el.innerHTML = h`<div class="panel"><header class="p-top"><a class="marca" href="#inicio">${crudo(LOGO)}${NOMBRE}</a><span class="p-org">${yo.org.nombre}</span>
    ${demo.activa ? h`<label class="p-rol"><span>Ver como</span> <select id="rol">${Object.entries(ROLES).map(([k, t]) => h`<option value="${k}" ${k === yo.rol && 'selected'}>${t}</option>`)}</select></label>` : h`<span class="p-org">${yo.nombre}</span>`}<button class="mini" id="salir">Salir</button>${menuAcc()}</header>
    <nav class="p-nav" aria-label="Panel">${MENU.filter(m => m[2].includes(yo.rol)).map(([r, t]) => h`<a href="#${r}" ${r === actual && crudo('aria-current="page"')}>${t}${r === 'panel' && h` <b class="cuenta" hidden></b>`}</a>`)}</nav>
    ${yo.ejemplo && h`<p class="p-ejemplo">Datos de ejemplo. Personas, tiempos y avisos son ficticios.</p>`}
    <main class="p-main" id="contenido"></main></div>`;
  el.querySelector('#salir').onclick = async () => { if (demo.activa) demo.rol(''); else await api('salir'); pendientes = null; ir('inicio'); };
  const rol = el.querySelector('#rol');
  if (rol) rol.onchange = () => { demo.rol(rol.value); if (location.hash === '#panel') vistaPanel(el, '', ''); else ir('panel'); };
  const m = el.querySelector('main'), aqui = el.querySelector('[aria-current]');
  if (aqui) aqui.parentElement.scrollLeft = aqui.offsetLeft - 40;
  if (!vista) return ir('panel');
  let limpiar;
  const redibujar = async () => {
    if (turno !== vivo) return;
    limpiar?.(); limpiar = null;
    const f = await vista(m, id, redibujar, yo);
    if (turno === vivo) limpiar = f; else f?.();
  };
  await redibujar();
  if (turno !== vivo) return;
  m.querySelector('h1')?.focus({ preventScroll: true });
  let reloj = 0;
  if (yo.rol !== 'prevencion') { revisar(el); reloj = setInterval(() => revisar(el), 5000); }
  return () => { vivo++; clearInterval(reloj); limpiar?.(); };
}

// Busca avisos nuevos en cualquier pantalla del panel.
async function revisar(el) {
  let a;
  try { a = await api('aviso.lista'); } catch (e) { if (e.codigo === 401) ir('entrar'); return; }
  const abiertos = a.filter(x => !x.visto), c = el.querySelector('.cuenta');
  if (!c) return;
  c.textContent = abiertos.length; c.hidden = !abiertos.length;
  document.title = (abiertos.length ? `(${abiertos.length}) ` : '') + `Panel de ${NOMBRE}`;
  const nuevos = pendientes && abiertos.filter(x => !pendientes.has(x.id));
  if (nuevos?.length) {
    const x = nuevos[0];
    anunciar(`Piden ayuda: ${x.titulo}, paso ${x.paso + 1}.`); sonar();
    if (location.hash === '#panel') el.dispatchEvent(new CustomEvent('avisos'));
  }
  pendientes = new Set(a.map(x => x.id));
}
function sonar() {
  try {
    const c = new AudioContext(), g = c.createGain(); g.connect(c.destination); g.gain.value = .12;
    [660, 880].forEach((f, i) => { const o = c.createOscillator(); o.frequency.value = f; o.connect(g); o.start(c.currentTime + i * .18); o.stop(c.currentTime + i * .18 + .15); });
    setTimeout(() => c.close(), 800);
  } catch { /* sin sonido */ }
}
export const intenta = async (f, boton) => {
  if (boton) boton.disabled = true;
  try { return await f(); } catch (e) { anunciar(e.message, true); if (e.codigo === 401) ir('entrar'); } finally { if (boton) boton.disabled = false; }
};
// Confirmación dentro del botón, sin ventanas emergentes.
const seguro = (b, texto, f) => { b.onclick = () => { if (b.dataset.s) { delete b.dataset.s; return intenta(f, b); } b.dataset.s = 1; const t = b.textContent; b.textContent = texto; setTimeout(() => { if (b.dataset.s) { delete b.dataset.s; b.textContent = t; } }, 5000); }; };
const cabeza = (t, p, extra) => h`<div class="p-cab"><div><h1 tabindex="-1">${t}</h1>${p && h`<p>${p}</p>`}</div>${extra}</div>`;
const campos = f => Object.fromEntries(new FormData(f));

// ---------- avisos ----------
async function avisos(m, _, redibujar) {
  const a = await api('aviso.lista');
  const grupos = [['Sin ver', a.filter(x => !x.visto)], ['En curso', a.filter(x => x.visto && !x.resuelto)], ['Resueltos', a.filter(x => x.resuelto).slice(0, 30)]];
  m.innerHTML = h`${cabeza('Avisos de ayuda', 'Cada aviso dice en qué paso está la dificultad. Así puedes apoyar y corregir la instrucción.', yo.org.plan && !demo.activa && h`<button id="notif" hidden>Recibir avisos con el panel cerrado</button>`)}
    ${!a.length && h`<div class="vacio"><h2>Todavía no hay avisos</h2><p>Cuando una persona toque «Necesito ayuda», lo verás aquí con la tarea y el paso exacto.</p><a class="boton" href="#panel-tareas">Ver tareas y fichas</a></div>`}
    ${grupos.map(([t, xs], g) => xs.length > 0 && h`<section><h2>${t} <small>${xs.length}</small></h2><div class="avisos">${xs.map(x => h`<article class="aviso g${g}">
      <div class="lam">${imagen(x.imagen)}</div><div class="cuerpo"><h3>${MOTIVOS[x.motivo]}</h3><p><b>${x.titulo}, paso ${x.paso + 1} de ${x.pasos}</b><br>«${x.instruccion}»</p>
      <p class="muted">${[x.puesto, x.persona].filter(Boolean).join(' · ')}${(x.puesto || x.persona) && ' · '}${g === 2 ? cuando(x.pedido) : hace(x.pedido)}${x.recibido - x.pedido > 12e4 && ' · pedido sin señal, llegó ' + hace(x.recibido)}</p>
      ${g === 0 && h`<button class="go" data-ver="${x.id}">Lo vi, voy para allá</button>`}
      ${g === 1 && h`<p class="muted">${x.vistoPor} vio el aviso ${hace(x.visto)}.</p><form data-res="${x.id}"><label>¿Qué hiciste?<select name="resultado" required><option value="">Elige</option>${RESULTADOS.map((r, i) => h`<option value="${i}">${r}</option>`)}</select></label><label>Nota (opcional, sin nombres ni datos de salud)<input name="nota" maxlength="200"></label><button class="go">Cerrar aviso</button></form>`}
      ${g === 2 && h`<p>${RESULTADOS[x.resultado]}${x.nota && '. ' + x.nota}</p>`}
      ${yo.rol === 'gestora' && g < 2 && h`<a href="#panel-tarea-${x.tarea}">Corregir la instrucción</a>`}</div></article>`)}</div></section>`)}`;
  m.querySelectorAll('[data-ver]').forEach(b => { b.onclick = () => intenta(async () => { await api('aviso.ver', { id: b.dataset.ver }); await redibujar(); }, b); });
  m.querySelectorAll('[data-res]').forEach(f => { f.onsubmit = e => { e.preventDefault(); const d = campos(f); intenta(async () => { await api('aviso.resolver', { id: f.dataset.res, resultado: Number(d.resultado), nota: d.nota }); anunciar('Aviso cerrado.'); await redibujar(); }, f.querySelector('button')); }; });
  botonNotificar(m.querySelector('#notif'));
  const raiz = m.closest('.panel').parentElement;
  // No redibuja mientras alguien escribe en un formulario.
  const refresca = () => { if (!m.querySelector('form:focus-within')) redibujar(); };
  raiz.addEventListener('avisos', refresca);
  return () => raiz.removeEventListener('avisos', refresca);
}
async function botonNotificar(b) {
  if (!b || !('serviceWorker' in navigator) || !('PushManager' in window)) return;
  try {
    const reg = await navigator.serviceWorker.ready, ya = await reg.pushManager.getSubscription();
    b.hidden = !!ya && Notification.permission === 'granted';
    b.onclick = () => intenta(async () => {
      if (await Notification.requestPermission() !== 'granted') throw new Error('El navegador no dio permiso para avisar.');
      const { clave } = await api('push.clave');
      const s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: clave });
      await api('push.guardar', { endpoint: s.endpoint });
      b.hidden = true; anunciar('Listo. Este equipo recibirá los avisos.');
    }, b);
  } catch { /* el navegador no admite avisos */ }
}

// ---------- tareas ----------
async function tareas(m, _, redibujar) {
  const [ts, ps] = await Promise.all([api('tarea.lista'), api('puesto.lista')]);
  const g = yo.rol === 'gestora', rev = ts.filter(t => t.estado === 'revision');
  m.innerHTML = h`${cabeza('Tareas y fichas', 'Cada tarea tiene una guía por pasos y una ficha con código QR para pegar en el puesto.', g && ps.length > 0 && h`<a class="boton go" href="#panel-tarea-nueva">Crear tarea</a>`)}
    ${yo.rol === 'prevencion' && h`<p class="nota-sol">${rev.length ? `${rev.length === 1 ? 'Hay 1 tarea que espera' : `Hay ${rev.length} tareas que esperan`} tu aprobación.` : 'No hay tareas por aprobar.'}</p>`}
    ${ps.map(p => h`<section class="puesto"><div class="p-fila"><h2>${p.nombre}</h2><div class="acc"><a href="#panel-ficha-puesto-${p.id}">Código QR del puesto</a>${g && h`<button class="mini" data-pe="${p.id}" data-n="${p.nombre}">Cambiar nombre</button>${!p.tareas && h`<button class="mini" data-pb="${p.id}">Borrar</button>`}`}</div></div>
      <div class="tareas">${ts.filter(t => t.puesto === p.id).map(t => h`<article><a href="#panel-tarea-${t.id}" class="lam">${imagen(t.imagen)}</a><div><h3><a href="#panel-tarea-${t.id}">${t.titulo}</a></h3><p><span class="est ${t.estado}">${ESTADO[t.estado]}</span> ${t.pasos} pasos${t.n > 0 && ` · versión ${t.n}`}${t.seguridad && ' · con control de seguridad'}</p>${t.publicada && h`<a href="#panel-ficha-${t.id}">Ver ficha QR</a>`}</div></article>`)}${!ts.some(t => t.puesto === p.id) && h`<p class="muted">Este puesto no tiene tareas.</p>`}</div></section>`)}
    ${g && h`<form class="linea" id="np"><label>${ps.length ? 'Agregar otro puesto' : 'Para empezar, escribe el nombre del puesto'}<input name="nombre" maxlength="60" required placeholder="Ejemplo: Oficina"></label><button class="${ps.length ? '' : 'go'}">Agregar puesto</button></form>`}`;
  const np = m.querySelector('#np'); let edita = null;
  if (np) np.onsubmit = e => { e.preventDefault(); intenta(async () => { await api('puesto.guardar', { id: edita, nombre: np.nombre.value }); await redibujar(); }, np.querySelector('button')); };
  m.querySelectorAll('[data-pe]').forEach(b => { b.onclick = () => { edita = b.dataset.pe; np.nombre.value = b.dataset.n; np.querySelector('label').firstChild.textContent = 'Nuevo nombre del puesto'; np.querySelector('button').textContent = 'Guardar nombre'; np.nombre.focus(); }; });
  m.querySelectorAll('[data-pb]').forEach(b => seguro(b, 'Toca otra vez para borrar', async () => { await api('puesto.borrar', { id: b.dataset.pb }); await redibujar(); }));
}

const pasoVacio = () => ({ titulo: '', detalle: '', imagen: null, control: null });
const palabras = t => t.trim().split(/\s+/).filter(Boolean).length;
// Criterio del informe de validación: la instrucción de cada paso tiene ocho palabras o menos.
const revisarTexto = p => [palabras(p.titulo) > 8 && `La instrucción tiene ${palabras(p.titulo)} palabras. Usa 8 o menos.`, /[.!?]\s+\S.*[.!?]\s+\S/.test(p.detalle) && 'El detalle tiene muchas frases. Deja una o dos.', !p.imagen && 'Falta la imagen.'].filter(Boolean);

const vistaPaso = (p, i, n) => h`<div class="guia mini-guia"><main><p class="n">Paso ${i + 1} de ${n}</p><h2>${p.titulo || 'Escribe la instrucción'}</h2>${p.imagen && h`<div class="pic">${imagen(p.imagen)}</div>`}${p.detalle && h`<p>${p.detalle}</p>`}${p.control && h`${p.control.tipo === 'seguridad' && h`<p class="g-seg">Control de seguridad</p>`}<span class="check falso">${p.control.texto}</span>`}</main></div>`;

async function editor(m, id, redibujar) {
  const nueva = id === 'nueva', [ps, t] = await Promise.all([api('puesto.lista'), nueva ? null : api('tarea.ver', { id })]);
  if (yo.rol !== 'gestora' || (t && t.estado === 'revision')) return leerTarea(m, t, ps, redibujar);
  const d = t ? { puesto: t.puesto, ...structuredClone(t.borrador) } : { puesto: ps[0]?.id, titulo: '', materiales: '', pasos: [pasoVacio()] };
  let cambios = false;
  const pinta = () => {
    m.innerHTML = h`${cabeza(nueva ? 'Crear tarea' : d.titulo, nueva ? 'Escribe un paso a la vez, como se lo dirías a cualquier persona adulta.' : '', h`<a href="#panel-tareas">Volver a tareas</a>`)}
      ${t?.estado === 'devuelta' && h`<p class="nota-sol"><b>Prevención pidió un cambio:</b> ${t.nota}</p>`}
      ${t?.publicada && t.estado !== 'publicada' && h`<p class="nota-sol">La versión ${t.publicada.n} sigue publicada en el puesto. Tus cambios se verán cuando publiques.</p>`}
      ${nueva && h`<p class="linea">Partir desde un ejemplo: ${Object.entries(PLANTILLAS).map(([k, p]) => h`<button class="mini" data-pl="${k}">${p.titulo}</button>`)}</p>`}
      <form id="ed" novalidate><div class="dos"><label>Nombre de la tarea<input id="ed-titulo" value="${d.titulo}" maxlength="70" placeholder="Ejemplo: Armar una carpeta"></label><label>Puesto<select id="ed-puesto">${ps.map(p => h`<option value="${p.id}" ${p.id === d.puesto && 'selected'}>${p.nombre}</option>`)}</select></label></div>
      <label>Materiales (opcional)<input id="ed-materiales" value="${d.materiales}" maxlength="240" placeholder="Ejemplo: 1 carpeta, 3 hojas"></label>
      <ol class="pasos">${d.pasos.map((p, i) => h`<li data-i="${i}"><fieldset><legend>Paso ${i + 1}</legend><div class="p-ed"><div class="campos">
        <label>Instrucción<input data-c="titulo" id="p${i}-titulo" value="${p.titulo}" maxlength="90" placeholder="Una sola acción. Ejemplo: Toma una carpeta"></label>
        <label>Detalle (opcional)<input data-c="detalle" id="p${i}-detalle" value="${p.detalle}" maxlength="160" placeholder="Ejemplo: Ábrela sobre la mesa."></label>
        <div class="dos"><label>Dibujo<select data-c="dibujo" id="p${i}-dibujo"><option value="">${p.imagen?.tipo === 'foto' ? 'Usa una foto' : 'Sin dibujo'}</option>${Object.entries(DIBUJOS).map(([k, x]) => h`<option value="${k}" ${p.imagen?.id === k && 'selected'}>${x[0]}</option>`)}</select></label><label>O una foto del puesto<input type="file" accept="image/*" data-c="foto" id="p${i}-foto"></label></div>
        ${p.imagen?.tipo === 'foto' && h`<label>Describe la foto (la leen los lectores de pantalla)<input data-c="alt" id="p${i}-alt" value="${p.imagen.alt}" maxlength="140"></label>`}
        <div class="dos"><label>Control antes de seguir<select data-c="control" id="p${i}-control"><option value="">Sin control</option><option value="revision" ${p.control?.tipo === 'revision' && 'selected'}>Revisión: comprobar el trabajo</option><option value="seguridad" ${p.control?.tipo === 'seguridad' && 'selected'}>Seguridad: lo aprueba prevención</option></select></label>
        ${p.control ? h`<label>Qué debe confirmar<input data-c="ctexto" id="p${i}-ctexto" value="${p.control.texto}" maxlength="90" placeholder="Ejemplo: Hay 3 hojas y 1 lápiz azul"></label>` : h`<span></span>`}</div>
        <ul class="ojo">${revisarTexto(p).map(x => h`<li>${x}</li>`)}</ul>
        <div class="acc"><button type="button" class="mini" data-s="sube" ${!i && 'disabled'} aria-label="Subir paso ${i + 1}">Subir</button><button type="button" class="mini" data-s="baja" ${i === d.pasos.length - 1 && 'disabled'} aria-label="Bajar paso ${i + 1}">Bajar</button><button type="button" class="mini" data-s="quita" ${d.pasos.length === 1 && 'disabled'} aria-label="Quitar paso ${i + 1}">Quitar</button></div>
      </div><div class="previa">${vistaPaso(p, i, d.pasos.length)}</div></div></fieldset></li>`)}</ol>
      <button type="button" id="mas" ${d.pasos.length >= 20 && 'disabled'}>Agregar paso</button>
      <div class="barra"><button type="submit" id="guardar">Guardar borrador</button><button type="button" class="go" id="publicar">${d.pasos.some(p => p.control?.tipo === 'seguridad') ? 'Enviar a prevención' : 'Publicar en el puesto'}</button>
      ${t?.publicada && h`<a href="#panel-ficha-${t.id}">Ficha QR</a><button type="button" class="mini" id="retirar">Retirar del puesto</button>`}${t && h`<button type="button" class="mini" id="borrar">Borrar tarea</button>`}</div></form>`;
  };
  const toca = () => { cambios = true; };
  const cuida = e => { if (cambios) e.preventDefault(); };
  addEventListener('beforeunload', cuida);
  pinta();
  const refrescaPaso = li => { const i = +li.dataset.i; li.querySelector('.previa').innerHTML = vistaPaso(d.pasos[i], i, d.pasos.length); li.querySelector('.ojo').innerHTML = h`${revisarTexto(d.pasos[i]).map(x => h`<li>${x}</li>`)}`; };
  const foco = q => m.querySelector(q)?.focus();
  m.oninput = e => {
    const x = e.target, li = x.closest('li[data-i]'), c = x.dataset.c;
    if (x.id?.startsWith('ed-')) { d[x.id.slice(3)] = x.value; return toca(); }
    if (!li || !['titulo', 'detalle', 'alt', 'ctexto'].includes(c)) return;
    const p = d.pasos[+li.dataset.i]; toca();
    if (c === 'alt') p.imagen.alt = x.value; else if (c === 'ctexto') p.control.texto = x.value; else p[c] = x.value;
    refrescaPaso(li);
  };
  m.onchange = e => {
    const x = e.target, li = x.closest('li[data-i]'), c = x.dataset.c; if (!li) return;
    const p = d.pasos[+li.dataset.i];
    if (c === 'dibujo') { p.imagen = x.value ? { tipo: 'dibujo', id: x.value } : null; toca(); pinta(); foco('#' + x.id); }
    if (c === 'control') { p.control = x.value ? { tipo: x.value, texto: p.control?.texto || '' } : null; toca(); pinta(); foco('#' + x.id); }
    if (c === 'foto' && x.files[0]) intenta(async () => { const { id: f } = await api('media.subir', { b64: await achicar(x.files[0]) }); p.imagen = { tipo: 'foto', id: f, alt: '' }; toca(); pinta(); anunciar('Foto lista. Ahora descríbela.'); foco(`#p${li.dataset.i}-alt`); }, x);
  };
  const guardar = async () => { const r = await api('tarea.guardar', { id: t?.id, ...d }); cambios = false; return r.id; };
  const listo = (idt, txt) => { anunciar(txt); if (nueva) ir('panel-tarea-' + idt); else return redibujar(); };
  m.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.pl) { Object.assign(d, structuredClone(PLANTILLAS[b.dataset.pl])); toca(); return pinta(); }
    if (b.id === 'mas') { d.pasos.push(pasoVacio()); toca(); pinta(); return foco(`#p${d.pasos.length - 1}-titulo`); }
    if (b.dataset.s) {
      const i = +b.closest('li').dataset.i, q = d.pasos.splice(i, 1)[0], j = { sube: i - 1, baja: i + 1 }[b.dataset.s];
      if (j !== undefined) d.pasos.splice(j, 0, q); toca(); pinta(); return foco(`#p${Math.min(j ?? i, d.pasos.length - 1)}-titulo`);
    }
    if (b.id === 'publicar') intenta(async () => { const x = await guardar(); const r = await api('tarea.publicar', { id: x }).catch(err => { if (nueva) ir('panel-tarea-' + x); throw err; }); await listo(x, r.estado === 'revision' ? 'Enviada a prevención de riesgos.' : 'Publicada. La ficha ya muestra esta versión.'); }, b);
  };
  m.onsubmit = e => { e.preventDefault(); intenta(async () => listo(await guardar(), 'Borrador guardado.'), m.querySelector('#guardar')); };
  const atar = () => {
    const r = m.querySelector('#retirar'), b = m.querySelector('#borrar');
    if (r && !r.onclick) seguro(r, 'Toca otra vez para retirar', async () => { await api('tarea.retirar', { id: t.id }); await redibujar(); });
    if (b && !b.onclick) seguro(b, 'Se borran también sus registros. Toca otra vez', async () => { await api('tarea.borrar', { id: t.id }); cambios = false; ir('panel-tareas'); });
  };
  atar(); const ob = new MutationObserver(atar); ob.observe(m, { childList: true });
  return () => { ob.disconnect(); removeEventListener('beforeunload', cuida); m.onclick = m.oninput = m.onchange = m.onsubmit = null; };
}

// Lectura de una tarea: para jefatura, para prevención y mientras espera aprobación.
function leerTarea(m, t, ps, redibujar) {
  m.onclick = m.oninput = m.onchange = m.onsubmit = null;
  if (!t) return ir('panel-tareas');
  const espera = t.estado === 'revision', b = espera || !t.publicada ? t.borrador : t.publicada;
  const seg = b.pasos.filter(p => p.control?.tipo === 'seguridad').length;
  m.innerHTML = h`${cabeza(b.titulo, `${ps.find(p => p.id === t.puesto)?.nombre || ''} · ${ESTADO[t.estado]}`, h`<a href="#panel-tareas">Volver a tareas</a>`)}
    ${espera && h`<p class="nota-sol">${seg ? `Esta tarea tiene ${seg === 1 ? '1 control' : seg + ' controles'} de seguridad.` : 'Esta versión quita controles de seguridad que estaban aprobados.'} ${yo.rol === 'prevencion' ? 'Revisa cada paso. La guía se publica solo si la apruebas.' : 'Prevención de riesgos debe aprobarla antes de publicar.'}</p>`}
    ${b.materiales && h`<p><b>Materiales:</b> ${b.materiales}.</p>`}<div class="tira">${b.pasos.map((p, i) => vistaPaso(p, i, b.pasos.length))}</div>
    ${espera && yo.rol === 'prevencion' && h`<form class="barra" id="dev"><button type="button" class="go" id="apr">Aprobar y publicar</button><label>O escribe qué hay que corregir<input name="nota" maxlength="300" required></label><button>Devolver</button></form>`}
    ${espera && yo.rol === 'gestora' && h`<button id="editar">Editar otra vez (anula la revisión)</button>`}`;
  const apr = m.querySelector('#apr'), dev = m.querySelector('#dev'), ed = m.querySelector('#editar');
  if (apr) apr.onclick = () => intenta(async () => { await api('tarea.aprobar', { id: t.id }); anunciar('Aprobada y publicada.'); await redibujar(); }, apr);
  if (dev) dev.onsubmit = e => { e.preventDefault(); intenta(async () => { await api('tarea.devolver', { id: t.id, nota: dev.nota.value }); anunciar('Devuelta con tu comentario.'); await redibujar(); }, dev.querySelector('button:not(#apr)')); };
  if (ed) ed.onclick = () => intenta(async () => { await api('tarea.guardar', { id: t.id, puesto: t.puesto, ...t.borrador }); await redibujar(); }, ed);
}
async function achicar(archivo) {
  let bm; try { bm = await createImageBitmap(archivo); } catch { throw new Error('No se pudo leer la foto. Usa JPG, PNG o WebP.'); }
  const max = demo.activa ? 640 : 1200, k = Math.min(1, max / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
  c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bm, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', .8).split(',')[1]; // al redibujar se eliminan la ubicación y otros datos de la foto
}

// ---------- ficha imprimible ----------
async function ficha(m, id) {
  const esPuesto = id.startsWith('puesto-');
  let t, url, pasos = [], titulo;
  if (esPuesto) { const p = (await api('puesto.lista')).find(x => 'puesto-' + x.id === id); if (!p) return ir('panel-tareas'); titulo = p.nombre; url = enlace('puesto-' + p.token); }
  else { t = await api('tarea.ver', { id }); if (!t.publicada) return ir('panel-tarea-' + id); titulo = t.publicada.titulo; pasos = t.publicada.pasos; url = enlace('guia-' + t.token); }
  m.innerHTML = h`${cabeza('Ficha para el puesto', 'Imprímela y pégala donde se hace la tarea. Sirve aunque no haya teléfono. El código QR abre siempre la última versión publicada.', h`<a href="#panel-tareas">Volver a tareas</a>`)}
    <div class="barra no-print">${puedeImprimir ? h`<button class="go" id="imp">Imprimir ficha</button>` : h`<p class="muted">La impresión está en la versión instalada. Aquí puedes ver cómo queda.</p>`}<button id="cop">Copiar enlace</button><a href="#${url.split('#')[1]}">Abrir la guía</a></div>
    <article class="ficha"><header><div><p class="marca">${crudo(LOGO)}${NOMBRE}</p><h2>${titulo}</h2>${t?.publicada.materiales && h`<p><b>Necesitas:</b> ${t.publicada.materiales}.</p>`}</div><figure>${qr(url)}<figcaption>Apunta aquí con la cámara</figcaption></figure></header>
    ${pasos.length > 0 && h`<ol>${pasos.map((p, i) => h`<li><b class="nro">${i + 1}</b>${p.imagen && h`<div class="pic">${imagen(p.imagen)}</div>`}<h3>${p.titulo}</h3><p>${p.detalle}</p>${p.control && h`<p class="ctl">☐ ${p.control.texto}</p>`}</li>`)}</ol>`}
    <footer>¿Tienes una duda? Pide ayuda. ${t && `Versión ${t.publicada.n}, ${fecha(t.publicada.fecha)}.`} ${t?.publicada.aprobo && 'Seguridad aprobada por prevención de riesgos.'}</footer></article>`;
  const i = m.querySelector('#imp'); if (i) i.onclick = () => print();
  const c = m.querySelector('#cop'); c.onclick = () => copiar(url, c);
}

// ---------- personas ----------
async function personas(m, _, redibujar) {
  const [ps, us] = await Promise.all([api('persona.lista'), api('puesto.lista')]);
  const form = (p = {}) => h`<form class="tarjeta" id="fp"><h2>${p.id ? 'Editar ' + p.codigo : 'Agregar persona'}</h2><div class="cuatro"><label>Código (sin nombre)<input name="codigo" value="${p.codigo || `P-${String(ps.length + 1).padStart(2, '0')}`}" maxlength="12" required></label><label>Puesto<select name="puesto"><option value="">Todos</option>${us.map(u => h`<option value="${u.id}" ${u.id === p.puesto && 'selected'}>${u.nombre}</option>`)}</select></label><label>Fecha de ingreso<input type="date" name="ingreso" value="${p.ingreso || diaLocal()}" required></label>${p.id && h`<label>Fecha de término (si terminó)<input type="date" name="termino" value="${p.termino || ''}"></label><label>Motivo del término<select name="motivo">${TERMINOS.map((x, i) => h`<option value="${i}" ${i === p.motivo && 'selected'}>${x}</option>`)}</select></label>`}</div><div class="barra"><button class="go">Guardar</button>${p.id && h`<button type="button" id="cancela">Cancelar</button>`}</div></form>`;
  m.innerHTML = h`${cabeza('Personas', `Usa códigos. ${NOMBRE} no pide nombre, RUT ni diagnóstico. Las guías también funcionan sin registrar a nadie.`)}
    ${ps.length > 0 && h`<table class="stack"><thead><tr><th>Código</th><th>Puesto</th><th>Ingreso</th><th>Situación</th><th>Usos</th><th></th></tr></thead><tbody>${ps.map(p => h`<tr><td data-l="Código"><b>${p.codigo}</b></td><td data-l="Puesto">${us.find(u => u.id === p.puesto)?.nombre || 'Todos'}</td><td data-l="Ingreso">${hoja(p.ingreso)}</td><td data-l="Situación">${p.termino ? `Terminó el ${hoja(p.termino)}: ${TERMINOS[p.motivo].toLowerCase()}` : 'En el puesto'}</td><td data-l="Usos">${p.sesiones}</td><td class="acc">${!p.termino && h`<button class="mini" data-q="${p.id}">Enlace propio</button>`}<button class="mini" data-e="${p.id}">Editar</button><button class="mini" data-b="${p.id}">Borrar</button></td></tr>`)}</tbody></table>`}
    <div id="extra"></div><div id="lugar">${form()}</div>
    <p class="muted">El enlace propio muestra a la persona sus tareas y une los avisos a su código. Los registros sirven para corregir las guías. No se deben usar para evaluar ni despedir.</p>`;
  const lugar = m.querySelector('#lugar');
  const atar = p => { const f = lugar.querySelector('form'); f.onsubmit = e => { e.preventDefault(); intenta(async () => { await api('persona.guardar', { id: p?.id, ...campos(f), motivo: Number(f.motivo?.value || 0) }); await redibujar(); }, f.querySelector('button')); }; const c = f.querySelector('#cancela'); if (c) c.onclick = () => redibujar(); };
  atar();
  m.querySelectorAll('[data-e]').forEach(b => { b.onclick = () => { const p = ps.find(x => x.id === b.dataset.e); lugar.innerHTML = form(p); atar(p); lugar.querySelector('input').focus(); }; });
  m.querySelectorAll('[data-b]').forEach(b => seguro(b, 'Toca otra vez para borrar', async () => { await api('persona.borrar', { id: b.dataset.b }); await redibujar(); }));
  m.querySelectorAll('[data-q]').forEach(b => { b.onclick = () => { const p = ps.find(x => x.id === b.dataset.q), url = enlace('persona-' + p.token), x = m.querySelector('#extra'); x.innerHTML = h`<div class="tarjeta enlace">${qr(url)}<div><h2>Enlace de ${p.codigo}</h2><p>Escanéalo con el teléfono de la persona, junto con ella. Explícale para qué sirve y qué se guarda.</p><button id="ce">Copiar enlace</button> <a href="#persona-${p.token}">Abrir</a></div></div>`; const c = x.querySelector('#ce'); c.onclick = () => copiar(url, c); c.focus(); }; });
}

// ---------- indicadores ----------
const falta = t => h`<strong class="fd">Faltan datos</strong><span>${t}</span>`;
async function indicadores(m, _, redibujar) {
  const p = await api('panel.ver');
  if (p.bloqueado) { m.innerHTML = h`${cabeza('Indicadores')}<div class="vacio"><h2>El panel es parte del plan Empresa</h2><p>Con el plan gratis recibes los avisos de ayuda y usas la ficha. El panel suma qué instrucción falla, la autonomía por tarea y la respuesta a tiempo.</p>${yo.rol === 'gestora' && h`<a class="boton go" href="#panel-cuenta">Ver planes</a>`}</div>`; return; }
  const a = p.autonomia, r = p.respuesta, q = p.permanencia, base = p.apoyo.find(x => x.semana === 0), ult = p.apoyo.filter(x => x.semana > 0).at(-1), baja = base?.horas > 0 && ult ? Math.round((1 - ult.horas / base.horas) * 100) : null, maxH = Math.max(1, ...p.apoyo.map(x => x.horas));
  const g = yo.rol === 'gestora';
  const kpi = (t, v, d, meta, cumple) => h`<div class="kpi"><h2>${t}</h2>${v == null ? falta(d) : h`<strong>${v}</strong><span>${d}</span>`}<em class="${cumple === true ? 'si' : ''}">Meta: ${meta}${cumple != null && (cumple ? ' · se cumple ✓' : ' · todavía no se cumple')}</em></div>`;
  m.innerHTML = h`${cabeza('Indicadores', 'Este panel muestra qué instrucción falla, no qué persona falla.', h`<div class="acc no-print">${puedeImprimir && h`<button class="mini" id="imp">Imprimir informe</button>`}<button class="mini" id="copia">Copiar resumen</button></div>`)}
    <div class="kpis">${kpi('Autonomía', a.pct == null ? null : numero(a.pct) + ' %', a.pct == null ? 'Se calcula cuando alguien usa una guía.' : `${a.solos} de ${a.hechos} pasos sin pedir ayuda`, '80 %', a.pct == null ? null : a.pct >= 80)}
      ${kpi('Respuesta a tiempo', r.pct == null ? null : numero(r.pct) + ' %', r.pct == null ? 'Se calcula con los avisos de ayuda.' : `${r.mismoDia} de ${r.evaluables} avisos vistos el mismo día. Tiempo habitual: ${numero(Math.round(r.minutos))} min`, '90 %', r.pct == null ? null : r.pct >= 90)}
      ${kpi('Permanencia a los 9 meses', q.pct == null ? null : numero(q.pct) + ' %', q.pct == null ? 'Se calcula con personas que ingresaron hace 9 meses o más.' : `${q.siguen} de ${q.base} personas`, 'más de 60 %', q.pct == null ? null : q.pct > 60)}
      ${kpi('Horas de apoyo', baja == null ? null : (baja > 0 ? '−' : baja < 0 ? '+' : '') + Math.abs(baja) + ' %', baja == null ? 'Anota abajo las horas de cada semana.' : `Semana ${ult.semana} frente a antes de ${NOMBRE}`, '25 % menos', baja == null ? null : baja >= 25)}</div>
    <p class="muted">Con pocas personas, estos números orientan pero no demuestran. Las metas son del equipo de ${NOMBRE}. La meta de respuesta habla del mismo turno; aquí se mide el mismo día.</p>
    ${p.tareas.map(t => { const max = Math.max(1, ...t.pasos.map(x => x.ayudas)), peor = t.pasos.reduce((x, y) => y.ayudas > x.ayudas ? y : x); return h`<section class="tarjeta"><div class="p-fila"><h2>${t.titulo}</h2><span class="muted">Versión ${t.n} · ${t.sesiones} ${t.sesiones === 1 ? 'uso' : 'usos'}, ${t.terminadas} ${t.terminadas === 1 ? 'terminado' : 'terminados'}</span></div>
      ${!t.sesiones ? h`<p class="muted">Todavía nadie usa esta versión.</p>` : h`<p>${peor.ayudas ? h`La instrucción que más conviene revisar es <b>«${peor.titulo}»</b>.` : 'Ningún paso ha necesitado ayuda en esta versión.'} ${g && h`<a href="#panel-tarea-${t.id}">Editar la guía</a>`}</p>
      <table class="stack barras"><thead><tr><th>Paso</th><th>Pidieron ayuda</th><th>Escucharon</th><th>Volvieron aquí</th><th>Segundos</th></tr></thead><tbody>${t.pasos.map((x, i) => h`<tr><td data-l="Paso">${i + 1}. ${x.titulo}</td><td data-l="Ayuda"><span class="bar"><i style="width:${x.ayudas / max * 100}%"></i></span><b>${x.ayudas}</b>${x.ayudas > 0 && h`<small>${x.motivos.map((n, k) => n && `${MOTIVOS[k]}: ${n}`).filter(Boolean).join(' · ')}</small>`}</td><td data-l="Escucharon">${x.voz}</td><td data-l="Volvieron">${x.atras}</td><td data-l="Segundos">${x.seg == null ? '' : numero(x.seg)}</td></tr>`)}</tbody></table>
      <p class="muted">Cómo fue usar la guía: ${OPINIONES.map((o, i) => `${o} ${t.opiniones[i]}`).join(' · ')}</p>`}
      ${t.historia.length > 1 && h`<p><b>Autonomía por versión:</b> ${t.historia.map(v => `versión ${v.n}: ${v.autonomia == null ? 'sin datos' : numero(v.autonomia) + ' %'}`).join(' → ')}</p>`}</section>`; })}
    ${p.avisos > 0 && h`<section class="tarjeta"><h2>Qué se hizo con los avisos</h2><ul class="lista">${RESULTADOS.map((x, i) => p.resultados[i] > 0 && h`<li><b>${p.resultados[i]}</b> ${x}</li>`)}</ul></section>`}
    <section class="tarjeta"><h2>Horas de apoyo del piloto</h2><p>Anota cuántas horas de apoyo directo hubo en el puesto cada semana. La semana 0 es antes de usar ${NOMBRE}. El piloto dura 10 semanas.</p>
      <div class="horas">${p.apoyo.map(x => h`<div><span>${x.semana ? 'Semana ' + x.semana : 'Antes'}</span><span class="bar"><i style="width:${x.horas / maxH * 100}%"></i></span><b>${numero(x.horas)} h</b>${g && h`<button class="mini no-print" data-ab="${x.id}" aria-label="Borrar ${x.semana ? 'semana ' + x.semana : 'antes'}">Borrar</button>`}</div>`)}</div>
      ${g && h`<form class="linea no-print" id="ap"><label>Semana<select name="semana">${Array.from({ length: 11 }, (_, i) => h`<option value="${i}" ${i === Math.min(10, (p.apoyo.at(-1)?.semana ?? -1) + 1) && 'selected'}>${i ? i : '0 (antes)'}</option>`)}</select></label><label>Horas<input name="horas" type="number" min="0" max="168" step="0.5" required></label><button>Guardar</button></form>`}</section>`;
  const imp = m.querySelector('#imp'); if (imp) imp.onclick = () => print();
  const c = m.querySelector('#copia');
  c.onclick = () => copiar([`${NOMBRE}, resumen de ${yo.org.nombre} al ${fecha(Date.now())}${yo.ejemplo ? ' (datos de ejemplo)' : ''}`, `Autonomía: ${a.pct == null ? 'faltan datos' : `${numero(a.pct)} % (${a.solos} de ${a.hechos} pasos)`}. Meta: 80 %.`, `Avisos vistos el mismo día: ${r.pct == null ? 'faltan datos' : `${numero(r.pct)} % (${r.mismoDia} de ${r.evaluables})`}. Meta: 90 %.`, `Permanencia a los 9 meses: ${q.pct == null ? 'faltan datos' : `${numero(q.pct)} % (${q.siguen} de ${q.base})`}. Meta: más de 60 %.`, `Horas de apoyo: ${baja == null ? 'faltan datos' : `de ${numero(base.horas)} a ${numero(ult.horas)} por semana`}. Meta: 25 % menos.`, ...p.tareas.filter(t => t.sesiones).map(t => `${t.titulo}, versión ${t.n}: autonomía ${t.autonomia == null ? 'sin datos' : numero(t.autonomia) + ' %'}. Pasos con ayuda: ${t.pasos.map((x, i) => x.ayudas && `paso ${i + 1} (${x.ayudas})`).filter(Boolean).join(', ') || 'ninguno'}.`)].join('\n'), c);
  const f = m.querySelector('#ap'); if (f) f.onsubmit = e => { e.preventDefault(); intenta(async () => { await api('apoyo.guardar', campos(f)); await redibujar(); }, f.querySelector('button')); };
  m.querySelectorAll('[data-ab]').forEach(b => { b.onclick = () => intenta(async () => { await api('apoyo.borrar', { id: b.dataset.ab }); await redibujar(); }, b); });
}

// ---------- cuenta ----------
async function cuenta(m, _, redibujar) {
  const g = yo.rol === 'gestora', e = g ? await api('equipo.lista') : null, pl = PLANES[yo.org.plan];
  m.innerHTML = h`${cabeza('Cuenta', `${yo.org.nombre} · plan ${pl.nombre}`)}
    ${g && h`<section class="tarjeta"><h2>Equipo</h2><ul class="lista">${e.usuarios.map(u => h`<li><b>${u.nombre}</b> ${ROLES[u.rol]} · ${u.email} ${!u.yo && !demo.activa && h`<button class="mini" data-uq="${u.id}">Quitar</button>`}</li>`)}${e.invitaciones.map(i => h`<li><b>${i.nombre}</b> ${ROLES[i.rol]} · invitación pendiente <button class="mini" data-ic="${i.token}">Copiar enlace</button> <button class="mini" data-ia="${i.id}">Anular</button></li>`)}</ul>
      ${demo.activa ? h`<p class="muted">En la demostración puedes cambiar de rol en la parte superior.</p>` : h`<form class="linea" id="inv"><label>Nombre<input name="nombre" maxlength="80" required></label><label>Rol<select name="rol"><option value="prevencion">Prevención de riesgos: aprueba la seguridad</option><option value="jefatura">Jefatura: ve y atiende avisos</option><option value="gestora">Gestión de inclusión: administra todo</option></select></label><button>Crear invitación</button></form><p class="muted">Copia el enlace y envíaselo a esa persona. Vence en 7 días.</p>`}</section>
    <section class="tarjeta"><h2>Plan</h2><p>${pl.pago ? `Tienes el plan ${pl.nombre}.` : 'Tienes el plan gratis: 1 tarea publicada, hasta 2 personas, ficha con QR y avisos de ayuda.'}</p>${!pl.pago && (yo.org.solicitoPlan ? h`<p class="nota-sol">Solicitaste el plan ${PLANES[yo.org.solicitoPlan].nombre}. El equipo de ${NOMBRE} debe activarlo. Se paga con factura y transferencia.</p>` : h`<p>Los planes de pago suman tareas y personas sin límite, seguridad aprobada, panel y uso sin conexión. Valores proyectados, sin IVA.</p><div class="acc"><button class="go" data-sp="empresa">Solicitar plan Empresa, ${pesos(29900)} al mes por puesto</button><button data-sp="fundacion">Solicitar plan Fundación, ${pesos(14900)} al mes por persona</button></div>`)}</section>
    <section class="tarjeta"><h2>Datos</h2><p>Todo lo que ${NOMBRE} guarda de tu organización, en un archivo.</p><div class="acc"><button id="exp">${puedeImprimir ? 'Descargar datos' : 'Copiar datos'}</button>${demo.activa && h`<button id="rei">Volver a los datos de ejemplo</button><button id="vac">Vaciar y probar desde cero</button>`}</div></section>`}
    ${!demo.activa && h`<form class="tarjeta" id="cl"><h2>Cambiar contraseña</h2><div class="dos"><label>Contraseña actual<input type="password" name="actual" autocomplete="current-password" required></label><label>Contraseña nueva (10 caracteres o más)<input type="password" name="nueva" minlength="10" autocomplete="new-password" required></label></div><button>Cambiar</button></form>`}`;
  const q = s => m.querySelector(s), todos = (s, f) => m.querySelectorAll(s).forEach(f);
  todos('[data-uq]', b => seguro(b, 'Toca otra vez para quitar', async () => { await api('equipo.quitar', { id: b.dataset.uq }); await redibujar(); }));
  todos('[data-ia]', b => { b.onclick = () => intenta(async () => { await api('equipo.anular', { id: b.dataset.ia }); await redibujar(); }, b); });
  todos('[data-ic]', b => { b.onclick = () => copiar(enlace('invitacion-' + b.dataset.ic), b); });
  todos('[data-sp]', b => { b.onclick = () => intenta(async () => { await api('plan.solicitar', { plan: b.dataset.sp }); yo = await api('yo'); await redibujar(); }, b); });
  const inv = q('#inv'); if (inv) inv.onsubmit = ev => { ev.preventDefault(); intenta(async () => { await api('equipo.invitar', campos(inv)); anunciar('Invitación creada. Copia el enlace.'); await redibujar(); }, inv.querySelector('button')); };
  const cl = q('#cl'); if (cl) cl.onsubmit = ev => { ev.preventDefault(); intenta(async () => { await api('clave.cambiar', campos(cl)); cl.reset(); anunciar('Contraseña cambiada.'); }, cl.querySelector('button')); };
  const ex = q('#exp'); if (ex) ex.onclick = () => intenta(async () => { const t = JSON.stringify(await api('org.exportar'), null, 2); puedeImprimir ? descargar(`${NOMBRE.toLowerCase()}-datos.json`, t, 'application/json') : await copiar(t, ex); });
  const re = q('#rei'); if (re) seguro(re, 'Se pierden tus cambios. Toca otra vez', async () => { demo.reiniciar(false); pendientes = null; ir('panel'); });
  const va = q('#vac'); if (va) seguro(va, 'Se pierden tus cambios. Toca otra vez', async () => { demo.reiniciar(true); pendientes = null; ir('panel'); });
}
