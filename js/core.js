// Reglas de la aplicación. Este archivo no usa red ni disco: lo ejecutan igual el
// servidor (con SQLite) y la demostración (con localStorage del navegador).
// Recibe un `db` con get, list, find, put y del, y un `ctx` con {user, ahora, id}.

import { NOMBRE } from './marca.js?v=737fd1aa86';

export class ErrorAmuley extends Error {
  constructor(mensaje, codigo = 400) { super(mensaje); this.codigo = codigo; }
}
const falla = (m, c) => { throw new ErrorAmuley(m, c); };

export const MOTIVOS = ['No entiendo este paso', 'Me falta algo', 'Quiero parar'];
export const OPINIONES = ['Fácil', 'Más o menos', 'Difícil'];
export const RESULTADOS = ['Corregí la instrucción', 'Cambié algo del puesto', 'Expliqué o mostré de nuevo', 'Entregué lo que faltaba', 'La persona paró'];
export const TERMINOS = ['Vencimiento del plazo', 'Fin de la obra', 'Renuncia', 'Otro motivo'];
export const ROLES = { gestora: 'Gestión de inclusión', prevencion: 'Prevención de riesgos', jefatura: 'Jefatura' };
// Precios proyectados por el equipo, sin IVA (Lean Canvas).
export const PLANES = {
  gratis: { nombre: 'Gratis', precio: 0, tareas: 1, personas: 2, pago: false },
  empresa: { nombre: 'Empresa', precio: 29900, tareas: Infinity, personas: Infinity, pago: true },
  fundacion: { nombre: 'Fundación', precio: 14900, tareas: Infinity, personas: Infinity, pago: true }
};
export const IMPLEMENTACION = 450000;
const DIA = 864e5;

// ---------- validación de entradas ----------
const texto = (v, campo, max, obligatorio = true) => {
  const s = String(v ?? '').replace(/\s+/g, ' ').trim();
  if (obligatorio && !s) falla(`Falta completar: ${campo}.`);
  if (s.length > max) falla(`${campo}: usa ${max} caracteres o menos.`);
  return s;
};
const entero = (v, min, max) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min; };
const idValido = v => typeof v === 'string' && /^[a-z0-9]{12,40}$/.test(v) ? v : falla('Identificador no válido.');
const fechaDia = (v, campo) => {
  const s = String(v || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(s))) falla(`${campo}: escribe una fecha válida.`);
  return s;
};
const lista = v => Array.isArray(v) ? v : [];

const limpiarPasos = pasos => {
  const p = lista(pasos);
  if (!p.length) falla('La tarea necesita al menos un paso.');
  if (p.length > 20) falla('Usa 20 pasos o menos. Si hay más, divide la tarea en dos.');
  return p.map((x, i) => {
    const paso = { titulo: texto(x.titulo, `Paso ${i + 1}, instrucción`, 90), detalle: texto(x.detalle, `Paso ${i + 1}, detalle`, 160, false), imagen: null, control: null };
    const im = x.imagen;
    if (im?.tipo === 'dibujo') paso.imagen = { tipo: 'dibujo', id: texto(im.id, 'Dibujo', 40) };
    if (im?.tipo === 'foto') paso.imagen = { tipo: 'foto', id: idValido(im.id), alt: texto(im.alt, `Paso ${i + 1}, descripción de la foto`, 140) };
    if (x.control) paso.control = { tipo: x.control.tipo === 'seguridad' ? 'seguridad' : 'revision', texto: texto(x.control.texto, `Paso ${i + 1}, texto del control`, 90) };
    return paso;
  });
};
const tieneSeguridad = t => !!t && t.pasos.some(p => p.control?.tipo === 'seguridad');

// ---------- ayudas ----------
const exige = (ctx, ...roles) => {
  if (!ctx.user) falla('Tu sesión terminó. Entra otra vez.', 401);
  if (roles.length && !roles.includes(ctx.user.rol)) falla('Tu rol no permite hacer esto.', 403);
  return ctx.user;
};
const mio = (db, ctx, tipo, id) => {
  const o = typeof id === 'string' ? db.get(tipo, id) : null;
  if (!o || o.org !== ctx.user.org) falla('No se encontró. Puede que alguien lo haya borrado.', 404);
  return o;
};
const plan = (db, org) => PLANES[db.get('org', org)?.plan] || PLANES.gratis;
const verGuia = (db, t) => {
  const v = db.get('version', t.publicada);
  return { token: t.clave, tarea: t.id, version: v.id, n: v.n, titulo: v.titulo, materiales: v.materiales, pasos: v.pasos, aprobada: v.aprobo ? v.fecha : null, sinConexion: plan(db, t.org).pago };
};
const publicar = (db, ctx, t, aprobo) => {
  const v = { id: ctx.id(), org: t.org, tarea: t.id, n: t.n + 1, ...t.borrador, fecha: ctx.ahora, aprobo };
  db.put('version', v);
  Object.assign(t, { n: v.n, publicada: v.id, estado: 'publicada', nota: '' });
  db.put('tarea', t);
  return t;
};
const pct = (a, b) => b ? Math.round(a / b * 1000) / 10 : null;
const mediana = xs => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export const diaChile = t => new Date(t).toLocaleDateString('en-CA', { timeZone: 'America/Santiago' });
export const sumarMeses = (dia, n) => {
  const [a, m, d] = dia.split('-').map(Number), f = new Date(Date.UTC(a, m - 1 + n, 1));
  const fin = new Date(Date.UTC(f.getUTCFullYear(), f.getUTCMonth() + 1, 0)).getUTCDate();
  f.setUTCDate(Math.min(d, fin));
  return f.toISOString().slice(0, 10);
};

// ---------- indicadores ----------
const pasosDe = (s, avisos) => {
  const conAyuda = new Set(avisos.filter(a => a.sesion === s.id && a.motivo < 2).map(a => a.paso));
  const hechos = s.hechos || [];
  return { hechos: hechos.length, solos: hechos.filter(i => !conAyuda.has(i)).length };
};
const autonomia = (ses, avisos) => {
  let h = 0, s = 0;
  for (const x of ses) { const p = pasosDe(x, avisos); h += p.hechos; s += p.solos; }
  return { hechos: h, solos: s, pct: pct(s, h) };
};
export function calcularPermanencia(personas, hoy) {
  const base = personas.filter(p => sumarMeses(p.ingreso, 9) <= hoy);
  const siguen = base.filter(p => !p.termino || p.termino >= sumarMeses(p.ingreso, 9)).length;
  return { base: base.length, siguen, pct: pct(siguen, base.length) };
}

// Hipótesis y metas del informe de validación. Las metas se fijaron antes de probar.
export function calcularValidacion(v) {
  const ps = lista(v.personas), cs = lista(v.clientes);
  const pasos = k => ps.flatMap(p => lista(p[k]).slice(0, 5));
  const llenos = k => ps.length === 5 && pasos(k).length === 25 && pasos(k).every(x => ['S', 'A', 'N'].includes(x));
  const solo = k => llenos(k) ? pct(pasos(k).filter(x => x === 'S').length, 25) : null;
  const siNo = (xs, k, n) => xs.length === n && xs.every(x => x[k] === 'Sí' || x[k] === 'No') ? xs.filter(x => x[k] === 'Sí').length : null;
  const tiempos = k => ps.length === 5 && ps.every(p => Number(p[k]) > 0) ? mediana(ps.map(p => Number(p[k]))) : null;
  const app = solo('app'), papel = solo('papel'), dif = app != null && papel != null ? Math.round(app - papel) : null;
  const ex = siNo(ps, 'explica', 5), ay = siNo(ps, 'ayuda', 5), co = siNo(cs, 'compromiso', 3);
  const y = (...x) => x.some(k => k === false) ? false : x.some(k => k == null) ? null : true;
  const c = (val, min) => val == null ? null : val >= min;
  return {
    filas: [
      { h: 'H1', nombre: `Pasos hechos sin ayuda con ${NOMBRE}`, meta: '80 % o más', valor: app, unidad: '%', cumple: c(app, 80) },
      { h: 'H1', nombre: 'Pasos hechos sin ayuda con papel', meta: 'Comparación', valor: papel, unidad: '%', cumple: undefined },
      { h: 'H1', nombre: `Diferencia a favor de ${NOMBRE}`, meta: '10 puntos o más', valor: dif, unidad: 'puntos', cumple: c(dif, 10) },
      { h: 'H2', nombre: 'Personas que explican para qué sirve', meta: '4 de 5 o más', valor: ex, unidad: 'de 5', cumple: c(ex, 4) },
      { h: 'H3', nombre: 'Personas que encuentran la ayuda en 2 toques o menos', meta: '4 de 5 o más', valor: ay, unidad: 'de 5', cumple: c(ay, 4) },
      { h: 'H4', nombre: 'Clientes con un compromiso comprobable', meta: '2 de 3 o más', valor: co, unidad: 'de 3', cumple: c(co, 2) },
      { h: '', nombre: 'Mediana de tiempo con papel', meta: 'Dato de apoyo', valor: tiempos('segPapel'), unidad: 'segundos', cumple: undefined },
      { h: '', nombre: `Mediana de tiempo con ${NOMBRE}`, meta: 'Dato de apoyo', valor: tiempos('segApp'), unidad: 'segundos', cumple: undefined }
    ],
    hipotesis: { H1: y(c(app, 80), c(dif, 10)), H2: c(ex, 4), H3: c(ay, 4), H4: c(co, 2) }
  };
}

// ---------- acciones ----------
export const acciones = {
  // --- persona trabajadora: sin cuenta, sin nombre, sin diagnóstico ---
  'guia.abrir'(db, ctx, { token }) {
    const t = db.find('tarea', idValido(token));
    if (!t?.publicada) falla('Esta guía no está disponible. Pide ayuda a la persona que te acompaña.', 404);
    return verGuia(db, t);
  },
  'puesto.abrir'(db, ctx, { token }) {
    const p = db.find('puesto', idValido(token));
    if (!p) falla('Este código ya no funciona. Pide ayuda a la persona que te acompaña.', 404);
    return { nombre: p.nombre, tareas: db.list('tarea', p.org).filter(t => t.puesto === p.id && t.publicada).map(t => verGuia(db, t)) };
  },
  'persona.abrir'(db, ctx, { token }) {
    const p = db.find('persona', idValido(token));
    if (!p || p.termino) falla('Este enlace ya no funciona. Pide ayuda a la persona que te acompaña.', 404);
    const ts = db.list('tarea', p.org).filter(t => t.publicada && (!p.puesto || t.puesto === p.puesto));
    return { codigo: p.codigo, sesiones: db.list('sesion', p.org).filter(s => s.persona === p.id).length, tareas: ts.map(t => verGuia(db, t)) };
  },
  'sesion.guardar'(db, ctx, d) {
    const id = idValido(d.id), v = db.get('version', idValido(d.version));
    if (!v) falla('La guía cambió. Ábrela otra vez.', 404);
    const antes = db.get('sesion', id);
    if (antes && antes.version !== v.id) falla('Sesión no válida.');
    const n = v.pasos.length, cuenta = a => Array.from({ length: n }, (_, i) => entero(lista(a)[i] ?? 0, 0, 86400));
    const persona = d.persona ? db.find('persona', idValido(d.persona)) : null;
    const ini = antes?.ini ?? Math.min(ctx.ahora, entero(d.ini, ctx.ahora - 30 * DIA, ctx.ahora));
    db.put('sesion', {
      id, org: v.org, tarea: v.tarea, version: v.id, persona: persona && persona.org === v.org ? persona.id : null, ini,
      fin: d.fin ? Math.min(ctx.ahora, entero(d.fin, ini, ctx.ahora)) : null,
      seg: cuenta(d.seg), voz: cuenta(d.voz), atras: cuenta(d.atras),
      hechos: [...new Set(lista(d.hechos).map(Number))].filter(i => Number.isInteger(i) && i >= 0 && i < n),
      op: [0, 1, 2].includes(d.op) ? d.op : null
    });
    return { ok: true };
  },
  'ayuda.pedir'(db, ctx, d) {
    const id = idValido(d.id), ya = db.get('aviso', id);
    if (ya) return { ok: true };
    const v = db.get('version', idValido(d.version));
    if (!v) falla('La guía cambió. Ábrela otra vez.', 404);
    const persona = d.persona ? db.find('persona', idValido(d.persona)) : null;
    const a = {
      id, org: v.org, sesion: idValido(d.sesion), tarea: v.tarea, version: v.id, persona: persona && persona.org === v.org ? persona.id : null,
      paso: entero(d.paso, 0, v.pasos.length - 1), motivo: entero(d.motivo, 0, 2),
      pedido: Math.min(ctx.ahora, entero(d.t, ctx.ahora - 30 * DIA, ctx.ahora)), recibido: ctx.ahora,
      visto: null, vistoPor: '', resuelto: null, resultado: null, nota: ''
    };
    db.put('aviso', a);
    ctx.alAvisar?.(a);
    return { ok: true };
  },
  'ayuda.estado'(db, ctx, { id }) {
    const a = db.get('aviso', idValido(id));
    if (!a) falla('Aviso no encontrado.', 404);
    return { visto: !!a.visto, quien: a.vistoPor, resuelto: !!a.resuelto };
  },

  // --- sitio público ---
  'solicitud.crear'(db, ctx, d) {
    const correo = texto(d.correo, 'Correo', 120);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) falla('Escribe un correo válido.');
    db.put('solicitud', { id: ctx.id(), org: '-', tipo: 'contacto', nombre: texto(d.nombre, 'Nombre', 80), organizacion: texto(d.organizacion, 'Organización', 100), correo, tarea: texto(d.tarea, 'Tarea', 300, false), fecha: ctx.ahora });
    return { ok: true };
  },

  // --- cuenta y equipo ---
  'yo'(db, ctx) {
    if (!ctx.user) return null;
    const o = db.get('org', ctx.user.org);
    return { nombre: ctx.user.nombre, rol: ctx.user.rol, org: { nombre: o.nombre, plan: o.plan, solicitoPlan: !!o.solicitoPlan }, ejemplo: !!o.ejemplo };
  },
  'equipo.lista'(db, ctx) {
    exige(ctx, 'gestora');
    return {
      usuarios: db.list('usuario', ctx.user.org).map(u => ({ id: u.id, nombre: u.nombre, email: u.email, rol: u.rol, yo: u.id === ctx.user.id })),
      invitaciones: db.list('invitacion', ctx.user.org).filter(i => i.vence > ctx.ahora).map(i => ({ id: i.id, nombre: i.nombre, rol: i.rol, token: i.clave, vence: i.vence }))
    };
  },
  'equipo.invitar'(db, ctx, d) {
    exige(ctx, 'gestora');
    if (!Object.hasOwn(ROLES, d.rol)) falla('Elige un rol.');
    const i = { id: ctx.id(), org: ctx.user.org, clave: ctx.id(), nombre: texto(d.nombre, 'Nombre', 80), rol: d.rol, vence: ctx.ahora + 7 * DIA };
    db.put('invitacion', i);
    return { token: i.clave };
  },
  'equipo.anular'(db, ctx, { id }) { exige(ctx, 'gestora'); mio(db, ctx, 'invitacion', id); db.del('invitacion', id); return { ok: true }; },
  'equipo.quitar'(db, ctx, { id }) {
    exige(ctx, 'gestora');
    const u = mio(db, ctx, 'usuario', id);
    if (u.id === ctx.user.id) falla('No puedes quitar tu propia cuenta.');
    for (const a of db.list('acceso', ctx.user.org)) if (a.usuario === id) db.del('acceso', a.id);
    for (const a of db.list('push', ctx.user.org)) if (a.usuario === id) db.del('push', a.id);
    db.del('usuario', id);
    return { ok: true };
  },
  'plan.solicitar'(db, ctx, d) {
    exige(ctx, 'gestora');
    const o = db.get('org', ctx.user.org), p = d.plan === 'fundacion' ? 'fundacion' : 'empresa';
    db.put('solicitud', { id: ctx.id(), org: o.id, tipo: 'plan', plan: p, organizacion: o.nombre, fecha: ctx.ahora });
    db.put('org', { ...o, solicitoPlan: p });
    return { ok: true };
  },
  'org.exportar'(db, ctx) {
    exige(ctx, 'gestora');
    const org = ctx.user.org, r = {};
    for (const k of ['puesto', 'tarea', 'version', 'persona', 'sesion', 'aviso', 'apoyo', 'validacion']) r[k] = db.list(k, org);
    return r;
  },

  // --- puestos ---
  'puesto.lista'(db, ctx) {
    exige(ctx);
    const ts = db.list('tarea', ctx.user.org);
    return db.list('puesto', ctx.user.org).map(p => ({ id: p.id, nombre: p.nombre, token: p.clave, tareas: ts.filter(t => t.puesto === p.id).length }));
  },
  'puesto.guardar'(db, ctx, d) {
    exige(ctx, 'gestora');
    const p = d.id ? mio(db, ctx, 'puesto', d.id) : { id: ctx.id(), org: ctx.user.org, clave: ctx.id() };
    p.nombre = texto(d.nombre, 'Nombre del puesto', 60);
    db.put('puesto', p);
    return { id: p.id };
  },
  'puesto.borrar'(db, ctx, { id }) {
    exige(ctx, 'gestora'); mio(db, ctx, 'puesto', id);
    if (db.list('tarea', ctx.user.org).some(t => t.puesto === id)) falla('Este puesto tiene tareas. Muévelas o bórralas primero.');
    for (const p of db.list('persona', ctx.user.org)) if (p.puesto === id) db.put('persona', { ...p, puesto: null });
    db.del('puesto', id);
    return { ok: true };
  },

  // --- tareas ---
  'tarea.lista'(db, ctx) {
    exige(ctx);
    return db.list('tarea', ctx.user.org).map(t => ({
      id: t.id, titulo: t.borrador.titulo, puesto: t.puesto, estado: t.estado, n: t.n, publicada: !!t.publicada,
      pasos: t.borrador.pasos.length, imagen: t.borrador.pasos.at(-1)?.imagen, seguridad: tieneSeguridad(t.borrador), nota: t.nota || ''
    }));
  },
  'tarea.ver'(db, ctx, { id }) {
    exige(ctx);
    const t = mio(db, ctx, 'tarea', id), v = t.publicada && db.get('version', t.publicada);
    return { id: t.id, token: t.clave, puesto: t.puesto, estado: t.estado, nota: t.nota || '', n: t.n, borrador: t.borrador, publicada: v ? { n: v.n, titulo: v.titulo, materiales: v.materiales, pasos: v.pasos, fecha: v.fecha, aprobo: v.aprobo } : null };
  },
  'tarea.guardar'(db, ctx, d) {
    exige(ctx, 'gestora');
    const t = d.id ? mio(db, ctx, 'tarea', d.id) : { id: ctx.id(), org: ctx.user.org, clave: ctx.id(), n: 0, publicada: null, nota: '' };
    mio(db, ctx, 'puesto', d.puesto);
    t.puesto = d.puesto;
    t.borrador = { titulo: texto(d.titulo, 'Nombre de la tarea', 70), materiales: texto(d.materiales, 'Materiales', 240, false), pasos: limpiarPasos(d.pasos) };
    t.estado = 'borrador'; // cualquier cambio anula una revisión en curso
    db.put('tarea', t);
    return { id: t.id };
  },
  'tarea.publicar'(db, ctx, { id }) {
    exige(ctx, 'gestora');
    const t = mio(db, ctx, 'tarea', id), p = plan(db, t.org);
    if (!t.publicada && db.list('tarea', t.org).filter(x => x.publicada).length >= p.tareas) falla('El plan gratis permite 1 tarea publicada. Para sumar más tareas, solicita el plan Empresa.', 402);
    // Quitar un control de seguridad ya aprobado también necesita aprobación.
    // Se compara con la última versión publicada, aunque la guía esté retirada.
    if (tieneSeguridad(t.borrador) || tieneSeguridad(db.list('version', t.org).find(v => v.tarea === t.id && v.n === t.n))) {
      if (!p.pago) falla('Los controles de seguridad los aprueba prevención de riesgos y son parte del plan Empresa. El plan gratis es para tareas de bajo riesgo.', 402);
      t.estado = 'revision'; t.nota = '';
      db.put('tarea', t);
      return { estado: t.estado };
    }
    return { estado: publicar(db, ctx, t, null).estado };
  },
  'tarea.aprobar'(db, ctx, { id }) {
    exige(ctx, 'prevencion');
    const t = mio(db, ctx, 'tarea', id);
    if (t.estado !== 'revision') falla('Esta tarea ya no está en revisión.');
    return { estado: publicar(db, ctx, t, ctx.user.nombre).estado };
  },
  'tarea.devolver'(db, ctx, { id, nota }) {
    exige(ctx, 'prevencion');
    const t = mio(db, ctx, 'tarea', id);
    if (t.estado !== 'revision') falla('Esta tarea ya no está en revisión.');
    db.put('tarea', { ...t, estado: 'devuelta', nota: texto(nota, 'Qué hay que corregir', 300) });
    return { ok: true };
  },
  'tarea.retirar'(db, ctx, { id }) {
    exige(ctx, 'gestora');
    db.put('tarea', { ...mio(db, ctx, 'tarea', id), publicada: null, estado: 'borrador' });
    return { ok: true };
  },
  'tarea.borrar'(db, ctx, { id }) {
    exige(ctx, 'gestora'); mio(db, ctx, 'tarea', id);
    for (const k of ['version', 'sesion', 'aviso']) for (const x of db.list(k, ctx.user.org)) if (x.tarea === id) db.del(k, x.id);
    db.del('tarea', id);
    return { ok: true };
  },
  'media.subir'(db, ctx, { b64 }) {
    exige(ctx, 'gestora');
    if (typeof b64 !== 'string' || b64.length > 14e5) falla('La foto es muy pesada. Usa una más pequeña.');
    const mime = b64.startsWith('/9j/') ? 'image/jpeg' : b64.startsWith('iVBORw0KGgo') ? 'image/png' : b64.startsWith('UklGR') ? 'image/webp' : falla('Usa una foto JPG, PNG o WebP.');
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) falla('La foto no se pudo leer.');
    const id = ctx.id();
    db.put('media', { id, org: ctx.user.org, mime, b64 });
    return { id };
  },

  // --- personas: solo código, puesto y fechas ---
  'persona.lista'(db, ctx) {
    exige(ctx, 'gestora');
    const ss = db.list('sesion', ctx.user.org);
    return db.list('persona', ctx.user.org).map(p => ({ id: p.id, codigo: p.codigo, puesto: p.puesto, ingreso: p.ingreso, termino: p.termino, motivo: p.motivo, token: p.clave, sesiones: ss.filter(s => s.persona === p.id).length }));
  },
  'persona.guardar'(db, ctx, d) {
    exige(ctx, 'gestora');
    const todas = db.list('persona', ctx.user.org);
    const p = d.id ? { ...mio(db, ctx, 'persona', d.id) } : { id: ctx.id(), org: ctx.user.org, clave: ctx.id() };
    p.codigo = texto(d.codigo, 'Código', 12).toUpperCase();
    if (!/^[A-Z0-9-]+$/.test(p.codigo)) falla('El código usa solo letras, números y guion, por ejemplo P-01. No escribas nombres.');
    if (todas.some(x => x.id !== p.id && x.codigo === p.codigo)) falla('Ese código ya existe.');
    p.puesto = d.puesto ? mio(db, ctx, 'puesto', d.puesto).id : null;
    p.ingreso = fechaDia(d.ingreso, 'Fecha de ingreso');
    p.termino = d.termino ? fechaDia(d.termino, 'Fecha de término') : null;
    if (p.termino && p.termino < p.ingreso) falla('La fecha de término es anterior al ingreso.');
    p.motivo = p.termino ? entero(d.motivo, 0, TERMINOS.length - 1) : null;
    if (!p.termino && todas.filter(x => x.id !== p.id && !x.termino).length >= plan(db, p.org).personas) falla('El plan gratis permite hasta 2 personas. Para sumar más, solicita el plan Empresa.', 402);
    db.put('persona', p);
    return { id: p.id };
  },
  'persona.borrar'(db, ctx, { id }) {
    exige(ctx, 'gestora'); mio(db, ctx, 'persona', id);
    for (const k of ['sesion', 'aviso']) for (const x of db.list(k, ctx.user.org)) if (x.persona === id) db.put(k, { ...x, persona: null });
    db.del('persona', id);
    return { ok: true };
  },

  // --- avisos de ayuda ---
  'aviso.lista'(db, ctx) {
    const u = exige(ctx, 'gestora', 'jefatura');
    const vs = new Map(db.list('version', u.org).map(v => [v.id, v])), ps = new Map(db.list('persona', u.org).map(p => [p.id, p.codigo]));
    const ts = new Map(db.list('tarea', u.org).map(t => [t.id, t])), us = new Map(db.list('puesto', u.org).map(p => [p.id, p.nombre]));
    return db.list('aviso', u.org).sort((a, b) => b.recibido - a.recibido).slice(0, 200).map(a => {
      const v = vs.get(a.version);
      return {
        id: a.id, motivo: a.motivo, paso: a.paso, pasos: v.pasos.length, instruccion: v.pasos[a.paso].titulo, imagen: v.pasos[a.paso].imagen, titulo: v.titulo, tarea: a.tarea,
        puesto: us.get(ts.get(a.tarea)?.puesto) || '', persona: u.rol === 'gestora' ? ps.get(a.persona) || '' : '',
        pedido: a.pedido, recibido: a.recibido, visto: a.visto, vistoPor: a.vistoPor, resuelto: a.resuelto, resultado: a.resultado, nota: a.nota
      };
    });
  },
  'aviso.ver'(db, ctx, { id }) {
    const u = exige(ctx, 'gestora', 'jefatura'), a = mio(db, ctx, 'aviso', id);
    if (!a.visto) db.put('aviso', { ...a, visto: ctx.ahora, vistoPor: u.nombre });
    return { ok: true };
  },
  'aviso.resolver'(db, ctx, { id, resultado, nota }) {
    const u = exige(ctx, 'gestora', 'jefatura'), a = mio(db, ctx, 'aviso', id);
    if (!(Number.isInteger(resultado) && RESULTADOS[resultado])) falla('Elige qué hiciste.');
    db.put('aviso', { ...a, visto: a.visto || ctx.ahora, vistoPor: a.vistoPor || u.nombre, resuelto: ctx.ahora, resultado, nota: texto(nota, 'Nota', 200, false) });
    return { ok: true };
  },

  // --- indicadores: hablan de instrucciones, no de personas ---
  'panel.ver'(db, ctx) {
    const u = exige(ctx, 'gestora', 'jefatura');
    if (!plan(db, u.org).pago) return { bloqueado: true };
    const ses = db.list('sesion', u.org), av = db.list('aviso', u.org), vs = db.list('version', u.org);
    const tareas = db.list('tarea', u.org).filter(t => t.n > 0).map(t => {
      const versiones = vs.filter(v => v.tarea === t.id).sort((a, b) => a.n - b.n), v = versiones.at(-1);
      const s = ses.filter(x => x.version === v.id), a = av.filter(x => x.version === v.id);
      return {
        id: t.id, titulo: v.titulo, n: v.n, sesiones: s.length, terminadas: s.filter(x => x.fin).length, autonomia: autonomia(s, av).pct,
        opiniones: OPINIONES.map((_, i) => s.filter(x => x.op === i).length),
        pasos: v.pasos.map((p, i) => ({
          titulo: p.titulo, ayudas: a.filter(x => x.paso === i).length, motivos: MOTIVOS.map((_, m) => a.filter(x => x.paso === i && x.motivo === m).length),
          voz: s.reduce((q, x) => q + (x.voz[i] || 0), 0), atras: s.reduce((q, x) => q + (x.atras[i] || 0), 0), seg: mediana(s.map(x => x.seg[i]).filter(Boolean))
        })),
        historia: versiones.map(x => { const sx = ses.filter(q => q.version === x.id); return { n: x.n, fecha: x.fecha, sesiones: sx.length, autonomia: autonomia(sx, av).pct }; })
      };
    });
    const vistos = av.filter(a => a.visto), mismoDia = vistos.filter(a => diaChile(a.visto) === diaChile(a.pedido)).length;
    // Un aviso de hoy sin ver todavía puede verse a tiempo: no cuenta como falla.
    const evaluables = av.filter(a => a.visto || diaChile(a.pedido) < diaChile(ctx.ahora)).length;
    return {
      sesiones: ses.length, terminadas: ses.filter(s => s.fin).length, avisos: av.length, autonomia: autonomia(ses, av),
      respuesta: { evaluables, mismoDia, pct: pct(mismoDia, evaluables), minutos: mediana(vistos.map(a => Math.max(0, a.visto - a.pedido) / 6e4)) },
      permanencia: calcularPermanencia(db.list('persona', u.org), diaChile(ctx.ahora)),
      resultados: RESULTADOS.map((_, i) => av.filter(a => a.resultado === i).length),
      apoyo: db.list('apoyo', u.org).sort((a, b) => a.semana - b.semana).map(({ id, semana, horas }) => ({ id, semana, horas })), tareas
    };
  },
  'apoyo.guardar'(db, ctx, d) {
    exige(ctx, 'gestora');
    const semana = entero(d.semana, 0, 10), horas = Math.round(Number(d.horas) * 10) / 10;
    if (d.horas === '' || !(horas >= 0 && horas <= 168)) falla('Escribe las horas de apoyo, de 0 a 168.');
    const ya = db.list('apoyo', ctx.user.org).find(a => a.semana === semana);
    db.put('apoyo', { id: ya?.id || ctx.id(), org: ctx.user.org, semana, horas });
    return { ok: true };
  },
  'apoyo.borrar'(db, ctx, { id }) { exige(ctx, 'gestora'); mio(db, ctx, 'apoyo', id); db.del('apoyo', id); return { ok: true }; },

  // --- validación con usuarios ---
  'validacion.ver'(db, ctx) {
    exige(ctx, 'gestora');
    return db.list('validacion', ctx.user.org)[0] || { personas: [], clientes: [] };
  },
  'validacion.guardar'(db, ctx, d) {
    exige(ctx, 'gestora');
    const de = (v, op) => op.includes(v) ? v : '';
    const marcas = v => Array.from({ length: 5 }, (_, i) => de(lista(v)[i], ['S', 'A', 'N']));
    const num = v => v === '' || v == null ? '' : entero(v, 0, 1e7);
    const ya = db.list('validacion', ctx.user.org)[0];
    db.put('validacion', {
      id: ya?.id || ctx.id(), org: ctx.user.org,
      personas: lista(d.personas).slice(0, 5).map(p => ({ papel: marcas(p.papel), app: marcas(p.app), segPapel: num(p.segPapel), segApp: num(p.segApp), explica: de(p.explica, ['Sí', 'No']), ayuda: de(p.ayuda, ['Sí', 'No']), opPapel: de(p.opPapel, OPINIONES), opApp: de(p.opApp, OPINIONES), frase: texto(p.frase, 'Frase', 300, false), traba: texto(p.traba, 'Dónde se trabó', 300, false) })),
      clientes: lista(d.clientes).slice(0, 3).map(c => ({ cargo: texto(c.cargo, 'Cargo', 80, false), explica: de(c.explica, ['Sí', 'No']), compromiso: de(c.compromiso, ['Sí', 'No']), cual: texto(c.cual, 'Compromiso', 200, false), util: texto(c.util, 'Lo más útil', 300, false), falta: texto(c.falta, 'Lo que falta', 300, false), precio: num(c.precio), frase: texto(c.frase, 'Frase', 300, false) }))
    });
    return { ok: true };
  }
};

export function ejecutar(db, ctx, accion, datos) {
  if (!Object.hasOwn(acciones, accion)) falla('Acción desconocida.', 404);
  return acciones[accion](db, ctx, datos && typeof datos === 'object' ? datos : {});
}
export const nuevoId = () => {
  const abc = 'abcdefghijkmnpqrstuvwxyz23456789', b = crypto.getRandomValues(new Uint8Array(20));
  return Array.from(b, x => abc[x & 31]).join('');
};
