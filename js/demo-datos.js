// Datos ficticios de la demostración. Se muestran siempre con el rótulo "Datos de ejemplo".
import { PLANTILLAS } from './plantillas.js?v=578b55df93';
export function datosDeEjemplo(ahora) {
  const MIN = 6e4, DIA = 864e5, org = 'demo';
  const s = { org: { demo: { id: 'demo', nombre: 'Empresa de ejemplo', plan: 'empresa', tipo: 'empresa', creada: ahora, ejemplo: true } }, usuario: {}, puesto: {}, tarea: {}, version: {}, persona: {}, sesion: {}, aviso: {}, apoyo: {} };
  const pon = (k, o) => { s[k][o.id] = { org, ...o }; return o; };
  for (const [rol, nombre] of [['gestora', 'Gestión de inclusión'], ['prevencion', 'Prevención de riesgos'], ['jefatura', 'Jefatura']]) pon('usuario', { id: 'usuario' + rol, clave: rol + '@ejemplo', nombre, email: 'cuenta de ejemplo', rol });
  pon('puesto', { id: 'puestooficina1', clave: 'puestooficina1', nombre: 'Oficina' });
  pon('puesto', { id: 'puestobodega1', clave: 'puestobodega1', nombre: 'Bodega' });
  const tarea = (k, puesto, estado, n) => {
    const id = 'tareaejemplo' + k, t = { id, clave: 'guiaejemplo' + k, puesto, borrador: structuredClone(PLANTILLAS[k]), estado, n, publicada: null, nota: '' };
    if (n) { t.publicada = 'versionejemplo' + k; pon('version', { id: t.publicada, tarea: id, n, ...structuredClone(PLANTILLAS[k]), fecha: ahora - 20 * DIA, aprobo: null }); }
    pon('tarea', t);
  };
  tarea('carpeta', 'puestooficina1', 'publicada', 1);
  tarea('sobre', 'puestooficina1', 'publicada', 1);
  tarea('cajas', 'puestobodega1', 'revision', 0);
  const dia = n => new Date(ahora - n * DIA).toISOString().slice(0, 10);
  pon('persona', { id: 'personaejemplo1', clave: 'personaejemplo1', codigo: 'P-01', puesto: 'puestooficina1', ingreso: dia(21), termino: null, motivo: null });
  pon('persona', { id: 'personaejemplo2', clave: 'personaejemplo2', codigo: 'P-02', puesto: 'puestooficina1', ingreso: dia(14), termino: null, motivo: null });
  // [tarea, persona, días atrás, opinión, [paso, motivo, minutos hasta verlo, resultado] o null]
  [['carpeta', 1, 9, 1, [2, 0, 6, 2]], ['carpeta', 2, 8, 0, [2, 1, 4, 3]], ['sobre', 1, 7, 0, null], ['carpeta', 1, 5, 0, null], ['sobre', 2, 4, 1, [3, 0, 11, 2]], ['carpeta', 2, 2, 0, [2, 0, 3, 1]], ['sobre', 1, 1, 0, null], ['carpeta', 1, 0, null, [2, 0, null, null]]]
    .forEach(([k, p, d, op, ay], i) => {
      const ini = ahora - d * DIA - 7 * MIN, id = 'sesionejemplo' + i, fin = op != null, base = { tarea: 'tareaejemplo' + k, version: 'versionejemplo' + k, persona: 'personaejemplo' + p };
      pon('sesion', { id, ...base, ini, fin: fin ? ini + 4 * MIN : null, seg: [20 + i, 34 + i, ay ? 71 + i : 28, fin ? 30 : 0, fin ? 36 : 0], voz: [0, 1, ay ? 2 : 0, 0, 0], atras: [0, 0, 0, ay ? 1 : 0, 0], hechos: fin ? [0, 1, 2, 3, 4] : [0, 1], op });
      if (ay) pon('aviso', { id: 'avisoejemplo' + i, sesion: id, ...base, paso: ay[0], motivo: ay[1], pedido: ini + 2 * MIN, recibido: ini + 2 * MIN, visto: ay[2] ? ini + (2 + ay[2]) * MIN : null, vistoPor: ay[2] ? 'Gestión de inclusión' : '', resuelto: ay[2] ? ini + (5 + ay[2]) * MIN : null, resultado: ay[3], nota: '' });
    });
  [[0, 12], [1, 11], [2, 9.5]].forEach(([semana, horas]) => pon('apoyo', { id: 'apoyoejemplo' + semana, semana, horas }));
  return s;
}
