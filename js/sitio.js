// Sitio público, prueba en mesa y acceso.
import { LOGO, NOMBRE, PRUEBAS } from './marca.js?v=578b55df93';
import { MOTIVOS, OPINIONES, PLANES, IMPLEMENTACION } from './core.js?v=578b55df93';
import { dibujo } from './dibujos.js?v=578b55df93';
import { PLANTILLAS } from './plantillas.js?v=578b55df93';
import { h, crudo, hora, pesos, numero, leerLocal, guardarLocal, copiar, anunciar } from './util.js?v=578b55df93';
import { menuAcc } from './accesibilidad.js?v=578b55df93';
import { api, demo } from './api.js?v=578b55df93';
import { montarGuia } from './guia.js?v=578b55df93';
import { intenta } from './panel.js?v=578b55df93';

const ir = r => { location.hash = r; };
const DONACION = 24, MINIMO = 553553;
const FUENTES = [
  ['Poblete Sandoval y González Maldonado (2026), Fundación Chilena para la Discapacidad: contratos, términos y permanencia', 'https://observatoriodiscapacidad.cl/wp-content/uploads/2026/05/N%C2%B01-Analisis-y-propuestas-para-impulsar-una-inclusion-laboral-de-calidad-en-personas-en-situacion-de-discapacidad.pdf'],
  ['El Mostrador (2026): donación de 24 ingresos mínimos por cupo', 'https://www.elmostrador.cl/noticias/pais/2026/01/12/empresas-con-mas-de-100-trabajadores-deben-informar-cumplimiento-de-la-ley-de-inclusion/'],
  ['KPMG Chile (2026): ingreso mínimo mensual de $553.553', 'https://assets.kpmg.com/content/dam/kpmgsites/cl/pdf/alerta-laboral/2026/06/22-06_Alerta%20Laboral%20IMM.pdf.coredownload.inline.pdf'],
  ['Ministerio del Trabajo (2026): Subsidio Unificado al Empleo', 'https://www.mintrab.gob.cl/subsidio-unificado-al-empleo/'],
  ['Damianidou et al. (2018): metaanálisis de 41 estudios sobre tecnología y empleo', 'https://doi.org/10.1080/20473869.2018.1439819'],
  ['G5 Noticias (2023): ECA DISC', 'https://g5noticias.cl/2023/12/03/la-fundacion-chilena-para-la-discapacidad-anuncio-el-lanzamiento-de-innovadora-aplicacion-que-fomenta-entornos-laborales-inclusivos-como-una-nueva-accion-para-promover-entornos-laborales-inclusivos/'],
  ['Fundación ONCE (s. f.): Ayho', 'https://ayho.fundaciononce.es/ParaEntidades'],
  ['CreateAbility (s. f.): QMinder', 'https://createabilityinc.com/qminder-task-prompting/'],
  ['Naciones Unidas (2015): Agenda 2030', 'https://docs.un.org/es/A/RES/70/1']
];
export const marcoSitio = (cuerpo, clase = '') => h`<header class="s-top"><a class="marca" href="#inicio">${crudo(LOGO)}${NOMBRE}</a>${menuAcc()}
  <nav aria-label="Principal"><a href="#como-funciona">Cómo funciona</a><a href="#ahorro">Ahorro</a><a href="#planes">Planes</a><a href="#prueba">Probar una tarea</a><a class="boton" href="#entrar">Entrar</a></nav></header>
  <main id="contenido" class="${clase}">${cuerpo}</main>
  <footer class="s-pie"><div><p class="marca">${crudo(LOGO)}${NOMBRE}</p><p>La ley abrió la puerta del trabajo. ${NOMBRE} busca que las personas se queden.</p></div>
  <nav aria-label="Pie"><a href="#prueba">Probar una tarea</a><a href="#validacion">Cómo lo vamos a comprobar</a><a href="#privacidad">Privacidad</a><a href="#fuentes">Fuentes</a><a href="#contacto">Contacto</a></nav></footer>`;

const aGuia = k => ({ token: 'mesa' + k, version: 'mesa' + k, titulo: PLANTILLAS[k].titulo, materiales: PLANTILLAS[k].materiales, pasos: PLANTILLAS[k].pasos });

export function vistaInicio(el, seccion) {
  el.innerHTML = marcoSitio(h`
  <section class="hero"><div class="ancho"><div class="h-txt"><h1 tabindex="-1">Cada tarea del trabajo, explicada paso a paso</h1>
    <p>${NOMBRE} guía a personas con discapacidad en su puesto y avisa a quien las acompaña en qué paso necesitan ayuda. El propósito es que trabajen con autonomía y conserven su empleo.</p>
    <div class="acc"><a class="boton sol" href="#contacto">Probar en mi empresa</a><a class="boton claro" href="#entrar">Ver el panel</a></div>
    <div class="h-aviso" id="h-aviso" aria-live="polite"><p class="muted">Prueba el teléfono. Si tocas «Necesito ayuda», aquí verás lo que recibe la gestora.</p></div></div>
    <div class="telefono" id="fono"></div></div></section>

  <section class="ancho"><h2>Las personas entran a trabajar, pero no se quedan</h2>
    <div class="cifras"><div><strong>62 %</strong><p>de los contratos de personas con discapacidad registrados en Chile ya terminó: 93.872 de 150.311, a marzo de 2026.</p></div>
    <div><strong>37 %</strong><p>seguía en su puesto a los nueve meses, entre 3.487 personas que ingresaron con apoyo de organizaciones.</p></div>
    <div><strong>22 %</strong><p>de los términos son renuncias. Ahí, una instrucción clara y una ayuda a tiempo pueden influir.</p></div></div>
    <p class="muted">Otro 44 % termina por plazo u obra, y eso ninguna aplicación lo cambia. <a href="#fuentes">Ver fuentes</a></p></section>

  <section class="noche" id="como-funciona"><div class="ancho"><h2>Cuatro funciones que trabajan juntas</h2><div class="cuatro-f">
    ${[['carpeta-hojas', 'Un paso a la vez', 'Se escanea el código QR del puesto y aparece un paso por pantalla, con imagen, lectura fácil y voz. Sin crear una cuenta.'],
      ['pasillo-libre', 'Controles que no se saltan', 'Prevención de riesgos aprueba los pasos de seguridad. La guía no avanza sin confirmarlos.'],
      ['carpeta-lapiz', 'Ayuda desde el paso exacto', 'Con dos toques, la gestora recibe la tarea, el paso y el tipo de dificultad.'],
      ['carpeta-revisar', 'Un panel que mejora las guías', 'Muestra qué instrucción falla, no qué persona falla. La empresa corrige el puesto.']].map(([d, t, p]) => h`<article>${crudo(dibujo(d))}<h3>${t}</h3><p>${p}</p></article>`)}</div></div></section>

  <section class="ancho"><h2>Para quién es</h2><div class="tres">
    ${[['Persona trabajadora', `Usa ${NOMBRE} gratis. Repasa un paso las veces que quiera, sin tener que preguntar. No es una nota ni una vigilancia: no hay GPS ni diagnóstico.`],
      ['Gestora de inclusión y empresa', 'Sabe en el mismo turno dónde surgió la duda. Tiene una adaptación concreta del puesto y datos para responder ante su gerencia.'],
      ['Fundación de inclusión', 'El apoyo sigue en el puesto cuando el preparador laboral no está. No parte de cero con cada material.']].map(([t, p]) => h`<article><h3>${t}</h3><p>${p}</p></article>`)}</div>
    <p>El foco inicial es la discapacidad intelectual. Los apoyos se eligen por necesidad y nunca por diagnóstico: letra grande, contraste, voz, teclado y lector de pantalla sirven también a otras personas.</p></section>

  <section class="rosa" id="ahorro"><div class="ancho"><h2>Cuánto cuesta un cupo sin cubrir</h2><p>Si la empresa opta por donar en vez de contratar, aporta 24 ingresos mínimos al año por cada cupo. La ley lo permite solo por razones fundadas.</p>
    <div class="calc"><form id="calc"><label for="c-cupos">Cupos sin cubrir<input id="c-cupos" type="number" min="0" max="500" value="1"></label><label for="c-min">Ingreso mínimo mensual<input id="c-min" type="number" min="0" value="${MINIMO}"></label><label for="c-puestos">Puestos con ${NOMBRE}<input id="c-puestos" type="number" min="0" max="500" value="1"></label><label for="c-sedes">Sedes por implementar<input id="c-sedes" type="number" min="0" max="100" value="1"></label></form><div id="c-res" aria-live="polite"></div></div>
    <p class="muted">Los precios son proyectados y no incluyen IVA. La comparación no considera el sueldo y supone que el cupo se mantiene, algo que el piloto debe comprobar. Desde octubre de 2026, el Subsidio Unificado al Empleo aporta a la empresa hasta el 20 % del sueldo por un máximo de 15 meses, si la persona cumple los requisitos. Lo recibe la empresa, no ${NOMBRE}.</p></div></section>

  <section class="ancho"><h2>Qué tiene ${NOMBRE} que otras soluciones no reúnen</h2><p>Las guías por pasos y los códigos QR ya existen. Lo nuevo es combinarlos con seguridad aprobada y ayuda desde el paso exacto.</p>
    <table class="stack"><thead><tr><th>Solución</th><th>Qué ofrece</th><th>Qué deja libre</th></tr></thead><tbody>${[['Preparador laboral', 'Apoyo humano, uno a uno', 'No puede estar toda la jornada en el puesto'], ['Instructivo en papel', 'Queda a la vista en el puesto', 'No avisa si alguien se detiene'], ['ECA DISC (Chile)', 'Calendario de tareas, metas, chat y videollamada', 'No informa una guía por pasos en el puesto'], ['Ayho (España)', 'Tareas por pasos con texto, imagen o video', 'Se ofrece a entidades sociales, no a empresas'], ['QMinder (Estados Unidos)', 'Código QR que abre instrucciones y avisa al terminar', 'No informa ayuda en vivo desde el paso'], [NOMBRE, 'Tareas del puesto, seguridad aprobada y ayuda desde el paso exacto', 'Falta probar su eficacia en un piloto']].map((f, i) => h`<tr class="${i === 5 && 'nuestra'}"><td data-l="Solución"><b>${f[0]}</b></td><td data-l="Qué ofrece">${f[1]}</td><td data-l="Deja libre">${f[2]}</td></tr>`)}</tbody></table>
    <p class="muted">Según información pública revisada en diciembre de 2026. Que una fuente no informe una función no prueba que no exista.</p></section>

  <section class="rosa" id="planes"><div class="ancho"><h2>Se prueba gratis y se paga para crecer</h2><div class="tres planes">
    ${[['gratis', 'Para comprobar si sirve', ['1 tarea de bajo riesgo', 'Hasta 2 personas', 'Ficha con código QR', 'Avisos de ayuda']], ['empresa', 'al mes por puesto', ['Tareas y personas sin límite', 'Seguridad aprobada por prevención', 'Panel de indicadores', 'Uso sin conexión']], ['fundacion', 'al mes por persona, tarifa social', ['Todo lo del plan Empresa', 'Para fundaciones de inclusión laboral']]].map(([k, s, xs]) => h`<article><h3>${PLANES[k].nombre}</h3><p class="precio">${pesos(PLANES[k].precio)}</p><p>${s}</p><ul>${xs.map(x => h`<li>${x}</li>`)}</ul></article>`)}</div>
    <p>La implementación cuesta ${pesos(IMPLEMENTACION)} por sede, una sola vez. La ayuda y los apoyos de accesibilidad son gratis en todos los planes. <span class="muted">Valores proyectados, sin IVA.</span></p></div></section>

  <section class="ancho" id="validacion"><h2>En qué estamos</h2><p>${NOMBRE} todavía no tiene clientes ni resultados con usuarios. Estas son las metas que vamos a comprobar, no logros.</p>
    <div class="cifras metas"><div><strong>80 %</strong><p>de los pasos hechos sin ayuda, comparado con una instrucción en papel.</p></div><div><strong>90 %</strong><p>de las dificultades conocidas en el mismo turno.</p></div><div><strong>+60 %</strong><p>de las personas en su puesto a los nueve meses. Hoy la referencia es 37 %.</p></div><div><strong>−25 %</strong><p>de horas de apoyo directo en un piloto de 10 semanas.</p></div></div>
    <div class="dos-c"><div><h3>Ya funciona</h3><ul><li>Guía por pasos con imagen, lectura fácil y voz</li><li>Código QR y ficha imprimible</li><li>Controles que no se pueden saltar</li><li>Aviso de ayuda y panel para la gestora</li><li>Uso sin conexión</li></ul></div><div><h3>Falta</h3><ul><li>Probar con personas usuarias y en un puesto real</li><li>Videos del puesto</li><li>Módulos para otras discapacidades, desde 2030</li><li>Biblioteca de tareas validadas con trabajadores</li></ul></div></div>
    <div class="pruebas"><h3>Pruébalo</h3><div class="acc">${!demo.activa && h`<a class="boton" href="${PRUEBAS.demo}" target="_blank" rel="noopener">Demostración completa</a>`}<a class="boton" href="${PRUEBAS.mesa}" target="_blank" rel="noopener">Prueba en mesa</a></div><p class="muted">Se abre en otra pestaña.</p></div>
    <p>Hay respaldo indirecto: un metaanálisis de 41 estudios concluyó que la tecnología apoya el trabajo de personas con discapacidad intelectual. No evaluó ${NOMBRE}.</p>
    <h3>Aporte a los Objetivos de Desarrollo Sostenible</h3><ul class="ods"><li><b>4.5</b> Formación en igualdad</li><li><b>8.5</b> Trabajo decente para todas las personas</li><li><b>10.2</b> Inclusión social y económica</li></ul></section>

  <section class="noche" id="contacto"><div class="ancho dos-c"><div><h2>Elige una tarea y probémosla</h2><p>Buscamos una empresa de Antofagasta para un piloto de 10 semanas, con 3 a 5 personas y una tarea repetitiva de bajo riesgo.</p><p>También puedes empezar por tu cuenta con el plan gratis.</p><a class="boton claro" href="#${demo.activa ? 'entrar' : 'crear-cuenta'}">Empezar gratis</a></div>
    <form id="cont">${demo.activa ? h`<p><b>Esta es una versión de demostración.</b> El formulario muestra cómo funciona, pero no envía tus datos a nadie.</p>` : ''}<label for="k-nombre">Tu nombre<input id="k-nombre" name="nombre" maxlength="80" autocomplete="name" required></label><label for="k-org">Empresa o fundación<input id="k-org" name="organizacion" maxlength="100" autocomplete="organization" required></label><label for="k-correo">Correo<input id="k-correo" name="correo" type="email" maxlength="120" autocomplete="email" required></label><label for="k-tarea">¿Qué tarea te gustaría probar? (opcional)<textarea id="k-tarea" name="tarea" rows="3" maxlength="300"></textarea></label><button class="go">${demo.activa ? 'Probar el formulario' : 'Enviar'}</button><p id="k-ok" role="status"></p></form></div></section>

  <section class="ancho" id="privacidad"><h2>Privacidad</h2><div class="dos-c"><div><h3>Qué guarda</h3><ul><li>Un código por persona, como P-01, su puesto y sus fechas de ingreso y término</li><li>Pasos hechos, tiempos, audios escuchados y ayudas pedidas</li><li>El nombre y el correo de quienes usan el panel</li></ul></div><div><h3>Qué no hace</h3><ul><li>No pide nombre, RUT ni diagnóstico de la persona trabajadora</li><li>No usa GPS, cámara ni micrófono para vigilar</li><li>No entrega un puntaje por persona. Los registros no deben usarse para evaluar ni despedir</li></ul></div></div><p>La persona puede ver qué se guarda y pedir que se borre. La nueva ley de datos personales, Ley 21.719, regirá desde el 15 de octubre de 2027.</p></section>
  <section class="ancho" id="fuentes"><details ${seccion === 'fuentes' && 'open'}><summary><h2>Fuentes</h2></summary><ul>${FUENTES.map(([t, u]) => h`<li><a href="${u}" rel="noopener" target="_blank">${t}</a></li>`)}</ul></details></section>`);
  // Teléfono de verdad: la misma guía que usa la persona.
  const av = el.querySelector('#h-aviso');
  const fin = montarGuia(el.querySelector('#fono'), aGuia('carpeta'), { adapt: { guardar() {} }, enfocar: false, aviso: a => {
    av.innerHTML = h`<article class="aviso g0"><div class="lam">${crudo(dibujo(a.guia.pasos[a.paso].imagen.id))}</div><div class="cuerpo"><p class="muted">Lo que recibe la gestora</p><h3>${MOTIVOS[a.motivo]}</h3><p><b>${a.guia.titulo}, paso ${a.paso + 1} de ${a.guia.pasos.length}</b><br>«${a.guia.pasos[a.paso].titulo}»</p></div></article>`;
  } });
  const f = el.querySelector('#calc'), r = el.querySelector('#c-res');
  const calc = () => {
    const v = k => Math.max(0, Number(f.querySelector('#c-' + k).value) || 0), don = v('cupos') * DONACION * v('min'), lic = v('puestos') * PLANES.empresa.precio * 12, imp = v('sedes') * IMPLEMENTACION, tot = lic + imp, max = Math.max(don, tot, 1);
    r.innerHTML = h`${[['Donar por los cupos, un año', don, 'don'], [`${NOMBRE}, primer año`, tot, 'amu']].map(([t, x, c]) => h`<div class="c-fila"><span>${t}</span><strong>${pesos(x)}</strong><span class="bar ${c}"><i style="width:${x / max * 100}%"></i></span></div>`)}<p>${NOMBRE} suma ${pesos(lic)} de suscripción y ${pesos(imp)} de implementación. ${don > tot ? `Son ${pesos(don - tot)} menos que donar.` : 'En este caso no cuesta menos que donar.'}${don > 0 && lic > 0 && ` La suscripción equivale al ${numero(Math.round(lic / don * 1000) / 10)} % de la donación.`}</p>`;
  };
  f.oninput = calc; f.onsubmit = e => e.preventDefault(); calc();
  const c = el.querySelector('#cont');
  c.onsubmit = e => { e.preventDefault(); intenta(async () => { const d = Object.fromEntries(new FormData(c)); if (!demo.activa) await api('solicitud.crear', d); c.reset(); c.querySelector('#k-ok').textContent = demo.activa ? `El formulario funciona. En la versión instalada, la solicitud llega al equipo de ${NOMBRE}.` : 'Recibimos tu solicitud. Te escribiremos al correo que dejaste.'; }, c.querySelector('button')); };
  const s = seccion && el.querySelector('#' + seccion);
  if (s) s.scrollIntoView(); else scrollTo(0, 0);
  return fin;
}

// ---------- prueba en mesa: igual que el prototipo, con registro para la planilla ----------
const MESA = 'amuley-mesa-2';
const linea = (r, n) => { const t = PLANTILLAS[r.k]; return `Sesión ${n + 1} · ${t.titulo} · ${hora(r.ini)} · ${r.fin ? 'terminada' : 'sin terminar'}\nSegundos por paso: ${t.pasos.map((_, i) => r.seg[i] || 0).join(', ')}\nEscuchó: ${r.voz.reduce((a, b) => a + (b || 0), 0)} · Volvió atrás: ${r.atras.reduce((a, b) => a + (b || 0), 0)} · Pidió ayuda: ${r.ayuda?.length ? r.ayuda.map(a => `paso ${a.i + 1} (${MOTIVOS[a.h]})`).join('; ') : 'no'}\nOpinión: ${r.op == null ? 'sin respuesta' : OPINIONES[r.op]}`; };
export function vistaPrueba(el, k) {
  if (PLANTILLAS[k] && k !== 'cajas') {
    el.innerHTML = '<div class="telefono"></div>';
    return montarGuia(el.firstChild, aGuia(k), { salir: () => ir('prueba'), adapt: { guardar: s => { const l = leerLocal(MESA, []), i = l.findIndex(x => x.id === s.id), r = { ...s, k }; i < 0 ? l.push(r) : l[i] = r; guardarLocal(MESA, l); } } });
  }
  const log = leerLocal(MESA, []);
  el.innerHTML = h`<div class="telefono"><div class="guia"><header><a class="volver" href="#inicio">Sitio</a><span class="g-marca">${crudo(LOGO)}${NOMBRE}</span>${menuAcc()}</header><main>
    ${k === 'registro' ? h`<h1 tabindex="-1">Registro de la prueba</h1><p>${log.length ? 'Copia estos datos en la planilla. Se guardan solo en este teléfono.' : 'Todavía no hay sesiones. Se llena solo cuando alguien hace una tarea.'}</p>${log.length > 0 && h`<textarea readonly aria-label="Registro">${log.map(linea).join('\n\n')}</textarea><button class="go" id="cp">Copiar registro</button><button id="cl">Borrar registro</button>`}<a class="boton" href="#prueba">Volver a las tareas</a>`
      : h`<h1 tabindex="-1">${NOMBRE} te guía paso a paso en tu trabajo</h1><p>Elige una tarea.</p>${['carpeta', 'sobre'].map(t => h`<a class="task" href="#prueba-${t}">${crudo(dibujo(PLANTILLAS[t].pasos.at(-1).imagen.id))}<span>${PLANTILLAS[t].titulo}<small>5 pasos</small></span></a>`)}
      <div class="g-caja"><h2>Para quien facilita</h2><p class="muted">Prepara en la mesa los materiales de la tarea antes de empezar. No escribas nombres. En esta prueba el aviso de ayuda no se envía a nadie.</p><a class="boton" href="#prueba-registro">Registro de la prueba</a></div>`}</main></div></div>`;
  el.querySelector('h1').focus({ preventScroll: true });
  const c = el.querySelector('#cp'), b = el.querySelector('#cl');
  if (c) c.onclick = () => copiar(log.map(linea).join('\n\n'), c);
  if (b) b.onclick = () => { if (!b.dataset.s) { b.dataset.s = 1; b.textContent = 'Toca otra vez para borrar todo'; return; } guardarLocal(MESA, null); vistaPrueba(el, k); };
}

// ---------- acceso ----------
export async function vistaEntrar(el, modo, token) {
  const caja = c => { el.innerHTML = marcoSitio(h`<section class="ancho acceso">${c}</section>`); el.querySelector('h1').focus({ preventScroll: true }); scrollTo(0, 0); };
  if (demo.activa) {
    caja(h`<h1 tabindex="-1">Entra a la demostración</h1><p>Usa una empresa de ejemplo. Los datos son ficticios y tus cambios quedan solo en este navegador.</p><div class="tres roles">
      ${[['gestora', 'Gestión de inclusión', 'Recibe avisos, crea tareas y ve los indicadores.'], ['prevencion', 'Prevención de riesgos', 'Aprueba o devuelve las tareas con controles de seguridad.'], ['jefatura', 'Jefatura', 'Ve las tareas y atiende los avisos de su equipo.']].map(([r, t, p]) => h`<article><h2>${t}</h2><p>${p}</p><button class="go" data-r="${r}">Entrar</button></article>`)}</div>
      <p>¿Quieres ver lo que usa la persona trabajadora? <a href="#persona-personaejemplo1">Abre sus tareas</a> en otra pestaña y pide ayuda: el aviso llega al panel.</p>`);
    el.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => { demo.rol(b.dataset.r); ir('panel'); }; });
    return;
  }
  const clave = (id, t, nueva) => h`<label for="${id}">${t}<input id="${id}" name="clave" type="password" ${nueva && crudo('minlength="10"')} autocomplete="${nueva ? 'new-password' : 'current-password'}" required></label>`;
  const correo = h`<label for="e-correo">Correo<input id="e-correo" name="email" type="email" maxlength="120" autocomplete="username" required></label>`;
  let accion = 'entrar';
  if (modo === 'crear') {
    accion = 'cuenta.crear';
    caja(h`<h1 tabindex="-1">Crea tu cuenta gratis</h1><p>Incluye 1 tarea, hasta 2 personas, la ficha con QR y los avisos de ayuda.</p><form id="acc"><label for="e-org">Empresa o fundación<input id="e-org" name="org" maxlength="100" autocomplete="organization" required></label><label for="e-nombre">Tu nombre<input id="e-nombre" name="nombre" maxlength="80" autocomplete="name" required></label>${correo}${clave('e-clave', 'Contraseña (10 caracteres o más)', true)}<button class="go">Crear cuenta</button></form><p>¿Ya tienes cuenta? <a href="#entrar">Entra aquí</a></p>`);
  } else if (modo === 'invitacion') {
    accion = 'invitacion.aceptar';
    let i; try { i = await api('invitacion.ver', { token }); } catch (e) { return caja(h`<h1 tabindex="-1">Esta invitación no sirve</h1><p>${e.message}</p>`); }
    caja(h`<h1 tabindex="-1">Te invitaron a ${i.org}</h1><p>Rol: ${i.rol}.</p><form id="acc"><label for="e-nombre">Tu nombre<input id="e-nombre" name="nombre" maxlength="80" value="${i.nombre}" required></label>${correo}${clave('e-clave', 'Crea una contraseña (10 caracteres o más)', true)}<button class="go">Entrar al equipo</button></form>`);
  } else {
    caja(h`<h1 tabindex="-1">Entra a tu panel</h1><form id="acc">${correo}${clave('e-clave', 'Contraseña')}<button class="go">Entrar</button></form><p>¿No tienes cuenta? <a href="#crear-cuenta">Créala gratis</a></p><p class="muted">Si olvidaste la contraseña, pide a quien administra ${NOMBRE} que la restablezca. Las personas trabajadoras no necesitan cuenta: abren la guía con el código QR.</p>`);
  }
  const f = el.querySelector('#acc');
  f.onsubmit = e => { e.preventDefault(); intenta(async () => { await api(accion, { ...Object.fromEntries(new FormData(f)), token }); ir('panel'); }, f.querySelector('button')); };
}
