// Validación con usuarios: planilla, resultados y materiales del kit. Metas fijadas antes de probar.
import { NOMBRE } from './marca.js?v=737fd1aa86';
import { calcularValidacion, OPINIONES } from './core.js?v=737fd1aa86';
import { PLANTILLAS, PAPEL } from './plantillas.js?v=737fd1aa86';
import { h, qr, enlace, anunciar, puedeImprimir, descargar, copiar, csv, numero } from './util.js?v=737fd1aa86';
import { api } from './api.js?v=737fd1aa86';
import { intenta } from './panel.js?v=737fd1aa86';

const ORDEN = [['carpeta', 'papel', 'sobre'], ['sobre', 'app', 'carpeta'], ['sobre', 'papel', 'carpeta'], ['carpeta', 'app', 'sobre'], ['carpeta', 'papel', 'sobre']];
const orden = i => { const [a, m, b] = ORDEN[i]; return `Primero ${a} con ${m === 'papel' ? 'papel' : NOMBRE}. Después ${b} con ${m === 'papel' ? NOMBRE : 'papel'}.`; };
const REGLAS = {
  H1: ['Autonomía', 'Perseverar: adaptar una tarea real de una empresa.', 'Corregir los pasos con más ayudas y repetir con otras cinco personas. Si no mejora, pivotar hacia video o apoyo del preparador laboral.'],
  H2: ['Comprensión', 'Mantener la pantalla de inicio.', 'Cambiar el mensaje y la imagen de entrada, y volver a mostrarla.'],
  H3: ['Ayuda', 'Mantener el aviso y probarlo en un puesto real.', 'Hacer más visible el botón y reducir las opciones.'],
  H4: ['Interés del cliente', 'Solicitar la carta para el piloto.', 'Revisar qué actor paga y qué problema prioriza antes de programar más.']
};
const persona = () => ({ papel: ['', '', '', '', ''], app: ['', '', '', '', ''], segPapel: '', segApp: '', explica: '', ayuda: '', opPapel: '', opApp: '', frase: '', traba: '' });
const cliente = () => ({ cargo: '', explica: '', compromiso: '', cual: '', util: '', falta: '', precio: '', frase: '' });
const sel = (id, v, ops, extra = '') => h`<select id="${id}" data-k="${id}" ${extra}><option value=""></option>${ops.map(o => h`<option ${o === v && 'selected'}>${o}</option>`)}</select>`;

export async function vistaValidacion(m) {
  const g = await api('validacion.ver'), d = {
    personas: Array.from({ length: 5 }, (_, i) => ({ ...persona(), ...g.personas[i] })),
    clientes: Array.from({ length: 3 }, (_, i) => ({ ...cliente(), ...g.clientes[i] }))
  };
  const valor = f => f.valor == null ? 'Faltan datos' : `${numero(f.valor)} ${f.unidad}`;
  const cumple = f => f.cumple === undefined ? '' : f.cumple === null ? '' : f.cumple ? 'Sí' : 'No';
  const resultados = () => {
    const r = calcularValidacion(d);
    return h`<table class="stack"><thead><tr><th>Indicador</th><th>Meta</th><th>Resultado</th><th>¿Se cumple?</th></tr></thead><tbody>${r.filas.map(f => h`<tr><td data-l="Indicador">${f.nombre}</td><td data-l="Meta">${f.meta}</td><td data-l="Resultado" class="${f.valor == null && 'fd'}">${valor(f)}</td><td data-l="¿Se cumple?"><b>${cumple(f)}</b></td></tr>`)}</tbody></table>
      <h3>Qué decide el equipo</h3><ul class="lista">${Object.entries(REGLAS).map(([k, [n, si, no]]) => h`<li><b>${n}.</b> ${r.hipotesis[k] === null ? h`<span class="muted">Se decide cuando estén los datos.</span>` : r.hipotesis[k] ? 'Se cumplió. ' + si : 'No se cumplió. ' + no}</li>`)}</ul>`;
  };
  const marcas = (i, k, t) => h`<div class="marcas" role="group" aria-label="${t}"><span>${t}</span>${d.personas[i][k].map((v, j) => h`<label>Paso ${j + 1}${sel(`p-${i}-${k}-${j}`, v, ['S', 'A', 'N'])}</label>`)}</div>`;
  m.innerHTML = h`<div class="p-cab no-print"><div><h1 tabindex="-1">Validación con usuarios</h1><p>Compara la guía con una instrucción en papel. Usa códigos, nunca nombres ni diagnósticos. No completes con respuestas de personas sin discapacidad.</p></div></div>
    <section class="tarjeta no-print"><h2>Resultados</h2><div id="res">${resultados()}</div><div class="acc"><button id="csv">${puedeImprimir ? 'Descargar planilla (CSV)' : 'Copiar planilla'}</button></div></section>
    <form id="val" class="no-print"><section class="tarjeta"><h2>Personas</h2><p>S: lo hizo bien y solo. A: lo hizo con ayuda de otra persona. N: no lo logró. Escuchar el audio o volver atrás cuenta como solo.</p>
      ${d.personas.map((p, i) => h`<details ${i === 0 && 'open'}><summary>P${i + 1} <span class="muted">${orden(i)}</span></summary>
        ${marcas(i, 'papel', 'Con papel')}${marcas(i, 'app', `Con ${NOMBRE}`)}
        <div class="cuatro"><label>Segundos con papel<input type="number" min="0" id="p-${i}-segPapel" data-k="p-${i}-segPapel" value="${p.segPapel}"></label><label>Segundos con ${NOMBRE}<input type="number" min="0" id="p-${i}-segApp" data-k="p-${i}-segApp" value="${p.segApp}"></label>
        <label>¿Explicó para qué sirve?${sel(`p-${i}-explica`, p.explica, ['Sí', 'No'])}</label><label>¿Encontró la ayuda en 2 toques o menos?${sel(`p-${i}-ayuda`, p.ayuda, ['Sí', 'No'])}</label>
        <label>¿Cómo fue el papel?${sel(`p-${i}-opPapel`, p.opPapel, OPINIONES)}</label><label>¿Cómo fue la app?${sel(`p-${i}-opApp`, p.opApp, OPINIONES)}</label></div>
        <label>Frase textual importante<input id="p-${i}-frase" data-k="p-${i}-frase" maxlength="300" value="${p.frase}"></label><label>Dónde se trabó y qué hizo<input id="p-${i}-traba" data-k="p-${i}-traba" maxlength="300" value="${p.traba}"></label></details>`)}</section>
      <section class="tarjeta"><h2>Clientes</h2><p>Un compromiso se puede comprobar: una fecha de reunión, una carta, una tarea real o un contacto. «Me encanta la idea» no cuenta.</p>
      ${d.clientes.map((c, i) => h`<details><summary>C${i + 1}</summary><div class="cuatro"><label>Cargo (sin nombre ni empresa)<input id="c-${i}-cargo" data-k="c-${i}-cargo" maxlength="80" value="${c.cargo}"></label><label>¿Explicó para qué sirve?${sel(`c-${i}-explica`, c.explica, ['Sí', 'No'])}</label><label>¿Aceptó un compromiso?${sel(`c-${i}-compromiso`, c.compromiso, ['Sí', 'No'])}</label><label>Precio mensual por puesto que propone ($)<input type="number" min="0" id="c-${i}-precio" data-k="c-${i}-precio" value="${c.precio}"></label></div>
        ${[['cual', '¿Cuál compromiso y para qué fecha?', 200], ['util', 'Lo más útil', 300], ['falta', 'Lo que falta o le preocupa', 300], ['frase', 'Frase textual importante', 300]].map(([k, t, l]) => h`<label>${t}<input id="c-${i}-${k}" data-k="c-${i}-${k}" maxlength="${l}" value="${c[k]}"></label>`)}</details>`)}</section>
      <div class="barra"><button class="go" id="gv">Guardar planilla</button><span class="muted" id="gs" role="status"></span></div></form>
    <section class="tarjeta materiales"><div class="p-fila no-print"><h2>Materiales de la sesión</h2>${puedeImprimir && h`<button id="imp">Imprimir materiales</button>`}</div>
      <article><h2>Consentimiento en lectura fácil</h2><p><b>Qué vamos a hacer.</b> Vas a hacer dos tareas en una mesa. Una con papel y otra con una app. Dura unos 20 minutos.</p><p><b>Para qué.</b> Queremos saber si la app se entiende y qué hay que mejorar.</p><p><b>Tú decides.</b> Puedes decir que sí o que no. Puedes parar cuando quieras. No tienes que explicar por qué. No pasa nada malo.</p><p><b>Puedes venir con alguien.</b> Una persona de tu confianza puede acompañarte.</p><p><b>Tus datos.</b> No escribimos tu nombre en los resultados. Usamos un código, como P1. No preguntamos por tu diagnóstico. No le contamos a tu trabajo cómo te fue.</p><p>☐ Entendí de qué se trata. &nbsp; ☐ Quiero participar. &nbsp; ☐ Pueden sacar una foto de mis manos y de la mesa. &nbsp; ☐ Pueden usar mis frases, sin mi nombre.</p><p>Nombre: ______________________ Fecha: ____________ Firma: ______________________</p></article>
      ${['carpeta', 'sobre'].map(k => h`<article class="papel"><div><h2>${PLANTILLAS[k].titulo}</h2><p>${PAPEL[k]}</p></div><figure>${qr(enlace('prueba-' + k))}<figcaption>La misma tarea con ${NOMBRE}</figcaption></figure></article>`)}</section>`;
  const estado = m.querySelector('#gs');
  let sucio = false;
  const cuida = e => { if (sucio) e.preventDefault(); };
  addEventListener('beforeunload', cuida);
  m.oninput = e => {
    const k = e.target.dataset.k; if (!k) return;
    const [t, i, c, j] = k.split('-'), o = (t === 'p' ? d.personas : d.clientes)[+i];
    if (j !== undefined) o[c][+j] = e.target.value; else o[c] = e.target.value;
    sucio = true; estado.textContent = 'Hay cambios sin guardar.';
    m.querySelector('#res').innerHTML = resultados();
  };
  m.querySelector('#val').onsubmit = e => { e.preventDefault(); intenta(async () => { await api('validacion.guardar', d); sucio = false; estado.textContent = 'Guardado.'; anunciar('Planilla guardada.'); }, m.querySelector('#gv')); };
  const i = m.querySelector('#imp'); if (i) i.onclick = () => print();
  const b = m.querySelector('#csv');
  b.onclick = () => {
    const r = calcularValidacion(d), cinco = [1, 2, 3, 4, 5];
    const t = csv([['Código', 'Orden', ...cinco.map(n => `Papel paso ${n}`), ...cinco.map(n => `${NOMBRE} paso ${n}`), 'Papel (segundos)', `${NOMBRE} (segundos)`, '¿Explicó para qué sirve?', '¿Encontró la ayuda?', '¿Cómo fue el papel?', '¿Cómo fue la app?', 'Frase', 'Dónde se trabó'],
      ...d.personas.map((p, n) => [`P${n + 1}`, orden(n), ...p.papel, ...p.app, p.segPapel, p.segApp, p.explica, p.ayuda, p.opPapel, p.opApp, p.frase, p.traba]), [],
      ['Código', 'Cargo', '¿Explicó?', '¿Compromiso?', 'Cuál', 'Lo más útil', 'Lo que falta', 'Precio', 'Frase'], ...d.clientes.map((c, n) => [`C${n + 1}`, c.cargo, c.explica, c.compromiso, c.cual, c.util, c.falta, c.precio, c.frase]), [],
      ['Indicador', 'Meta', 'Resultado', '¿Se cumple?'], ...r.filas.map(f => [f.nombre, f.meta, valor(f), cumple(f)])]);
    puedeImprimir ? descargar(`validacion-${NOMBRE.toLowerCase()}.csv`, t, 'text/csv') : copiar(t.slice(1), b);
  };
  return () => { m.oninput = null; removeEventListener('beforeunload', cuida); };
}
