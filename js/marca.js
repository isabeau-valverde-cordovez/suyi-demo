// Nombre, logo y enlaces de prueba: este es el único lugar donde se cambian.
// Después de editar, ejecuta `npm run marca` para actualizar el icono, el manifiesto e index.html.
export const NOMBRE = 'Suyi';

// "Una mano": la u es una mano abierta que sostiene y el punto es la persona o su tarea.
const simbolo = (mano, punto) => `<path d="M20 44V52A30 30 0 0 0 80 52V44" ${mano} stroke-width="18" stroke-linecap="round" fill="none"/><circle cx="50" cy="32" r="14" ${punto}/>`;
export const LOGO = `<svg class="logo" viewBox="0 0 100 100" aria-hidden="true">${simbolo('class="l-barra"', 'class="l-punto"')}</svg>`;
export const ICONO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#8a3557"/><g transform="translate(14 12) scale(.72)">${simbolo('stroke="#fff"', 'fill="#f6e0a0"')}</g></svg>`;
// Versión para 16 a 32 px. Los PNG de public/iconos son de este mismo logo y se reemplazan a mano.
export const FAVICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="#8a3557"/><path d="M4 7.5V8.5A4 4 0 0 0 12 8.5V7.5" stroke="#fff" stroke-width="2.8" stroke-linecap="round" fill="none"/><circle cx="8" cy="5" r="2.2" fill="#f6e0a0"/></svg>';

export const PRUEBAS = {
  demo: 'https://isabeau-valverde-cordovez.github.io/suyi-demo/',
  mesa: 'https://isabeau-valverde-cordovez.github.io/amuley-prueba/'
};
