// Dibujos propios. Las diez primeras láminas vienen del prototipo de prueba en mesa.
const N = '#1b2559';
const hoja = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect width="74" height="96" rx="3" fill="#fff" stroke="${N}" stroke-width="3"/><path d="M12 22h50M12 38h50M12 54h50M12 70h32" stroke="#9aa6d6" stroke-width="4"/></g>`;
const carpeta = `<path d="M84 60h62l12 14h98a8 8 0 0 1 8 8v90a8 8 0 0 1-8 8H84a8 8 0 0 1-8-8V68a8 8 0 0 1 8-8z" fill="#c98a1c" stroke="${N}" stroke-width="4"/>`;
const tapa = `<path d="M70 104h200l-10 76H80z" fill="#f0b43c" stroke="${N}" stroke-width="4" stroke-linejoin="round"/>`;
const lapiz = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect width="92" height="16" fill="#2257c5" stroke="${N}" stroke-width="3"/><path d="M92 0l24 8-24 8z" fill="#f6d9b0" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><path d="M108 5l8 3-8 3z" fill="${N}"/></g>`;
const sobre = a => `<rect x="66" y="78" width="208" height="112" rx="5" fill="#d9a066" stroke="${N}" stroke-width="4"/>${a ? `<path d="M66 80l104-56 104 56z" fill="#eec08e" stroke="${N}" stroke-width="4" stroke-linejoin="round"/>` : ''}`;
const clip = (x, y) => `<path transform="translate(${x} ${y})" d="M6 14v26a9 9 0 0 0 18 0V10a7 7 0 0 0-14 0v27a3 3 0 0 0 7 0V15" fill="none" stroke="#b3124a" stroke-width="4.5" stroke-linecap="round"/>`;
const goma = (x, y) => `<g transform="translate(${x} ${y})"><rect width="64" height="32" rx="5" fill="#fff" stroke="${N}" stroke-width="3"/><rect x="24" width="40" height="32" rx="4" fill="#2257c5" stroke="${N}" stroke-width="3"/></g>`;
const flecha = (x, y) => `<path transform="translate(${x} ${y})" d="M0 0v26m-11-11l11 12 11-12" fill="none" stroke="${N}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
const num = (x, y, t) => `<circle cx="${x}" cy="${y}" r="21" fill="${N}"/><text x="${x}" y="${y + 10}" text-anchor="middle" fill="#fff" font-family="Lexend,sans-serif" font-weight="700" font-size="28">${t}</text>`;
const visto = (x, y) => `<circle cx="${x}" cy="${y}" r="21" fill="#2257c5"/><path d="M${x - 10} ${y}l7 8 13-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
const etiqueta = (x, y, c) => `<rect x="${x}" y="${y}" width="58" height="34" rx="3" fill="${c}" stroke="${N}" stroke-width="3"/>`;
const caja = (x, y, w = 110, h = 78) => `<g transform="translate(${x} ${y})"><path d="M0 16l18-16h${w}l-18 16z" fill="#eec08e" stroke="${N}" stroke-width="4" stroke-linejoin="round"/><path d="M${w} 16l18-16v${h - 14}l-18 14z" fill="#b97f45" stroke="${N}" stroke-width="4" stroke-linejoin="round"/><rect y="16" width="${w}" height="${h - 16}" fill="#d9a066" stroke="${N}" stroke-width="4" stroke-linejoin="round"/><path d="M${w / 2 - 9} 16h18v24h-18z" fill="#fff" stroke="${N}" stroke-width="3"/></g>`;
const mesa = `<path d="M34 118h272v14H34z" fill="#8a6a4a" stroke="${N}" stroke-width="4"/><path d="M52 132v52M288 132v52" stroke="${N}" stroke-width="8"/>`;
const lienzo = b => `<rect width="340" height="204" fill="#dbe6ff"/><rect y="168" width="340" height="36" fill="#b9caf2"/>${b}`;

export const DIBUJOS = {
  'carpeta-abierta': ['Una carpeta abierta', carpeta + tapa],
  'carpeta-hojas': ['Tres hojas dentro de la carpeta', carpeta + hoja(104, 34, -6) + hoja(134, 28) + hoja(166, 30, 6) + tapa + num(300, 44, 3)],
  'carpeta-lapiz': ['Un lápiz azul entrando en la carpeta', carpeta + lapiz(112, 40, 0) + flecha(170, 66) + tapa + num(300, 44, 1)],
  'carpeta-revisar': ['Tres hojas y un lápiz azul', hoja(36, 56, -5) + hoja(62, 54) + hoja(88, 54, 5) + num(80, 34, 3) + lapiz(196, 96, 0) + num(252, 60, 1)],
  'carpeta-cerrada': ['Carpeta cerrada con una etiqueta amarilla', `<rect x="76" y="54" width="190" height="126" rx="8" fill="#f0b43c" stroke="${N}" stroke-width="4"/>` + etiqueta(142, 98, '#fff34d') + visto(300, 44)],
  'sobre-abierto': ['Un sobre grande abierto', sobre(1)],
  'sobre-clips': ['Cuatro clips entrando en el sobre', sobre(1) + clip(116, 28) + clip(144, 24) + clip(172, 24) + clip(200, 28) + num(306, 40, 4)],
  'sobre-goma': ['Una goma de borrar entrando en el sobre', sobre(1) + goma(138, 14) + flecha(170, 54) + num(306, 40, 1)],
  'sobre-revisar': ['Cuatro clips y una goma', clip(34, 84) + clip(66, 84) + clip(98, 84) + clip(130, 84) + num(98, 48, 4) + goma(214, 92) + num(246, 48, 1)],
  'sobre-cerrado': ['Sobre cerrado con una etiqueta verde', `<rect x="66" y="62" width="208" height="120" rx="5" fill="#d9a066" stroke="${N}" stroke-width="4"/>` + etiqueta(141, 106, '#5fce7a') + visto(306, 38)],
  'pasillo-libre': ['Un pasillo libre, sin objetos en el piso', `<path d="M0 0h96v168L0 204zM340 0h-96v168l96 36z" fill="#9db4ea" stroke="${N}" stroke-width="4"/><path d="M96 168h148l96 36H0z" fill="#ffe9a8" stroke="${N}" stroke-width="4"/><path d="M18 34h60M18 78h60M18 122h60M262 34h60M262 78h60M262 122h60" stroke="${N}" stroke-width="6"/>` + visto(170, 90)],
  'caja-mesa': ['Una caja sobre una mesa', mesa + caja(108, 38)],
  'caja-etiqueta': ['Una caja con una etiqueta azul', caja(92, 66, 140, 104) + etiqueta(133, 120, '#2257c5')],
  'cajas-ordenadas': ['Dos cajas ordenadas, una al lado de la otra', caja(34, 88, 104, 84) + caja(180, 88, 104, 84) + visto(170, 36)]
};
export const dibujo = id => {
  const [alt, b] = DIBUJOS[id] || ['Sin imagen', ''];
  return `<svg viewBox="0 0 340 204" role="img" aria-label="${alt}">${lienzo(b)}</svg>`;
};
const COLOR = ['#cfe0ff', '#ffe9a8', '#ffd0dd'], BOCA = ['M12 24c4 6 12 6 16 0', 'M13 27h14', 'M12 29c4-6 12-6 16 0'];
export const cara = i => `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="${COLOR[i]}"/><circle cx="14" cy="16" r="2.5" fill="${N}"/><circle cx="26" cy="16" r="2.5" fill="${N}"/><path d="${BOCA[i]}" fill="none" stroke="${N}" stroke-width="3" stroke-linecap="round"/></svg>`;
