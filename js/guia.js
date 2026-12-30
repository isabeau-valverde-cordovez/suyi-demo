// La guía que usa la persona trabajadora. Es la pantalla del prototipo de prueba en mesa,
// con aviso real, reanudación y uso sin conexión.
import { LOGO, NOMBRE } from './marca.js?v=737fd1aa86';
import { MOTIVOS, OPINIONES, nuevoId } from './core.js?v=737fd1aa86';
import { TAMANOS, AYUDAS } from './accesibilidad.js?v=737fd1aa86';
import { cara } from './dibujos.js?v=737fd1aa86';
import { h, crudo, imagen, decir, callar, pref, cambiarPref, guardarLocal, leerLocal } from './util.js?v=737fd1aa86';
import { api, SinRed } from './api.js?v=737fd1aa86';

// ---------- cola: nada se pierde si se corta la señal ----------
const COLA = 'amuley-cola';
let vaciando = null;
export const encolar = (accion, datos) => {
  // Una misma sesión se guarda varias veces: basta con enviar la última.
  const c = leerLocal(COLA, []).filter(x => !(accion === 'sesion.guardar' && x.accion === accion && x.datos.id === datos.id));
  c.push({ accion, datos }); const ok = guardarLocal(COLA, c);
  return ok ? vaciar() : api(accion, datos).then(() => true, () => false);
};
export function vaciar() {
  return vaciando ||= (async () => {
    await null; // sin esto, una cola vacía termina antes de asignar `vaciando` y lo deja trabado
    try {
      for (let c; (c = leerLocal(COLA, [])).length;) {
        // La ayuda va primero: es lo urgente.
        const x = c.find(q => q.accion === 'ayuda.pedir') || c[0];
        try { await api(x.accion, x.datos); }
        catch (e) { if (e instanceof SinRed || e.codigo === 429 || e.codigo >= 500) return false; }
        const igual = JSON.stringify(x);
        guardarLocal(COLA, leerLocal(COLA, []).filter(q => JSON.stringify(q) !== igual));
      }
      return true;
    } finally { vaciando = null; }
  })();
}
export const enCola = id => leerLocal(COLA, []).some(x => x.datos.id === id);
addEventListener('online', vaciar);
setInterval(() => { if (leerLocal(COLA, []).length) vaciar(); }, 20000);

// ---------- adaptadores ----------
export const conAviso = persona => ({
  guardar: s => encolar('sesion.guardar', { ...s, persona }),
  ayuda: (a, s) => encolar('sesion.guardar', { ...s, persona }).then(() => encolar('ayuda.pedir', { ...a, version: s.version, sesion: s.id, persona })),
  estado: id => api('ayuda.estado', { id })
});

export function montarGuia(el, guia, { adapt, salir, aviso, enfocar = true, textoSalir = 'Inicio' }) {
  const n = guia.pasos.length, clave = 'amuley-curso-' + guia.token;
  let v = 'tarea', i = 0, ok = false, motivo = 0, s = null, desde = 0, envio = '', idAviso = null, reloj = 0, vivo = true;
  const pendiente = () => {
    const p = adapt.estado ? leerLocal(clave, null) : null;
    return p && p.s.version === guia.version && Date.now() - p.t < 12 * 36e5 ? p : null;
  };

  const contar = () => { if (s && desde) { s.seg[i] = (s.seg[i] || 0) + Math.round((Date.now() - desde) / 1000); desde = Date.now(); } };
  const guardar = () => {
    adapt.guardar(structuredClone(s));
    if (adapt.estado) guardarLocal(clave, s.fin ? null : { s, i, t: Date.now() });
  };
  const leerPaso = () => { const p = guia.pasos[i]; const bien = decir([p.titulo, p.detalle, p.control?.texto].filter(Boolean).map(t => t.replace(/[.]?$/, '.')).join(' ')); if (!bien) pie('No se pudo leer en voz alta en este equipo.'); };
  const pie = t => { const e = el.querySelector('.g-nota'); if (e) e.textContent = t; };

  const vistas = {
    tarea: (q = pendiente()) => [h`<h1 tabindex="-1">${guia.titulo}</h1><div class="pic">${imagen(guia.pasos[n - 1].imagen)}</div>
      <p>${n === 1 ? 'Es 1 paso.' : `Son ${n} pasos.`} Puedes ir a tu ritmo.</p>
      ${guia.materiales && h`<div class="g-caja"><h2>Necesitas</h2><p>${guia.materiales}.</p></div>`}
      ${q ? h`<p class="g-aviso">Dejaste esta tarea en el paso ${q.i + 1}.</p><button class="go" data-a="seguir">Seguir en el paso ${q.i + 1}</button><button data-a="empezar">Empezar de nuevo</button>` : h`<button class="go" data-a="empezar">Empezar</button>`}`],
    paso: () => {
      const p = guia.pasos[i], c = p.control;
      return [h`<div class="prog" aria-hidden="true">${guia.pasos.map((_, k) => h`<i class="${k <= i ? 'on' : ''}"></i>`)}</div>
        <p class="n">Paso ${i + 1} de ${n}</p><h1 tabindex="-1">${p.titulo}</h1>
        ${p.imagen && h`<div class="pic">${imagen(p.imagen)}</div>`}${p.detalle && h`<p>${p.detalle}</p>`}
        ${c && h`${c.tipo === 'seguridad' && h`<p class="g-seg">Control de seguridad</p>`}<button class="check" data-a="ok" aria-pressed="${String(ok)}">${ok ? '✓ ' : ''}${c.texto}</button>
        ${!ok && h`<p class="g-aviso">Para seguir, revisa y toca el botón blanco.</p>`}`}
        ${(!c || ok) && h`<button class="go" data-a="sig">${i < n - 1 ? 'Listo, siguiente' : 'Listo, terminé'}</button>`}
        ${i > 0 && h`<button data-a="ant">Volver al paso anterior</button>`}<p class="g-nota" role="status"></p>`,
      h`<button data-a="oir">Escuchar</button><button class="help" data-a="ayuda">Necesito ayuda</button>`];
    },
    ayuda: () => [h`<h1 tabindex="-1">¿Qué necesitas?</h1>${MOTIVOS.map((m, k) => h`<button data-m="${k}">${m}</button>`)}<button data-a="volver">Volver a la tarea</button>`],
    avisado: () => [h`<h1 tabindex="-1">Ayuda pedida</h1><div class="g-caja"><p><b>Pediste:</b> ${MOTIVOS[motivo]}.</p>
      <p class="g-envio" role="status">${envio}</p></div>
      <button class="go" data-a="volver">Volver a la tarea</button>${motivo === 2 && h`<button data-a="salir">Parar por ahora</button>`}`],
    fin: () => [h`<h1 tabindex="-1">Terminaste la tarea</h1><div class="pic">${imagen(guia.pasos[n - 1].imagen)}</div>
      <h2>¿Cómo fue usar la guía?</h2><div class="three">${OPINIONES.map((o, k) => h`<button data-o="${k}" aria-pressed="${String(s.op === k)}">${crudo(cara(k))}${o}</button>`)}</div>
      <p class="muted" role="status">${s.op != null ? 'Gracias. ' : ''}Tu respuesta sirve para mejorar la guía. No es una nota para ti.</p><button data-a="otra">Hacer la tarea otra vez</button><button data-a="salir">${textoSalir === 'Inicio' ? 'Volver al inicio' : textoSalir}</button>`],
    ajustes: () => [h`<h1 tabindex="-1">Cómo quieres ver la guía</h1>
      <h2 id="g-tam">Tamaño de la letra</h2><div class="g-tam" role="group" aria-labelledby="g-tam">${TAMANOS.map(([t, n], i) => h`<button data-t="${i}" aria-label="${t}, ${n}" aria-pressed="${String(pref.tam === i)}">${t}</button>`)}</div>
      ${[['contraste', 'Más contraste'], ['quieto', 'Pausar animaciones'], ['auto', 'Leer cada paso en voz alta'], ['lenta', 'Voz más lenta'], ...AYUDAS.filter(([k]) => pref[k])].map(([k, t]) => h`<button class="check" data-p="${k}" aria-pressed="${String(pref[k])}">${pref[k] ? '✓ ' : ''}${t}</button>`)}
      <button class="go" data-a="${s && !s.fin ? 'volver' : 'cerrar'}">Listo</button>`]
  };
  const pinta = (foco = true) => {
    const [m, f] = vistas[v]();
    el.innerHTML = h`<div class="guia"><header>${v !== 'tarea' || salir ? h`<button data-a="salir">${textoSalir}</button>` : ''}<span class="g-marca">${crudo(LOGO)}${NOMBRE}</span>${v !== 'ajustes' && h`<button data-a="ajustes" aria-label="Letra, contraste y voz">Aa</button>`}</header><main>${m}</main>${f && h`<footer>${f}</footer>`}</div>`;
    if (foco) el.querySelector('h1').focus({ preventScroll: true });
    if (foco && v === 'paso' && pref.auto) leerPaso();
  };
  const ir = x => { callar(); v = x; pinta(); };

  async function pedir(m) {
    motivo = m; idAviso = nuevoId();
    const a = { id: idAviso, paso: i, motivo: m, t: Date.now() }, mio = idAviso;
    (s.ayuda ||= []).push({ i, h: m, t: a.t });
    envio = adapt.estado ? 'Enviando el aviso…' : 'Levanta la mano. La persona que te acompaña va a venir.';
    ir('avisado'); aviso?.({ ...a, guia });
    if (!adapt.estado) return guardar();
    guardarLocal(clave, { s, i, t: Date.now() });
    const { ayuda, ...ses } = s;
    await adapt.ayuda(a, structuredClone(ses)).catch(() => {});
    if (mio === idAviso) seguirAviso(mio);
  }
  const di = t => { if (t === envio) return; envio = t; const e = el.querySelector('.g-envio'); if (e) e.textContent = t; };
  async function seguirAviso(id) {
    clearTimeout(reloj);
    if (!vivo || id !== idAviso) return;
    let fin = false;
    if (enCola(id)) di('No hay señal. El aviso se enviará solo cuando vuelva. Ahora levanta la mano o busca a una persona cerca.');
    else try {
      const r = await adapt.estado(id);
      if (id !== idAviso) return;
      fin = r.resuelto;
      di(r.visto ? `${r.quien} vio tu aviso.` : 'El aviso se envió. Espera aquí. Si nadie viene, levanta la mano o busca a una persona cerca.');
    } catch (e) { if (!(e instanceof SinRed)) return di('El aviso no se pudo enviar. Levanta la mano o busca a una persona cerca.'); }
    if (!fin) reloj = setTimeout(() => seguirAviso(id), 4000);
  }

  const clic = e => {
    const b = e.target.closest('button'); if (!b) return;
    const { a, m, o, p } = b.dataset;
    if (m) return void pedir(+m);
    if (o) { s.op = +o; guardar(); return pinta(false); }
    const t = e.target.closest('[data-t]')?.dataset.t;
    if (t) { cambiarPref('tam', Number(t)); pinta(false); return el.querySelector(`[data-t="${t}"]`).focus(); }
    if (p) { cambiarPref(p); pinta(false); return (el.querySelector(`[data-p=${p}]`) || el.querySelector('h1')).focus(); }
    if (a === 'empezar' || a === 'otra') { s = { id: nuevoId(), version: guia.version, ini: Date.now(), fin: null, seg: [], voz: [], atras: [], hechos: [], op: null }; i = 0; ok = false; idAviso = null; desde = Date.now(); guardar(); return ir('paso'); }
    if (a === 'seguir') { ({ s, i } = pendiente()); ok = false; desde = Date.now(); return ir('paso'); }
    if (a === 'oir') { s.voz[i] = (s.voz[i] || 0) + 1; guardar(); return leerPaso(); }
    if (a === 'ok') { ok = !ok; pinta(false); return el.querySelector('[data-a=ok]').focus(); }
    if (a === 'sig') {
      if (guia.pasos[i].control && !ok) return;
      contar(); if (!s.hechos.includes(i)) s.hechos.push(i); ok = false;
      if (i < n - 1) { i++; guardar(); return ir('paso'); }
      s.fin = Date.now(); desde = 0; guardar(); return ir('fin');
    }
    if (a === 'ant') { contar(); s.atras[i] = (s.atras[i] || 0) + 1; i--; ok = false; guardar(); return ir('paso'); }
    if (a === 'ayuda') { contar(); desde = 0; return ir('ayuda'); }
    if (a === 'volver') { desde = Date.now(); return ir('paso'); }
    if (a === 'ajustes') { if (v === 'paso') { contar(); desde = 0; } ajustesDesde = v; return ir('ajustes'); }
    if (a === 'cerrar') return ir(ajustesDesde);
    if (a === 'salir') { if (s && !s.fin) { contar(); desde = 0; guardar(); } callar(); if (salir) return salir(); s = null; return ir('tarea'); }
  };
  let ajustesDesde = 'tarea';
  el.addEventListener('click', clic);
  pinta(enfocar);
  return () => { vivo = false; clearTimeout(reloj); callar(); el.removeEventListener('click', clic); };
}
