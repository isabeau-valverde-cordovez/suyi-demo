// Tareas de ejemplo. Carpeta y sobre son las de la prueba en mesa y se validan con su kit.
const d = id => ({ tipo: 'dibujo', id });
const p = (titulo, detalle, img, control = null) => ({ titulo, detalle, imagen: d(img), control });
export const PLANTILLAS = {
  carpeta: { titulo: 'Armar una carpeta', materiales: '1 carpeta, 3 hojas, 1 lápiz azul, 1 etiqueta amarilla', pasos: [
    p('Toma una carpeta', 'Ábrela sobre la mesa.', 'carpeta-abierta'),
    p('Pon 3 hojas dentro', 'Cuenta: una, dos, tres.', 'carpeta-hojas'),
    p('Pon 1 lápiz azul dentro', 'Tiene que ser azul.', 'carpeta-lapiz'),
    p('Revisa antes de cerrar', 'Mira dentro de la carpeta.', 'carpeta-revisar', { tipo: 'revision', texto: 'Hay 3 hojas y 1 lápiz azul' }),
    p('Cierra la carpeta y pégale la etiqueta amarilla', 'Pégala en la tapa.', 'carpeta-cerrada')] },
  sobre: { titulo: 'Preparar un sobre', materiales: '1 sobre grande, 4 clips, 1 goma, 1 etiqueta verde', pasos: [
    p('Toma un sobre grande', 'Ábrelo sobre la mesa.', 'sobre-abierto'),
    p('Pon 4 clips dentro', 'Cuenta: uno, dos, tres, cuatro.', 'sobre-clips'),
    p('Pon 1 goma dentro', 'Es la goma de borrar.', 'sobre-goma'),
    p('Revisa antes de cerrar', 'Mira dentro del sobre.', 'sobre-revisar', { tipo: 'revision', texto: 'Hay 4 clips y 1 goma' }),
    p('Cierra el sobre y pégale la etiqueta verde', 'Pégala adelante.', 'sobre-cerrado')] },
  cajas: { titulo: 'Etiquetar cajas', materiales: '2 cajas vacías, 2 etiquetas azules', pasos: [
    p('Mira si el pasillo está libre', 'No debe haber cosas en el piso.', 'pasillo-libre', { tipo: 'seguridad', texto: 'El pasillo está libre' }),
    p('Pon una caja sobre la mesa', 'La caja está vacía.', 'caja-mesa'),
    p('Pega la etiqueta azul en la caja', 'Pégala adelante.', 'caja-etiqueta'),
    p('Deja las cajas ordenadas', 'Una al lado de la otra.', 'cajas-ordenadas')] }
};
// Los mismos contenidos escritos como un instructivo común, para comparar (kit de validación).
export const PAPEL = {
  carpeta: 'Para armar la carpeta se debe tomar una carpeta y colocar en su interior tres hojas y un lápiz azul. Antes de cerrarla se debe revisar que el contenido esté completo. Una vez revisada, se cierra y se pega la etiqueta amarilla en la tapa.',
  sobre: 'Para preparar el sobre se debe tomar un sobre grande y colocar en su interior cuatro clips y una goma de borrar. Antes de cerrarlo se debe revisar que el contenido esté completo. Una vez revisado, se cierra y se pega la etiqueta verde en la parte de adelante.'
};
